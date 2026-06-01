import { Router, type Request, type Response } from "express";
import crypto from "crypto";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sendPaymentConfirmationEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";
import { mongoUpsertUser } from "../lib/mongo.js";

const router = Router();

const KORAPAY_SUPPORTED_CURRENCIES = new Set(["NGN", "USD"]);
const USD_FALLBACK_AMOUNT = 10;
const CURRENT_NGN_AMOUNT = 13000; // New Month Discount — overrides any stale DB value

function generateUserKey(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `FX-${timestamp}-${random}`;
}

router.post("/initiate", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "email is required" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) return res.status(404).json({ error: "User not found. Please register first." });
    if (user.paymentStatus === "Paid") return res.status(409).json({ error: "Your account is already activated." });

    const secretKey = process.env["KORAPAY_SECRET_KEY"];
    if (!secretKey) return res.status(500).json({ error: "Payment provider not configured." });

    const reference = `GLM-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const appUrl = process.env["APP_URL"] || "https://glamour-site.com.ng";

    const chargeSupported = KORAPAY_SUPPORTED_CURRENCIES.has(user.currency);
    const chargeCurrency = chargeSupported ? user.currency : "USD";
    const chargeAmount   = chargeSupported
      ? (user.currency === "NGN" ? CURRENT_NGN_AMOUNT : user.amount)
      : USD_FALLBACK_AMOUNT;

    // Keep DB record in sync with the current price for NGN users
    if (user.currency === "NGN" && user.amount !== CURRENT_NGN_AMOUNT) {
      await db.update(usersTable).set({ amount: CURRENT_NGN_AMOUNT, updatedAt: new Date() }).where(eq(usersTable.id, user.id));
    }

    const payload: Record<string, unknown> = {
      reference,
      amount: chargeAmount,
      currency: chargeCurrency,
      customer: {
        email: user.email,
        name: user.fullName,
      },
      notification_url: `${appUrl}/api/payments/webhook`,
      redirect_url: `${appUrl}/payment-callback`,
      merchant_bears_cost: true,
      metadata: {
        userId: user.id,
        email: user.email,
      },
    };

    const response = await fetch("https://api.korapay.com/merchant/api/v1/charges/initialize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${secretKey}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json() as any;

    if (!response.ok || !data?.data?.checkout_url) {
      logger.error({ data }, "Korapay initiate failed");
      return res.status(502).json({ error: "Could not initiate payment. Please try again." });
    }

    return res.json({
      checkoutUrl: data.data.checkout_url,
      reference: data.data.reference,
      chargeCurrency,
      chargeAmount,
    });
  } catch (err) {
    logger.error({ err }, "Payment initiate error");
    return res.status(500).json({ error: "Payment initiation failed. Please try again." });
  }
});

router.post("/webhook", async (req: Request, res: Response) => {
  try {
    const secret = process.env["KORAPAY_SECRET_KEY"];

    if (secret) {
      const signature = req.headers["x-korapay-signature"] as string;
      if (signature) {
        const expected = crypto
          .createHmac("sha256", secret)
          .update(JSON.stringify(req.body))
          .digest("hex");
        if (signature !== expected) {
          logger.warn("Korapay webhook signature mismatch");
          return res.status(401).json({ error: "Invalid signature" });
        }
      }
    }

    const event = req.body?.event;
    const data = req.body?.data;

    if (event !== "charge.success" || !data) {
      return res.status(200).json({ received: true });
    }

    const email = data?.customer?.email || data?.metadata?.email;
    const status = data?.status;

    if (status !== "success" || !email) {
      return res.status(200).json({ received: true });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) {
      logger.warn({ email }, "Webhook: user not found");
      return res.status(200).json({ received: true });
    }

    if (user.paymentStatus === "Paid") {
      return res.status(200).json({ received: true });
    }

    const userKey = generateUserKey();
    const [updated] = await db
      .update(usersTable)
      .set({
        paymentStatus: "Paid",
        userKey,
        verificationStatus: "accepted",
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id))
      .returning();

    sendPaymentConfirmationEmail({
      fullName: updated.fullName,
      email: updated.email,
      country: updated.country,
      amount: updated.amount,
      currency: updated.currency,
      userKey,
    }).catch((err) => logger.error({ err }, "Confirmation email error"));
    mongoUpsertUser({ ...updated }).catch(() => {});

    logger.info({ email, userKey }, "Payment verified via Korapay webhook");
    return res.status(200).json({ success: true });
  } catch (err) {
    logger.error({ err }, "Korapay webhook error");
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});

router.get("/verify/:reference", async (req: Request, res: Response) => {
  try {
    const { reference } = req.params;
    const secretKey = process.env["KORAPAY_SECRET_KEY"];
    if (!secretKey) return res.status(500).json({ error: "Payment provider not configured." });

    const response = await fetch(`https://api.korapay.com/merchant/api/v1/charges/${reference}`, {
      headers: { "Authorization": `Bearer ${secretKey}` },
    });

    const data = await response.json() as any;
    if (!response.ok) return res.status(502).json({ error: "Could not verify payment." });

    const status = data?.data?.status;
    const email = data?.data?.customer?.email || data?.data?.metadata?.email;

    if (status === "success" && email) {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
      if (user && user.paymentStatus !== "Paid") {
        const userKey = generateUserKey();
        const [updated] = await db
          .update(usersTable)
          .set({ paymentStatus: "Paid", userKey, verificationStatus: "accepted", updatedAt: new Date() })
          .where(eq(usersTable.id, user.id))
          .returning();

        sendPaymentConfirmationEmail({
          fullName: updated.fullName,
          email: updated.email,
          country: updated.country,
          amount: updated.amount,
          currency: updated.currency,
          userKey,
        }).catch((err) => logger.error({ err }, "Confirmation email error"));
        mongoUpsertUser({ ...updated }).catch(() => {});

        return res.json({ status: "success", activated: true, userKey, fullName: updated.fullName });
      }
      if (user?.paymentStatus === "Paid") {
        return res.json({ status: "success", activated: true, userKey: user.userKey, fullName: user.fullName });
      }
    }

    return res.json({ status: status || "pending", activated: false });
  } catch (err) {
    logger.error({ err }, "Payment verify error");
    return res.status(500).json({ error: "Verification failed." });
  }
});

export default router;

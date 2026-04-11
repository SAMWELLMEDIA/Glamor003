import { Router, type Request, type Response } from "express";
import crypto from "crypto";
import { User } from "../models/user.js";
import { sendPaymentConfirmationEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

function generateUserKey(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `FX-${timestamp}-${random}`;
}

function verifyFlutterwaveSignature(payload: string, signature: string): boolean {
  const secretHash = process.env["FLUTTERWAVE_SECRET_HASH"];
  if (!secretHash) {
    logger.warn("FLUTTERWAVE_SECRET_HASH not set — skipping signature verification");
    return true;
  }
  const hash = crypto.createHmac("sha256", secretHash).update(payload).digest("hex");
  return hash === signature;
}

router.post("/flutterwave", async (req: Request, res: Response) => {
  try {
    const signature = req.headers["verif-hash"] as string || "";
    const rawBody = JSON.stringify(req.body);

    if (!verifyFlutterwaveSignature(rawBody, signature)) {
      logger.warn("Invalid Flutterwave webhook signature");
      return res.status(401).json({ error: "Invalid signature" });
    }

    const { event, data } = req.body;

    if (event !== "charge.completed") {
      return res.status(200).json({ message: "Event ignored" });
    }

    if (data.status !== "successful") {
      return res.status(200).json({ message: "Payment not successful" });
    }

    const customerEmail = data?.customer?.email?.toLowerCase();
    if (!customerEmail) {
      return res.status(400).json({ error: "No customer email in webhook data" });
    }

    const user = await User.findOne({ email: customerEmail });
    if (!user) {
      logger.warn({ email: customerEmail }, "Webhook: user not found");
      return res.status(404).json({ error: "User not found" });
    }

    if (user.paymentStatus === "Paid") {
      return res.status(200).json({ message: "Already processed" });
    }

    const userKey = generateUserKey();
    await User.updateOne(
      { _id: user._id },
      {
        paymentStatus: "Paid",
        userKey,
        flutterwaveRef: data?.flw_ref || data?.id || null,
      }
    );

    sendPaymentConfirmationEmail({
      fullName: user.fullName,
      email: user.email,
      country: user.country,
      amount: user.amount,
      currency: user.currency,
      userKey,
    }).catch((err) => logger.error({ err }, "Payment confirmation email error"));

    return res.status(200).json({ success: true });
  } catch (err) {
    logger.error({ err }, "Webhook error");
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});

export default router;

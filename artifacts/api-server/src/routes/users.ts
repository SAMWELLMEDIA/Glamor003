import { Router } from "express";
import { db, usersTable, loginEventsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { sendWelcomeEmail, sendAdminNewUserEmail, sendAdminReceiptEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";
import { mongoUpsertUser } from "../lib/mongo.js";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { fullName, email, phone, country, countryCode, currency, amount, package: pkg, password } = req.body;

    if (!fullName || !email || !phone || !country) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Validate and bind NGN package amounts to package names
    const VALID_NGN_AMOUNTS = [9000, 14500] as const;
    let validatedAmount = amount || 9000;
    let validatedPackage = pkg || "Velora Platinum";
    if (currency === "NGN" || countryCode === "NG") {
      if (!VALID_NGN_AMOUNTS.includes(validatedAmount as 9000 | 14500)) {
        return res.status(400).json({ error: "Invalid amount for Nigerian registration. Must be ₦9,000 (Velora Platinum) or ₦14,500 (Velora Gold)." });
      }
      // Enforce package/amount binding
      validatedPackage = validatedAmount === 14500 ? "Velora Gold" : "Velora Platinum";
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) {
      const user = existing[0];
      if (user.paymentStatus === "Paid") {
        return res.status(409).json({ error: "Email already registered" });
      }
      // User exists but hasn't paid — update their record with the latest submitted details
      // (they may be re-submitting with a different package/amount)
      let updatedPasswordHash: string | undefined;
      if (password && password.length >= 6) {
        updatedPasswordHash = await bcrypt.hash(password, 10);
      }
      const [updated] = await db.update(usersTable).set({
        fullName: fullName || user.fullName,
        phone: phone || user.phone,
        country: country || user.country,
        countryCode: countryCode || user.countryCode,
        currency: currency || user.currency,
        amount: validatedAmount,
        package: validatedPackage,
        ...(updatedPasswordHash ? { passwordHash: updatedPasswordHash } : {}),
        updatedAt: new Date(),
      }).where(eq(usersTable.id, user.id)).returning();
      mongoUpsertUser({ ...updated }).catch(() => {});
      return res.status(200).json({
        existing: true,
        pending: true,
        user: {
          fullName: updated.fullName,
          email: updated.email,
          phone: updated.phone,
          country: updated.country,
          countryCode: updated.countryCode,
          currency: updated.currency,
          amount: updated.amount,
          package: updated.package,
        },
      });
    }

    let passwordHash: string | undefined;
    if (password && password.length >= 6) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const [user] = await db.insert(usersTable).values({
      fullName,
      email: email.toLowerCase(),
      phone,
      country,
      countryCode: countryCode || "",
      currency: currency || "NGN",
      amount: validatedAmount,
      package: validatedPackage,
      ...(passwordHash ? { passwordHash } : {}),
    }).returning();

    sendWelcomeEmail({ fullName, email }).catch((err) => logger.error({ err }, "Welcome email error"));
    sendAdminNewUserEmail({ fullName, email, phone, country, amount: user.amount, currency: user.currency }).catch((err) =>
      logger.error({ err }, "Admin email error")
    );
    mongoUpsertUser({ ...user }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please complete payment to activate your account.",
      userId: user.id,
    });
  } catch (err) {
    logger.error({ err }, "Registration error");
    return res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);

    if (!user) {
      return res.status(401).json({ error: "No account found with this email. Please register first." });
    }

    if (!user.passwordHash) {
      /* existing user registered before passwords were added — save their password now */
      const hash = await bcrypt.hash(password, 10);
      await db.update(usersTable).set({ passwordHash: hash, updatedAt: new Date() }).where(eq(usersTable.id, user.id));
    } else {
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: "Incorrect password. Please try again." });
      }
    }

    // Record login event
    const ip =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      req.socket?.remoteAddress ||
      null;
    const ua = req.headers["user-agent"] || null;
    db.insert(loginEventsTable).values({
      userId: user.id,
      email: user.email,
      ipAddress: ip,
      userAgent: ua,
    }).catch((err) => logger.error({ err }, "Login event record error"));

    return res.json({
      success: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        country: user.country,
        currency: user.currency,
        amount: user.amount,
        paymentStatus: user.paymentStatus,
        verificationStatus: user.verificationStatus,
        userKey: user.userKey,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    logger.error({ err }, "Login error");
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
});

router.get("/by-email", async (req, res) => {
  try {
    const email = (req.query.email as string || "").toLowerCase().trim();
    if (!email) return res.status(400).json({ error: "Email is required" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });

    return res.json({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      country: user.country,
      currency: user.currency,
      amount: user.amount,
      paymentStatus: user.paymentStatus,
      verificationStatus: user.verificationStatus,
    });
  } catch (err) {
    logger.error({ err }, "by-email error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/submit-receipt", async (req, res) => {
  try {
    const { email, receiptUrl, receiptNote, senderName } = req.body;
    if (!email || !receiptUrl) {
      return res.status(400).json({ error: "Email and receipt are required" });
    }
    if (!senderName || senderName.trim().length < 3) {
      return res.status(400).json({ error: "Sender name is required (minimum 3 characters)" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) return res.status(404).json({ error: "User not found. Please register first." });
    if (user.paymentStatus === "Paid") {
      return res.status(409).json({ error: "Your account is already activated." });
    }

    await db.update(usersTable).set({
      receiptUrl,
      receiptNote: receiptNote || null,
      senderName: senderName.trim(),
      receiptSubmittedAt: new Date(),
      verificationStatus: "receipt_submitted",
      updatedAt: new Date(),
    }).where(eq(usersTable.id, user.id));

    sendAdminReceiptEmail({
      fullName: user.fullName,
      email: user.email,
      country: user.country,
      amount: user.amount,
      currency: user.currency,
      receiptNote: receiptNote || null,
      senderName: senderName.trim(),
    }).catch((err) => logger.error({ err }, "Admin receipt email error"));

    const [synced] = await db.select().from(usersTable).where(eq(usersTable.id, user.id)).limit(1);
    if (synced) mongoUpsertUser({ ...synced }).catch(() => {});

    return res.json({ success: true, message: "Receipt submitted. Your payment is under review." });
  } catch (err) {
    logger.error({ err }, "Submit receipt error");
    return res.status(500).json({ error: "Failed to submit receipt. Please try again." });
  }
});

router.get("/status/:email", async (req, res) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, req.params.email.toLowerCase())).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ paymentStatus: user.paymentStatus, userKey: user.userKey });
  } catch (err) {
    logger.error({ err }, "Status check error");
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;

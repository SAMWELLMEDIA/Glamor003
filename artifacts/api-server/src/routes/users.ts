import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sendWelcomeEmail, sendAdminNewUserEmail, sendAdminReceiptEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { fullName, email, phone, country, countryCode, currency, amount, package: pkg } = req.body;

    if (!fullName || !email || !phone || !country) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const [user] = await db.insert(usersTable).values({
      fullName,
      email: email.toLowerCase(),
      phone,
      country,
      countryCode: countryCode || "",
      currency: currency || "NGN",
      amount: amount || 14000,
      package: pkg || "Standard",
    }).returning();

    sendWelcomeEmail({ fullName, email }).catch((err) => logger.error({ err }, "Welcome email error"));
    sendAdminNewUserEmail({ fullName, email, phone, country, amount: user.amount, currency: user.currency }).catch((err) =>
      logger.error({ err }, "Admin email error")
    );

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

router.post("/submit-receipt", async (req, res) => {
  try {
    const { email, receiptUrl, receiptNote } = req.body;
    if (!email || !receiptUrl) {
      return res.status(400).json({ error: "Email and receipt are required" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) return res.status(404).json({ error: "User not found. Please register first." });
    if (user.paymentStatus === "Paid") {
      return res.status(409).json({ error: "Your account is already activated." });
    }

    await db.update(usersTable).set({
      receiptUrl,
      receiptNote: receiptNote || null,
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
    }).catch((err) => logger.error({ err }, "Admin receipt email error"));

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

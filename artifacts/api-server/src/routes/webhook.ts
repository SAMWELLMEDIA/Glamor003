import { Router, type Request, type Response } from "express";
import crypto from "crypto";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sendPaymentConfirmationEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

function generateUserKey(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `FX-${timestamp}-${random}`;
}

router.post("/payment", async (req: Request, res: Response) => {
  try {
    const { email, ref } = req.body;
    if (!email) return res.status(400).json({ error: "email is required" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.paymentStatus === "Paid") return res.status(200).json({ message: "Already processed" });

    const userKey = generateUserKey();

    const [updated] = await db
      .update(usersTable)
      .set({ paymentStatus: "Paid", userKey, updatedAt: new Date() })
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

    return res.status(200).json({ success: true, userKey });
  } catch (err) {
    logger.error({ err }, "Webhook error");
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});

export default router;

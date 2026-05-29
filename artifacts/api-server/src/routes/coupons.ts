import { Router } from "express";
import { db, couponOrdersTable } from "@workspace/db";
import { logger } from "../lib/logger.js";
import { sendAdminCouponAlert } from "../lib/email.js";

const router = Router();

router.post("/order", async (req, res) => {
  try {
    const { fullName, email, phone, receiptUrl } = req.body;
    if (!fullName?.trim() || !email?.trim() || !phone?.trim()) {
      return res.status(400).json({ error: "Name, email, and phone are required" });
    }

    const [order] = await db
      .insert(couponOrdersTable)
      .values({ fullName: fullName.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), receiptUrl: receiptUrl || null })
      .returning({ id: couponOrdersTable.id });

    try { await sendAdminCouponAlert(fullName.trim(), email.trim()); } catch {}

    logger.info({ id: order.id, email }, "Coupon order submitted");
    return res.json({ success: true, id: order.id });
  } catch (err) {
    logger.error({ err }, "Coupon order error");
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;

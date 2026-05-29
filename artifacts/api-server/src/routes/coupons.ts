import { Router } from "express";
import { db, couponOrdersTable } from "@workspace/db";
import { logger } from "../lib/logger.js";
import { sendAdminCouponAlert } from "../lib/email.js";

const router = Router();

router.post("/order", async (req, res) => {
  try {
    const { fullName, whatsapp, quantity, receiptUrl } = req.body;
    if (!fullName?.trim() || !whatsapp?.trim()) {
      return res.status(400).json({ error: "Name and WhatsApp number are required" });
    }
    const qty = Math.max(1, Math.min(20, Number(quantity) || 1));

    const [order] = await db
      .insert(couponOrdersTable)
      .values({ fullName: fullName.trim(), whatsapp: whatsapp.trim(), quantity: qty, receiptUrl: receiptUrl || null })
      .returning({ id: couponOrdersTable.id });

    try { await sendAdminCouponAlert(fullName.trim(), whatsapp.trim(), qty); } catch {}

    logger.info({ id: order.id, whatsapp, qty }, "Glam Key order submitted");
    return res.json({ success: true, id: order.id });
  } catch (err) {
    logger.error({ err }, "Glam Key order error");
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;

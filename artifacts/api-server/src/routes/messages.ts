import { Router } from "express";
import { db, messagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { logger } from "../lib/logger.js";

const router = Router();

router.post("/send", async (req, res) => {
  try {
    const { name, email, phone, country, content } = req.body;
    if (!name || !email || !content) {
      return res.status(400).json({ error: "name, email and content required" });
    }
    const [msg] = await db
      .insert(messagesTable)
      .values({
        name: String(name).slice(0, 100),
        email: String(email).slice(0, 255).toLowerCase(),
        phone: String(phone || "").slice(0, 50),
        country: String(country || "").slice(0, 100),
        content: String(content).slice(0, 2000),
        isAdmin: false,
      })
      .returning();
    return res.json({ success: true, message: msg });
  } catch (err) {
    logger.error({ err }, "Message send error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/history", async (req, res) => {
  try {
    const { email } = req.query;
    if (!email || typeof email !== "string") {
      return res.status(400).json({ error: "email query param required" });
    }
    const rows = await db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.email, email.toLowerCase()))
      .orderBy(desc(messagesTable.createdAt))
      .limit(200);
    return res.json({ messages: rows.reverse() });
  } catch (err) {
    logger.error({ err }, "Message history error");
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;

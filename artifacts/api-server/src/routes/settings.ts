import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger.js";

const router = Router();

router.get("/public", async (_req, res) => {
  try {
    const [row] = await db
      .select()
      .from(settingsTable)
      .where(eq(settingsTable.key, "officialSiteUrl"))
      .limit(1);
    return res.json({ officialSiteUrl: row?.value ?? null });
  } catch (err) {
    logger.error({ err }, "Public settings error");
    return res.json({ officialSiteUrl: null });
  }
});

export default router;

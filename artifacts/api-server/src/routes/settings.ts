import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { inArray } from "drizzle-orm";
import { logger } from "../lib/logger.js";

const router = Router();

const PUBLIC_KEYS = ["officialSiteUrl", "officialLoginEmail", "officialLoginPassword"] as const;

router.get("/public", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(settingsTable)
      .where(inArray(settingsTable.key, [...PUBLIC_KEYS]));

    const out: Record<string, string | null> = {
      officialSiteUrl: null,
      officialLoginEmail: null,
      officialLoginPassword: null,
    };
    for (const r of rows) {
      if (r.value.trim()) out[r.key] = r.value.trim();
    }
    return res.json(out);
  } catch (err) {
    logger.error({ err }, "Public settings error");
    return res.json({ officialSiteUrl: null, officialLoginEmail: null, officialLoginPassword: null });
  }
});

export default router;

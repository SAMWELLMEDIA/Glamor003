import { Router } from "express";
import { db, usersTable, messagesTable, settingsTable, couponOrdersTable, loginEventsTable } from "@workspace/db";
import { eq, ilike, or, and, desc, count, gte, isNotNull, type SQL } from "drizzle-orm";
import { mongoUpsertUser, mongoDeleteUser, getMongoStats, getMongoUsers, mongoSyncAll, importMongoToPostgres } from "../lib/mongo.js";
import {
  sendBulkEmail,
  sendBatchEmails,
  sendPaymentConfirmationEmail,
  sendPaymentRejectionEmail,
  welcomeEmailHtml,
  paymentReminderEmailHtml,
  motivationEmailHtml,
  internationalEmailHtml,
  launchEmailHtml,
  happyNewMonthEmailHtml,
  sendCouponDeliveryEmail,
} from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

function stripReceipt(u: any) {
  if (!u || !u.receiptUrl) return u;
  return { ...u, receiptUrl: u.receiptUrl.startsWith("data:image") ? "image" : "pdf" };
}

function adminAuth(req: any, res: any, next: any) {
  const secret = process.env["ADMIN_SECRET"];
  if (!secret) return next();
  const provided = req.headers["x-admin-secret"] || req.query.secret;
  if (provided !== secret) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

router.use(adminAuth);

router.post("/users/import", async (req, res) => {
  try {
    const users = req.body;
    if (!Array.isArray(users)) return res.status(400).json({ error: "Expected an array of users" });
    const inserted: string[] = [];
    const skipped: string[] = [];
    for (const u of users) {
      try {
        await db.insert(usersTable).values({
          fullName: u.fullName,
          email: u.email,
          phone: u.phone,
          country: u.country,
          countryCode: u.countryCode || "NG",
          currency: u.currency || "NGN",
          amount: u.amount || 9000,
          package: "Velora Platinum",
          paymentStatus: "Pending",
        });
        inserted.push(u.email);
      } catch {
        skipped.push(u.email);
      }
    }
    return res.json({ inserted: inserted.length, skipped: skipped.length, insertedEmails: inserted, skippedEmails: skipped });
  } catch (err) {
    logger.error({ err }, "Bulk import error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/users", async (req, res) => {
  try {
    const { status, country, search, page, limit, pkg } = req.query;
    const pageNum  = Math.max(1, parseInt(page as string, 10) || 1);
    const pageSize = Math.min(200, Math.max(1, parseInt(limit as string, 10) || 50));

    const conditions: SQL[] = [];
    if (status === "Pending" || status === "Paid") {
      conditions.push(eq(usersTable.paymentStatus, status));
    }
    if (country) {
      conditions.push(ilike(usersTable.country, `%${country}%`));
    }
    if (pkg === "Velora Platinum" || pkg === "Velora Gold") {
      conditions.push(eq(usersTable.package, pkg));
    }
    if (search) {
      conditions.push(
        or(
          ilike(usersTable.fullName, `%${search}%`),
          ilike(usersTable.email, `%${search}%`),
          ilike(usersTable.phone, `%${search}%`)
        ) as SQL
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [users, countRows] = await Promise.all([
      db.select().from(usersTable)
        .where(whereClause)
        .orderBy(desc(usersTable.createdAt))
        .limit(pageSize)
        .offset((pageNum - 1) * pageSize),
      db.select({ n: count() }).from(usersTable).where(whereClause),
    ]);

    const allStatusRows = await db.select({ paymentStatus: usersTable.paymentStatus }).from(usersTable);
    const total = allStatusRows.length;
    const paid = allStatusRows.filter((u) => u.paymentStatus === "Paid").length;
    const pending = allStatusRows.filter((u) => u.paymentStatus === "Pending").length;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayRows = await db.select({ n: count() }).from(usersTable).where(gte(usersTable.createdAt, todayStart));
    const today = todayRows[0]?.n ?? 0;

    return res.json({
      users: users.map(stripReceipt),
      stats: { total, paid, pending, today },
      pagination: { page: pageNum, limit: pageSize, totalCount: countRows[0]?.n ?? 0 },
    });
  } catch (err) {
    logger.error({ err }, "Admin get users error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/deposits", async (req, res) => {
  try {
    const { page, limit } = req.query;
    const pageNum  = Math.max(1, parseInt(page as string, 10) || 1);
    const pageSize = Math.min(200, Math.max(1, parseInt(limit as string, 10) || 50));

    const whereClause = isNotNull(usersTable.receiptUrl);

    const [rows, countRows] = await Promise.all([
      db.select().from(usersTable)
        .where(whereClause)
        .orderBy(desc(usersTable.receiptSubmittedAt))
        .limit(pageSize)
        .offset((pageNum - 1) * pageSize),
      db.select({ n: count() }).from(usersTable).where(whereClause),
    ]);

    /* Strip massive base64 data from list response — fetch on-demand via /users/:id/receipt */
    const deposits = rows.map((u) => ({
      ...u,
      receiptUrl: u.receiptUrl
        ? (u.receiptUrl.startsWith("data:image") ? "image" : "pdf")
        : null,
    }));

    return res.json({
      deposits,
      pagination: { page: pageNum, limit: pageSize, totalCount: countRows[0]?.n ?? 0 },
    });
  } catch (err) {
    logger.error({ err }, "Admin get deposits error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/users/:id/receipt", async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(400).json({ error: "User ID required" });
    const [user] = await db
      .select({ receiptUrl: usersTable.receiptUrl })
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1);
    if (!user || !user.receiptUrl) return res.status(404).json({ error: "Receipt not found" });
    return res.json({ receiptUrl: user.receiptUrl });
  } catch (err) {
    logger.error({ err }, "Admin get receipt error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/users/countries", async (_req, res) => {
  try {
    const rows = await db.select({ country: usersTable.country }).from(usersTable);
    const countries = [...new Set(rows.map((r) => r.country))].sort();
    return res.json({ countries });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({ error: "Email and password (min 6 chars) required" });
    }
    const bcrypt = await import("bcryptjs");
    const hash = await bcrypt.hash(newPassword, 10);
    const [user] = await db
      .update(usersTable)
      .set({ passwordHash: hash, updatedAt: new Date() })
      .where(eq(usersTable.email, email.toLowerCase()))
      .returning();
    if (!user) return res.status(404).json({ error: "User not found" });
    mongoUpsertUser({ ...user }).catch(() => {});
    return res.json({ success: true, userId: user.id });
  } catch (err) {
    logger.error({ err }, "Password reset error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/users/:id/password", async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const bcrypt = await import("bcryptjs");
    const hash = await bcrypt.hash(newPassword, 10);
    const [user] = await db
      .update(usersTable)
      .set({ passwordHash: hash, updatedAt: new Date() })
      .where(eq(usersTable.id, req.params.id))
      .returning();
    if (!user) return res.status(404).json({ error: "User not found" });
    mongoUpsertUser({ ...user }).catch(() => {});
    return res.json({ success: true });
  } catch (err) {
    logger.error({ err }, "Password reset error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    await db.delete(usersTable).where(eq(usersTable.id, req.params.id));
    mongoDeleteUser(req.params.id).catch(() => {});
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/users-wipe-all", async (req, res) => {
  try {
    const result = await db.delete(usersTable);
    return res.json({ success: true, deleted: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.patch("/users/:id/status", async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    if (!["Pending", "Paid"].includes(paymentStatus)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, req.params.id)).limit(1);
    if (!existing) return res.status(404).json({ error: "User not found" });

    let newUserKey = existing.userKey;
    if (paymentStatus === "Paid" && !newUserKey) {
      const crypto = await import("crypto");
      const timestamp = Date.now().toString(36).toUpperCase();
      const random = crypto.randomBytes(4).toString("hex").toUpperCase();
      newUserKey = `FX-${timestamp}-${random}`;
    }

    const [user] = await db
      .update(usersTable)
      .set({
        paymentStatus,
        userKey: newUserKey,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, req.params.id))
      .returning();

    if (paymentStatus === "Paid" && newUserKey) {
      sendPaymentConfirmationEmail({
        fullName: user.fullName,
        email: user.email,
        country: user.country,
        amount: user.amount,
        currency: user.currency,
        userKey: newUserKey,
        package: user.package ?? undefined,
      }).catch((err) => logger.error({ err }, "Confirmation email error"));
    }
    mongoUpsertUser({ ...user }).catch(() => {});

    return res.json({ success: true, user: stripReceipt(user) });
  } catch (err) {
    logger.error({ err }, "Status update error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/users/:id/review", async (req, res) => {
  try {
    const { action } = req.body;
    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({ error: "action must be 'accept' or 'reject'" });
    }

    const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, req.params.id)).limit(1);
    if (!existing) return res.status(404).json({ error: "User not found" });

    if (action === "accept") {
      let newUserKey = existing.userKey;
      if (!newUserKey) {
        const crypto = await import("crypto");
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = crypto.randomBytes(4).toString("hex").toUpperCase();
        newUserKey = `FX-${timestamp}-${random}`;
      }

      const [user] = await db.update(usersTable).set({
        paymentStatus: "Paid",
        userKey: newUserKey,
        verificationStatus: "accepted",
        updatedAt: new Date(),
      }).where(eq(usersTable.id, req.params.id)).returning();

      sendPaymentConfirmationEmail({
        fullName: user.fullName,
        email: user.email,
        country: user.country,
        amount: user.amount,
        currency: user.currency,
        userKey: newUserKey!,
        package: user.package ?? undefined,
      }).catch((err) => logger.error({ err }, "Confirmation email error"));
      mongoUpsertUser({ ...user }).catch(() => {});

      return res.json({ success: true, action: "accepted", user: stripReceipt(user) });
    } else {
      const [user] = await db.update(usersTable).set({
        verificationStatus: "rejected",
        receiptUrl: null,
        receiptNote: null,
        receiptSubmittedAt: null,
        updatedAt: new Date(),
      }).where(eq(usersTable.id, req.params.id)).returning();

      sendPaymentRejectionEmail({ fullName: user.fullName, email: user.email }).catch(
        (err) => logger.error({ err }, "Rejection email error")
      );
      mongoUpsertUser({ ...user }).catch(() => {});

      return res.json({ success: true, action: "rejected", user: stripReceipt(user) });
    }
  } catch (err) {
    logger.error({ err }, "Review error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/email/counts", async (req, res) => {
  try {
    const countryParam = req.query.country;
    const countryFilter = countryParam ? eq(usersTable.country, String(countryParam)) : undefined;

    const buildCount = async (statusFilter?: SQL) => {
      const conditions: SQL[] = [];
      if (countryFilter) conditions.push(countryFilter);
      if (statusFilter) conditions.push(statusFilter);
      const q = db.select({ n: count() }).from(usersTable);
      const result = conditions.length > 0
        ? await q.where(and(...conditions))
        : await q;
      return result[0]?.n ?? 0;
    };

    const all     = await buildCount();
    const pending = await buildCount(eq(usersTable.paymentStatus, "Pending"));
    const paid    = await buildCount(eq(usersTable.paymentStatus, "Paid"));

    const countryRows = await db.select({ country: usersTable.country }).from(usersTable);
    const countries = [...new Set(countryRows.map((r) => r.country))].sort();

    return res.json({ all, pending, paid, countries });
  } catch (err) {
    logger.error({ err }, "Email counts error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/email/test", async (req, res) => {
  try {
    const { to, template, subject, fullName } = req.body;
    if (!to) return res.status(400).json({ error: "Missing 'to' email address" });

    const name = fullName || to.split("@")[0];
    let emailHtml: string | null = null;

    if (template === "new-month")    emailHtml = happyNewMonthEmailHtml(name, to);
    else if (template === "welcome") emailHtml = welcomeEmailHtml(name, to);
    else if (template === "reminder") emailHtml = paymentReminderEmailHtml(name, to);
    else if (template === "motivation") emailHtml = motivationEmailHtml(name);
    else if (!template) return res.status(400).json({ error: "Missing 'template'" });
    else return res.status(400).json({ error: `Unknown template: ${template}` });

    const emailSubject = subject || "Test Email from Velora";
    const { sent, failed, byProvider } = await sendBatchEmails([{ to, subject: emailSubject, html: emailHtml! }]);
    return res.json({ sent, failed, byProvider, to, template });
  } catch (err) {
    logger.error({ err }, "Test email error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/email/send", async (req, res) => {
  try {
    const { target, country, subject, html, template, offset = 0, limit = 200 } = req.body;
    const batchOffset = Math.max(0, Number(offset) || 0);
    const batchLimit  = Math.min(500, Math.max(1, Number(limit) || 200));

    const statusFilter =
      target === "pending" ? eq(usersTable.paymentStatus, "Pending") :
      target === "paid"    ? eq(usersTable.paymentStatus, "Paid")    :
      target === "all"     ? undefined :
      null;

    if (statusFilter === null) {
      return res.status(400).json({ error: "Invalid target. Use: all, pending, paid" });
    }

    const conditions: SQL[] = [];
    if (country) conditions.push(eq(usersTable.country, String(country)));
    if (statusFilter) conditions.push(statusFilter);

    const query = db
      .select({ fullName: usersTable.fullName, email: usersTable.email })
      .from(usersTable)
      .orderBy(desc(usersTable.createdAt))
      .limit(batchLimit)
      .offset(batchOffset);

    const users = conditions.length > 0
      ? await query.where(and(...conditions))
      : await query;

    if (users.length === 0) {
      return res.json({ sent: 0, failed: 0, skipped: 0, total: 0, message: "No recipients found" });
    }

    const emailSubject = subject || "Message from Velora";
    const batch: { to: string; subject: string; html: string }[] = [];
    let skipped = 0;

    for (const u of users) {
      let emailHtml = html;
      if (!emailHtml && template) {
        if (template === "welcome") emailHtml = welcomeEmailHtml(u.fullName, u.email);
        else if (template === "reminder") emailHtml = paymentReminderEmailHtml(u.fullName, u.email);
        else if (template === "motivation") emailHtml = motivationEmailHtml(u.fullName);
        else if (template === "international") emailHtml = internationalEmailHtml(u.fullName, u.email, u.country);
        else if (template === "new-month") emailHtml = happyNewMonthEmailHtml(u.fullName, u.email);
      }
      if (!emailHtml) { skipped++; continue; }
      batch.push({ to: u.email, subject: emailSubject, html: emailHtml });
    }

    const { sent, failed, byProvider } = await sendBatchEmails(batch);
    return res.json({ sent, failed, skipped, total: users.length, byProvider });
  } catch (err) {
    logger.error({ err }, "Admin email send error");
    return res.status(500).json({ error: "Email send failed" });
  }
});

router.get("/messages", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(messagesTable)
      .orderBy(desc(messagesTable.createdAt))
      .limit(500);
    return res.json({ messages: rows.reverse() });
  } catch (err) {
    logger.error({ err }, "Admin get messages error");
    return res.status(500).json({ error: "Server error" });
  }
});

/* ══════════════════════════════════════════════════
   PLATFORM SETTINGS
══════════════════════════════════════════════════ */

router.get("/settings", async (_req, res) => {
  try {
    const rows = await db.select().from(settingsTable);
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    return res.json({ settings });
  } catch (err) {
    logger.error({ err }, "Admin get settings error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/settings", async (req, res) => {
  try {
    const { key, value } = req.body;
    if (!key || typeof value !== "string") {
      return res.status(400).json({ error: "key and value are required" });
    }
    await db
      .insert(settingsTable)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: settingsTable.key,
        set: { value, updatedAt: new Date() },
      });
    return res.json({ success: true, key, value });
  } catch (err) {
    logger.error({ err }, "Admin patch settings error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/launch-email", async (req, res) => {
  try {
    const [urlRow] = await db
      .select()
      .from(settingsTable)
      .where(eq(settingsTable.key, "officialSiteUrl"))
      .limit(1);

    const officialUrl = urlRow?.value;
    if (!officialUrl) {
      return res.status(400).json({ error: "Official site URL not set. Save it in Launch Control first." });
    }

    const paidUsers = await db
      .select({ fullName: usersTable.fullName, email: usersTable.email, userKey: usersTable.userKey })
      .from(usersTable)
      .where(eq(usersTable.paymentStatus, "Paid"));

    if (paidUsers.length === 0) {
      return res.json({ sent: 0, failed: 0, total: 0, message: "No paid users found" });
    }

    const batch: { to: string; subject: string; html: string }[] = [];
    for (const u of paidUsers) {
      if (!u.userKey) continue;
      const password = u.userKey.replace(/^FX-/, "fx-");
      batch.push({
        to: u.email,
        subject: "🎉 Velora is Now Live — Your Access Credentials Inside",
        html: launchEmailHtml(u.fullName, u.email, password, officialUrl),
      });
    }

    if (batch.length === 0) {
      return res.json({ sent: 0, failed: 0, total: 0, message: "No paid users with a generated key" });
    }

    const { sent, failed, byProvider } = await sendBatchEmails(batch);
    logger.info({ sent, failed, total: batch.length, officialUrl }, "Launch emails sent");
    return res.json({ sent, failed, total: batch.length, byProvider });
  } catch (err) {
    logger.error({ err }, "Launch email error");
    return res.status(500).json({ error: "Server error" });
  }
});

/* ══════════════════════════════════════════════════
   COUPON ORDERS
══════════════════════════════════════════════════ */

router.get("/coupons", async (req, res) => {
  try {
    const orders = await db
      .select()
      .from(couponOrdersTable)
      .orderBy(desc(couponOrdersTable.createdAt));
    return res.json({ orders });
  } catch (err) {
    logger.error({ err }, "Admin list coupons error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/coupons/:id/deliver", async (req, res) => {
  try {
    const { couponCodes } = req.body;
    if (!couponCodes || !Array.isArray(couponCodes) || couponCodes.length === 0) {
      return res.status(400).json({ error: "couponCodes array is required" });
    }
    const trimmed = couponCodes.map((c: string) => String(c).trim()).filter(Boolean);
    if (trimmed.length === 0) return res.status(400).json({ error: "At least one Velora Key code is required" });

    const [order] = await db
      .update(couponOrdersTable)
      .set({ status: "delivered", couponCode: trimmed.join(", "), deliveredAt: new Date() })
      .where(eq(couponOrdersTable.id, req.params.id))
      .returning();

    if (!order) return res.status(404).json({ error: "Order not found" });

    logger.info({ id: order.id, whatsapp: order.whatsapp, count: trimmed.length }, "Velora Key marked delivered — deliver via WhatsApp");
    return res.json({ success: true, order });
  } catch (err) {
    logger.error({ err }, "Admin deliver coupon error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/coupons/:id/receipt", async (req, res) => {
  try {
    const [order] = await db
      .select({ receiptUrl: couponOrdersTable.receiptUrl })
      .from(couponOrdersTable)
      .where(eq(couponOrdersTable.id, req.params.id))
      .limit(1);
    if (!order) return res.status(404).json({ error: "Not found" });
    return res.json({ receiptUrl: order.receiptUrl });
  } catch (err) {
    logger.error({ err }, "Coupon receipt error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/messages", async (req, res) => {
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
        isAdmin: true,
      })
      .returning();
    return res.json({ success: true, message: msg });
  } catch (err) {
    logger.error({ err }, "Admin post message error");
    return res.status(500).json({ error: "Server error" });
  }
});

/* ─── AUDIT LOGS ─── */
router.get("/audit-logs", async (req, res) => {
  try {
    const email = ((req.query.email as string) || "").toLowerCase().trim();
    if (!email) return res.status(400).json({ error: "email query param is required" });

    // Look up user
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (!user) return res.status(404).json({ error: "No user found with that email" });

    // Fetch login events newest-first
    const events = await db
      .select()
      .from(loginEventsTable)
      .where(eq(loginEventsTable.email, email))
      .orderBy(desc(loginEventsTable.createdAt))
      .limit(200);

    return res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        country: user.country,
        countryCode: user.countryCode,
        currency: user.currency,
        amount: user.amount,
        paymentStatus: user.paymentStatus,
        verificationStatus: user.verificationStatus,
        userKey: user.userKey,
        receiptSubmittedAt: user.receiptSubmittedAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      loginEvents: events,
    });
  } catch (err) {
    logger.error({ err }, "Audit logs error");
    return res.status(500).json({ error: "Server error" });
  }
});

/* ── MongoDB endpoints ── */
router.get("/mongo/stats", async (_req, res) => {
  try {
    const mongoStats = await getMongoStats();
    return res.json({
      mongoConnected: !!mongoStats,
      mongoStats: mongoStats ?? null,
    });
  } catch (err) {
    logger.error({ err }, "MongoDB stats endpoint error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/mongo/users", async (req, res) => {
  try {
    const mongoUsers = await getMongoUsers();
    return res.json({
      mongoConnected: mongoUsers.length > 0 || await getMongoStats() !== null,
      users: mongoUsers,
      count: mongoUsers.length,
    });
  } catch (err) {
    logger.error({ err }, "MongoDB users endpoint error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/mongo/sync", async (_req, res) => {
  try {
    const allUsers = await db.select().from(usersTable);
    await mongoSyncAll(allUsers);
    const mongoStats = await getMongoStats();
    return res.json({
      synced: allUsers.length,
      mongoConnected: !!mongoStats,
      mongoStats: mongoStats ?? null,
    });
  } catch (err) {
    logger.error({ err }, "MongoDB sync endpoint error");
    return res.status(500).json({ error: "Server error" });
  }
});

/* ════════════════ Reverse sync: MongoDB → PostgreSQL ════════════════ */
router.post("/mongo/import", async (_req, res) => {
  try {
    const result = await importMongoToPostgres(async (users) => {
      const inserted: string[] = [];
      const skipped: string[] = [];
      const firstErrors: string[] = [];
      for (const u of users) {
        try {
          await db.insert(usersTable).values({
            id: u.id,
            fullName: u.fullName,
            email: u.email,
            phone: u.phone,
            country: u.country,
            countryCode: u.countryCode || "NG",
            currency: u.currency || "NGN",
            amount: u.amount || 9000,
            package: u.package || "Velora Platinum",
            paymentStatus: u.paymentStatus || "Pending",
            userKey: u.userKey || null,
            receiptUrl: u.receiptUrl || null,
            receiptNote: u.receiptNote || null,
            senderName: u.senderName || null,
            receiptSubmittedAt: u.receiptSubmittedAt || null,
            verificationStatus: u.verificationStatus || null,
            passwordHash: u.passwordHash || null,
            createdAt: u.createdAt,
            updatedAt: u.updatedAt,
          });
          inserted.push(u.email);
        } catch (e: any) {
          if (firstErrors.length < 5) {
            firstErrors.push(`${u.email}: ${e?.message || String(e)}`);
          }
          skipped.push(u.email);
        }
      }
      if (firstErrors.length > 0) {
        logger.warn({ firstErrors }, "First import errors");
      }
      return { inserted: inserted.length, skipped: skipped.length };
    });

    const pgStats = await db.select({ n: count() }).from(usersTable);
    return res.json({
      imported: result.imported,
      skipped: result.skipped,
      pgTotal: pgStats[0]?.n ?? 0,
    });
  } catch (err) {
    logger.error({ err }, "MongoDB import to PostgreSQL error");
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;

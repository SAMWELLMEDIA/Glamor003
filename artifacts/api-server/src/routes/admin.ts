import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, ilike, or, and, type SQL } from "drizzle-orm";
import { mongoUpsertUser, mongoDeleteUser } from "../lib/mongo.js";
import {
  sendBulkEmail,
  sendBatchEmails,
  sendPaymentConfirmationEmail,
  sendPaymentRejectionEmail,
  welcomeEmailHtml,
  paymentReminderEmailHtml,
  motivationEmailHtml,
} from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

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
          amount: u.amount || 14000,
          package: "Standard",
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
    const { status, country, search } = req.query;

    const conditions: SQL[] = [];
    if (status === "Pending" || status === "Paid") {
      conditions.push(eq(usersTable.paymentStatus, status));
    }
    if (country) {
      conditions.push(ilike(usersTable.country, `%${country}%`));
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

    const users = conditions.length > 0
      ? await db.select().from(usersTable).where(and(...conditions)).orderBy(usersTable.createdAt)
      : await db.select().from(usersTable).orderBy(usersTable.createdAt);

    const allUsers = await db.select({ paymentStatus: usersTable.paymentStatus }).from(usersTable);
    const total = allUsers.length;
    const paid = allUsers.filter((u) => u.paymentStatus === "Paid").length;
    const pending = allUsers.filter((u) => u.paymentStatus === "Pending").length;

    return res.json({ users: users.reverse(), stats: { total, paid, pending } });
  } catch (err) {
    logger.error({ err }, "Admin get users error");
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

router.delete("/users/:id", async (req, res) => {
  try {
    await db.delete(usersTable).where(eq(usersTable.id, req.params.id));
    mongoDeleteUser(req.params.id).catch(() => {});
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: "Server error" });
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
      }).catch((err) => logger.error({ err }, "Confirmation email error"));
    }
    mongoUpsertUser({ ...user }).catch(() => {});

    return res.json({ success: true, user });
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
      }).catch((err) => logger.error({ err }, "Confirmation email error"));
      mongoUpsertUser({ ...user }).catch(() => {});

      return res.json({ success: true, action: "accepted", user });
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

      return res.json({ success: true, action: "rejected", user });
    }
  } catch (err) {
    logger.error({ err }, "Review error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/email/send", async (req, res) => {
  try {
    const { target, subject, html, template } = req.body;

    let users: { fullName: string; email: string }[] = [];
    if (target === "all") {
      users = await db.select({ fullName: usersTable.fullName, email: usersTable.email }).from(usersTable);
    } else if (target === "pending") {
      users = await db.select({ fullName: usersTable.fullName, email: usersTable.email }).from(usersTable).where(eq(usersTable.paymentStatus, "Pending"));
    } else if (target === "paid") {
      users = await db.select({ fullName: usersTable.fullName, email: usersTable.email }).from(usersTable).where(eq(usersTable.paymentStatus, "Paid"));
    } else {
      return res.status(400).json({ error: "Invalid target. Use: all, pending, paid" });
    }

    if (users.length === 0) {
      return res.json({ sent: 0, failed: 0, message: "No recipients found" });
    }

    const emailSubject = subject || "Message from Glamour Platform";
    const batch: { to: string; subject: string; html: string }[] = [];
    let skipped = 0;

    for (const u of users) {
      let emailHtml = html;
      if (!emailHtml && template) {
        if (template === "welcome") emailHtml = welcomeEmailHtml(u.fullName, u.email);
        else if (template === "reminder") emailHtml = paymentReminderEmailHtml(u.fullName, u.email);
        else if (template === "motivation") emailHtml = motivationEmailHtml(u.fullName);
      }
      if (!emailHtml) { skipped++; continue; }
      batch.push({ to: u.email, subject: emailSubject, html: emailHtml });
    }

    const { sent, failed } = await sendBatchEmails(batch);
    return res.json({ sent, failed, skipped, total: users.length });
  } catch (err) {
    logger.error({ err }, "Admin email send error");
    return res.status(500).json({ error: "Email send failed" });
  }
});

export default router;

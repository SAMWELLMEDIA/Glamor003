import { Router } from "express";
import { User } from "../models/user.js";
import {
  sendBulkEmail,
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

router.get("/users", async (req, res) => {
  try {
    const { status, country, search } = req.query;
    const filter: Record<string, any> = {};
    if (status && (status === "Pending" || status === "Paid")) filter.paymentStatus = status;
    if (country) filter.country = new RegExp(country as string, "i");
    if (search) {
      filter.$or = [
        { fullName: new RegExp(search as string, "i") },
        { email: new RegExp(search as string, "i") },
        { phone: new RegExp(search as string, "i") },
      ];
    }
    const users = await User.find(filter).sort({ createdAt: -1 }).select("-__v");
    const total = await User.countDocuments();
    const paid = await User.countDocuments({ paymentStatus: "Paid" });
    const pending = await User.countDocuments({ paymentStatus: "Pending" });
    return res.json({ users, stats: { total, paid, pending } });
  } catch (err) {
    logger.error({ err }, "Admin get users error");
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/users/countries", async (_req, res) => {
  try {
    const countries = await User.distinct("country");
    return res.json({ countries });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/users/:id/status", async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    if (!["Pending", "Paid"].includes(paymentStatus)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const update: any = { paymentStatus };
    if (paymentStatus === "Paid") {
      const user = await User.findById(req.params.id);
      if (user && !user.userKey) {
        const crypto = await import("crypto");
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = crypto.randomBytes(4).toString("hex").toUpperCase();
        update.userKey = `FX-${timestamp}-${random}`;
      }
    }
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    return res.json({ success: true, user });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/email/send", async (req, res) => {
  try {
    const { target, subject, html, template } = req.body;

    let users: { fullName: string; email: string }[] = [];
    if (target === "all") {
      users = await User.find().select("fullName email");
    } else if (target === "pending") {
      users = await User.find({ paymentStatus: "Pending" }).select("fullName email");
    } else if (target === "paid") {
      users = await User.find({ paymentStatus: "Paid" }).select("fullName email");
    } else {
      return res.status(400).json({ error: "Invalid target. Use: all, pending, paid" });
    }

    if (users.length === 0) {
      return res.json({ sent: 0, failed: 0, message: "No recipients found" });
    }

    const results = await Promise.all(
      users.map(async (u) => {
        let emailHtml = html;
        if (!emailHtml && template) {
          if (template === "welcome") emailHtml = welcomeEmailHtml(u.fullName);
          else if (template === "reminder") emailHtml = paymentReminderEmailHtml(u.fullName);
          else if (template === "motivation") emailHtml = motivationEmailHtml(u.fullName);
        }
        if (!emailHtml) return { email: u.email, status: "skipped" };

        const result = await sendBulkEmail([u.email], subject || "Message from FortuneX", emailHtml);
        return { email: u.email, status: result.sent > 0 ? "sent" : "failed" };
      })
    );

    const sent = results.filter((r) => r.status === "sent").length;
    const failed = results.filter((r) => r.status === "failed").length;

    return res.json({ sent, failed, total: users.length });
  } catch (err) {
    logger.error({ err }, "Admin email send error");
    return res.status(500).json({ error: "Email send failed" });
  }
});

export default router;

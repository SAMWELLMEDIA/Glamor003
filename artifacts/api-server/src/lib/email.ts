import { Resend } from "resend";
import { logger } from "./logger.js";

function getClient() {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    logger.warn("RESEND_API_KEY not set — emails will not be sent");
    return null;
  }
  return new Resend(apiKey);
}

const ADMIN_EMAIL = process.env["ADMIN_EMAIL"] || "";
const FROM_NAME = process.env["FROM_NAME"] || "FortuneX";
const FROM_EMAIL = process.env["FROM_EMAIL"] || "noreply@fortunex.com";

function from() {
  return `${FROM_NAME} <${FROM_EMAIL}>`;
}

async function send(to: string, subject: string, html: string) {
  const client = getClient();
  if (!client) return;
  try {
    const { error } = await client.emails.send({ from: from(), to, subject, html });
    if (error) {
      logger.error({ error, to, subject }, "Resend email error");
    } else {
      logger.info({ to, subject }, "Email sent via Resend");
    }
  } catch (err) {
    logger.error({ err, to, subject }, "Email send failed");
  }
}

/* ─── Templates ─── */

export function welcomeEmailHtml(fullName: string) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0C0900;color:#f0e6c8;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C9A227,#a07c18);padding:32px 24px;text-align:center;">
      <h1 style="margin:0;color:#0C0900;font-size:28px;letter-spacing:1px;">Welcome to FortuneX</h1>
      <p style="margin:8px 0 0;color:#0C0900;opacity:0.85;font-size:14px;">Powered by Glamour Platform</p>
    </div>
    <div style="padding:32px 24px;">
      <p style="font-size:16px;">Dear <strong style="color:#C9A227;">${fullName}</strong>,</p>
      <p style="line-height:1.7;">Thank you for registering on <strong>FortuneX / Glamour</strong>! Your registration has been received successfully.</p>
      <p style="line-height:1.7;">To activate your account and gain access to all 6 income streams, please complete your one-time payment using the bank details provided below or on the registration page.</p>
      <div style="background:#1a1200;border-left:4px solid #C9A227;padding:16px;border-radius:0 8px 8px 0;margin:24px 0;">
        <p style="margin:0;font-weight:bold;color:#C9A227;">What happens next?</p>
        <ul style="margin:8px 0 0;padding-left:20px;line-height:1.8;">
          <li>Complete your payment via bank transfer</li>
          <li>Send your payment receipt to our team</li>
          <li>Your account is activated within 24 hours</li>
          <li>You receive your unique User Key by email</li>
          <li>Start earning across all 6 income streams</li>
        </ul>
      </div>
      <p style="line-height:1.7;">If you have any questions, reply to this email and our support team will assist you.</p>
      <p style="color:#C9A227;font-weight:bold;">The FortuneX Team</p>
    </div>
    <div style="background:#1a1200;padding:16px 24px;text-align:center;font-size:12px;color:#888;">
      <p style="margin:0;">© 2026 FortuneX / Glamour Platform. All rights reserved.</p>
    </div>
  </div>`;
}

export function paymentConfirmationEmailHtml(fullName: string, userKey: string) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0C0900;color:#f0e6c8;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C9A227,#a07c18);padding:32px 24px;text-align:center;">
      <h1 style="margin:0;color:#0C0900;font-size:28px;letter-spacing:1px;">Payment Confirmed!</h1>
      <p style="margin:8px 0 0;color:#0C0900;opacity:0.85;font-size:14px;">Your FortuneX account is now active</p>
    </div>
    <div style="padding:32px 24px;">
      <p style="font-size:16px;">Dear <strong style="color:#C9A227;">${fullName}</strong>,</p>
      <p style="line-height:1.7;">Congratulations! Your payment has been confirmed and your FortuneX account is now <strong style="color:#C9A227;">fully activated</strong>.</p>
      <div style="background:#1a1200;border:2px solid #C9A227;padding:20px;border-radius:8px;margin:24px 0;text-align:center;">
        <p style="margin:0;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">Your Unique User Key</p>
        <p style="margin:8px 0 0;font-size:22px;font-weight:bold;color:#C9A227;letter-spacing:3px;word-break:break-all;">${userKey}</p>
        <p style="margin:8px 0 0;font-size:11px;color:#888;">Keep this key safe — it is your lifetime access credential</p>
      </div>
      <div style="background:#1a1200;border-left:4px solid #C9A227;padding:16px;border-radius:0 8px 8px 0;margin:24px 0;">
        <p style="margin:0;font-weight:bold;color:#C9A227;">Next Steps:</p>
        <ol style="margin:8px 0 0;padding-left:20px;line-height:1.8;">
          <li>Download the Glamour app from the link on your dashboard</li>
          <li>Log in using your email and User Key</li>
          <li>Complete your profile to unlock all income streams</li>
          <li>Start completing tasks and earning today!</li>
        </ol>
      </div>
      <p style="color:#C9A227;font-weight:bold;">Welcome to the FortuneX family!</p>
    </div>
    <div style="background:#1a1200;padding:16px 24px;text-align:center;font-size:12px;color:#888;">
      <p style="margin:0;">© 2026 FortuneX / Glamour Platform. All rights reserved.</p>
    </div>
  </div>`;
}

export function paymentReminderEmailHtml(fullName: string) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0C0900;color:#f0e6c8;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#b8860b,#8b6508);padding:32px 24px;text-align:center;">
      <h1 style="margin:0;color:#fff;font-size:24px;">Complete Your Registration</h1>
    </div>
    <div style="padding:32px 24px;">
      <p style="font-size:16px;">Hi <strong style="color:#C9A227;">${fullName}</strong>,</p>
      <p style="line-height:1.7;">We noticed you haven't completed your FortuneX payment yet. Your spot is reserved, but don't miss out on 6 income streams waiting for you!</p>
      <p style="line-height:1.7;">Complete your one-time payment now to activate your account and start earning.</p>
      <p style="color:#C9A227;font-weight:bold;">The FortuneX Team</p>
    </div>
    <div style="background:#1a1200;padding:16px 24px;text-align:center;font-size:12px;color:#888;">
      <p style="margin:0;">© 2026 FortuneX / Glamour Platform.</p>
    </div>
  </div>`;
}

export function motivationEmailHtml(fullName: string) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0C0900;color:#f0e6c8;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C9A227,#a07c18);padding:32px 24px;text-align:center;">
      <h1 style="margin:0;color:#0C0900;font-size:24px;">Keep Going — You're Doing Great!</h1>
    </div>
    <div style="padding:32px 24px;">
      <p style="font-size:16px;">Hi <strong style="color:#C9A227;">${fullName}</strong>,</p>
      <p style="line-height:1.7;">Success belongs to those who show up every day. Keep completing your tasks, building your referral network, and earning across all 6 income streams.</p>
      <p style="line-height:1.7;">Remember — every task completed is a step closer to financial freedom. The FortuneX community is behind you!</p>
      <p style="color:#C9A227;font-weight:bold;">Stay consistent. Stay golden.</p>
      <p style="color:#C9A227;font-weight:bold;">The FortuneX Team</p>
    </div>
    <div style="background:#1a1200;padding:16px 24px;text-align:center;font-size:12px;color:#888;">
      <p style="margin:0;">© 2026 FortuneX / Glamour Platform.</p>
    </div>
  </div>`;
}

function adminNewUserHtml(user: { fullName: string; email: string; phone: string; country: string; amount: number; currency: string }) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;border-radius:8px;overflow:hidden;">
    <div style="background:#1a1a2e;padding:20px 24px;">
      <h2 style="margin:0;color:#C9A227;">New User Registered</h2>
    </div>
    <div style="padding:24px;background:#fff;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px;color:#666;width:140px;">Name</td><td style="padding:8px;font-weight:bold;">${user.fullName}</td></tr>
        <tr style="background:#f5f5f5;"><td style="padding:8px;color:#666;">Email</td><td style="padding:8px;">${user.email}</td></tr>
        <tr><td style="padding:8px;color:#666;">Phone</td><td style="padding:8px;">${user.phone}</td></tr>
        <tr style="background:#f5f5f5;"><td style="padding:8px;color:#666;">Country</td><td style="padding:8px;">${user.country}</td></tr>
        <tr><td style="padding:8px;color:#666;">Amount</td><td style="padding:8px;font-weight:bold;">${user.currency} ${user.amount.toLocaleString()}</td></tr>
        <tr style="background:#f5f5f5;"><td style="padding:8px;color:#666;">Status</td><td style="padding:8px;"><span style="background:#fff3cd;color:#856404;padding:2px 8px;border-radius:4px;font-size:12px;">Pending</span></td></tr>
      </table>
    </div>
  </div>`;
}

function adminPaymentHtml(user: { fullName: string; email: string; country: string; amount: number; currency: string; userKey: string }) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;border-radius:8px;overflow:hidden;">
    <div style="background:#155724;padding:20px 24px;">
      <h2 style="margin:0;color:#d4edda;">Payment Confirmed</h2>
    </div>
    <div style="padding:24px;background:#fff;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px;color:#666;width:140px;">Name</td><td style="padding:8px;font-weight:bold;">${user.fullName}</td></tr>
        <tr style="background:#f5f5f5;"><td style="padding:8px;color:#666;">Email</td><td style="padding:8px;">${user.email}</td></tr>
        <tr><td style="padding:8px;color:#666;">Country</td><td style="padding:8px;">${user.country}</td></tr>
        <tr style="background:#f5f5f5;"><td style="padding:8px;color:#666;">Amount Paid</td><td style="padding:8px;font-weight:bold;">${user.currency} ${user.amount.toLocaleString()}</td></tr>
        <tr><td style="padding:8px;color:#666;">User Key</td><td style="padding:8px;font-family:monospace;font-weight:bold;color:#C9A227;">${user.userKey}</td></tr>
        <tr style="background:#f5f5f5;"><td style="padding:8px;color:#666;">Status</td><td style="padding:8px;"><span style="background:#d4edda;color:#155724;padding:2px 8px;border-radius:4px;font-size:12px;">Paid</span></td></tr>
      </table>
    </div>
  </div>`;
}

/* ─── Exported email actions ─── */

export async function sendWelcomeEmail(user: { fullName: string; email: string }) {
  await send(user.email, "Welcome to FortuneX — Complete Your Registration", welcomeEmailHtml(user.fullName));
}

export async function sendPaymentConfirmationEmail(user: {
  fullName: string; email: string; country: string; amount: number; currency: string; userKey: string;
}) {
  await send(user.email, "Payment Confirmed — Your FortuneX Account is Active!", paymentConfirmationEmailHtml(user.fullName, user.userKey));
  if (ADMIN_EMAIL) {
    await send(ADMIN_EMAIL, `Payment Received: ${user.fullName}`, adminPaymentHtml(user));
  }
}

export async function sendAdminNewUserEmail(user: { fullName: string; email: string; phone: string; country: string; amount: number; currency: string }) {
  if (!ADMIN_EMAIL) return;
  await send(ADMIN_EMAIL, `New Registration: ${user.fullName}`, adminNewUserHtml(user));
}

export async function sendBulkEmail(recipients: string[], subject: string, html: string) {
  const client = getClient();
  if (!client) return { sent: 0, failed: recipients.length };
  let sent = 0, failed = 0;
  for (const to of recipients) {
    try {
      const { error } = await client.emails.send({ from: from(), to, subject, html });
      if (error) failed++; else sent++;
    } catch {
      failed++;
    }
  }
  logger.info({ sent, failed }, "Bulk email completed");
  return { sent, failed };
}

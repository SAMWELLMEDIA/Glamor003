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
const FROM_NAME   = process.env["FROM_NAME"]   || "Glamour Platform";
const FROM_EMAIL  = process.env["FROM_EMAIL"]  || "noreply@glamourplatform.ng";

function from() { return `${FROM_NAME} <${FROM_EMAIL}>`; }

async function send(to: string, subject: string, html: string) {
  const client = getClient();
  if (!client) return;
  try {
    const { error } = await client.emails.send({ from: from(), to, subject, html });
    if (error) logger.error({ error, to, subject }, "Resend error");
    else logger.info({ to, subject }, "Email sent");
  } catch (err) {
    logger.error({ err, to, subject }, "Email failed");
  }
}

/* ══════════════════════════════════════════════
   SHARED BUILDING BLOCKS
══════════════════════════════════════════════ */

const GOLD        = "#C9A227";
const GOLD_DARK   = "#A07C18";
const DARK        = "#0C0900";
const DARK_CARD   = "#130F02";
const DARK_BORDER = "#2A2200";
const TEXT_MAIN   = "#F5E9C8";
const TEXT_MUTED  = "#9A8A60";

/** Inline SVG "G" logo — works in all email clients */
const LOGO_SVG = `<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <circle cx="24" cy="24" r="24" fill="${GOLD}"/>
  <text x="24" y="32" font-family="Georgia,serif" font-size="24" font-weight="900" text-anchor="middle" fill="${DARK}">G</text>
</svg>`;

const LOGO_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString("base64")}`;

function emailWrapper(headerHtml: string, bodyHtml: string, footerNote = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="color-scheme" content="dark"/>
<meta name="x-apple-disable-message-reformatting"/>
<title>Glamour Platform</title>
</head>
<body style="margin:0;padding:0;background:#0a0800;font-family:Arial,Helvetica,sans-serif;">

<!-- Outer wrapper -->
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0800;padding:32px 16px;">
<tr><td align="center">

<!-- Email card -->
<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;border-radius:16px;overflow:hidden;border:1px solid ${DARK_BORDER};background:${DARK_CARD};">

  <!-- HEADER -->
  <tr>
    <td style="background:linear-gradient(135deg,${DARK} 0%,#1C1400 100%);padding:0;">
      <!-- Gold top bar -->
      <div style="height:4px;background:linear-gradient(90deg,${GOLD_DARK},${GOLD},#E4BC45,${GOLD},${GOLD_DARK});"></div>
      ${headerHtml}
    </td>
  </tr>

  <!-- BODY -->
  <tr>
    <td style="background:${DARK_CARD};padding:40px 40px 32px;">
      ${bodyHtml}
    </td>
  </tr>

  <!-- DIVIDER -->
  <tr>
    <td style="padding:0 40px;">
      <div style="height:1px;background:linear-gradient(90deg,transparent,${DARK_BORDER},transparent);"></div>
    </td>
  </tr>

  <!-- FOOTER -->
  <tr>
    <td style="background:${DARK};padding:24px 40px;text-align:center;">
      <img src="${LOGO_DATA_URI}" width="32" height="32" alt="G" style="display:inline-block;border-radius:50%;margin-bottom:12px;"/>
      <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:${GOLD};letter-spacing:1px;">GLAMOUR PLATFORM</p>
      <p style="margin:0 0 12px;font-size:11px;color:${TEXT_MUTED};">Africa's Digital Earnings Ecosystem</p>
      ${footerNote ? `<p style="margin:0 0 12px;font-size:11px;color:${TEXT_MUTED};">${footerNote}</p>` : ""}
      <p style="margin:0;font-size:10px;color:#5a4e30;">
        © 2026 Glamour Platform · FortuneX &nbsp;|&nbsp;
        <a href="https://glamourplatform.ng" style="color:${TEXT_MUTED};text-decoration:none;">glamourplatform.ng</a>
      </p>
    </td>
  </tr>

  <!-- Bottom gold bar -->
  <tr>
    <td style="height:3px;background:linear-gradient(90deg,${GOLD_DARK},${GOLD},#E4BC45,${GOLD},${GOLD_DARK});"></td>
  </tr>

</table>
<!-- /Email card -->

</td></tr>
</table>
<!-- /Outer wrapper -->

</body>
</html>`;
}

function logoHeader(tagline: string) {
  return `
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="padding:36px 40px 32px;text-align:center;">
        <img src="${LOGO_DATA_URI}" width="56" height="56" alt="Glamour" style="display:inline-block;border-radius:50%;margin-bottom:16px;box-shadow:0 0 24px rgba(201,162,39,0.35);"/>
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:3px;color:${GOLD};text-transform:uppercase;">${tagline}</p>
      </td>
    </tr>
  </table>`;
}

function goldHeading(text: string) {
  return `<h1 style="margin:0 0 20px;font-size:26px;font-weight:900;color:#FFFFFF;line-height:1.25;">${text}</h1>`;
}

function bodyText(html: string) {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${TEXT_MAIN};">${html}</p>`;
}

function goldHighlight(text: string) {
  return `<span style="color:${GOLD};font-weight:700;">${text}</span>`;
}

function infoCard(rows: { label: string; value: string; highlight?: boolean }[]) {
  const rowsHtml = rows.map((r, i) => `
    <tr style="background:${i % 2 === 0 ? "rgba(201,162,39,0.04)" : "transparent"};">
      <td style="padding:10px 16px;font-size:12px;color:${TEXT_MUTED};width:140px;border-right:1px solid ${DARK_BORDER};">${r.label}</td>
      <td style="padding:10px 16px;font-size:13px;font-weight:${r.highlight ? "700" : "500"};color:${r.highlight ? GOLD : TEXT_MAIN};">${r.value}</td>
    </tr>`).join("");

  return `
  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="border-radius:10px;overflow:hidden;border:1px solid ${DARK_BORDER};margin:20px 0;">
    ${rowsHtml}
  </table>`;
}

function goldKeyBox(userKey: string) {
  return `
  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="border-radius:12px;overflow:hidden;border:2px solid ${GOLD};margin:24px 0;background:linear-gradient(135deg,rgba(201,162,39,0.07),rgba(201,162,39,0.03));">
    <tr>
      <td style="padding:28px 24px;text-align:center;">
        <p style="margin:0 0 8px;font-size:10px;font-weight:700;letter-spacing:3px;color:${TEXT_MUTED};text-transform:uppercase;">Your Unique User Key</p>
        <p style="margin:0 0 8px;font-size:22px;font-weight:900;color:${GOLD};letter-spacing:4px;word-break:break-all;font-family:'Courier New',monospace;">${userKey}</p>
        <p style="margin:0;font-size:11px;color:${TEXT_MUTED};">Save this securely — it is your lifetime access credential</p>
      </td>
    </tr>
  </table>`;
}

function ctaButton(text: string, href: string) {
  return `
  <table cellpadding="0" cellspacing="0" border="0" style="margin:28px auto;">
    <tr>
      <td style="border-radius:100px;background:linear-gradient(135deg,${GOLD},${GOLD_DARK});box-shadow:0 8px 24px rgba(201,162,39,0.35);">
        <a href="${href}" style="display:inline-block;padding:14px 36px;font-size:14px;font-weight:700;color:${DARK};text-decoration:none;letter-spacing:0.5px;">${text}</a>
      </td>
    </tr>
  </table>`;
}

function stepsBlock(steps: string[]) {
  return steps.map((s, i) => `
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
    <tr>
      <td style="width:32px;vertical-align:top;padding-top:1px;">
        <div style="width:24px;height:24px;border-radius:50%;background:rgba(201,162,39,0.15);text-align:center;line-height:24px;font-size:11px;font-weight:700;color:${GOLD};">${i + 1}</div>
      </td>
      <td style="padding-left:12px;font-size:14px;color:${TEXT_MAIN};line-height:1.5;">${s}</td>
    </tr>
  </table>`).join("");
}

function divider() {
  return `<div style="height:1px;background:linear-gradient(90deg,transparent,${DARK_BORDER},transparent);margin:24px 0;"></div>`;
}

function goldLabel(text: string) {
  return `<p style="margin:0 0 12px;font-size:10px;font-weight:700;letter-spacing:3px;color:${TEXT_MUTED};text-transform:uppercase;">${text}</p>`;
}

/* ══════════════════════════════════════════════
   EMAIL TEMPLATES
══════════════════════════════════════════════ */

export function welcomeEmailHtml(fullName: string): string {
  const header = logoHeader("Glamour Platform · Welcome");
  const body = `
    ${goldHeading(`Welcome, ${fullName}!`)}
    ${bodyText(`You've just taken the first step toward a new income stream. Your registration on ${goldHighlight("Glamour Platform")} has been received and we're excited to have you.`)}
    ${bodyText(`To unlock your account and gain access to all ${goldHighlight("6 income streams")}, complete your one-time payment using the bank details on the registration page.`)}

    ${divider()}
    ${goldLabel("What Happens Next")}
    ${stepsBlock([
      "Complete your one-time registration payment via bank transfer",
      "Send your payment receipt to our support team",
      "Your account is verified and activated within 24 hours",
      "You receive your unique <strong style='color:${GOLD}'>User Key</strong> by email",
      "Log in to the Glamour app and start earning today",
    ])}
    ${divider()}

    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="border-radius:10px;background:rgba(201,162,39,0.05);border:1px solid rgba(201,162,39,0.2);margin:20px 0;">
      <tr>
        <td style="padding:20px 24px;">
          ${goldLabel("6 Income Streams Awaiting You")}
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            ${["GlamWorks — Remote jobs with European companies",
               "Glam Status — Earn per view on your posts",
               "Glam Fitness — Track activity and earn daily",
               "GlamFaceTime — Earn for virtual calls",
               "Glam Lingua — Teach African languages online",
               "Global Access — Gig tasks for all skill levels"].map(s => `
            <tr>
              <td style="padding:5px 0;font-size:13px;color:${TEXT_MAIN};">
                <span style="color:${GOLD};margin-right:8px;">✦</span>${s}
              </td>
            </tr>`).join("")}
          </table>
        </td>
      </tr>
    </table>

    ${bodyText(`Questions? Reply to this email — our team is always here for you.`)}
    <p style="margin:24px 0 0;font-size:14px;font-weight:700;color:${GOLD};">The Glamour Team</p>
  `;
  return emailWrapper(header, body, "You received this email because you registered on Glamour Platform.");
}

export function paymentConfirmationEmailHtml(fullName: string, userKey: string): string {
  const header = logoHeader("Payment Confirmed · Account Active");
  const body = `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
      <tr>
        <td style="text-align:center;">
          <div style="width:64px;height:64px;border-radius:50%;background:rgba(201,162,39,0.1);border:2px solid ${GOLD};display:inline-table;text-align:center;line-height:64px;margin-bottom:16px;box-shadow:0 0 32px rgba(201,162,39,0.25);">
            <span style="font-size:28px;line-height:64px;display:inline-block;">✓</span>
          </div>
        </td>
      </tr>
    </table>

    ${goldHeading(`Congratulations, ${fullName}!`)}
    ${bodyText(`Your payment has been ${goldHighlight("confirmed and verified")}. Your FortuneX account is now fully activated and ready to use.`)}

    ${goldKeyBox(userKey)}

    ${divider()}
    ${goldLabel("Your Next Steps")}
    ${stepsBlock([
      "Download the Glamour app on your device",
      `Log in using your email and the User Key above`,
      "Complete your profile to unlock all 6 income streams",
      "Explore GlamWorks and get matched with remote European jobs",
      "Start earning — your first task could be today",
    ])}
    ${divider()}

    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="border-radius:10px;background:rgba(201,162,39,0.05);border:1px solid rgba(201,162,39,0.2);margin:20px 0;">
      <tr>
        <td style="padding:20px 24px;">
          ${goldLabel("Keep Your Key Safe")}
          ${bodyText(`Your User Key is your ${goldHighlight("permanent access credential")}. Store it somewhere safe — a notes app, screenshot, or password manager. You'll need it every time you log in to the Glamour app.`)}
        </td>
      </tr>
    </table>

    ${divider()}

    <!-- WhatsApp VIP Group -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="border-radius:12px;overflow:hidden;border:1px solid #1a4d2e;margin:20px 0;background:linear-gradient(135deg,#0a2e18,#0d3b20);">
      <tr>
        <td style="padding:28px 24px;text-align:center;">
          <p style="margin:0 0 4px;font-size:10px;font-weight:700;letter-spacing:3px;color:#4ade80;text-transform:uppercase;">Exclusive Member Benefit</p>
          <p style="margin:0 0 12px;font-size:20px;font-weight:900;color:#FFFFFF;">Join Our VIP WhatsApp Group</p>
          <p style="margin:0 0 20px;font-size:13px;color:#a7f3c0;line-height:1.6;">Get insider tips, early task alerts, earnings updates, and direct support from the Glamour team — exclusively for paid members like you.</p>
          <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
            <tr>
              <td style="border-radius:100px;background:linear-gradient(135deg,#25D366,#128C7E);box-shadow:0 8px 24px rgba(37,211,102,0.4);">
                <a href="https://chat.whatsapp.com/EMkDJlMyBuVAvOgnU37AGN"
                   style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none;letter-spacing:0.5px;">
                  📲 &nbsp;Join VIP Group Now
                </a>
              </td>
            </tr>
          </table>
          <p style="margin:16px 0 0;font-size:11px;color:#4ade80;opacity:0.7;">Tap the button above or visit: chat.whatsapp.com/EMkDJlMyBuVAvOgnU37AGN</p>
        </td>
      </tr>
    </table>

    ${bodyText(`Welcome to the Glamour family — we can't wait to see you thrive.`)}
    <p style="margin:24px 0 0;font-size:14px;font-weight:700;color:${GOLD};">The Glamour Team</p>
  `;
  return emailWrapper(header, body, "Your account is now active. Keep your User Key private at all times.");
}

export function paymentReminderEmailHtml(fullName: string): string {
  const header = logoHeader("Action Required · Complete Your Payment");
  const body = `
    ${goldHeading(`Don't Miss Out, ${fullName}`)}
    ${bodyText(`You registered on Glamour Platform — great first step! But your account is still ${goldHighlight("pending activation")} because your payment hasn't been confirmed yet.`)}
    ${bodyText(`Your spot is still reserved. Complete your one-time bank transfer now and get access to all 6 income streams before your spot is reassigned.`)}

    ${divider()}

    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="border-radius:10px;background:rgba(201,162,39,0.05);border:1px solid rgba(201,162,39,0.2);margin:20px 0;">
      <tr>
        <td style="padding:20px 24px;text-align:center;">
          ${goldLabel("One-Time Registration Fee")}
          <p style="margin:0 0 4px;font-size:36px;font-weight:900;color:#FFFFFF;">₦14,000</p>
          <p style="margin:0;font-size:12px;color:${TEXT_MUTED};">Nigeria · One payment · Lifetime access</p>
        </td>
      </tr>
    </table>

    ${divider()}
    ${goldLabel("What You Unlock")}
    ${stepsBlock([
      "GlamWorks — Remote jobs paying in Euros",
      "Glam Status — Passive earnings per post view",
      "Glam Fitness — Daily activity rewards",
      "GlamFaceTime, Glam Lingua, and Global Access",
    ])}
    ${divider()}

    ${bodyText(`Reply to this email if you have questions about the payment process — we'll guide you step by step.`)}
    <p style="margin:24px 0 0;font-size:14px;font-weight:700;color:${GOLD};">The Glamour Team</p>
  `;
  return emailWrapper(header, body, "You received this as a reminder about your pending Glamour registration.");
}

export function motivationEmailHtml(fullName: string): string {
  const header = logoHeader("Keep Going · You're Building Something Real");
  const body = `
    ${goldHeading(`Stay Consistent, ${fullName} 🔥`)}
    ${bodyText(`Success on Glamour comes to those who show up every single day. Whether you're completing tasks, growing your Glam Status audience, or staying active on Glam Fitness — ${goldHighlight("every action adds up.")}`)}

    ${divider()}

    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="border-radius:10px;background:rgba(201,162,39,0.05);border:1px solid rgba(201,162,39,0.2);margin:20px 0;">
      <tr>
        <td style="padding:24px;">
          ${goldLabel("Today's Focus Areas")}
          ${["Complete your daily GlamWorks task for consistent income",
             "Post one update to grow your Glam Status audience",
             "Log your fitness activity — every step earns",
             "Check for new gig opportunities on Global Access",
             "Refer a friend and earn a bonus on their activation"].map(s => `
          <p style="margin:0 0 10px;font-size:14px;color:${TEXT_MAIN};padding-left:20px;position:relative;">
            <span style="color:${GOLD};margin-right:8px;font-weight:700;">→</span>${s}
          </p>`).join("")}
        </td>
      </tr>
    </table>

    ${divider()}

    <table width="100%" cellpadding="0" cellspacing="0" border="0"
      style="border-radius:10px;background:${DARK};border:1px solid ${DARK_BORDER};margin:20px 0;">
      <tr>
        <td style="padding:24px;text-align:center;">
          <p style="margin:0 0 8px;font-size:20px;font-weight:900;color:#FFFFFF;font-style:italic;">"Small daily improvements are the key to staggering long-term results."</p>
          <p style="margin:0;font-size:12px;color:${TEXT_MUTED};">The Glamour Platform Philosophy</p>
        </td>
      </tr>
    </table>

    ${bodyText(`The entire Glamour community is behind you. Keep going — your breakthrough is closer than you think.`)}
    <p style="margin:24px 0 0;font-size:14px;font-weight:700;color:${GOLD};">Stay golden — The Glamour Team</p>
  `;
  return emailWrapper(header, body);
}

/* ──────────── Admin Notification Emails ──────────── */

function adminNewUserHtml(user: { fullName: string; email: string; phone: string; country: string; amount: number; currency: string }): string {
  const header = `
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="padding:28px 40px 24px;">
        <table cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="vertical-align:middle;padding-right:14px;">
              <img src="${LOGO_DATA_URI}" width="40" height="40" alt="G" style="border-radius:50%;display:block;"/>
            </td>
            <td style="vertical-align:middle;">
              <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:3px;color:${TEXT_MUTED};text-transform:uppercase;">Admin Alert</p>
              <p style="margin:2px 0 0;font-size:18px;font-weight:900;color:#FFFFFF;">New Registration</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;

  const body = `
    ${bodyText(`A new user just registered on ${goldHighlight("Glamour Platform")}. Review their details below.`)}
    ${infoCard([
      { label: "Full Name",  value: user.fullName,                   highlight: true },
      { label: "Email",      value: user.email },
      { label: "Phone",      value: user.phone },
      { label: "Country",    value: user.country },
      { label: "Amount Due", value: `${user.currency} ${user.amount.toLocaleString()}`, highlight: true },
      { label: "Status",     value: "⏳  Pending Payment" },
    ])}
    ${bodyText(`Go to the admin dashboard to view, verify, or follow up with this user.`)}
  `;
  return emailWrapper(header, body, "Admin-only notification · Glamour Platform");
}

function adminPaymentHtml(user: { fullName: string; email: string; country: string; amount: number; currency: string; userKey: string }): string {
  const header = `
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="padding:28px 40px 24px;">
        <table cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="vertical-align:middle;padding-right:14px;">
              <img src="${LOGO_DATA_URI}" width="40" height="40" alt="G" style="border-radius:50%;display:block;"/>
            </td>
            <td style="vertical-align:middle;">
              <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:3px;color:${TEXT_MUTED};text-transform:uppercase;">Admin Alert</p>
              <p style="margin:2px 0 0;font-size:18px;font-weight:900;color:#FFFFFF;">Payment Confirmed ✓</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;

  const body = `
    ${bodyText(`${goldHighlight(user.fullName)} has been marked as ${goldHighlight("Paid")}. Their User Key has been generated and sent to them automatically.`)}
    ${infoCard([
      { label: "Full Name",   value: user.fullName, highlight: true },
      { label: "Email",       value: user.email },
      { label: "Country",     value: user.country },
      { label: "Amount Paid", value: `${user.currency} ${user.amount.toLocaleString()}`, highlight: true },
      { label: "User Key",    value: user.userKey, highlight: true },
      { label: "Status",      value: "✅  Paid & Active" },
    ])}
    ${bodyText(`A confirmation email with the User Key has been delivered to the member.`)}
  `;
  return emailWrapper(header, body, "Admin-only notification · Glamour Platform");
}

/* ══════════════════════════════════════════════
   EXPORTED ACTIONS
══════════════════════════════════════════════ */

export async function sendWelcomeEmail(user: { fullName: string; email: string }) {
  await send(
    user.email,
    `Welcome to Glamour Platform, ${user.fullName} — Activate Your Account`,
    welcomeEmailHtml(user.fullName)
  );
}

export async function sendPaymentConfirmationEmail(user: {
  fullName: string; email: string; country: string; amount: number; currency: string; userKey: string;
}) {
  await send(
    user.email,
    `🎉 Payment Confirmed — Your Glamour Account is Now Active!`,
    paymentConfirmationEmailHtml(user.fullName, user.userKey)
  );
  if (ADMIN_EMAIL) {
    await send(ADMIN_EMAIL, `Payment Received: ${user.fullName}`, adminPaymentHtml(user));
  }
}

export async function sendAdminNewUserEmail(user: {
  fullName: string; email: string; phone: string; country: string; amount: number; currency: string;
}) {
  if (!ADMIN_EMAIL) return;
  await send(ADMIN_EMAIL, `New Registration: ${user.fullName} · Glamour Platform`, adminNewUserHtml(user));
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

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

function getBrevoKey(): string | null {
  return process.env["SMTP_PASS"] || null;
}

function getMailerSendKey(): string | null {
  return process.env["MAILERSEND_API_KEY"] || null;
}

async function sendViaBrevo(to: string, subject: string, html: string): Promise<void> {
  if (brevoQuotaRemaining() <= 0) throw new Error("Brevo daily quota exhausted");
  const apiKey = getBrevoKey();
  if (!apiKey) throw new Error("Brevo API key not configured");
  const fromName  = FROM_NAME;
  const fromEmail = FROM_EMAIL;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender:      { name: fromName, email: fromEmail },
      to:          [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo API error ${res.status}: ${body}`);
  }
  trackBrevo(1);
}

async function sendViaMailerSend(to: string, subject: string, html: string): Promise<void> {
  if (mailersendQuotaRemaining() <= 0) throw new Error("MailerSend daily quota exhausted");
  const apiKey = getMailerSendKey();
  if (!apiKey) throw new Error("MailerSend API key not configured");
  const res = await fetch("https://api.mailersend.com/v1/email", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from:    { email: FROM_EMAIL, name: FROM_NAME },
      to:      [{ email: to }],
      subject,
      html,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`MailerSend API error ${res.status}: ${body}`);
  }
  trackMailerSend(1);
}

async function send(to: string, subject: string, html: string): Promise<string | null> {
  const client = getClient();
  if (client) {
    try {
      const { error } = await client.emails.send({ from: from(), to, subject, html });
      if (!error) { logger.info({ to, subject, provider: "resend" }, "Email sent"); return "resend"; }
      logger.warn({ error, to, subject }, "Resend failed — trying Brevo fallback");
    } catch (err) {
      logger.warn({ err, to, subject }, "Resend error — trying Brevo fallback");
    }
  }
  try {
    await sendViaBrevo(to, subject, html);
    logger.info({ to, subject, provider: "brevo" }, "Email sent via Brevo fallback");
    return "brevo";
  } catch (err) {
    logger.warn({ err, to, subject }, "Brevo failed — trying MailerSend fallback");
  }
  try {
    await sendViaMailerSend(to, subject, html);
    logger.info({ to, subject, provider: "mailersend" }, "Email sent via MailerSend fallback");
    return "mailersend";
  } catch (err) {
    logger.error({ err, to, subject }, "MailerSend fallback also failed");
    return null;
  }
}

/* ══════════════════════════════════════════════════════
   DESIGN TOKENS — matching the reference template
══════════════════════════════════════════════════════ */
const BG        = "#020617";
const CARD      = "#0f172a";
const CARD_HDR  = "#0b1220";
const GOLD      = "#C9A227";
const GOLD_DK   = "#b8911f";
const T1        = "#ffffff";
const T2        = "#e2e8f0";
const T3        = "#cbd5e1";
const T4        = "#94a3b8";
const T5        = "#64748b";
const DIVIDER   = "#1f2937";
const WA_GREEN  = "#16a34a";
const WA_LINK   = "https://chat.whatsapp.com/FTpOMYepTw73wgyJ4cjwMC?mode=gi_t";

/* Inline "G" logo SVG as base64 data URI */
const LOGO_SVG      = `<svg width="120" height="40" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="20" fill="${GOLD}"/><text x="20" y="27" font-family="Georgia,serif" font-size="20" font-weight="900" text-anchor="middle" fill="#020617">G</text><text x="50" y="26" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="${GOLD}">GLAMOUR</text></svg>`;
const LOGO_URI      = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString("base64")}`;

/* ══════════════════════════════════════════════════════
   SHARED LAYOUT HELPERS
══════════════════════════════════════════════════════ */

/** Full email shell */
function shell(inner: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <meta name="x-apple-disable-message-reformatting"/>
  <title>Glamour Platform</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
</head>
<body style="margin:0;padding:0;background-color:${BG};font-family:Inter,Arial,sans-serif;">

  <div style="padding:50px 15px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">

      <!-- Card -->
      <table width="650" cellpadding="0" cellspacing="0" border="0" style="max-width:650px;width:100%;background-color:${CARD};border-radius:18px;overflow:hidden;box-shadow:0 25px 80px rgba(0,0,0,0.65);border:1px solid rgba(201,162,39,0.15);">

        ${inner}

        <!-- FOOTER -->
        <tr>
          <td style="text-align:center;padding:18px;font-size:11px;color:${T5};">
            © 2026 Glamour Platform. All rights reserved.
          </td>
        </tr>

      </table>
      <!-- /Card -->

    </td></tr></table>
  </div>

</body>
</html>`;
}

/** Logo header row */
function header(): string {
  return `
  <tr>
    <td style="text-align:center;padding:25px;background-color:${CARD_HDR};">
      <img src="${LOGO_URI}" width="120" height="40" alt="Glamour" style="display:inline-block;border:0;"/>
    </td>
  </tr>`;
}

/** Title + subtitle row */
function titleRow(title: string, subtitle: string): string {
  return `
  <tr>
    <td style="text-align:center;padding:30px 25px 10px;">
      <h1 style="margin:0;color:${GOLD};font-size:28px;font-weight:700;">${title}</h1>
      <p style="color:${T3};font-size:14px;margin-top:10px;">${subtitle}</p>
    </td>
  </tr>`;
}

/** Plain body text row */
function bodyRow(html: string): string {
  return `
  <tr>
    <td style="padding:0 25px;color:${T2};font-size:14px;line-height:1.8;">
      ${html}
    </td>
  </tr>`;
}

/** Gold-bordered benefit/info card */
function benefitCard(titleText: string, items: string[]): string {
  return `
  <tr>
    <td style="padding:10px 25px;">
      <div style="padding:18px;border-radius:14px;background:linear-gradient(145deg,${CARD_HDR},${CARD});border:1px solid rgba(201,162,39,0.25);">
        <p style="color:${GOLD};font-weight:600;margin:0 0 10px;">${titleText}</p>
        <p style="margin:0;color:${T3};font-size:13px;line-height:1.8;">
          ${items.map(i => `• ${i}`).join("<br/>")}
        </p>
      </div>
    </td>
  </tr>`;
}

/** Centered info/price card (dark) */
function infoCard(label: string, value: string, note: string): string {
  return `
  <tr>
    <td style="padding:10px 25px;">
      <div style="text-align:center;padding:18px;background-color:${CARD_HDR};border-radius:14px;border:1px solid rgba(201,162,39,0.2);">
        <p style="color:${T4};font-size:13px;margin:0;">${label}</p>
        <h2 style="margin:8px 0 0;color:${GOLD};font-size:22px;">${value}</h2>
        <p style="color:${T3};font-size:12px;margin-top:5px;">${note}</p>
      </div>
    </td>
  </tr>`;
}

/** Key box — for User Key display */
function keyCard(userKey: string): string {
  return `
  <tr>
    <td style="padding:10px 25px;">
      <div style="text-align:center;padding:24px 18px;background-color:${CARD_HDR};border-radius:14px;border:1px solid rgba(201,162,39,0.35);">
        <p style="color:${T4};font-size:11px;margin:0 0 8px;letter-spacing:2px;text-transform:uppercase;">Your Unique User Key</p>
        <p style="color:${GOLD};font-size:20px;font-weight:700;margin:0 0 8px;letter-spacing:4px;font-family:'Courier New',monospace;word-break:break-all;">${userKey}</p>
        <p style="color:${T4};font-size:12px;margin:0;">Keep this safe — it is your lifetime access credential</p>
      </div>
    </td>
  </tr>`;
}

/** Step list card */
function stepsCard(title: string, steps: string[]): string {
  const rows = steps.map((s, i) => `
    <tr>
      <td style="width:28px;vertical-align:top;padding:5px 8px 5px 0;">
        <div style="width:22px;height:22px;border-radius:50%;background:rgba(201,162,39,0.15);text-align:center;line-height:22px;font-size:11px;font-weight:700;color:${GOLD};">${i + 1}</div>
      </td>
      <td style="font-size:13px;color:${T3};padding:5px 0;line-height:1.5;">${s}</td>
    </tr>`).join("");

  return `
  <tr>
    <td style="padding:10px 25px;">
      <div style="padding:18px;border-radius:14px;background:linear-gradient(145deg,${CARD_HDR},${CARD});border:1px solid rgba(201,162,39,0.2);">
        <p style="color:${GOLD};font-weight:600;margin:0 0 14px;">${title}</p>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
      </div>
    </td>
  </tr>`;
}

/** Gold CTA button row */
function ctaRow(label: string, href: string, trustNote = "Secure encrypted processing. Your information is fully protected."): string {
  return `
  <tr>
    <td style="text-align:center;padding:25px;">
      <a href="${href}" style="display:inline-block;padding:15px 32px;border-radius:12px;font-weight:600;text-decoration:none;color:${BG};background:linear-gradient(90deg,${GOLD},${GOLD_DK});box-shadow:0 12px 30px rgba(201,162,39,0.3);font-size:15px;">${label}</a>
    </td>
  </tr>
  <tr>
    <td style="text-align:center;padding:0 25px 25px;color:${T4};font-size:12.5px;line-height:1.6;">
      ${trustNote}
    </td>
  </tr>`;
}

/** WhatsApp group row */
function waRow(note = "Need help or updates?"): string {
  return `
  <tr>
    <td style="text-align:center;padding:20px;border-top:1px solid ${DIVIDER};">
      <p style="color:${T3};font-size:13px;margin:0 0 10px;">${note}</p>
      <a href="${WA_LINK}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:${WA_GREEN};color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;">
        📲 Join WhatsApp Group
      </a>
    </td>
  </tr>`;
}

/** Admin-style info table */
function adminTable(rows: { label: string; value: string; gold?: boolean }[]): string {
  const trs = rows.map((r, i) => `
    <tr style="background:${i % 2 === 0 ? "rgba(201,162,39,0.04)" : "transparent"};">
      <td style="padding:10px 16px;font-size:12px;color:${T4};width:140px;border-right:1px solid ${DIVIDER};">${r.label}</td>
      <td style="padding:10px 16px;font-size:13px;font-weight:${r.gold ? "700" : "500"};color:${r.gold ? GOLD : T2};">${r.value}</td>
    </tr>`).join("");

  return `
  <tr>
    <td style="padding:10px 25px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:10px;overflow:hidden;border:1px solid ${DIVIDER};">
        ${trs}
      </table>
    </td>
  </tr>`;
}

/** Divider row */
function divRow(): string {
  return `<tr><td style="padding:4px 25px;"><div style="height:1px;background:${DIVIDER};"></div></td></tr>`;
}

/* ══════════════════════════════════════════════════════
   EMAIL TEMPLATES
══════════════════════════════════════════════════════ */

export function welcomeEmailHtml(fullName: string, email: string): string {
  const resumeLink = `https://glamour-site.com.ng/register?resume=1&email=${encodeURIComponent(email)}`;
  return shell(`
    ${header()}
    ${titleRow("Activate Your Account", "Complete setup to unlock your Glamour dashboard")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>Your account has been successfully created. To access your full dashboard and activate all earning features, complete your one-time payment using the bank transfer details on the next page.</p>
      <p style="color:${T4};font-size:13px;">Your registration details are already saved — clicking the button below takes you straight to the payment step.</p>
    `)}
    ${benefitCard("What you unlock after activation:", [
      "Full dashboard access",
      "All 6 income streams activated",
      "GlamWorks remote job matching",
      "Glam Status — earn per post view",
      "Glam Fitness daily activity rewards",
      "Priority community support",
    ])}
    ${infoCard(
      "One-time activation fee",
      "Glamour Access Activation",
      "Secure one-time payment. No recurring charges."
    )}
    ${ctaRow("Activate My Account", resumeLink, "Tap the button to continue right where you left off.")}
    ${divRow()}
    ${waRow("Need help with activation or have questions?")}
  `);
}

export function paymentConfirmationEmailHtml(fullName: string, userKey: string, packageName?: string): string {
  const isGlamPrime = packageName === "Glam Prime";
  return shell(`
    ${header()}
    ${titleRow("Payment Confirmed ✓", "Your Glamour account is now fully active")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>Your payment has been verified and your account is now <strong style="color:${GOLD};">live and active</strong>. Welcome to the Glamour family — your earning journey starts today.</p>
    `)}
    <tr>
      <td style="padding:6px 25px 4px;">
        <div style="text-align:center;padding:10px 18px;border-radius:10px;${isGlamPrime ? `background:linear-gradient(90deg,rgba(201,162,39,0.18),rgba(201,162,39,0.08));border:1px solid rgba(201,162,39,0.4);` : `background:rgba(148,163,184,0.08);border:1px solid rgba(148,163,184,0.2);`}">
          <p style="margin:0;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:700;color:${isGlamPrime ? GOLD : T4};">
            ${isGlamPrime ? "✦ Glam Prime Member" : "Standard Member"}
          </p>
        </div>
      </td>
    </tr>
    ${keyCard(userKey)}
    ${stepsCard("Get started in 4 easy steps:", [
      "Download the Glamour app on your phone",
      "Log in using your email address and the User Key above",
      "Complete your profile to unlock all 6 income streams",
      "Start your first task and earn today",
    ])}
    ${benefitCard("What's now available to you:", [
      "GlamWorks — Remote jobs with European companies",
      "Glam Status — Earn per view on your posts",
      "Glam Fitness — Daily activity rewards",
      "GlamFaceTime — Earn for virtual calls",
      "Glam Lingua — Teach African languages online",
      "Global Access — Gig tasks for all skill levels",
    ])}
    ${divRow()}

    <!-- WhatsApp VIP Group (special styling for paid members) -->
    <tr>
      <td style="text-align:center;padding:20px;border-top:1px solid ${DIVIDER};">
        <p style="color:${T3};font-size:13px;margin:0 0 4px;">You're now a premium member 🎉</p>
        <p style="color:${T4};font-size:12px;margin:0 0 14px;">Join our VIP WhatsApp group for insider tips, task alerts & direct team support</p>
        <a href="${WA_LINK}" style="display:inline-block;padding:13px 28px;border-radius:10px;background:${WA_GREEN};color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;box-shadow:0 8px 20px rgba(22,163,74,0.35);">
          📲 Join VIP WhatsApp Group
        </a>
        <p style="color:${T5};font-size:11px;margin:12px 0 0;">For paid members only · chat.whatsapp.com/FTpOMYepTw73wgyJ4cjwMC</p>
      </td>
    </tr>
  `);
}

export function paymentReminderEmailHtml(fullName: string, email: string): string {
  const resumeLink = `https://glamour-site.com.ng/register?resume=1&email=${encodeURIComponent(email)}`;
  return shell(`
    ${header()}

    <!-- ⚠️ Fee increase alert — shown first -->
    <tr>
      <td style="padding:18px 25px 6px;">
        <div style="background:#7f1d1d;border:2px solid #ef4444;border-radius:14px;padding:18px 22px;text-align:center;">
          <p style="margin:0 0 6px;font-size:18px;font-weight:800;color:#ffffff;letter-spacing:0.3px;">
            ⚠️ PRICE INCREASE NOTICE
          </p>
          <p style="margin:0;font-size:15px;color:#fca5a5;line-height:1.6;">
            The Glamour registration fee will soon be increased from
            <strong style="color:#ffffff;">₦14,000</strong> to
            <strong style="color:#fbbf24;font-size:17px;">₦21,000.</strong><br/>
            <span style="color:#fca5a5;">Register NOW at the current price before it goes up!</span>
          </p>
        </div>
      </td>
    </tr>

    ${titleRow("Complete Your Activation", "Your spot is reserved — don't miss out")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>You registered on Glamour Platform — great first step! However, your account is still <strong style="color:${GOLD};">pending activation</strong> because your payment hasn't been confirmed yet.</p>
      <p>Complete your one-time bank transfer now to unlock your full dashboard and all 6 income streams.</p>
    `)}
    ${infoCard(
      "One-time activation fee",
      "Glamour Access Activation",
      "Secure one-time payment. No recurring charges."
    )}
    ${benefitCard("What you're missing out on:", [
      "GlamWorks — Remote jobs paying in Euros",
      "Glam Status — Passive income per post view",
      "Glam Fitness — Daily activity earnings",
      "GlamFaceTime, Glam Lingua & Global Access",
      "Priority support and VIP community access",
    ])}
    ${ctaRow("Activate My Account Now", resumeLink, "Tap to continue right where you left off — your details are already saved.")}
    ${divRow()}
    ${waRow("Need help with payment or have questions?")}
  `);
}

export function motivationEmailHtml(fullName: string): string {
  return shell(`
    ${header()}
    ${titleRow("Keep Going — You're Building Something Real 🔥", "Stay consistent and watch your income grow")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>Success on Glamour comes to those who show up every single day. Every task you complete, every post you share, every step you log — <strong style="color:${GOLD};">it all adds up.</strong></p>
    `)}
    ${benefitCard("Today's focus areas:", [
      "Complete your daily GlamWorks task for consistent income",
      "Post one update to grow your Glam Status audience",
      "Log your fitness activity — every step earns",
      "Check Global Access for new gig opportunities",
      "Refer a friend and earn a bonus on their activation",
    ])}
    <tr>
      <td style="padding:10px 25px;">
        <div style="text-align:center;padding:22px;background-color:${CARD_HDR};border-radius:14px;border:1px solid rgba(201,162,39,0.2);">
          <p style="color:${T1};font-size:17px;font-weight:600;font-style:italic;margin:0 0 8px;line-height:1.5;">"Small daily improvements are the key to staggering long-term results."</p>
          <p style="color:${T4};font-size:12px;margin:0;">The Glamour Platform Philosophy</p>
        </div>
      </td>
    </tr>
    ${bodyRow(`<p>The entire Glamour community is rooting for you. Keep going — your breakthrough is closer than you think.</p>`)}
    ${divRow()}
    ${waRow("Stay connected with your community")}
  `);
}

/* ══════════════════════════════════════════════════════
   HAPPY NEW MONTH — celebration campaign flyer
══════════════════════════════════════════════════════ */

export function happyNewMonthEmailHtml(fullName: string, email: string): string {
  const resumeLink = `https://glamour-site.com.ng/register?resume=1&email=${encodeURIComponent(email)}`;

  const month = new Date().toLocaleString("en-US", { month: "long" });

  const benefits = [
    { icon: "💼", title: "GlamWorks", desc: "Remote jobs with European companies — paid in Euros, right from your home" },
    { icon: "📸", title: "Glam Status", desc: "Post content, grow your audience, and earn per every view automatically" },
    { icon: "🏃", title: "Glam Fitness", desc: "Log your daily steps and workouts — your health literally pays you" },
    { icon: "🌍", title: "Global Access + 3 More", desc: "GlamFaceTime, Glam Lingua & Global Access gigs — 6 income streams, one activation" },
  ];

  const benefitCards: string[] = benefits.map(b => `
    <td style="width:50%;padding:6px;vertical-align:top;">
      <div style="background:linear-gradient(145deg,${CARD_HDR},#0d1527);border:1px solid rgba(201,162,39,0.22);border-radius:14px;padding:16px 14px;text-align:center;">
        <div style="font-size:26px;margin-bottom:8px;">${b.icon}</div>
        <p style="margin:0 0 6px;color:${GOLD};font-size:13px;font-weight:700;">${b.title}</p>
        <p style="margin:0;color:${T4};font-size:11.5px;line-height:1.55;">${b.desc}</p>
      </div>
    </td>`);

  return shell(`
    ${header()}

    <!-- ✨ Hero celebration banner -->
    <tr>
      <td style="padding:0;">
        <div style="background:linear-gradient(135deg,#0d1527 0%,#1a1200 50%,#0d1527 100%);padding:36px 25px 28px;text-align:center;position:relative;">
          <p style="margin:0 0 6px;font-size:34px;letter-spacing:2px;">🎉✨🎊</p>
          <h1 style="margin:0 0 6px;font-size:32px;font-weight:900;color:${GOLD};letter-spacing:1px;text-transform:uppercase;text-shadow:0 0 30px rgba(201,162,39,0.45);">Happy New Month!</h1>
          <p style="margin:0;font-size:15px;color:${T2};font-weight:600;letter-spacing:0.3px;">Welcome to <span style="color:${GOLD};">${month}</span> — a brand new chapter 🚀</p>
          <div style="margin-top:18px;display:inline-block;background:rgba(201,162,39,0.1);border:1px solid rgba(201,162,39,0.3);border-radius:30px;padding:6px 18px;">
            <p style="margin:0;color:${GOLD};font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">New Month · New Opportunities · New Income</p>
          </div>
        </div>
      </td>
    </tr>

    <!-- Greeting -->
    ${bodyRow(`
      <p style="margin:18px 0 8px;">Hi <strong style="color:${T1};">${fullName}</strong> 👋,</p>
      <p style="margin:0 0 10px;">A fresh month just dropped, and with it comes a <strong style="color:${GOLD};">fresh chance to change your financial story.</strong></p>
      <p style="margin:0;color:${T3};">While others are wishing for a better month, <strong style="color:${T1};">Glamour members are already earning.</strong> 6 income streams, zero commute — all accessible the moment your account is active.</p>
    `)}

    <!-- 4-benefit grid -->
    <tr>
      <td style="padding:10px 25px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>${benefitCards.slice(0, 2).join("")}</tr>
          <tr>${benefitCards.slice(2, 4).join("")}</tr>
        </table>
      </td>
    </tr>

    <!-- Discount + ₦12,000 bonus highlight -->
    <tr>
      <td style="padding:10px 25px;">
        <div style="text-align:center;padding:20px;border-radius:14px;background:linear-gradient(135deg,rgba(201,162,39,0.12),rgba(201,162,39,0.04));border:1px solid rgba(201,162,39,0.3);">
          <p style="margin:0 0 4px;color:${T4};font-size:11px;letter-spacing:1px;text-transform:uppercase;">✦ Registration Fee — One-Time Only</p>
          <h2 style="margin:4px 0 2px;color:${GOLD};font-size:38px;font-weight:900;line-height:1;">₦14,000</h2>
          <p style="margin:0 0 4px;color:${T4};font-size:12px;">Standard Package · All 6 income streams</p>
          <p style="margin:0 0 2px;color:${GOLD};font-size:13px;font-weight:800;">— or —</p>
          <h2 style="margin:2px 0 2px;color:${GOLD};font-size:28px;font-weight:900;line-height:1;">₦27,000</h2>
          <p style="margin:0 0 10px;color:${T4};font-size:12px;">Glam Prime ⭐ · 3× gains + GlamAI</p>
          <div style="height:1px;background:rgba(201,162,39,0.2);margin:10px 0;"></div>
          <p style="margin:6px 0 0;color:${T4};font-size:12px;letter-spacing:1px;text-transform:uppercase;">Plus Your Activation Bonus</p>
          <h3 style="margin:4px 0;color:${GOLD};font-size:22px;font-weight:900;">₦12,000 Welcome Bonus</h3>
          <p style="margin:0;color:${T3};font-size:12px;">Credited instantly on account activation — no conditions, no waiting.</p>
        </div>
      </td>
    </tr>

    <!-- FOMO / urgency banner -->
    <tr>
      <td style="padding:10px 25px;">
        <div style="background:#431407;border:2px solid #f97316;border-radius:14px;padding:18px 22px;text-align:center;">
          <p style="margin:0 0 6px;font-size:17px;font-weight:800;color:#ffffff;">⏰ Don't Miss Your Spot — Join Today</p>
          <p style="margin:0;font-size:14px;color:#fdba74;line-height:1.6;">
            Standard (₦14,000) or Glam Prime (₦27,000) — <strong style="color:#ffffff;">one-time fee, lifetime access.</strong><br/>
            Transfer to <strong style="color:#fbbf24;">Sterling Bank · Glamour Fee FLW · 8810780504</strong> and upload your receipt.<br/>
            <span style="font-size:13px;color:#fed7aa;">Your account will be activated within 24 hours.</span>
          </p>
        </div>
      </td>
    </tr>

    ${bodyRow(`
      <p style="margin:14px 0 0;text-align:center;color:${T4};font-size:13px;">
        One-time fee. <strong style="color:${T1};">No monthly subscriptions. No renewals. Ever.</strong><br/>
        Pay once — earn for a lifetime. 🔑
      </p>
    `)}

    <!-- CTA -->
    ${ctaRow(
      "✨ Complete Your Registration — Upload Your Receipt →",
      resumeLink,
      "Tap the button to complete your registration — your details are already saved."
    )}

    ${divRow()}
    ${waRow(`Join thousands already earning on Glamour this ${month}`)}
  `);
}

/* ══════════════════════════════════════════════════════
   INTERNATIONAL PAYMENTS RESTORED — multi-country
══════════════════════════════════════════════════════ */

export function internationalEmailHtml(fullName: string, email: string, country: string): string {
  const resumeLink = `https://glamour-site.com.ng/register?resume=1&email=${encodeURIComponent(email)}`;
  const uploadLink = `https://glamour-site.com.ng/register?resume=1&email=${encodeURIComponent(email)}&tab=receipt`;
  return shell(`
    ${header()}

    <!-- Celebration banner -->
    <tr>
      <td style="padding:18px 25px 0px;">
        <div style="text-align:center;padding:16px;border-radius:14px;background:linear-gradient(135deg,rgba(201,162,39,0.12),rgba(201,162,39,0.04));border:1px solid rgba(201,162,39,0.25);">
          <p style="margin:0 0 4px;font-size:22px;">🎉</p>
          <p style="margin:0;font-size:12px;font-weight:700;color:${GOLD};letter-spacing:1px;text-transform:uppercase;">Great News for ${country}</p>
        </div>
      </td>
    </tr>

    ${titleRow("International Payments Are Back!", "Complete your Glamour registration today and start earning in Euros")}

    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>We have <strong style="color:${GOLD};">exciting news</strong> for you! The temporary maintenance restriction on foreign payment methods has been <strong style="color:${GOLD};">officially lifted</strong>.</p>
      <p>You can now successfully complete your Glamour registration payment using our newly available <strong style="color:${T1};">International Payment System</strong> — designed specifically for members across Africa.</p>
      <p style="color:${T4};font-size:13px;">Thousands of earners on Glamour are already getting paid. Your spot is reserved and waiting.</p>
    `)}

    ${stepsCard("How to activate your account:", [
      `<strong style="color:${T1};">Click "Activate Account"</strong> below to return to your registration page.`,
      `<strong style="color:${T1};">Make your payment</strong> using the new international system. Your one-time fee unlocks lifetime access.`,
      `<strong style="color:${T1};">Already paid?</strong> Tap <a href="${uploadLink}" style="color:${GOLD};text-decoration:underline;">Upload Receipt</a> to submit your proof.`,
      `<strong style="color:${T1};">Get activated</strong> — once your receipt is confirmed, your account goes live immediately.`,
      `<strong style="color:${T1};">Log in & earn</strong> — start enjoying all 6 income streams on Glamour right away!`
    ])}

    ${bodyRow(`
      <p style="color:${T4};font-size:13px;text-align:center;margin-top:8px;">
        <span style="display:inline-block;padding:6px 14px;border-radius:10px;background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.15);color:#86efac;font-size:12px;">
          ⏰ Activation is usually completed within a few minutes after receipt upload
        </span>
      </p>
    `)}

    ${ctaRow("Activate My Account", resumeLink, "Secure encrypted processing. Your information is fully protected.")}

    <tr>
      <td style="text-align:center;padding:0 25px 20px;">
        <a href="${uploadLink}" style="display:inline-block;padding:12px 26px;border-radius:10px;font-weight:600;text-decoration:none;color:${GOLD};background:transparent;border:1.5px solid rgba(201,162,39,0.4);font-size:14px;">
          📄 Already Paid? Upload Receipt
        </a>
      </td>
    </tr>

    ${benefitCard("What awaits you inside Glamour:", [
      "GlamWorks — Remote jobs with European companies paying in Euros",
      "Glam Status — Earn every time someone views your content",
      "Glam Fitness — Daily activity & health tracking rewards",
      "GlamFaceTime — Get paid for virtual consultations & calls",
      "Glam Lingua — Teach African languages to global learners",
      "Global Access — Gig tasks matched to your skills & schedule",
    ])}

    ${divRow()}

    <!-- Support footer -->
    <tr>
      <td style="text-align:center;padding:20px;border-top:1px solid ${DIVIDER};">
        <p style="color:${T3};font-size:13px;margin:0 0 10px;">Need help activating or have questions?</p>
        <a href="${WA_LINK}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:${WA_GREEN};color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;">
          📱 Chat Support on WhatsApp
        </a>
        <p style="color:${T5};font-size:11px;margin:12px 0 0;">Reply to this email or reach us anytime — we're here to help.</p>
      </td>
    </tr>
  `);
}

/* ══════════════════════════════════════════════════════
   ADMIN NOTIFICATION EMAILS
══════════════════════════════════════════════════════ */

function adminShell(inner: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Glamour Admin</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
</head>
<body style="margin:0;padding:0;background-color:${BG};font-family:Inter,Arial,sans-serif;">
  <div style="padding:40px 15px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:${CARD};border-radius:16px;overflow:hidden;border:1px solid ${DIVIDER};">
        ${inner}
        <tr><td style="text-align:center;padding:16px;font-size:11px;color:${T5};">Admin notification · Glamour Platform · © 2026</td></tr>
      </table>
    </td></tr></table>
  </div>
</body>
</html>`;
}

function adminNewUserHtml(user: { fullName: string; email: string; phone: string; country: string; amount: number; currency: string }): string {
  return adminShell(`
    <tr><td style="padding:24px 25px 10px;background-color:${CARD_HDR};">
      <p style="margin:0 0 2px;font-size:10px;font-weight:700;letter-spacing:2px;color:${GOLD};text-transform:uppercase;">Admin Alert</p>
      <h2 style="margin:0;color:${T1};font-size:20px;">New Registration</h2>
    </td></tr>
    ${bodyRow(`<p style="color:${T3};font-size:14px;">A new user just registered. Review their details below and follow up if needed.</p>`)}
    ${adminTable([
      { label: "Full Name",  value: user.fullName,                              gold: true },
      { label: "Email",      value: user.email },
      { label: "Phone",      value: user.phone },
      { label: "Country",    value: user.country },
      { label: "Amount Due", value: `${user.currency} ${user.amount.toLocaleString()}`, gold: true },
      { label: "Status",     value: "⏳ Pending Payment" },
    ])}
    ${bodyRow(`<p style="color:${T4};font-size:13px;">Log in to the admin dashboard to manage this user.</p>`)}
  `);
}

function adminPaymentHtml(user: { fullName: string; email: string; country: string; amount: number; currency: string; userKey: string; package?: string }): string {
  return adminShell(`
    <tr><td style="padding:24px 25px 10px;background-color:#0a2e18;border-bottom:1px solid #1a4d2e;">
      <p style="margin:0 0 2px;font-size:10px;font-weight:700;letter-spacing:2px;color:#4ade80;text-transform:uppercase;">Admin Alert</p>
      <h2 style="margin:0;color:${T1};font-size:20px;">Payment Confirmed ✓</h2>
    </td></tr>
    ${bodyRow(`<p style="color:${T3};font-size:14px;"><strong style="color:${T1};">${user.fullName}</strong> has been marked as <strong style="color:${GOLD};">Paid</strong>. Their User Key has been generated and emailed to them automatically.</p>`)}
    ${adminTable([
      { label: "Full Name",   value: user.fullName,  gold: true },
      { label: "Email",       value: user.email },
      { label: "Country",     value: user.country },
      { label: "Package",     value: user.package || "Standard", gold: user.package === "Glam Prime" },
      { label: "Amount Paid", value: `${user.currency} ${user.amount.toLocaleString()}`, gold: true },
      { label: "User Key",    value: user.userKey,   gold: true },
      { label: "Status",      value: "✅ Paid & Active" },
    ])}
    ${bodyRow(`<p style="color:${T4};font-size:13px;">Confirmation email + VIP WhatsApp link has been delivered to the member.</p>`)}
  `);
}

/* ══════════════════════════════════════════════════════
   EXPORTED ACTIONS
══════════════════════════════════════════════════════ */

export async function sendWelcomeEmail(user: { fullName: string; email: string }) {
  await send(
    user.email,
    `Welcome to Glamour Platform — Activate Your Account, ${user.fullName}`,
    welcomeEmailHtml(user.fullName, user.email)
  );
}

export async function sendPaymentConfirmationEmail(user: {
  fullName: string; email: string; country: string; amount: number; currency: string; userKey: string; package?: string;
}) {
  await send(
    user.email,
    `🎉 Payment Confirmed — Your Glamour Account is Now Active!`,
    paymentConfirmationEmailHtml(user.fullName, user.userKey, user.package)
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

export function paymentRejectionEmailHtml(fullName: string, email: string): string {
  const resumeLink = `https://glamour-site.com.ng/register?resume=1&email=${encodeURIComponent(email)}`;
  return shell(`
    ${header()}
    ${titleRow("Payment Verification Update", "Action required to complete your activation")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>We were unable to verify your recent payment submission at this time.</p>
      <p>This may happen due to:</p>
    `)}
    <tr>
      <td style="padding:0 25px 10px;">
        <ul style="color:${T3};font-size:14px;line-height:2;padding-left:20px;margin:0;">
          <li>Unclear or incomplete receipt image</li>
          <li>Transaction details not matching our records</li>
          <li>Transfer not yet reflecting on our end</li>
          <li>Wrong account or amount transferred</li>
        </ul>
      </td>
    </tr>
    ${bodyRow(`<p>You can easily complete your activation by submitting a valid payment again — your account slot is still reserved for you.</p>`)}
    ${infoCard(
      "Bank details for payment",
      "Sterling Bank · 8810780504",
      "Account Name: Glamour Fee FLW"
    )}
    ${ctaRow("Retry Activation", resumeLink, "Tap to go straight to the payment step — your details are already saved.")}
    ${divRow()}
    ${waRow("Questions? Reach us on WhatsApp")}
  `);
}

export async function sendPaymentRejectionEmail(user: { fullName: string; email: string }) {
  await send(
    user.email,
    `Payment Verification Update — Action Required`,
    paymentRejectionEmailHtml(user.fullName, user.email)
  );
}

export async function sendAdminReceiptEmail(user: { fullName: string; email: string; country: string; amount: number; currency: string; receiptNote?: string | null; senderName?: string | null }) {
  if (!ADMIN_EMAIL) return;
  const senderRow = user.senderName
    ? `<tr style="background:rgba(96,165,250,0.06);"><td style="padding:10px 16px;font-size:12px;color:${T4};width:140px;border-right:1px solid ${DIVIDER};">Sender Name</td><td style="padding:10px 16px;font-size:13px;font-weight:700;color:#93c5fd;">${user.senderName}</td></tr>`
    : "";
  const noteRow = user.receiptNote
    ? `<tr><td style="padding:0 25px 16px;color:${T3};font-size:13px;font-style:italic;">"${user.receiptNote}"</td></tr>`
    : "";
  const inner = `
    <tr><td style="padding:24px 25px 10px;background-color:${CARD_HDR};">
      <p style="margin:0 0 2px;font-size:10px;font-weight:700;letter-spacing:2px;color:#60a5fa;text-transform:uppercase;">Admin Alert</p>
      <h2 style="margin:0;color:${T1};font-size:20px;">📎 Receipt Submitted</h2>
    </td></tr>
    <tr><td style="padding:12px 25px 8px;color:${T2};font-size:14px;line-height:1.8;">
      <strong style="color:${T1};">${user.fullName}</strong> has submitted a payment receipt. Please review it in the admin dashboard and accept or reject it.
    </td></tr>
    ${noteRow}
    <tr>
      <td style="padding:10px 25px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:10px;overflow:hidden;border:1px solid ${DIVIDER};">
          <tr><td style="padding:10px 16px;font-size:12px;color:${T4};width:140px;border-right:1px solid ${DIVIDER};">Full Name</td><td style="padding:10px 16px;font-size:13px;font-weight:700;color:${GOLD};">${user.fullName}</td></tr>
          <tr style="background:rgba(201,162,39,0.04);"><td style="padding:10px 16px;font-size:12px;color:${T4};border-right:1px solid ${DIVIDER};">Email</td><td style="padding:10px 16px;font-size:13px;color:${T2};">${user.email}</td></tr>
          <tr><td style="padding:10px 16px;font-size:12px;color:${T4};border-right:1px solid ${DIVIDER};">Country</td><td style="padding:10px 16px;font-size:13px;color:${T2};">${user.country}</td></tr>
          <tr style="background:rgba(201,162,39,0.04);"><td style="padding:10px 16px;font-size:12px;color:${T4};border-right:1px solid ${DIVIDER};">Amount Due</td><td style="padding:10px 16px;font-size:13px;font-weight:700;color:${GOLD};">${user.currency} ${user.amount.toLocaleString()}</td></tr>
          ${senderRow}
        </table>
      </td>
    </tr>
    <tr><td style="padding:16px 25px 24px;color:${T4};font-size:12px;">Log in to the admin dashboard to view the receipt image and accept or reject it.</td></tr>
    <tr><td style="text-align:center;padding:16px;font-size:11px;color:${T5};">Admin notification · Glamour Platform · © 2026</td></tr>
  `;
  await send(ADMIN_EMAIL, `Receipt Submitted: ${user.fullName}`, adminShell(inner));
}

let dailyResendCount = 0;
let resendCountDate  = new Date().toDateString();

let dailyBrevoCount = 0;
let brevoCountDate   = new Date().toDateString();

let dailyMailerSendCount = 0;
let mailerSendCountDate   = new Date().toDateString();

function trackResend(n: number) {
  const today = new Date().toDateString();
  if (today !== resendCountDate) { dailyResendCount = 0; resendCountDate = today; }
  dailyResendCount += n;
}

function trackBrevo(n: number) {
  const today = new Date().toDateString();
  if (today !== brevoCountDate) { dailyBrevoCount = 0; brevoCountDate = today; }
  dailyBrevoCount += n;
}

function trackMailerSend(n: number) {
  const today = new Date().toDateString();
  if (today !== mailerSendCountDate) { dailyMailerSendCount = 0; mailerSendCountDate = today; }
  dailyMailerSendCount += n;
}

function resendQuotaRemaining(): number {
  const today = new Date().toDateString();
  if (today !== resendCountDate) { dailyResendCount = 0; resendCountDate = today; }
  const limit = Number(process.env["RESEND_DAILY_LIMIT"] || 200);
  return Math.max(0, limit - dailyResendCount);
}

function brevoQuotaRemaining(): number {
  const today = new Date().toDateString();
  if (today !== brevoCountDate) { dailyBrevoCount = 0; brevoCountDate = today; }
  const limit = Number(process.env["BREVO_DAILY_LIMIT"] || 300);
  return Math.max(0, limit - dailyBrevoCount);
}

function mailersendQuotaRemaining(): number {
  const today = new Date().toDateString();
  if (today !== mailerSendCountDate) { dailyMailerSendCount = 0; mailerSendCountDate = today; }
  const limit = Number(process.env["MAILERSEND_DAILY_LIMIT"] || 300);
  return Math.max(0, limit - dailyMailerSendCount);
}

async function sendBatchViaBrevo(emails: { to: string; subject: string; html: string }[]): Promise<{ sent: number; failed: number }> {
  let sent = 0, failed = 0;
  for (const e of emails) {
    if (brevoQuotaRemaining() <= 0) {
      logger.warn({ to: e.to }, "Brevo daily quota exhausted — skipping remaining emails");
      failed += emails.length - sent - (emails.length - sent - failed); // count rest as failed
      break;
    }
    try {
      await sendViaBrevo(e.to, e.subject, e.html);
      sent++;
    } catch (err) {
      logger.error({ err, to: e.to }, "Brevo single send failed");
      failed++;
    }
  }
  // Count any remaining after break as failed
  const handled = sent + failed;
  if (handled < emails.length) {
    failed += emails.length - handled;
  }
  return { sent, failed };
}

async function sendBatchViaMailerSend(emails: { to: string; subject: string; html: string }[]): Promise<{ sent: number; failed: number }> {
  let sent = 0, failed = 0;
  for (const e of emails) {
    if (mailersendQuotaRemaining() <= 0) {
      logger.warn({ to: e.to }, "MailerSend daily quota exhausted — skipping remaining emails");
      break;
    }
    try {
      await sendViaMailerSend(e.to, e.subject, e.html);
      sent++;
    } catch (err) {
      logger.error({ err, to: e.to }, "MailerSend single send failed");
      failed++;
    }
  }
  const handled = sent + failed;
  if (handled < emails.length) {
    failed += emails.length - handled;
  }
  return { sent, failed };
}

/* ══════════════════════════════════════════════════════
   LAUNCH DAY EMAIL
══════════════════════════════════════════════════════ */

export function launchEmailHtml(fullName: string, loginEmail: string, password: string, officialUrl: string): string {
  return shell(`
    ${header()}

    <!-- Launch celebration banner -->
    <tr>
      <td style="padding:18px 25px 0px;">
        <div style="text-align:center;padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(201,162,39,0.14),rgba(201,162,39,0.04));border:1px solid rgba(201,162,39,0.3);">
          <p style="margin:0 0 6px;font-size:26px;">🎉</p>
          <p style="margin:0;font-size:13px;font-weight:700;color:${GOLD};letter-spacing:1.5px;text-transform:uppercase;">The Official Platform Is Live</p>
        </div>
      </td>
    </tr>

    ${titleRow("Glamour Is Now Live!", "Your account is ready — log in and start earning")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>The moment you've been waiting for is here. The official Glamour platform has officially launched, and your account is fully activated and waiting for you.</p>
      <p>Use the credentials below to log in. <strong style="color:${GOLD};">Keep your password safe</strong> — it is your unique member credential.</p>
    `)}

    <!-- Credentials card -->
    <tr>
      <td style="padding:10px 25px;">
        <div style="padding:22px;border-radius:14px;background:${CARD_HDR};border:1px solid rgba(201,162,39,0.35);">
          <p style="color:${GOLD};font-weight:700;font-size:13px;margin:0 0 16px;letter-spacing:0.5px;">Your Login Credentials</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding:10px 14px;border-radius:10px;background:rgba(201,162,39,0.06);border:1px solid rgba(201,162,39,0.15);margin-bottom:8px;display:block;">
                <p style="color:${T4};font-size:10px;margin:0 0 4px;text-transform:uppercase;letter-spacing:1.5px;">Login Email</p>
                <p style="color:${T1};font-family:'Courier New',monospace;font-size:14px;margin:0;word-break:break-all;">${loginEmail}</p>
              </td>
            </tr>
            <tr><td style="height:8px;"></td></tr>
            <tr>
              <td style="padding:10px 14px;border-radius:10px;background:rgba(201,162,39,0.06);border:1px solid rgba(201,162,39,0.15);display:block;">
                <p style="color:${T4};font-size:10px;margin:0 0 4px;text-transform:uppercase;letter-spacing:1.5px;">Password</p>
                <p style="color:${GOLD};font-family:'Courier New',monospace;font-size:17px;font-weight:700;margin:0;letter-spacing:3px;word-break:break-all;">${password}</p>
              </td>
            </tr>
          </table>
        </div>
      </td>
    </tr>

    ${ctaRow("Access the Official Glamour Platform →", officialUrl, "Click the button above to go directly to the official Glamour website.")}

    ${stepsCard("Getting started in 4 steps:", [
      "Click the button above to visit the official Glamour website",
      "Sign in with your email address and the password shown above",
      "Complete your profile to unlock all 6 income streams",
      "Start your first task and earn today",
    ])}

    ${divRow()}
    ${waRow("Need help logging in or have questions?")}
  `);
}

/* ══════════════════════════════════════════════════════
   COUPON EMAILS
══════════════════════════════════════════════════════ */

export function couponDeliveryEmailHtml(fullName: string, couponCode: string): string {
  return shell(`
    ${header()}
    ${titleRow("Your Referral Coupon Code is Ready! 🎫", "Share it with your referral to activate their bonus")}
    ${bodyRow(`
      <p>Hi <strong style="color:${T1};">${fullName}</strong>,</p>
      <p>Great news — your referral coupon code has been delivered and is ready to use. Share it with anyone you're referring to the Glamour platform.</p>
    `)}

    <!-- Big coupon code card -->
    <tr>
      <td style="padding:10px 25px;">
        <div style="text-align:center;padding:28px 20px;border-radius:16px;background:${CARD_HDR};border:2px solid rgba(201,162,39,0.45);box-shadow:0 0 30px rgba(201,162,39,0.08);">
          <p style="color:${T4};font-size:11px;margin:0 0 10px;text-transform:uppercase;letter-spacing:2.5px;">Your Coupon Code</p>
          <p style="color:${GOLD};font-family:'Courier New',monospace;font-size:30px;font-weight:900;margin:0;letter-spacing:8px;word-break:break-all;">${couponCode}</p>
        </div>
      </td>
    </tr>

    ${stepsCard("How to use your coupon code:", [
      "Share this code with a friend you want to refer to Glamour",
      "Your friend enters the code during their registration",
      "They get their discount or bonus, and you earn your referral reward",
      "There is no expiry — the code is yours to use whenever you're ready",
    ])}

    ${divRow()}
    ${waRow("Have questions about your coupon or referral?")}
  `);
}

export async function sendCouponDeliveryEmail(to: string, fullName: string, couponCode: string): Promise<void> {
  const subject = "🎫 Your Referral Coupon Code is Ready — Glamour";
  const html = couponDeliveryEmailHtml(fullName, couponCode);
  await send(to, subject, html);
}

export async function sendAdminCouponAlert(buyerName: string, whatsapp: string, quantity: number): Promise<void> {
  if (!ADMIN_EMAIL) return;
  const total = (quantity * 14000).toLocaleString("en-NG");
  const html = shell(`
    ${header()}
    ${titleRow("New Glam Key Order 🗝️", "A member has submitted a Glam Key purchase request")}
    ${bodyRow(`
      <p>A new Glam Key purchase request has been received.</p>
      <div style="padding:14px;border-radius:10px;background:${CARD_HDR};border:1px solid rgba(201,162,39,0.2);">
        <p style="color:${T4};font-size:10px;margin:0 0 4px;text-transform:uppercase;letter-spacing:1px;">Buyer</p>
        <p style="color:${GOLD};font-size:15px;font-weight:700;margin:0 0 8px;">${buyerName}</p>
        <p style="color:${T4};font-size:10px;margin:0 0 4px;text-transform:uppercase;letter-spacing:1px;">WhatsApp</p>
        <p style="color:${T2};font-size:14px;margin:0 0 8px;">${whatsapp}</p>
        <p style="color:${T4};font-size:10px;margin:0 0 4px;text-transform:uppercase;letter-spacing:1px;">Qty × Price</p>
        <p style="color:${GOLD};font-size:14px;font-weight:700;margin:0;">${quantity} key${quantity > 1 ? "s" : ""} × ₦14,000 = ₦${total}</p>
      </div>
      <p style="margin-top:14px;">Log into the admin dashboard to review their receipt and deliver the Glam Key(s) via WhatsApp.</p>
    `)}
  `);
  await send(ADMIN_EMAIL, "New Glam Key Order — Action Required", html);
}

export async function sendBulkEmail(recipients: string[], subject: string, html: string) {
  const client = getClient();
  const hasBrevo = !!getBrevoKey();
  const hasMailerSend = !!getMailerSendKey();
  if (!client && !hasBrevo && !hasMailerSend) return { sent: 0, failed: recipients.length, byProvider: {} };

  const BATCH_SIZE = 100;
  let sent = 0, failed = 0;
  const byProvider: Record<string, number> = { resend: 0, brevo: 0, mailersend: 0 };

  for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
    const chunk = recipients.slice(i, i + BATCH_SIZE);
    const messages = chunk.map((to) => ({ from: from(), to, subject, html }));
    const asEmailList = messages.map((m) => ({ to: m.to, subject: m.subject, html: m.html }));

    if (client && resendQuotaRemaining() >= chunk.length) {
      try {
        const { data, error } = await (client as any).batch.send(messages);
        if (error) {
          logger.warn({ error }, "Resend batch error — switching to Brevo");
          const { sent: s, failed: f } = await sendBatchViaBrevo(asEmailList);
          byProvider.brevo += s; sent += s; failed += f;
        } else {
          const results: any[] = Array.isArray(data) ? data : (data?.data ?? []);
          const succeeded = results.filter((r: any) => r?.id).length;
          byProvider.resend += succeeded; sent += succeeded;
          failed += chunk.length - succeeded;
          trackResend(succeeded);
        }
      } catch (err) {
        logger.warn({ err }, "Resend exception — switching to Brevo");
        const { sent: s, failed: f } = await sendBatchViaBrevo(asEmailList);
        byProvider.brevo += s; sent += s; failed += f;
      }
    } else if (hasBrevo && brevoQuotaRemaining() >= chunk.length) {
      const { sent: s, failed: f } = await sendBatchViaBrevo(asEmailList);
      byProvider.brevo += s; sent += s; failed += f;
    } else if (hasMailerSend && mailersendQuotaRemaining() >= chunk.length) {
      const { sent: s, failed: f } = await sendBatchViaMailerSend(asEmailList);
      byProvider.mailersend += s; sent += s; failed += f;
    } else {
      logger.warn({ chunkSize: chunk.length }, "No provider has sufficient quota for chunk");
      failed += chunk.length;
    }
  }

  logger.info({ sent, failed, total: recipients.length, byProvider }, "Bulk email completed");
  return { sent, failed, byProvider };
}

export async function sendBatchEmails(emails: { to: string; subject: string; html: string }[]) {
  const client = getClient();
  const hasBrevo = !!getBrevoKey();
  const hasMailerSend = !!getMailerSendKey();
  if (!client && !hasBrevo && !hasMailerSend) return { sent: 0, failed: emails.length, byProvider: {} };

  const BATCH_SIZE = 100;
  let sent = 0, failed = 0;
  const byProvider: Record<string, number> = { resend: 0, brevo: 0, mailersend: 0 };

  for (let i = 0; i < emails.length; i += BATCH_SIZE) {
    const chunk = emails.slice(i, i + BATCH_SIZE);

    if (client && resendQuotaRemaining() >= chunk.length) {
      const messages = chunk.map((e) => ({ from: from(), to: e.to, subject: e.subject, html: e.html }));
      try {
        const { data, error } = await (client as any).batch.send(messages);
        if (error) {
          logger.warn({ error }, "Resend batch error — switching to Brevo");
          const { sent: s, failed: f } = await sendBatchViaBrevo(chunk);
          byProvider.brevo += s; sent += s; failed += f;
        } else {
          const results: any[] = Array.isArray(data) ? data : (data?.data ?? []);
          const succeeded = results.filter((r: any) => r?.id).length;
          byProvider.resend += succeeded; sent += succeeded;
          failed += chunk.length - succeeded;
          trackResend(succeeded);
        }
      } catch (err) {
        logger.warn({ err }, "Resend exception — switching to Brevo");
        const { sent: s, failed: f } = await sendBatchViaBrevo(chunk);
        byProvider.brevo += s; sent += s; failed += f;
      }
    } else if (hasBrevo && brevoQuotaRemaining() >= chunk.length) {
      const { sent: s, failed: f } = await sendBatchViaBrevo(chunk);
      byProvider.brevo += s; sent += s; failed += f;
    } else if (hasMailerSend && mailersendQuotaRemaining() >= chunk.length) {
      const { sent: s, failed: f } = await sendBatchViaMailerSend(chunk);
      byProvider.mailersend += s; sent += s; failed += f;
    } else {
      logger.warn({ chunkSize: chunk.length }, "No provider has sufficient quota for chunk");
      failed += chunk.length;
    }
  }

  logger.info({ sent, failed, total: emails.length, byProvider }, "Batch emails completed");
  return { sent, failed, byProvider };
}

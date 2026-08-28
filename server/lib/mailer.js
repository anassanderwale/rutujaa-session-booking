/* ==========================================================================
   Email.

   One message per booking: to the admin, with the screenshot attached.
   The visitor gets no automatic mail — they are replied to by hand, over
   Instagram, once the payment is checked.

   Because there is no database, this message IS the booking record. It is
   sent before the visitor is told they succeeded, and a failure to send is
   surfaced as an error rather than swallowed.

   With no SMTP credentials configured the transport falls back to a dry run:
   each message is logged rather than sent, so the flow can be exercised end
   to end without a mail account. (It used to write .txt files under
   server/data/outbox/ — that is gone, since serverless has no writable disk.)
   Credentials are read from the environment only and never reach the browser.
   ========================================================================== */
import nodemailer from 'nodemailer';

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  MAIL_FROM,
  ADMIN_EMAIL,
  MAIL_DRY_RUN,
} = process.env;

export const ADMIN_TO = ADMIN_EMAIL || 'rutujaapatil621@gmail.com';
const FROM = MAIL_FROM || `Problem Solving Session <${ADMIN_TO}>`;

const configured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);
export const dryRun = !configured || MAIL_DRY_RUN === '1';

let transport = null;
if (!dryRun) {
  transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    /* Avoid leaving the booking confirmation in a permanent loading state
       when an SMTP host is unreachable or rejects a connection. */
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

function logInsteadOfSending(message) {
  const attachments = (message.attachments || []).map((a) => a.filename).join(', ');
  console.log('[mail:dry-run] -----------------------------------------');
  console.log(`[mail:dry-run] To:      ${message.to}`);
  console.log(`[mail:dry-run] From:    ${FROM}`);
  console.log(`[mail:dry-run] Subject: ${message.subject}`);
  console.log(`[mail:dry-run] Attach:  ${attachments || 'none'}`);
  console.log(message.text);
  console.log('[mail:dry-run] -----------------------------------------');
}

async function send(message) {
  if (dryRun) {
    logInsteadOfSending(message);
    return { dryRun: true };
  }
  const info = await transport.sendMail({ from: FROM, ...message });
  return { dryRun: false, id: info.messageId };
}

/* --------------------------------- content -------------------------------- */

const money = (n) => `Rs. ${n}`;

function adminText(b, topicName) {
  return [
    'A new booking has come in.',
    '',
    `Reference:   ${b.reference}`,
    `Received:    ${new Date(b.created_at).toLocaleString('en-IN')}`,
    `Status:      awaiting payment verification`,
    '',
    '--- Session -------------------------------------------------',
    `Topic:       ${topicName}`,
    `Amount:      ${money(b.amount_inr)}`,
    '',
    '--- Who -----------------------------------------------------',
    `Name:        ${b.name}`,
    `Email:       ${b.email}`,
    `Phone:       ${b.phone}`,
    `Instagram:   @${b.instagram}`,
    `City / Age:  ${b.city} / ${b.age}`,
    '',
    '--- Payment -------------------------------------------------',
    b.screenshot_name
      ? `Screenshot:  ${b.screenshot_name} (${Math.round(b.screenshot_bytes / 1024)} KB) — attached`
      : 'Screenshot:  none supplied',
    '',
    'Check the payment, then send the session time and Meet link to the',
    'customer by email and Instagram DM.',
  ].join('\n');
}

function adminHtml(b, topicName) {
  const row = (k, v) =>
    `<tr><td style="padding:6px 14px 6px 0;color:#68738C;font-size:13px">${k}</td>` +
    `<td style="padding:6px 0;color:#16233F;font-size:14px;font-weight:600">${escapeHtml(v)}</td></tr>`;

  return `<!doctype html><html><body style="margin:0;background:#FDF7F2;font-family:Segoe UI,system-ui,sans-serif;padding:24px">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:20px;padding:26px">
  <p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#C81E5A">New booking</p>
  <h1 style="margin:0 0 18px;font-size:22px;color:#16233F">${escapeHtml(b.reference)}</h1>
  <table style="border-collapse:collapse;width:100%">
    ${row('Topic', topicName)}
    ${row('Amount', money(b.amount_inr))}
    ${row('Name', b.name)}
    ${row('Email', b.email)}
    ${row('Phone', b.phone)}
    ${row('Instagram', '@' + b.instagram)}
    ${row('City / Age', `${b.city} / ${b.age}`)}
    ${row('Screenshot', b.screenshot_name || 'none supplied')}
  </table>
  <p style="margin:20px 0 0;padding:14px;border-radius:14px;background:#FDEBF1;color:#A3164A;font-size:13px">
    The payment screenshot is attached to this email. Check it, then send the
    session time and Meet link to the customer.
  </p>
</div></body></html>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);
}

/* --------------------------------- senders -------------------------------- */

export async function sendAdminNotification(booking, meta) {
  const { topicName, screenshotBuffer } = meta;
  const attachments = [];
  if (screenshotBuffer) {
    attachments.push({
      filename: booking.screenshot_name || 'payment-screenshot',
      content: screenshotBuffer,
      contentType: booking.screenshot_mime || undefined,
    });
  }
  return send({
    to: ADMIN_TO,
    subject: `New booking ${booking.reference} — ${booking.name} (${topicName})`,
    replyTo: booking.email,
    text: adminText(booking, topicName),
    html: adminHtml(booking, topicName),
    attachments,
  });
}

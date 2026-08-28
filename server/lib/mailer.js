/* ==========================================================================
   Email.

   Two messages per booking:
     1. to the admin   — the full booking, with the screenshot attached
     2. to the visitor — a confirmation with their reference

   With no SMTP credentials configured the transport falls back to a dry run:
   each message is written to server/data/outbox/ as a readable .txt so the
   flow can be exercised end to end without a mail account. Credentials are
   read from the environment only and never reach the browser.
   ========================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { DATA_DIR } from './db.js';

const OUTBOX = path.join(DATA_DIR, 'outbox');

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
  });
}

async function writeToOutbox(message) {
  await fs.mkdir(OUTBOX, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeTo = String(message.to).replace(/[^\w.@-]+/g, '_');
  const file = path.join(OUTBOX, `${stamp}__${safeTo}.txt`);
  const attachments = (message.attachments || [])
    .map((a) => `  - ${a.filename} (${a.path ? 'file' : 'inline'})`)
    .join('\n');
  await fs.writeFile(
    file,
    [
      `To:      ${message.to}`,
      `From:    ${FROM}`,
      `Subject: ${message.subject}`,
      attachments ? `Attachments:\n${attachments}` : 'Attachments: none',
      '',
      message.text,
    ].join('\n'),
    'utf8'
  );
  return file;
}

async function send(message) {
  if (dryRun) {
    const file = await writeToOutbox(message);
    return { dryRun: true, file };
  }
  const info = await transport.sendMail({ from: FROM, ...message });
  return { dryRun: false, id: info.messageId };
}

/* --------------------------------- content -------------------------------- */

const money = (n) => `Rs. ${n}`;

function adminText(b, dayLabels, slotLabels, topicName) {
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
    '--- Availability --------------------------------------------',
    `Days:        ${dayLabels}`,
    `Times:       ${slotLabels}`,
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

function adminHtml(b, dayLabels, slotLabels, topicName) {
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
    ${row('Days', dayLabels)}
    ${row('Times', slotLabels)}
    ${row('Screenshot', b.screenshot_name || 'none supplied')}
  </table>
  <p style="margin:20px 0 0;padding:14px;border-radius:14px;background:#FDEBF1;color:#A3164A;font-size:13px">
    The payment screenshot is attached to this email. Check it, then send the
    session time and Meet link to the customer.
  </p>
</div></body></html>`;
}

function customerText(b, topicName, dayLabels, slotLabels) {
  return [
    `Hi ${b.name},`,
    '',
    'Thank you — your booking request has been received.',
    '',
    `Booking reference: ${b.reference}`,
    `Topic:             ${topicName}`,
    `Session:           1-on-1 private consultation, 16 minutes on Google Meet`,
    `Amount:            ${money(b.amount_inr)}`,
    `You are free on:   ${dayLabels} (${slotLabels})`,
    '',
    'What happens next',
    '-----------------',
    '1. Your payment is being checked by hand. This usually takes under 24 hours.',
    '2. Once it clears, your session time and Google Meet link are sent to you',
    '   here and on Instagram.',
    '',
    'Everything you share stays private. Nothing is recorded.',
    '',
    'If anything looks wrong, reply to this email with your reference.',
    '',
    'Please note: this session is guidance, not therapy. If you are thinking of',
    'harming yourself, please call Tele-MANAS 14416 — free, 24x7.',
  ].join('\n');
}

function customerHtml(b, topicName) {
  return `<!doctype html><html><body style="margin:0;background:#FDF7F2;font-family:Segoe UI,system-ui,sans-serif;padding:24px">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:20px;padding:28px">
  <h1 style="margin:0 0 8px;font-size:24px;color:#16233F">You&rsquo;re all set!</h1>
  <p style="margin:0 0 20px;color:#46536E;font-size:15px;line-height:1.6">
    Hi ${escapeHtml(b.name)}, thank you — your booking request has been received.
  </p>
  <div style="padding:14px 18px;border-radius:14px;background:#F8EDE5;margin-bottom:20px">
    <span style="font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#68738C">Booking reference</span><br>
    <strong style="font-size:19px;letter-spacing:.05em;color:#16233F">${escapeHtml(b.reference)}</strong>
  </div>
  <table style="border-collapse:collapse;width:100%;margin-bottom:20px">
    <tr><td style="padding:5px 14px 5px 0;color:#68738C;font-size:13px">Topic</td><td style="padding:5px 0;font-size:14px;font-weight:600;color:#16233F">${escapeHtml(topicName)}</td></tr>
    <tr><td style="padding:5px 14px 5px 0;color:#68738C;font-size:13px">Session</td><td style="padding:5px 0;font-size:14px;font-weight:600;color:#16233F">16 minutes &middot; Google Meet</td></tr>
    <tr><td style="padding:5px 14px 5px 0;color:#68738C;font-size:13px">Amount</td><td style="padding:5px 0;font-size:14px;font-weight:600;color:#16233F">${money(b.amount_inr)}</td></tr>
  </table>
  <p style="margin:0 0 6px;font-weight:700;color:#16233F;font-size:15px">What happens next</p>
  <p style="margin:0 0 18px;color:#46536E;font-size:14px;line-height:1.65">
    Your payment is being checked by hand — usually under 24 hours. Once it
    clears, your session time and Google Meet link are sent to you here and on
    Instagram.
  </p>
  <p style="margin:0;padding:14px;border-radius:14px;background:#FCE3D8;color:#6E4130;font-size:12.5px;line-height:1.6">
    This session is guidance, not therapy. If you are thinking of harming
    yourself, please call Tele-MANAS <strong>14416</strong> — free, 24&times;7.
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
  const { topicName, dayLabels, slotLabels, screenshotPath } = meta;
  const attachments = [];
  if (screenshotPath) {
    attachments.push({
      filename: booking.screenshot_name || 'payment-screenshot',
      path: screenshotPath,
      contentType: booking.screenshot_mime || undefined,
    });
  }
  return send({
    to: ADMIN_TO,
    subject: `New booking ${booking.reference} — ${booking.name} (${topicName})`,
    replyTo: booking.email,
    text: adminText(booking, dayLabels, slotLabels, topicName),
    html: adminHtml(booking, dayLabels, slotLabels, topicName),
    attachments,
  });
}

export async function sendCustomerConfirmation(booking, meta) {
  const { topicName, dayLabels, slotLabels } = meta;
  return send({
    to: booking.email,
    subject: `Your booking is in — ${booking.reference}`,
    replyTo: ADMIN_TO,
    text: customerText(booking, topicName, dayLabels, slotLabels),
    html: customerHtml(booking, topicName),
  });
}

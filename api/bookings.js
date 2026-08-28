/* POST /api/bookings — Vercel Serverless Function.
   The upload remains in memory only, long enough to attach it to the admin
   notification email. No booking data or files are persisted on disk. */
import multer from 'multer';

import { bookingSchema, fieldErrors, firstError } from '../src/lib/schemas.js';
import { topicLabel } from '../src/config/topics.js';
import { SITE } from '../src/config/site.js';
import { generateReference } from '../server/lib/reference.js';
import { persistScreenshot, uploader, UploadError } from '../server/lib/upload.js';
import { sendAdminNotification } from '../server/lib/mailer.js';

/* Multer must receive the original multipart stream. */
export const config = { api: { bodyParser: false } };

/* Best-effort per-instance throttle. Serverless instances and cold starts do
   not share memory, so Vercel/WAF rate limiting should remain the outer guard. */
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function throttled(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

function parseUpload(req, res) {
  return new Promise((resolve, reject) => {
    uploader.single('screenshot')(req, res, (error) => (error ? reject(error) : resolve()));
  });
}

function uploadErrorResponse(error, res) {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'That image is too large. Please upload one under 10 MB.'
        : 'That file could not be accepted. Please try another image.';
    res.status(400).json({ message, fieldErrors: { screenshot: message } });
    return true;
  }
  if (error instanceof UploadError) {
    res.status(400).json({ message: error.message, fieldErrors: { screenshot: error.message } });
    return true;
  }
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ message: 'Method not allowed.' });
    return;
  }

  if (throttled(clientIp(req))) {
    res.status(429).json({
      message: 'Too many booking attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  try {
    await parseUpload(req, res);
  } catch (error) {
    if (uploadErrorResponse(error, res)) return;
    console.error('[bookings] upload parsing failed:', error?.message || error);
    res.status(400).json({
      message: 'That file could not be accepted. Please try another image.',
      fieldErrors: { screenshot: 'That file could not be accepted. Please try another image.' },
    });
    return;
  }

  const parsed = bookingSchema.safeParse({
    topic: req.body.topic,
    name: req.body.name,
    instagram: req.body.instagram,
    email: req.body.email,
    city: req.body.city,
    age: req.body.age,
    phone: req.body.phone,
  });

  if (!parsed.success) {
    res.status(400).json({
      message: firstError(parsed) || 'Some of those details need another look.',
      fieldErrors: fieldErrors(parsed),
    });
    return;
  }

  let screenshot;
  try {
    screenshot = await persistScreenshot(req.file);
  } catch (error) {
    const message = error instanceof UploadError
      ? error.message
      : 'We could not read that screenshot. Please try another image.';
    res.status(400).json({ message, fieldErrors: { screenshot: message } });
    return;
  }

  const data = parsed.data;
  const booking = {
    reference: generateReference(),
    topic: data.topic,
    name: data.name,
    instagram: data.instagram,
    email: data.email,
    city: data.city,
    age: data.age,
    phone: data.phone,
    amount_inr: SITE.session.priceInr,
    created_at: new Date().toISOString(),
    screenshot_name: screenshot.label,
    screenshot_mime: screenshot.mime,
    screenshot_bytes: screenshot.bytes,
  };

  try {
    await sendAdminNotification(booking, {
      topicName: topicLabel(booking.topic),
      screenshotBuffer: screenshot.buffer,
    });
  } catch (error) {
    console.error(`[bookings] admin email failed for ${booking.reference}:`, error?.message || error);
    res.status(502).json({
      message:
        'Your booking could not be sent through just now. Please press Confirm ' +
        'again in a moment. If it still fails, send your payment screenshot to ' +
        'us on Instagram and we will book you in by hand.',
    });
    return;
  }

  console.log(`[bookings] sent ${booking.reference} (${booking.topic})`);
  res.status(201).json({ reference: booking.reference, status: 'awaiting_verification' });
}

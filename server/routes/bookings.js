/* ==========================================================================
   POST /api/bookings — create a booking

   Everything arriving here is re-validated against the same Zod schema the
   browser used. The client's checks are a convenience; these are the ones
   that count.

   There is no database: the notification email IS the record. That inverts
   the usual order — the mail is sent first, and only if it is accepted is the
   visitor told the booking went through. Reporting success on a message that
   never left would silently lose a booking somebody has already paid for.
   ========================================================================== */
import express from 'express';
import { bookingSchema, fieldErrors, firstError } from '../../src/lib/schemas.js';
import { topicLabel } from '../../src/config/topics.js';
import { SITE } from '../../src/config/site.js';
import { generateReference } from '../lib/reference.js';
import { persistScreenshot, uploader, UploadError } from '../lib/upload.js';
import { sendAdminNotification } from '../lib/mailer.js';

const router = express.Router();

/* Small in-memory throttle. Enough to stop a loop hammering the endpoint;
   a real deployment behind a proxy should also rate-limit at the edge.
   Note this resets on every cold start, so on serverless it is a speed bump
   rather than a guarantee. */
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;

function throttled(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

router.post('/', uploader.single('screenshot'), async (req, res) => {
  if (throttled(req.ip)) {
    res.status(429).json({
      message: 'Too many booking attempts. Please wait a few minutes and try again.',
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

  let stored = null;
  try {
    stored = await persistScreenshot(req.file);
  } catch (err) {
    const message =
      err instanceof UploadError
        ? err.message
        : 'We could not read that screenshot. Please try another image.';
    res.status(400).json({ message, fieldErrors: { screenshot: message } });
    return;
  }

  const data = parsed.data;

  /* Shaped to match what the mail templates expect. */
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
    screenshot_name: stored.label,
    screenshot_mime: stored.mime,
    screenshot_bytes: stored.bytes,
  };

  const meta = {
    topicName: topicLabel(booking.topic),
    screenshotBuffer: stored.buffer,
  };

  try {
    await sendAdminNotification(booking, meta);
  } catch (err) {
    /* The visitor has already paid by this point. Telling them it worked when
       the only copy of their booking never sent would strand them with no
       record and no reply. So this fails visibly and offers a way through. */
    console.error(`[bookings] admin email failed for ${booking.reference}:`, err.message);
    res.status(502).json({
      message:
        'Your booking could not be sent through just now. Please press Confirm ' +
        'again in a moment. If it still fails, send your payment screenshot to ' +
        'us on Instagram and we will book you in by hand.',
    });
    return;
  }

  /* Deliberately no contact details in the log line — the inbox holds those. */
  console.log(`[bookings] sent ${booking.reference} (${booking.topic})`);

  res.status(201).json({
    reference: booking.reference,
    status: 'awaiting_verification',
  });
});

export default router;
/* ==========================================================================
   POST /api/bookings   — create a booking
   GET  /api/bookings/:reference — public status lookup

   Everything arriving here is re-validated against the same Zod schema the
   browser used. The client's checks are a convenience; these are the ones
   that count.
   ========================================================================== */
import express from 'express';
import fs from 'node:fs/promises';
import { bookingSchema, fieldErrors, firstError } from '../../src/lib/schemas.js';
import { topicLabel } from '../../src/config/topics.js';
import { dayLabel, slotLabel } from '../../src/config/availability.js';
import { SITE } from '../../src/config/site.js';
import { generateReference, getBooking, insertBooking, markMailed } from '../lib/db.js';
import { persistScreenshot, uploader, UploadError } from '../lib/upload.js';
import { sendAdminNotification, sendCustomerConfirmation } from '../lib/mailer.js';

const router = express.Router();

/* Small in-memory throttle. Enough to stop a loop hammering the endpoint;
   a real deployment behind a proxy should also rate-limit at the edge. */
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

function parseList(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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
    days: parseList(req.body.days),
    slots: parseList(req.body.slots),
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
  let booking;
  try {
    booking = insertBooking({
      reference: generateReference(),
      topic: data.topic,
      name: data.name,
      instagram: data.instagram,
      email: data.email,
      city: data.city,
      age: data.age,
      phone: data.phone,
      days: data.days,
      slots: data.slots,
      amountInr: SITE.session.priceInr,
      screenshotFile: stored.storedName,
      screenshotName: stored.label,
      screenshotMime: stored.mime,
      screenshotBytes: stored.bytes,
    });
  } catch (err) {
    /* The booking is the product — if it cannot be stored, do not pretend it
       succeeded, and clean up the orphaned upload. */
    console.error('[bookings] insert failed:', err.message);
    await fs.unlink(stored.fullPath).catch(() => {});
    res.status(500).json({
      message: 'We could not save your booking. Please try again in a moment.',
    });
    return;
  }

  /* The booking is safely stored from here on. Email is best-effort: a mail
     outage must not lose a paid booking, so failures are logged and the
     visitor still gets their confirmation screen. */
  const meta = {
    topicName: topicLabel(booking.topic),
    dayLabels: booking.days.map(dayLabel).join(', '),
    slotLabels: booking.slots.map((s) => slotLabel(s).split(' (')[0]).join(', '),
    screenshotPath: stored.fullPath,
  };

  let adminOk = false;
  let customerOk = false;
  try {
    await sendAdminNotification(booking, meta);
    adminOk = true;
  } catch (err) {
    console.error(`[bookings] admin email failed for ${booking.reference}:`, err.message);
  }
  try {
    await sendCustomerConfirmation(booking, meta);
    customerOk = true;
  } catch (err) {
    console.error(`[bookings] customer email failed for ${booking.reference}:`, err.message);
  }
  markMailed(booking.reference, adminOk, customerOk);

  res.status(201).json({
    reference: booking.reference,
    email: booking.email,
    status: booking.status,
  });
});

router.get('/:reference', (req, res) => {
  const booking = getBooking(String(req.params.reference).toUpperCase());
  if (!booking) {
    res.status(404).json({ message: 'No booking found with that reference.' });
    return;
  }
  /* Deliberately narrow: a reference is guessable enough that this must not
     return contact details or the screenshot. */
  res.json({
    reference: booking.reference,
    status: booking.status,
    topic: topicLabel(booking.topic),
    createdAt: booking.created_at,
  });
});

export default router;

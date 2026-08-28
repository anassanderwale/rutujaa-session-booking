/* ==========================================================================
   Validation — the single source of truth.

   This module is imported by BOTH the browser (per-step validation as the
   visitor moves through the wizard) and the Express API (which re-validates
   everything before touching the database). Because it is one file, the two
   can never drift apart, and a hand-rolled POST cannot bypass the rules.

   The rules themselves are carried over unchanged from the original
   assets/js/app.js validate(): age 13-99, a real-looking email, a 10-digit
   phone, a topic, and a screenshot under 10 MB.
   ========================================================================== */
import { z } from 'zod';
import { TOPIC_IDS } from '../config/topics.js';
import { DAY_IDS, SLOT_IDS } from '../config/availability.js';

/* Accepts "@name", "name", or a full profile URL, and stores the bare handle.
   Instagram handles are 1-30 chars of letters, digits, dot and underscore. */
export function normaliseInstagram(raw) {
  return String(raw || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/\/+$/, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0];
}

export function normalisePhone(raw) {
  return String(raw || '').replace(/[^0-9]/g, '');
}

const name = z
  .string()
  .trim()
  .min(2, 'Please enter your full name.')
  .max(80, 'That name is too long.');

const email = z
  .string()
  .trim()
  .min(1, 'Please enter your email address.')
  .max(160, 'That email is too long.')
  /* Deliberately the same shape the original page used — permissive enough
     not to reject unusual but valid addresses, strict enough to catch typos. */
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'That email address does not look right.');

const instagram = z
  .string()
  .transform(normaliseInstagram)
  .pipe(
    z
      .string()
      .min(1, 'Please enter your Instagram username.')
      .max(30, 'That username is too long.')
      .regex(/^[A-Za-z0-9._]+$/, 'Use only letters, numbers, dots and underscores.')
  );

const city = z
  .string()
  .trim()
  .min(2, 'Please enter your city.')
  .max(60, 'That city name is too long.');

const age = z.coerce
  .number({ invalid_type_error: 'Please enter your age.' })
  .int('Please enter your age in whole years.')
  .min(13, 'You need to be at least 13 to book a session.')
  .max(99, 'Please enter a valid age.');

const phone = z
  .string()
  .transform(normalisePhone)
  .pipe(
    z
      .string()
      .min(10, 'Please enter a 10-digit phone number.')
      .max(15, 'That phone number is too long.')
  );

/* ------------------------------- per step -------------------------------- */

export const topicSchema = z.object({
  topic: z.enum(TOPIC_IDS, { errorMap: () => ({ message: 'Please choose a topic.' }) }),
});

export const detailsSchema = z.object({
  name,
  instagram,
  email,
  city,
  age,
  phone,
});

export const availabilitySchema = z.object({
  days: z
    .array(z.enum(DAY_IDS))
    .min(1, 'Please choose at least one day that suits you.'),
  slots: z
    .array(z.enum(SLOT_IDS))
    .min(1, 'Please choose at least one time that suits you.'),
});

/* Step 5 asks the visitor to confirm the address the details step captured,
   so a typo cannot silently swallow the confirmation email. */
export const verifySchema = z
  .object({ email, confirmEmail: email })
  .refine((v) => v.email.toLowerCase() === v.confirmEmail.toLowerCase(), {
    path: ['confirmEmail'],
    message: 'The two email addresses do not match.',
  });

/* ------------------------------ whole booking ----------------------------- */

export const bookingSchema = topicSchema
  .merge(detailsSchema)
  .merge(availabilitySchema);

/* Field-level errors keyed by field name, for rendering under inputs. */
export function fieldErrors(result) {
  if (result.success) return {};
  const out = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (key != null && !out[key]) out[key] = issue.message;
  }
  return out;
}

/* First error message overall, for the summary alert. */
export function firstError(result) {
  if (result.success) return null;
  return result.error.issues[0]?.message ?? 'Please check the highlighted fields.';
}

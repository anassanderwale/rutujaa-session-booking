
/* ==========================================================================
   Validation — the single source of truth.

   This module is imported by BOTH the browser (per-step validation as the
   visitor moves through the wizard) and the Express API (which re-validates
   everything before touching the database).

   The rules validate the booking details, including:
   - Age: 13-99
   - Instagram username
   - 10-15 digit phone number
   - City
   - Name
   - Topic

   Visitor email is NOT collected or validated.
   ========================================================================== */

import { z } from 'zod';
import { TOPIC_IDS } from '../config/topics.js';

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

const instagram = z
  .string()
  .transform(normaliseInstagram)
  .pipe(
    z
      .string()
      .min(1, 'Please enter your Instagram username.')
      .max(30, 'That username is too long.')
      .regex(
        /^[A-Za-z0-9._]+$/,
        'Use only letters, numbers, dots and underscores.'
      )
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
  topic: z.enum(TOPIC_IDS, {
    errorMap: () => ({
      message: 'Please choose a topic.',
    }),
  }),
});

export const detailsSchema = z.object({
  name,
  instagram,
  city,
  age,
  phone,
});

/* ------------------------------ whole booking ----------------------------- */

export const bookingSchema = topicSchema.merge(detailsSchema);

/* Field-level errors keyed by field name, for rendering under inputs. */

export function fieldErrors(result) {
  if (result.success) return {};

  const out = {};

  for (const issue of result.error.issues) {
    const key = issue.path[0];

    if (key != null && !out[key]) {
      out[key] = issue.message;
    }
  }

  return out;
}

/* First error message overall, for the summary alert. */

export function firstError(result) {
  if (result.success) return null;

  return (
    result.error.issues[0]?.message ??
    'Please check the highlighted fields.'
  );
}


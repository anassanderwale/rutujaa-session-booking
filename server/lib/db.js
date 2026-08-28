/* ==========================================================================
   Persistent booking storage.

   Uses node:sqlite, built into Node 22+, so persistence needs no native
   module and no external service. The database is a single file under
   server/data/ (git-ignored) and survives restarts.
   ========================================================================== */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(here, '..', 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'screenshots');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'bookings.db'));

/* WAL keeps reads from blocking the write of a booking coming in. */
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    reference        TEXT    NOT NULL UNIQUE,
    topic            TEXT    NOT NULL,
    name             TEXT    NOT NULL,
    instagram        TEXT    NOT NULL,
    email            TEXT    NOT NULL,
    city             TEXT    NOT NULL,
    age              INTEGER NOT NULL,
    phone            TEXT    NOT NULL,
    days             TEXT    NOT NULL,
    slots            TEXT    NOT NULL,
    amount_inr       INTEGER NOT NULL,
    screenshot_file  TEXT,
    screenshot_name  TEXT,
    screenshot_mime  TEXT,
    screenshot_bytes INTEGER,
    status           TEXT    NOT NULL DEFAULT 'awaiting_verification',
    admin_mailed     INTEGER NOT NULL DEFAULT 0,
    customer_mailed  INTEGER NOT NULL DEFAULT 0,
    created_at       TEXT    NOT NULL
  )
`);

db.exec('CREATE INDEX IF NOT EXISTS idx_bookings_ref ON bookings (reference)');
db.exec('CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings (created_at)');

/* Unambiguous alphabet — no 0/O/1/I, because this reference gets read aloud
   and retyped from a DM. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomRef() {
  let out = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `PSS-${out}`;
}

export function generateReference() {
  const exists = db.prepare('SELECT 1 FROM bookings WHERE reference = ?');
  for (let i = 0; i < 12; i += 1) {
    const ref = randomRef();
    if (!exists.get(ref)) return ref;
  }
  /* Astronomically unlikely; fall back to something guaranteed unique. */
  return `PSS-${Date.now().toString(36).toUpperCase()}`;
}

const insert = db.prepare(`
  INSERT INTO bookings (
    reference, topic, name, instagram, email, city, age, phone,
    days, slots, amount_inr,
    screenshot_file, screenshot_name, screenshot_mime, screenshot_bytes,
    created_at
  ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`);

export function insertBooking(b) {
  insert.run(
    b.reference,
    b.topic,
    b.name,
    b.instagram,
    b.email,
    b.city,
    b.age,
    b.phone,
    JSON.stringify(b.days),
    JSON.stringify(b.slots),
    b.amountInr,
    b.screenshotFile ?? null,
    b.screenshotName ?? null,
    b.screenshotMime ?? null,
    b.screenshotBytes ?? null,
    new Date().toISOString()
  );
  return getBooking(b.reference);
}

const selectRef = db.prepare('SELECT * FROM bookings WHERE reference = ?');

export function getBooking(reference) {
  const row = selectRef.get(reference);
  if (!row) return null;
  return { ...row, days: JSON.parse(row.days), slots: JSON.parse(row.slots) };
}

const markMail = db.prepare(
  'UPDATE bookings SET admin_mailed = ?, customer_mailed = ? WHERE reference = ?'
);

export function markMailed(reference, admin, customer) {
  markMail.run(admin ? 1 : 0, customer ? 1 : 0, reference);
}

export default db;

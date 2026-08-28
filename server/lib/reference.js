/* ==========================================================================
   Booking references.

   With no database there is nothing to check a new reference against, so
   uniqueness rests on randomness alone. Six characters from a 32-symbol
   alphabet is about a billion combinations — at this volume a collision is
   not a realistic concern, and the reference is a label for a conversation,
   not a key that anything looks up.
   ========================================================================== */
import crypto from 'node:crypto';

/* Unambiguous alphabet — no 0/O/1/I, because this gets read aloud and
   retyped from a DM. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateReference() {
  let out = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `PSS-${out}`;
}
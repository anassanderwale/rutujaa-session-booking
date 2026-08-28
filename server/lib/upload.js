/* ==========================================================================
   Payment screenshot handling.

   The screenshot is never written to disk. Its only consumer is the admin
   email attachment, multer already holds the bytes in memory, and the public
   status route deliberately never returns it — so a write-then-read-back
   round trip would buy nothing and does not work on a read-only serverless
   filesystem anyway. The buffer is validated here and handed straight to the
   mailer.

   Type is confirmed by reading the file's magic bytes rather than trusting
   the Content-Type header or the extension, both of which the client
   controls.
   ========================================================================== */
import path from 'node:path';
import multer from 'multer';

export const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(['image/png', 'image/jpeg']);

/* Held in memory: the bytes are validated and then attached to the outgoing
   email directly. At a 10 MB cap and this volume that is well within limits. */
export const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 24 },
  fileFilter(_req, file, cb) {
    if (!ALLOWED.has(file.mimetype)) {
      cb(new UploadError('Only PNG and JPG images are accepted.'));
      return;
    }
    cb(null, true);
  },
});

export class UploadError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UploadError';
  }
}

/* Returns the real image type from the leading bytes, or null. */
export function sniffImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png';
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[buf.length - 2] === 0xff) {
    return 'image/jpeg';
  }
  /* Some encoders leave trailing padding after EOI, so accept a JPEG SOI even
     when the final marker is not exactly at the end. */
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  return null;
}

export function safeExtension(mime) {
  return mime === 'image/png' ? '.png' : '.jpg';
}

/* Strips anything path-like out of the browser-supplied name before it is
   stored as a display label. */
export function sanitiseLabel(name) {
  return path
    .basename(String(name || 'screenshot'))
    .replace(/[^\w.\- ]+/g, '_')
    .slice(0, 120);
}

export async function persistScreenshot(file) {
  if (!file) throw new UploadError('The payment screenshot is required.');
  if (file.size > MAX_BYTES) {
    throw new UploadError('That image is too large. Please upload one under 10 MB.');
  }
  const realType = sniffImageType(file.buffer);
  if (!realType || !ALLOWED.has(realType)) {
    throw new UploadError('That file is not a valid PNG or JPG image.');
  }

  return {
    buffer: file.buffer,
    label: sanitiseLabel(file.originalname),
    mime: realType,
    bytes: file.size,
  };
}
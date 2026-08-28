/* ==========================================================================
   Problem Solving Session — booking API.

   In development this runs alongside Vite, which proxies /api here.
   In production it also serves the built SPA from dist/, so the browser only
   ever talks to one origin and there is no CORS surface at all.
   ========================================================================== */
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

import bookings from './routes/bookings.js';
import { dryRun, ADMIN_TO } from './lib/mailer.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const dist = path.join(root, 'dist');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false, limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mail: dryRun ? 'dry-run' : 'smtp' });
});

app.use('/api/bookings', bookings);

/* Multer surfaces its own limit breaches as errors — translate them into the
   same shape the client already handles. */
app.use((err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'That image is too large. Please upload one under 10 MB.'
        : 'That file could not be accepted. Please try another image.';
    res.status(400).json({ message, fieldErrors: { screenshot: message } });
    return;
  }
  if (err && err.name === 'UploadError') {
    res.status(400).json({ message: err.message, fieldErrors: { screenshot: err.message } });
    return;
  }
  next(err);
});

/* Serve the built SPA when it exists. */
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { index: false, maxAge: '1h' }));
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(dist, 'index.html'));
  });
}

/* Last-resort handler. The message deliberately carries no internals. */
app.use((err, _req, res, _next) => {
  console.error('[server] unhandled:', err?.message || err);
  if (res.headersSent) return;
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`[server] booking API on http://localhost:${port}`);
  console.log(`[server] admin notifications -> ${ADMIN_TO}`);
  if (dryRun) {
    console.log('[server] MAIL DRY RUN — no SMTP configured.');
    console.log('[server] messages are written to server/data/outbox/');
  }
});

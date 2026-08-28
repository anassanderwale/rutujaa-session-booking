/* Local development adapter only.
   It invokes the Vercel Function handlers directly, so `npm run dev` can
   exercise multipart parsing and SMTP without an Express application or a
   separately deployed backend. Vercel never runs this file. */
import http from 'node:http';

import bookings from '../api/bookings.js';
import health from '../api/health.js';

function addResponseHelpers(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    if (!res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(body));
  };
  return res;
}

const server = http.createServer(async (req, res) => {
  addResponseHelpers(res);
  const path = new URL(req.url, `http://${req.headers.host}`).pathname;

  try {
    if (path === '/api/bookings') return await bookings(req, res);
    if (path === '/api/health') return health(req, res);
    res.status(404).json({ message: 'Not found.' });
  } catch (error) {
    console.error('[dev-api] unhandled:', error?.message || error);
    if (!res.writableEnded) {
      res.status(500).json({ message: 'Something went wrong. Please try again.' });
    }
  }
});

server.listen(3001, () => {
  console.log('[dev-api] Vercel API handlers available at http://localhost:3001');
});

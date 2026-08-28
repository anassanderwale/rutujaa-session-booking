/* ==========================================================================
   API client — the only module that knows the shape of the backend.
   ========================================================================== */

const BASE = '/api';

class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors || {};
  }
}

/* Posts the booking together with the payment screenshot as multipart form
   data. The screenshot travels as a real file part, never as a data URL. */
export async function createBooking({ data, screenshot }) {
  const fd = new FormData();

  fd.append('topic', data.topic);
  fd.append('name', data.name);
  fd.append('instagram', data.instagram);
  fd.append('email', data.email);
  fd.append('city', data.city);
  fd.append('age', String(data.age));
  fd.append('phone', data.phone);
  fd.append('days', JSON.stringify(data.days));
  fd.append('slots', JSON.stringify(data.slots));

  if (screenshot?.file) {
    fd.append('screenshot', screenshot.file, screenshot.file.name);
  }

  let res;
  try {
    res = await fetch(`${BASE}/bookings`, { method: 'POST', body: fd });
  } catch {
    throw new ApiError(
      'We could not reach the server. Check your connection and try again.',
      0
    );
  }

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* A non-JSON body means something upstream failed; fall through to the
       status-based message below. */
  }

  if (!res.ok) {
    throw new ApiError(
      body?.message || 'Something went wrong sending your booking. Please try again.',
      res.status,
      body?.fieldErrors
    );
  }

  return body;
}

export { ApiError };

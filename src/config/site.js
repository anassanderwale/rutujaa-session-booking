/* ==========================================================================
   Site configuration.
   Everything a non-developer may need to change lives here. Nothing in this
   file is secret — it ships to the browser. Credentials belong in .env and
   are read only by the server.
   ========================================================================== */

export const SITE = {
  brandName: 'Problem Solving Session',
  tagline: 'Private 1-on-1 guidance',

  /* Session on offer. */
  session: {
    title: '1-on-1 Private Consultation',
    durationMin: 16,
    priceInr: 210,
    platform: 'Google Meet',
  },

  /* Payment — manual UPI. */
  payment: {
    upiId: 'rutujaapatil621@ybl',
    payeeName: 'Rutuja Patil',
    /* The real QR lives at public/upi-qr.png. If it is ever removed the
       payment step falls back to a labelled placeholder rather than showing
       a broken image, and the copyable UPI ID above still carries the step. */
    qrImage: '/upi-qr.png',
  },

  /* Screenshot upload limits. Mirrored server-side — the server is the one
     that actually enforces them. */
  upload: {
    maxBytes: 10 * 1024 * 1024,
    accept: ['image/png', 'image/jpeg'],
    acceptLabel: 'PNG or JPG, up to 10 MB',
  },

  contact: {
    instagram: 'https://www.instagram.com/rutujapatil_.1',
    instagramHandle: '@rutujapatil_.1',
  },

  /* How long the operator takes to check a payment by hand. Used in the copy
     so the promise is stated in exactly one place. */
  verificationWindowHours: 24,
};

export const PRICE_LABEL = `₹${SITE.session.priceInr}`;

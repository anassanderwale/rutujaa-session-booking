
/* ==========================================================================
   The booking form — a single page. Every section is on screen at once,
   validated together on submit.
   ========================================================================== */

import { useRef } from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import {
  bookingSchema,
  detailsSchema,
  fieldErrors,
  firstError,
  topicSchema,
} from '../../lib/schemas.js';
import { SITE } from '../../config/site.js';
import { createBooking } from '../../lib/api.js';
import { Banner, Button } from '../ui/index.jsx';

import StepTopic from './steps/StepTopic.jsx';
import StepDetails from './steps/StepDetails.jsx';
import StepSession from './steps/StepSession.jsx';
import StepPayment from './steps/StepPayment.jsx';
import StepVerify from './steps/StepVerify.jsx';
import StepConfirm from './steps/StepConfirm.jsx';
import StepSuccess from './StepSuccess.jsx';

const SECTIONS = [
  {
    key: 'topic',
    title: 'What is on your mind?',
    sub: 'Pick the one closest to it.',
    Panel: StepTopic,
  },
  {
    key: 'details',
    title: 'Your details',
    sub: 'So we know who we are talking to.',
    Panel: StepDetails,
  },
  {
    key: 'session',
    title: 'Your session',
    sub: 'Here is exactly what you are booking.',
    Panel: StepSession,
  },
  {
    key: 'payment',
    title: 'Payment',
    sub: 'Pay by UPI, then come back to this page.',
    Panel: StepPayment,
  },
  {
    key: 'verify',
    title: 'Verify payment',
    sub: 'Upload the screenshot of your payment.',
    Panel: StepVerify,
  },
  {
    key: 'confirm',
    title: 'Confirm your booking',
    sub: 'One last look before you send it.',
    Panel: StepConfirm,
  },
];

/* Everything is visible at once, so validate the whole form in one pass and
   surface every problem together rather than one gate at a time. */
function validateAll({ data, screenshot }) {
  const errors = {};
  let firstMessage = null;

  const collect = (result) => {
    if (result.success) return;

    for (const [key, message] of Object.entries(fieldErrors(result))) {
      if (!errors[key]) {
        errors[key] = message;
      }
    }

    firstMessage = firstMessage || firstError(result);
  };

  collect(topicSchema.safeParse({ topic: data.topic }));
  collect(detailsSchema.safeParse(data));

  if (!data.paidAck) {
    errors.paidAck = 'Please confirm you have sent the payment.';
    firstMessage = firstMessage || errors.paidAck;
  }

  if (!screenshot) {
    errors.screenshot = 'Please upload your payment screenshot.';
    firstMessage = firstMessage || errors.screenshot;
  }

  return { errors, firstMessage };
}

export default function BookingWizard() {
  const booking = useBooking();
  const { status, data, screenshot, formError } = booking;
  const formRef = useRef(null);

  if (status === 'success') {
    return (
      <div className="wizard">
        <StepSuccess />
      </div>
    );
  }

  /* Put the caret in the first field that failed, so the visitor lands on the
     thing they need to fix rather than the top of a long form. */
  function focusFirstInvalid() {
    requestAnimationFrame(() => {
      const bad = formRef.current?.querySelector('[aria-invalid="true"]');
      const target = bad || formRef.current?.querySelector('.alert--error');

      if (!target) return;

      if (bad) {
        bad.focus({ preventScroll: true });
      }

      target.scrollIntoView({
        block: 'center',
        behavior: 'smooth',
      });
    });
  }

  async function handleSubmit() {
    const { errors, firstMessage } = validateAll(booking);

    if (Object.keys(errors).length) {
      booking.setErrors(errors, firstMessage);
      focusFirstInvalid();
      return;
    }

    const whole = bookingSchema.safeParse(data);

    if (!whole.success) {
      booking.setErrors(fieldErrors(whole), firstError(whole));
      focusFirstInvalid();
      return;
    }

    booking.dispatch({ type: 'SUBMIT_START' });

    try {
      const res = await createBooking({
        data: whole.data,
        screenshot,
      });

      booking.dispatch({
        type: 'SUBMIT_OK',
        result: {
          reference: res.reference,
        },
      });
    } catch (err) {
      booking.dispatch({
        type: 'SUBMIT_FAIL',
        message: err.message || 'Something went wrong. Please try again.',
      });

      if (err.fieldErrors && Object.keys(err.fieldErrors).length) {
        booking.setErrors(err.fieldErrors, err.message);
      }
    }
  }

  return (
    <section
      className="wizard"
      aria-labelledby="wz-title"
      ref={formRef}
    >
      <div className="wizard__head">
        <div>
          <h2 className="wizard__title" id="wz-title">
            Book your session
          </h2>

          <p className="wizard__sub">
            Fill everything in below, then send your booking.
          </p>
        </div>
      </div>

      {SECTIONS.map(({ key, title, sub, Panel }) => (
        <div className="wz-section" key={key}>
          <div className="wz-section__head">
            <h3 className="wz-section__title">{title}</h3>
            <p className="wz-section__sub">{sub}</p>
          </div>

          <Panel />
        </div>
      ))}

      {formError ? (
        <div style={{ marginTop: 18 }}>
          <Banner kind="error">{formError}</Banner>
        </div>
      ) : null}

      <div className="wz-actions">
        <Button
          variant="primary"
          grow
          busy={status === 'submitting'}
          onClick={handleSubmit}
        >
          {status === 'submitting'
            ? 'Sending your booking…'
            : 'Confirm & Book'}
        </Button>
      </div>

      <p
        className="field__hint"
        style={{ marginTop: 16, textAlign: 'center' }}
      >
        {SITE.session.durationMin} minutes · ₹{SITE.session.priceInr} ·{' '}
        {SITE.session.platform}
      </p>
    </section>
  );
}


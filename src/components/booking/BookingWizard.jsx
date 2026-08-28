/* ==========================================================================
   The wizard shell — progress, per-step validation, navigation, submission.
   ========================================================================== */
import { useEffect, useRef } from 'react';
import {
  STEPS,
  TOTAL_STEPS,
  useBooking,
} from '../../context/BookingContext.jsx';
import {
  availabilitySchema,
  bookingSchema,
  detailsSchema,
  fieldErrors,
  firstError,
  topicSchema,
  verifySchema,
} from '../../lib/schemas.js';
import { SITE } from '../../config/site.js';
import { createBooking } from '../../lib/api.js';
import { ArrowLeft, ArrowRight } from '../ui/Icons.jsx';
import { Banner, Button } from '../ui/index.jsx';

import StepTopic from './steps/StepTopic.jsx';
import StepDetails from './steps/StepDetails.jsx';
import StepSession from './steps/StepSession.jsx';
import StepPayment from './steps/StepPayment.jsx';
import StepVerify from './steps/StepVerify.jsx';
import StepAvailability from './steps/StepAvailability.jsx';
import StepConfirm from './steps/StepConfirm.jsx';
import StepSuccess from './StepSuccess.jsx';

const PANELS = {
  1: StepTopic,
  2: StepDetails,
  3: StepSession,
  4: StepPayment,
  5: StepVerify,
  6: StepAvailability,
  7: StepConfirm,
};

/* Which schema guards leaving which step. Steps 3 and 4 are informational —
   step 4 additionally wants the "I've paid" acknowledgement, handled below. */
function validateStep(step, state) {
  const { data, screenshot } = state;

  if (step === 1) return topicSchema.safeParse({ topic: data.topic });
  if (step === 2) return detailsSchema.safeParse(data);
  if (step === 6) {
    return availabilitySchema.safeParse({ days: data.days, slots: data.slots });
  }
  if (step === 5) {
    if (!screenshot) {
      return {
        success: false,
        error: {
          issues: [
            {
              path: ['screenshot'],
              message: 'Please upload your payment screenshot to continue.',
            },
          ],
        },
      };
    }
    return verifySchema.safeParse({
      email: data.email,
      confirmEmail: data.confirmEmail,
    });
  }
  return { success: true };
}

export default function BookingWizard() {
  const booking = useBooking();
  const { step, status, data, screenshot, formError, errors } = booking;
  const panelRef = useRef(null);
  const mounted = useRef(false);

  /* Move focus into each new panel so keyboard and screen-reader users land on
     the fields that just appeared. Skipped on first render, which would
     otherwise yank the page down on load. */
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    panelRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [step, status]);

  if (status === 'success') {
    return (
      <div className="wizard">
        <StepSuccess />
      </div>
    );
  }

  const meta = STEPS[step - 1];
  const Panel = PANELS[step];
  const isLast = step === TOTAL_STEPS;

  /* An error can appear on a field that has scrolled out of view — on step 2
     there are six of them. Put the caret in the first one that failed so the
     visitor lands on the thing they need to fix, not the top of the panel. */
  function focusFirstInvalid() {
    requestAnimationFrame(() => {
      const bad = panelRef.current?.querySelector('[aria-invalid="true"]');
      if (!bad) return;
      bad.focus({ preventScroll: true });
      bad.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }

  function handleNext() {
    if (step === 4 && !data.paidAck) {
      booking.setErrors({}, `Please confirm you have sent the payment to continue.`);
      return;
    }

    const result = validateStep(step, booking);
    if (!result.success) {
      booking.setErrors(fieldErrors(result), firstError(result));
      focusFirstInvalid();
      return;
    }
    booking.next();
  }

  async function handleSubmit() {
    /* Re-check every gated step, not just the last one — a visitor can walk
       back and empty a field after it passed. */
    for (const n of [1, 2, 5, 6]) {
      const result = validateStep(n, booking);
      if (!result.success) {
        booking.setErrors(fieldErrors(result), firstError(result));
        booking.goto(n);
        focusFirstInvalid();
        return;
      }
    }

    const whole = bookingSchema.safeParse(data);
    if (!whole.success) {
      booking.setErrors(fieldErrors(whole), firstError(whole));
      return;
    }

    booking.dispatch({ type: 'SUBMIT_START' });
    try {
      const res = await createBooking({ data: whole.data, screenshot });
      booking.dispatch({
        type: 'SUBMIT_OK',
        result: { reference: res.reference, email: res.email },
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
    <section className="wizard" aria-labelledby="wz-title">
      <div className="wizard__head">
        <div>
          <h2 className="wizard__title" id="wz-title">
            {meta.title}
          </h2>
          <p className="wizard__sub">{meta.sub}</p>
        </div>
        <span className="wizard__count" aria-live="polite">
          Step {step} of {TOTAL_STEPS}
        </span>
      </div>

      {/* Completed steps are reachable again. Steps ahead stay closed: they
          have not been validated yet, so jumping forward would skip a gate. */}
      <div className="wzbar">
        {STEPS.map((s) => {
          const done = s.n < step;
          return (
            <button
              key={s.n}
              type="button"
              disabled={!done || status === 'submitting'}
              onClick={() => booking.goto(s.n)}
              title={done ? `Back to: ${s.title}` : s.title}
              aria-label={
                done
                  ? `Go back to step ${s.n}: ${s.title}`
                  : `Step ${s.n}: ${s.title}`
              }
              aria-current={s.n === step ? 'step' : undefined}
              className={
                'wzbar__seg' +
                (done ? ' wzbar__seg--done' : '') +
                (s.n === step ? ' wzbar__seg--on' : '')
              }
            />
          );
        })}
      </div>

      <div className="wz-panel" ref={panelRef} tabIndex={-1} key={step}>
        <Panel />
      </div>

      {formError ? (
        <div style={{ marginTop: 18 }}>
          <Banner kind="error">{formError}</Banner>
        </div>
      ) : null}

      <div className="wz-actions">
        {step > 1 ? (
          <Button variant="ghost" onClick={booking.back} disabled={status === 'submitting'}>
            <ArrowLeft size={17} /> Back
          </Button>
        ) : null}

        {isLast ? (
          <Button
            variant="primary"
            grow
            busy={status === 'submitting'}
            onClick={handleSubmit}
          >
            {status === 'submitting' ? 'Sending your booking…' : 'Confirm & Book'}
          </Button>
        ) : (
          <Button variant="primary" grow onClick={handleNext}>
            Continue <ArrowRight size={17} />
          </Button>
        )}
      </div>

      {step === 1 ? (
        <p className="field__hint" style={{ marginTop: 16, textAlign: 'center' }}>
          {SITE.session.durationMin} minutes · ₹{SITE.session.priceInr} ·{' '}
          {SITE.session.platform}
        </p>
      ) : null}
    </section>
  );
}
import { useState } from 'react';
import { SITE, PRICE_LABEL } from '../../../config/site.js';
import { CheckSmall, Info } from '../../ui/Icons.jsx';
import { Banner, Button, CopyButton, SummaryRow } from '../../ui/index.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

const INSTRUCTIONS = [
  'Open any UPI app — GPay, PhonePe, Paytm or your bank app.',
  'Scan the QR code, or pay to the UPI ID shown here.',
  `Send exactly ${PRICE_LABEL}.`,
  'Take a screenshot of the successful payment.',
];

export default function StepPayment() {
  const { data, set, errors } = useBooking();
  const { payment, session } = SITE;
  /* The QR is an operator-supplied file. If it has not been added yet the
     image errors, and we show a labelled placeholder instead of a broken box
     so the UPI ID still carries the step. */
  const [qrMissing, setQrMissing] = useState(false);

  return (
    <div className="stack stack-20">
      <div className="card card--inset">
        <div className="summary">
          <SummaryRow label={session.title} value={`${session.durationMin} minutes`} />
          <SummaryRow label="Amount to pay" value={PRICE_LABEL} total />
        </div>
      </div>

      <div className="pay-grid">
        <div className={`qr${qrMissing ? ' qr--empty' : ''}`}>
          {qrMissing ? (
            <span className="qr__ph">
              QR code
              <br />
              not added yet
              <br />
              <span style={{ fontWeight: 500 }}>Use the UPI ID →</span>
            </span>
          ) : (
            <img
              src={payment.qrImage}
              alt={`UPI QR code to pay ${PRICE_LABEL} to ${payment.upiId}`}
              onError={() => setQrMissing(true)}
            />
          )}
        </div>

        <div className="stack stack-16">
          <div className="upi">
            <span className="upi__label">Or pay to this UPI ID</span>
            <span className="upi__id">{payment.upiId}</span>
            <div className="row row-wrap">
              <CopyButton value={payment.upiId} label="Copy UPI ID" copiedLabel="Copied" />
            </div>
          </div>

          <div className="steps-note">
            {INSTRUCTIONS.map((line, i) => (
              <div className="steps-note__item" key={line}>
                <span className="steps-note__n">{i + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="alert alert--info">
        <span className="alert__icon">
          <Info size={17} />
        </span>
        <span>
          Keep the screenshot handy — you will upload it just below so the
          payment can be matched to your booking.
        </span>
      </div>

      <Button
        variant={data.paidAck ? 'soft' : 'primary'}
        block
        onClick={() => set({ paidAck: true })}
        aria-pressed={data.paidAck}
      >
        {data.paidAck ? <CheckSmall size={15} /> : null}
        {data.paidAck ? `Payment marked as sent` : `I've paid ${PRICE_LABEL}`}
      </Button>

      {errors.paidAck ? <Banner kind="error">{errors.paidAck}</Banner> : null}
    </div>
  );
}
import { SITE } from '../../config/site.js';
import { Check, CheckSmall, Mail } from '../ui/Icons.jsx';
import { CopyButton } from '../ui/index.jsx';
import { useBooking } from '../../context/BookingContext.jsx';

export default function StepSuccess() {
  const { result } = useBooking();
  const email = result?.email;
  const reference = result?.reference;

  const next = [
    'Your booking has been received.',
    `Your payment is being checked — this usually takes under ${SITE.verificationWindowHours} hours.`,
    `Once it clears, your session time and ${SITE.session.platform} link are sent to you.`,
    'Keep an eye on your email and your Instagram DMs.',
  ];

  return (
    <div className="success">
      <div className="success__tick">
        <Check size={38} />
      </div>

      <h2 className="display" style={{ fontSize: 'clamp(26px,5.4vw,36px)' }}>
        You&rsquo;re all set!
      </h2>
      <p className="lede" style={{ marginTop: 10 }}>
        Thank you — your booking request is in.
      </p>

      {reference ? (
        <div className="success__ref">
          <span className="success__ref-label">Booking ref</span>
          <span className="success__ref-value">{reference}</span>
          <CopyButton value={reference} label="Copy" copiedLabel="Copied" />
        </div>
      ) : null}

      <div className="card card--inset next-steps">
        <div className="feature-list">
          {next.map((line) => (
            <div className="feature" key={line}>
              <span className="feature__tick">
                <CheckSmall size={12} />
              </span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      </div>

      {email ? (
        <div className="alert alert--success" style={{ marginTop: 18, textAlign: 'left' }}>
          <span className="alert__icon">
            <Mail size={17} />
          </span>
          <span>
            A confirmation has been sent to <strong>{email}</strong>. If you do not
            see it in a few minutes, please check your spam folder.
          </span>
        </div>
      ) : null}

      <p className="field__hint" style={{ marginTop: 22 }}>
        Questions? Message{' '}
        <a href={SITE.contact.instagram} target="_blank" rel="noopener noreferrer">
          {SITE.contact.instagramHandle}
        </a>{' '}
        on Instagram with your booking reference.
      </p>
    </div>
  );
}

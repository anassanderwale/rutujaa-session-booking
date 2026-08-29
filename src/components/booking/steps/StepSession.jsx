import { SITE, PRICE_LABEL } from '../../../config/site.js';
//import { topicLabel } from '../../../config/topics.js';
import { Chat, CheckSmall, Clock, Lock, Video } from '../../ui/Icons.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

const FEATURES = [
  'A private 1-on-1 call — just you and Rutuja.',
  'Talk in Marathi, Hindi or English, whichever is easiest.',
  'Nothing is recorded, and nothing is shared with anyone.',
  'Speak freely — no advice you did not ask for, no judgement.',
];

export default function StepSession() {
  const { data } = useBooking();
  const { session } = SITE;

  return (
    <div className="stack stack-20">
      <div className="session-card">
        <span className="session-card__icon">
          <Video size={28} />
        </span>
        <div className="stack stack-8">
          <h3 className="display" style={{ fontSize: 21 }}>
            {session.title}
          </h3>
          <div className="row row-wrap" style={{ gap: 8 }}>
            <span className="tag tag--peach">
              <Clock size={13} /> {session.durationMin} minutes
            </span>
            <span className="tag tag--peach">
              <Video size={13} /> {session.platform}
            </span>
            {/* {data.topic ? (
              <span className="tag tag--peach">
                <Chat size={13} /> {topicLabel(data.topic)}
              </span>
            ) : null} */}
          </div>
        </div>
        <div className="session-card__price">
          <strong className="session-card__amount">{PRICE_LABEL}</strong>
          <span className="session-card__per">one session</span>
        </div>
      </div>

      <div className="card card--inset">
        <div className="feature-list">
          {FEATURES.map((f) => (
            <div className="feature" key={f}>
              <span className="feature__tick">
                <CheckSmall size={12} />
              </span>
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="alert alert--info">
        <span className="alert__icon">
          <Lock size={17} />
        </span>
        <span>
          Your session time and {session.platform} link are shared after your payment
          is checked — within {SITE.verificationWindowHours} hours.
        </span>
      </div>
    </div>
  );
}

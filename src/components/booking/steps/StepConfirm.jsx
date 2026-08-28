import { SITE, PRICE_LABEL } from '../../../config/site.js';
import { topicLabel } from '../../../config/topics.js';
import { dayLabel, slotLabel } from '../../../config/availability.js';
import { normaliseInstagram } from '../../../lib/schemas.js';
import { Lock } from '../../ui/Icons.jsx';
import { SummaryRow } from '../../ui/index.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

export default function StepConfirm() {
  const { data, screenshot, goto } = useBooking();
  const { session } = SITE;

  const days = data.days.map(dayLabel).join(', ') || '—';
  const slots = data.slots.map((s) => slotLabel(s).split(' (')[0]).join(', ') || '—';

  return (
    <div className="stack stack-20">
      <div className="card card--inset">
        <div className="summary">
          <SummaryRow label="Topic" value={topicLabel(data.topic) || '—'} />
          <SummaryRow label="Name" value={data.name || '—'} />
          <SummaryRow label="Email" value={data.email || '—'} />
          <SummaryRow label="Phone" value={data.phone || '—'} />
          <SummaryRow
            label="Instagram"
            value={data.instagram ? `@${normaliseInstagram(data.instagram)}` : '—'}
          />
          <SummaryRow label="City / Age" value={`${data.city || '—'} · ${data.age || '—'}`} />
        </div>
      </div>

      <div className="card card--inset">
        <div className="summary">
          <SummaryRow label="Session" value={session.title} />
          <SummaryRow label="Duration" value={`${session.durationMin} minutes`} />
          <SummaryRow label="Platform" value={session.platform} />
          <SummaryRow label="Available days" value={days} />
          <SummaryRow label="Preferred times" value={slots} />
          <SummaryRow
            label="Payment screenshot"
            value={screenshot ? screenshot.file.name : '—'}
          />
          <SummaryRow label="Amount paid" value={PRICE_LABEL} total />
        </div>
      </div>

      <div className="row row-wrap" style={{ gap: 10, justifyContent: 'center' }}>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => goto(2)}>
          Edit details
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => goto(6)}>
          Edit availability
        </button>
      </div>

      <div className="alert alert--info">
        <span className="alert__icon">
          <Lock size={17} />
        </span>
        <span>
          Everything you share stays private. Your screenshot is used only to check
          your payment.
        </span>
      </div>
    </div>
  );
}

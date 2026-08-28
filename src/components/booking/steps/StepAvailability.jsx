import { AVAILABLE_DAYS, TIME_SLOTS } from '../../../config/availability.js';
import { Chip } from '../../ui/index.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

export default function StepAvailability() {
  const { data, toggle, errors } = useBooking();

  return (
    <div className="stack stack-24">
      <fieldset className="stack stack-12" style={{ border: 0 }}>
        <legend className="field__label" style={{ marginBottom: 4 }}>
          Which days suit you?
          <span className="field__hint">pick as many as you like</span>
        </legend>
        <div className="chip-grid">
          {AVAILABLE_DAYS.map((d) => (
            <Chip
              key={d.id}
              selected={data.days.includes(d.id)}
              onToggle={() => toggle('days', d.id)}
            >
              {d.label}
            </Chip>
          ))}
        </div>
        {errors.days ? (
          <span className="field__error" role="alert">
            {errors.days}
          </span>
        ) : null}
      </fieldset>

      <fieldset className="stack stack-12" style={{ border: 0 }}>
        <legend className="field__label" style={{ marginBottom: 4 }}>
          What time of day works?
          <span className="field__hint">pick as many as you like</span>
        </legend>
        <div className="choice-grid choice-grid--2">
          {TIME_SLOTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="choice"
              aria-pressed={data.slots.includes(s.id)}
              onClick={() => toggle('slots', s.id)}
            >
              <span className="choice__body">
                <span className="choice__title">{s.label}</span>
                <span className="choice__desc">{s.range}</span>
              </span>
              <span className="choice__tick">✓</span>
            </button>
          ))}
        </div>
        {errors.slots ? (
          <span className="field__error" role="alert">
            {errors.slots}
          </span>
        ) : null}
      </fieldset>

      <p className="field__hint">
        These are your general availability — the exact time is confirmed with you
        after your payment is checked.
      </p>
    </div>
  );
}

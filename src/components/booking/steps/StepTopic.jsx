import { TOPICS } from '../../../config/topics.js';
import { TOPIC_ICONS } from '../../ui/Icons.jsx';
import { ChoiceCard } from '../../ui/index.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

export default function StepTopic() {
  const { data, set } = useBooking();

  return (
    <div className="stack stack-12">
      <div className="choice-grid">
        {TOPICS.map((t) => (
          <ChoiceCard
            key={t.id}
            icon={TOPIC_ICONS[t.icon]}
            title={t.title}
            desc={t.desc}
            selected={data.topic === t.id}
            onSelect={() => set({ topic: t.id })}
          />
        ))}
      </div>
      <p className="field__hint" style={{ marginTop: 4 }}>
        Not sure which one fits? Choose <strong>Other</strong> — you can explain it
        in the session.
      </p>
    </div>
  );
}

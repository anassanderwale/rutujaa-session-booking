import { TextInput } from '../../ui/index.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

export default function StepDetails() {
  const { data, set, errors } = useBooking();
  const bind = (field) => ({
    value: data[field],
    onChange: (e) => set({ [field]: e.target.value }),
    error: errors[field],
  });

  return (
    <div className="stack stack-16">
      <TextInput
        label="Full name"
        autoComplete="name"
        placeholder="Your name"
        {...bind('name')}
      />

      <TextInput
        label="Instagram username"
        hint="your session link is sent here"
        placeholder="@username"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck="false"
        {...bind('instagram')}
      />

      <TextInput
        label="Email address"
        type="email"
        inputMode="email"
        placeholder="you@example.com"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck="false"
        {...bind('email')}
      />

      <div className="field-row">
        <TextInput
          label="City"
          autoComplete="address-level2"
          placeholder="Your city"
          {...bind('city')}
        />
        <TextInput
          label="Age"
          type="number"
          inputMode="numeric"
          autoComplete="off"
          min="13"
          max="99"
          placeholder="18"
          {...bind('age')}
        />
      </div>

      <TextInput
        label="Phone / WhatsApp"
        type="tel"
        inputMode="tel"
        placeholder="10-digit number"
        autoComplete="tel"
        {...bind('phone')}
      />
    </div>
  );
}
/* ==========================================================================
   Shared UI primitives.
   ========================================================================== */
import { useEffect, useId, useRef, useState } from 'react';
import { Alert, Check, CheckSmall, Copy, Info } from './Icons.jsx';

/* ---------------------------------- Button -------------------------------- */
export function Button({
  variant = 'primary',
  size,
  block,
  grow,
  busy,
  children,
  className = '',
  ...rest
}) {
  const cls = [
    'btn',
    `btn--${variant}`,
    size === 'sm' ? 'btn--sm' : '',
    block ? 'btn--block' : '',
    grow ? 'btn--grow' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={cls} disabled={busy || rest.disabled} {...rest}>
      {busy ? <span className="spinner" /> : null}
      {children}
    </button>
  );
}

/* ---------------------------------- Field --------------------------------- */
/* Wraps a labelled input. The label is bound with a generated id, the error is
   announced, and aria-invalid drives the error styling — so a field can never
   look wrong without also being marked wrong to a screen reader. */
export function Field({ label, hint, error, children, htmlFor }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>
        {label}
        {hint ? <span className="field__hint">{hint}</span> : null}
      </label>
      {children}
      {error ? (
        <span className="field__error" role="alert">
          <Alert size={14} />
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function TextInput({ label, hint, error, id, ...rest }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={inputId}>
      <input
        id={inputId}
        className="input"
        aria-invalid={error ? 'true' : undefined}
        {...rest}
      />
    </Field>
  );
}

/* ------------------------------- ChoiceCard ------------------------------- */
export function ChoiceCard({ icon: IconCmp, title, desc, selected, onSelect, ...rest }) {
  return (
    <button
      type="button"
      className="choice"
      aria-pressed={selected}
      onClick={onSelect}
      {...rest}
    >
      {IconCmp ? (
        <span className="choice__icon">
          <IconCmp size={22} />
        </span>
      ) : null}
      <span className="choice__body">
        <span className="choice__title">{title}</span>
        {desc ? <span className="choice__desc">{desc}</span> : null}
      </span>
      <span className="choice__tick">
        <CheckSmall size={13} />
      </span>
    </button>
  );
}

/* ---------------------------------- Chip ---------------------------------- */
export function Chip({ selected, onToggle, children, ...rest }) {
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={selected}
      onClick={onToggle}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------------------------- Alerts -------------------------------- */
export function Banner({ kind = 'info', children }) {
  const Icon = kind === 'error' ? Alert : kind === 'success' ? Check : Info;
  return (
    <div className={`alert alert--${kind}`} role={kind === 'error' ? 'alert' : undefined}>
      <span className="alert__icon">
        <Icon size={17} />
      </span>
      <span>{children}</span>
    </div>
  );
}

/* -------------------------------- CopyButton ------------------------------ */
export function CopyButton({ value, label = 'Copy', copiedLabel = 'Copied' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* Clipboard can be blocked (insecure origin, permissions). The visitor
         can still read and type the ID, so this is not worth an error state. */
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button variant="soft" size="sm" onClick={copy}>
      {copied ? <CheckSmall size={14} /> : <Copy size={15} />}
      {copied ? copiedLabel : label}
    </Button>
  );
}

/* --------------------------------- Summary -------------------------------- */
export function SummaryRow({ label, value, total }) {
  return (
    <div className={`summary__row${total ? ' summary__row--total' : ''}`}>
      <span className="summary__k">{label}</span>
      <span className="summary__v">{value}</span>
    </div>
  );
}

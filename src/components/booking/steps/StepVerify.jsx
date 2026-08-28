import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE } from '../../../config/site.js';
import { Image as ImageIcon, Trash, Upload } from '../../ui/Icons.jsx';
import { Button, TextInput } from '../../ui/index.jsx';
import { useBooking } from '../../../context/BookingContext.jsx';

function prettyBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/* Client-side gate. The server repeats every one of these checks — this exists
   to give a fast, friendly answer, not to be the actual protection. */
function rejectReason(file) {
  if (!SITE.upload.accept.includes(file.type)) {
    return 'That file type is not supported. Please upload a PNG or JPG image.';
  }
  if (file.size > SITE.upload.maxBytes) {
    return `That image is ${prettyBytes(file.size)}. Please upload one under 10 MB.`;
  }
  if (file.size === 0) return 'That file appears to be empty. Please try another.';
  return null;
}

export default function StepVerify() {
  const { data, set, errors, screenshot, setScreenshot, setErrors } = useBooking();
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const objectUrl = useRef(null);

  /* Revoke the last preview URL when it is replaced or the step unmounts —
     otherwise each re-pick leaks the previous blob for the page's lifetime. */
  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    []
  );

  const accept = useCallback(
    (file) => {
      if (!file) return;
      const reason = rejectReason(file);
      if (reason) {
        setErrors({ screenshot: reason });
        return;
      }
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      const previewUrl = URL.createObjectURL(file);
      objectUrl.current = previewUrl;
      setScreenshot({ file, previewUrl });
    },
    [setErrors, setScreenshot]
  );

  function clear() {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    }
    setScreenshot(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    accept(e.dataTransfer.files?.[0]);
  }

  return (
    <div className="stack stack-20">
      {screenshot ? (
        <div className="preview">
          <img className="preview__thumb" src={screenshot.previewUrl} alt="Your payment screenshot" />
          <div className="preview__body">
            <span className="preview__name">{screenshot.file.name}</span>
            <span className="preview__meta">
              {prettyBytes(screenshot.file.size)} · ready to send
            </span>
            <div className="preview__actions">
              <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
                <ImageIcon size={15} /> Replace
              </Button>
              <Button variant="ghost" size="sm" onClick={clear}>
                <Trash size={15} /> Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <label
          className={`dropzone${dragging ? ' dropzone--over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <span className="dropzone__icon">
            <Upload size={24} />
          </span>
          <span className="dropzone__title">Drop your payment screenshot here</span>
          <span className="dropzone__hint">
            or tap to choose · {SITE.upload.acceptLabel}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => accept(e.target.files?.[0])}
          />
        </label>
      )}

      {/* Kept mounted while a preview is showing so Replace can reopen it. */}
      {screenshot ? (
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg"
          onChange={(e) => accept(e.target.files?.[0])}
          style={{ display: 'none' }}
        />
      ) : null}

      {errors.screenshot ? (
        <div className="alert alert--error" role="alert">
          <span>{errors.screenshot}</span>
        </div>
      ) : null}

      <TextInput
        label="Confirm your email address"
        hint="your booking confirmation goes here"
        type="email"
        inputMode="email"
        placeholder="you@example.com"
        autoCapitalize="none"
        spellCheck="false"
        value={data.confirmEmail}
        onChange={(e) => set({ confirmEmail: e.target.value })}
        error={errors.confirmEmail}
      />
    </div>
  );
}

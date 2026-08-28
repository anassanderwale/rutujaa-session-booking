/* ==========================================================================
   Booking state.

   One reducer owns the whole wizard: which step is showing, every answer, the
   chosen screenshot, and the submit lifecycle. Steps are rendered one at a
   time, so only the active panel is ever mounted.

   Draft persistence writes to sessionStorage on an explicit allow-list of
   text fields. The screenshot is structurally excluded — a File cannot be
   serialised anyway, and payment screenshots must never touch browser
   storage, so the allow-list is the guard rather than a delete-before-save.
   ========================================================================== */
import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';

export const STEPS = [
  { n: 1, key: 'topic', title: 'What is on your mind?', sub: 'Pick the one closest to it.' },
  { n: 2, key: 'details', title: 'Your details', sub: 'So we know who we are talking to.' },
  { n: 3, key: 'session', title: 'Your session', sub: 'Here is exactly what you are booking.' },
  { n: 4, key: 'payment', title: 'Payment', sub: 'Pay by UPI, then come back to this page.' },
  { n: 5, key: 'verify', title: 'Verify payment', sub: 'Upload the screenshot of your payment.' },
  { n: 6, key: 'availability', title: 'Your availability', sub: 'When are you usually free?' },
  { n: 7, key: 'confirm', title: 'Confirm your booking', sub: 'One last look before you send it.' },
];

export const TOTAL_STEPS = STEPS.length;

const DRAFT_KEY = 'pss.booking.draft.v1';

/* The only fields that are ever written to sessionStorage. */
const DRAFT_FIELDS = [
  'topic',
  'name',
  'instagram',
  'email',
  'confirmEmail',
  'city',
  'age',
  'phone',
  'days',
  'slots',
  'paidAck',
];

const initialData = {
  topic: '',
  name: '',
  instagram: '',
  email: '',
  confirmEmail: '',
  city: '',
  age: '',
  phone: '',
  days: [],
  slots: [],
  paidAck: false,
};

const initialState = {
  step: 1,
  furthest: 1,
  data: initialData,
  /* { file, previewUrl } — never persisted, never logged. */
  screenshot: null,
  errors: {},
  formError: null,
  status: 'idle', // idle | submitting | success | error
  result: null, // { reference, email }
  restored: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'GOTO': {
      const step = Math.min(TOTAL_STEPS, Math.max(1, action.step));
      return {
        ...state,
        step,
        furthest: Math.max(state.furthest, step),
        errors: {},
        formError: null,
      };
    }
    case 'PATCH':
      return {
        ...state,
        data: { ...state.data, ...action.patch },
        /* Clear the errors for exactly the fields being edited. */
        errors: Object.keys(action.patch).reduce(
          (acc, k) => {
            const { [k]: _drop, ...rest } = acc;
            return rest;
          },
          state.errors
        ),
        formError: null,
      };
    case 'TOGGLE_IN_LIST': {
      const list = state.data[action.field];
      const next = list.includes(action.value)
        ? list.filter((v) => v !== action.value)
        : [...list, action.value];
      return {
        ...state,
        data: { ...state.data, [action.field]: next },
        errors: { ...state.errors, [action.field]: undefined },
        formError: null,
      };
    }
    case 'SET_SCREENSHOT':
      return {
        ...state,
        screenshot: action.screenshot,
        errors: { ...state.errors, screenshot: undefined },
        formError: null,
      };
    case 'ERRORS':
      return { ...state, errors: action.errors || {}, formError: action.formError || null };
    case 'SUBMIT_START':
      return { ...state, status: 'submitting', formError: null };
    case 'SUBMIT_OK':
      return { ...state, status: 'success', result: action.result, screenshot: null };
    case 'SUBMIT_FAIL':
      return { ...state, status: 'error', formError: action.message };
    case 'RESTORE':
      return { ...state, data: { ...state.data, ...action.data }, restored: true };
    case 'RESET':
      return { ...initialState, restored: true };
    default:
      return state;
  }
}

const BookingContext = createContext(null);

function readDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const out = {};
    for (const key of DRAFT_FIELDS) {
      if (parsed[key] !== undefined) out[key] = parsed[key];
    }
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}

export function BookingProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const loaded = useRef(false);

  /* Restore once, on mount. */
  useEffect(() => {
    const draft = readDraft();
    if (draft) dispatch({ type: 'RESTORE', data: draft });
    loaded.current = true;
  }, []);

  /* Persist the allow-listed fields whenever they change. */
  useEffect(() => {
    if (!loaded.current) return;
    try {
      const out = {};
      for (const key of DRAFT_FIELDS) out[key] = state.data[key];
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(out));
    } catch {
      /* Private mode or a full quota — the wizard still works without a draft. */
    }
  }, [state.data]);

  /* Clear the draft once the booking is safely on the server. */
  useEffect(() => {
    if (state.status !== 'success') return;
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* nothing to do */
    }
  }, [state.status]);

  const value = useMemo(() => {
    const set = (patch) => dispatch({ type: 'PATCH', patch });
    return {
      ...state,
      dispatch,
      set,
      goto: (step) => dispatch({ type: 'GOTO', step }),
      next: () => dispatch({ type: 'GOTO', step: state.step + 1 }),
      back: () => dispatch({ type: 'GOTO', step: state.step - 1 }),
      toggle: (field, value) => dispatch({ type: 'TOGGLE_IN_LIST', field, value }),
      setScreenshot: (screenshot) => dispatch({ type: 'SET_SCREENSHOT', screenshot }),
      setErrors: (errors, formError) => dispatch({ type: 'ERRORS', errors, formError }),
      reset: () => dispatch({ type: 'RESET' }),
    };
  }, [state]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}

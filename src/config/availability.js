/* ==========================================================================
   Availability offered in step 6.
   Deliberately data-driven: the operator picks the days and windows they can
   actually work by editing these two lists — no component changes, no
   redeploy of logic. A future admin screen writes the same shapes.

   `id` values are stored on the booking, so add new entries rather than
   renaming existing ones.
   ========================================================================== */

export const AVAILABLE_DAYS = [
  { id: 'mon', label: 'Monday', short: 'Mon' },
  { id: 'tue', label: 'Tuesday', short: 'Tue' },
  { id: 'wed', label: 'Wednesday', short: 'Wed' },
  { id: 'thu', label: 'Thursday', short: 'Thu' },
  { id: 'fri', label: 'Friday', short: 'Fri' },
  { id: 'sat', label: 'Saturday', short: 'Sat' },
  { id: 'sun', label: 'Sunday', short: 'Sun' },
];

export const TIME_SLOTS = [
  { id: 'morning', label: 'Morning', range: '9:00 AM – 12:00 PM', mr: 'सकाळ' },
  { id: 'afternoon', label: 'Afternoon', range: '12:00 PM – 4:00 PM', mr: 'दुपार' },
  { id: 'evening', label: 'Evening', range: '4:00 PM – 8:00 PM', mr: 'संध्याकाळ' },
  { id: 'night', label: 'Night', range: '8:00 PM – 11:00 PM', mr: 'रात्र' },
];

export const DAY_IDS = AVAILABLE_DAYS.map((d) => d.id);
export const SLOT_IDS = TIME_SLOTS.map((s) => s.id);

export function dayLabel(id) {
  const d = AVAILABLE_DAYS.find((x) => x.id === id);
  return d ? d.label : id;
}

export function slotLabel(id) {
  const s = TIME_SLOTS.find((x) => x.id === id);
  return s ? `${s.label} (${s.range})` : id;
}

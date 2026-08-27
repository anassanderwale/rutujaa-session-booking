# Design System — Bilingual 1-on-1 Consultation

> **Note (kept for reference):** this file documents the **v1** page. Sections
> 2 (Colour) and 3 (Typography) were superseded by Landing v3, which is what
> `index.html` implements — v3 uses a green/cream palette (`#F4F4F0`,
> `#14201C`, `#1E6E5A`, `#DFF0E6`, `#F3DE9E`, `#8FD3B6`) and the faces
> Baloo Bhai 2 / Bricolage Grotesque / Mulish / Mukta.
> Sections 4, 8 and 9 — the bilingual contract, the voice, and the hard rules —
> still apply and are honoured by the current build.

---

## 1. The brief in one paragraph

A ₹210, 16-minute private 1-on-1 guidance session on Google Meet, for
Marathi-speaking people aged roughly 18–28 in Maharashtra. Almost all
traffic comes from an Instagram bio link, so this is mobile-first by a
wide margin. The visitor is nervous and slightly embarrassed. The page
sells **safety**, not credentials. Warm, calm, unhurried. Never clinical,
never salesy.

---

## 2. Colour (v1 — superseded by v3)

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#2E2740` | All primary text. Deep plum, not black. |
| `--ink-soft` | `#6B6280` | Secondary text, captions, helper labels. |
| `--lilac` | `#7A69B3` | Primary accent. Buttons, active states, eyebrows, the 16-min ring. |
| `--lilac-deep` | `#5B4C90` | Hover state, English display lines in paired blocks. |
| `--blush` | `#F6D3D8` | Soft pink. The vertical rule on paired blocks, hero blob, promise card 1. |
| `--mist` | `#E7EAFA` | Pale blue. UPI block, promise card 3, ring track, hero blob. |
| `--sage` | `#CDE3D8` | Pale green. Promise card 2, success tick. Confirmation only. |
| `--paper` | `#FBF8FC` | Page background. |
| `--card` | `#FFFFFF` | Card and input surfaces. |
| `--line` | `#E9E2F0` | All borders and dividers. |

**Rules**
- One saturated colour only. If everything is accented, nothing is.
- The pastels are *surfaces*, never text colours.
- Sage means "done / confirmed". Don't use it decoratively.
- No dark mode. No gradients except the blurred hero blobs.
- Shadows stay soft and tinted.

---

## 3. Typography (v1 — superseded by v3)

| Role | Face | Notes |
|---|---|---|
| Marathi display | **Tiro Devanagari Marathi** | Headlines, paired-block Marathi lines. |
| English display | **Fraunces** (400 / 600) | Headlines, paired-block English lines, numerals, price. |
| Latin body | **Mulish** (400 / 600 / 700) | UI, labels, buttons, running text. |
| Devanagari body | **Mukta** (400 / 600 / 700) | Marathi running text, chips, form labels. |

Body stack: `'Mulish','Mukta',system-ui,sans-serif` — Devanagari glyphs fall
through to Mukta automatically.

Both display faces are soft serifs on purpose. If Marathi got a serif and
English got a sans, one language would read as the subtitle of the other.

Sentence case everywhere. No all-caps except eyebrows.

---

## 4. Bilingual system — the signature

Marathi and English carry **equal weight**. A three-way sticky switch sets
the mode on the root element:

- `mr` — Marathi only
- `both` — default; both languages stacked as one unit
- `en` — English only

Switching languages must never leave a leftover. In `en` mode the English
line is **promoted** to full heading weight and colour; in `mr` mode the
Marathi line takes over. Neither should look like a demoted subtitle.

`<html lang>` updates with the switch (`mr` or `en`).

---

## 5. Layout

- Content column: centred, single column.
- Two-column rows (city / age) only; never three on mobile.
- Radii: large on panels, medium on cards and surfaces, pill on buttons and chips.

---

## 6. Components

**Primary button** — pill, filled, white 700 text. One primary button per
screenful.

**Promise card** — pastel circle beside paired text. Three cards, three
different pastels.

**Topic chip** — pill, English label 600 + Marathi label 400 in the soft ink.
The final chip is dashed and transparent — it signals "and anything else", so
it must not look clickable-equal to the others.

**Step** — numbered. Numbers are justified here because pay → form → verify →
DM is a genuine sequence. Don't number anything that isn't.

**Form field** — 16px font minimum (below 16px, iOS zooms on focus). Every
label carries both languages.

**File upload** — dashed border, centred, replaces its own text with
`✓ filename` on selection.

**UPI block** — ID in 700 with `word-break: break-all`, copy button that
confirms with `Copied ✓` for 2s.

**Success state** — form hides, tick circle appears with a paired confirmation
line, scrolls itself into view.

---

## 7. Motion

- The 16-minute meter fills once on load, 2.4s, `cubic-bezier(.4,0,.2,1)`.
  This is the page's only orchestrated moment.
- Hover/focus transitions: 0.18s ease.
- `prefers-reduced-motion: reduce` kills all animation and transitions, sets
  the meter to its final state, and disables smooth scroll.

Anything beyond this list is clutter. The calm is the product.

---

## 8. Voice

Plain, warm, direct. Second person. Short sentences.

- Say what happens: "Send booking", not "Submit".
- Name the real anxiety: "The thing you can't tell anyone — start there."
- Never promise outcomes. Never use the word "expert", "coach" or "therapy" —
  this is guidance and the footer says so plainly.
- Errors state what to fix, in the interface's voice, without apologising.
- Marathi copy is written as Marathi, not translated English. Keep the natural
  spoken register (मनमोकळं, मनातलं) rather than formal literary forms.

---

## 9. Hard rules

- **Mobile-first.** Design at 380px, then let it breathe. Desktop is the same
  column, more air.
- No stock photos of couples, no smiling headshots, no illustration of two
  people talking. It reads as fake and kills trust for something this private.
- No testimonials, star ratings, "500+ sessions", or countdown timers **until
  they are real**.
- Price is always visible. Hiding ₹210 loses the visitor.
- The footer care note — guidance not therapy, Tele-MANAS 14416 — stays.
- No `localStorage` / `sessionStorage`.
- Accessibility floor: visible keyboard focus on every interactive element,
  reduced motion respected, form labels bound to inputs, text contrast at AA.

---

## 10. Open items

1. Real UPI ID (currently `yourname@okaxis`).
2. Real Instagram handle in the footer and hero link.
3. **Form backend.** The submit handler is frontend-only. Needs Formspree,
   Web3Forms, or a small endpoint that accepts the screenshot file.
4. Optional: `?lang=mr` / `?lang=en` URL parameter so the switch state is
   shareable — two Instagram links, one per language. *(Done in v3.)*

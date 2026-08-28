# talk.16 — landing page

A bilingual (मराठी / English) landing page for a ₹210, 16-minute private
1-on-1 guidance session on Google Meet.

Ported from the Claude Design canvas **Landing v3** to plain static
HTML/CSS/JS — no build step, no dependencies, no framework. Open
`index.html` and it runs.

---

## Run it

```bashsaasc
# any static server works
python -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight off the disk works too.

## Publish it

It is a static site, so GitHub Pages hosts it as-is:

1. Push this folder to a GitHub repo.
2. **Settings → Pages → Source: Deploy from a branch → `main` / `root`.**
3. It goes live at `https://<user>.github.io/<repo>/`.

---

## Editing it

Everything a non-developer needs to change lives in **one block** at the top
of [assets/js/app.js](assets/js/app.js), in `SITE`:

| Key | What it does |
|---|---|
| `hostName` | The big name in the About section. `''` hides it. |
| `instagramUrl`, `youtubeUrl`, `whatsappNumber`, `email`, `phone` | Every link on the page, including the footer row. |
| `upiId` | Shown in the payment step and copied by the Copy button. |
| `defaultLang` | `'both'` (default), `'mr'`, or `'en'`. |
| `stats` | The stats strip. A list of `{value, mr, en}` — add as many as you like. **Currently placeholder numbers.** |
| `reviews` | One review per line, `what they said — who said it`. |
| `images` | A path per image slot. |
| `formEndpoint` | Where the booking is POSTed. |
| `maxScreenshotMB` | Upload cap. The copy promises 10 MB. |

`SLOTS` just below the config holds the availability windows offered in step 5
— edit those to the hours Rutuja actually works.

### Language switch

`<html data-lang="mr | both | en">` drives everything through CSS — there is
no re-render. The markup contract:

| Class | Shows in |
|---|---|
| `.mr` | `mr` and `both` |
| `.en` | `en` and `both` |
| `.sep` | `both` only (the `·` between the two languages) |
| `.en-only` | `en` only — English that stands in for a Marathi/English pair |

`?lang=mr` / `?lang=en` in the URL overrides the default, so you can put two
different links in two Instagram bios.

### Images

Nine slots. Drop files into `assets/img/` and point `SITE.images` at them:

```js
images: {
  'hero':           'assets/img/hero.jpg',
  'about-portrait': 'assets/img/rutuja.jpg',
  'upi-qr':         'assets/img/upi-qr.png',
  ...
}
```

Any slot left as `''` renders its designed placeholder instead — a calm
colour wash for the hero and the topics band, a line doodle for the four
doodle slots, and a labelled dashed frame for the portrait, video thumbnail
and UPI QR. Nothing ever shows as a broken box.

### Share previews

`og:image` points at `assets/img/og.png`, rendered from
[design/og-template.html](design/og-template.html). Edit the template and
re-run `node design/make-assets.js` to regenerate it along with the favicon
and app icons. **`og:url` and `canonical` in `index.html` are hard-coded to
the GitHub Pages URL — update both if the site moves to a custom domain.**

### Booking form

Five steps: details → topic → payment → screenshot → availability, contact
& summary.
Validation matches the design exactly (age 13–99, a real-looking email, a
10-digit phone, a topic, a screenshot) plus at least one availability window.

`formEndpoint` is empty, so the form is in **demo mode**: submitting logs the
payload to the console and shows the success state. Nothing leaves the
browser. To make it real, paste a [Formspree](https://formspree.io) or
[Web3Forms](https://web3forms.com) URL in — the form then POSTs
`multipart/form-data` including the screenshot file.

---

## What is deliberately empty

- **⚠ The stats are made up.** `120+ people talked to`, `14 cities reached`.
  They were added so the strip can be seen working — **replace them with
  Rutuja's real figures, or delete the rows, before this goes live.**
  Publishing invented numbers is the one thing the design brief rules out
  ("no '500+ sessions' until they are real"). Emptying the `stats` list makes
  the whole section hide itself again.
- **No testimonials.** The reviews carousel shows its designed empty state —
  *"A real comment goes here" / "इथे खरी कमेंट येईल"* — which is exactly where
  real Instagram comments get pasted.
- **Placeholder YouTube link and UPI ID.** `youtube.com/` and
  `yourname@okaxis`. Instagram is real
  (`instagram.com/rutujapatil_.1`).

These are the open items to close before launch, along with the form
endpoint.

The Tele-MANAS care note in the footer (guidance, not therapy — 14416) is a
fixed part of the design and should stay.

---

## Files

```
index.html              markup only — no inline styles
assets/css/styles.css   design tokens + every component
assets/js/app.js        SITE config + all behaviour
assets/img/             your images go here
design/                 the source design, for reference
```

## Where this came from

The page is a port of the **Landing v3** artboard in the Claude Design
project `d9e983aa-e689-4459-b534-12431a48f5ec`. Both source files are kept
under `design/` so the build can be checked against the design later:

- `design/Landing v3.dc.html` — the artboard itself. It is a `.dc.html`
  canvas document (a `<x-dc>` template with `sc-if` / `sc-for` directives and
  a `DCLogic` class), so it only renders inside the Claude Design canvas
  runtime — that is the reason for this plain-HTML port.
- `design/design-system-v1.md` — the written brief. Its colour and type
  tables describe the earlier v1 page and are superseded by v3, but its
  bilingual contract, voice and hard rules are what this build follows.

Every colour, size, easing and validation rule in `styles.css` / `app.js`
matches the v3 artboard. These things were changed deliberately:

1. The `·` between the two languages is dropped when they wrap onto separate
   lines, instead of dangling at the end of the first line.
2. The 10 MB screenshot cap the upload copy promises is actually enforced.
3. **The promise section was reworked into trust badges** — each card now
   leads with a sealed guarantee (100% confidential / no judgement / honest
   guidance) under a *माझं वचन · My promise* eyebrow. The cards no longer
   stick to the viewport as a collapsing deck: with badges added, the 16px
   stacking offsets buried two of the three, so they stack plainly and all
   three guarantees stay readable.
4. **The video leads its card at full width** instead of sharing a row with
   the copy. A 240px thumbnail was too small to read as a video, and widening
   it inside the row squeezed the CTA until it wrapped. It is now 580×326 on
   desktop and full-column on mobile.
5. The About row is top-aligned; bottom alignment left a dead gap above the
   portrait because the text column runs taller.
6. The booking form carries `onsubmit="return false"` as a failsafe, so a
   JS failure can never dump the visitor's answers into the URL.
7. **Step 5 asks when the visitor is free.** The flow ends "your timing
   arrives in your Instagram DM", so without this every booking needed a DM
   round-trip just to agree a time — after the person had already paid.
8. **Accessibility.** Added a `<main>` landmark and promoted the section
   eyebrows to real `<h2>`s (the outline was `H1 → H3`, skipping `H2`
   entirely). `--muted-soft` and `--muted-pale` were darkened to
   `#5F6963` / `#636D67`; at `#7C867F` and `#9BA5A0` they were 3.77:1 and
   2.54:1 on white, under the AA floor the brief sets. Wizard step changes
   are announced via `aria-live` and move focus into the new panel.

## Porting to React later

The split is already component-shaped:

- `SITE` and `TOPICS` become props or a config module.
- Each `<section>` in `index.html` is one component — `Hero`, `Stats`,
  `Promises`, `About`, `Channel`, `Topics`, `HowItWorks`, `Reviews`, `Faq`,
  `BookingWizard`, `Footer`, `DockBar`.
- The wizard's `step` / `topic` / `screenshot` locals become one `useState`
  each; `validate()` ports across unchanged.
- The language system stays as-is — keep `data-lang` on the root and the CSS
  needs no changes at all.
- `styles.css` can be used unmodified, or the token block at the top can seed
  a Tailwind theme.

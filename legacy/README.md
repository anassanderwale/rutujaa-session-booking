# legacy — the pre-React static site

Reference only. Nothing here is built, served or imported by the app; the
live site is the React booking platform at the repository root.

| File | What it is |
|---|---|
| `index.html` | The original `talk.16` static landing page (690 lines). |
| `styles.css` | Its stylesheet — the green/mint design tokens. |
| `app.js` | Its behaviour: config block, language switch, 5-step booking form. |
| `index-bundled.html` | A later single-file bundled variant of the same green design, recovered from commit `ff30c33` ("new design"). |

The paths inside `index.html` still point at the old `assets/css/` and
`assets/js/` locations, so it will not render standalone without fixing
them. It is kept for content and copy reference, not to be run.

Two things here were deliberately carried into the React build and should
not be lost if this folder is ever deleted:

- the Tele-MANAS care note (guidance, not therapy — 14416)
- the booking form's validation rules, now in `src/lib/schemas.js`

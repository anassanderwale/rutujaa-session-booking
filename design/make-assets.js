/* Generates every share/icon asset the page links to.
 *
 *   npm i -D playwright && npx playwright install chromium   # once
 *   node design/make-assets.js
 *
 * Writes:
 *   assets/img/og.png              1200x630 link-preview card
 *   assets/img/favicon-32.png      browser tab
 *   assets/img/apple-touch-icon.png  180x180 home screen
 *   assets/img/icon-512.png        512x512 (PWA / large surfaces)
 *
 * assets/img/favicon.svg is hand-written and not generated here.
 * Re-run whenever the headline, price or palette changes.
 */
const path = require('path');
const fs = require('fs');

const ICON = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:100%;height:100%;overflow:hidden}
  body{display:grid;place-items:center;background:#14201C}
  /* vmin keeps the mark identical at every render size */
  .n{
    font-family:'Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif;
    font-weight:700;font-size:52vmin;line-height:1;letter-spacing:-.05em;
    color:#F4F4F0;
  }
  .n i{color:#8FD3B6;font-style:normal}
</style></head><body><span class="n">16<i>.</i></span></body></html>`;

(async () => {
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch (e) {
    console.error('playwright is not installed. Run:  npm i -D playwright');
    process.exit(1);
  }

  const root = path.resolve(__dirname, '..');
  const imgDir = path.join(root, 'assets', 'img');
  fs.mkdirSync(imgDir, { recursive: true });

  const browser = await chromium.launch();

  // ---- 1200x630 share card ----
  const ogSrc = 'file:///' + path.join(root, 'design', 'og-template.html').replace(/\\/g, '/');
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await og.goto(ogSrc);
  await og.evaluate(() => document.fonts.ready);
  await og.waitForTimeout(1200);
  await og.screenshot({ path: path.join(imgDir, 'og.png') });
  await og.close();
  console.log('wrote assets/img/og.png');

  // ---- icons ----
  const icons = [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png'], [512, 'icon-512.png']];
  for (const [size, name] of icons) {
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    await p.setContent(ICON);
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(imgDir, name) });
    await p.close();
    console.log('wrote assets/img/' + name);
  }

  await browser.close();
})();

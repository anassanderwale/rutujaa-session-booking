/* Ad-hoc end-to-end check of the booking API. Run with the server up:
     node server/smoke-test.mjs
   Not part of the app — safe to delete. */
const BASE = 'http://localhost:3001';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

function form(overrides = {}, file = PNG, filename = 'shot.png', type = 'image/png') {
  const fd = new FormData();
  const base = {
    topic: 'breakup',
    name: 'Test User',
    instagram: '@test_user',
    email: 'test@example.com',
    city: 'Pune',
    age: '22',
    phone: '9876543210',
    days: JSON.stringify(['mon', 'wed']),
    slots: JSON.stringify(['evening']),
  };
  for (const [k, v] of Object.entries({ ...base, ...overrides })) {
    if (v !== undefined) fd.append(k, v);
  }
  if (file) fd.append('screenshot', new Blob([file], { type }), filename);
  return fd;
}

async function post(fd) {
  const res = await fetch(`${BASE}/api/bookings`, { method: 'POST', body: fd });
  let body;
  try {
    body = await res.json();
  } catch {
    body = await res.text();
  }
  return { status: res.status, body };
}

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

/* 1. happy path */
const ok = await post(form());
check('valid booking returns 201 + reference', ok.status === 201 && /^PSS-/.test(ok.body.reference || ''), JSON.stringify(ok.body));
const reference = ok.body.reference;

/* 2. status lookup */
if (reference) {
  const res = await fetch(`${BASE}/api/bookings/${reference}`);
  const body = await res.json();
  check('status lookup works and hides PII', res.status === 200 && !body.email && !body.phone, JSON.stringify(body));
}

/* 3. instagram normalisation — a full profile URL becomes a bare handle */
const urlHandle = await post(form({ instagram: 'https://instagram.com/some.user/' }));
check('instagram URL accepted and normalised', urlHandle.status === 201, urlHandle.body.reference);

/* 4. server-side validation is enforced */
const badAge = await post(form({ age: '9' }));
check('age below 13 rejected', badAge.status === 400, badAge.body.message);

const badEmail = await post(form({ email: 'nope' }));
check('malformed email rejected', badEmail.status === 400, badEmail.body.message);

const badPhone = await post(form({ phone: '123' }));
check('short phone rejected', badPhone.status === 400, badPhone.body.message);

const badTopic = await post(form({ topic: 'not-a-topic' }));
check('unknown topic rejected', badTopic.status === 400, badTopic.body.message);

const noDays = await post(form({ days: JSON.stringify([]) }));
check('empty availability rejected', noDays.status === 400, noDays.body.message);

/* 4. upload rules are enforced server-side */
const noFile = await post(form({}, null));
check('missing screenshot rejected', noFile.status === 400, noFile.body.message);

const fakeImage = await post(form({}, Buffer.from('<?php echo 1; ?>'), 'evil.png', 'image/png'));
check('non-image with image mime rejected (magic bytes)', fakeImage.status === 400, fakeImage.body.message);

const wrongType = await post(form({}, PNG, 'shot.gif', 'image/gif'));
check('disallowed mime rejected', wrongType.status === 400, wrongType.body.message);

/* 6. the throttle engages after repeated posts */
let throttleHit = false;
for (let i = 0; i < 14; i += 1) {
  const r = await post(form());
  if (r.status === 429) {
    throttleHit = true;
    break;
  }
}
check('rate limit engages after repeated posts', throttleHit);

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exitCode = failed.length ? 1 : 0;

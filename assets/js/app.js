/* ==========================================================================
   talk.16 — landing page behaviour
   Ported from the Claude Design canvas "Landing v3".
   No framework, no build step, no storage. Drop this folder on any static
   host and it runs.
   ========================================================================== */
(function () {
  'use strict';

  /* ======================================================================
     1. CONFIG — this is the only block that needs editing to go live.
     ====================================================================== */
  var SITE = {
    /* Shown as the big name in the About section. Leave '' to hide it. */
    hostName: 'Rutuja',

    /* Links */
    instagramUrl:   'https://www.instagram.com/rutujapatil_.1',
    youtubeUrl:     'https://youtube.com/',
    whatsappNumber: '',                       // digits only, e.g. '919876543210'
    email:          'hello@example.com',
    phone:          '',                       // e.g. '+919876543210'

    /* Payment */
    upiId: 'yourname@okaxis',

    /* Default language: 'both' | 'mr' | 'en'.  ?lang= in the URL overrides it. */
    defaultLang: 'both',

    /* ==================================================================
       !!  PLACEHOLDER NUMBERS — REPLACE BEFORE THIS GOES LIVE  !!
       The values below are made up so the strip can be seen working.
       Publishing invented numbers is the one thing the design brief
       rules out ("no '500+ sessions' until they are real"), so swap in
       Rutuja's actual figures or delete the rows you cannot back up.
       A row with an empty `value` is skipped; empty the whole list and
       the section hides itself. Add as many rows as you like.
       ================================================================== */
    stats: [
      { value: '120+', mr: 'जणांशी बोलले',      en: 'people talked to' },
      { value: '14',   mr: 'शहरांतून लोक',       en: 'cities reached' },
      { value: '16',   mr: 'मिनिटं, फक्त तुमची', en: 'minutes, only yours' }
    ],

    /* ------------------------------------------------------------------
       Reviews — one per line, "what they said — who said it".
       While this is empty the carousel shows the designed empty state
       ("A real comment goes here"), which is what the client sees until
       real Instagram comments are pasted in. Same rule as the stats:
       nothing invented.
       ------------------------------------------------------------------ */
    reviews: '',

    /* ------------------------------------------------------------------
       Images. Give any slot a path (e.g. 'assets/img/hero.jpg') and it
       becomes a real <img>. Left empty, it renders the designed
       placeholder instead, so the page never shows a broken box.
       ------------------------------------------------------------------ */
    images: {
      'hero':            '',   // a calm texture, a window, a sky. No people.
      'doodle-1':        '',
      'doodle-2':        '',
      'doodle-3':        '',
      'about-portrait':  '',   // your photo
      'channel-thumb':   '',   // a video thumbnail
      'topics-doodle':   '',
      'topics-band':     '',   // a quiet image
      'upi-qr':          ''    // your UPI QR code
    },

    /* ------------------------------------------------------------------
       Form endpoint. Empty = demo mode: the booking is logged to the
       console and the success state shows, nothing is sent anywhere.
       Paste a Formspree / Web3Forms / your-own URL here and the form
       POSTs multipart/form-data including the screenshot file.
       ------------------------------------------------------------------ */
    formEndpoint: '',

    /* Max screenshot size, in MB — the upload copy promises this. */
    maxScreenshotMB: 10
  };

  /* Topic list — drives both the chips and the wizard's step 2.
     Chips show the first six; the wizard shows all seven. */
  var TOPICS = [
    ['Relationship',   'रिलेशनशिप'],
    ['Breakup',        'ब्रेकअप'],
    ['Family',         'परिवार'],
    ['Social',         'सामाजिक'],
    ['Crush',          'क्रश'],
    ['Communication',  'संवाद'],
    ['Something else', 'इतर काही']
  ];

  /* Availability windows offered in step 5. Multi-select — the visitor picks
     any that suit, which saves a DM round-trip agreeing a time after payment.
     Edit these to whatever hours Rutuja actually works. */
  var SLOTS = [
    ['सकाळ ९–१२',      'Morning 9–12'],
    ['दुपार १२–४',      'Afternoon 12–4'],
    ['संध्याकाळ ४–८',   'Evening 4–8'],
    ['रात्र ८–११',       'Night 8–11']
  ];

  var STEP_TITLES = [
    ['तुमची माहिती',   'Your details'],
    ['विषय',           'Your topic'],
    ['पेमेंट',          'Payment'],
    ['स्क्रीनशॉट',      'Screenshot'],
    ['वेळ आणि संपर्क',  'Time & contact']
  ];

  var ERRORS = {
    details:  { mr: 'नाव, शहर आणि वय भरा (वय १३–९९).',              en: 'Fill your name, city and age (13–99).' },
    contact1: { mr: 'इन्स्टाग्राम युझरनेम आणि बरोबर ईमेल भरा.',        en: 'Add your Instagram username and a valid email.' },
    topic:    { mr: 'एक विषय निवडा.',                               en: 'Pick one topic.' },
    file:     { mr: 'पेमेंटचा स्क्रीनशॉट जोडा.',                      en: 'Add the payment screenshot.' },
    filesize: { mr: 'स्क्रीनशॉट १० MB पेक्षा लहान असावा.',            en: 'The screenshot must be under 10 MB.' },
    slots:    { mr: 'तुम्ही कधी मोकळे असता ते निवडा.',                en: 'Pick when you are usually free.' },
    contact:  { mr: '१० अंकी फोन नंबर भरा.',                        en: 'Add a 10-digit phone number.' }
  };

  /* ======================================================================
     2. Small helpers
     ====================================================================== */
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* The design canvas treated a lone dash as "not filled in yet". */
  function clean(v) {
    var s = String(v == null ? '' : v).trim();
    return (s === '—' || s === '-') ? '' : s;
  }

  var prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     3. Language
     ====================================================================== */
  var lang = SITE.defaultLang || 'both';
  try {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'mr' || q === 'en' || q === 'both') lang = q;
  } catch (e) { /* URLSearchParams missing — keep the default */ }

  function applyLang(code) {
    lang = code;
    document.documentElement.setAttribute('data-lang', code);
    document.documentElement.lang = (code === 'en') ? 'en' : 'mr';
    $$('[data-setlang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-setlang') === code));
    });
    renderSummary();      // its row labels are language-dependent
    tidySeparators();
  }

  /* In `both` mode the `·` sits between the Marathi and English halves of a
     pair. When the pair is too long for one line the flex container wraps,
     which would leave the separator dangling at the end of the first line —
     so any separator whose neighbours ended up on different lines is dropped. */
  function tidySeparators() {
    var seps = $$('.sep');
    seps.forEach(function (s) { s.style.display = ''; });
    if (lang !== 'both') return;   // CSS hides them outright in single-language mode
    seps.forEach(function (s) {
      var prev = s.previousElementSibling, next = s.nextElementSibling;
      if (prev && next && prev.offsetTop !== next.offsetTop) s.style.display = 'none';
    });
  }

  window.addEventListener('resize', function () {
    clearTimeout(tidySeparators._t);
    tidySeparators._t = setTimeout(tidySeparators, 150);
  });

  /* Devanagari and Latin webfonts change these widths as they land. */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tidySeparators);

  $$('[data-setlang]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-setlang')); });
  });

  /* ======================================================================
     4. Image slots
     ====================================================================== */
  var DOODLES = {
    /* 01 — what you say stays between us */
    'doodle-1': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="28" width="38" height="26" rx="7"/><path d="M22 28v-7a10 10 0 0 1 20 0v7"/><circle cx="32" cy="39" r="3"/><path d="M32 42v5"/></svg>',
    /* 02 — no lectures, no judgement */
    'doodle-2': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 20a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v9a6 6 0 0 1-6 6H23l-8 6v-6a5 5 0 0 1-5-5z"/><path d="M46 24h2a6 6 0 0 1 6 6v9a5 5 0 0 1-5 5v5l-7-5h-8"/></svg>',
    /* 03 — honest guidance */
    'doodle-3': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="21"/><path d="m40 24-5.5 12L22 41l5.5-12z"/><circle cx="32" cy="32" r="2.2" fill="currentColor" stroke="none"/></svg>',
    /* topics — a cup, sat with */
    'topics-doodle': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 27h30v13a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z"/><path d="M44 31h4a6 6 0 0 1 0 12h-4"/><path d="M24 19c0-3 3-3 3-6M32 19c0-3 3-3 3-6"/></svg>'
  };

  var FIT = {
    'hero': 'cover', 'about-portrait': 'cover', 'channel-thumb': 'cover',
    'topics-band': 'cover', 'doodle-1': 'contain', 'doodle-2': 'contain',
    'doodle-3': 'contain', 'topics-doodle': 'contain', 'upi-qr': 'contain'
  };

  $$('.slot').forEach(function (slot) {
    var key = slot.getAttribute('data-slot');
    var src = SITE.images && SITE.images[key];

    if (src) {
      slot.classList.add(FIT[key] === 'contain' ? 'slot--fit-contain' : 'slot--fit-cover');
      var img = el('img');
      img.src = src;
      img.alt = slot.getAttribute('data-placeholder') || '';
      img.loading = (key === 'hero') ? 'eager' : 'lazy';
      img.decoding = 'async';
      slot.appendChild(img);
      return;
    }

    /* No image yet — render the placeholder the slot was designed for. */
    if (DOODLES[key]) {
      slot.classList.add('slot--doodleph');
      slot.innerHTML = DOODLES[key];
    } else if (key === 'hero' || key === 'topics-band') {
      slot.classList.add('slot--wash');
    } else {
      slot.classList.add('slot--labelled');
      slot.appendChild(el('span', 'slot__ph', slot.getAttribute('data-placeholder') || ''));
    }
  });

  /* ======================================================================
     5. Config-driven content
     ====================================================================== */
  /* -- host name -- */
  var hostName = clean(SITE.hostName);
  if (hostName) {
    var hn = $('#host-name');
    hn.textContent = hostName;
    hn.hidden = false;
  }

  /* -- links -- */
  var instagramUrl = SITE.instagramUrl || 'https://instagram.com/';
  var youtubeUrl   = SITE.youtubeUrl   || 'https://youtube.com/';
  $$('[data-href]').forEach(function (a) {
    var which = a.getAttribute('data-href');
    a.href = (which === 'instagram') ? instagramUrl : youtubeUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });

  /* -- UPI -- */
  var upiId = SITE.upiId || 'yourname@okaxis';
  $('#upi-id').textContent = upiId;

  /* -- stats -- */
  (function renderStats() {
    var rows = (SITE.stats || []).filter(function (s) { return s && clean(s.value); });
    if (!rows.length) return;                 // section stays hidden

    var grid = $('#stat-grid');
    rows.forEach(function (s) {
      var card = el('div', 'stat');
      card.appendChild(el('span', 'stat__value', s.value));
      card.appendChild(el('span', 'stat__mr mr body-mr', s.mr));
      card.appendChild(el('span', 'stat__en en', s.en));
      grid.appendChild(card);
    });
    $('#stats-section').hidden = false;
  }());

  /* -- topic chips -- */
  (function renderChips() {
    var wrap = $('#topic-chips');
    var dashed = $('.chip--dashed', wrap);
    TOPICS.slice(0, 6).forEach(function (pair) {
      var b = el('button', 'chip');
      b.type = 'button';
      b.appendChild(el('span', 'chip__en en', pair[0]));
      b.appendChild(el('span', 'chip__mr mr', pair[1]));
      b.addEventListener('click', function () {
        setTopic(pair[0] + ' | ' + pair[1]);
        goStep(2, true);
        var book = $('#book');
        if (book) book.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      });
      wrap.insertBefore(b, dashed);
    });
  }());

  /* -- footer links -- */
  (function renderSocial() {
    var wa = SITE.whatsappNumber
      ? 'https://wa.me/' + String(SITE.whatsappNumber).replace(/[^0-9]/g, '')
      : 'https://wa.me/';
    var links = [
      ['Instagram', instagramUrl],
      ['YouTube',   youtubeUrl],
      ['WhatsApp',  wa],
      ['Email',     'mailto:' + (SITE.email || 'hello@example.com')],
      ['Phone',     'tel:' + (SITE.phone || '+910000000000')]
    ];
    var wrap = $('#social-links');
    links.forEach(function (l) {
      var a = el('a', 'footer__link', l[0]);
      a.href = l[1];
      if (l[1].indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      wrap.appendChild(a);
    });
  }());

  $('#year').textContent = String(new Date().getFullYear());

  /* ======================================================================
     6. Reviews carousel
     ====================================================================== */
  var track = $('#review-track');
  var dotsWrap = $('#review-dots');
  var rIndex = 0;

  (function renderReviews() {
    var raw = String(SITE.reviews || '')
      .split('\n')
      .map(function (l) { return l.trim(); })
      .filter(Boolean);

    var lines = raw.length ? raw : ['', '', ''];

    lines.forEach(function (line, i) {
      var card = el('div', 'review');
      card.appendChild(el('span', 'review__quote', '“'));

      if (line) {
        var m = line.match(/^(.*?)(?:\s*[—–-]\s*([^—–-]+))?$/);
        var text = (m && m[1]) ? m[1].trim() : line;
        var attr = (m && m[2]) ? '— ' + m[2].trim() : '';
        card.appendChild(el('span', 'review__text', text));
        card.appendChild(el('span', 'review__attr', attr));
      } else {
        var empty = el('span', 'review__empty');
        empty.appendChild(el('span', 'mr body-mr', 'इथे खरी कमेंट येईल.'));
        empty.appendChild(el('span', 'en', 'A real comment goes here.'));
        card.appendChild(empty);
        card.appendChild(el('span', 'review__attr', '— age, city'));
      }
      track.appendChild(card);

      var dot = el('button', 'rdot');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Review ' + (i + 1));
      dot.setAttribute('aria-current', String(i === 0));
      dot.addEventListener('click', function () { goReview(i); });
      dotsWrap.appendChild(dot);
    });
  }());

  /* The track's own scrollLeft is the single source of truth: the arrows
     only move the track, and the index is derived from its scroll event —
     so swiping stays in sync with the dots. */
  function nearestIndex() {
    var kids = track.children, best = 0, bestD = Infinity;
    for (var i = 0; i < kids.length; i++) {
      var d = Math.abs(kids[i].offsetLeft - track.scrollLeft);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function syncDots() {
    $$('.rdot', dotsWrap).forEach(function (d, i) {
      d.setAttribute('aria-current', String(i === rIndex));
    });
  }

  function goReview(i) {
    var kids = track.children;
    if (!kids.length) return;
    var idx = Math.min(kids.length - 1, Math.max(0, i));
    track.scrollLeft = kids[idx].offsetLeft;
    requestAnimationFrame(function () { rIndex = nearestIndex(); syncDots(); });
  }

  track.addEventListener('scroll', function () {
    var idx = nearestIndex();
    if (idx !== rIndex) { rIndex = idx; syncDots(); }
  }, { passive: true });

  $('#review-prev').addEventListener('click', function () { goReview(rIndex - 1); });
  $('#review-next').addEventListener('click', function () { goReview(rIndex + 1); });

  /* ======================================================================
     7. Booking wizard
     ====================================================================== */
  var wizard   = $('#wizard');
  var form     = $('#wizard-form');
  var errBox   = $('#wz-error');
  var backBtn  = $('#wz-back');
  var nextBtn  = $('#wz-next');
  var submitBtn= $('#wz-submit');

  var step = 1;
  var topic = '';
  var screenshot = null;
  var slots = [];

  /* -- progress dots -- */
  (function buildDots() {
    var wrap = $('#wz-dots');
    for (var i = 0; i < 5; i++) wrap.appendChild(el('span', 'wzdot'));
  }());

  /* -- topic choices (step 2) -- */
  (function renderTopicChoices() {
    var wrap = $('#topic-choices');
    TOPICS.forEach(function (pair) {
      var value = pair[0] + ' | ' + pair[1];
      var b = el('button', 'topicpick__btn');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('data-value', value);

      var labels = el('span', 'topicpick__labels');
      labels.appendChild(el('span', 'chip__en en', pair[0]));
      labels.appendChild(el('span', 'chip__mr mr', pair[1]));
      b.appendChild(labels);

      var check = el('span', 'topicpick__check', '✓');
      check.setAttribute('aria-hidden', 'true');
      b.appendChild(check);

      b.addEventListener('click', function () { setTopic(value); });
      wrap.appendChild(b);
    });
  }());

  (function renderSlots() {
    var wrap = $('#slot-picker');
    SLOTS.forEach(function (pair) {
      var value = pair[1] + ' | ' + pair[0];
      var b = el('button', 'slot-chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('data-value', value);
      b.appendChild(el('span', 'mr', pair[0]));
      b.appendChild(el('span', 'en', pair[1]));
      b.addEventListener('click', function () {
        var i = slots.indexOf(value);
        if (i === -1) slots.push(value); else slots.splice(i, 1);
        b.setAttribute('aria-pressed', String(i === -1));
        clearError();
        renderSummary();
      });
      wrap.appendChild(b);
    });
  }());

  function setTopic(value) {
    topic = value;
    $$('.topicpick__btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-value') === value));
    });
    clearError();
    renderSummary();
  }

  /* -- validation, matching the design's rules exactly -- */
  function validate(n) {
    var name  = $('#w-name').value.trim();
    var city  = $('#w-city').value.trim();
    var age   = parseInt($('#w-age').value, 10);
    var insta = $('#w-insta').value.trim();
    var email = $('#w-email').value.trim();
    var phone = $('#w-phone').value;

    if (n === 1) {
      if (!name || !city || !age || age < 13 || age > 99) return 'details';
      if (!insta || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'contact1';
    }
    if (n === 2 && !topic) return 'topic';
    if (n === 4) {
      if (!screenshot) return 'file';
      if (screenshot.size > SITE.maxScreenshotMB * 1024 * 1024) return 'filesize';
    }
    if (n === 5) {
      if (!slots.length) return 'slots';
      if (phone.replace(/[^0-9]/g, '').length < 10) return 'contact';
    }
    return '';
  }

  function showError(key) {
    var e = ERRORS[key];
    if (!e) return;
    $('#err-mr').textContent = e.mr;
    $('#err-en').textContent = e.en;
    errBox.hidden = false;
  }
  function clearError() { errBox.hidden = true; }

  function goStep(n, moveFocus) {
    step = Math.min(5, Math.max(1, n));
    wizard.setAttribute('data-step', String(step));
    $('#wz-count').textContent = step + ' / 5';
    $('#wz-title-mr').textContent = STEP_TITLES[step - 1][0];
    $('#wz-title-en').textContent = STEP_TITLES[step - 1][1];
    $$('.wzdot').forEach(function (d, i) {
      d.classList.toggle('wzdot--on', i < step);
    });
    backBtn.hidden   = step === 1;
    nextBtn.hidden   = step === 5;
    submitBtn.hidden = step !== 5;
    clearError();
    if (step === 5) renderSummary();

    /* Move focus into the new panel so keyboard and screen-reader users land
       on the fields that just appeared instead of staying on the Next button.
       Skipped on the initial render, which would yank the page on load. */
    if (moveFocus) {
      var panel = $('.wz-panel[data-panel="' + step + '"]');
      if (panel) panel.focus({ preventScroll: true });
    }
  }

  nextBtn.addEventListener('click', function () {
    var err = validate(step);
    if (err) { showError(err); return; }
    goStep(step + 1, true);
  });

  backBtn.addEventListener('click', function () { goStep(step - 1, true); });

  $$('#wizard-form input').forEach(function (i) {
    i.addEventListener('input', clearError);
  });

  /* -- screenshot -- */
  $('#w-shot').addEventListener('change', function (e) {
    screenshot = (e.target.files && e.target.files[0]) || null;
    var done = $('#drop-done'), empty = $('#drop-empty');
    if (screenshot) {
      done.textContent = '✓ ' + screenshot.name;
      done.hidden = false;
      empty.hidden = true;
    } else {
      done.hidden = true;
      empty.hidden = false;
    }
    clearError();
    renderSummary();
  });

  /* -- summary (step 5) -- */
  function renderSummary() {
    var wrap = $('#summary');
    if (!wrap) return;
    var en = (lang === 'en');
    var rows = [
      [en ? 'Name' : 'नाव',              $('#w-name').value  || '—'],
      ['Instagram',                       $('#w-insta').value || '—'],
      [en ? 'Email' : 'ईमेल',             $('#w-email').value || '—'],
      [en ? 'City / Age' : 'शहर / वय',   ($('#w-city').value || '—') + ' · ' + ($('#w-age').value || '—')],
      [en ? 'Topic' : 'विषय',             topic || '—'],
      [en ? 'Free at' : 'मोकळे',           slots.length ? slots.join(', ') : '—'],
      [en ? 'Screenshot' : 'स्क्रीनशॉट',  screenshot ? screenshot.name : '—']
    ];
    wrap.innerHTML = '';
    rows.forEach(function (r) {
      var row = el('span', 'summary__row');
      row.appendChild(el('span', 'summary__k', r[0]));
      row.appendChild(el('span', 'summary__v', r[1]));
      wrap.appendChild(row);
    });
  }

  /* -- submit -- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    /* Enter inside a field on an earlier step means "next", not "send". */
    if (step < 5) {
      var stepErr = validate(step);
      if (stepErr) showError(stepErr); else goStep(step + 1, true);
      return;
    }

    var err = validate(5) || validate(1) || validate(2) || validate(4);
    if (err) {
      showError(err);
      // jump back to the step that needs fixing
      if (err === 'details' || err === 'contact1') goStep(1, true);
      else if (err === 'topic') goStep(2, true);
      else if (err === 'file' || err === 'filesize') goStep(4, true);
      showError(err);
      return;
    }

    var payload = {
      name:       $('#w-name').value.trim(),
      city:       $('#w-city').value.trim(),
      age:        $('#w-age').value,
      topic:      topic,
      instagram:  $('#w-insta').value.trim(),
      email:      $('#w-email').value.trim(),
      phone:      $('#w-phone').value.trim(),
      availability: slots.join(', '),
      screenshot: screenshot ? screenshot.name : ''
    };

    if (!SITE.formEndpoint) {
      // Demo mode — nothing leaves the browser.
      console.log('Booking payload (demo mode — set SITE.formEndpoint to send):', payload);
      succeed();
      return;
    }

    var fd = new FormData();
    Object.keys(payload).forEach(function (k) {
      if (k !== 'screenshot') fd.append(k, payload[k]);
    });
    if (screenshot) fd.append('screenshot', screenshot, screenshot.name);

    submitBtn.disabled = true;
    fetch(SITE.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        succeed();
      })
      .catch(function (e2) {
        console.error('Booking submit failed:', e2);
        showError('contact');
        $('#err-mr').textContent = 'पाठवता आलं नाही. पुन्हा प्रयत्न करा.';
        $('#err-en').textContent = 'Could not send that. Please try again.';
      })
      .then(function () { submitBtn.disabled = false; });
  });

  function succeed() {
    form.hidden = true;
    $('#wizard-done').hidden = false;
    wizard.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
  }

  /* ======================================================================
     8. Copy UPI ID
     ====================================================================== */
  var copyTimer;
  $('#copy-upi').addEventListener('click', function () {
    var label = $('#copy-label');
    function done() {
      label.textContent = 'Copied ✓';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { label.textContent = 'Copy UPI ID'; }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(upiId).then(done, done);
    } else {
      done();
    }
  });

  /* ======================================================================
     9. Hero parallax
     Section entrances are plain CSS @keyframes on the elements themselves,
     so content is never hidden by script. JS only drives the hero
     parallax, on pixels that are already visible.
     ====================================================================== */
  (function heroParallax() {
    if (prefersReduced || typeof IntersectionObserver !== 'function') return;
    var frame = $('#hero-frame'), par = $('#hero-par');
    if (!frame || !par) return;

    var running = false, raf = 0;
    function tick() {
      if (!running) return;
      var r = frame.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      par.style.transform =
        'translateY(' + (p * 64).toFixed(1) + 'px) scale(' + (1 + p * 0.07).toFixed(3) + ')';
      raf = requestAnimationFrame(tick);
    }

    new IntersectionObserver(function (entries) {
      var visible = entries.some(function (e) { return e.isIntersecting; });
      if (visible && !running) { running = true; tick(); }
      else if (!visible) { running = false; cancelAnimationFrame(raf); }
    }, { threshold: 0 }).observe(frame);
  }());

  /* ======================================================================
     10. Boot
     ====================================================================== */
  applyLang(lang);
  goStep(1);
}());

/* =========================================================
   WISH UPON A FEELING — script.js
   Vanilla JS, no dependencies.

   Sections:
   0. CONFIG  (the ONLY place you need to edit to connect Google Sheets)
   1. Messages (edit/add your own here)
   2. Inspiration quotes
   3. Global watermark
   4. Helpers
   5. Wish flow
   6. Google Sheets (optional)
   7. Share
   8. UI: nav, reveal, header
   9. Particles
   10. Ambient sound
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     0. CONFIG
     --------------------------------------------------------- */

  /**
   * GOOGLE_SHEETS_ENDPOINT
   * Paste your deployed Google Apps Script Web App URL between the quotes
   * (it looks like https://script.google.com/macros/s/XXXXXXXX/exec).
   * Leave it as an empty string '' and the website works perfectly without saving anything.
   * No secrets belong here: this URL is public by nature. See README.md.
   */
  var GOOGLE_SHEETS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxC8VxCOffCZ_hDzm5ovtyuGLSLRoPfmGLcKdp1RwzPcwATKGjnDOcVeP6m9ME6VBk-/exec';

  /** Optional shared "site key" that must match SITE_KEY in google-apps-script.gs.
   *  This is NOT a secret (anyone can read it); it only filters out casual junk traffic. */
  var SITE_KEY = '';

  var SITE_SOURCE = 'wish-upon-a-feeling';
  var MAX_LENGTH = 500;
  var MIN_LENGTH = 3;
  var MIN_SECONDS_ON_PAGE = 3;       // anti-bot: a human needs a moment to write
  var CLIENT_COOLDOWN_MS = 20000;    // anti-spam: minimum time between saved wishes

  var INSTAGRAM_URL = 'https://www.instagram.com/invites/contact/?utm_content=10y5v4es&srtk=2od0mn8c877b';
  var LOGO_PATH = 'assets/logo.jpg';

  /* ---------------------------------------------------------
     1. MESSAGES — 10 categories, 4+ messages each
     --------------------------------------------------------- */
  var MESSAGES = {
    'Romantic': [
      'Somewhere between your wish and the stars, a quiet kind of magic is paying attention. Love often arrives like that: softly, and exactly when you have stopped bracing for it.',
      'You deserve to be chosen gently, every single day. Not as an afterthought, not as a maybe, but as a certain, warm yes.',
      'Some hearts are like lanterns. They do not chase anyone; they simply glow until the right person finds their way to the light.',
      'May someone look at you the way the night looks at the moon: with wonder, with patience, and with no desire to change a thing.'
    ],
    'On Love': [
      'Love is not always fireworks. Sometimes it is a hand reaching for yours in the dark, without a word, as if it had always known where to find you.',
      'The love you are hoping for begins with the way you speak to yourself. Be the first to say something kind.',
      'To love and be loved is a quiet kind of wealth. Keep your heart open, even when it trembles.',
      'Real love makes room. It listens twice, forgives gracefully, and stays curious about who you are becoming.'
    ],
    'Hope & Dreams': [
      'Dreams are not too big. Sometimes they are simply waiting for you to grow into the courage they require.',
      'Even the longest night is only a pause between two sunrises. Your wish is already leaning toward the light.',
      'Keep the dream, even if it stays small and unseen for now. Seeds do their finest work in the dark.',
      'There is a version of tomorrow that you have not met yet. It is kinder than you fear, and it has your name in it.'
    ],
    'Personal Growth': [
      'You are not behind. You are becoming. Some gardens bloom late and bloom most beautifully.',
      'Every time you chose to continue, even imperfectly, you were already changing. Notice how far you have come.',
      'Let yourself outgrow old fears the way you outgrow old coats: with a little gratitude, and without shame.',
      'The person you are hoping to become is built from small, ordinary choices. Today can be one of them.'
    ],
    'Healing & Inner Peace': [
      'Healing is not a straight line. It is a slow turning toward the sun, one tender day at a time.',
      'Rest is not giving up. Let your shoulders fall, let your breath lengthen. You are allowed to be unfinished and still be loved.',
      'Some storms pass quietly, leaving the sky washed and the air new. Yours is learning to pass.',
      'Be as patient with your heart as you would be with a friend in pain. It is doing its very best.'
    ],
    'Courage & New Beginnings': [
      'A new beginning rarely announces itself. It often looks like an ordinary morning and one brave, small step.',
      'You do not have to see the whole staircase. Just take the first step, and the next one will appear.',
      'Courage is not the absence of trembling. It is trembling and walking forward anyway.',
      'Close the door gently if you must. What waits beyond it has been hoping you would come.'
    ],
    'Missing Someone': [
      'Missing someone is only love with nowhere to land yet. Let it be soft; it is proof of how deeply you can care.',
      'Distance cannot undo what is real. Somewhere, a thought of you is travelling just as far as yours is.',
      'If you miss them tonight, let the feeling pass through you like a tide. It leaves gentleness behind when it goes.',
      'Some people live in our hearts long after the moment has passed. Keep their warmth, and let it carry you forward.'
    ],
    'Long-Distance Love': [
      'The same moon is rising over both of you tonight. Love does not measure itself in miles, only in how often it returns.',
      'Between two cities there is a thread of small messages, patient hours, and faith. It is stronger than it looks.',
      'Long-distance love is a promise written in the future tense. Every sunrise brings you a little closer to it.',
      'Time zones divide the clocks, never the hearts. Hold on to the little rituals; they are bridges.'
    ],
    'Happiness & Gratitude': [
      'Happiness often hides in the smallest rooms: a warm cup, a familiar laugh, a window full of light. May you notice them.',
      'Gratitude turns what we have into enough, and enough into abundance. May your day be full of small, golden things.',
      'You are allowed to be happy without earning it first. Let joy find you exactly as you are.',
      'Look closely at today. Someone, somewhere, is quietly grateful for you, and even more for the way you show up.'
    ],
    'Inspiration': [
      'You were not made to shrink. Take up the space your dreams require, and let the world adjust.',
      'Begin where you are, with what you have. Most beautiful things started as an unremarkable first attempt.',
      'The universe loves a sincere effort. Keep going, and keep your heart soft while you do.',
      'Stars do not compete with one another. They simply shine. Be yourself, and let that be light enough.'
    ]
  };

  /* Light, private, in-browser keyword hints so messages can feel more personal.
     The wish text is never sent anywhere by this step. */
  var CATEGORY_HINTS = [
    { cat: 'Long-Distance Love', words: ['distance', 'far away', 'abroad', 'long distance', 'long-distance', 'overseas', 'miles'] },
    { cat: 'Missing Someone',    words: ['miss', 'missing', 'gone', 'lost someone', 'come back', 'passed away'] },
    { cat: 'Romantic',           words: ['crush', 'boyfriend', 'girlfriend', 'partner', 'husband', 'wife', 'romance', 'kiss', 'soulmate', 'someone special'] },
    { cat: 'On Love',            words: ['love', 'loved', 'relationship', 'marriage', 'heart'] },
    { cat: 'Healing & Inner Peace', words: ['heal', 'peace', 'calm', 'anxiety', 'tired', 'stress', 'hurt', 'pain', 'rest'] },
    { cat: 'Courage & New Beginnings', words: ['start', 'begin', 'new job', 'move', 'change', 'brave', 'fresh', 'leave'] },
    { cat: 'Personal Growth',    words: ['grow', 'better', 'myself', 'confidence', 'learn', 'improve', 'discipline'] },
    { cat: 'Happiness & Gratitude', words: ['happy', 'happiness', 'joy', 'thank', 'grateful', 'smile'] },
    { cat: 'Hope & Dreams',      words: ['dream', 'hope', 'wish', 'future', 'someday', 'career', 'success'] }
  ];

  /* ---------------------------------------------------------
     2. INSPIRATION QUOTES (original lines)
     --------------------------------------------------------- */
  var QUOTES = [
    { t: 'Hope is a small light you carry, even when you cannot see the road.', by: 'On hope' },
    { t: 'The heart knows its own direction long before the mind finds the words.', by: 'On wishes' },
    { t: 'Tenderness is a kind of strength that the world forgets to applaud.', by: 'On kindness' },
    { t: 'Today is a blank page. Write it as gently or as boldly as you wish.', by: 'On beginnings' },
    { t: 'Even a whispered wish has the power to turn a heart toward the light.', by: 'On dreams' },
    { t: 'Love is simply attention, offered with great care.', by: 'On love' }
  ];

  /* ---------------------------------------------------------
     3. GLOBAL WATERMARK
     Guarantees the Instagram circle exists on every page that loads this script,
     including future pages, even if the markup was not copied in.
     --------------------------------------------------------- */
  function ensureWatermark() {
    var wm = document.getElementById('evnqWatermark');
    if (!wm) {
      wm = document.createElement('a');
      wm.className = 'evnq-watermark';
      wm.id = 'evnqWatermark';
      wm.href = INSTAGRAM_URL;
      wm.target = '_blank';
      wm.rel = 'noopener noreferrer';
      wm.setAttribute('aria-label', 'EvnQ on Instagram (opens in a new tab)');
      wm.innerHTML =
        '<span class="wm-halo" aria-hidden="true"></span>' +
        '<img src="' + LOGO_PATH + '" alt="EvnQ logo" width="64" height="64" decoding="async">' +
        '<span class="wm-tip" role="tooltip">Follow EvnQ on Instagram</span>';
      document.body.appendChild(wm);
    }
    // Keep the contract even if someone edits the markup
    wm.href = INSTAGRAM_URL;
    wm.target = '_blank';
    wm.rel = 'noopener noreferrer';

    // If the logo file is missing, show a clearly marked placeholder
    var img = wm.querySelector('img');
    if (img) {
      var flag = function () { wm.classList.add('no-logo'); img.style.visibility = 'hidden'; };
      img.addEventListener('error', flag);
      if (img.complete && img.naturalWidth === 0) flag();
    }
  }

  /* ---------------------------------------------------------
     4. HELPERS
     --------------------------------------------------------- */
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pageLoadedAt = Date.now();

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'w-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduceMotion ? Math.min(ms, 250) : ms); }); }

  function flatMessages() {
    var out = [];
    Object.keys(MESSAGES).forEach(function (cat) {
      MESSAGES[cat].forEach(function (text) { out.push({ cat: cat, text: text }); });
    });
    return out;
  }

  /* Avoid immediate repeats: keep a "recently shown" list until the pool is nearly used up */
  var recent = [];
  function nextMessage(preferredCat) {
    var all = flatMessages();
    var pool = all;
    if (preferredCat && MESSAGES[preferredCat]) {
      pool = all.filter(function (m) { return m.cat === preferredCat; });
    }
    var fresh = pool.filter(function (m) { return recent.indexOf(m.text) === -1; });
    if (!fresh.length) {              // preferred category exhausted: widen to everything not yet seen
      fresh = all.filter(function (m) { return recent.indexOf(m.text) === -1; });
    }
    if (!fresh.length) { recent = []; fresh = all; }
    var chosen = pick(fresh);
    recent.push(chosen.text);
    return chosen;
  }

  function detectCategory(text) {
    var t = (' ' + text.toLowerCase() + ' ');
    for (var i = 0; i < CATEGORY_HINTS.length; i++) {
      var h = CATEGORY_HINTS[i];
      for (var j = 0; j < h.words.length; j++) {
        if (t.indexOf(h.words[j]) !== -1) return h.cat;
      }
    }
    return null;
  }

  /* Remove control characters, collapse long whitespace; textContent is used for output so no HTML is ever injected */
  function sanitize(text) {
    return String(text)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/[ \t]{3,}/g, '  ')
      .replace(/\n{4,}/g, '\n\n\n')
      .trim();
  }

  /* Friendly validation. Returns an error string, or '' if fine. */
  function validate(text) {
    if (!text) return 'Your wish is waiting to be written. Even a few words will do.';
    if (text.length < MIN_LENGTH) return 'Just a little more, please. A wish needs at least a few characters.';
    if (text.length > MAX_LENGTH) return 'Your wish is a little long. Please keep it within ' + MAX_LENGTH + ' characters.';
    if (/https?:\/\/|www\./i.test(text)) return 'Please leave links out. A wish is best when it comes from the heart.';
    if (/(.)\1{14,}/.test(text)) return 'That looks like a lot of repeated characters. Could you put it into words?';
    return '';
  }

  /* ---------------------------------------------------------
     5. WISH FLOW
     --------------------------------------------------------- */
  var els = {};
  var state = { busy: false, category: null, message: null };

  var LOADING_LINES = [
    'Holding your wish gently...',
    'Letting it drift among the stars...',
    'Listening for a small reply...'
  ];

  function show(panel) {
    ['panelForm', 'panelLoading', 'panelResult'].forEach(function (k) {
      els[k].hidden = (k !== panel);
    });
  }

  function updateCounter() {
    var n = els.input.value.length;
    els.count.textContent = n + ' / ' + MAX_LENGTH;
    els.count.classList.toggle('near', n >= MAX_LENGTH * 0.9 && n < MAX_LENGTH);
    els.count.classList.toggle('max', n >= MAX_LENGTH);
  }

  function setError(msg) {
    if (msg) {
      els.error.textContent = msg;
      els.error.hidden = false;
      els.input.classList.add('invalid');
      els.input.setAttribute('aria-invalid', 'true');
    } else {
      els.error.hidden = true;
      els.error.textContent = '';
      els.input.classList.remove('invalid');
      els.input.removeAttribute('aria-invalid');
    }
  }

  /* Reveal the message word by word */
  function renderMessage(msg) {
    state.message = msg;
    els.message.textContent = '';
    var words = msg.text.split(' ');
    words.forEach(function (w, i) {
      var span = document.createElement('span');
      span.className = 'w';
      span.textContent = w;
      span.style.animationDelay = (reduceMotion ? 0 : i * 0.06) + 's';
      els.message.appendChild(span);
      if (i < words.length - 1) els.message.appendChild(document.createTextNode(' '));
    });
    els.category.textContent = msg.cat;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (state.busy) return;

    // Honeypot: silently pretend all is well if a bot filled the hidden field
    var isBot = els.honeypot.value.trim() !== '';

    var text = sanitize(els.input.value);
    var err = validate(text);
    setError(err);
    if (err) { els.input.focus(); return; }

    state.busy = true;
    els.submit.disabled = true;

    var hint = detectCategory(text);
    var msg = nextMessage(hint);
    state.category = msg.cat;

    // Optional, consent-based save. Runs in parallel with the animation.
    var wantsSave = !isBot && isSheetsConfigured() && els.consent.checked;
    var savePromise = wantsSave ? saveWish(text, msg.cat) : Promise.resolve({ status: 'skipped' });

    // The magical transformation
    show('panelLoading');
    for (var i = 0; i < LOADING_LINES.length; i++) {
      els.loadingText.textContent = LOADING_LINES[i];
      await sleep(1100);
    }
    var saveResult = await savePromise;

    renderMessage(msg);
    showSaveStatus(saveResult);
    show('panelResult');
    els.message.focus({ preventScroll: true });
    burst();

    // The wish itself is cleared from the page right away: nothing is kept in the browser
    els.input.value = '';
    updateCounter();

    state.busy = false;
    els.submit.disabled = false;
  }

  function showSaveStatus(r) {
    if (!r || r.status === 'skipped') { els.saveStatus.hidden = true; return; }
    els.saveStatus.hidden = false;
    if (r.status === 'saved') {
      els.saveStatus.textContent = 'Your wish was safely and privately saved to the keeper\'s notebook.';
    } else if (r.status === 'throttled') {
      els.saveStatus.textContent = 'You are wishing quickly. Your message is here, but this wish was not saved. Please wait a moment before saving another.';
    } else {
      els.saveStatus.textContent = 'Your message is here, but we couldn\'t confirm that your wish was saved, so please don\'t count on it.';
    }
  }

  function anotherMessage() {
    var msg = nextMessage(null);   // any category, never the one just shown while others remain
    // Re-run the gentle reveal
    renderMessage(msg);
    els.saveStatus.hidden = true;
    toast('');
    els.message.focus({ preventScroll: true });
    burst();
  }

  function anotherWish() {
    setError('');
    toast('');
    show('panelForm');
    els.input.focus();
  }

  var toastTimer;
  function toast(msg) {
    clearTimeout(toastTimer);
    if (!msg) { els.toast.hidden = true; els.toast.textContent = ''; return; }
    els.toast.textContent = msg;
    els.toast.hidden = false;
    toastTimer = setTimeout(function () { els.toast.hidden = true; }, 3500);
  }

  /* ---------------------------------------------------------
     6. GOOGLE SHEETS (optional)
     --------------------------------------------------------- */
  function isSheetsConfigured() {
    return typeof GOOGLE_SHEETS_ENDPOINT === 'string' && /^https:\/\/script\.google(usercontent)?\.com\//.test(GOOGLE_SHEETS_ENDPOINT);
  }

  /* Returns {status: 'saved' | 'unverified' | 'throttled'}.
     'saved' is ONLY returned when the server's reply explicitly confirms it. */
  async function saveWish(text, category) {
    var lastSaved = Number(safeGet('wuaf_last_save') || 0);
    if (Date.now() - lastSaved < CLIENT_COOLDOWN_MS) return { status: 'throttled' };
    if ((Date.now() - pageLoadedAt) / 1000 < MIN_SECONDS_ON_PAGE) return { status: 'unverified' };

    var payload = {
      id: uid(),
      wish: text,
      category: category || '',
      source: SITE_SOURCE,
      key: SITE_KEY,
      sentAt: new Date().toISOString(),
      elapsed: Math.round((Date.now() - pageLoadedAt) / 1000),
      website: ''                       // honeypot field mirrored for the server
    };

    try {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 12000);
      // text/plain keeps this a "simple" request, so no CORS preflight (Apps Script can't answer one)
      var res = await fetch(GOOGLE_SHEETS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
        redirect: 'follow'
      });
      clearTimeout(timer);
      var data = await res.json();
      if (data && data.ok === true && data.id === payload.id) {
        safeSet('wuaf_last_save', String(Date.now()));
        return { status: 'saved' };
      }
      if (data && data.error === 'rate_limited') return { status: 'throttled' };
      return { status: 'unverified' };
    } catch (e) {
      // Network error, blocked response, timeout: we cannot verify, so we say so honestly
      return { status: 'unverified' };
    }
  }

  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }

  /* ---------------------------------------------------------
     7. SHARE
     --------------------------------------------------------- */
  async function share() {
    if (!state.message) return;
    var text = '“' + state.message.text + '” — from Wish Upon a Feeling';
    var url = location.href.split('#')[0];
    // Only the message is shared, never the visitor's wish
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Wish Upon a Feeling', text: text, url: url });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;   // user closed the share sheet
      }
    }
    var full = text + (url.indexOf('http') === 0 ? '\n' + url : '');
    try {
      await navigator.clipboard.writeText(full);
      toast('Copied. You can paste it anywhere you like.');
    } catch (e) {
      // Old-browser fallback
      var ta = document.createElement('textarea');
      ta.value = full; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? 'Copied. You can paste it anywhere you like.' : 'Sorry, copying isn\'t available here. You can select the message and copy it manually.');
    }
  }

  /* ---------------------------------------------------------
     8. UI: nav, reveal, header, quote cards
     --------------------------------------------------------- */
  function initNav() {
    var toggle = $('navToggle'), nav = $('nav'), header = document.querySelector('.site-header');
    function setOpen(open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setOpen(false); });

    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Highlight the current section in the nav
    if ('IntersectionObserver' in window) {
      var links = {};
      nav.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && links[en.target.id]) {
            Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
            links[en.target.id].classList.add('active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).forEach(function (id) { var s = $(id); if (s) io.observe(s); });
    }
  }

  function renderQuotes() {
    var wrap = $('quoteCards');
    if (!wrap) return;
    QUOTES.forEach(function (q, i) {
      var card = document.createElement('figure');
      card.className = 'quote-card glass reveal';
      card.style.setProperty('--d', (i % 3) * 0.12 + 's');
      card.style.margin = '0';
      var bq = document.createElement('blockquote'); bq.textContent = q.t;
      var cite = document.createElement('cite'); cite.textContent = q.by;
      card.appendChild(bq); card.appendChild(cite);
      wrap.appendChild(card);
    });
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     9. PARTICLES (stars + drifting glow dust) on a canvas
     --------------------------------------------------------- */
  var particleAPI = { burst: function () {} };
  function burst() { particleAPI.burst(); }

  function initParticles() {
    var canvas = $('stars');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, stars = [], sparks = [], running = true;

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(130, Math.max(45, (W * H) / 14000)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 1.4 + .3,
          tw: Math.random() * Math.PI * 2, sp: Math.random() * .02 + .005,
          vy: -(Math.random() * .12 + .02), vx: (Math.random() - .5) * .05,
          warm: Math.random() > .55
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      stars.forEach(function (s) {
        s.tw += s.sp;
        if (!reduceMotion) { s.x += s.vx; s.y += s.vy; if (s.y < -5) { s.y = H + 5; s.x = Math.random() * W; } }
        var a = .35 + Math.sin(s.tw) * .35 + .15;
        ctx.beginPath();
        ctx.fillStyle = s.warm ? 'rgba(232,211,162,' + a + ')' : 'rgba(255,230,245,' + a + ')';
        ctx.arc(s.x, s.y, s.r, 0, 6.283);
        ctx.fill();
      });
      for (var i = sparks.length - 1; i >= 0; i--) {
        var p = sparks[i];
        p.x += p.vx; p.y += p.vy; p.vy += .02; p.life -= .014;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.c + ',' + p.life + ')';
        ctx.arc(p.x, p.y, p.r * p.life + .4, 0, 6.283);
        ctx.fill();
      }
      if (running && (!reduceMotion || sparks.length)) requestAnimationFrame(draw);
    }

    particleAPI.burst = function () {
      if (reduceMotion) return;
      var card = $('wishCard'); if (!card) return;
      var r = card.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 220);
      var cols = ['232,211,162', '255,158,199', '185,166,230', '255,246,217'];
      for (var i = 0; i < 70; i++) {
        var ang = Math.random() * 6.283, sp = Math.random() * 3.2 + .8;
        sparks.push({ x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1, r: Math.random() * 2 + .6, life: 1, c: pick(cols) });
      }
    };

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(draw);
    });
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(resize, 150); });
    resize();
    requestAnimationFrame(draw);
  }

  /* ---------------------------------------------------------
     10. AMBIENT SOUND — generated with the Web Audio API.
     OFF by default. Never starts without a click/tap.
     --------------------------------------------------------- */
  var ambient = (function () {
    var ctx = null, master = null, nodes = [], on = false;
    // A soft, open chord (A minor add9-ish) played as slow-breathing sine pads
    var FREQS = [110, 164.81, 220, 261.63, 329.63, 493.88];

    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 900;
      master.connect(filter); filter.connect(ctx.destination);

      FREQS.forEach(function (f, i) {
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        osc.detune.value = (Math.random() - .5) * 8;
        var g = ctx.createGain();
        g.gain.value = 0.05 / (1 + i * .25);
        // slow breathing via an LFO on each voice's gain
        var lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
        lfo.frequency.value = 0.05 + Math.random() * 0.09;
        lfoGain.gain.value = g.gain.value * 0.6;
        lfo.connect(lfoGain); lfoGain.connect(g.gain);
        osc.connect(g); g.connect(master);
        osc.start(); lfo.start();
        nodes.push(osc, lfo);
      });
      return true;
    }

    return {
      toggle: async function () {
        if (!ctx && !build()) return null;
        if (!on) {
          if (ctx.state === 'suspended') await ctx.resume();
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 2.5);
          on = true;
        } else {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
          on = false;
          setTimeout(function () { if (!on && ctx && ctx.state === 'running') ctx.suspend(); }, 1400);
        }
        return on;
      }
    };
  })();

  function initSound() {
    var btn = $('soundToggle');
    if (!btn) return;
    var supported = !!(window.AudioContext || window.webkitAudioContext);
    if (!supported) { btn.hidden = true; return; }
    btn.addEventListener('click', async function () {
      var isOn = await ambient.toggle();
      if (isOn === null) return;
      btn.setAttribute('aria-pressed', String(isOn));
      btn.setAttribute('aria-label', isOn ? 'Turn ambient sound off' : 'Turn ambient sound on');
      btn.title = isOn ? 'Ambient sound (on)' : 'Ambient sound (off)';
    });
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  function init() {
    ensureWatermark();

    els = {
      form: $('wishForm'), input: $('wishInput'), count: $('wishCount'), error: $('wishError'),
      honeypot: $('website'), consentRow: $('consentRow'), consent: $('consent'), submit: $('submitBtn'),
      panelForm: $('wishForm'), panelLoading: $('panelLoading'), panelResult: $('panelResult'),
      loadingText: $('loadingText'), message: $('messageText'), category: $('messageCategory'),
      saveStatus: $('saveStatus'), toast: $('toast')
    };

    renderQuotes();
    initNav();
    initReveal();
    initParticles();
    initSound();

    if (!els.form) return;    // other pages that only carry the watermark stop here

    // The consent checkbox only appears when Google Sheets is actually configured
    els.consentRow.hidden = !isSheetsConfigured();

    els.input.addEventListener('input', function () { updateCounter(); if (!els.error.hidden) setError(''); });
    els.input.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') els.form.requestSubmit();
    });
    els.form.addEventListener('submit', onSubmit);
    $('anotherMessage').addEventListener('click', anotherMessage);
    $('anotherWish').addEventListener('click', anotherWish);
    $('shareBtn').addEventListener('click', share);
    updateCounter();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

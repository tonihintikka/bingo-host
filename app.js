/* ==========================================================================
   Bingo Host – app logic (vanilla JS, no dependencies)
   Sections: 1 constants & helpers · 2 i18n · 3 state · 4 number words ·
             5 speech + talking host · 6 sound · 7 rendering · 8 game actions ·
             9 auto mode · 10 cards · 11 UI wiring
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. Constants & helpers ---------- */
  const LETTERS = ['B', 'I', 'N', 'G', 'O'];
  const COLORS = { B: '#35a7ff', I: '#ff4d8d', N: '#b36bff', G: '#2cf59a', O: '#ffb938' }; // keep in sync with styles.css
  const MAX_NUMBER = 75;
  const STORAGE_KEY = 'bingoHost.v1';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const letterOf = n => LETTERS[Math.floor((n - 1) / 15)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /** Unbiased random integer in [0, max) using the Web Crypto API (rejection sampling). */
  function randomInt(max) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }
  /** Fisher–Yates shuffle (in place) driven by randomInt. */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ---------- 2. i18n ---------- */
  const I18N = {
    en: {
      tabHost: 'Host', tabCards: 'Cards', language: 'Language', help: 'Keyboard shortcuts (?)',
      called: 'Called', remaining: 'Remaining', ready: 'Ready to play', readyHint: 'Press Space or “Call next”',
      history: 'History', historyEmpty: 'No numbers called yet.',
      callNext: 'Call next', auto: 'Auto', autoStop: 'Stop', repeat: 'Repeat call (R)', voice: 'Voice (V)', sound: 'Sound effects (S)',
      fullscreen: 'Fullscreen (F)', newGame: 'New game',
      confirmTitle: 'Start a new game?', confirmText: 'All called numbers will be cleared. Generated cards are kept.',
      cancel: 'Cancel', confirmOk: 'Yes, reset', close: 'Close',
      shortcuts: 'Keyboard shortcuts', kNext: 'Call next number', kAuto: 'Start / stop auto mode', kInterval: 'Auto interval ±1 s',
      kRepeat: 'Repeat last call', kVoice: 'Voice on / off', kSound: 'Sound effects on / off', kLang: 'Switch EN / FI',
      kFs: 'Fullscreen', kViews: 'Host view / Cards view', kNew: 'New game (asks to confirm)', kHelp: 'Show this help',
      cardCount: 'Number of cards', perPage: 'Cards per page', showCalled: 'Show called numbers',
      generate: 'Generate cards', print: 'Print', clearCards: 'Clear',
      cardsTip: 'Printing tip: choose A4 and turn “Background graphics” off. Every card is unique.',
      cardsEmpty: 'No cards yet — choose how many you need and press “Generate cards”.',
      card: 'Card', cardId: 'ID', free: 'FREE', bingoBadge: 'BINGO!',
      hostAlt: 'Nerdy bingo host wearing a TIETO cap',
      allCalled: 'All 75 numbers have been called!', gameOver: 'All numbers called', noFiVoice: 'No Finnish voice found on this device – using the default voice.',
      noSpeech: 'Speech is not supported in this browser.', newGameDone: 'New game started', cardsMade: 'cards generated', cardsCleared: 'Cards cleared',
      noCards: 'Generate some cards first.'
    },
    fi: {
      tabHost: 'Juontaja', tabCards: 'Kortit', language: 'Kieli', help: 'Pikanäppäimet (?)',
      called: 'Kutsuttu', remaining: 'Jäljellä', ready: 'Valmiina pelaamaan', readyHint: 'Paina välilyöntiä tai ”Seuraava numero”',
      history: 'Historia', historyEmpty: 'Numeroita ei ole vielä kutsuttu.',
      callNext: 'Seuraava numero', auto: 'Automaatti', autoStop: 'Pysäytä', repeat: 'Toista kutsu (R)', voice: 'Puhe (V)', sound: 'Äänitehosteet (S)',
      fullscreen: 'Koko näyttö (F)', newGame: 'Uusi peli',
      confirmTitle: 'Aloitetaanko uusi peli?', confirmText: 'Kaikki kutsutut numerot tyhjennetään. Luodut kortit säilyvät.',
      cancel: 'Peruuta', confirmOk: 'Kyllä, nollaa', close: 'Sulje',
      shortcuts: 'Pikanäppäimet', kNext: 'Kutsu seuraava numero', kAuto: 'Automaatti päälle / pois', kInterval: 'Automaatin väli ±1 s',
      kRepeat: 'Toista viimeisin kutsu', kVoice: 'Puhe päälle / pois', kSound: 'Äänitehosteet päälle / pois', kLang: 'Vaihda EN / FI',
      kFs: 'Koko näyttö', kViews: 'Juontajanäkymä / Kortit', kNew: 'Uusi peli (kysyy vahvistuksen)', kHelp: 'Näytä tämä ohje',
      cardCount: 'Korttien määrä', perPage: 'Korttia sivulla', showCalled: 'Näytä kutsutut numerot',
      generate: 'Luo kortit', print: 'Tulosta', clearCards: 'Tyhjennä',
      cardsTip: 'Tulostusvinkki: valitse A4 ja poista ”Taustagrafiikka” käytöstä. Jokainen kortti on uniikki.',
      cardsEmpty: 'Ei vielä kortteja – valitse määrä ja paina ”Luo kortit”.',
      card: 'Kortti', cardId: 'Tunnus', free: 'VAPAA', bingoBadge: 'BINGO!',
      hostAlt: 'Nörtti bingojuontaja TIETO-lippalakki päässä',
      allCalled: 'Kaikki 75 numeroa on kutsuttu!', gameOver: 'Kaikki numerot kutsuttu', noFiVoice: 'Laitteelta ei löytynyt suomenkielistä ääntä – käytetään oletusääntä.',
      noSpeech: 'Selain ei tue puhesyntetisaattoria.', newGameDone: 'Uusi peli aloitettu', cardsMade: 'korttia luotu', cardsCleared: 'Kortit tyhjennetty',
      noCards: 'Luo ensin kortteja.'
    }
  };
  const t = key => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;

  /* ---------- 3. State (persisted to localStorage) ---------- */
  const state = {
    called: [],        // numbers in the order they were called
    lang: 'en',        // UI + voice language: 'en' | 'fi'
    voice: true,       // speak calls
    sound: true,       // sound effects
    interval: 6,       // auto mode seconds (3–15)
    view: 'host',      // 'host' | 'cards'
    cards: [],         // [{ id: 'K7QM2D', cols: [[..5],[..5],[..4+null],[..5],[..5]] }]
    perPage: 2,        // cards per printed page: 1 | 2 | 4
    cardCount: 4,
    highlight: true    // show called numbers on the on-screen cards
  };

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return;
      const seen = new Set();
      state.called = (Array.isArray(raw.called) ? raw.called : []).filter(n => Number.isInteger(n) && n >= 1 && n <= MAX_NUMBER && !seen.has(n) && seen.add(n));
      if (raw.lang === 'en' || raw.lang === 'fi') state.lang = raw.lang;
      if (typeof raw.voice === 'boolean') state.voice = raw.voice;
      if (typeof raw.sound === 'boolean') state.sound = raw.sound;
      if (Number.isFinite(raw.interval)) state.interval = clamp(Math.round(raw.interval), 3, 15);
      if (raw.view === 'host' || raw.view === 'cards') state.view = raw.view;
      if ([1, 2, 4].includes(raw.perPage)) state.perPage = raw.perPage;
      if (Number.isFinite(raw.cardCount)) state.cardCount = clamp(Math.round(raw.cardCount), 1, 20);
      if (typeof raw.highlight === 'boolean') state.highlight = raw.highlight;
      if (Array.isArray(raw.cards)) state.cards = raw.cards.filter(validCard).slice(0, 20);
    } catch (e) { /* corrupted or blocked storage – start fresh */ }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode / quota */ }
  }
  function validCard(c) {
    return c && typeof c.id === 'string' && Array.isArray(c.cols) && c.cols.length === 5 &&
      c.cols.every((col, i) => Array.isArray(col) && col.length === 5 &&
        col.every((n, r) => (i === 2 && r === 2) ? n === null : (Number.isInteger(n) && n >= i * 15 + 1 && n <= i * 15 + 15)));
  }

  /* ---------- 4. Number words ---------- */
  const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
    'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy'];
  function enNumber(n) {
    if (n < 20) return EN_ONES[n];
    const o = n % 10;
    return EN_TENS[Math.floor(n / 10)] + (o ? '-' + EN_ONES[o] : '');
  }

  const FI_ONES = ['', 'yksi', 'kaksi', 'kolme', 'neljä', 'viisi', 'kuusi', 'seitsemän', 'kahdeksan', 'yhdeksän'];
  /** Finnish number words for 1–99, written as one word: 15 viisitoista, 52 viisikymmentäkaksi. */
  function fiNumber(n) {
    if (n === 10) return 'kymmenen';
    if (n < 10) return FI_ONES[n];
    if (n < 20) return FI_ONES[n - 10] + 'toista';
    return FI_ONES[Math.floor(n / 10)] + 'kymmentä' + FI_ONES[n % 10];
  }
  // How the letters are pronounced by a fi-FI voice
  const FI_LETTERS = { B: 'bee', I: 'ii', N: 'än', G: 'gee', O: 'oo' };

  const spokenText = n => state.lang === 'fi'
    ? `${FI_LETTERS[letterOf(n)]}, ${fiNumber(n)}`
    : `${letterOf(n)}, ${enNumber(n)}`;
  /** Caption shown on screen: real letter + number word, e.g. "G, viisikymmentäkaksi". */
  const captionText = n => `${letterOf(n)}, ${state.lang === 'fi' ? fiNumber(n) : enNumber(n)}`;

  /* ---------- 5. Speech + talking host ---------- */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voices = [];
  let warnedNoFi = false;
  if (synth) {
    const loadVoices = () => { voices = synth.getVoices(); };
    loadVoices();
    synth.addEventListener && synth.addEventListener('voiceschanged', loadVoices);
  }

  function pickVoice(tag) {
    const want = tag.toLowerCase();
    const norm = v => v.lang.toLowerCase().replace('_', '-');
    const pool = voices.filter(v => norm(v) === want).concat(voices.filter(v => norm(v).startsWith(want.slice(0, 2))));
    return pool.find(v => v.localService) || pool[0] || null;   // exact matches first, then same language
  }

  // --- The nerdy host: two stacked images, toggled to fake lip-sync ---
  const hostFrame = $('#host-frame');
  // Both portraits are embedded data URIs (assets/host-images.js); assigning them up front means they are decoded before the first call.
  const HOST_IMG = window.HOST_IMG || {};
  $('#host-img-closed').src = HOST_IMG.closed || '';
  $('#host-img-open').src = HOST_IMG.open || '';
  let mouthOpen = false, mouthTimer = null, talkToken = 0, watchdog = null;

  function setMouth(open) {
    mouthOpen = open;
    hostFrame.classList.toggle('open', open);
  }
  function flipLoop() {
    clearTimeout(mouthTimer);
    mouthTimer = setTimeout(() => { setMouth(!mouthOpen); flipLoop(); }, 120 + Math.random() * 60);   // 120–180 ms
  }
  function startTalking(token) {
    if (token !== talkToken) return;
    hostFrame.classList.add('talking');
    setMouth(true);
    flipLoop();
    clearTimeout(watchdog);
    watchdog = setTimeout(() => stopTalking(token), 9000);  // safety net if onend never fires
  }
  function stopTalking(token) {
    if (token !== undefined && token !== talkToken) return;
    clearTimeout(mouthTimer); clearTimeout(watchdog);
    hostFrame.classList.remove('talking');
    setMouth(false);
  }
  /** Mouth flaps for ~1.2 s – used when there is no speech (voice off / unsupported / no voices). */
  function fakeTalk(token) {
    startTalking(token);
    clearTimeout(watchdog);
    watchdog = setTimeout(() => stopTalking(token), 1200);
  }

  /** Speak a call (if voice is on) while animating the host. Must be triggered from a user gesture the first time. */
  function announce(n) {
    const token = ++talkToken;
    if (synth) synth.cancel();
    if (!state.voice || !synth) { fakeTalk(token); return; }

    const tag = state.lang === 'fi' ? 'fi-FI' : 'en-US';
    const u = new SpeechSynthesisUtterance(spokenText(n));
    u.lang = tag;
    u.rate = state.lang === 'fi' ? 0.9 : 0.92;
    u.pitch = 1.05;
    const v = pickVoice(tag);
    if (v) u.voice = v;
    else if (state.lang === 'fi' && voices.length && !warnedNoFi) { warnedNoFi = true; toast(t('noFiVoice')); }

    let started = false;
    u.onstart = () => { started = true; startTalking(token); };
    u.onboundary = () => {                       // flip on word boundaries where supported
      if (token !== talkToken) return;
      setMouth(!mouthOpen); flipLoop();
    };
    u.onend = u.onerror = () => stopTalking(token);
    setTimeout(() => synth.speak(u), 60);        // tiny delay lets cancel() settle (Chrome quirk)
    setTimeout(() => { if (!started && token === talkToken) fakeTalk(token); }, 1000);  // engine silent? still animate
  }

  /* ---------- 6. Sound effects (WebAudio, created lazily after a user gesture) ---------- */
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  /** Short bell-like "pop" whose pitch depends on the BINGO letter. */
  function chime(letter) {
    if (!state.sound) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const base = [523.25, 587.33, 659.25, 783.99, 880][LETTERS.indexOf(letter)];
    const now = ctx.currentTime;
    [[base, 0, 'triangle'], [base * 1.5, 0.07, 'sine'], [base * 2, 0.14, 'sine']].forEach(([f, d, type]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + d);
      g.gain.exponentialRampToValueAtTime(0.16, now + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.45);
      o.connect(g).connect(ctx.destination);
      o.start(now + d); o.stop(now + d + 0.5);
    });
  }

  /* ---------- 7. Rendering ---------- */
  const els = {
    stage: $('#stage'), ball: $('#ball'), ballLetter: $('#ball-letter'), ballNum: $('#ball-num'),
    caption: $('#call-caption'), hint: $('#call-hint'), prev: $('#prev'), ripple: $('#ripple'), burst: $('#burst'),
    board: $('#board'), history: $('#history'), historyEmpty: $('#history-empty'), historyCount: $('#history-count'),
    statCalled: $('#stat-called'), statLeft: $('#stat-left'),
    btnNext: $('#btn-next'), btnAuto: $('#btn-auto'), autoLabel: $('#auto-label'), interval: $('#interval'), intervalOut: $('#interval-out'),
    autobar: $('#autobar'), btnVoice: $('#btn-voice'), btnSound: $('#btn-sound'), toast: $('#toast'), bgfx: $('.bg-fx'),
    cardsOut: $('#cards-out'), cardsEmpty: $('#cards-empty'), cardCount: $('#card-count'), perPage: $('#per-page'), chkHighlight: $('#chk-highlight')
  };

  function buildBoard() {
    els.board.innerHTML = '';
    LETTERS.forEach((L, row) => {
      const r = document.createElement('div');
      r.className = `board-row l-${L}`;
      r.innerHTML = `<div class="board-letter">${L}</div>`;
      for (let i = 1; i <= 15; i++) {
        const n = row * 15 + i;
        const c = document.createElement('div');
        c.className = 'cell'; c.dataset.n = n; c.textContent = n;
        r.appendChild(c);
      }
      els.board.appendChild(r);
    });
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('.seg-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
    $('#host-img-closed').alt = t('hostAlt');
    els.autoLabel.textContent = autoOn ? t('autoStop') : t('auto');
    document.title = state.lang === 'fi' ? 'Bingo-juontaja – neon-bingokone ja korttien tulostus' : 'Bingo Host – neon bingo caller & card printer';
  }

  function setGlow(letter) {
    document.documentElement.style.setProperty('--glow', letter ? COLORS[letter] : '#ff3fa4');
  }

  /** Update the big ball, caption and the strip of previous balls. `animate` = true when a new number was just called. */
  function renderCurrent(animate) {
    const n = state.called[state.called.length - 1];
    const ball = els.ball;
    if (!n) {
      ball.className = 'ball idle'; els.ballLetter.textContent = '?'; els.ballNum.textContent = '';
      els.caption.dataset.i18n = 'ready'; els.hint.dataset.i18n = 'readyHint';
      els.caption.textContent = t('ready'); els.hint.textContent = t('readyHint');
      els.stage.dataset.letter = ''; setGlow(null);
      els.prev.innerHTML = '';
      return;
    }
    const L = letterOf(n);
    delete els.caption.dataset.i18n; delete els.hint.dataset.i18n;
    els.ballLetter.textContent = L; els.ballNum.textContent = n;
    els.caption.textContent = captionText(n);
    els.hint.textContent = state.called.length >= MAX_NUMBER ? t('allCalled') : '';
    els.stage.dataset.letter = L; setGlow(L);
    ball.className = `ball l-${L}`;
    if (animate) {
      void ball.offsetWidth;                  // restart CSS animation
      ball.classList.add('glow');
      els.ripple.classList.remove('go'); void els.ripple.offsetWidth; els.ripple.classList.add('go');
      spawnBurst();
      els.bgfx.classList.remove('flash'); void els.bgfx.offsetWidth; els.bgfx.classList.add('flash');
    } else {
      ball.classList.add('settled');
    }
    // up to 5 previous calls, newest first
    els.prev.innerHTML = state.called.slice(-6, -1).reverse().map((m, i) =>
      `<div class="mini l-${letterOf(m)}" style="--i:${i}" data-letter="${letterOf(m)}" data-num="${m}"></div>`).join('');
  }

  function spawnBurst() {
    els.burst.innerHTML = '';
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.3, d = 110 + Math.random() * 110;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.width = s.style.height = 6 + Math.random() * 8 + 'px';
      els.burst.appendChild(s);
    }
    setTimeout(() => { els.burst.innerHTML = ''; }, 1500);
  }

  function renderBoard() {
    const last = state.called[state.called.length - 1];
    const set = new Set(state.called);
    $$('.cell', els.board).forEach(c => {
      const n = +c.dataset.n;
      c.classList.toggle('on', set.has(n));
      c.classList.toggle('last', n === last);
    });
  }

  function renderHistory() {
    const list = state.called;
    els.history.innerHTML = list.map((n, i) => ({ n, i })).reverse().map(({ n, i }) =>
      `<li class="l-${letterOf(n)}"><span class="idx">#${i + 1}</span><span class="lbl">${letterOf(n)}-${n}</span></li>`).join('');
    els.historyEmpty.hidden = list.length > 0;
    els.historyCount.textContent = list.length ? `${list.length} / ${MAX_NUMBER}` : '';
  }

  function renderStats() {
    els.statCalled.textContent = state.called.length;
    els.statLeft.textContent = MAX_NUMBER - state.called.length;
    els.btnNext.disabled = state.called.length >= MAX_NUMBER;
  }

  function renderControls() {
    els.interval.value = state.interval;
    els.intervalOut.textContent = `${state.interval} s`;
    els.btnVoice.setAttribute('aria-pressed', String(state.voice));
    els.btnSound.setAttribute('aria-pressed', String(state.sound));
    els.btnAuto.setAttribute('aria-pressed', String(autoOn));
    els.autoLabel.textContent = autoOn ? t('autoStop') : t('auto');
  }

  function renderView() {
    document.body.dataset.view = state.view;
    $$('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === state.view)));
    $('#view-host').hidden = state.view !== 'host';
    $('#view-cards').hidden = false;       // visibility handled by CSS (print needs the cards even when hidden on screen)
  }

  function renderAll() {
    renderView(); applyI18n(); renderCurrent(false); renderBoard(); renderHistory(); renderStats(); renderControls(); renderCards();
  }

  let toastTimer;
  function toast(msg) {
    els.toast.textContent = msg; els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2800);
  }

  /* ---------- 8. Game actions ---------- */
  function callNext(fromAuto) {
    if (state.called.length >= MAX_NUMBER) { stopAuto(); toast(t('allCalled')); return null; }
    const used = new Set(state.called);
    const remaining = [];
    for (let n = 1; n <= MAX_NUMBER; n++) if (!used.has(n)) remaining.push(n);
    const n = remaining[randomInt(remaining.length)];       // uniform pick = draw from a shuffled deck without replacement
    state.called.push(n);
    save();
    renderCurrent(true); renderBoard(); renderHistory(); renderStats(); renderCards();
    chime(letterOf(n));
    announce(n);
    autoStart = performance.now();                           // restart the auto countdown after every call
    if (state.called.length >= MAX_NUMBER) stopAuto();
    return n;
  }

  function repeatCall() {
    const n = state.called[state.called.length - 1];
    if (!n) return;
    ensureAudio();
    announce(n);
  }

  function newGame() {
    stopAuto();
    talkToken++; if (synth) synth.cancel(); stopTalking();
    state.called = [];
    save();
    renderCurrent(false); renderBoard(); renderHistory(); renderStats(); renderCards();
    toast(t('newGameDone'));
  }

  /** Ask for confirmation with the <dialog>; the confirm button calls newGame(). */
  function confirmReset() {
    const dlg = $('#dlg-confirm');
    if (state.called.length === 0) { newGame(); return; }
    dlg.showModal();                       // the "Yes, reset" button is wired below
  }

  /* ---------- 9. Auto mode ---------- */
  let autoOn = false, autoStart = 0, autoTimer = null;
  function startAuto() {
    if (state.called.length >= MAX_NUMBER) { toast(t('allCalled')); return; }
    ensureAudio();
    autoOn = true; autoStart = performance.now();
    clearInterval(autoTimer);
    autoTimer = setInterval(autoTick, 100);
    renderControls();
  }
  function stopAuto() {
    autoOn = false; clearInterval(autoTimer);
    els.autobar.style.setProperty('--p', 0);
    renderControls();
  }
  function autoTick() {
    const elapsed = performance.now() - autoStart;
    const total = state.interval * 1000;
    els.autobar.style.setProperty('--p', Math.min(1, elapsed / total).toFixed(3));
    if (elapsed >= total) callNext(true);
  }
  const toggleAuto = () => (autoOn ? stopAuto() : startAuto());

  function setInterval_(v) {
    state.interval = clamp(Math.round(v), 3, 15);
    save(); renderControls();
  }

  /* ---------- 10. Cards ---------- */
  const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // no 0/O/1/I confusion
  function newCardId() {
    let s = '';
    for (let i = 0; i < 6; i++) s += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
    return s;
  }
  function makeCard() {
    const cols = LETTERS.map((_, i) => {
      const pool = Array.from({ length: 15 }, (_, k) => i * 15 + k + 1);
      return shuffle(pool).slice(0, i === 2 ? 4 : 5);
    });
    cols[2].splice(2, 0, null);                              // FREE space in the centre
    return { id: newCardId(), cols };
  }
  const cardSignature = c => c.cols.flat().join(',');
  function generateCards(count) {
    const cards = [], seen = new Set();
    while (cards.length < count) {                           // collisions are astronomically unlikely, but guarantee uniqueness
      const c = makeCard(), sig = cardSignature(c);
      if (!seen.has(sig)) { seen.add(sig); cards.push(c); }
    }
    state.cards = cards;
    save(); renderCards();
  }

  /** Does the card have a complete row, column or diagonal given the called numbers? */
  function cardHasBingo(card, called) {
    const m = (r, c) => card.cols[c][r] === null || called.has(card.cols[c][r]);
    for (let i = 0; i < 5; i++) {
      if ([0, 1, 2, 3, 4].every(k => m(i, k))) return true;
      if ([0, 1, 2, 3, 4].every(k => m(k, i))) return true;
    }
    return [0, 1, 2, 3, 4].every(k => m(k, k)) || [0, 1, 2, 3, 4].every(k => m(k, 4 - k));
  }

  function cardHtml(card, idx, called) {
    const head = LETTERS.map(L => `<div class="h l-${L}">${L}</div>`).join('');
    let cells = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const n = card.cols[c][r];
        cells += n === null
          ? `<div class="c free">${t('free')}</div>`
          : `<div class="c l-${LETTERS[c]}${called.has(n) ? ' hit' : ''}">${n}</div>`;
      }
    }
    const bingo = cardHasBingo(card, called);
    return `<article class="card${state.highlight ? ' hl' : ''}${bingo ? ' bingo' : ''}">
      <div class="badge">${t('bingoBadge')}</div>
      <div class="card-head"><span>${t('card')} <b>${String(idx + 1).padStart(2, '0')}</b></span><span>${t('cardId')} ${card.id}</span></div>
      <div class="card-grid">${head}${cells}</div></article>`;
  }

  function renderCards() {
    els.cardCount.value = state.cardCount;
    els.perPage.value = String(state.perPage);
    els.chkHighlight.checked = state.highlight;
    els.cardsOut.dataset.perpage = state.perPage;
    els.cardsEmpty.hidden = state.cards.length > 0;
    const called = new Set(state.called);
    const html = state.cards.map((c, i) => cardHtml(c, i, called));
    // group cards into printable "sheets" (one sheet = one page)
    let out = '';
    for (let i = 0; i < html.length; i += state.perPage) out += `<section class="sheet">${html.slice(i, i + state.perPage).join('')}</section>`;
    els.cardsOut.innerHTML = out;
  }

  /* ---------- 11. UI wiring ---------- */
  function setLang(lang) {
    state.lang = lang; save(); warnedNoFi = false;
    applyI18n(); renderCurrent(false); renderCards();
  }
  function setView(v) { state.view = v; save(); renderView(); window.scrollTo(0, 0); }
  function toggleVoice() {
    state.voice = !state.voice; save(); renderControls();
    if (!state.voice && synth) { talkToken++; synth.cancel(); stopTalking(); }
    if (state.voice && !synth) toast(t('noSpeech'));
  }
  function toggleSound() { state.sound = !state.sound; save(); renderControls(); if (state.sound) chime('B'); }
  function toggleFullscreen() {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {});
  }
  function setCardCount(v) {
    state.cardCount = clamp(parseInt(v, 10) || 1, 1, 20);
    els.cardCount.value = state.cardCount; save();
  }

  // Header + tabs
  $$('.tab').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  $$('.seg-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('#btn-help').addEventListener('click', () => $('#dlg-help').showModal());
  // Control bar
  els.btnNext.addEventListener('click', () => { ensureAudio(); callNext(); });
  els.btnAuto.addEventListener('click', toggleAuto);
  els.interval.addEventListener('input', () => setInterval_(+els.interval.value));
  $('#btn-repeat').addEventListener('click', repeatCall);
  els.btnVoice.addEventListener('click', toggleVoice);
  els.btnSound.addEventListener('click', toggleSound);
  $('#btn-fs').addEventListener('click', toggleFullscreen);
  $('#btn-new').addEventListener('click', confirmReset);
  $('#confirm-ok').addEventListener('click', newGame);
  // Cards
  $('#count-minus').addEventListener('click', () => setCardCount(state.cardCount - 1));
  $('#count-plus').addEventListener('click', () => setCardCount(state.cardCount + 1));
  els.cardCount.addEventListener('change', () => setCardCount(els.cardCount.value));
  els.perPage.addEventListener('change', () => { state.perPage = +els.perPage.value; save(); renderCards(); });
  els.chkHighlight.addEventListener('change', () => { state.highlight = els.chkHighlight.checked; save(); renderCards(); });
  $('#btn-generate').addEventListener('click', () => { setCardCount(els.cardCount.value); generateCards(state.cardCount); toast(`${state.cardCount} ${t('cardsMade')}`); });
  $('#btn-print').addEventListener('click', () => { if (!state.cards.length) { toast(t('noCards')); return; } window.print(); });
  $('#btn-clear-cards').addEventListener('click', () => { state.cards = []; save(); renderCards(); toast(t('cardsCleared')); });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'select' || (tag === 'input' && e.target.type !== 'range' && e.target.type !== 'checkbox')) return;
    const k = e.key;
    const hostOnly = fn => { if (state.view === 'host') fn(); };
    if (k === ' ') { e.preventDefault(); if (!e.repeat) hostOnly(() => { ensureAudio(); callNext(); }); }
    else if (k === 'Enter' && tag !== 'button' && tag !== 'a') { hostOnly(() => { ensureAudio(); callNext(); }); }
    else if (k === '?') $('#dlg-help').showModal();
    else switch (k.toLowerCase()) {
      case 'a': hostOnly(toggleAuto); break;
      case '+': case '=': setInterval_(state.interval + 1); break;
      case '-': case '_': setInterval_(state.interval - 1); break;
      case 'r': hostOnly(repeatCall); break;
      case 'v': toggleVoice(); break;
      case 's': toggleSound(); break;
      case 'l': setLang(state.lang === 'en' ? 'fi' : 'en'); break;
      case 'f': toggleFullscreen(); break;
      case 'h': setView('host'); break;
      case 'c': setView('cards'); break;
      case 'n': hostOnly(confirmReset); break;
      default: return;
    }
  });
  // Stop Space from also "clicking" a focused button on key release
  document.addEventListener('keyup', e => { if (e.key === ' ' && !/^(input|select|textarea)$/i.test(e.target.tagName)) e.preventDefault(); });

  /* ---------- Boot ---------- */
  loadState();
  buildBoard();
  renderAll();
  // expose a tiny read-only hook for automated tests
  window.__bingo = { state, fiNumber, enNumber, spokenText };
})();

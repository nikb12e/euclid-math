/* Euclid 1.2: user interface (home, explanation, step-by-step practice, test, settings, AI tutor). */
(() => {
  'use strict';
  const { L, setLang, getLang, esc, fmt, rich, checkFactor, parse, isPrime, factStr, validIn, gcd, ri, plain, dec } = MX;
  const VER = '1.3';
  const VERS = [
    { v: '1.2', d: '13. 12. 2026', sl: ['Prva odprtokodna različica: devet poglavij, vadba v zanki s stopnjami 1 do 5, vadbeni test', 'Oblikovni jezik po Byrnovih Elementih, sistemska tipkovnica z vrstico simbolov', 'Angleščina in slovenščina', 'Tutor z lastnim ključem API (OpenRouter, Anthropic ali OpenAI)', 'Reševanje po korakih', 'Zvezek za postopek, ki preverja vsako vrstico', 'Pripravljenost za test'], en: ['First open source release: nine chapters, practice loop with levels 1 to 5, practice test', "Design language after Byrne's Euclid, the phone's own keyboard with a symbol bar", 'English and Slovenian', 'AI tutor with your own API key (OpenRouter, Anthropic or OpenAI)', 'Step-by-step solving', 'Notebook for working that checks every line', 'Test readiness checklist'] },
  ];
  const OSS = !!window.EVKLID_OSS;
  const TEST_DAY = window.EVKLID_TEST_DAY || (OSS ? '' : '2026-12-14');
  const AIN = OSS ? L('AI tutor', 'AI tutor') : 'E12 Intelligence';
  const app = document.getElementById('app');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const ab = { ab: true };
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const toPlain = s => String(s || '').split('$').map((p, i) => (i % 2 ? plain(p) : p.replace(/\*\*/g, ''))).join('');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = () => matchMedia('(pointer: coarse)').matches;
  const CH = () => EV.CH, BY = id => EV.BY[id];

  /* ---------- language ---------- */
  function detectLang() {
    try { const s = localStorage.getItem('evklid-lang'); if (s === 'sl' || s === 'en') return s; } catch (e) { /* */ }
    if (OSS && !window.EVKLID_AUTOLANG) return 'en';
    const ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    return ls.some(l => /^sl(-|$)/i.test(l)) ? 'sl' : 'en';
  }
  function applyLang(l) { setLang(l); EV.rebuild(); document.documentElement.lang = l; document.title = L('Evklid Matematika', 'Euclid Math'); }
  applyLang(detectLang());

  /* ---------- icons and glyphs ---------- */
  const I = { pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    e12: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  };
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="3" fill="#141414"/><path d="M6 6h20v11h-9v9H6z" fill="#1d52c9"/><rect x="17" y="17" width="9" height="9" fill="#d8342a"/><circle cx="26" cy="6" r="2.6" fill="#f2b22a"/></svg>';

  /* ---------- state ---------- */
  let U = null, SYNC = 'local';
  const KEY = () => 'evklid.v1:' + (U ? U.id : 'local');
  const blank = () => ({ v: 1, t: 0, ch: {}, tot: 0, ok: 0, days: {}, wrong: [], tests: [], pref: { sound: true }, last: null });
  let S = blank();
  const C = id => S.ch[id] || (S.ch[id] = { l: 1, n: 0, ok: 0, st: 0, wr: 0, mx: 1, h: [], th: 0 });
  function load() { try { const d = JSON.parse(localStorage.getItem(KEY()) || 'null'); S = d && d.v === 1 ? Object.assign(blank(), d) : blank(); } catch (e) { S = blank(); } S.pref = Object.assign({ sound: true }, S.pref || {}); }
  let syncT = null;
  function save(push) {
    S.t = Date.now();
    try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch (e) { /* storage blocked */ }
    if (push !== false && U) { clearTimeout(syncT); syncT = setTimeout(pushRemote, 2500); }
  }
  async function pushRemote() { if (!U) return; clearTimeout(syncT); syncT = null; try { SYNC = 'sync'; await XID.saveProgress(S); SYNC = 'ok'; } catch (e) { SYNC = 'err'; } const el = $('#syncst'); if (el) el.textContent = syncLabel(); }
  const syncLabel = () => ({ local: L('Napredek je shranjen v tem brskalniku.', 'Progress is saved in this browser.'), sync: L('Shranjujem v račun …', 'Saving to your account …'), ok: L('Shranjeno v račun XTRSlab ID.', 'Saved to your XTRSlab ID account.'), err: L('Shranjevanje ni uspelo, poskusim znova.', 'Saving failed, will retry.') }[SYNC]);
  function merge(a, b) {
    if (!b || !b.v) return a; if (!a || !a.t) return Object.assign(blank(), b);
    const n = a.t >= b.t ? a : b, o = n === a ? b : a;
    const r = Object.assign(blank(), JSON.parse(JSON.stringify(n)));
    for (const id in (o.ch || {})) { const x = r.ch[id], y = o.ch[id]; if (!x || y.n > x.n) r.ch[id] = y; }
    r.tot = Math.max(a.tot || 0, b.tot || 0); r.ok = Math.max(a.ok || 0, b.ok || 0);
    for (const d in (o.days || {})) r.days[d] = Math.max(o.days[d], r.days[d] || 0);
    const uniq = (arr, k, max) => { const s = new Set(); return arr.filter(x => { const q = k(x); if (s.has(q)) return false; s.add(q); return true; }).sort((x, y) => y.at - x.at).slice(0, max); };
    r.wrong = uniq([...(a.wrong || []), ...(b.wrong || [])], w => w.at + '|' + w.q, 40);
    r.tests = uniq([...(a.tests || []), ...(b.tests || [])], w => String(w.at), 20);
    r.t = Math.max(a.t || 0, b.t || 0);
    return r;
  }
  function stamp(ok) { S.tot++; if (ok) S.ok++; const d = today(); S.days[d] = (S.days[d] || 0) + 1; }

  /* ---------- sound ---------- */
  let AC = null;
  function tone(fr, type, dur, vol, gap) {
    if (!S.pref.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = AC.currentTime + 0.01;
      fr.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; const s = t0 + i * (gap || 0.075); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol || 0.05, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + (dur || 0.22)); o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + (dur || 0.22) + 0.03); });
    } catch (e) { /* no audio */ }
  }
  const SND = { ok: () => tone([659.3, 987.8], 'sine', 0.32, 0.045), bad: () => tone([196, 146.8], 'triangle', 0.24, 0.04), up: () => tone([523.3, 659.3, 784, 1046.5], 'sine', 0.42, 0.04, 0.09), tick: () => tone([784], 'sine', 0.12, 0.03) };

  function toast(html) { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = html; document.body.appendChild(d); setTimeout(() => { d.style.transition = 'opacity .3s'; d.style.opacity = '0'; setTimeout(() => d.remove(), 320); }, 2300); }
  function burst(x, y) {
    if (reduced() || !document.body.animate) return;
    const cols = ['var(--Y)', 'var(--R)', 'var(--B)'];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('div'); s.className = 'burst';
      const k = i % 3, c = cols[(i * 7) % 3];
      s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = c;
      if (k === 1) s.style.borderRadius = '50%';
      if (k === 2) { s.style.background = 'none'; s.style.width = s.style.height = '0'; s.style.borderLeft = '7px solid transparent'; s.style.borderRight = '7px solid transparent'; s.style.borderBottom = '12px solid ' + c; }
      document.body.appendChild(s);
      const a = i / 18 * Math.PI * 2 + Math.random() * 0.3, d = 70 + Math.random() * 70;
      s.animate([{ transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) rotate(' + (180 + Math.random() * 360) + 'deg) scale(.6)', opacity: 0 }], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }

  /* ---------- routing and transitions ---------- */
  let TIMER = null, PX = null, PY = null;
  addEventListener('pointerdown', e => { PX = e.clientX; PY = e.clientY; }, { capture: true, passive: true });
  function route() {
    clearInterval(TIMER); hideAcc();
    const h = location.hash.replace('#', '');
    if (h === 'test') return renderTest();
    const m = /^([pv])-([a-z]{2})$/.exec(h);
    if (m && BY(m[2])) return renderChapter(m[2], m[1] === 'v' ? 'vadba' : 'pravilo');
    renderHome();
  }
  function routeT() {
    if (!document.startViewTransition || reduced()) return route();
    document.documentElement.style.setProperty('--vx', (PX == null ? innerWidth / 2 : PX) + 'px');
    document.documentElement.style.setProperty('--vy', (PY == null ? innerHeight / 3 : PY) + 'px');
    try { document.startViewTransition(() => route()); } catch (e) { route(); }
  }
  const go = h => { if (location.hash === '#' + h) routeT(); else location.hash = h; };
  addEventListener('hashchange', routeT);
  addEventListener('scroll', () => { const t = $('.top'); if (t) t.classList.toggle('sc', scrollY > 4); }, { passive: true });
  function frame(top, body) { app.innerHTML = '<header class="top">' + top + '</header><main><div class="view">' + body + '</div></main>'; scrollTo(0, 0); bindTop(); }
  function who() {
    if (U) { const l = (U.name || U.email || '?').trim()[0].toUpperCase(); return '<button class="av" id="who" aria-label="' + L('Profil in nastavitve', 'Profile and settings') + '">' + (U.avatar ? '<img src="' + esc(U.avatar) + '" alt="">' : esc(l)) + '</button>'; }
    return '<button class="ib" id="who" aria-label="' + L('Nastavitve', 'Settings') + '">' + I.gear + '</button>';
  }
  function bindTop() {
    const w = $('#who'); if (w) w.onclick = () => settings();
    const e = $('#e12btn'); if (e) e.onclick = () => askSheet();
    const b = $('#back'); if (b) b.onclick = () => go(b.dataset.to || 'pot');
  }
  const AION = () => (OSS ? !!window.EVKLID_AI : typeof XID !== 'undefined' && XID.enabled && !!U);
  const e12Btn = () => (AION() ? '<button class="askb" id="e12btn">' + I.e12 + '<span>' + L('Vprašaj', 'Ask') + '</span></button>' : '');

  /* ================= HOME ================= */
  const lvTxt = l => L('Stopnja ' + l + ' od 5', 'Level ' + l + ' of 5');
  function chRow(c) {
    const s = C(c.id);
    const right = s.n ? '<span class="pg"><span class="lt">' + lvTxt(s.l) + '</span><span class="pbar"><i style="width:' + (s.mx / 5 * 100) + '%"></i></span></span>' : (s.th ? '<span class="pg"><span class="lt">' + L('Razlaga prebrana', 'Theory read') + '</span></span>' : '<span class="pg"><span class="lt nw">' + L('Še ne', 'Not yet') + '</span></span>');
    return '<button class="chr" data-ch="' + c.id + '"><span class="num">' + (c.i + 1) + '</span><span class="t"><b>' + esc(c.name) + '</b><span>' + rich(c.f) + '</span></span>' + right + '</button>';
  }
  function testBadge() {
    if (!TEST_DAY) return '';
    const d = today(); if (d === TEST_DAY) return '<span class="chip y">' + L('Test je danes', 'Test is today') + '</span>';
    const k = Math.round((new Date(TEST_DAY + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5);
    return k === 1 ? '<span class="chip y">' + L('Test je jutri', 'Test is tomorrow') + '</span>' : k > 1 && k < 8 ? '<span class="chip y">' + L('Test čez ' + k + ' dni', 'Test in ' + k + ' days') + '</span>' : '';
  }
  const target = c => { const s = C(c.id); return (s.n || s.th ? 'v-' : 'p-') + c.id; };
  function renderHome() {
    const last = S.last && BY(S.last) ? BY(S.last) : CH()[0], ls = C(last.id);
    const days = S.days[today()] || 0, acc = S.tot ? Math.round(S.ok / S.tot * 100) + ' %' : '–';
    const lastT = S.tests[0];
    const contLabel = (S.tot ? L('Nadaljuj', 'Continue') : L('Začni', 'Start')) + ': ' + (last.i + 1) + '. ' + esc(last.name);
    frame('<div class="brand">' + LOGO + '<span>' + L('Evklid', 'Euclid') + '</span></div>' + e12Btn() + who(),
      '<section class="intro">' + testBadge() + '<h2>' + L('Vadba za test iz matematike', 'Maths test practice') + '</h2><p>' + L('Devet poglavij, od razlike kvadratov do številskih sestavov. Pri vsakem najprej kratka razlaga, nato naloge, ki postajajo vse težje.', 'Nine chapters, from the difference of squares to number bases. Each starts with a short explanation, then tasks that get harder.') + '</p>' +
      '<button class="btn w big" id="cont"><span>' + contLabel + (ls.n ? '<small>' + lvTxt(ls.l) + '</small>' : '') + '</span>' + I.next + '</button></section>' +
      readyHTML() +
      '<h3 class="grp">' + L('Razstavljanje', 'Factoring') + '</h3><div class="toc">' + CH().filter(c => c.g === 1).map(chRow).join('') + '</div>' +
      '<h3 class="grp">' + L('Števila', 'Numbers') + '</h3><div class="toc">' + CH().filter(c => c.g === 2).map(chRow).join('') + '</div>' +
      '<button class="testcard" id="testc"><span><b>' + L('Preizkusni test', 'Practice test') + '</b><span class="s">' + (OSS ? L('6 nalog kot na šolskem preverjanju, s točkami', '6 tasks like a school quiz, scored') : L('6 nalog kot na preverjanju 7. 12., nove številke, s točkami', '6 tasks like the 7 Dec quiz, new numbers, scored')) + (lastT ? ' · ' + L('zadnjič ', 'last time ') + lastT.pts + ' / ' + lastT.max : '') + '</span></span><span class="go">' + I.next + '</span></button>' +
      '<div class="stats"><div class="stat"><b>' + days + '</b><span>' + L('nalog danes', 'tasks today') + '</span></div><div class="stat"><b>' + S.tot + '</b><span>' + L('nalog skupaj', 'tasks in total') + '</span></div><div class="stat"><b>' + acc + '</b><span>' + L('pravilnih', 'correct') + '</span></div></div>' +
      '<p class="foot2">' + L('Evklid', 'Euclid') + ' ' + VER + ' · <button id="vers">' + L('različice', 'versions') + '</button></p>');
    $$('.chr').forEach(b => { b.onclick = () => go(target(BY(b.dataset.ch))); });
    $('#cont').onclick = () => go(target(last));
    $('#testc').onclick = () => go('test');
    $('#ready').onclick = readySheet;
    $('#vers').onclick = () => versions();
  }

  /* ================= CHAPTER ================= */
  let PR = null;
  function renderChapter(id, tab) {
    const c = BY(id);
    frame('<button class="ib" id="back" data-to="pot" aria-label="' + L('Nazaj', 'Back') + '">' + I.back + '</button><h1>' + (c.i + 1) + '. ' + esc(c.name) + '</h1>' + e12Btn(),
      '<div class="col"><div class="seg"><button data-t="pravilo" class="' + (tab === 'pravilo' ? 'on' : '') + '">' + L('Razlaga', 'Explanation') + '</button><button data-t="vadba" class="' + (tab === 'vadba' ? 'on' : '') + '">' + L('Vaje', 'Practice') + '</button></div><div id="tab"></div></div>');
    $$('.seg button').forEach(b => { b.onclick = () => go((b.dataset.t === 'vadba' ? 'v-' : 'p-') + id); });
    if (tab === 'pravilo') theory(c); else practice(c);
  }
  function theory(c) {
    const s = C(c.id); s.th = 1; save(false);
    const T = $('#tab');
    T.innerHTML = '<div class="rule card">' + c.rule.map(r => '<div class="f' + (/^\$[^$]*\$$/.test(r) ? '' : ' tx') + '">' + rich(r, ab) + '</div>').join('') + '</div>' +
      '<div class="blk"><h3>' + L('Kdaj ga uporabiš', 'When to use it') + '</h3><ul>' + c.when.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul>' +
      '<h3>' + L('Postopek', 'Method') + '</h3><ol>' + c.how.map(x => '<li><span>' + rich(x) + '</span></li>').join('') + '</ol>' +
      '<h3>' + L('Primeri', 'Examples') + '</h3><div class="exs">' + c.ex.map((e, i) => '<div class="ex card" data-i="' + i + '"><div class="q m">' + fmt(e.q) + '</div><div class="st" hidden>' + e.s.map(x => '<div>' + rich(x) + '</div>').join('') + '</div><button class="lnk">' + L('Pokaži rešitev', 'Show solution') + '</button></div>').join('') + '</div>' +
      '<h3>' + L('Pogoste napake', 'Common mistakes') + '</h3><ul class="trap">' + c.traps.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul>' +
      '<h3>' + L('Zakaj deluje', 'Why it works') + '</h3><div class="viz card"><div id="viz"></div></div></div>' +
      '<button class="btn w big" id="govadba" style="margin-top:24px"><span>' + L('Vadi to pravilo', 'Practise this rule') + '</span>' + I.next + '</button><div style="height:40px"></div>';
    $$('.ex', T).forEach(el => { const b = $('.lnk', el), st = $('.st', el); b.onclick = () => { st.hidden = !st.hidden; b.textContent = st.hidden ? L('Pokaži rešitev', 'Show solution') : L('Skrij rešitev', 'Hide solution'); }; });
    $('#govadba').onclick = () => go('v-' + c.id);
    VIZ[c.viz]($('#viz'), {});
  }

  /* ---------- practice ---------- */
  function practice(c) {
    if (!PR || PR.id !== c.id) PR = { id: c.id, q: [], k: 0, t: null };
    S.last = c.id; save(false);
    if (!PR.t || PR.done) nextTask(true); else drawPractice(true);
  }
  function nextTask(noFocus) {
    const s = C(PR.id);
    PR.k++;
    let t = null;
    const due = PR.q.find(r => r.due <= PR.k);
    if (due) { PR.q = PR.q.filter(r => r !== due); for (let i = 0; i < 60; i++) { t = EV.make(PR.id, due.l); if (t.v === due.v) break; } t.retry = true; }
    else { let l = s.l; if (s.l === 5 && s.st >= 3 && Math.random() < 0.3) l = 4; const prev = PR.t ? (PR.t.q || PR.t.prompt) : ''; for (let i = 0; i < 8; i++) { t = EV.make(PR.id, l); if ((t.q || t.prompt) !== prev) break; } }
    Object.assign(PR, { t, done: false, part: 0, hint: 0, pick: null, gs: undefined }); NOTES.p = [];
    drawPractice(noFocus);
  }
  function needTxt(s) {
    if (s.l >= 5) return L('Najvišja stopnja. Naloge se mešajo z drugimi pravili.', 'Top level. Tasks mix in other rules.');
    const n = Math.max(1, 3 - Math.min(3, s.st || 0));
    return L('Še ' + n + (n === 1 ? ' pravilen odgovor' : n === 2 ? ' pravilna odgovora' : ' pravilni odgovori') + ' zapored do stopnje ' + (s.l + 1) + '.', n + ' more correct ' + (n === 1 ? 'answer' : 'answers') + ' in a row to reach level ' + (s.l + 1) + '.');
  }
  function lvlHTML(s) {
    const rn = readyNeed(s, PR.id);
    return '<div class="lvl"><div class="lt"><b id="lvn">' + lvTxt(s.l) + '</b><span id="lvneed">' + needTxt(s) + '</span>' + (rn ? '<span class="rneed" id="rneed">' + rn + '</span>' : '<span class="rneed" id="rneed"></span>') + '</div>' +
      '<div class="lvs" role="group" aria-label="' + L('Izberi stopnjo', 'Choose a level') + '">' + [1, 2, 3, 4, 5].map(l => '<button data-l="' + l + '" class="' + (l <= s.l ? 'f' : '') + (l === s.l ? ' on' : '') + '" aria-label="' + lvTxt(l) + '">' + l + '</button>').join('') + '</div></div>';
  }
  function setLvlUI(s) {
    const n = $('#lvn'); if (n) n.textContent = lvTxt(s.l);
    const nd = $('#lvneed'); if (nd) nd.textContent = needTxt(s);
    const rn = $('#rneed'); if (rn) rn.textContent = readyNeed(s, PR.id);
    $$('.lvs button').forEach(x => { const l = +x.dataset.l; x.classList.toggle('f', l <= s.l); x.classList.toggle('on', l === s.l); });
  }
  const HELP = { factor: L('Piši npr. (x-3)(x+3) ali 2x(x^2+1). Potenca: x^2 ali x². Pritisni Enter za preverjanje.', 'Type e.g. (x-3)(x+3) or 2x(x^2+1). Power: x^2 or x². Press Enter to check.'), fact: L('Piši npr. 2^3·3·5 (piko ali * za množenje).', 'Type e.g. 2^3·3·5 (dot or * for times).') };
  function drawPractice(noFocus) {
    const s = C(PR.id), t = PR.t, T = $('#tab');
    if (PR.gs === undefined) { const g = GD.build(t); PR.gs = g && g.length > 1 || (g && g[0] && g[0].kind === 'choice') ? g : null; PR.guided = !!PR.gs && wantSteps(s); PR.gi = 0; PR.grv = {}; PR.rev = 0; PR.gw = 0; }
    T.innerHTML = lvlHTML(s) + (PR.gs ? modeHTML(PR.guided) : '') +
      '<div class="task card" id="task"><div class="tk"><span>' + L('Naloga ', 'Task ') + PR.k + '</span>' + (t.retry ? '<span class="re">' + L('Ponovitev naloge, ki ti ni uspela', 'Repeat of a task you missed') + '</span>' : '') + '</div><div class="p">' + rich(t.prompt) + '</div>' + (t.q ? '<div class="q m">' + fmt(t.q) + '</div>' : '') +
      (PR.guided ? '<ol class="gs" id="gs"></ol>' : '') +
      '<div class="ans" id="ans">' + ansHTML(t, 'p') + '</div><div id="pmsg"></div>' +
      '<div class="acts" id="acts">' + actsHTML(t) + '</div></div>' + noteHTML('p', true) + '<div id="fb"></div>' +
      (HELP[t.type] ? '<p class="help">' + HELP[t.type] + '</p>' : '') + '<div class="pad"></div>';
    $$('.lvs button', T).forEach(b => { b.onclick = () => { const nl = +b.dataset.l; if (nl === s.l) return; s.l = nl; s.st = 0; s.wr = 0; if (s.mx < nl) s.mx = nl; save(); PR.q = []; setLvlUI(s); nextTask(true); }; });
    $$('.mode button', T).forEach(b => { b.onclick = () => { const on = b.dataset.m === '1'; if (on === PR.guided || PR.done) return; S.pref.steps = on; save(false); PR.guided = on; PR.gi = 0; PR.grv = {}; PR.rev = 0; drawPractice(); }; });
    bindAns(t, 'p', $('#ans'), () => check());
    const ha = $('#hint'); if (ha) ha.onclick = showHint;
    const nd = $('#nodo'); if (nd) nd.onclick = () => check({ none: true });
    const ch = $('#chk'); if (ch) ch.onclick = () => check();
    bindNote('p', t, true);
    if (PR.guided) renderGuided(!noFocus);
    else if (!noFocus) focusFirst($('#ans'));
  }
  function actsHTML(t) {
    if (t.type === 'yn' || t.type === 'prime') return '<button class="btn sec sm" id="hint">' + L('Namig', 'Hint') + '</button>';
    const alt = t.type === 'factor' ? L('Se ne da razstaviti', 'Cannot be factored') : t.type === 'set' ? L('Ni rešitve', 'No solution') : '';
    return '<button class="btn w" id="chk">' + L('Preveri', 'Check') + '</button><div class="acts2"><button class="btn sec sm" id="hint">' + L('Namig', 'Hint') + '</button>' + (alt ? '<button class="btn sec sm" id="nodo">' + alt + '</button>' : '') + '</div>';
  }
  function showHint() {
    const t = PR.t; if (PR.done) return;
    const list = (t.hint || []).concat((t.steps || []).slice(0, 1));
    if (PR.hint >= list.length) { msg(L('Več namigov ni. Poskusi ali preveri.', 'No more hints. Try, or check.')); return; }
    PR.hint++;
    $('#pmsg').innerHTML = '<div class="msg"><b>' + L('Namig', 'Hint') + (PR.hint > 1 ? ' ' + PR.hint : '') + ':</b> ' + list.slice(0, PR.hint).map(x => rich(x)).join('<br>') + '<div class="small muted" style="margin-top:4px">' + L('Z namigom se naloga ne šteje za napredovanje.', 'With a hint the task does not count towards levelling up.') + '</div></div>';
  }
  const msg = (m, el) => { (el || $('#pmsg')).innerHTML = '<div class="msg">' + rich(m) + '</div>'; };

  /* ---------- notebook for working ---------- */
  const NOTES = {};
  function noteHTML(key, open) {
    return '<div class="note card' + (open ? ' open' : '') + '" id="note-' + key + '"><button class="nt-h" type="button" aria-expanded="' + (open ? 'true' : 'false') + '">' + I.pen + '<b>' + L('Postopek', 'Working') + '</b><span class="cnt" id="ncnt-' + key + '"></span><span class="chev">' + I.next + '</span></button>' +
      '<div class="nb"><ol class="nl" id="nl-' + key + '"></ol><div class="fld nin">' + inp('nin-' + key, 'n-' + key, 'note', L('vrstica postopka, npr. 251 - 247 = 4', 'a line of working, e.g. 251 - 247 = 4'), L('Vrstica postopka', 'Line of working'), 1) + '</div>' +
      '<p class="nhint">' + L('Enter doda vrstico. Vsaka vrstica z enačajem se preveri. Vrstica, ki se začne z enačajem, nadaljuje prejšnjo.', 'Enter adds a line. Every line with an equals sign is checked. A line starting with an equals sign continues the previous one.') + '</p></div></div>';
  }
  function noteLine(l, i, key, live, t) {
    const r = live ? l.r : null, st = r ? r.st : 'neu';
    let m; try { m = fmt(l.s); } catch (e) { m = esc(l.s); }
    return '<li class="' + st + '"><span class="mk">' + (st === 'ok' ? '✓' : st === 'bad' ? '✗' : '·') + '</span><div class="lt"><div class="m">' + m + '</div>' + (r && r.msg ? '<div class="lm">' + rich(r.msg) + '</div>' : '') +
      (r && r.final && t && key === 'p' && !PR.done ? '<button class="lnk use" data-i="' + i + '">' + L('Uporabi kot odgovor', 'Use as my answer') + '</button>' : '') + '</div><button class="del" data-i="' + i + '" aria-label="' + L('Izbriši vrstico', 'Delete line') + '">×</button></li>';
  }
  function renderNote(key, t, live) {
    const box = $('#nl-' + key); if (!box) return;
    const ls = NOTES[key] || [];
    let prev = t.src || '';
    ls.forEach(l => { if (live) { l.r = GD.noteCheck(l.s, t, prev); if (l.r && l.r.last) prev = l.r.last; else if (l.r && l.r.st === 'ok' && !/=/.test(l.s)) prev = l.s; } });
    box.innerHTML = ls.map((l, i) => noteLine(l, i, key, live, t)).join('');
    const c = $('#ncnt-' + key); if (c) c.textContent = ls.length ? ls.length + L(ls.length === 1 ? ' vrstica' : ls.length === 2 ? ' vrstici' : ls.length < 5 ? ' vrstice' : ' vrstic', ls.length === 1 ? ' line' : ' lines') : '';
    $$('.del', box).forEach(b => { b.onclick = () => { ls.splice(+b.dataset.i, 1); renderNote(key, t, live); }; });
    $$('.use', box).forEach(b => { b.onclick = () => { const l = ls[+b.dataset.i]; const v = l.r && l.r.last ? l.r.last : l.s.replace(/^=/, ''); if (PR.guided && PR.gs) { const fin = PR.gs.findIndex(x => x.kind === 'final'); if (PR.gi < fin) { PR.gi = fin; renderGuided(false); } } const a = $('#ans input'); if (a && !a.disabled) { a.value = v.trim(); a.dispatchEvent(new Event('input')); a.focus(); } }; });
  }
  function bindNote(key, t, live) {
    const root = $('#note-' + key); if (!root) return;
    NOTES[key] = NOTES[key] || [];
    $('.nt-h', root).onclick = () => { const o = root.classList.toggle('open'); $('.nt-h', root).setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) setTimeout(() => $('#nin-' + key).focus(), 60); };
    const el = $('#nin-' + key);
    bindAns({ type: 'note' }, 'n-' + key, $('.nin', root), () => {
      const v = el.value.trim(); if (!v) return;
      NOTES[key].push({ s: v }); el.value = '';
      renderNote(key, t, live);
      const last = NOTES[key][NOTES[key].length - 1];
      if (live && last.r) { last.r.st === 'ok' ? SND.tick() : last.r.st === 'bad' ? SND.bad() : 0; }
      el.focus();
    });
    renderNote(key, t, live);
  }

  /* ---------- test readiness ---------- */
  const READY = [
    { ch: 'rk', l: 2, sl: 'Razlika kvadratov', en: 'Difference of squares' },
    { ch: 'rk', l: 4, sl: 'Razlika kvadratov z izpostavljanjem', en: 'Difference of squares with a common factor' },
    { ch: 'kb', l: 2, sl: 'Vsota in razlika kubov', en: 'Sum and difference of cubes' },
    { ch: 'kb', l: 3, sl: 'Kubi z izpostavljanjem', en: 'Cubes with a common factor' },
    { ch: 'vi', l: 3, sl: 'Vietovo pravilo', en: "Vieta's rule" },
    { ch: 'mx', l: 3, sl: 'Mešano razstavljanje', en: 'Mixed factoring' },
    { ch: 'de', l: 5, sl: 'Osnovni izrek o deljenju (2. naloga)', en: 'Division theorem (task 2)' },
    { ch: 'pr', l: 3, sl: 'Ali je praštevilo (3. naloga)', en: 'Is it prime (task 3)' },
    { ch: 'dv', l: 3, sl: 'D in v (4. naloga)', en: 'gcd and lcm (task 4)' },
    { ch: 'se', l: 3, sl: 'Številski sestavi (5. naloga)', en: 'Number bases (task 5)' },
    { ch: 'dj', l: 5, sl: 'Deljivost in števke (6. naloga)', en: 'Divisibility and digits (task 6)' },
  ];
  const NEED = 3;
  function rStreak(it) { const s = C(it.ch); let n = 0; const h = (s.lh || []).filter(x => x[0] >= it.l); for (let i = h.length - 1; i >= 0; i--) { if (h[i][1]) n++; else break; } return Math.min(NEED, n); }
  const rDone = it => rStreak(it) >= NEED;
  function testDone() { const t = S.tests.slice(0, 1)[0]; return !!t && t.pts / t.max >= 0.9; }
  function readyCount() { return READY.filter(rDone).length + (testDone() ? 1 : 0); }
  const READY_N = READY.length + 1;
  function readyHTML() {
    const n = readyCount(), next = READY.find(it => !rDone(it));
    return '<button class="ready card" id="ready"><div class="rh"><b>' + L('Pripravljenost za test', 'Test readiness') + '</b><span>' + n + ' / ' + READY_N + '</span></div><div class="rbar"><i style="width:' + (n / READY_N * 100) + '%"></i></div>' +
      '<div class="rn">' + (n === READY_N ? L('Vse je zeleno. Znaš vsak tip naloge s preverjanja.', 'All green. You can do every task type from the quiz.') : next ? L('Naslednje: ', 'Next: ') + '<b>' + esc(L(next.sl, next.en)) + '</b>' : L('Naslednje: preizkusni test z vsaj 90 %', 'Next: the practice test with at least 90 %')) + '</div></button>';
  }
  function readySheet() {
    sheet('<h2>' + L('Pripravljenost za test', 'Test readiness') + '</h2><p class="small muted">' + L('Vsaka točka je en tip naloge s preverjanja. Zelena je, ko rešiš ' + NEED + ' naloge zapored pravilno brez pomoči (brez namiga in brez Pokaži) na zahtevani stopnji ali višje. Zadnja točka je preizkusni test z vsaj 90 %. Ko je vse zeleno, znaš vse, kar je bilo na preverjanju; oceno pa da test, zato ga zjutraj reši še enkrat.', 'Each item is one task type from the quiz. It turns green when you solve ' + NEED + ' tasks in a row correctly without help (no hint, no Show me) at the required level or higher. The last item is the practice test with at least 90 %. When everything is green you can do everything that was on the quiz; the grade still comes from the test, so do it once more in the morning.') + '</p>' +
      '<div class="rl">' + READY.map((it, i) => { const k = rStreak(it), d = k >= NEED; return '<button class="ri' + (d ? ' d' : '') + '" data-r="' + i + '"><span class="mk">' + (d ? '✓' : '') + '</span><span class="t"><b>' + esc(L(it.sl, it.en)) + '</b><span>' + (BY(it.ch).i + 1) + '. ' + esc(BY(it.ch).name) + ' · ' + L('stopnja ', 'level ') + it.l + '+ · ' + k + ' / ' + NEED + L(' zapored', ' in a row') + '</span></span>' + (d ? '' : '<span class="go">' + L('Vadi', 'Practise') + '</span>') + '</button>'; }).join('') +
      '<button class="ri' + (testDone() ? ' d' : '') + '" data-r="test"><span class="mk">' + (testDone() ? '✓' : '') + '</span><span class="t"><b>' + L('Preizkusni test z vsaj 90 %', 'Practice test with at least 90 %') + '</b><span>' + (S.tests[0] ? L('zadnjič ', 'last time ') + S.tests[0].pts + ' / ' + S.tests[0].max : L('še nisi pisal', 'not taken yet')) + '</span></span>' + (testDone() ? '' : '<span class="go">' + L('Piši', 'Take it') + '</span>') + '</button></div>', (d, close) => {
      $$('[data-r]', d).forEach(b => { b.onclick = () => { close(); const r = b.dataset.r; if (r === 'test') { go('test'); return; } const it = READY[+r], s = C(it.ch); if (s.l < it.l) { s.l = it.l; s.st = 0; s.wr = 0; if (s.mx < it.l) s.mx = it.l; save(false); } PR = null; go('v-' + it.ch); }; });
    });
  }
  function readyNeed(s, id) {
    const its = READY.filter(it => it.ch === id && !rDone(it)); if (!its.length) return '';
    const it = its[0];
    return s.l >= it.l ? L('Za test: ' + rStreak(it) + ' / ' + NEED + ' zapored brez pomoči', 'For the test: ' + rStreak(it) + ' / ' + NEED + ' in a row without help') : L('Za test potrebuješ stopnjo ' + it.l, 'For the test you need level ' + it.l);
  }

  /* ---------- step-by-step solving ---------- */
  const wantSteps = s => (S.pref.steps === true ? true : S.pref.steps === false ? false : s.l <= 3);
  function modeHTML(on) {
    return '<div class="mode" role="group" aria-label="' + L('Način', 'Mode') + '"><button data-m="1" class="' + (on ? 'on' : '') + '">' + L('Po korakih', 'Step by step') + '</button><button data-m="0" class="' + (on ? '' : 'on') + '">' + L('Samo rezultat', 'Answer only') + '</button></div>';
  }
  function gAnswerHTML(st, t) {
    const a = GD.answer(st);
    if (st.kind === 'choice') return esc(a);
    if (st.kind === 'pair' || st.kind === 'ints') return '<span class="m">' + fmt(st.labels[0] + ' = ' + st.a[0]) + '</span>, <span class="m">' + fmt(st.labels[1] + ' = ' + st.a[1]) + '</span>';
    if (st.kind === 'expr') return '<span class="m">' + fmt(t.src + ' = ' + st.a) + '</span>';
    if (st.kind === 'sqrt') return '<span class="m">' + fmt('√' + st.n + ' ≈ ' + dec(Math.sqrt(st.n), 1)) + '</span>';
    if (st.kind === 'fact') return '<span class="m">' + fmt(st.n + ' = ' + a) + '</span>';
    if (st.kind === 'num') return '<span class="m">' + fmt(a) + '</span>';
    return esc(a);
  }
  function gInputHTML(st, t, i) {
    const k = 'g' + i;
    switch (st.kind) {
      case 'choice': return '<div class="gopts">' + st.opts.map(o => '<button class="gopt" data-o="' + o.k + '">' + esc(o.t) + '</button>').join('') + '</div>';
      case 'pair': return '<div class="flds">' + st.labels.map((l, j) => '<div class="fld"><label>' + l + ' =</label>' + inp('in-' + k + '-' + j, k, 'alg', '', l, j === 1) + '</div>').join('') + '</div>';
      case 'ints': return '<div class="flds">' + st.labels.map((l, j) => '<div class="fld"><label>' + l + ' =</label>' + inp('in-' + k + '-' + j, k, 'num', '', l, j === 1) + '</div>').join('') + '</div>';
      case 'expr': return '<div class="pre m">' + fmt(t.src) + ' =</div><div class="fld">' + inp('in-' + k + '-0', k, 'alg', '', L('Vmesni zapis', 'Next step'), 1) + '</div><div class="pv" id="pv-' + k + '"></div>';
      case 'num': return '<div class="fld"><label>' + esc(st.label) + ' =</label>' + inp('in-' + k + '-0', k, 'num', '', st.label, 1) + '</div>';
      case 'sqrt': return '<div class="fld"><label class="m" style="font-style:normal">' + fmt('√' + st.n) + ' ≈</label>' + inp('in-' + k + '-0', k, 'num', '', '√' + st.n, 1) + '</div>';
      case 'fact': return '<div class="fld"><label class="m" style="font-style:normal">' + st.n + ' =</label>' + inp('in-' + k + '-0', k, 'fact', L('npr. 2^2·3', 'e.g. 2^2·3'), String(st.n), 1) + '</div><div class="pv" id="pv-' + k + '"></div>';
    }
    return '';
  }
  function renderGuided(focus) {
    const t = PR.t, G = PR.gs, box = $('#gs'); if (!box) return;
    const fin = G.findIndex(x => x.kind === 'final');
    box.innerHTML = G.map((st, i) => {
      if (st.kind === 'final') return '';
      if (i < PR.gi) return '<li class="done' + (PR.grv[i] ? ' rv' : '') + '"><span class="n">' + (PR.grv[i] ? '!' : '✓') + '</span><div><div class="gq">' + rich(st.q) + '</div><div class="ga">' + gAnswerHTML(st, t) + '</div>' + (st.why ? '<div class="gw">' + rich(st.why) + '</div>' : '') + '</div></li>';
      if (i > PR.gi) return '<li class="todo"><span class="n">' + (i + 1) + '</span><div><div class="gq">' + rich(st.q) + '</div></div></li>';
      return '<li class="cur" id="gcur"><span class="n">' + (i + 1) + '</span><div><div class="gq">' + rich(st.q) + '</div>' + (st.form ? '<div class="gf">' + rich(st.form, ab) + '</div>' : '') + '<div class="gin" id="gin">' + gInputHTML(st, t, i) + '</div><div id="gmsg"></div>' +
        '<div class="gact">' + (st.kind === 'choice' ? '' : '<button class="btn sm" id="gok">' + L('Preveri korak', 'Check step') + '</button>') + '<button class="btn sec sm" id="grev">' + L('Pokaži', 'Show me') + '</button></div></div></li>';
    }).join('') + (fin >= 0 ? '<li class="' + (PR.gi >= fin ? 'cur fin' : 'todo') + '"><span class="n">' + (fin + 1) + '</span><div><div class="gq">' + rich(G[fin].q) + '</div>' + (G[fin].form && PR.gi >= fin ? '<div class="gf">' + rich(G[fin].form, ab) + '</div>' : '') + '<div id="finslot"></div></div></li>' : '');
    const done = PR.gi >= fin;
    const ans = $('#ans'), acts = $('#acts');
    if (done) { $('#finslot').appendChild(ans); $('#finslot').appendChild($('#pmsg')); $('#finslot').appendChild(acts); ans.hidden = false; acts.hidden = false; if (focus) focusFirst(ans); return; }
    ans.hidden = true; acts.hidden = true;
    const st = G[PR.gi], cur = $('#gcur');
    const submit = vals => {
      const r = GD.checkStep(st, vals, t);
      if (r.err) { $('#gmsg').innerHTML = '<div class="msg">' + rich(r.err) + '</div>'; return; }
      if (r.ok) {
        SND.tick && SND.tick();
        if (r.finish) { PR.gi = fin; renderGuided(false); const inp0 = $('#ans input'); if (inp0) inp0.value = vals[0]; check(); return; }
        PR.gi++; renderGuided(true); return;
      }
      PR.gw = (PR.gw || 0) + 1; PR.gwi = (PR.gwi || 0) + 1;
      cur.classList.remove('shake'); void cur.offsetWidth; cur.classList.add('shake');
      $('#gmsg').innerHTML = '<div class="msg bad">' + rich(r.msg || L('Ni prav.', 'Not right.')) + (PR.gwi >= 2 ? '<br>' + L('Zatakne se? Tapni Pokaži.', 'Stuck? Tap Show me.') : '') + '</div>';
    };
    PR.gwi = 0;
    if (st.kind === 'choice') $$('.gopt', cur).forEach(b => { b.onclick = () => { if (b.dataset.o === st.a) { b.classList.add('yes'); setTimeout(() => submit([b.dataset.o]), 220); } else { b.classList.add('no'); b.disabled = true; submit([b.dataset.o]); } }; });
    else {
      const gk = 'g' + PR.gi, read = () => $$('#gin input').map(x => x.value.trim());
      bindAns({ type: 'g' }, gk, $('#gin'), () => submit(read()));
      $('#gok').onclick = () => submit(read());
      if (focus) focusFirst($('#gin'));
    }
    $('#grev').onclick = () => { PR.grv[PR.gi] = 1; PR.rev = (PR.rev || 0) + 1; PR.gi++; renderGuided(true); };
    if (focus && coarse()) setTimeout(() => cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80);
  }

  /* ---------- inputs: system keyboard + symbol bar ---------- */
  const IA = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
  const IM = { note: 'text', alg: 'text', num: 'numeric', set: 'numeric', fact: 'numeric', b: 'numeric', bx: 'text' };
  function inp(id, k, kp, ph, label, last) { const im = kp[0] === 'b' ? (+kp.slice(1) > 10 ? IM.bx : IM.b) : IM[kp]; return '<input id="' + id + '" data-k="' + k + '" data-kp="' + kp + '" inputmode="' + im + '" enterkeyhint="' + (last ? 'go' : 'next') + '" ' + IA + ' placeholder="' + esc(ph) + '" aria-label="' + esc(label) + '">'; }
  function ansHTML(t, k) {
    switch (t.type) {
      case 'factor': return '<div class="fld">' + inp('in-' + k, k, 'alg', L('zapiši kot produkt', 'write it as a product'), L('Odgovor', 'Answer'), 1) + '</div><div class="pv" id="pv-' + k + '"></div>';
      case 'num': return '<div class="flds">' + t.fields.map((f, i) => '<div class="fld">' + (f.l ? '<label>' + esc(f.l) + ' =</label>' : '') + inp('in-' + k + '-' + i, k, 'num', L('število', 'number'), f.l || L('odgovor', 'answer'), i === t.fields.length - 1) + '</div>').join('') + '</div>';
      case 'set': return '<div class="fld"><label>x =</label>' + inp('in-' + k, k, 'set', L('npr. 3 ali 2, 8', 'e.g. 3 or 2, 8'), L('Števke', 'Digits'), 1) + '</div>';
      case 'base': return '<div class="fld">' + inp('in-' + k, k, 'b' + t.b, L('števke', 'digits'), L('Zapis', 'Digits'), 1) + '<label class="m" style="font-style:normal">' + fmt('_' + t.b) + '</label></div>';
      case 'fact': return '<div class="fld"><label class="m" style="font-style:normal">' + t.n + ' =</label>' + inp('in-' + k, k, 'fact', L('npr. 2^2·3·7', 'e.g. 2^2·3·7'), L('Razcep', 'Factorization'), 1) + '</div><div class="pv" id="pv-' + k + '"></div>';
      case 'yn': return '<div class="yn"><button class="btn sec" data-yn="1" data-k="' + k + '">' + esc(t.yes || L('Da', 'Yes')) + '</button><button class="btn sec" data-yn="0" data-k="' + k + '">' + esc(t.no || L('Ne', 'No')) + '</button></div>';
      case 'prime': return '<div class="yn"><button class="btn sec" data-yn="1" data-k="' + k + '">' + L('Je praštevilo', 'Prime') + '</button><button class="btn sec" data-yn="0" data-k="' + k + '">' + L('Ni praštevilo', 'Not prime') + '</button></div><div id="pf-' + k + '"></div>';
      case 'grid': return '<div class="gridc">' + t.opts.map(d => '<button data-g="' + d + '" data-k="' + k + '" aria-pressed="false">' + d + '</button>').join('') + '</div>';
    }
    return '';
  }
  const primeFactHTML = (t, k) => '<p class="small muted" style="margin:14px 2px 0">' + L('Zapiši ga kot produkt prafaktorjev:', 'Write it as a product of primes:') + '</p><div class="fld"><label class="m" style="font-style:normal">' + t.n + ' =</label>' + inp('in-' + k + '-f', k, 'fact', L('npr. 19·23', 'e.g. 19·23'), L('Razcep', 'Factorization'), 1) + '</div>';
  function bindAns(t, k, root, submit) {
    $$('input', root).forEach(el => {
      el.addEventListener('focus', () => { showAcc(el); if (coarse()) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 280); });
      el.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (!a || !a.dataset || !a.dataset.kp) hideAcc(); }, 150));
      el.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return; e.preventDefault(); e.stopPropagation();
        const all = $$('input[data-k="' + k + '"]'); const i = all.indexOf(el);
        if (i >= 0 && i < all.length - 1 && !all[i + 1].value) all[i + 1].focus(); else submit();
      });
      el.addEventListener('input', () => { const pv = document.getElementById('pv-' + k); if (pv && (el.dataset.kp === 'alg' || el.dataset.kp === 'fact')) { try { pv.innerHTML = el.value ? '<span class="pl">' + L('Prebrano kot', 'Read as') + '</span> <span class="m">' + fmt(MX.norm(el.value)) + '</span>' : ''; } catch (e) { pv.textContent = ''; } } });
    });
    $$('[data-yn]', root).forEach(b => {
      b.onclick = () => {
        $$('[data-yn]', root).forEach(x => x.classList.toggle('sec', x !== b));
        const v = b.dataset.yn === '1';
        if (root.id === 'ans') {
          if (PR.done) return;
          if (t.type === 'prime') {
            PR.pick = v;
            if (!v && !t.a) { const pf = $('#pf-' + k); pf.innerHTML = primeFactHTML(t, k); bindAns(t, k, pf, submit); $('#acts').innerHTML = '<button class="btn sec" id="hint">' + L('Namig', 'Hint') + '</button><button class="btn" id="chk">' + L('Preveri', 'Check') + '</button>'; $('#hint').onclick = showHint; $('#chk').onclick = () => check(); focusFirst(pf); return; }
          }
          check({ yn: v });
        } else { TS.ans[k] = Object.assign(TS.ans[k] || {}, { yn: v }); if (t.type === 'prime') { const pf = $('#pf-' + k); pf.innerHTML = v ? '' : primeFactHTML(t, k); bindAns(t, k, pf, submit); } }
      };
    });
    $$('[data-g]', root).forEach(b => { b.onclick = () => { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); }; });
  }
  function focusFirst(root) { const i = root && $('input', root); if (i) i.focus({ preventScroll: !coarse() }); }

  /* symbol bar above the system keyboard */
  const ACC = document.createElement('div'); ACC.className = 'acc'; ACC.hidden = true; document.body.appendChild(ACC);
  let ACT = null;
  const ACCK = { note: ['=', '(', ')', '^', '²', '·', ':', '−', '+', '<', '√', '_'], alg: ['(', ')', '²', '³', '^', '−', '+'], num: ['−'], set: [',', '−'], fact: ['·', '^', '²', '³'], bx: ['A', 'B', 'C', 'D', 'E', 'F'] };
  function showAcc(el) {
    ACT = el;
    const kp = el.dataset.kp, ks = kp[0] === 'b' ? (+kp.slice(1) > 10 ? ACCK.bx : []) : (ACCK[kp] || []);
    if (!coarse() || !ks.length) { ACC.hidden = true; return; }
    ACC.innerHTML = ks.map(x => '<button type="button" data-a="' + x + '">' + x + '</button>').join('') + '<button type="button" class="done" data-a="⏎">' + L('Preveri', 'Check') + '</button>';
    $$('button', ACC).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); accPress(b.dataset.a); }));
    ACC.hidden = false; posAcc();
  }
  function hideAcc() { ACC.hidden = true; }
  function posAcc() { const vv = window.visualViewport; if (!vv) return; const off = Math.max(0, innerHeight - (vv.height + vv.offsetTop)); ACC.style.transform = 'translateY(' + (-off) + 'px)'; }
  if (window.visualViewport) { visualViewport.addEventListener('resize', posAcc); visualViewport.addEventListener('scroll', posAcc); }
  function accPress(k) {
    const el = ACT; if (!el || !document.body.contains(el) || el.disabled) return;
    if (k === '⏎') { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return; }
    const s = el.selectionStart == null ? el.value.length : el.selectionStart, e = el.selectionEnd == null ? s : el.selectionEnd;
    el.setRangeText(k, s, e, 'end'); el.dispatchEvent(new Event('input')); el.focus();
  }

  /* ---------- grading ---------- */
  const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
  const int2 = s => { const v = String(s).replace(/\s/g, '').replace(/[−–]/g, '-'); return /^-?\d+$/.test(v) ? parseInt(v, 10) : null; };
  function factNums(s) {
    const ast = parse(s); const nums = [];
    (function w(n, times) {
      if (n.t === 'n') { for (let i = 0; i < times; i++) nums.push(n.v); return; }
      if (n.t === 'g') return w(n.e, times);
      if (n.t === 'mul') return n.f.forEach(x => w(x, times));
      if (n.t === 'pow') return w(n.b, times * n.e);
      throw new Error(L('Razcep zapiši kot produkt števil, npr. 2^2·3·7.', 'Write the factorization as a product of numbers, e.g. 2^2·3·7.'));
    })(ast, 1);
    return nums;
  }
  function grade(t, k, root, extra) {
    extra = extra || {};
    const g = { given: '' };
    switch (t.type) {
      case 'factor': {
        const v = extra.none ? t.src : val('in-' + k); g.given = extra.none ? L('Ne da se razstaviti', 'Cannot be factored') : v;
        if (!v) return { err: L('Vpiši razstavljen izraz.', 'Type the factored form.') };
        if (extra.none) return Object.assign(g, checkFactor(t.src, t.src, t.ans).ok ? { ok: true } : { ok: false, msg: L('Ta izraz se da razstaviti.', 'This expression can be factored.') });
        const r = checkFactor(v, t.src, t.ans);
        if (r.err) return { err: r.err };
        return Object.assign(g, r.ok ? { ok: true } : r.partial ? { ok: false, part: true, msg: r.msg } : { ok: false, msg: r.msg + (r.got ? L(' Tvoj zapis zmnožen: $', ' Yours multiplied out: $') + r.got + '$.' : '') });
      }
      case 'num': {
        const vs = t.fields.map((f, i) => int2(val('in-' + k + '-' + i)));
        g.given = t.fields.map((f, i) => (f.l ? f.l + ' = ' : '') + val('in-' + k + '-' + i)).join(', ');
        if (vs.some(v => v === null)) return { err: L('Vpiši cela števila v vsa polja.', 'Enter whole numbers in every field.') };
        const good = vs.filter((v, i) => v === t.fields[i].a).length;
        return Object.assign(g, { ok: good === vs.length, frac: good / vs.length, msg: good && good < vs.length ? L('Delno pravilno.', 'Partly correct.') : '' });
      }
      case 'set': {
        const raw = extra.none ? '' : val('in-' + k); g.given = extra.none ? L('ni rešitve', 'no solution') : raw;
        if (!extra.none && !raw) return { err: L('Vpiši števko ali izberi Ni rešitve.', 'Type a digit or choose No solution.') };
        const xs = extra.none ? [] : raw.split(/[^0-9]+/).filter(Boolean).map(Number);
        if (xs.some(x => x > 9)) return { err: L('Števka je od 0 do 9. Več rešitev loči z vejico.', 'A digit is 0 to 9. Separate several with commas.') };
        const a = [...new Set(xs)].sort((p, q) => p - q), b = t.a.slice().sort((p, q) => p - q);
        return Object.assign(g, { ok: a.join(',') === b.join(',') });
      }
      case 'base': {
        const v = val('in-' + k).toUpperCase().replace(/\s/g, '').replace(/^0+(?=.)/, ''); g.given = v ? v + '_' + t.b : '';
        if (!v) return { err: L('Vpiši zapis števila.', 'Type the digits.') };
        if (!validIn(v, t.b)) return { err: L('V sestavu z osnovo ' + t.b + ' so samo števke od 0 do ' + (t.b <= 10 ? t.b - 1 : 'F') + '.', 'Base ' + t.b + ' only has the digits 0 to ' + (t.b <= 10 ? t.b - 1 : 'F') + '.') };
        return Object.assign(g, { ok: v === t.a });
      }
      case 'fact': {
        const v = val('in-' + k); g.given = v;
        if (!v) return { err: L('Vpiši razcep.', 'Type the factorization.') };
        let ns; try { ns = factNums(v); } catch (e) { return { err: e.message }; }
        const prod = ns.reduce((p, q) => p * q, 1);
        if (prod !== t.n) return Object.assign(g, { ok: false, msg: L('Produkt je ' + prod + ', ne ' + t.n + '.', 'The product is ' + prod + ', not ' + t.n + '.') });
        const np = ns.find(x => !isPrime(x));
        if (np) return Object.assign(g, { ok: false, part: true, msg: L('Produkt je pravi, a $' + np + '$ ni praštevilo. Razcepi ga naprej.', 'The product is right, but $' + np + '$ is not prime. Split it further.') });
        return Object.assign(g, { ok: true });
      }
      case 'yn': { g.given = extra.yn ? (t.yes || L('Da', 'Yes')) : (t.no || L('Ne', 'No')); return Object.assign(g, { ok: extra.yn === t.a }); }
      case 'prime': {
        const p2 = extra.yn !== undefined ? extra.yn : (TS && TS.ans[k] ? TS.ans[k].yn : PR && PR.pick);
        if (p2 === undefined || p2 === null) return { err: L('Izberi, ali je praštevilo.', 'Choose prime or not prime.') };
        if (p2 !== t.a) return Object.assign(g, { ok: false, given: p2 ? L('Je praštevilo', 'Prime') : L('Ni praštevilo', 'Not prime') });
        if (t.a) return Object.assign(g, { ok: true, given: L('Je praštevilo', 'Prime') });
        const r = grade({ type: 'fact', n: t.n }, k + '-f', root, {});
        if (r.err) return Object.assign({ half: true }, r);
        return Object.assign(r, { given: L('Ni praštevilo, ', 'Not prime, ') + t.n + ' = ' + r.given, frac: r.ok ? 1 : 0.5 });
      }
      case 'grid': {
        const sel = $$('[data-g].on', root).map(b => +b.dataset.g).sort((p, q) => p - q); g.given = sel.join(', ') || L('nič', 'none');
        return Object.assign(g, { ok: sel.join(',') === t.a.slice().sort((p, q) => p - q).join(',') });
      }
    }
    return { err: '?' };
  }
  function rightHTML(t) {
    switch (t.type) {
      case 'factor': return t.ans === t.src && t.none ? L('Se ne da razstaviti.', 'It cannot be factored.') : '<span class="m">' + fmt(t.src) + ' = ' + fmt(t.ans) + '</span>';
      case 'num': return t.fields.map(f => '<span class="m">' + fmt((f.l ? f.l + ' = ' : '') + f.a) + '</span>').join(', ');
      case 'set': return t.a.length ? '<span class="m">' + t.a.map(x => fmt('x = ' + x)).join('</span>' + L(' ali ', ' or ') + '<span class="m">') + '</span>' : L('Ni rešitve.', 'No solution.');
      case 'base': return '<span class="m">' + fmt(t.a + '_' + t.b) + '</span>';
      case 'fact': return '<span class="m">' + fmt(t.n + ' = ' + factStr(t.n)) + '</span>';
      case 'yn': return esc(t.a ? (t.yes || L('Da', 'Yes')) : (t.no || L('Ne', 'No')));
      case 'prime': return t.a ? L('Je praštevilo.', 'It is prime.') : L('Ni praštevilo: ', 'Not prime: ') + '<span class="m">' + fmt(t.n + ' = ' + factStr(t.n)) + '</span>';
      case 'grid': return L('Deljivo z: ', 'Divisible by: ') + '<span class="m">' + fmt(t.a.join(', ')) + '</span>';
    }
    return '';
  }
  const rightPlain = t => { const d = document.createElement('div'); d.innerHTML = rightHTML(t); return d.textContent; };
  const OKI = '<svg class="ico ok" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path pathLength="1" d="M12 20.5l5.5 5.5L29 14.5"/></svg>';
  const BADI = '<svg class="ico bad" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path pathLength="1" d="M14 14l12 12M26 14L14 26"/></svg>';
  function check(extra) {
    if (PR.done) return nextTask();
    const t = PR.t, s = C(PR.id);
    const r = grade(t, 'p', $('#ans'), extra);
    if (r.err) { msg(r.err); return; }
    if (r.part && !PR.part) { PR.part = 1; msg('<b>' + L('Skoraj.', 'Almost.') + '</b> ' + r.msg + ' ' + L('Popravi in preveri znova.', 'Fix it and check again.')); return; }
    PR.done = true; hideAcc();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (PR.guided && PR.rev) PR.hint += PR.rev;
    const ok = !!r.ok;
    s.n++; if (ok) s.ok++; s.h = (s.h || []).concat(ok ? 1 : 0).slice(-30); stamp(ok);
    let up = 0, down = 0;
    if (ok) { s.wr = 0; if (!PR.hint) s.st++; if (s.st >= 3 && s.l < 5 && !t.retry) { s.l++; s.st = 0; up = 1; if (s.l > s.mx) s.mx = s.l; } if (s.l === 5 && s.mx < 5) s.mx = 5; }
    else { s.st = 0; s.wr++; if (s.wr >= 2 && s.l > 1) { s.l--; s.wr = 0; down = 1; } PR.q.push({ v: t.v, l: t.lvl, due: PR.k + 2 }); S.wrong.unshift({ ch: PR.id, l: t.lvl, q: (t.prompt ? toPlain(t.prompt) + ' ' : '') + (t.q ? plain(t.q) : ''), a: toPlain(rightPlain(t)), g: toPlain(r.given || ''), at: Date.now() }); S.wrong = S.wrong.slice(0, 40); }
    const wasReady = readyCount();
    s.lh = (s.lh || []).concat([[t.lvl || s.l, ok && !PR.hint ? 1 : 0]]).slice(-20);
    if (s.mx < s.l) s.mx = s.l;
    save();
    ok ? SND.ok() : SND.bad();
    if (readyCount() > wasReady) setTimeout(() => toast(L('Pripravljenost: ' + readyCount() + ' / ' + READY_N, 'Readiness: ' + readyCount() + ' / ' + READY_N)), up || down ? 1600 : 200);
    setLvlUI(s);
    if (up) { setTimeout(() => SND.up(), 300); toast(L('Napreduješ: stopnja ' + s.l + ' od 5', 'Level up: ' + s.l + ' of 5')); const b = $('.lvs button.on'); if (b) { const bb = b.getBoundingClientRect(); burst(bb.left + bb.width / 2, bb.top + bb.height / 2); } }
    if (down) toast(L('Nazaj na stopnjo ' + s.l + ', da utrdiš osnovo', 'Back to level ' + s.l + ' to firm up the basics'));
    $$('#ans input, #ans button').forEach(e => { e.disabled = true; });
    $('#pmsg').innerHTML = '';
    if (!ok) { const task = $('#task'); task.classList.remove('shake'); void task.offsetWidth; task.classList.add('shake'); const fld = $('#ans .fld'); if (fld) fld.classList.add('wrong'); }
    else { const fld = $('#ans .fld'); if (fld) fld.classList.add('right'); }
    const showSteps = !ok;
    $('#fb').innerHTML = '<div class="fb card ' + (ok ? 'ok' : 'bad') + '"><div class="hd">' + (ok ? OKI : BADI) + '<b>' + (ok ? L('Pravilno', 'Correct') : L('Napačno', 'Wrong')) + '</b>' + (ok && !PR.hint && s.l < 5 && !up ? '<span class="small muted">' + needTxt(s) + '</span>' : '') + '</div>' +
      (r.msg && !ok ? '<p class="why">' + rich(r.msg) + '</p>' : '') +
      (!ok ? '<div class="right"><span class="lbl">' + L('Pravilen odgovor', 'Correct answer') + '</span>' + rightHTML(t) + '</div>' : '') +
      '<div class="steps" id="steps" ' + (showSteps ? '' : 'hidden') + '>' + (t.rule ? '<div class="lbl">' + L('Postopek', 'Method') + ' · ' + esc(t.rule) + '</div>' : '<div class="lbl">' + L('Postopek', 'Method') + '</div>') + (t.steps || []).map((x, i) => '<div style="animation-delay:' + (0.05 + i * 0.05) + 's">' + rich(x) + '</div>').join('') + '</div>' +
      '<div id="e12out"></div>' +
      '<div class="acts">' + (showSteps ? '' : '<button class="btn sec sm" id="shst">' + L('Pokaži postopek', 'Show method') + '</button>') + (AION() ? '<button class="btn sec sm" id="why">' + (ok ? L('Razloži', 'Explain') : L('Zakaj je narobe?', 'Why is it wrong?')) + '</button>' : '') + '</div>' +
      '<button class="btn w" id="nxt">' + L('Naslednja naloga', 'Next task') + I.next + '</button></div>';
    $('#acts').innerHTML = '';
    const sh = $('#shst'); if (sh) sh.onclick = () => { $('#steps').hidden = false; sh.remove(); };
    const w = $('#why'); if (w) w.onclick = () => e12why(t, r, ok);
    $('#nxt').onclick = () => nextTask();
    const fb = $('#fb'); setTimeout(() => { const b = fb.getBoundingClientRect(); if (b.bottom > innerHeight - 10) fb.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' }); }, 60);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && PR && PR.done && /^#v-/.test(location.hash) && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON' && !$('.sheet')) { e.preventDefault(); nextTask(); } });

  /* ================= AI TUTOR ================= */
  async function e12(path, body) {
    body.lang = getLang();
    if (OSS) { if (!window.EVKLID_AI || !EVKLID_AI.ready()) { settings(true); throw new Error(L('Dodaj svoj ključ API v nastavitvah.', 'Add your own API key in settings.')); } return EVKLID_AI.call(path, body); }
    const tok = await XID.token();
    if (!tok) throw new Error(L('Prijava je potekla. Osveži stran.', 'Your session expired. Reload the page.'));
    const r = await fetch('/api/e12/' + path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error) throw new Error(d.error || 'E12 (' + r.status + ')');
    return d;
  }
  const e12box = inner => '<div class="e12box"><div class="e12tag">' + I.e12 + AIN + '</div>' + inner + '</div>';
  async function e12why(t, r, ok) {
    const out = $('#e12out'), b = $('#why'); if (b) b.disabled = true;
    out.innerHTML = e12box('<span class="muted dots">' + L('Razmišljam', 'Thinking') + '</span>');
    try {
      const d = await e12('why', { ok, naloga: toPlain(t.prompt) + (t.q ? ' ' + plain(t.q) : ''), pravilno: rightPlain(t), dijak: toPlain(r.given || ''), sporocilo: toPlain(r.msg || ''), postopek: (t.steps || []).map(toPlain).join('\n'), snov: EV.snov(BY(t.ch)) });
      out.innerHTML = e12box(rich(d.text));
    } catch (e) { out.innerHTML = e12box('<span class="muted">' + esc(e.message) + '</span>'); if (b) b.disabled = false; }
  }
  function sheet(html, onopen) {
    hideAcc();
    const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = '<div class="in" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div>';
    const close = () => { d.remove(); document.removeEventListener('keydown', esc2); };
    const esc2 = e => { if (e.key === 'Escape') close(); };
    d.onclick = e => { if (e.target === d) close(); };
    document.addEventListener('keydown', esc2);
    document.body.appendChild(d);
    if (onopen) onopen(d, close);
    return close;
  }
  let CHAT = [];
  function askSheet() {
    const m = /^#[pv]-([a-z]{2})$/.exec(location.hash); const c = m ? BY(m[1]) : null;
    const t = PR && c && PR.id === c.id && /^#v-/.test(location.hash) ? PR.t : null;
    const chips = t ? [L('Kako začnem to nalogo?', 'How do I start this task?'), L('Razloži pravilo na tem primeru', 'Explain the rule on this example'), L('Kje se najpogosteje zmotimo?', 'Where do people usually slip?')] : [L('Kako prepoznam to pravilo?', 'How do I recognise this rule?'), L('Daj mi primer in ga razloži', 'Give me an example and explain it'), L('Kaj moram znati za test?', 'What do I need for the test?')];
    sheet('<h2><span style="color:var(--B);display:inline-flex;width:22px;vertical-align:-2px">' + I.e12 + '</span> ' + (OSS ? L('Vprašaj tutorja', 'Ask the tutor') : L('Vprašaj E12', 'Ask E12')) + '</h2><p class="small muted" style="margin:-6px 0 8px">' + (c ? (c.i + 1) + '. ' + esc(c.name) + (t ? L(' · trenutna naloga', ' · current task') : '') : L('Matematika', 'Maths')) + '</p><div class="qchips">' + chips.map(x => '<button class="chip" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div><div class="chat" id="chat">' + CHAT.map(bub).join('') + '</div><form class="cin" id="cform"><input id="cq" placeholder="' + L('Vprašaj o snovi ali nalogi', 'Ask about the topic or the task') + '" autocomplete="off" enterkeyhint="send"><button class="btn sm" type="submit">' + L('Pošlji', 'Send') + '</button></form>', d => {
      const send = async q => {
        if (!q) return; CHAT.push({ role: 'user', content: q }); $('#chat', d).insertAdjacentHTML('beforeend', bub(CHAT[CHAT.length - 1]) + '<div class="bub e" id="wait"><span class="muted dots">' + L('Razmišljam', 'Thinking') + '</span></div>'); $('#cq', d).value = '';
        try { const r = await e12('ask', { text: q, history: CHAT.slice(-10, -1), snov: c ? EV.snov(c) : CH().map(EV.snov).join('\n\n').slice(0, 5000), naloga: t ? toPlain(t.prompt) + (t.q ? ' ' + plain(t.q) : '') + '\n' + L('Rešitev: ', 'Solution: ') + rightPlain(t) + '\n' + L('Postopek: ', 'Method: ') + (t.steps || []).map(toPlain).join(' | ') : '' }); CHAT.push({ role: 'assistant', content: r.text }); }
        catch (e) { CHAT.push({ role: 'assistant', content: e.message }); }
        const w = $('#wait', d); if (w) w.outerHTML = bub(CHAT[CHAT.length - 1]);
        const last = $('#chat', d).lastElementChild; if (last) last.scrollIntoView({ block: 'nearest' });
      };
      $('#cform', d).onsubmit = e => { e.preventDefault(); send($('#cq', d).value.trim()); };
      $$('[data-q]', d).forEach(b => { b.onclick = () => send(b.dataset.q); });
    });
  }
  const bub = m => '<div class="bub ' + (m.role === 'user' ? 'u' : 'e') + '">' + (m.role === 'user' ? esc(m.content) : rich(m.content)) + '</div>';

  /* ================= TEST ================= */
  let TS = null;
  function newTest() { TS = { set: EV.testSet(), start: Date.now(), ans: {}, done: false, res: null, lang: getLang() }; Object.keys(NOTES).forEach(k => { if (k[0] === 'T') delete NOTES[k]; }); }
  function renderTest() {
    if (!TS || TS.lang !== getLang()) newTest();
    const tot = TS.set.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.pts, 0), 0);
    frame('<button class="ib" id="back" data-to="pot" aria-label="' + L('Nazaj', 'Back') + '">' + I.back + '</button><h1>' + L('Preizkusni test · skupina ', 'Practice test · group ') + String.fromCharCode(65 + (S.tests.length % 4)) + '</h1><span class="chip timer" id="tmr">0:00</span>' + e12Btn(),
      '<div class="col"><p class="muted" style="margin:16px 2px 0">' + (OSS ? L('Šest nalog kot na šolskem preverjanju, brez kalkulatorja. Skupaj ' + tot + ' točk. Vpiši odgovore, nato oddaj.', 'Six tasks like a school quiz, no calculator. ' + tot + ' points in total. Fill in the answers, then submit.') : L('Enaka zgradba kot preverjanje 7. 12. 2026, brez kalkulatorja. Skupaj ' + tot + ' točk. Vpiši odgovore, nato oddaj.', 'Same structure as the 7 Dec 2026 quiz, no calculator. ' + tot + ' points in total. Fill in the answers, then submit.')) + '</p>' +
      TS.set.map((q, qi) => '<div class="tq plate"><div class="h"><b>' + q.n + '.</b><span>' + esc(q.title) + '</span></div>' + q.parts.map((p, pi) => { const k = qi + '-' + pi; return '<div class="tp" id="tp-' + k + '"><div class="pp">' + (p.title ? '<b>' + p.title + ')</b>' : '') + '<span>' + (q.parts.length > 1 && p.type === 'factor' ? '' : rich(p.prompt)) + '</span><span class="small muted">' + p.pts + L(' t.', ' pts') + '</span></div>' + (p.q ? '<div class="q2 m">' + fmt(p.q) + '</div>' : '') + '<div class="ansT" id="ansT-' + k + '">' + ansHTML(p, k) + '</div>' + noteHTML('T' + k, false) + '<div id="tr-' + k + '"></div></div>'; }).join('') + '</div>').join('') +
      '<div id="tscore"></div><div class="acts" style="margin-top:18px"><button class="btn sec" id="tnew">' + L('Nova skupina', 'New group') + '</button><button class="btn" id="tsub">' + L('Oddaj test', 'Submit') + '</button></div><div class="pad"></div></div>');
    TS.set.forEach((q, qi) => q.parts.forEach((p, pi) => { const k = qi + '-' + pi; bindAns(p, k, $('#ansT-' + k), () => { const all = $$('.ansT input:not([disabled])'); const i = all.indexOf(document.activeElement); if (i >= 0 && all[i + 1]) all[i + 1].focus(); else if (document.activeElement) document.activeElement.blur(); }); }));
    TS.set.forEach((q, qi) => q.parts.forEach((p, pi) => bindNote('T' + qi + '-' + pi, p, TS.done)));
    $('#tnew').onclick = () => { newTest(); renderTest(); };
    $('#tsub').onclick = () => (TS.done ? (newTest(), renderTest()) : submitTest());
    const tick = () => { const s = Math.floor((Date.now() - TS.start) / 1000); const el = $('#tmr'); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    tick(); if (!TS.done) TIMER = setInterval(tick, 1000);
    if (TS.done) showTestResults();
  }
  function submitTest() {
    let pts = 0, max = 0; const res = [];
    TS.set.forEach((q, qi) => q.parts.forEach((p, pi) => {
      const k = qi + '-' + pi; max += p.pts;
      let r = grade(p, k, $('#ansT-' + k), p.type === 'yn' || p.type === 'prime' ? { yn: (TS.ans[k] || {}).yn } : {});
      if (r.err && !r.half) r = { ok: false, given: '', msg: L('Ni odgovora.', 'No answer.') };
      let got = r.ok ? p.pts : (r.half || r.part || (r.frac && r.frac > 0)) ? Math.round(p.pts * (r.frac && r.frac < 1 ? r.frac : 0.5) * 2) / 2 : 0;
      pts += got; res.push({ k, got, max: p.pts, ok: !!r.ok, part: !r.ok && got > 0, msg: r.msg, given: r.given, ch: p.ch, lvl: p.lvl });
      const s = C(p.ch); s.n++; if (r.ok) s.ok++; stamp(!!r.ok);
    }));
    TS.done = true; TS.res = { pts, max, res, sec: Math.floor((Date.now() - TS.start) / 1000) };
    S.tests.unshift({ at: Date.now(), pts, max, sec: TS.res.sec }); S.tests = S.tests.slice(0, 20);
    save(); clearInterval(TIMER); hideAcc();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    pts / max >= 0.5 ? SND.up() : SND.bad();
    showTestResults(true);
  }
  function showTestResults(fresh) {
    const R = TS.res;
    R.res.forEach(x => {
      const [qi, pi] = x.k.split('-').map(Number), p = TS.set[qi].parts[pi];
      $('#tr-' + x.k).innerHTML = '<div class="res ' + (x.ok ? 'ok' : x.part ? 'part' : 'bad') + '">' + (x.ok ? '∎ ' : x.part ? '◐ ' : '✕ ') + x.got + ' / ' + x.max + (x.msg && !x.ok ? ' · ' + rich(x.msg) : '') + '</div>' + (x.ok ? '' : '<div class="small" style="margin-top:6px">' + L('Pravilno: ', 'Correct: ') + rightHTML(p) + '</div>') + '<details style="margin-top:6px"><summary class="small" style="cursor:pointer;color:var(--B);font-weight:700">' + L('Postopek', 'Method') + '</summary><div class="steps">' + (p.steps || []).map(s => '<div>' + rich(s) + '</div>').join('') + '</div></details>';
      $$('#ansT-' + x.k + ' input, #ansT-' + x.k + ' button').forEach(e => { e.disabled = true; });
    });
    const pc = Math.round(R.pts / R.max * 100);
    const weak = [...new Set(R.res.filter(x => !x.ok).map(x => x.ch))];
    $('#tscore').innerHTML = '<div class="score"><b id="scn">' + (fresh && !reduced() ? 0 : R.pts) + '</b><span><span style="font-size:22px">/ ' + R.max + '</span><br>' + pc + L(' % točk', ' % of points') + ' · ' + Math.floor(R.sec / 60) + ' min ' + (R.sec % 60) + ' s</span></div>' +
      (weak.length ? '<p class="small muted" style="margin:14px 2px 6px">' + L('Vadi, kjer si izgubil točke:', 'Practise where you lost points:') + '</p><div class="qchips">' + weak.map(id => '<button class="chip" data-w="' + id + '">' + (BY(id).i + 1) + '. ' + esc(BY(id).name) + '</button>').join('') + '</div>' : '<p style="margin:14px 2px">' + L('Vse pravilno. Za utrditev vzemi novo skupino.', 'All correct. Take a new group to lock it in.') + '</p>') +
      (AION() ? '<div id="trev"></div><button class="btn sec w" id="tana" style="margin-top:10px"><span style="color:var(--B);display:inline-flex;width:18px">' + I.e12 + '</span>' + (OSS ? L('Analiza testa', 'Review the test') : L('Analiza testa z E12', 'Review the test with E12')) + '</button>' : '');
    if (fresh && !reduced()) { const el = $('#scn'), t0 = performance.now(); const st = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = String(Math.round(R.pts * (1 - Math.pow(1 - k, 3)) * 2) / 2); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); $('#tscore').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    $$('[data-w]').forEach(b => { b.onclick = () => go('v-' + b.dataset.w); });
    const a = $('#tana'); if (a) a.onclick = async () => {
      a.disabled = true; $('#trev').innerHTML = e12box('<span class="muted dots">' + L('Pregledujem test', 'Reviewing the test') + '</span>');
      const lines = R.res.map(x => { const [qi, pi] = x.k.split('-').map(Number), p = TS.set[qi].parts[pi]; return BY(x.ch).name + ': ' + toPlain(p.prompt) + (p.q ? ' ' + plain(p.q) : '') + ' | ' + L('dijak', 'student') + ': ' + toPlain(x.given || '–') + ' | ' + L('pravilno', 'correct') + ': ' + rightPlain(p) + ' | ' + x.got + '/' + x.max; });
      try { const d = await e12('review', { rezultat: R.pts + '/' + R.max, naloge: lines.join('\n') }); $('#trev').innerHTML = e12box(rich(d.text)); }
      catch (e) { $('#trev').innerHTML = e12box(esc(e.message)); a.disabled = false; }
    };
    TS.set.forEach((q, qi) => q.parts.forEach((p, pi) => { const key = 'T' + qi + '-' + pi; if ((NOTES[key] || []).length) { renderNote(key, p, true); const r = $('#note-' + key); if (r) r.classList.add('open'); } }));
    $('#tsub').textContent = L('Nova skupina', 'New group'); $('#tnew').style.display = 'none';
  }

  /* ================= SETTINGS ================= */
  function settings(focusKey) {
    const rows = CH().map(c => { const s = C(c.id); const acc = s.n ? Math.round(s.ok / s.n * 100) : 0; return '<div class="row"><span style="width:46%;font-size:14.5px">' + (c.i + 1) + '. ' + esc(c.name) + '</span><span class="bar"><i style="width:' + acc + '%"></i></span><span class="small muted" style="width:72px;text-align:right">' + (s.n ? acc + '% · ' + s.n : '–') + '</span></div>'; }).join('');
    const acct = U ? '<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">' + who().replace('id="who"', '') + '<div style="flex:1"><b>' + esc(U.name || L('Račun XTRSlab ID', 'XTRSlab ID account')) + '</b><div class="small muted">' + esc(U.email) + '</div></div></div>' : '';
    sheet('<h2>' + (U ? L('Profil', 'Profile') : L('Nastavitve', 'Settings')) + '</h2>' + acct + '<p class="small muted" id="syncst">' + syncLabel() + '</p>' +
      '<div class="row"><span style="flex:1">' + L('Jezik', 'Language') + '</span><div class="lang" role="group"><button data-lang="sl" class="' + (getLang() === 'sl' ? 'on' : '') + '">Slovenščina</button><button data-lang="en" class="' + (getLang() === 'en' ? 'on' : '') + '">English</button></div></div>' +
      '<div class="row"><span style="flex:1">' + L('Zvok', 'Sound') + '</span><button class="sw ' + (S.pref.sound ? 'on' : '') + '" id="snd" aria-label="' + L('Zvok', 'Sound') + '"></button></div>' +
      (OSS && window.EVKLID_AI ? EVKLID_AI.settingsHTML() : '') +
      '<h3>' + L('Natančnost po propozicijah', 'Accuracy by proposition') + '</h3>' + rows +
      '<h3>' + L('Zadnje napake', 'Recent mistakes') + '</h3>' + (S.wrong.length ? S.wrong.slice(0, 8).map(w => '<div class="row" style="display:block"><div class="small muted">' + esc(BY(w.ch) ? (BY(w.ch).i + 1) + '. ' + BY(w.ch).name : '') + '</div><div style="font-size:14.5px">' + esc(w.q) + '</div><div class="small">' + L('Ti: ', 'You: ') + esc(w.g || '–') + ' · ' + L('Pravilno: ', 'Correct: ') + esc(w.a) + '</div></div>').join('') : '<p class="small muted">' + L('Še nobene.', 'None yet.') + '</p>') +
      '<div class="acts">' + (U ? '<a class="btn sec" href="' + XID.ACCOUNT + '" target="_blank" rel="noopener">' + L('Račun XTRSlab ID', 'XTRSlab ID account') + '</a>' : '') + '<button class="btn sec" id="vers2">' + L('Različice', 'Versions') + '</button></div>' +
      '<div class="acts"><button class="btn ghost" id="reset">' + L('Ponastavi napredek', 'Reset progress') + '</button>' + (U ? '<button class="btn ghost" id="out">' + L('Odjava', 'Sign out') + '</button>' : '') + '</div>', (d, close) => {
      $('#snd', d).onclick = e => { S.pref.sound = !S.pref.sound; e.currentTarget.classList.toggle('on', S.pref.sound); save(); };
      $$('[data-lang]', d).forEach(b => { b.onclick = () => { const l = b.dataset.lang; try { localStorage.setItem('evklid-lang', l); } catch (e) { /* */ } S.pref.lang = l; save(); applyLang(l); close(); PR = null; route(); }; });
      $('#vers2', d).onclick = () => { close(); versions(); };
      const o = $('#out', d); if (o) o.onclick = async () => { await pushRemote(); await XID.signOut(); location.reload(); };
      $('#reset', d).onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const keep = S.pref; S = blank(); S.pref = keep; save(); close(); PR = null; route(); toast(L('Napredek ponastavljen', 'Progress reset')); } else { b.dataset.sure = 1; b.textContent = L('Res ponastavim? Tapni znova', 'Really reset? Tap again'); b.style.color = 'var(--R)'; } };
      if (OSS && window.EVKLID_AI) EVKLID_AI.bindSettings(d, focusKey);
    });
  }
  function versions() { sheet('<h2>' + L('Različice', 'Versions') + '</h2>' + VERS.map(v => '<div class="row" style="display:block"><b>' + v.v + '</b> <span class="small muted">' + v.d + '</span><ul style="margin:6px 0 0;padding-left:18px">' + v[getLang()].map(x => '<li class="small" style="margin:3px 0">' + esc(x) + '</li>').join('') + '</ul></div>').join('')); }

  /* ================= DEMONSTRATIONS ================= */
  const VIZ = {
    squares(el, o) {
      let a = o.a || 7, b = o.b || 3, t = 0, raf = 0;
      const hero = !!o.hero;
      const T = (id, txt, col) => '<text id="' + id + '" fill="' + col + '" font-family="Newsreader,STIX Two Text,serif" font-style="italic" font-size="' + (hero ? 22 : 18) + '" text-anchor="middle">' + txt + '</text>';
      el.innerHTML = '<svg viewBox="0 0 320 220" role="img" aria-label="' + L('Razlika kvadratov kot pravokotnik', 'Difference of squares as a rectangle') + '">' +
        (hero ? '<g class="glyph" id="cons"><circle class="d" pathLength="1" cx="160" cy="110" r="104" style="stroke:var(--hair);stroke-width:1"/><circle class="d" pathLength="1" style="--d:.2;stroke:var(--hair);stroke-width:1" cx="96" cy="110" r="64"/><path class="d" pathLength="1" style="--d:.35;stroke:var(--hair);stroke-width:1" d="M20 196H300M30 20V200"/></g>' : '') +
        '<rect id="sqB" fill="var(--R)" stroke="var(--ink)" stroke-width="1.5"/><rect id="sqR1" fill="var(--B)" stroke="var(--ink)" stroke-width="1.5"/><rect id="sqR2" fill="var(--Y)" stroke="var(--ink)" stroke-width="1.5"/>' +
        T('lA', 'a', 'var(--B)') + T('lB', 'b', 'var(--R)') + T('lS', 'a + b', 'var(--ink)') + T('lD', 'a − b', 'var(--ink)') + '</svg>' +
        (hero ? '<div class="cap"><span class="m" id="sqC"></span><span id="sqN" class="kick"></span></div>' : '<div class="out m" id="sqC"></div><div class="ctl"><label><i class="m va">a</i><input type="range" id="ra" min="3" max="10" value="' + a + '"></label><label><i class="m vb">b</i><input type="range" id="rb" min="1" max="9" value="' + b + '"></label><button class="btn sm" id="sqGo">' + L('Preoblikuj', 'Rearrange') + '</button></div>');
      const g = id => el.querySelector('#' + id);
      const set = (id, x, y, w, h) => { const r = g(id); r.setAttribute('x', x.toFixed(2)); r.setAttribute('y', y.toFixed(2)); r.setAttribute('width', Math.max(0, w).toFixed(2)); r.setAttribute('height', Math.max(0, h).toFixed(2)); };
      function draw() {
        const u = Math.min(150 / a, 260 / (a + b)), ox = (320 - (a + b * t) * u) / 2 + 6, oy = (200 - a * u) / 2 + 4, d = (a - b) * u;
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        set('sqR1', ox, oy, a * u, d);
        set('sqR2', ox + e * a * u, oy + (1 - e) * d, (1 - e) * d + e * b * u, (1 - e) * b * u + e * d);
        set('sqB', ox + d, oy + d, b * u, b * u); g('sqB').setAttribute('opacity', (1 - e).toFixed(3));
        const tx = (id, x, y, op, anc) => { const n = g(id); n.setAttribute('x', x.toFixed(1)); n.setAttribute('y', y.toFixed(1)); n.setAttribute('opacity', op.toFixed(3)); if (anc) n.setAttribute('text-anchor', anc); };
        tx('lA', ox + a * u / 2, oy - 8, 1 - e); tx('lB', ox + d + b * u / 2, oy + a * u + 20, 1 - e);
        tx('lS', ox + (a + b) * u / 2, oy + d + 22, e); tx('lD', ox - 8, oy + d / 2 + 6, e, 'end');
        const cap = g('sqC'); if (cap) cap.innerHTML = fmt(t < 0.5 ? (a * a) + ' - ' + (b * b) + ' = ' + (a * a - b * b) : '(' + a + ' - ' + b + ')(' + a + ' + ' + b + ') = ' + (a - b) * (a + b));
        const nn = g('sqN'); if (nn) nn.innerHTML = t < 0.5 ? fmt('a^2 - b^2', ab) : fmt('(a - b)(a + b)', ab);
      }
      function anim(to) { cancelAnimationFrame(raf); const from = t, t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / 1000); t = from + (to - from) * k; draw(); if (k < 1 && document.body.contains(el)) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
      draw();
      if (hero) {
        const cons = g('cons'); setTimeout(() => cons && cons.classList.add('on'), 80);
        if (!reduced()) { const loop = () => { if (!document.body.contains(el)) return; anim(t < 0.5 ? 1 : 0); setTimeout(loop, 3600); }; setTimeout(loop, 1600); }
      } else {
        const ra = g('ra'), rb = g('rb');
        const upd = () => { a = +ra.value; b = Math.min(+rb.value, a - 1); rb.value = b; draw(); };
        ra.oninput = upd; rb.oninput = upd;
        g('sqGo').onclick = () => anim(t < 0.5 ? 1 : 0);
      }
    },
    signs(el) {
      let s = '-';
      const sg = (c, k) => '<span style="display:inline-block;min-width:1.3em;text-align:center;padding:0 .12em;margin:0 .05em;border:1.5px solid var(--ink);font-family:Schibsted Grotesk,sans-serif;font-weight:800;background:' + (k === 1 ? 'var(--B);color:#fff' : k === 2 ? 'var(--R);color:#fff' : 'var(--Y);color:#141414') + '">' + c + '</span>';
      const F = x => fmt(x, ab);
      const draw = () => { const o = s === '-' ? '+' : '−', ss = s === '-' ? '−' : '+'; el.querySelector('.out').innerHTML = F('a^3') + ' ' + sg(ss, 1) + ' ' + F('b^3') + ' = (' + F('a') + ' ' + sg(ss, 1) + ' ' + F('b') + ')(' + F('a^2') + ' ' + sg(o, 2) + ' ' + F('ab') + ' ' + sg('+', 3) + ' ' + F('b^2') + ')'; };
      el.innerHTML = '<div class="out m" style="font-size:clamp(19px,5.4vw,27px);white-space:normal;line-height:1.8"></div><div class="qchips" style="justify-content:center;margin-top:10px"><span class="chip" style="background:var(--B);color:#fff;border-color:var(--ink)">' + L('isti znak', 'same sign') + '</span><span class="chip" style="background:var(--R);color:#fff;border-color:var(--ink)">' + L('nasprotni', 'opposite') + '</span><span class="chip" style="background:var(--Y);color:#141414;border-color:var(--ink)">' + L('vedno plus', 'always plus') + '</span></div><div class="ctl" style="justify-content:center"><button class="btn sm" id="sgt">' + L('Zamenjaj + in −', 'Swap + and −') + '</button></div><p class="vlab" style="margin-top:16px">' + L('Kubi do 10', 'Cubes up to 10') + '</p><div class="qchips">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => '<span class="chip"><span class="m">' + fmt(n + '^3 = ' + n ** 3) + '</span></span>').join('') + '</div>';
      draw(); el.querySelector('#sgt').onclick = () => { s = s === '-' ? '+' : '-'; draw(); };
    },
    pairs(el) {
      const draw = () => {
        let m, n; do { m = ri(-9, 9); n = ri(-9, 9); } while (!m || !n || m === -n || Math.abs(m * n) > 48 || Math.abs(m * n) < 4);
        const p = m + n, q = m * n, prs = [];
        for (let d = 1; d <= Math.abs(q); d++) if (q % d === 0 && d <= Math.abs(q / d)) { prs.push([d, q / d]); prs.push([-d, -q / d]); }
        el.innerHTML = '<div class="out m" style="font-size:26px">' + fmt(MX.polyStr(MX.P2('x^2+(' + p + ')x+(' + q + ')'))) + '</div><p class="small muted" style="text-align:center;margin:4px 0 12px">' + L('Produkt ' + q + ', vsota ' + p + '. Tapni par.', 'Product ' + q + ', sum ' + p + '. Tap a pair.') + '</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px">' + prs.map(([x, y]) => '<button class="btn sec sm" data-x="' + x + '" data-y="' + y + '"><span class="m">' + fmt(x + '*' + (y < 0 ? '(' + y + ')' : y)) + '</span></button>').join('') + '</div><div class="out" id="prr"></div><div class="ctl" style="justify-content:center"><button class="btn sm" id="prn">' + L('Nov primer', 'New example') + '</button></div>';
        $$('[data-x]', el).forEach(b => { b.onclick = () => { const x = +b.dataset.x, y = +b.dataset.y, okk = x + y === p; b.style.background = okk ? 'var(--Y)' : 'var(--badbg)'; b.style.color = okk ? '#141414' : ''; el.querySelector('#prr').innerHTML = '<span class="m">' + fmt(x + ' + ' + (y < 0 ? '(' + y + ')' : y) + ' = ' + (x + y)) + '</span> ' + (okk ? '→ <span class="m">' + fmt('(' + MX.polyStr(MX.P2('x+(' + x + ')')) + ')(' + MX.polyStr(MX.P2('x+(' + y + ')')) + ')') + '</span>' : '<span class="small muted">' + L('ni ', 'not ') + p + '</span>'); }; });
        el.querySelector('#prn').onclick = draw;
      };
      draw();
    },
    flow(el) {
      const box = (t, s, c) => '<div style="border:1.5px solid var(--ink);padding:12px;text-align:center;background:' + (c || 'var(--bg)') + '"><b style="font-size:15px">' + t + '</b>' + (s ? '<div class="small wrap-m" style="margin-top:4px">' + s + '</div>' : '') + '</div>';
      const ar = '<div style="display:flex;justify-content:center;margin:0"><svg width="14" height="22" viewBox="0 0 14 22"><path d="M7 0v18M2 13l5 6 5-6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></div>';
      el.innerHTML = box(L('1. Skupni faktor?', '1. Common factor?'), rich(L('Izpostavi ga: $6x^3-54x = 6x(x^2-9)$', 'Take it out: $6x^3-54x = 6x(x^2-9)$'))) + ar + box(L('2. Koliko členov?', '2. How many terms?')) + ar +
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">' + box('2', rich('$a^2-b^2$, $a^3±b^3$'), 'var(--acc2)') + box('3', L('Vieta', 'Vieta'), 'var(--warnbg)') + box('4', L('združevanje', 'grouping'), 'var(--badbg)') + '</div>' + ar + box(L('3. Vsak oklepaj še enkrat', '3. Every bracket again'), rich('$x^2-9 = (x-3)(x+3)$'));
    },
    blocks(el) {
      let a = 53, b = 8;
      el.innerHTML = '<div id="bk" style="display:flex;gap:0;flex-wrap:wrap;min-height:40px;border-left:1.5px solid var(--ink)"></div><div class="out m" id="bko"></div><div class="ctl"><label><i class="m">a</i><input type="range" id="ba" min="5" max="70" value="53"></label><label><i class="m">b</i><input type="range" id="bb" min="2" max="12" value="8"></label></div>';
      const draw = () => { const k = Math.floor(a / b), o = a - k * b; el.querySelector('#bk').innerHTML = Array.from({ length: k }, (_, i) => '<div style="height:36px;flex:' + b + ' 0 0;min-width:' + (b * 3) + 'px;background:' + (i % 2 ? 'var(--B)' : 'var(--acc2)') + ';color:' + (i % 2 ? '#fff' : 'var(--ink)') + ';border:1.5px solid var(--ink);border-left:0;font-size:12px;display:grid;place-items:center;font-weight:700">' + b + '</div>').join('') + (o ? '<div style="height:36px;flex:' + o + ' 0 0;min-width:' + (o * 3) + 'px;background:var(--R);color:#fff;border:1.5px solid var(--ink);border-left:0;font-size:12px;display:grid;place-items:center;font-weight:700">' + o + '</div>' : ''); el.querySelector('#bko').innerHTML = fmt(a + ' = ' + k + '*' + b + ' + ' + o) + ' <span class="small muted" style="font-family:Schibsted Grotesk,sans-serif">(' + L(k + ' celih skupin, ostanek ' + o + ' < ' + b, k + ' whole groups, remainder ' + o + ' < ' + b) + ')</span>'; };
      el.querySelector('#ba').oninput = e => { a = +e.target.value; draw(); }; el.querySelector('#bb').oninput = e => { b = +e.target.value; draw(); }; draw();
    },
    lab(el) {
      el.innerHTML = '<label class="small muted" style="display:block;margin-bottom:6px">' + L('Vpiši število in poglej kriterije', 'Type a number and watch the rules') + '</label><input type="text" id="lbn" inputmode="numeric" value="8743526" maxlength="12"><div id="lbo" style="display:grid;margin-top:10px"></div>';
      const draw = () => { const v = el.querySelector('#lbn').value.replace(/\D/g, ''); const N = +v; if (!v || !N) { el.querySelector('#lbo').innerHTML = ''; return; } el.querySelector('#lbo').innerHTML = [2, 3, 4, 5, 6, 8, 9, 10, 11, 25].map(d => '<div style="display:flex;gap:10px;align-items:flex-start;padding:8px 2px;border-bottom:1px solid var(--hair)"><b style="width:30px;flex:none;text-align:center;font-family:Newsreader,serif;font-size:18px;' + (N % d === 0 ? 'background:var(--Y);color:#141414' : 'color:var(--sub)') + '">' + d + '</b><span class="small wrap-m">' + rich(EV.why(N, d)) + '</span></div>').join(''); };
      el.querySelector('#lbn').oninput = draw; draw();
    },
    sieve(el) {
      el.innerHTML = '<label class="small muted" style="display:block;margin-bottom:6px">' + L('Ali je število praštevilo?', 'Is the number prime?') + '</label><input type="text" id="svn" inputmode="numeric" value="437" maxlength="6"><div id="svo" style="margin-top:10px"></div>';
      const draw = () => { const n = +el.querySelector('#svn').value.replace(/\D/g, ''); if (!n || n < 2) { el.querySelector('#svo').innerHTML = ''; return; } const r = Math.floor(Math.sqrt(n)); const ps = MX.primesUpTo(r); const dv = ps.find(p => n % p === 0); el.querySelector('#svo').innerHTML = '<div class="out m">' + fmt('√' + n + (r * r === n ? ' = ' + r : ' ≈ ' + dec(Math.sqrt(n), 1))) + '</div><div class="qchips" style="justify-content:center">' + (ps.length ? ps.map(p => '<span class="chip" style="' + (p === dv ? 'background:var(--R);color:#fff;border-color:var(--ink)' : dv && p > dv ? 'opacity:.35' : '') + '">' + p + '</span>').join('') : '<span class="small muted">' + L('ni praštevil do √n', 'no primes up to √n') + '</span>') + '</div><p style="text-align:center;margin:8px 0 0" class="wrap-m">' + (dv ? rich('$' + n + ' = ' + dv + '*' + n / dv + '$: ' + L('ni praštevilo', 'not prime')) : rich(L('Nobeno ne deli $' + n + '$: **je praštevilo**', 'None divides $' + n + '$: **prime**'))) + '</p>'; };
      el.querySelector('#svn').oninput = draw; draw();
    },
    euclid(el) {
      el.innerHTML = '<div class="ctl" style="margin-top:0"><label><i class="m">a</i><input type="text" id="eua" inputmode="numeric" value="252"></label><label><i class="m">b</i><input type="text" id="eub" inputmode="numeric" value="105"></label></div><div id="euo" style="display:grid;margin-top:10px"></div>';
      const draw = () => { let a = +el.querySelector('#eua').value.replace(/\D/g, ''), b = +el.querySelector('#eub').value.replace(/\D/g, ''); const o = el.querySelector('#euo'); if (!a || !b || a > 1e7 || b > 1e7) { o.innerHTML = ''; return; } if (b > a) { const x = a; a = b; b = x; } const st = MX.euclid(a, b); const D = gcd(a, b); o.innerHTML = st.map((x, i) => '<div class="m" style="padding:8px 4px;border-bottom:1px dashed var(--hair);animation:vin .3s ' + (i * 0.08) + 's both">' + fmt(x.a + ' = ' + x.k + '*' + x.b + ' + ' + x.o) + (x.o === 0 ? '' : ' <span style="display:inline-block;width:10px;height:10px;background:var(--Y);border:1px solid var(--ink);margin-left:6px"></span>') + '</div>').join('') + '<div class="out wrap-m">' + rich('$' + L('D', 'gcd') + '(' + a + ', ' + b + ') = ' + D + '$, $' + L('v', 'lcm') + ' = ' + a + '*' + b + ':' + D + ' = ' + (a / D * b) + '$') + '</div>'; };
      el.querySelector('#eua').oninput = draw; el.querySelector('#eub').oninput = draw; draw();
    },
    place(el) {
      el.innerHTML = '<div class="ctl" style="margin-top:0"><label>' + L('število', 'number') + ' <input type="text" id="pln" value="3421" maxlength="10"></label><label>' + L('osnova', 'base') + ' <input type="number" id="plb" value="5" min="2" max="16"></label></div><div id="plo" style="margin-top:12px"></div>';
      const draw = () => { const s = el.querySelector('#pln').value.toUpperCase().replace(/[^0-9A-F]/g, ''), b = Math.max(2, Math.min(16, +el.querySelector('#plb').value || 10)); const o = el.querySelector('#plo'); if (!s) { o.innerHTML = ''; return; } if (!validIn(s, b)) { o.innerHTML = '<p class="small" style="color:var(--R);text-align:center">' + L('V sestavu z osnovo ' + b + ' so samo števke od 0 do ', 'Base ' + b + ' only has the digits 0 to ') + (b <= 10 ? b - 1 : MX.toBase(b - 1, 16)) + '.</p>'; return; } const v = MX.fromBase(s, b); o.innerHTML = '<div style="display:grid;grid-template-columns:repeat(' + s.length + ',minmax(0,1fr));border:1.5px solid var(--ink)">' + s.split('').map((c, i) => { const e = s.length - 1 - i; return '<div style="padding:8px 4px;text-align:center;' + (i ? 'border-left:1.5px solid var(--ink);' : '') + 'background:' + ['var(--acc2)', 'var(--warnbg)', 'var(--badbg)'][i % 3] + '"><div style="font-family:Newsreader,serif;font-size:28px;font-weight:600">' + c + '</div><div class="m small">' + fmt(b + '^' + e) + '</div><div class="small muted">' + MX.fromBase(c, b) * b ** e + '</div></div>'; }).join('') + '</div><div class="out m">' + fmt(s + '_' + b + ' = ' + v) + '</div>'; };
      el.querySelector('#pln').oninput = draw; el.querySelector('#plb').oninput = draw; draw();
    },
  };

  /* ================= START ================= */
  function gate() {
    app.innerHTML = '<div class="gate"><div class="card"><div class="art" id="gart"></div><h1>' + L('Evklid', 'Euclid') + '</h1><p>' + L('Devet propozicij iz zvezka: od razlike kvadratov do številskih sestavov. Razlaga, vadba v zanki in test po zgledu preverjanja.', 'Nine propositions from the notes: from the difference of squares to number bases. Explanation, a practice loop and a test modelled on the quiz.') + '</p><button class="xbtn" id="xin"><img src="' + XID.LOGO + '" alt="">' + L('Nadaljuj z XTRSlab', 'Continue with XTRSlab') + '</button><p class="foot">' + L('Napredek se shrani v račun XTRSlab ID.', 'Progress is saved to your XTRSlab ID account.') + '</p></div></div>';
    $('#xin').onclick = () => XID.signIn();
    VIZ.squares($('#gart'), { a: 7, b: 3, auto: true, hero: true });
  }
  function busy(t, err) { app.innerHTML = '<div class="gate"><div class="card"><div style="width:56px;margin:0 auto">' + LOGO + '</div><h1 style="font-size:24px">' + esc(t) + (err ? '' : '<span class="dots"></span>') + '</h1>' + (err ? '<button class="xbtn" id="bk2">' + L('Nazaj', 'Back') + '</button>' : '') + '</div></div>'; const b = $('#bk2'); if (b) b.onclick = () => location.replace('/'); }
  async function start() {
    const X = typeof XID !== 'undefined' ? XID : { enabled: false };
    if (X.enabled && X.handleCallback((m, e) => busy(L(m === 'Prijavljam z XTRSlab' ? m : 'Prijava ni uspela. Poskusi znova.', m === 'Prijavljam z XTRSlab' ? 'Signing in with XTRSlab' : 'Sign-in failed. Please try again.'), e))) return;
    if (X.enabled) {
      U = XID.user();
      if (!U) { gate(); return; }
      load(); if (S.pref.lang && S.pref.lang !== getLang()) { try { if (!localStorage.getItem('evklid-lang')) applyLang(S.pref.lang); } catch (e) { /* */ } } route();
      try { const remote = await XID.loadProgress(); const m = merge(S, remote); const changed = JSON.stringify(m) !== JSON.stringify(S); S = m; save(false); SYNC = 'ok'; if (changed && !/^#v-|^#test/.test(location.hash)) route(); if (!remote || m.t > (remote.t || 0)) pushRemote(); }
      catch (e) { SYNC = 'err'; if (!XID.user()) { U = null; gate(); return; } }
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && syncT) pushRemote(); });
    } else { load(); route(); }
  }
  if (/[?&]debug=1/.test(location.search)) window.EVKLID_DEBUG = { pr: () => PR, gd: GD };
  start();
})();

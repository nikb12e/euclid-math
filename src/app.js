/* Euclid 1.1: user interface (home, theory, practice loop, test, settings, AI tutor). Design language: Byrne's Euclid (1847). */
(() => {
  'use strict';
  const { L, setLang, getLang, esc, fmt, rich, checkFactor, parse, isPrime, factStr, validIn, gcd, ri, plain, dec } = MX;
  const VER = '1.1';
  const VERS = [
    { v: '1.1', d: '13. 12. 2026', sl: ['Prva odprtokodna različica: devet poglavij, vadba v zanki s stopnjami 1 do 5, vadbeni test', 'Oblikovni jezik po Byrnovih Elementih, sistemska tipkovnica z vrstico simbolov', 'Angleščina in slovenščina', 'Tutor z lastnim ključem API (OpenRouter, Anthropic ali OpenAI)'], en: ['First open source release: nine chapters, practice loop with levels 1 to 5, practice test', "Design language after Byrne's Euclid, the phone's own keyboard with a symbol bar", 'English and Slovenian', 'AI tutor with your own API key (OpenRouter, Anthropic or OpenAI)'] },
  ];
  const OSS = !!window.EVKLID_OSS;
  const TEST_DAY = window.EVKLID_TEST_DAY || (OSS ? '' : '2026-12-14');
  const AIN = OSS ? L('AI tutor', 'AI tutor') : 'E12 Intelligence';
  const app = document.getElementById('app');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const ab = { ab: true };
  const RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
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
  const I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    e12: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  };
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="3" fill="#141414"/><path d="M6 6h20v11h-9v9H6z" fill="#1d52c9"/><rect x="17" y="17" width="9" height="9" fill="#d8342a"/><circle cx="26" cy="6" r="2.6" fill="#f2b22a"/></svg>';
  const GLY = {
    rk: '<path class="f" style="fill:var(--B)" d="M8 8h40v22H30v18H8z"/><rect class="f" style="fill:var(--R)" x="30" y="30" width="18" height="18"/><rect class="d" pathLength="1" x="8" y="8" width="40" height="40"/><path class="d" pathLength="1" style="--d:.15" d="M30 48V30h18"/>',
    kb: '<path class="f" style="fill:var(--Y)" d="M28 7l19 10-19 10L9 17z"/><path class="f" style="fill:var(--R)" d="M9 17l19 10v21L9 38z"/><path class="f" style="fill:var(--B)" d="M47 17L28 27v21l19-10z"/><path class="d" pathLength="1" d="M28 7l19 10v21L28 48 9 38V17zM9 17l19 10 19-10M28 27v21"/>',
    vi: '<circle class="f" style="fill:var(--B)" cx="21" cy="28" r="14"/><circle class="f" style="fill:var(--R)" cx="35" cy="28" r="14"/><path class="f" style="fill:var(--Y)" d="M28 15.9A14 14 0 0 1 28 40.1A14 14 0 0 1 28 15.9z"/><circle class="d" pathLength="1" cx="21" cy="28" r="14"/><circle class="d" pathLength="1" style="--d:.15" cx="35" cy="28" r="14"/>',
    mx: '<path class="f" style="fill:var(--Y)" d="M28 7L28 34 9 47z"/><path class="f" style="fill:var(--R)" d="M28 7L47 47 28 34z"/><path class="f" style="fill:var(--B)" d="M9 47L28 34 47 47z"/><path class="d" pathLength="1" d="M28 7L47 47H9zM28 7v27M9 47l19-13 19 13"/>',
    de: '<rect class="f" style="fill:var(--B)" x="6" y="21" width="10" height="14"/><rect class="f" style="fill:var(--B);opacity:.7" x="17" y="21" width="10" height="14"/><rect class="f" style="fill:var(--B)" x="28" y="21" width="10" height="14"/><rect class="f" style="fill:var(--R)" x="39" y="21" width="11" height="14"/><path class="d" pathLength="1" d="M6 21h44v14H6zM16 21v14M27 21v14M38 21v14M6 41v4h32v-4"/>',
    dj: '<g class="f">' + [0, 1, 2].map(r => [0, 1, 2].map(c => '<circle cx="' + (14 + c * 14) + '" cy="' + (14 + r * 14) + '" r="5" style="fill:' + ((r + c) % 2 === 0 ? 'var(--Y)' : 'var(--bg)') + '"/>').join('')).join('') + '</g><path class="d" pathLength="1" d="M7 7h42v42H7z"/><g class="d" pathLength="1">' + '</g>',
    pr: '<g class="f">' + Array.from({ length: 16 }, (_, i) => { const n = i + 1, x = 7 + (i % 4) * 11, y = 7 + Math.floor(i / 4) * 11; return '<rect x="' + x + '" y="' + y + '" width="9" height="9" style="fill:' + ([2, 3, 5, 7, 11, 13].includes(n) ? 'var(--R)' : 'var(--hair)') + '"/>'; }).join('') + '</g><path class="d" pathLength="1" d="M5 5h46v46H5z"/>',
    dv: '<rect class="f" style="fill:var(--B)" x="6" y="14" width="28" height="28"/><rect class="f" style="fill:var(--Y)" x="34" y="14" width="16" height="16"/><rect class="f" style="fill:var(--R)" x="34" y="30" width="12" height="12"/><rect class="f" style="fill:var(--Y);opacity:.6" x="46" y="30" width="4" height="12"/><path class="d" pathLength="1" d="M6 14h44v28H6zM34 14v28M34 30h16M46 30v12"/>',
    se: '<rect class="f" style="fill:var(--Y)" x="6" y="40" width="7" height="7"/><rect class="f" style="fill:var(--R)" x="15" y="33" width="14" height="14"/><rect class="f" style="fill:var(--B)" x="31" y="21" width="21" height="26"/><path class="d" pathLength="1" d="M6 40h7v7H6zM15 33h14v14H15zM31 21h21v26H31zM4 49h50"/>',
  };
  const glyph = (id, cls) => '<svg class="glyph ' + (cls || '') + '" viewBox="0 0 56 56" aria-hidden="true">' + GLY[id] + '</svg>';
  let GIO = null;
  function drawGlyphs(root) {
    const gs = $$('.glyph', root);
    if (reduced() || !('IntersectionObserver' in window)) { gs.forEach(g => g.classList.add('on')); return; }
    if (GIO) GIO.disconnect();
    GIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); GIO.unobserve(e.target); } }), { threshold: 0.3 });
    gs.forEach((g, i) => { g.style.setProperty('--d', (i % 5) * 0.08); GIO.observe(g); });
  }

  /* ---------- polygons (levels) ---------- */
  const SIDES = [3, 4, 5, 6, 0], LCOL = ['var(--Y)', 'var(--R)', 'var(--B)', 'var(--Y)', 'var(--R)'];
  function polyPts(n, r, cx, cy, N) {
    N = N || 60; const pts = [];
    if (!n) { for (let i = 0; i < N; i++) { const t = -Math.PI / 2 + i / N * 2 * Math.PI; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return pts; }
    const a0 = n === 4 ? -Math.PI * 3 / 4 : -Math.PI / 2, rr = n === 4 ? r * 0.92 : r;
    const V = []; for (let i = 0; i < n; i++) { const t = a0 + i / n * 2 * Math.PI; V.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); }
    for (let i = 0; i < N; i++) { const f = i / N * n, k = Math.floor(f), u = f - k, A = V[k], B = V[(k + 1) % n]; pts.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]); }
    return pts;
  }
  const polyD = pts => 'M' + pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join('L') + 'Z';
  const lvPath = (l, r, c) => polyD(polyPts(SIDES[l - 1], r, c, c + (SIDES[l - 1] === 3 ? r * 0.12 : 0)));
  const lvIcon = (l, fill) => '<svg viewBox="0 0 30 30"><path d="' + lvPath(l, 12, 15) + '" style="fill:' + (fill ? LCOL[l - 1] : 'none') + '"/></svg>';
  function morph(el, from, to, cb) {
    const r = 26, c = 30;
    if (reduced()) { el.setAttribute('d', lvPath(to, r, c)); el.style.fill = LCOL[to - 1]; return cb && cb(); }
    const A = polyPts(SIDES[from - 1], r, c, c + (SIDES[from - 1] === 3 ? r * 0.12 : 0)), B = polyPts(SIDES[to - 1], r, c, c + (SIDES[to - 1] === 3 ? r * 0.12 : 0));
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 850), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; el.setAttribute('d', polyD(A.map((p, i) => [p[0] + (B[i][0] - p[0]) * e, p[1] + (B[i][1] - p[1]) * e]))); if (k < 1) requestAnimationFrame(step); else { el.style.fill = LCOL[to - 1]; if (cb) cb(); } };
    requestAnimationFrame(step);
  }
  const lvName = l => L('Stopnja ', 'Level ') + RN[l - 1];
  const lvShape = l => [L('trikotnik', 'triangle'), L('kvadrat', 'square'), L('petkotnik', 'pentagon'), L('šestkotnik', 'hexagon'), L('krog', 'circle')][l - 1];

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
  const SND = { ok: () => tone([659.3, 987.8], 'sine', 0.32, 0.045), bad: () => tone([196, 146.8], 'triangle', 0.24, 0.04), up: () => tone([523.3, 659.3, 784, 1046.5], 'sine', 0.42, 0.04, 0.09) };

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
  const e12Btn = () => (AION() ? '<button class="ib" id="e12btn" aria-label="' + (OSS ? L('Vprašaj tutorja', 'Ask the tutor') : L('Vprašaj E12', 'Ask E12')) + '" style="color:var(--B)">' + I.e12 + '</button>' : '');

  /* ================= HOME ================= */
  function chRow(c) {
    const s = C(c.id), l = s.n ? s.mx : 0;
    return '<button class="chr" data-ch="' + c.id + '"><span class="rn">' + RN[c.i] + '</span><span class="gl">' + glyph(c.id) + '</span><span class="t"><b>' + esc(c.name) + '</b><span>' + rich(c.f) + '</span></span><span class="lvp" title="' + (l ? lvName(l) : '') + '">' + (l ? '<svg viewBox="0 0 34 34"><path d="' + lvPath(l, 13, 17) + '" style="fill:' + LCOL[l - 1] + ';stroke:var(--ink);stroke-width:1.4"/></svg>' : '<svg viewBox="0 0 34 34"><path d="' + lvPath(1, 13, 17) + '" style="fill:none;stroke:var(--hair);stroke-width:1.4;stroke-dasharray:3 3"/></svg>') + '</span></button>';
  }
  function testBadge() {
    const d = today(); if (!TEST_DAY) return '<span class="kick">' + L('Elementi za test', 'Elements for the test') + '</span>'; if (d === TEST_DAY) return '<span class="chip y">' + L('Test je danes', 'Test day') + '</span>';
    const k = Math.round((new Date(TEST_DAY + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5);
    return k === 1 ? '<span class="chip y">' + L('Test je jutri', 'Test tomorrow') + '</span>' : k > 1 && k < 8 ? '<span class="chip y">' + L('Test čez ' + k + ' dni', 'Test in ' + k + ' days') + '</span>' : '<span class="kick">' + L('Elementi za test', 'Elements for the test') + '</span>';
  }
  function renderHome() {
    const last = S.last && BY(S.last) ? BY(S.last) : CH()[0];
    const days = S.days[today()] || 0, acc = S.tot ? Math.round(S.ok / S.tot * 100) + '%' : '–';
    const lastT = S.tests[0];
    frame('<div class="brand">' + LOGO + '<span>' + L('Evklid', 'Euclid') + '</span></div>' + e12Btn() + who(),
      '<section class="hero"><div>' + testBadge() + '<h2>' + L('Devet <em>propozicij</em> do testa.', 'Nine <em>propositions</em> to the test.') + '</h2><p>' + L('Izberi pravilo, poglej, kako deluje, in ga vadi v zanki. Naloge postajajo težje in se mešajo z drugimi pravili, napake se vrnejo.', 'Pick a rule, see how it works and practise it in a loop. Tasks get harder and mix with other rules, mistakes come back.') + '</p><div class="cta"><button class="btn" id="cont">' + L('Nadaljuj', 'Continue') + ': ' + RN[last.i] + '. ' + esc(last.name) + I.next + '</button><button class="btn sec" id="totest">' + L('Test', 'Test') + '</button></div></div><div class="art" id="heroart"></div></section>' +
      '<div class="book"><b>' + L('Knjiga I', 'Book I') + '</b><span>' + L('Razstavljanje', 'Factoring') + '</span></div><div class="toc">' + CH().filter(c => c.g === 1).map(chRow).join('') + '</div>' +
      '<div class="book"><b>' + L('Knjiga II', 'Book II') + '</b><span>' + L('Števila', 'Numbers') + '</span></div><div class="toc">' + CH().filter(c => c.g === 2).map(chRow).join('') + '</div>' +
      '<button class="testcard" id="testc"><span class="qed"></span><span><b>' + (OSS ? L('Vadbeni test', 'Practice test') : L('Test kot preverjanje 7. 12.', 'Test like the 7 Dec quiz')) + '</b><span class="s">' + (lastT ? L('Zadnjič ', 'Last time ') + lastT.pts + ' / ' + lastT.max + L(' točk', ' points') : L('6 nalog, enaka zgradba, nove številke, točkovanje', '6 tasks, same structure, new numbers, scored')) + '</span></span><span class="go">' + I.next + '</span></button>' +
      '<div class="stats"><div class="stat"><b>' + days + '</b><span>' + L('danes', 'today') + '</span></div><div class="stat"><b>' + S.tot + '</b><span>' + L('skupaj rešenih', 'solved in total') + '</span></div><div class="stat"><b>' + acc + '</b><span>' + L('natančnost', 'accuracy') + '</span></div><div class="stat"><b>' + CH().filter(c => C(c.id).mx >= 5).length + '/9</b><span>' + L('do kroga', 'reached the circle') + '</span></div></div>' +
      '<p class="foot2">' + L('Evklid', 'Euclid') + ' ' + VER + ' · ' + L('iz zapiskov matematike, 1. letnik', 'from first-year maths notes') + ' · <button id="vers">' + L('različice', 'versions') + '</button>' + (OSS ? '' : ' · XTRSlab') + '</p>');
    $$('.chr').forEach(b => { b.onclick = () => { const s = C(b.dataset.ch); go((s.n ? 'v-' : 'p-') + b.dataset.ch); }; });
    $('#cont').onclick = () => { const s = C(last.id); go((s.n ? 'v-' : 'p-') + last.id); };
    $('#totest').onclick = $('#testc').onclick = () => go('test');
    $('#vers').onclick = () => versions();
    VIZ.squares($('#heroart'), { a: 7, b: 3, auto: true, hero: true });
    drawGlyphs(app);
  }

  /* ================= CHAPTER ================= */
  let PR = null;
  function renderChapter(id, tab) {
    const c = BY(id);
    frame('<button class="ib" id="back" data-to="pot" aria-label="' + L('Nazaj', 'Back') + '">' + I.back + '</button><h1><em>' + RN[c.i] + '.</em>' + esc(c.name) + '</h1>' + e12Btn(),
      '<div class="col"><div class="seg"><button data-t="pravilo" class="' + (tab === 'pravilo' ? 'on' : '') + '">' + L('Pravilo', 'Rule') + '</button><button data-t="vadba" class="' + (tab === 'vadba' ? 'on' : '') + '">' + L('Vadba', 'Practice') + '</button></div><div id="tab"></div></div>');
    $$('.seg button').forEach(b => { b.onclick = () => go((b.dataset.t === 'vadba' ? 'v-' : 'p-') + id); });
    if (tab === 'pravilo') theory(c); else practice(c);
  }
  function theory(c) {
    const s = C(c.id); s.th = 1; save(false);
    const T = $('#tab');
    T.innerHTML = '<div class="prop"><span class="gl">' + glyph(c.id) + '</span><div><span class="kick">' + L('Propozicija ', 'Proposition ') + RN[c.i] + '</span><b>' + esc(c.name) + '</b></div></div>' +
      '<div class="rule plate">' + c.rule.map(r => '<div class="f' + (/^\$[^$]*\$$/.test(r) ? '' : ' tx') + '">' + rich(r, ab) + '</div>').join('') + '</div>' +
      '<div class="viz plate"><p class="vlab">' + L('Demonstracija', 'Demonstration') + '</p><div id="viz"></div></div>' +
      '<div class="blk"><h3><em>i.</em>' + L('Kdaj', 'When') + '</h3><ul>' + c.when.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul>' +
      '<h3><em>ii.</em>' + L('Postopek', 'Method') + '</h3><ol>' + c.how.map(x => '<li><span>' + rich(x) + '</span></li>').join('') + '</ol>' +
      '<h3><em>iii.</em>' + L('Primeri iz zvezka', 'Examples from the notes') + '</h3><div class="exs">' + c.ex.map((e, i) => '<div class="ex plate" data-i="' + i + '" data-k="0" role="button" tabindex="0"><div class="q m">' + fmt(e.q) + '</div><div class="st"></div><div class="more">' + L('Pokaži korak', 'Show a step') + '</div></div>').join('') + '</div>' +
      '<h3><em>iv.</em>' + L('Pasti', 'Pitfalls') + '</h3><ul class="trap">' + c.traps.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul></div>' +
      '<div class="stick"><button class="btn w" id="govadba">' + L('Začni vadbo', 'Start practising') + I.next + '</button></div>';
    $$('.ex', T).forEach(el => {
      const step = () => {
        const e = c.ex[+el.dataset.i]; let k = +el.dataset.k;
        if (k >= e.s.length) { k = 0; $('.st', el).innerHTML = ''; }
        else { $('.st', el).insertAdjacentHTML('beforeend', '<div>' + rich(e.s[k]) + '</div>'); k++; }
        el.dataset.k = k; $('.more', el).textContent = k >= e.s.length ? L('Znova', 'Again') : L('Naslednji korak', 'Next step');
      };
      el.onclick = step; el.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); step(); } };
    });
    $('#govadba').onclick = () => go('v-' + c.id);
    VIZ[c.viz]($('#viz'), {});
    drawGlyphs(T);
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
    else { let l = s.l; if (s.l === 5 && s.st >= 3 && Math.random() < 0.3) l = 4; t = EV.make(PR.id, l); }
    Object.assign(PR, { t, done: false, part: 0, hint: 0, pick: null });
    drawPractice(noFocus);
  }
  function headHTML(s) {
    return '<div class="ph"><svg class="lvbig" viewBox="0 0 60 60" aria-hidden="true"><path id="lvp" d="' + lvPath(s.l, 26, 30) + '" style="fill:' + LCOL[s.l - 1] + '"/></svg><div class="lvinfo"><b id="lvn">' + lvName(s.l) + '</b><span>' + L('3 pravilne zapored: nova stranica', '3 in a row: one more side') + '</span><div class="qeds">' + [0, 1, 2].map(i => '<i class="' + (i < Math.min(3, s.st) ? 'on' : '') + '"></i>').join('') + '</div></div>' +
      '<div class="lv" role="group" aria-label="' + L('Izberi stopnjo', 'Choose a level') + '">' + [1, 2, 3, 4, 5].map(l => '<button data-l="' + l + '" class="' + (l === s.l ? 'on' : '') + (l === s.mx + 1 && s.mx < 5 ? ' rec' : '') + '" aria-label="' + lvName(l) + ', ' + lvShape(l) + '">' + lvIcon(l, false) + '</button>').join('') + '</div></div>';
  }
  function drawPractice(noFocus) {
    const s = C(PR.id), t = PR.t, T = $('#tab');
    const acc = s.n ? Math.round(s.ok / s.n * 100) + '%' : '';
    T.innerHTML = headHTML(s) +
      '<div class="task plate" id="task"><span class="tag' + (t.retry ? ' re' : '') + '">' + (t.retry ? L('ponovitev', 'retry') : L('naloga ', 'task ') + PR.k) + '</span><div class="p">' + rich(t.prompt) + '</div>' + (t.q ? '<div class="q m">' + fmt(t.q) + '</div>' : '') +
      '<div class="ans" id="ans">' + ansHTML(t, 'p') + '</div><div id="pmsg"></div>' +
      '<div class="acts" id="acts">' + actsHTML(t) + '</div></div><div id="fb"></div>' +
      '<p class="cnt" style="margin:14px 4px">' + (s.n ? L('Rešenih ', 'Solved ') + s.n + ' · ' + acc + L(' pravilnih', ' correct') : L('Odgovor vpiši s tipkovnico. Potence: ^ ali ² ³ v vrstici nad tipkovnico.', 'Type the answer. Powers: ^ or ² ³ from the bar above the keyboard.')) + '</p><div class="pad"></div>';
    $$('.lv button', T).forEach(b => { b.onclick = () => { const nl = +b.dataset.l; if (nl === s.l) return; const old = s.l; s.l = nl; s.st = 0; s.wr = 0; save(); PR.q = []; morph($('#lvp'), old, nl); $('#lvn').textContent = lvName(nl); $$('.lv button').forEach(x => x.classList.toggle('on', +x.dataset.l === nl)); setTimeout(() => nextTask(true), 380); }; });
    bindAns(t, 'p', $('#ans'), () => check());
    const ha = $('#hint'); if (ha) ha.onclick = showHint;
    const nd = $('#nodo'); if (nd) nd.onclick = () => check({ none: true });
    const ch = $('#chk'); if (ch) ch.onclick = () => check();
    if (!noFocus) focusFirst($('#ans'));
  }
  function actsHTML(t) {
    if (t.type === 'yn' || t.type === 'prime') return '<button class="btn sec sm" id="hint">' + L('Namig', 'Hint') + '</button>';
    return '<button class="btn sec" id="hint">' + L('Namig', 'Hint') + '</button>' + (t.type === 'factor' ? '<button class="btn sec" id="nodo">' + L('Ne da se', 'Cannot') + '</button>' : '') + (t.type === 'set' ? '<button class="btn sec" id="nodo">' + L('Ni rešitve', 'No solution') + '</button>' : '') + '<button class="btn" id="chk">' + L('Preveri', 'Check') + '</button>';
  }
  function showHint() {
    const t = PR.t; if (PR.done) return;
    const list = (t.hint || []).concat((t.steps || []).slice(0, 1));
    if (PR.hint >= list.length) { msg(L('Več namigov ni. Poskusi ali preveri.', 'No more hints. Try, or check.')); return; }
    PR.hint++;
    $('#pmsg').innerHTML = '<div class="msg">' + list.slice(0, PR.hint).map(x => rich(x)).join('<br>') + '</div>';
  }
  const msg = (m, el) => { (el || $('#pmsg')).innerHTML = '<div class="msg">' + rich(m) + '</div>'; };

  /* ---------- inputs: system keyboard + symbol bar ---------- */
  const IA = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
  const IM = { alg: 'text', num: 'numeric', set: 'numeric', fact: 'numeric', b: 'numeric', bx: 'text' };
  function inp(id, k, kp, ph, label, last) { const im = kp[0] === 'b' ? (+kp.slice(1) > 10 ? IM.bx : IM.b) : IM[kp]; return '<input id="' + id + '" data-k="' + k + '" data-kp="' + kp + '" inputmode="' + im + '" enterkeyhint="' + (last ? 'go' : 'next') + '" ' + IA + ' placeholder="' + esc(ph) + '" aria-label="' + esc(label) + '">'; }
  function ansHTML(t, k) {
    switch (t.type) {
      case 'factor': return '<div class="fld">' + inp('in-' + k, k, 'alg', L('razstavljen izraz', 'factored form'), L('Odgovor', 'Answer'), 1) + '</div><div class="pv m" id="pv-' + k + '"></div>';
      case 'num': return '<div class="flds">' + t.fields.map((f, i) => '<div class="fld">' + (f.l ? '<label>' + esc(f.l) + ' =</label>' : '') + inp('in-' + k + '-' + i, k, 'num', L('število', 'number'), f.l || L('odgovor', 'answer'), i === t.fields.length - 1) + '</div>').join('') + '</div>';
      case 'set': return '<div class="fld"><label>x =</label>' + inp('in-' + k, k, 'set', L('npr. 3 ali 2, 8', 'e.g. 3 or 2, 8'), L('Števke', 'Digits'), 1) + '</div>';
      case 'base': return '<div class="fld">' + inp('in-' + k, k, 'b' + t.b, L('števke', 'digits'), L('Zapis', 'Digits'), 1) + '<label class="m" style="font-style:normal">' + fmt('_' + t.b) + '</label></div>';
      case 'fact': return '<div class="fld"><label class="m" style="font-style:normal">' + t.n + ' =</label>' + inp('in-' + k, k, 'fact', L('npr. 2^2·3·7', 'e.g. 2^2·3·7'), L('Razcep', 'Factorization'), 1) + '</div><div class="pv m" id="pv-' + k + '"></div>';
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
      el.addEventListener('input', () => { const pv = document.getElementById('pv-' + k); if (pv && (el.dataset.kp === 'alg' || el.dataset.kp === 'fact')) { try { pv.innerHTML = el.value ? fmt(MX.norm(el.value)) : ''; } catch (e) { pv.textContent = ''; } } });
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
  const ACCK = { alg: ['(', ')', '²', '³', '^', '−', '+'], num: ['−'], set: [',', '−'], fact: ['·', '^', '²', '³'], bx: ['A', 'B', 'C', 'D', 'E', 'F'] };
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
  const SEAL = () => '<svg class="seal" viewBox="0 0 70 70" aria-hidden="true"><circle class="rip" cx="35" cy="35" r="22"/><circle class="rip r2" cx="35" cy="35" r="22"/><circle class="rip r3" cx="35" cy="35" r="22"/><circle class="disc" cx="35" cy="35" r="22"/><rect class="sq" x="29" y="22" width="12" height="12"/><text x="35" y="47" text-anchor="middle">Q.E.D.</text></svg>';
  const XMARK = '<svg class="xmark" viewBox="0 0 70 70" aria-hidden="true"><rect x="13" y="13" width="44" height="44"/><line pathLength="1" x1="22" y1="22" x2="48" y2="48"/><line pathLength="1" x1="48" y1="22" x2="22" y2="48"/></svg>';
  const PRAISE = () => [L('Pravilno', 'Correct'), L('Točno tako', 'Exactly'), L('Dokazano', 'Proven'), L('Čisto', 'Clean'), L('Tako je', 'That is it')];
  function check(extra) {
    if (PR.done) return nextTask();
    const t = PR.t, s = C(PR.id);
    const r = grade(t, 'p', $('#ans'), extra);
    if (r.err) { msg(r.err); return; }
    if (r.part && !PR.part) { PR.part = 1; msg(r.msg); return; }
    PR.done = true; hideAcc();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const ok = !!r.ok;
    s.n++; if (ok) s.ok++; s.h = (s.h || []).concat(ok ? 1 : 0).slice(-30); stamp(ok);
    let up = 0, down = 0; const old = s.l;
    if (ok) { s.wr = 0; if (!PR.hint) s.st++; if (s.st >= 3 && s.l < 5 && !t.retry) { s.l++; s.st = 0; up = 1; if (s.l > s.mx) s.mx = s.l; } if (s.l === 5 && s.mx < 5) s.mx = 5; }
    else { s.st = 0; s.wr++; if (s.wr >= 2 && s.l > 1) { s.l--; s.wr = 0; down = 1; } PR.q.push({ v: t.v, l: t.lvl, due: PR.k + 2 }); S.wrong.unshift({ ch: PR.id, l: t.lvl, q: (t.prompt ? toPlain(t.prompt) + ' ' : '') + (t.q ? plain(t.q) : ''), a: toPlain(rightPlain(t)), g: toPlain(r.given || ''), at: Date.now() }); S.wrong = S.wrong.slice(0, 40); }
    if (s.mx < s.l) s.mx = s.l;
    save();
    ok ? SND.ok() : SND.bad();
    $$('.qeds i').forEach((x, i) => x.classList.toggle('on', i < Math.min(3, up ? 3 : s.st)));
    if (up) setTimeout(() => {
      SND.up(); const p = $('#lvp');
      if (p) { morph(p, old, s.l); const bb = p.getBoundingClientRect(); burst(bb.left + bb.width / 2, bb.top + bb.height / 2); $('#lvn').textContent = lvName(s.l); $$('.lv button').forEach(x => x.classList.toggle('on', +x.dataset.l === s.l)); setTimeout(() => $$('.qeds i').forEach(x => x.classList.remove('on')), 900); }
      toast('<svg viewBox="0 0 30 30"><path d="' + lvPath(s.l, 12, 15) + '" style="fill:' + LCOL[s.l - 1] + ';stroke:var(--bg);stroke-width:1.4"/></svg>' + lvName(s.l) + ': ' + lvShape(s.l));
    }, 450);
    if (down) { const p = $('#lvp'); if (p) morph(p, old, s.l); $('#lvn').textContent = lvName(s.l); $$('.lv button').forEach(x => x.classList.toggle('on', +x.dataset.l === s.l)); toast(L('Nazaj na ', 'Back to ') + lvName(s.l).toLowerCase() + L(': utrdi osnovo', ': firm up the basics')); }
    $$('#ans input, #ans button').forEach(e => { e.disabled = true; });
    $('#pmsg').innerHTML = '';
    if (!ok) {
      const task = $('#task'); task.classList.remove('shake'); void task.offsetWidth; task.classList.add('shake');
      const fld = $('#ans .fld'); if (fld) fld.insertAdjacentHTML('afterend', '<svg class="strike" viewBox="0 0 100 58" preserveAspectRatio="none"><line pathLength="1" x1="2" y1="44" x2="98" y2="14"/></svg>');
    }
    const showSteps = !ok || (t.type === 'factor' && t.hideRule);
    $('#fb').innerHTML = '<div class="fb plate ' + (ok ? 'ok' : r.part ? 'part' : 'bad') + '"><div class="hd">' + (ok ? SEAL() : XMARK) + '<h3>' + (ok ? PRAISE()[ri(0, 4)] : r.part ? L('Skoraj', 'Almost') : L('Ni pravilno', 'Not quite')) + '<small>' + (ok ? 'quod erat demonstrandum' : L('poglej postopek', 'see the method')) + '</small></h3></div>' +
      (r.msg && !ok ? '<div class="right">' + rich(r.msg) + '</div>' : '') +
      (!ok ? '<div class="right">' + L('Pravilno: ', 'Correct: ') + rightHTML(t) + '</div>' : '') +
      (t.rule ? '<div class="right muted small">' + L('Pravilo: ', 'Rule: ') + esc(t.rule) + '</div>' : '') +
      '<div class="steps" id="steps" ' + (showSteps ? '' : 'hidden') + '>' + (t.steps || []).map((x, i) => '<div style="animation-delay:' + (0.1 + i * 0.07) + 's">' + rich(x) + '</div>').join('') + '</div>' +
      '<div id="e12out"></div>' +
      '<div class="acts">' + (showSteps ? '' : '<button class="btn sec" id="shst">' + L('Postopek', 'Method') + '</button>') + (AION() ? '<button class="btn sec" id="why"><span style="color:var(--B);display:inline-flex;width:18px">' + I.e12 + '</span>' + (ok ? L('Razloži', 'Explain') : L('Zakaj?', 'Why?')) + '</button>' : '') + '<button class="btn" id="nxt">' + L('Naprej', 'Next') + I.next + '</button></div></div>';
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
    sheet('<h2><span style="color:var(--B);display:inline-flex;width:22px;vertical-align:-2px">' + I.e12 + '</span> ' + (OSS ? L('Vprašaj tutorja', 'Ask the tutor') : L('Vprašaj E12', 'Ask E12')) + '</h2><p class="small muted" style="margin:-6px 0 8px">' + (c ? RN[c.i] + '. ' + esc(c.name) + (t ? L(' · trenutna naloga', ' · current task') : '') : L('Matematika', 'Maths')) + '</p><div class="qchips">' + chips.map(x => '<button class="chip" data-q="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div><div class="chat" id="chat">' + CHAT.map(bub).join('') + '</div><form class="cin" id="cform"><input id="cq" placeholder="' + L('Vprašaj o snovi ali nalogi', 'Ask about the topic or the task') + '" autocomplete="off" enterkeyhint="send"><button class="btn sm" type="submit">' + L('Pošlji', 'Send') + '</button></form>', d => {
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
  function newTest() { TS = { set: EV.testSet(), start: Date.now(), ans: {}, done: false, res: null, lang: getLang() }; }
  function renderTest() {
    if (!TS || TS.lang !== getLang()) newTest();
    const tot = TS.set.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.pts, 0), 0);
    frame('<button class="ib" id="back" data-to="pot" aria-label="' + L('Nazaj', 'Back') + '">' + I.back + '</button><h1><em>Q.E.D.</em>' + L('Test · skupina ', 'Test · group ') + String.fromCharCode(65 + (S.tests.length % 4)) + '</h1><span class="chip timer" id="tmr">0:00</span>' + e12Btn(),
      '<div class="col"><p class="muted" style="margin:16px 2px 0">' + (OSS ? L('Šest nalog kot na šolskem preverjanju, brez kalkulatorja. Skupaj ' + tot + ' točk. Vpiši odgovore, nato oddaj.', 'Six tasks like a school quiz, no calculator. ' + tot + ' points in total. Fill in the answers, then submit.') : L('Enaka zgradba kot preverjanje 7. 12. 2026, brez kalkulatorja. Skupaj ' + tot + ' točk. Vpiši odgovore, nato oddaj.', 'Same structure as the 7 Dec 2026 quiz, no calculator. ' + tot + ' points in total. Fill in the answers, then submit.')) + '</p>' +
      TS.set.map((q, qi) => '<div class="tq plate"><div class="h"><b>' + q.n + '.</b><span>' + esc(q.title) + '</span></div>' + q.parts.map((p, pi) => { const k = qi + '-' + pi; return '<div class="tp" id="tp-' + k + '"><div class="pp">' + (p.title ? '<b>' + p.title + ')</b>' : '') + '<span>' + (q.parts.length > 1 && p.type === 'factor' ? '' : rich(p.prompt)) + '</span><span class="small muted">' + p.pts + L(' t.', ' pts') + '</span></div>' + (p.q ? '<div class="q2 m">' + fmt(p.q) + '</div>' : '') + '<div class="ansT" id="ansT-' + k + '">' + ansHTML(p, k) + '</div><div id="tr-' + k + '"></div></div>'; }).join('') + '</div>').join('') +
      '<div id="tscore"></div><div class="acts" style="margin-top:18px"><button class="btn sec" id="tnew">' + L('Nova skupina', 'New group') + '</button><button class="btn" id="tsub">' + L('Oddaj test', 'Submit') + '</button></div><div class="pad"></div></div>');
    TS.set.forEach((q, qi) => q.parts.forEach((p, pi) => { const k = qi + '-' + pi; bindAns(p, k, $('#ansT-' + k), () => { const all = $$('.ansT input:not([disabled])'); const i = all.indexOf(document.activeElement); if (i >= 0 && all[i + 1]) all[i + 1].focus(); else if (document.activeElement) document.activeElement.blur(); }); }));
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
      (weak.length ? '<p class="small muted" style="margin:14px 2px 6px">' + L('Vadi, kjer si izgubil točke:', 'Practise where you lost points:') + '</p><div class="qchips">' + weak.map(id => '<button class="chip" data-w="' + id + '">' + RN[BY(id).i] + '. ' + esc(BY(id).name) + '</button>').join('') + '</div>' : '<p style="margin:14px 2px">' + L('Vse pravilno. Za utrditev vzemi novo skupino.', 'All correct. Take a new group to lock it in.') + '</p>') +
      (AION() ? '<div id="trev"></div><button class="btn sec w" id="tana" style="margin-top:10px"><span style="color:var(--B);display:inline-flex;width:18px">' + I.e12 + '</span>' + (OSS ? L('Analiza testa', 'Review the test') : L('Analiza testa z E12', 'Review the test with E12')) + '</button>' : '');
    if (fresh && !reduced()) { const el = $('#scn'), t0 = performance.now(); const st = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = String(Math.round(R.pts * (1 - Math.pow(1 - k, 3)) * 2) / 2); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); $('#tscore').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    $$('[data-w]').forEach(b => { b.onclick = () => go('v-' + b.dataset.w); });
    const a = $('#tana'); if (a) a.onclick = async () => {
      a.disabled = true; $('#trev').innerHTML = e12box('<span class="muted dots">' + L('Pregledujem test', 'Reviewing the test') + '</span>');
      const lines = R.res.map(x => { const [qi, pi] = x.k.split('-').map(Number), p = TS.set[qi].parts[pi]; return BY(x.ch).name + ': ' + toPlain(p.prompt) + (p.q ? ' ' + plain(p.q) : '') + ' | ' + L('dijak', 'student') + ': ' + toPlain(x.given || '–') + ' | ' + L('pravilno', 'correct') + ': ' + rightPlain(p) + ' | ' + x.got + '/' + x.max; });
      try { const d = await e12('review', { rezultat: R.pts + '/' + R.max, naloge: lines.join('\n') }); $('#trev').innerHTML = e12box(rich(d.text)); }
      catch (e) { $('#trev').innerHTML = e12box(esc(e.message)); a.disabled = false; }
    };
    $('#tsub').textContent = L('Nova skupina', 'New group'); $('#tnew').style.display = 'none';
  }

  /* ================= SETTINGS ================= */
  function settings(focusKey) {
    const rows = CH().map(c => { const s = C(c.id); const acc = s.n ? Math.round(s.ok / s.n * 100) : 0; return '<div class="row"><span style="width:46%;font-size:14.5px">' + RN[c.i] + '. ' + esc(c.name) + '</span><span class="bar"><i style="width:' + acc + '%"></i></span><span class="small muted" style="width:72px;text-align:right">' + (s.n ? acc + '% · ' + s.n : '–') + '</span></div>'; }).join('');
    const acct = U ? '<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">' + who().replace('id="who"', '') + '<div style="flex:1"><b>' + esc(U.name || L('Račun XTRSlab ID', 'XTRSlab ID account')) + '</b><div class="small muted">' + esc(U.email) + '</div></div></div>' : '';
    sheet('<h2>' + (U ? L('Profil', 'Profile') : L('Nastavitve', 'Settings')) + '</h2>' + acct + '<p class="small muted" id="syncst">' + syncLabel() + '</p>' +
      '<div class="row"><span style="flex:1">' + L('Jezik', 'Language') + '</span><div class="lang" role="group"><button data-lang="sl" class="' + (getLang() === 'sl' ? 'on' : '') + '">Slovenščina</button><button data-lang="en" class="' + (getLang() === 'en' ? 'on' : '') + '">English</button></div></div>' +
      '<div class="row"><span style="flex:1">' + L('Zvok', 'Sound') + '</span><button class="sw ' + (S.pref.sound ? 'on' : '') + '" id="snd" aria-label="' + L('Zvok', 'Sound') + '"></button></div>' +
      (OSS && window.EVKLID_AI ? EVKLID_AI.settingsHTML() : '') +
      '<h3>' + L('Natančnost po propozicijah', 'Accuracy by proposition') + '</h3>' + rows +
      '<h3>' + L('Zadnje napake', 'Recent mistakes') + '</h3>' + (S.wrong.length ? S.wrong.slice(0, 8).map(w => '<div class="row" style="display:block"><div class="small muted">' + esc(BY(w.ch) ? RN[BY(w.ch).i] + '. ' + BY(w.ch).name : '') + '</div><div style="font-size:14.5px">' + esc(w.q) + '</div><div class="small">' + L('Ti: ', 'You: ') + esc(w.g || '–') + ' · ' + L('Pravilno: ', 'Correct: ') + esc(w.a) + '</div></div>').join('') : '<p class="small muted">' + L('Še nobene.', 'None yet.') + '</p>') +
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
  start();
})();

/* Euclid: maths engine (expression parser, polynomials, number theory, pretty printing). */
const MX = (() => {
  'use strict';
  /* language: 'sl' or 'en'; L(sl, en) returns the text in the current language */
  let LANG = 'sl';
  const L = (sl, en) => (LANG === 'en' ? en : sl);
  const setLang = l => { LANG = l === 'en' ? 'en' : 'sl'; };
  const getLang = () => LANG;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const isPrime = n => { if (n < 2 || n % 1) return false; if (n % 2 === 0) return n === 2; for (let p = 3; p * p <= n; p += 2) if (n % p === 0) return false; return true; };
  const factorize = n => { const f = []; let m = n; for (let p = 2; p * p <= m; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) f.push([p, e]); } if (m > 1) f.push([m, 1]); return f; };
  const primesUpTo = n => { const r = []; for (let i = 2; i <= n; i++) if (isPrime(i)) r.push(i); return r; };
  const dec = (x, d) => { const s = x.toFixed(d); return LANG === 'en' ? s : s.replace('.', ','); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- parser ---------- */
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[−–—]/g, '-').replace(/[·×∙•⋅]/g, '*').replace(/\s+/g, '')
      .replace(/[[{]/g, '(').replace(/[\]}]/g, ')')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + Array.from(m).map(c => SUP[c]).join(''));
  }
  function tokenize(s) {
    s = norm(s); const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c >= '0' && c <= '9') { let j = i; while (j < s.length && s[j] >= '0' && s[j] <= '9') j++; t.push({ k: 'n', v: parseInt(s.slice(i, j), 10) }); i = j; continue; }
      if (/[a-zA-Z]/.test(c)) { t.push({ k: 'v', v: c.toLowerCase() }); i++; continue; }
      if ('+-*^()'.indexOf(c) >= 0) { t.push({ k: c }); i++; continue; }
      throw new Error(L('Znaka »' + c + '« ne poznam.', 'Unknown character "' + c + '".'));
    }
    if (!t.length) throw new Error(L('Prazen vnos.', 'Empty input.'));
    return t;
  }
  function parse(src) {
    const t = tokenize(src); let p = 0;
    const at = k => t[p] && t[p].k === k;
    const fail = m => { throw new Error(m); };
    function expr() {
      const terms = []; let s = 1;
      if (at('+')) p++; else if (at('-')) { p++; s = -1; }
      terms.push({ s, e: term() });
      while (at('+') || at('-')) { const sg = t[p].k === '-' ? -1 : 1; p++; terms.push({ s: sg, e: term() }); }
      if (terms.length === 1) return terms[0].s === 1 ? terms[0].e : { t: 'neg', e: terms[0].e };
      return { t: 'add', a: terms };
    }
    function term() {
      const f = [factor()];
      for (;;) {
        if (at('*')) { p++; f.push(factor()); continue; }
        if (at('n') || at('v') || at('(')) { f.push(factor()); continue; }
        break;
      }
      return f.length === 1 ? f[0] : { t: 'mul', f };
    }
    function factor() {
      if (at('-')) { p++; return { t: 'neg', e: factor() }; }
      if (at('+')) { p++; return factor(); }
      let b = atom();
      while (at('^')) {
        p++;
        let e;
        if (at('n')) e = t[p++].v;
        else if (at('(') && t[p + 1] && t[p + 1].k === 'n' && t[p + 2] && t[p + 2].k === ')') { e = t[p + 1].v; p += 3; }
        else fail(L('Za ^ mora stati celo število.', 'After ^ write a whole number.'));
        if (e > 24) fail(L('Potenca je prevelika.', 'The exponent is too large.'));
        b = { t: 'pow', b, e };
      }
      return b;
    }
    function atom() {
      if (at('n')) return { t: 'n', v: t[p++].v };
      if (at('v')) return { t: 'v', v: t[p++].v };
      if (at('(')) { p++; const e = expr(); if (!at(')')) fail(L('Manjka zaklepaj ).', 'Missing closing bracket ).')); p++; return { t: 'g', e }; }
      if (p >= t.length) fail(L('Izraz je nedokončan.', 'The expression is unfinished.'));
      return fail(L('Nepričakovan znak »' + t[p].k + '«.', 'Unexpected "' + t[p].k + '".'));
    }
    const e = expr();
    if (p < t.length) fail(t[p].k === ')' ? L('Preveč zaklepajev.', 'Too many closing brackets.') : L('Nepričakovan znak.', 'Unexpected character.'));
    return e;
  }

  /* ---------- polynomials: Map(monomial key -> coefficient) ---------- */
  const VORD = 'xyabzcdmnpqrstuvwefghijklo';
  const kobj = k => { const o = {}; k.replace(/([a-z])(\d+)/g, (_, v, e) => { o[v] = +e; return ''; }); return o; };
  const kstr = o => Object.keys(o).filter(v => o[v]).sort().map(v => v + o[v]).join('');
  const kmul = (a, b) => { const o = kobj(a), q = kobj(b); for (const v in q) o[v] = (o[v] || 0) + q[v]; return kstr(o); };
  const kdeg = k => { let d = 0; k.replace(/[a-z](\d+)/g, (_, e) => { d += +e; return ''; }); return d; };
  const P = {
    c: k => new Map(k ? [['', k]] : []),
    v: n => new Map([[n + '1', 1]]),
    add(a, b, sg) { const r = new Map(a); for (const [k, c] of b) { const x = (r.get(k) || 0) + (sg == null ? 1 : sg) * c; if (x) r.set(k, x); else r.delete(k); } return r; },
    mul(a, b) { const r = new Map(); for (const [k1, c1] of a) for (const [k2, c2] of b) { const k = kmul(k1, k2); const x = (r.get(k) || 0) + c1 * c2; if (x) r.set(k, x); else r.delete(k); } return r; },
    pow(a, n) { let r = P.c(1); for (let i = 0; i < n; i++) r = P.mul(r, a); return r; },
    eq(a, b) { if (a.size !== b.size) return false; for (const [k, c] of a) if (b.get(k) !== c) return false; return true; },
    deg(a) { let d = 0; for (const k of a.keys()) d = Math.max(d, kdeg(k)); return d; },
    isConst: a => a.size === 0 || (a.size === 1 && a.has('')),
    val: a => a.get('') || 0,
    content(a) { let g = 0; for (const c of a.values()) g = gcd(g, c); return g; },
    scale(a, k) { const r = new Map(); for (const [m, c] of a) { const x = c * k; if (x) r.set(m, x); } return r; },
    divc(a, k) { const r = new Map(); for (const [m, c] of a) r.set(m, c / k); return r; },
  };
  function toPoly(n) {
    switch (n.t) {
      case 'n': return P.c(n.v);
      case 'v': return P.v(n.v);
      case 'g': return toPoly(n.e);
      case 'neg': return P.scale(toPoly(n.e), -1);
      case 'add': return n.a.reduce((r, x) => P.add(r, toPoly(x.e), x.s), new Map());
      case 'mul': return n.f.reduce((r, x) => P.mul(r, toPoly(x)), P.c(1));
      case 'pow': return P.pow(toPoly(n.b), n.e);
    }
    throw new Error('vozel');
  }
  /* top level factors: a constant and a list of non-constant polynomials (powers repeat) */
  function factorList(n) {
    let k = 1; const fs = [];
    (function walk(x, times) {
      if (x.t === 'g') return walk(x.e, times);
      if (x.t === 'mul') { x.f.forEach(y => walk(y, times)); return; }
      if (x.t === 'neg') { k *= Math.pow(-1, times); walk(x.e, times); return; }
      if (x.t === 'pow') { walk(x.b, times * x.e); return; }
      const p = toPoly(x);
      if (P.isConst(p)) { k *= Math.pow(P.val(p), times); return; }
      for (let i = 0; i < times; i++) fs.push(p);
    })(n, 1);
    return { k, fs };
  }
  function cmpMon(a, b) {
    const da = kdeg(a), db = kdeg(b);
    if (da !== db) return db - da;
    const oa = kobj(a), ob = kobj(b);
    for (const v of VORD) { const x = (oa[v] || 0) - (ob[v] || 0); if (x) return -x; }
    return 0;
  }
  function monStr(k) { const o = kobj(k); return Object.keys(o).sort((a, b) => VORD.indexOf(a) - VORD.indexOf(b)).map(v => v + (o[v] > 1 ? '^' + o[v] : '')).join(''); }
  /* polynomial to string; first: 'const' puts the constant first (1 - y^3) */
  function polyStr(p, opt) {
    opt = opt || {};
    let ks = Array.from(p.keys()).sort(cmpMon);
    const autoC = ks.length > 1 && p.get(ks[0]) < 0 && (p.get('') || 0) > 0;
    if ((opt.constFirst || autoC) && p.has('')) ks = [''].concat(ks.filter(k => k !== ''));
    if (!ks.length) return '0';
    return ks.map((k, i) => {
      const c = p.get(k), m = monStr(k), a = Math.abs(c);
      const body = m ? (a === 1 ? m : a + m) : String(a);
      if (i === 0) return (c < 0 ? '-' : '') + body;
      return (c < 0 ? '-' : '+') + body;
    }).join('');
  }
  const P2 = s => toPoly(parse(s));
  const isMono = p => p.size === 1 && !p.has('');
  /* factor notation: constant, monomials, brackets */
  function prodStr(k, fs, opt) {
    opt = opt || {};
    let s = '';
    const monos = fs.filter(isMono), rest = fs.filter(f => !isMono(f));
    let cst = k;
    let monoS = '';
    monos.forEach(m => { const c = Array.from(m.values())[0]; cst *= c; });
    if (monos.length) {
      const o = {};
      monos.forEach(m => { const ko = kobj(Array.from(m.keys())[0]); for (const v in ko) o[v] = (o[v] || 0) + ko[v]; });
      monoS = monStr(kstr(o));
    }
    if (cst === -1 && (monoS || rest.length)) s = '-';
    else if (cst !== 1 || (!monoS && !rest.length)) s = String(cst);
    s += monoS;
    for (let i = 0; i < rest.length;) {
      let j = i + 1; while (j < rest.length && P.eq(rest[j], rest[i])) j++;
      s += '(' + polyStr(rest[i], opt) + ')' + (j - i > 1 ? '^' + (j - i) : '');
      i = j;
    }
    return s;
  }
  /* normalises a factor list: moves the content (common factor) into the constant, leading coefficient positive */
  function normFactors(k, fs) {
    const out = [];
    fs.forEach(f => {
      const g = P.content(f);
      let q = g > 1 ? P.divc(f, g) : f; k *= g;
      out.push(q);
    });
    return { k, fs: out };
  }

  /* ---------- factorisation checker ---------- */
  function checkFactor(user, src, exp) {
    let ua;
    try { ua = parse(user); } catch (e) { return { err: e.message || L('Zapisa ne razumem.', 'I cannot read that.') }; }
    let up, sp;
    try { up = toPoly(ua); sp = P2(src); } catch (e) { return { err: L('Zapisa ne razumem.', 'I cannot read that.') }; }
    if (!P.eq(up, sp)) return { ok: false, msg: L('Zmnoženo ni enako začetnemu izrazu.', 'Multiplied out, it is not equal to the original expression.'), got: polyStr(up) };
    const uf = factorList(ua), ef = factorList(parse(exp));
    const np = uf.fs.find(f => P.content(f) > 1 && !isMono(f));
    if (uf.fs.length < ef.fs.length) return { ok: false, partial: true, msg: uf.fs.length <= 1 ? L('Izraz še ni razstavljen.', 'The expression is not factored yet.') : L('Enako je, a še ni razstavljeno do konca.', 'Equal, but not factored completely.') };
    if (np) return { ok: false, partial: true, msg: L('Iz oklepaja $(' + polyStr(np) + ')$ izpostavi še skupni faktor $' + P.content(np) + '$.', 'Take the common factor $' + P.content(np) + '$ out of $(' + polyStr(np) + ')$.') };
    return { ok: true };
  }

  /* ---------- number theory ---------- */
  const DIG = '0123456789ABCDEFGHIJ';
  const toBase = (n, b) => { if (n === 0) return '0'; let s = ''; while (n > 0) { s = DIG[n % b] + s; n = Math.floor(n / b); } return s; };
  const fromBase = (s, b) => String(s).toUpperCase().split('').reduce((r, c) => r * b + DIG.indexOf(c), 0);
  const validIn = (s, b) => /^[0-9A-Z]+$/i.test(s) && String(s).toUpperCase().split('').every(c => { const d = DIG.indexOf(c); return d >= 0 && d < b; });
  function euclid(a, b) { const st = []; while (b) { const k = Math.floor(a / b), o = a - k * b; st.push({ a, b, k, o }); a = b; b = o; } return st; }
  const divmod = (a, b) => { const B = Math.abs(b); const o = ((a % B) + B) % B; return { k: (a - o) / b, o }; };
  const factStr = n => factorize(n).map(([p, e]) => p + (e > 1 ? '^' + e : '')).join('*');

  /* ---------- pretty printing (HTML) ---------- */
  const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function fmt(src, o) {
    const s = String(src == null ? '' : src).replace(/[−–]/g, '-');
    let out = '', i = 0, prev = 'start';
    const opBefore = () => ['start', 'op', '(', 'eq'].indexOf(prev) >= 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ') { i++; continue; }
      if (c >= '0' && c <= '9') { let j = i; while (j < s.length && /[0-9.,]/.test(s[j]) && !(s[j] === ',' && !/[0-9]/.test(s[j + 1] || ''))) j++; out += '<span class="mn">' + s.slice(i, j) + '</span>'; prev = 'n'; i = j; continue; }
      if (/[a-zA-Z]/.test(c)) {
        let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        const w = s.slice(i, j);
        if (/^[A-F]{2,}$/.test(w)) { out += '<span class="mv up">' + w + '</span>'; prev = 'v'; i = j; continue; }
        if (w.length >= 3 || /^(in|ali|ni|je|or|and|is)$/.test(w)) { out += ' <span class="mt">' + esc(w) + '</span> '; prev = 'eq'; i = j; continue; }
        out += w.split('').map(ch => /[A-Z]/.test(ch) ? '<span class="mv up">' + ch + '</span>' : '<i class="mv' + (o && o.ab && (ch === 'a' || ch === 'b') ? ' v' + ch : '') + '">' + ch + '</i>').join('');
        prev = 'v'; i = j; continue;
      }
      if (c === '^') {
        i++;
        let ex = '';
        if (s[i] === '(') { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { d--; if (!d) break; } } ex = s.slice(i + 1, j); i = j + 1; }
        else { let j = i; if (s[j] === '-') j++; while (j < s.length && /[0-9a-z]/.test(s[j])) j++; ex = s.slice(i, j); i = j; }
        out += '<sup>' + fmt(ex, o) + '</sup>'; prev = 'n'; continue;
      }
      if (c === '_') { i++; let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++; out += '<sub>' + s.slice(i, j) + '</sub>'; i = j; prev = 'n'; continue; }
      if (c === '+') { out += opBefore() ? '+' : '<span class="mo"> + </span>'; prev = 'op'; i++; continue; }
      if (c === '-') { out += opBefore() ? '−' : '<span class="mo"> − </span>'; prev = 'op'; i++; continue; }
      if (c === '*') { out += '<span class="mo"> · </span>'; prev = 'op'; i++; continue; }
      if (c === '=' || c === '<' || c === '>' || c === '≤' || c === '≥' || c === '≠' || c === '≈' || c === '|' || c === '∤' || c === '⇒' || c === '→') { out += '<span class="mo"> ' + esc(c) + ' </span>'; prev = 'eq'; i++; continue; }
      if (c === ':') { out += '<span class="mo"> : </span>'; prev = 'op'; i++; continue; }
      if (c === ',') { out += ', '; prev = 'eq'; i++; continue; }
      if (c === '(') { out += '('; prev = '('; i++; continue; }
      if (c === ')') { out += ')'; prev = 'n'; i++; continue; }
      out += esc(c); prev = 'n'; i++;
    }
    return out;
  }
  /* text with maths between $...$ and **bold** */
  function rich(s, o) {
    return String(s == null ? '' : s).split('$').map((part, i) => i % 2 ? '<span class="m">' + fmt(part, o) + '</span>' : esc(part).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('');
  }
  /* plain notation for inputs and the AI tutor (Unicode powers) */
  function plain(s) { return String(s).replace(/\^(\d+)/g, (_, d) => d.split('').map(x => SUPS[+x]).join('')).replace(/\*/g, '·').replace(/-/g, '−'); }

  return { dec, L, setLang, getLang, ri, pick, shuffle, gcd, lcm, isPrime, factorize, primesUpTo, esc, norm, parse, toPoly, factorList, P, P2, polyStr, prodStr, normFactors, checkFactor, isMono, toBase, fromBase, validIn, euclid, divmod, factStr, fmt, rich, plain, kobj };
})();
if (typeof module !== 'undefined') module.exports = MX;

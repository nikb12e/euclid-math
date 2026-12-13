/* Euclid: step-by-step solving. Turns a task into the steps a student writes in a notebook:
   spot the rule, write the bases or the two numbers, write the next line, write the result. */
const GD = (() => {
  'use strict';
  const { L, parse, toPoly, factorList, P, P2, isPrime, factorize } = MX;
  const ACT = {
    iz: () => L('Izpostavim skupni faktor', 'Take out a common factor'),
    rk: () => L('Razlika kvadratov', 'Difference of squares'),
    vk: () => L('Vsota kubov', 'Sum of cubes'),
    rku: () => L('Razlika kubov', 'Difference of cubes'),
    vi: () => L('Vietovo pravilo', "Vieta's rule"),
    zd: () => L('Združevanje členov', 'Grouping terms'),
    ne: () => L('Se ne da razstaviti', 'Cannot be factored'),
  };
  const WHY = {
    iz: () => L('Vsi členi imajo skupni faktor. Tega vedno izpostaviš najprej.', 'All terms share a factor. Always take it out first.'),
    rk: () => L('Dva člena, oba sta kvadrata, med njima je minus.', 'Two terms, both squares, with a minus between them.'),
    vk: () => L('Dva člena, oba sta kuba, med njima je plus.', 'Two terms, both cubes, with a plus between them.'),
    rku: () => L('Dva člena, oba sta kuba, med njima je minus.', 'Two terms, both cubes, with a minus between them.'),
    vi: () => L('Tričlenik oblike $x^2+px+q$: iščeš dve števili s produktom $q$ in vsoto $p$.', 'A trinomial $x^2+px+q$: look for two numbers with product $q$ and sum $p$.'),
    zd: () => L('Štirje členi brez skupnega faktorja: združi po dva in izpostavi.', 'Four terms with no common factor: group them in pairs and take out.'),
    ne: () => L('Vsota kvadratov se v celih številih ne da razstaviti.', 'A sum of squares cannot be factored over the integers.'),
  };
  const FORM = { rk: '$a^2-b^2 = (a-b)(a+b)$', vk: '$a^3+b^3 = (a+b)(a^2-ab+b^2)$', rku: '$a^3-b^3 = (a-b)(a^2+ab+b^2)$', vi: '$x^2+px+q = (x+m)(x+n)$, $m*n = q$, $m+n = p$' };

  const safePoly = s => { try { return P2(s); } catch (e) { return null; } };
  const nFactors = s => { try { const f = factorList(parse(s)); return f.fs.length; } catch (e) { return -1; } };
  function hasContent(src) {
    const p = safePoly(src); if (!p || p.size < 2) return false;
    if (P.content(p) > 1) return true;
    const mins = {}; let first = true;
    for (const k of p.keys()) {
      const o = MX.kobj(k);
      if (first) { Object.assign(mins, o); first = false; continue; }
      for (const v of Object.keys(mins)) mins[v] = Math.min(mins[v], o[v] || 0);
    }
    return Object.values(mins).some(e => e > 0);
  }
  const isPow = (p, n) => { for (const [k, c] of p) { const r = Math.round(Math.pow(Math.abs(c), 1 / n)); if (Math.pow(r, n) !== Math.abs(c)) return false; const o = MX.kobj(k); if (Object.values(o).some(e => e % n)) return false; } return true; };
  function quotient(p) {
    const g = P.content(p); let q = g > 1 ? P.divc(p, g) : p;
    const mins = {}; let first = true;
    for (const k of q.keys()) { const o = MX.kobj(k); if (first) { Object.assign(mins, o); first = false; } else for (const v of Object.keys(mins)) mins[v] = Math.min(mins[v], o[v] || 0); }
    const r = new Map();
    for (const [k, c] of q) { const o = MX.kobj(k); for (const v in mins) { o[v] -= mins[v]; if (!o[v]) delete o[v]; } const key = Object.keys(o).sort().map(v => v + o[v]).join(''); r.set(key, c); }
    return r;
  }
  function byRule(t) {
    const r = (t.rule || '').toLowerCase();
    const keys = [['rk', /razlika kvadratov|difference of squares/], ['vk', /vsota kubov|sum of cubes/], ['rku', /razlika kubov|difference of cubes/], ['vi', /viet/], ['zd', /združ|group/]];
    let best = null, bi = 1e9;
    keys.forEach(([k, re]) => { const m = r.search(re); if (m >= 0 && m < bi) { bi = m; best = k; } });
    return best;
  }
  function mainAct(t, iz) {
    if (t.ans === t.src) return 'ne';
    if (/\(/.test(t.src)) return byRule(t);
    let p = safePoly(t.src); if (!p) return byRule(t);
    if (iz) p = quotient(p);
    const cs = Array.from(p.values());
    if (p.size === 2) {
      const diff = cs[0] * cs[1] < 0;
      if (diff && isPow(p, 2)) return 'rk';
      if (isPow(p, 3)) return diff ? 'rku' : 'vk';
      return iz ? null : byRule(t);
    }
    if (p.size === 3) return 'vi';
    if (p.size === 4) return 'zd';
    return byRule(t);
  }
  const maths = s => (String(s).match(/\$[^$]+\$/g) || []).map(x => x.slice(1, -1));

  const score = s => { try { const f = factorList(parse(s)); return f.fs.length + (Math.abs(f.k) > 1 ? 1 : 0); } catch (e) { return -1; } };
  function factorGuide(t) {
    const steps = [];
    const iz = t.ans !== t.src && !/\(/.test(t.src) && hasContent(t.src);
    const main = iz && !byRule(t) ? null : mainAct(t, iz);
    const first = iz ? 'iz' : main;
    if (!first) return null;
    const opts = ['iz', 'rk', 'vk', 'rku', 'vi', 'zd', 'ne'].filter(k => k !== 'zd' || first === 'zd' || main === 'zd');
    steps.push({ kind: 'choice', q: L('Kaj narediš najprej?', 'What do you do first?'), opts: opts.map(k => ({ k, t: ACT[k]() })), a: first, why: WHY[first]() });
    if (first === 'ne') return steps;
    const txt = (t.steps || []).join('\n');
    /* intermediate lines: products equal to the original, with more and more factors */
    const sp = safePoly(t.src), fin = score(t.ans);
    let last = 1; const mids = [];
    (t.steps || []).forEach(s => maths(s).forEach(seg => {
      const parts = seg.split(/\s*=\s*/); const R = parts[parts.length - 1];
      if (!R || !/\(/.test(R)) return;
      const rp = safePoly(R); if (!rp || !sp || !P.eq(rp, sp)) return;
      const n = score(R); if (n > last && n < fin) { mids.push({ R, n }); last = n; }
    }));
    const exprStep = (m, izq) => ({ kind: 'expr', q: izq ? L('Izpostavi skupni faktor.', 'Take out the common factor.') : L('Zapiši naslednji korak.', 'Write the next step.'), a: m.R, need: m.n, form: izq ? '' : FORM[main] || '' });
    if (iz && mids.length) steps.push(exprStep(mids.shift(), true));
    if (iz && main) steps.push({ kind: 'choice', q: L('Kaj narediš z oklepajem?', 'What do you do with the bracket?'), opts: ['rk', 'vk', 'rku', 'vi', 'zd'].filter(k => k !== 'zd' || main === 'zd').map(k => ({ k, t: ACT[k]() })), a: main, why: WHY[main]() });
    /* bases or numbers for the main rule */
    if (main === 'rk' || main === 'vk' || main === 'rku') {
      let ab = null;
      const m1 = /(?:Osnovi(?: kubov)?|Bases(?: of the cubes)?): \$([^$]+)\$ (?:in|and) \$([^$]+)\$/.exec(txt);
      if (m1) ab = [m1[1], m1[2]];
      if (!ab) { const m2 = /\$\(([^$()]+)\)\^2-\(?([^$()]+?)\)?\^2\$/.exec(txt); if (m2) ab = [m2[1], m2[2]]; }
      if (!ab && !iz) { const sq = []; (t.steps[0] ? maths(t.steps[0]) : []).forEach(x => { const m = /=\s*\(?([^()=]+?)\)?\^2$/.exec(x); if (m) sq.push(m[1]); }); if (sq.length === 2) ab = sq; }
      if (ab && ab.every(x => safePoly(x))) {
        const cube = main !== 'rk';
        steps.push({ kind: 'pair', q: cube ? L('Zapiši osnovi kubov.', 'Write the bases of the cubes.') : L('Zapiši osnovi kvadratov.', 'Write the bases of the squares.'), labels: ['a', 'b'], a: ab, sign: !cube, why: cube ? L('Kateri izraz na tretjo da posamezen člen?', 'What cubed gives each term?') : L('Kateri izraz na kvadrat da posamezen člen?', 'What squared gives each term?'), form: FORM[main] });
      }
    }
    if (main === 'vi') {
      const m1 = /(?:produktom|product) \$(-?\d+)\$ (?:in vsoto|and sum) \$(-?\d+)\$/.exec(txt) || /(?:Produkt|Product) \$(-?\d+)\$, (?:vsota|sum) \$(-?\d+)\$/.exec(txt);
      const m2 = /(?:To sta|They are|števili|numbers) \$(-?\d+)\$ (?:in|and) \$(-?\d+)\$/.exec(txt);
      if (m1 && m2) steps.push({ kind: 'ints', q: L('Poišči dve števili s produktom $' + m1[1] + '$ in vsoto $' + m1[2] + '$.', 'Find two numbers with product $' + m1[1] + '$ and sum $' + m1[2] + '$.'), labels: ['m', 'n'], a: [+m2[1], +m2[2]], why: L('Pojdi po deliteljih števila $' + m1[1] + '$ in pazi na predznak.', 'Go through the divisors of $' + m1[1] + '$ and mind the signs.'), form: FORM.vi });
    }
    mids.forEach(m => steps.push(exprStep(m, false)));
    steps.push({ kind: 'final', q: L('Zapiši končni razcep.', 'Write the complete factorisation.'), form: FORM[main] || '' });
    return steps;
  }

  function build(t) {
    if (t.type === 'factor') return factorGuide(t);
    if (t.type === 'base') {
      if (!/[0-9A-F]+_\d+\s*=\s*\?_/.test(t.prompt || '')) return null;
      const m = /= (\d+)\$?\s*$/.exec((t.steps[1] || '').replace(/\$$/, '$')) || /(\d+)\$?$/.exec(t.steps[1] || '');
      const d = m ? +m[1] : NaN;
      if (!isFinite(d)) return null;
      return [{ kind: 'num', q: L('Najprej pretvori v desetiški sestav.', 'First convert to base ten.'), label: L('desetiško', 'base ten'), a: d, why: L('Razpiši po potencah osnove: vsaka števka krat osnova na mesto.', 'Expand by powers of the base: each digit times the base to its place.') }, { kind: 'final', q: L('Nato deli z novo osnovo in beri ostanke od spodaj navzgor.', 'Then divide by the new base and read the remainders bottom up.') }];
    }
    if (t.type === 'prime' || (t.type === 'yn' && t.ch === 'pr')) {
      const n = t.n || +((/\$(\d+)\$/.exec(t.prompt) || [])[1]);
      if (!n) return null;
      return [{ kind: 'sqrt', q: L('Do katerega števila moraš preverjati deljivost s praštevili?', 'Up to which number do you test division by primes?'), n, label: '√' + n + ' ≈', why: L('Dovolj je preveriti praštevila do $√' + n + '$.', 'Testing primes up to $√' + n + '$ is enough.') }, { kind: 'final', q: L('Ali je praštevilo?', 'Is it prime?') }];
    }
    if (t.type === 'num' && t.ch === 'dv') {
      const m = /(?:D|gcd)\((\d+), (\d+)\)/.exec(t.prompt);
      if (!m) return null;
      return [{ kind: 'fact', q: L('Razcepi prvo število na prafaktorje.', 'Write the first number as a product of primes.'), n: +m[1] }, { kind: 'fact', q: L('Razcepi drugo število.', 'Now the second number.'), n: +m[2] }, { kind: 'final', q: L('D: skupni prafaktorji z najmanjšimi eksponenti. v: vsi prafaktorji z največjimi.', 'gcd: common primes with the smallest powers. lcm: all primes with the largest powers.') }];
    }
    return null;
  }

  /* checks one step; returns { ok, msg, finish } */
  function checkStep(st, vals, t) {
    if (st.kind === 'choice') return vals[0] === st.a ? { ok: true } : { ok: false, msg: L('Ne. ', 'No. ') + hintChoice(st, vals[0]) };
    if (st.kind === 'pair') {
      const ps = vals.map(safePoly);
      if (ps.some(p => !p)) return { err: L('Vpiši obe osnovi.', 'Fill in both bases.') };
      const ex = st.a.map(P2);
      const same = (p, q) => P.eq(p, q) || (st.sign && P.eq(P.scale(p, -1), q));
      const ok = (same(ps[0], ex[0]) && same(ps[1], ex[1])) || (same(ps[0], ex[1]) && same(ps[1], ex[0]));
      return ok ? { ok: true } : { ok: false, msg: L('Preveri: ali je $a^' + (st.sign ? 2 : 3) + '$ res prvi člen in $b^' + (st.sign ? 2 : 3) + '$ drugi?', 'Check: is $a^' + (st.sign ? 2 : 3) + '$ really the first term and $b^' + (st.sign ? 2 : 3) + '$ the second?') };
    }
    if (st.kind === 'ints') {
      const xs = vals.map(v => { const s = String(v).replace(/\s/g, '').replace(/[−–]/g, '-'); return /^-?\d+$/.test(s) ? +s : null; });
      if (xs.some(x => x === null)) return { err: L('Vpiši dve celi števili.', 'Enter two whole numbers.') };
      const ok = xs.slice().sort((a, b) => a - b).join() === st.a.slice().sort((a, b) => a - b).join();
      if (ok) return { ok: true };
      const pr = xs[0] * xs[1], su = xs[0] + xs[1];
      return { ok: false, msg: L('Tvoji števili dasta produkt $' + pr + '$ in vsoto $' + su + '$.', 'Your numbers give product $' + pr + '$ and sum $' + su + '$.') };
    }
    if (st.kind === 'expr') {
      const r = MX.checkFactor(vals[0], t.src, t.ans);
      if (r.err) return { err: r.err };
      if (r.ok) return { ok: true, finish: true };
      let up; try { up = toPoly(parse(vals[0])); } catch (e) { return { err: L('Zapisa ne razumem.', 'I cannot read that.') }; }
      if (!P.eq(up, P2(t.src))) return { ok: false, msg: r.msg + (r.got ? L(' Tvoj zapis zmnožen: $', ' Yours multiplied out: $') + r.got + '$.' : '') };
      if (score(vals[0]) >= st.need) return { ok: true };
      return { ok: false, msg: L('Enako je, a to še ni ta korak. ', 'Equal, but that is not this step yet. ') + st.q };
    }
    if (st.kind === 'num') {
      const s = String(vals[0]).replace(/\s/g, ''); if (!/^-?\d+$/.test(s)) return { err: L('Vpiši celo število.', 'Enter a whole number.') };
      return +s === st.a ? { ok: true } : { ok: false, msg: L('Ni prav. Seštej števke, pomnožene s potencami osnove.', 'Not right. Add the digits times the powers of the base.') };
    }
    if (st.kind === 'sqrt') {
      const s = String(vals[0]).replace(',', '.').replace(/\s/g, ''); const x = parseFloat(s);
      if (!isFinite(x)) return { err: L('Vpiši število.', 'Enter a number.') };
      const r = Math.sqrt(st.n);
      return Math.abs(x - r) < 1 ? { ok: true } : { ok: false, msg: x * x > st.n ? L('Preveliko: $' + x + '^2 > ' + st.n + '$.', 'Too big: $' + x + '^2 > ' + st.n + '$.') : L('Premajhno: $' + x + '^2 < ' + st.n + '$.', 'Too small: $' + x + '^2 < ' + st.n + '$.') };
    }
    if (st.kind === 'fact') {
      let ns; try { ns = []; (function w(n, k) { if (n.t === 'n') { for (let i = 0; i < k; i++) ns.push(n.v); return; } if (n.t === 'g') return w(n.e, k); if (n.t === 'mul') return n.f.forEach(x => w(x, k)); if (n.t === 'pow') return w(n.b, k * n.e); throw 0; })(parse(vals[0]), 1); } catch (e) { return { err: L('Zapiši kot produkt števil, npr. 2^2·3·7.', 'Write a product of numbers, e.g. 2^2·3·7.') }; }
      const prod = ns.reduce((a, b) => a * b, 1);
      if (prod !== st.n) return { ok: false, msg: L('Produkt je $' + prod + '$, ne $' + st.n + '$.', 'The product is $' + prod + '$, not $' + st.n + '$.') };
      const np = ns.find(x => !isPrime(x)); if (np) return { ok: false, msg: L('$' + np + '$ ni praštevilo, razcepi ga naprej.', '$' + np + '$ is not prime, split it further.') };
      return { ok: true };
    }
    return { ok: true };
  }
  function hintChoice(st, got) {
    if (st.a === 'iz') return L('Najprej poglej, ali imajo vsi členi skupni faktor.', 'First check whether all terms share a factor.');
    if (got === 'iz') return L('Ti členi nimajo skupnega faktorja.', 'These terms have no common factor.');
    if (st.a === 'ne') return L('Poglej znak med členoma.', 'Look at the sign between the terms.');
    return L('Preštej člene in poglej, ali so kvadrati ali kubi ter kateri znak je vmes.', 'Count the terms, check whether they are squares or cubes, and look at the sign.');
  }
  function answer(st) {
    if (st.kind === 'choice') return st.opts.find(o => o.k === st.a).t;
    if (st.kind === 'pair') return 'a = ' + st.a[0] + ', b = ' + st.a[1];
    if (st.kind === 'ints') return st.labels[0] + ' = ' + st.a[0] + ', ' + st.labels[1] + ' = ' + st.a[1];
    if (st.kind === 'expr') return st.a;
    if (st.kind === 'num') return String(st.a);
    if (st.kind === 'sqrt') return String(Math.floor(Math.sqrt(st.n)));
    if (st.kind === 'fact') return factorize(st.n).map(([p, e]) => p + (e > 1 ? '^' + e : '')).join('*');
    return '';
  }
  return { build, checkStep, answer, ACT };
})();

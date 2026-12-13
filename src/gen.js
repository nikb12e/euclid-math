/* Euclid: chapters, theory and task generators (levels 1 to 5), in English and Slovenian. */
const EV = (() => {
  'use strict';
  const { L, ri, pick, shuffle, gcd, lcm, isPrime, factorize, primesUpTo, P, P2, polyStr, prodStr, normFactors, toBase, fromBase, euclid, divmod, factStr, dec } = MX;
  const VARS = ['x', 'x', 'x', 'a', 'y'];
  const cf = (c, v) => (c === 1 ? v : c === -1 ? '-' + v : c + v);
  const sq = v => v + '^2';
  const lin = (a, b, v) => P2(`${a}${v}+(${b})`);
  const coprime = (lo, hi, n2lo, n2hi) => { for (;;) { const a = ri(lo, hi), b = ri(n2lo, n2hi); if (gcd(a, b) === 1) return [a, b]; } };
  const pstr = (p, o) => polyStr(p, o);
  const pw = s => /[a-z]/.test(s) ? '(' + s + ')' : s;
  const nz = (lo, hi) => { let v; do { v = ri(lo, hi); } while (v === 0); return v; };
  const sg = n => (n < 0 ? String(n) : '+' + n);
  const par = n => (n < 0 ? '(' + n + ')' : String(n));
  function build(k, fs, opt) {
    const nf = normFactors(k, fs);
    const prod = nf.fs.reduce((r, f) => P.mul(r, f), P.c(nf.k));
    return { ans: prodStr(nf.k, nf.fs, opt), src: pstr(prod, opt), prod, nf };
  }
  const FT = () => L('Razstavi na faktorje.', 'Factor completely.');
  const ft = o => Object.assign({ type: 'factor', prompt: FT() }, o);
  const R = {
    rk: () => L('Razlika kvadratov', 'Difference of squares'), sumsq: () => L('Vsota kvadratov', 'Sum of squares'),
    rk2: () => L('Razlika kvadratov (dvakrat)', 'Difference of squares (twice)'), izrk: () => L('Izpostavljanje in razlika kvadratov', 'Common factor and difference of squares'),
    rkb: () => L('Razlika kvadratov z dvočlenikom', 'Difference of squares with a binomial'),
    kv: s => (s > 0 ? L('Vsota kubov', 'Sum of cubes') : L('Razlika kubov', 'Difference of cubes')),
    vi: () => L('Vietovo pravilo', "Vieta's rule"), izvi: () => L('Izpostavljanje in Vieta', "Common factor and Vieta's rule"),
    izp: () => L('Izpostavljanje skupnega faktorja', 'Taking out a common factor'), zd: () => L('Združevanje členov', 'Grouping'),
  };
  const bases = (x, y) => L(`Osnovi: $${x}$ in $${y}$`, `Bases: $${x}$ and $${y}$`);

  /* =================== DIFFERENCE OF SQUARES =================== */
  const RK = {
    1() {
      const x = pick(VARS), n = ri(1, 12), rev = Math.random() < 0.3;
      const src = rev ? `${n * n}-${sq(x)}` : `${sq(x)}-${n * n}`;
      const a = rev ? n : x, b = rev ? x : n;
      const ans = `(${a}-${b})(${a}+${b})`;
      return ft({ v: 'rk1', q: src, src, ans, rule: R.rk(),
        hint: [L(`Oba člena zapiši kot kvadrat: $${n * n} = ${n}^2$.`, `Write both terms as squares: $${n * n} = ${n}^2$.`)],
        steps: [L(`Oba člena sta kvadrata: $${n * n} = ${n}^2$ in $${sq(x)}$.`, `Both terms are squares: $${n * n} = ${n}^2$ and $${sq(x)}$.`), bases(a, b), `$a^2-b^2 = (a-b)(a+b)$: $${src} = ${ans}$`] });
    },
    2() {
      const r = Math.random();
      if (r < 0.45) {
        const x = pick(VARS); const [p, n] = coprime(2, 9, 1, 12);
        const src = `${p * p}${sq(x)}-${n * n}`, ans = `(${p}${x}-${n})(${p}${x}+${n})`;
        return ft({ v: 'rk2a', q: src, src, ans, rule: R.rk(), hint: [`$${p * p}${sq(x)} = (${p}${x})^2$`],
          steps: [L(`$${p * p}${sq(x)} = (${p}${x})^2$ in $${n * n} = ${n}^2$`, `$${p * p}${sq(x)} = (${p}${x})^2$ and $${n * n} = ${n}^2$`), bases(p + x, n), `$${src} = ${ans}$`] });
      }
      if (r < 0.75) {
        let p, q; do { [p, q] = coprime(1, 7, 1, 7); } while (p === 1 && q === 1);
        const src = `${cf(p * p, 'a^2')}-${cf(q * q, 'b^2')}`, A = cf(p, 'a'), B = cf(q, 'b');
        const ans = `(${A}-${B})(${A}+${B})`;
        return ft({ v: 'rk2b', q: src, src, ans, rule: R.rk(), hint: [`$${cf(p * p, 'a^2')} = (${A})^2$, $${cf(q * q, 'b^2')} = (${B})^2$`],
          steps: [`$${cf(p * p, 'a^2')} = (${A})^2$, $${cf(q * q, 'b^2')} = (${B})^2$`, `$${src} = ${ans}$`] });
      }
      const y = pick(['x', 'y']); const [n, p] = coprime(1, 9, 2, 8);
      const src = `${n * n}-${p * p}${sq(y)}`, ans = `(${n}-${p}${y})(${n}+${p}${y})`;
      return ft({ v: 'rk2c', q: src, src, ans, rule: R.rk(), hint: [`$${n * n} = ${n}^2$, $${p * p}${sq(y)} = (${p}${y})^2$`],
        steps: [`$${n * n} = ${n}^2$, $${p * p}${sq(y)} = (${p}${y})^2$`, bases(n, p + y), `$${src} = ${ans}$`] });
    },
    3() {
      const r = Math.random();
      if (r < 0.18) {
        const x = pick(VARS); const p = pick([1, 1, 2, 3]); let n; do { n = ri(1, 7); } while (gcd(p, n) !== 1);
        const src = `${cf(p * p, sq(x))}+${n * n}`;
        return ft({ v: 'rk3t', q: src, src, ans: src, none: true, rule: R.sumsq(),
          hint: [L('Med kvadratoma je plus.', 'There is a plus between the squares.')],
          steps: [L(`$${src}$ je **vsota** kvadratov $(${cf(p, x)})^2 + ${n}^2$.`, `$${src}$ is a **sum** of squares $(${cf(p, x)})^2 + ${n}^2$.`), L('Vsote kvadratov $a^2+b^2$ v celih številih ne moremo razstaviti.', 'A sum of squares $a^2+b^2$ cannot be factored over the integers.')] });
      }
      if (r < 0.45) {
        const x = pick(['x', 'a']);
        if (Math.random() < 0.6) {
          const n = ri(1, 3), src = `${x}^4-${n ** 4}`;
          const ans = `(${x}-${n})(${x}+${n})(${x}^2+${n * n})`;
          return ft({ v: 'rk3a', q: src, src, ans, rule: R.rk2(), hint: [L(`$${x}^4 = (${x}^2)^2$, $${n ** 4} = (${n * n})^2$. Nato preveri prvi oklepaj.`, `$${x}^4 = (${x}^2)^2$, $${n ** 4} = (${n * n})^2$. Then check the first bracket.`)],
            steps: [`$${src} = (${x}^2)^2-${n * n}^2 = (${x}^2-${n * n})(${x}^2+${n * n})$`, L(`$${x}^2-${n * n}$ je spet razlika kvadratov: $(${x}-${n})(${x}+${n})$`, `$${x}^2-${n * n}$ is again a difference of squares: $(${x}-${n})(${x}+${n})$`), L(`$${x}^2+${n * n}$ je vsota kvadratov, ostane.`, `$${x}^2+${n * n}$ is a sum of squares, it stays.`), `$${src} = ${ans}$`] });
        }
        const p = pick([2, 3]), src = `${p ** 4}${x}^4-1`;
        const ans = `(${p}${x}-1)(${p}${x}+1)(${p * p}${x}^2+1)`;
        return ft({ v: 'rk3a', q: src, src, ans, rule: R.rk2(), hint: [`$${p ** 4}${x}^4 = (${p * p}${x}^2)^2$`],
          steps: [`$${src} = (${p * p}${x}^2-1)(${p * p}${x}^2+1)$`, `$${p * p}${x}^2-1 = (${p}${x}-1)(${p}${x}+1)$`, `$${src} = ${ans}$`] });
      }
      if (r < 0.7) {
        const [m, k] = pick([[2, 3], [3, 2], [1, 2], [2, 1], [3, 1], [1, 3]]);
        const X = m > 1 ? `x^${m}` : 'x', Y = k > 1 ? `y^${k}` : 'y';
        const src = `x^${2 * m}-y^${2 * k}`, ans = `(${X}-${Y})(${X}+${Y})`;
        return ft({ v: 'rk3b', q: src, src, ans, rule: R.rk(), hint: [`$x^${2 * m} = (${X})^2$`],
          steps: [`$x^${2 * m} = (${X})^2$, $y^${2 * k} = (${Y})^2$`, `$${src} = ${ans}$`] });
      }
      if (r < 0.85) {
        const n = ri(2, 9), src = `a^2b^2-${n * n}`, ans = `(ab-${n})(ab+${n})`;
        return ft({ v: 'rk3c', q: src, src, ans, rule: R.rk(), hint: ['$a^2b^2 = (ab)^2$'], steps: [`$a^2b^2 = (ab)^2$, $${n * n} = ${n}^2$`, `$${src} = ${ans}$`] });
      }
      const n = pick([2, 3, 4, 5, 6, 7, 9]), src = `x^6-${n * n}`, ans = `(x^3-${n})(x^3+${n})`;
      return ft({ v: 'rk3d', q: src, src, ans, rule: R.rk(), hint: ['$x^6 = (x^3)^2$'], steps: [`$x^6 = (x^3)^2$, $${n * n} = ${n}^2$`, `$${src} = ${ans}$`, L(`$${n}$ ni kub celega števila, zato se oklepaja ne razstavita naprej.`, `$${n}$ is not a perfect cube, so the brackets do not factor further.`)] });
    },
    4() {
      const x = pick(['x', 'x', 'a', 'y']);
      if (Math.random() < 0.25) {
        const k = pick([2, 3, 5]), n = ri(1, 2);
        const b = build(k, [lin(1, -n, x), lin(1, n, x), P2(`${x}^2+${n * n}`)]);
        return ft({ v: 'rk4b', q: b.src, src: b.src, ans: b.ans, rule: R.izrk(), hint: [L(`Najprej izpostavi $${k}$.`, `First take out $${k}$.`)],
          steps: [L(`Izpostavi $${k}$: $${b.src} = ${k}(${x}^4-${n ** 4})$`, `Take out $${k}$: $${b.src} = ${k}(${x}^4-${n ** 4})$`), `$${x}^4-${n ** 4} = (${x}^2-${n * n})(${x}^2+${n * n})$`, `$${x}^2-${n * n} = (${x}-${n})(${x}+${n})$`, `$${b.src} = ${b.ans}$`] });
      }
      const k = pick([2, 3, 5, 6, 7, 10, 12]), mono = pick(['', x, x, `${x}^2`]);
      const [p, n] = coprime(1, 5, 1, 9);
      const fs = [lin(p, -n, x), lin(p, n, x)]; if (mono) fs.unshift(P2(mono));
      const b = build(k, fs);
      const outer = prodStr(k, mono ? [P2(mono)] : []);
      const inner = `${cf(p * p, sq(x))}-${n * n}`;
      return ft({ v: 'rk4a', q: b.src, src: b.src, ans: b.ans, rule: R.izrk(), hint: [L(`Najprej izpostavi skupni faktor $${outer}$.`, `First take out the common factor $${outer}$.`)],
        steps: [L(`Izpostavi $${outer}$: $${b.src} = ${outer}(${inner})$`, `Take out $${outer}$: $${b.src} = ${outer}(${inner})$`), L(`V oklepaju je razlika kvadratov: $(${cf(p, x)})^2-${n}^2$`, `The bracket is a difference of squares: $(${cf(p, x)})^2-${n}^2$`), `$${b.src} = ${b.ans}$`] });
    },
    5() {
      const r = Math.random(), x = 'x';
      if (r < 0.4) {
        const d = ri(2, 4), c = ri(1, 5); let n; do { n = ri(1, 6); } while (n === c);
        const q = `(${c}+${d}${x})^2-${n * n}`;
        const b = build(1, [lin(d, c - n, x), lin(d, c + n, x)], {});
        const mid = `(${pstr(lin(d, c - n, x))})(${pstr(lin(d, c + n, x))})`;
        return ft({ v: 'rk5a', q, src: q, ans: b.ans, rule: R.rkb(), hint: [L(`Osnovi: $${c}+${d}${x}$ in $${n}$. Uporabi $A^2-B^2 = (A-B)(A+B)$.`, `Bases: $${c}+${d}${x}$ and $${n}$. Use $A^2-B^2 = (A-B)(A+B)$.`)],
          steps: [`$${q} = (${c}+${d}${x}-${n})(${c}+${d}${x}+${n})$`, L(`Uredi oklepaja: $${mid}$`, `Simplify the brackets: $${mid}$`)].concat(b.ans === mid ? [] : [L(`Izpostavi, kar se da: $${b.ans}$`, `Take out common factors: $${b.ans}$`)]) });
      }
      if (r < 0.75) {
        const d = ri(2, 3), c = ri(1, 4); let n; do { n = ri(2, 7); } while (n === c);
        const q = `${n * n}-(${c}+${d}${x})^2`;
        const f1 = lin(-d, n - c, x), f2 = lin(d, n + c, x);
        const b = build(1, [f1, f2], { constFirst: true });
        const mid = `(${pstr(f1, { constFirst: true })})(${pstr(f2, { constFirst: true })})`;
        return ft({ v: 'rk5b', q, src: q, ans: b.ans, rule: R.rkb(), hint: [L(`$${n * n} = ${n}^2$. Pazi na oklepaj pri minusu.`, `$${n * n} = ${n}^2$. Mind the bracket after the minus.`)],
          steps: [`$${q} = (${n}-(${c}+${d}${x}))(${n}+(${c}+${d}${x}))$`, `$= ${mid}$`].concat(b.ans === mid ? [] : [L(`Izpostavi skupne faktorje: $${b.ans}$`, `Take out common factors: $${b.ans}$`)]) });
      }
      const e = ri(2, 3), c = ri(1, 5), f = ri(1, 5);
      const q = `(${x}+${c})^2-(${e}${x}+${f})^2`;
      const f1 = lin(1 - e, c - f, x), f2 = lin(1 + e, c + f, x);
      const b = build(1, [f1, f2], { constFirst: true });
      return ft({ v: 'rk5c', q, src: q, ans: b.ans, rule: R.rkb(), hint: [L(`Osnovi: $${x}+${c}$ in $${e}${x}+${f}$.`, `Bases: $${x}+${c}$ and $${e}${x}+${f}$.`)],
        steps: [`$${q} = ((${x}+${c})-(${e}${x}+${f}))((${x}+${c})+(${e}${x}+${f}))$`, `$= (${pstr(f1, { constFirst: true })})(${pstr(f2, { constFirst: true })})$`, `$= ${b.ans}$`] });
    },
  };

  /* =================== SUM AND DIFFERENCE OF CUBES =================== */
  function cube(p, A, q, B, s, o) {
    o = o || {};
    const Ap = `(${p}${A})`, Bp = `(${q}${B})`;
    const f1 = P2(`${p}${A}${s > 0 ? '+' : '-'}${q}${B}`);
    const f2 = P2(`${Ap}^2${s > 0 ? '-' : '+'}${p * q}${A}${B}+${Bp}^2`);
    const opt = { constFirst: A === '' };
    const fs = [f1, f2]; if (o.mono) fs.unshift(P2(o.mono));
    const b = build(o.k || 1, fs, opt);
    const a1 = (p === 1 ? A : p + A) || String(p), b1 = (q === 1 ? B : q + B) || String(q);
    const inner = pstr(P2(`${Ap}^3${s > 0 ? '+' : '-'}${Bp}^3`), opt);
    return { b, a1, b1, inner, f1: pstr(f1, opt), f2: pstr(f2, opt) };
  }
  const cubeSteps = (c, s) => [L(`Osnovi kubov: $${c.a1}$ in $${c.b1}$`, `Bases of the cubes: $${c.a1}$ and $${c.b1}$`), s > 0 ? '$a^3+b^3 = (a+b)(a^2-ab+b^2)$' : '$a^3-b^3 = (a-b)(a^2+ab+b^2)$', `$${c.inner} = (${c.f1})(${c.f2})$`];
  const signHint = () => L('Znaki: isti, nasprotni, vedno plus.', 'Signs: same, opposite, always plus.');
  const KUB = {
    1() {
      const x = pick(VARS), n = ri(1, 5), s = pick([1, -1]);
      const c = cube(1, x, n, '', s);
      return ft({ v: 'kb1', q: c.b.src, src: c.b.src, ans: c.b.ans, rule: R.kv(s), hint: [`$${n ** 3} = ${n}^3$. ` + signHint()], steps: cubeSteps(c, s) });
    },
    2() {
      const s = pick([1, -1]), r = Math.random();
      let c;
      if (r < 0.5) { const x = pick(VARS); const [p, n] = coprime(2, 5, 1, 5); c = cube(p, x, n, '', s); }
      else if (r < 0.75) { const y = pick(['x', 'y']); const [n, p] = coprime(1, 5, 1, 4); c = cube(n, '', p, y, s); }
      else { const [p, q] = coprime(1, 4, 1, 4); if (p === 1 && q === 1) return KUB[2](); c = cube(p, 'a', q, 'b', s); }
      return ft({ v: 'kb2', q: c.b.src, src: c.b.src, ans: c.b.ans, rule: R.kv(s), hint: [L(`Zapiši oba člena kot kub: osnovi sta $${c.a1}$ in $${c.b1}$.`, `Write both terms as cubes: the bases are $${c.a1}$ and $${c.b1}$.`)], steps: cubeSteps(c, s) });
    },
    3() {
      const s = pick([1, -1]);
      if (Math.random() < 0.25) {
        const c = cube(1, 'xy', 1, '', s);
        return ft({ v: 'kb3b', q: c.b.src, src: c.b.src, ans: c.b.ans, rule: R.kv(s), hint: ['$x^3y^3 = (xy)^3$'], steps: cubeSteps(c, s) });
      }
      const x = pick(['x', 'a', 'x']), k = pick([2, 3, 5]), mono = pick(['', '', x, `${x}^2`]), n = ri(1, 4);
      const c = cube(1, x, n, '', s, { k, mono });
      const outer = prodStr(k, mono ? [P2(mono)] : []);
      return ft({ v: 'kb3a', q: c.b.src, src: c.b.src, ans: c.b.ans, rule: R.kv(s), hint: [L(`Najprej izpostavi $${outer}$.`, `First take out $${outer}$.`)],
        steps: [L(`Izpostavi $${outer}$: $${c.b.src} = ${outer}(${c.inner})$`, `Take out $${outer}$: $${c.b.src} = ${outer}(${c.inner})$`)].concat(cubeSteps(c, s).slice(2), [`$${c.b.src} = ${c.b.ans}$`]) });
    },
    4() {
      if (Math.random() < 0.6) {
        const [x, p, y, n] = pick([['x', 1, '', 1], ['x', 1, '', 2], ['x', 1, 'y', 1], ['x', 2, '', 1]]);
        const P1 = p === 1 ? x : p + x, N1 = (n === 1 && y) ? y : (n + y);
        const fs = [P2(`${P1}-${N1}`), P2(`${P1}+${N1}`), P2(`(${P1})^2+${P1}*${N1}+(${N1})^2`), P2(`(${P1})^2-${P1}*${N1}+(${N1})^2`)];
        const b = build(1, fs);
        return ft({ v: 'kb4a', q: b.src, src: b.src, ans: b.ans, rule: L('Razlika kvadratov in kubi', 'Difference of squares and cubes'), hint: [L('Šesto potenco najprej zapiši kot razliko kvadratov: $a^6-b^6 = (a^3)^2-(b^3)^2$.', 'Start with a difference of squares: $a^6-b^6 = (a^3)^2-(b^3)^2$.')],
          steps: [`$${b.src} = ${pw(pstr(P2(`(${P1})^3`)))}^2-${pw(pstr(P2(`(${N1})^3`)))}^2$`, `$= (${pstr(P2(`(${P1})^3-(${N1})^3`))})(${pstr(P2(`(${P1})^3+(${N1})^3`))})$`, L('Prvi oklepaj je razlika kubov, drugi vsota kubov.', 'The first bracket is a difference of cubes, the second a sum of cubes.'), `$${b.src} = ${b.ans}$`] });
      }
      const s = pick([1, -1]), q = pick([2, 3]);
      const c = cube(1, 'x^2', q, '', s);
      return ft({ v: 'kb4b', q: c.b.src, src: c.b.src, ans: c.b.ans, rule: R.kv(s), hint: [`$x^6 = (x^2)^3$, $${q ** 3} = ${q}^3$`],
        steps: cubeSteps(c, s).concat([L(`Faktorja se ne da več razstaviti ($${q}$ ni popolni kvadrat).`, `Neither factor splits further ($${q}$ is not a perfect square).`)]) });
    },
    5() {
      const r = Math.random();
      if (r < 0.45) {
        const cc = ri(1, 4), n = ri(1, 4), s = pick([1, -1]);
        const q = `(x+${cc})^3${s > 0 ? '+' : '-'}${n ** 3}`;
        const f1 = lin(1, cc + s * n, 'x');
        const f2 = P2(`(x+${cc})^2${s > 0 ? '-' : '+'}${n}(x+${cc})+${n * n}`);
        const b = build(1, [f1, f2]);
        return ft({ v: 'kb5a', q, src: q, ans: b.ans, rule: R.kv(s), hint: [L(`Osnovi kubov: $x+${cc}$ in $${n}$`, `Bases of the cubes: $x+${cc}$ and $${n}$`)],
          steps: [L(`Osnovi kubov: $x+${cc}$ in $${n}$`, `Bases of the cubes: $x+${cc}$ and $${n}$`), `$${q} = (x+${cc}${s > 0 ? '+' : '-'}${n})((x+${cc})^2${s > 0 ? '-' : '+'}${n}(x+${cc})+${n * n})$`, L(`Uredi: $${b.ans}$`, `Simplify: $${b.ans}$`)] });
      }
      if (r < 0.75) {
        const k = pick([2, 3, 5]);
        const b = build(k, [P2('x'), lin(1, -1, 'x'), lin(1, 1, 'x'), P2('x^2+x+1'), P2('x^2-x+1')]);
        return ft({ v: 'kb5b', q: b.src, src: b.src, ans: b.ans, rule: L('Izpostavljanje, razlika kvadratov in kubi', 'Common factor, difference of squares and cubes'), hint: [L(`Izpostavi $${k}x$, nato $x^6-1 = (x^3)^2-1^2$.`, `Take out $${k}x$, then $x^6-1 = (x^3)^2-1^2$.`)],
          steps: [`$${b.src} = ${k}x(x^6-1)$`, '$x^6-1 = (x^3-1)(x^3+1)$', '$x^3-1 = (x-1)(x^2+x+1)$, $x^3+1 = (x+1)(x^2-x+1)$', `$${b.src} = ${b.ans}$`] });
      }
      const k = pick([2, 3]), n = ri(2, 3), s = pick([1, -1]);
      const c = cube(1, 'x', n, '', s, { k, mono: 'x' });
      return ft({ v: 'kb5c', q: c.b.src, src: c.b.src, ans: c.b.ans, rule: R.kv(s), hint: [L(`Izpostavi $${k}x$.`, `Take out $${k}x$.`)],
        steps: [`$${c.b.src} = ${k}x(${c.inner})$`].concat(cubeSteps(c, s).slice(2), [`$${c.b.src} = ${c.b.ans}$`]) });
    },
  };

  /* =================== VIETA'S RULE =================== */
  function vieta(m, n, x, o) {
    o = o || {};
    const fs = [lin(1, m, x), lin(1, n, x)]; if (o.mono) fs.unshift(P2(o.mono));
    const b = build(o.k || 1, fs);
    const S = m + n, Pp = m * n;
    return { b, S, Pp, tri: pstr(P2(`${x}^2+(${S})${x}+(${Pp})`)), m, n };
  }
  const vSteps = (v, x) => [L(`Iščemo števili s produktom $${v.Pp}$ in vsoto $${v.S}$.`, `Find two numbers with product $${v.Pp}$ and sum $${v.S}$.`), L(`To sta $${v.m}$ in $${v.n}$: $${v.m}*${par(v.n)} = ${v.Pp}$, $${v.m}+${par(v.n)} = ${v.S}$`, `They are $${v.m}$ and $${v.n}$: $${v.m}*${par(v.n)} = ${v.Pp}$, $${v.m}+${par(v.n)} = ${v.S}$`), `$${v.tri} = (${pstr(lin(1, v.m, x))})(${pstr(lin(1, v.n, x))})$`];
  const VI = {
    1() {
      const x = pick(VARS), m = ri(1, 9), n = ri(1, 9), v = vieta(m, n, x);
      return ft({ v: 'vi1', q: v.b.src, src: v.b.src, ans: v.b.ans, rule: R.vi(), hint: [L(`Produkt $${v.Pp}$, vsota $${v.S}$.`, `Product $${v.Pp}$, sum $${v.S}$.`)], steps: vSteps(v, x) });
    },
    2() {
      const x = pick(VARS); let m, n;
      do { m = nz(-9, 9); n = nz(-9, 9); } while ((m > 0 && n > 0) || m === -n || Math.abs(m * n) > 60);
      const v = vieta(m, n, x);
      return ft({ v: 'vi2', q: v.b.src, src: v.b.src, ans: v.b.ans, rule: R.vi(), hint: [L(`Produkt $${v.Pp}$, vsota $${v.S}$. `, `Product $${v.Pp}$, sum $${v.S}$. `) + (v.Pp < 0 ? L('Produkt je negativen: števili imata različna predznaka.', 'The product is negative: the numbers have opposite signs.') : L('Produkt je pozitiven, vsota negativna: obe števili sta negativni.', 'Positive product, negative sum: both numbers are negative.'))], steps: vSteps(v, x) });
    },
    3() {
      const r = Math.random(), x = 'x'; let m, n;
      do { m = nz(-7, 7); n = nz(-7, 7); } while (m === -n);
      if (r < 0.45) {
        const k = ri(2, 5), v = vieta(m, n, x, { k });
        return ft({ v: 'vi3a', q: v.b.src, src: v.b.src, ans: v.b.ans, rule: R.izvi(), hint: [L(`Najprej izpostavi $${k}$.`, `First take out $${k}$.`)], steps: [L(`Izpostavi $${k}$: $${v.b.src} = ${k}(${v.tri})$`, `Take out $${k}$: $${v.b.src} = ${k}(${v.tri})$`)].concat(vSteps(v, x).slice(0, 2), [`$${v.b.src} = ${v.b.ans}$`]) });
      }
      if (r < 0.75) {
        const v = vieta(m, n, x, { mono: x });
        return ft({ v: 'vi3b', q: v.b.src, src: v.b.src, ans: v.b.ans, rule: R.izvi(), hint: [L('Najprej izpostavi $x$.', 'First take out $x$.')], steps: [L(`Izpostavi $x$: $${v.b.src} = x(${v.tri})$`, `Take out $x$: $${v.b.src} = x(${v.tri})$`)].concat(vSteps(v, x).slice(0, 2), [`$${v.b.src} = ${v.b.ans}$`]) });
      }
      const b = build(1, [P2(`x+(${m})y`), P2(`x+(${n})y`)]);
      return ft({ v: 'vi3c', q: b.src, src: b.src, ans: b.ans, rule: R.vi(), hint: [L(`Kot $x^2+(${m + n})x+(${m * n})$, le da drugi člen nosi $y$.`, `Like $x^2+(${m + n})x+(${m * n})$, only the second term carries $y$.`)],
        steps: [L(`Produkt $${m * n}$, vsota $${m + n}$: števili $${m}$ in $${n}$`, `Product $${m * n}$, sum $${m + n}$: numbers $${m}$ and $${n}$`), `$${b.src} = ${b.ans}$`] });
    },
    4() {
      const opts = [-1, -4, -9, -16, -25, 1, 2, 3, 4, 5];
      let m, n; do { m = pick(opts); n = pick(opts); } while (m === n || (m > 0 && n > 0));
      const facs = t => t < 0 ? [lin(1, -Math.sqrt(-t), 'x'), lin(1, Math.sqrt(-t), 'x')] : [P2(`x^2+${t}`)];
      const b = build(1, facs(m).concat(facs(n)));
      const uq = pstr(P2(`u^2+(${m + n})u+(${m * n})`));
      return ft({ v: 'vi4', q: b.src, src: b.src, ans: b.ans, rule: L('Vieta z x² in razlika kvadratov', "Vieta's rule with x² and difference of squares"), hint: [L(`Vzemi $u = x^2$: $${uq}$.`, `Let $u = x^2$: $${uq}$.`)],
        steps: [L(`Zamenjava $u = x^2$: $${uq} = (u${sg(m)})(u${sg(n)})$`, `Substitute $u = x^2$: $${uq} = (u${sg(m)})(u${sg(n)})$`), `$${b.src} = (x^2${sg(m)})(x^2${sg(n)})$`, L('Oklepaj z minusom je razlika kvadratov, s plusom ostane.', 'A bracket with minus is a difference of squares, one with plus stays.'), `$${b.src} = ${b.ans}$`] });
    },
    5() {
      const r = Math.random();
      if (r < 0.4) {
        const c = ri(1, 4); let m, n; do { m = nz(-6, 6); n = nz(-6, 6); } while (m === -n);
        const p = m + n, q = m * n;
        const pc = p === 1 ? '+' : p === -1 ? '-' : sg(p);
        const Q = `(x+${c})^2${pc}(x+${c})${sg(q)}`;
        const b = build(1, [lin(1, c + m, 'x'), lin(1, c + n, 'x')]);
        return ft({ v: 'vi5a', q: Q, src: Q, ans: b.ans, rule: L('Vieta z zamenjavo', "Vieta's rule with substitution"), hint: [L(`Vzemi $u = x+${c}$.`, `Let $u = x+${c}$.`)],
          steps: [`$u = x+${c}$: $${pstr(P2(`u^2+(${p})u+(${q})`))} = (u${sg(m)})(u${sg(n)})$`, L(`Nazaj: $(x+${c}${sg(m)})(x+${c}${sg(n)})$`, `Back: $(x+${c}${sg(m)})(x+${c}${sg(n)})$`), `$= ${b.ans}$`] });
      }
      if (r < 0.7) {
        const k = ri(2, 4); let m, n; do { m = nz(-5, 5); n = nz(-5, 5); } while (m === -n);
        const v = vieta(m, n, 'x', { k, mono: 'x' });
        return ft({ v: 'vi5b', q: v.b.src, src: v.b.src, ans: v.b.ans, rule: R.izvi(), hint: [L(`Izpostavi $${k}x$.`, `Take out $${k}x$.`)], steps: [`$${v.b.src} = ${k}x(${v.tri})$`].concat(vSteps(v, 'x').slice(0, 2), [`$${v.b.src} = ${v.b.ans}$`]) });
      }
      const k = pick([2, 3]); const [s, t] = pick([[1, 2], [1, 3], [2, 3], [1, 4]]);
      const b = build(k, [lin(1, -s, 'x'), lin(1, s, 'x'), lin(1, -t, 'x'), lin(1, t, 'x')]);
      return ft({ v: 'vi5c', q: b.src, src: b.src, ans: b.ans, rule: L('Izpostavljanje, Vieta in razlika kvadratov', "Common factor, Vieta's rule and difference of squares"), hint: [L(`Izpostavi $${k}$, nato $u = x^2$.`, `Take out $${k}$, then let $u = x^2$.`)],
        steps: [`$${b.src} = ${k}(x^4-${s * s + t * t}x^2+${s * s * t * t})$`, `$u = x^2$: $(u-${s * s})(u-${t * t})$`, `$= ${k}(x^2-${s * s})(x^2-${t * t})$`, `$= ${b.ans}$`] });
    },
  };

  /* =================== MIXED FACTORING =================== */
  const IZP = {
    1() {
      const x = pick(['x', 'a']), k = ri(2, 6), e = ri(1, 3);
      const [a, b0] = coprime(1, 5, 1, 7);
      const mono = e > 1 ? `${x}^${e}` : x;
      const bb = build(k, [P2(mono), lin(a, b0, x)]);
      return ft({ v: 'iz1', q: bb.src, src: bb.src, ans: bb.ans, rule: R.izp(), hint: [L('Kaj imata oba člena skupnega (število in spremenljivko)?', 'What do both terms share (number and variable)?')], steps: [L(`Skupni faktor je $${prodStr(k, [P2(mono)])}$.`, `The common factor is $${prodStr(k, [P2(mono)])}$.`), `$${bb.src} = ${bb.ans}$`] });
    },
    2() {
      const k = ri(2, 6);
      const tri = pick(['x^2+x+1', 'x^2+2x+3', '2x^2-x+3', 'x^2-3x+5', '3x^2+2x-4']);
      const mono = pick(['x', 'x^2']);
      const bb = build(k, [P2(mono), P2(tri)]);
      return ft({ v: 'iz2', q: bb.src, src: bb.src, ans: bb.ans, rule: R.izp(), hint: [L('Poišči največji skupni delitelj koeficientov in najnižjo potenco $x$.', 'Find the gcd of the coefficients and the lowest power of $x$.')], steps: [L(`Skupni faktor: $${prodStr(k, [P2(mono)])}$`, `Common factor: $${prodStr(k, [P2(mono)])}$`), `$${bb.src} = ${bb.ans}$`] });
    },
  };
  const ZD = {
    1() {
      const a = nz(-6, 6), b = ri(1, 9);
      const bb = build(1, [lin(1, a, 'x'), P2(`x^2+${b}`)]);
      return ft({ v: 'zd1', q: bb.src, src: bb.src, ans: bb.ans, rule: R.zd(), hint: [L('Štirje členi: združi po dva in iz vsakega para izpostavi.', 'Four terms: group them in pairs and factor each pair.')],
        steps: [`$${bb.src} = x^2(${pstr(lin(1, a, 'x'))})+${b}(${pstr(lin(1, a, 'x'))})$`, `$= ${bb.ans}$`] });
    },
    2() {
      if (Math.random() < 0.3) {
        const [m, n] = pick([['a', 'b'], ['m', 'n']]); const [p, q] = pick([['x', 'y'], ['x', '2'], ['3', 'y']]);
        const bb = build(1, [P2(`${m}+${n}`), P2(`${p}+${q}`)]);
        return ft({ v: 'zd2b', q: bb.src, src: bb.src, ans: bb.ans, rule: R.zd(), hint: [L('Združi člena z isto črko.', 'Group the terms with the same letter.')], steps: [L(`Združi in izpostavi: $${bb.ans}$`, `Group and factor: $${bb.ans}$`)] });
      }
      const a = nz(-5, 5), s = ri(1, 4);
      const bb = build(1, [lin(1, a, 'x'), lin(1, -s, 'x'), lin(1, s, 'x')]);
      return ft({ v: 'zd2', q: bb.src, src: bb.src, ans: bb.ans, rule: L('Združevanje in razlika kvadratov', 'Grouping and difference of squares'), hint: [L('Združi po dva člena, nato preveri, ali je kateri oklepaj razlika kvadratov.', 'Group in pairs, then check whether a bracket is a difference of squares.')],
        steps: [`$${bb.src} = x^2(${pstr(lin(1, a, 'x'))})-${s * s}(${pstr(lin(1, a, 'x'))})$`, `$= (${pstr(lin(1, a, 'x'))})(x^2-${s * s})$`, `$= ${bb.ans}$`] });
    },
  };
  const MIXP = { 1: [RK[1], VI[1], IZP[1], KUB[1]], 2: [RK[2], VI[2], KUB[2], IZP[2], ZD[1], RK[3]], 3: [RK[3], KUB[3], VI[3], ZD[1], IZP[2], RK[4]], 4: [RK[4], KUB[4], VI[4], ZD[2], VI[3]], 5: [RK[5], KUB[5], VI[5], ZD[2], RK[4], KUB[4]] };
  const MIX = {}; [1, 2, 3, 4, 5].forEach(l => { MIX[l] = () => Object.assign(pick(MIXP[l])(), { hideRule: true }); });

  /* =================== DIVISION THEOREM =================== */
  const num = o => Object.assign({ type: 'num' }, o);
  const kq = (k, o) => [{ l: L('k', 'q'), a: k }, { l: L('o', 'r'), a: o }];
  const DE = {
    1() {
      const b = ri(3, 13), a = ri(40, 400), k = Math.floor(a / b), o = a - k * b;
      return num({ v: 'de1', prompt: L(`Deljenec je $${a}$, delitelj $${b}$. Izračunaj količnik in ostanek.`, `The dividend is $${a}$, the divisor $${b}$. Find the quotient and the remainder.`), fields: kq(k, o),
        hint: [L(`Koliko je največji večkratnik $${b}$, ki ne preseže $${a}$?`, `What is the largest multiple of $${b}$ not exceeding $${a}$?`)], steps: [L(`$a = k*b+o$, $0 ≤ o < ${b}$`, `$a = q*b+r$, $0 ≤ r < ${b}$`), `$${k}*${b} = ${k * b}$, $${a}-${k * b} = ${o}$`, `$${a} = ${k}*${b}+${o}$`] });
    },
    2() {
      const r = Math.random();
      const b = ri(12, 140), k = ri(3, 25), o = ri(0, b - 1), a = k * b + o;
      if (r < 0.4) return num({ v: 'de2a', prompt: L(`Če število $x$ delimo s številom $${b}$, dobimo količnik $${k}$ in ostanek $${o}$. Izračunaj $x$.`, `Dividing $x$ by $${b}$ gives quotient $${k}$ and remainder $${o}$. Find $x$.`), fields: [{ l: 'x', a }],
        hint: [L('$x = k*b+o$', '$x = q*b+r$')], steps: [`$x = ${k}*${b}+${o}$`, `$x = ${k * b}+${o} = ${a}$`] });
      if (r < 0.8) return num({ v: 'de2b', prompt: L(`Če število $${a}$ delimo s številom $x$, dobimo količnik $${k}$ in ostanek $${o}$. Izračunaj $x$.`, `Dividing $${a}$ by $x$ gives quotient $${k}$ and remainder $${o}$. Find $x$.`), fields: [{ l: 'x', a: b }],
        hint: [L('Najprej odštej ostanek, nato deli s količnikom.', 'Subtract the remainder, then divide by the quotient.')], steps: [`$${a}-${o} = ${a - o}$`, `$${a - o}:${k} = ${b}$`, L(`Preizkus: $${b}*${k}+${o} = ${a}$ in $${o} < ${b}$`, `Check: $${b}*${k}+${o} = ${a}$ and $${o} < ${b}$`)] });
      const n = ri(30, 250), d = ri(3, 12), dm = divmod(n, d);
      return num({ v: 'de2c', prompt: L(`Koliko je ostanek pri deljenju $${n}$ s $${d}$?`, `What is the remainder when $${n}$ is divided by $${d}$?`), fields: [{ l: L('o', 'r'), a: dm.o }], hint: [L('$n = k*d+o$', '$n = q*d+r$')], steps: [`$${n} = ${dm.k}*${d}+${dm.o}$`] });
    },
    3() {
      let a, b;
      if (Math.random() < 0.65) { a = -ri(5, 150); b = ri(2, 12); } else { a = ri(5, 150) * pick([1, -1]); b = -ri(2, 12); }
      const { k, o } = divmod(a, b);
      return num({ v: 'de3', prompt: L(`Deljenec je $${a}$, delitelj $${b}$. Izračunaj količnik in ostanek ($0 ≤ o < |b|$).`, `The dividend is $${a}$, the divisor $${b}$. Find the quotient and the remainder ($0 ≤ r < |b|$).`), fields: kq(k, o),
        hint: [L('Ostanek ne sme biti negativen. Količnik izberi tako, da $k*b$ ni večji od deljenca.', 'The remainder cannot be negative. Pick the quotient so that $q*b$ does not exceed the dividend.')], steps: [L(`$${a} = k*(${b})+o$, $0 ≤ o < ${Math.abs(b)}$`, `$${a} = q*(${b})+r$, $0 ≤ r < ${Math.abs(b)}$`), `$${k}*(${b}) = ${k * b}$`, `$${a}-(${k * b}) = ${o}$`, `$${a} = ${k}*(${b})+${o}$`] });
    },
    4() {
      if (Math.random() < 0.55) {
        const b = ri(13, 150), a = ri(1000, 9999), k = Math.floor(a / b), o = a - k * b;
        return num({ v: 'de4a', prompt: L(`Izračunaj količnik in ostanek, če je deljenec $${a}$, delitelj pa $${b}$.`, `Find the quotient and remainder of $${a}$ divided by $${b}$.`), fields: kq(k, o),
          hint: [L('Pisno deli ali oceni: $k*b$ mora biti tik pod deljencem.', 'Long division, or estimate: $q*b$ must be just below the dividend.')], steps: [`$${k}*${b} = ${k * b}$`, `$${a}-${k * b} = ${o}$`, L(`$${a}:${b} = ${k}$, ost. $${o}$`, `$${a}:${b} = ${k}$, rem. $${o}$`)] });
      }
      const b = ri(100, 400), k = ri(11, 60), o = ri(1, b - 1), a = k * b + o;
      return num({ v: 'de4b', prompt: L(`Izračunaj delitelj, če je deljenec $${a}$, količnik $${k}$ in ostanek $${o}$.`, `Find the divisor if the dividend is $${a}$, the quotient $${k}$ and the remainder $${o}$.`), fields: [{ l: 'x', a: b }],
        hint: [L('$x = (a-o):k$', '$x = (a-r):q$')], steps: [`$${a}-${o} = ${a - o}$`, `$${a - o}:${k} = ${b}$`] });
    },
    5() {
      const x0 = ri(1, 9), c = ri(1, 4), p = pick([1, 1, 2]), d = ri(0, 5);
      const linR = Math.random() < 0.4;
      const f = linR ? ri(0, c - 1) : 0, e = linR ? 0 : ri(0, x0 + c - 1);
      const rS = linR ? pstr(P2(`x+${f}`)) : String(e);
      const qS = pstr(P2(`${p}x+${d}`)), dS = `x+${c}`;
      const Lx = P2(`(${d + p * x0})(x+${c})+${linR ? `x+${f}` : e}`), LS = pstr(Lx);
      const rhs = P2(`(${qS})(${dS})+${linR ? `(x+${f})` : e}`);
      const left = P.add(rhs, Lx, -1);
      const qv = p * x0 + d, rv = linR ? x0 + f : e, Lv = qv * (x0 + c) + rv;
      const fx = prodStr(p, [P2(`x-${x0}`), P2(`x+${c}`)]);
      const steps = [`$${LS} = (${qS})(${dS})+${linR ? '(' + rS + ')' : rS}$`, L(`Desno zmnoži: $${LS} = ${pstr(rhs)}$`, `Expand the right side: $${LS} = ${pstr(rhs)}$`), L(`Vse na levo: $${pstr(left)}$`, `Move everything to one side: $${pstr(left)}$`), L(`Razstavi: $${fx}$`, `Factor: $${fx}$`), L(`Rešitvi: $x = ${x0}$ ali $x = ${-c}$. Pri $x = ${-c}$ bi bil delitelj $0$, zato odpade.`, `Solutions: $x = ${x0}$ or $x = ${-c}$. At $x = ${-c}$ the divisor would be $0$, so it is rejected.`), L(`Preizkus za $x = ${x0}$: $${Lv} = ${qv}*${x0 + c}+${rv}$ in $0 ≤ ${rv} < ${x0 + c}$`, `Check $x = ${x0}$: $${Lv} = ${qv}*${x0 + c}+${rv}$ and $0 ≤ ${rv} < ${x0 + c}$`)];
      return num({ v: 'de5', prompt: L(`Pri deljenju števila $${LS}$ s številom $${dS}$ dobimo količnik $${qS}$ in ostanek $${rS}$. Določi celo število $x$.`, `Dividing $${LS}$ by $${dS}$ gives quotient $${qS}$ and remainder $${rS}$. Find the integer $x$.`), fields: [{ l: 'x', a: x0 }],
        hint: [L('Zapiši $a = k*b+o$ z izrazi, zmnoži in razstavi po Vietovem pravilu.', "Write $a = q*b+r$ with the expressions, expand and factor with Vieta's rule.")], steps });
    },
  };

  /* =================== DIVISIBILITY RULES =================== */
  const DEC = { 2: [2], 3: [3], 4: [4], 5: [5], 8: [8], 9: [9], 10: [10], 11: [11], 25: [25], 125: [125], 6: [2, 3], 12: [4, 3], 15: [3, 5], 18: [2, 9], 20: [4, 5], 22: [2, 11], 33: [3, 11], 36: [4, 9], 44: [4, 11], 45: [5, 9], 55: [5, 11], 66: [2, 3, 11], 72: [8, 9], 99: [9, 11] };
  const dsum = s => s.split('').reduce((r, c) => r + +c, 0);
  const alt = s => s.split('').reverse().reduce((r, c, i) => r + (i % 2 ? -1 : 1) * +c, 0);
  const altStr = s => s.split('').reverse().map((c, i) => (i ? (i % 2 ? '-' : '+') : '') + c).join('');
  const okw = b => (b ? L('deljivo', 'divisible') : L('ni deljivo', 'not divisible'));
  function why(N, d) {
    const s = String(N);
    if (d === 2 || d === 5 || d === 10) return L(`Zadnja števka je $${s.slice(-1)}$.`, `The last digit is $${s.slice(-1)}$.`);
    if (d === 4 || d === 25) return L(`Zadnji dve števki: $${s.slice(-2)}$, `, `Last two digits: $${s.slice(-2)}$, `) + okw(+s.slice(-2) % d === 0) + L(` s $${d}$.`, ` by $${d}$.`);
    if (d === 8 || d === 125) return L(`Zadnje tri števke: $${s.slice(-3)}$, `, `Last three digits: $${s.slice(-3)}$, `) + okw(+s.slice(-3) % d === 0) + L(` z $${d}$.`, ` by $${d}$.`);
    if (d === 3 || d === 9) return L(`Vsota števk: $${s.split('').join('+')} = ${dsum(s)}$, `, `Digit sum: $${s.split('').join('+')} = ${dsum(s)}$, `) + okw(dsum(s) % d === 0) + L(` z $${d}$.`, ` by $${d}$.`);
    if (d === 11) return L(`Alternirajoča vsota od desne: $${altStr(s)} = ${alt(s)}$, `, `Alternating sum from the right: $${altStr(s)} = ${alt(s)}$, `) + okw(alt(s) % 11 === 0) + L(' z $11$.', ' by $11$.');
    const parts = DEC[d];
    return L(`$${d} = ${parts.join('*')}$ (tuji števili): deljivo mora biti z ${parts.map(p => '$' + p + '$').join(' in ')}. `, `$${d} = ${parts.join('*')}$ (coprime): it must be divisible by ${parts.map(p => '$' + p + '$').join(' and ')}. `) + parts.map(p => why(N, p)).join(' ');
  }
  const yn = o => Object.assign({ type: 'yn' }, o);
  function ynDiv(ds, v) {
    const d = pick(ds), yes = Math.random() < 0.5;
    let N;
    for (let i = 0; i < 400; i++) {
      N = yes ? d * ri(Math.ceil(100 / d), Math.floor(999999 / d)) : ri(100, 999999);
      if ((N % d === 0) === yes && String(N).length >= 3) break;
    }
    if (yes && Math.random() < 0.5 && N < 10000) N = d * ri(Math.ceil(10000 / d), Math.floor(999999 / d));
    const ok = N % d === 0;
    return yn({ v, prompt: L(`Ali je število $${N}$ deljivo z $${d}$?`, `Is $${N}$ divisible by $${d}$?`), a: ok, hint: [d === 11 ? L('Alternirajoča vsota števk od desne.', 'Alternating digit sum from the right.') : DEC[d].length > 1 ? `$${d} = ${DEC[d].join('*')}$` : L('Uporabi kriterij za to število.', 'Use the rule for this divisor.')], steps: [why(N, d), ok ? L(`Da, $${d} | ${N}$.`, `Yes, $${d} | ${N}$.`) : L(`Ne, $${d} ∤ ${N}$.`, `No, $${d} ∤ ${N}$.`)] });
  }
  const xset = ok => (ok.length ? '{' + ok.join(', ') + '}' : '∅');
  function digitTask(divs, v, allowNone) {
    for (let tries = 0; tries < 500; tries++) {
      const d = pick(divs), Ln = ri(4, 6), k = ri(1, Math.min(3, Ln - 1));
      const pos = shuffle([...Array(Ln).keys()]).slice(0, k);
      const tpl = [...Array(Ln)].map((_, i) => pos.includes(i) ? 'x' : String(i === 0 ? ri(1, 9) : ri(0, 9)));
      const S = [];
      for (let x = 0; x <= 9; x++) { if (x === 0 && tpl[0] === 'x') continue; const n = +tpl.join('').replace(/x/g, x); if (n % d === 0) S.push(x); }
      if (S.length > 2 || (S.length === 0 && !(allowNone && Math.random() < 0.12))) continue;
      const T = tpl.join(''), parts = DEC[d], lines = [];
      if (parts.length > 1) lines.push(L(`$${d} = ${parts.join('*')}$, števili sta tuji: število mora biti deljivo z ${parts.map(p => '$' + p + '$').join(' in ')}.`, `$${d} = ${parts.join('*')}$ with coprime factors: the number must be divisible by ${parts.map(p => '$' + p + '$').join(' and ')}.`));
      parts.forEach(p => {
        const ok = []; for (let x = 0; x <= 9; x++) { if (x === 0 && tpl[0] === 'x') continue; if (+T.replace(/x/g, x) % p === 0) ok.push(x); }
        if (p === 3 || p === 9) { const c = dsum(T.replace(/x/g, '')), kx = (T.match(/x/g) || []).length; lines.push(L(`Za $${p}$: vsota števk $${c}+${kx > 1 ? kx : ''}x$ mora biti deljiva s $${p}$ → $x ∈ ${xset(ok)}$`, `For $${p}$: the digit sum $${c}+${kx > 1 ? kx : ''}x$ must be divisible by $${p}$ → $x ∈ ${xset(ok)}$`)); }
        else if (p === 11) { const rev = T.split('').reverse(); let c = 0, kx = 0; rev.forEach((ch, i) => { const s2 = i % 2 ? -1 : 1; if (ch === 'x') kx += s2; else c += s2 * +ch; }); lines.push(L(`Za $11$: alternirajoča vsota od desne $${pstr(P2(`${kx}x+(${c})`))}$ mora biti $0$, $±11$, $±22$ … → $x ∈ ${xset(ok)}$`, `For $11$: the alternating sum from the right $${pstr(P2(`${kx}x+(${c})`))}$ must be $0$, $±11$, $±22$ … → $x ∈ ${xset(ok)}$`)); }
        else { const nd = { 2: 1, 5: 1, 10: 1, 4: 2, 25: 2, 8: 3, 125: 3 }[p]; lines.push(L(`Za $${p}$: ${nd === 1 ? 'zadnja števka' : nd === 2 ? 'zadnji dve števki' : 'zadnje tri števke'} $${T.slice(-nd)}$ → $x ∈ ${xset(ok)}$`, `For $${p}$: ${nd === 1 ? 'last digit' : nd === 2 ? 'last two digits' : 'last three digits'} $${T.slice(-nd)}$ → $x ∈ ${xset(ok)}$`)); }
      });
      lines.push(S.length ? L(`Vsi pogoji hkrati: $x = ${S.join('$ ali $x = ')}$`, `All conditions at once: $x = ${S.join('$ or $x = ')}$`) : L('Noben $x$ ne izpolni vseh pogojev: ni rešitve.', 'No $x$ satisfies all conditions: no solution.'));
      return { type: 'set', v, prompt: L(`Določi števko $x$, da bo število $${T}$ deljivo z $${d}$. Če je rešitev več, naštej vse.`, `Find the digit $x$ so that $${T}$ is divisible by $${d}$. If there are several, list all.`), a: S, none: allowNone, hint: [parts.length > 1 ? L(`$${d} = ${parts.join('*')}$: preveri oba kriterija.`, `$${d} = ${parts.join('*')}$: check both rules.`) : L(`Kriterij za $${d}$.`, `The rule for $${d}$.`)], steps: lines };
    }
    return digitTask([9], v, false);
  }
  const DV_OPTS = [2, 3, 4, 5, 6, 8, 9, 10, 11, 25];
  const DJ = {
    1: () => ynDiv([2, 5, 10, 4, 25, 3, 9], 'dj1'),
    2: () => ynDiv([8, 125, 11, 11, 6, 12, 15, 18, 20], 'dj2'),
    3() {
      let N, A;
      for (let i = 0; i < 300; i++) {
        N = pick([36, 120, 99, 150, 132, 72, 165, 88, 225, 198, 264, 275, 180, 330]) * ri(3, 400);
        if (N < 1000 || N > 999999) continue;
        A = DV_OPTS.filter(d => N % d === 0);
        if (A.length >= 2 && A.length <= 8) break;
      }
      return { type: 'grid', v: 'dj3', prompt: L(`Označi vsa števila, s katerimi je deljivo število $${N}$.`, `Mark every number that divides $${N}$.`), n: N, opts: DV_OPTS, a: A, hint: [L('Najprej zadnje števke (2, 4, 5, 8, 10, 25), nato vsoto števk (3, 9) in alternirajočo vsoto (11).', 'First the last digits (2, 4, 5, 8, 10, 25), then the digit sum (3, 9) and the alternating sum (11).')], steps: DV_OPTS.map(d => `**${d}: ${N % d === 0 ? L('da', 'yes') : L('ne', 'no')}.** ` + why(N, d)) };
    },
    4() {
      if (Math.random() < 0.3) {
        const T = pick(['41x6', '3x52', '7x14', '52x8', '6x30', '1x74']); const pr = pick([[9, 2], [3, 4], [3, 5], [9, 5]]);
        const d = pr[0] * pr[1];
        const S = []; for (let x = 0; x <= 9; x++) if (+T.replace('x', x) % d === 0) S.push(x);
        if (S.length >= 1 && S.length <= 2) return { type: 'set', v: 'dj4b', prompt: L(`Določi števko $x$, da bo število $${T}$ deljivo z $${pr[0]}$ in $${pr[1]}$. Če je rešitev več, naštej vse.`, `Find the digit $x$ so that $${T}$ is divisible by $${pr[0]}$ and $${pr[1]}$. If there are several, list all.`), a: S, hint: [L('Preveri oba kriterija posebej.', 'Check each rule separately.')], steps: [why(+T.replace('x', S[0]), pr[0]), why(+T.replace('x', S[0]), pr[1]), `$x = ${S.join(L('$ ali $x = ', '$ or $x = '))}$`] };
      }
      return digitTask([3, 9, 4, 11, 6, 8, 11], 'dj4', false);
    },
    5: () => digitTask([12, 15, 18, 33, 33, 36, 44, 45, 66, 72, 99], 'dj5', true),
  };

  /* =================== PRIMES =================== */
  const sqrtCheck = n => { const r = Math.floor(Math.sqrt(n)); const ps = primesUpTo(r); return { r, ps, div: ps.find(p => n % p === 0) }; };
  function primeSteps(n) {
    const c = sqrtCheck(n), rt = c.r * c.r === n ? '= ' + c.r : '≈ ' + dec(Math.sqrt(n), 1);
    const s = [L(`$√${n} ${rt}$, preveri praštevila do $${c.r}$: $${c.ps.join(', ')}$.`, `$√${n} ${rt}$, test the primes up to $${c.r}$: $${c.ps.join(', ')}$.`)];
    if (c.div) s.push(L(`$${n} = ${c.div}*${n / c.div}$, zato ni praštevilo.`, `$${n} = ${c.div}*${n / c.div}$, so it is not prime.`), L(`Razcep: $${factStr(n)}$`, `Factorization: $${factStr(n)}$`));
    else s.push(L(`Nobeno ne deli $${n}$, zato je $${n}$ praštevilo.`, `None divides $${n}$, so $${n}$ is prime.`));
    return s;
  }
  function pickComposite(lo, hi, minP) { for (;;) { const ps = primesUpTo(Math.floor(Math.sqrt(hi))).filter(p => p >= minP); const p = pick(ps), q = pick(ps.filter(x => x >= p)); const n = p * q; if (n >= lo && n <= hi) return n; } }
  function pickPrime(lo, hi) { for (;;) { const n = ri(lo, hi); if (isPrime(n)) return n; } }
  function ladder(n) { const s = []; let m = n; for (let p = 2; m > 1;) { if (m % p === 0) { s.push(`$${m}:${p} = ${m / p}$`); m /= p; } else p++; } return [s.join(', ')]; }
  const factTask = (n, v) => ({ type: 'fact', v, n, prompt: L(`Razcepi število $${n}$ na prafaktorje.`, `Write $${n}$ as a product of primes.`), hint: [L('Deli z najmanjšim praštevilom, dokler gre: 2, 3, 5, 7, 11 …', 'Divide by the smallest prime while you can: 2, 3, 5, 7, 11 …')], steps: ladder(n).concat([`$${n} = ${factStr(n)}$`]) });
  const PR = {
    1() {
      const pr = Math.random() < 0.5; const n = pr ? pickPrime(20, 150) : pickComposite(20, 150, 3);
      return yn({ v: 'pr1', prompt: L(`Ali je $${n}$ praštevilo?`, `Is $${n}$ prime?`), a: isPrime(n), yes: L('Je praštevilo', 'Prime'), no: L('Ni praštevilo', 'Not prime'), hint: [L('Dovolj je preveriti deljivost s praštevili do $√n$.', 'It is enough to test the primes up to $√n$.')], steps: primeSteps(n) });
    },
    2() {
      let n; do { n = [2, 2, 3, 3, 5, 7, 11, 13].sort(() => Math.random() - 0.5).slice(0, ri(3, 5)).reduce((a, b) => a * b, 1); } while (n > 1500 || n < 40);
      return factTask(n, 'pr2');
    },
    3() {
      const pr = Math.random() < 0.45; const n = pr ? pickPrime(200, 1000) : pickComposite(200, 1000, 11);
      return { type: 'prime', v: 'pr3', n, a: isPrime(n), prompt: L(`Preveri, ali je število $${n}$ praštevilo.`, `Check whether $${n}$ is prime.`), hint: [`$√${n} ≈ ${Math.floor(Math.sqrt(n))}$`], steps: primeSteps(n) };
    },
    4() {
      if (Math.random() < 0.45) {
        const n = ri(150, 2200), r = Math.floor(Math.sqrt(n)), ps = primesUpTo(r);
        return num({ v: 'pr4a', prompt: L(`Do katerega največjega praštevila moraš preveriti deljivost, da ugotoviš, ali je $${n}$ praštevilo?`, `Up to which largest prime must you test divisibility to decide whether $${n}$ is prime?`), fields: [{ l: 'p', a: ps[ps.length - 1] }],
          hint: [L('Poišči $√n$ in vzemi največje praštevilo, ki ni večje.', 'Find $√n$ and take the largest prime not above it.')], steps: [`$${r}^2 = ${r * r} ≤ ${n} < ${(r + 1) ** 2} = ${r + 1}^2$`, L(`Največje praštevilo, ki ni večje od $${r}$, je $${ps[ps.length - 1]}$.`, `The largest prime not above $${r}$ is $${ps[ps.length - 1]}$.`)] });
      }
      let n; do { n = [2, 2, 2, 3, 3, 3, 5, 7, 11, 13].sort(() => Math.random() - 0.5).slice(0, ri(4, 6)).reduce((a, b) => a * b, 1); } while (n > 10000 || n < 300);
      return factTask(n, 'pr4b');
    },
    5() {
      const pr = Math.random() < 0.4; const n = pr ? pickPrime(1000, 2500) : pickComposite(1000, 2500, 23);
      return { type: 'prime', v: 'pr5', n, a: isPrime(n), prompt: L(`Preveri, ali je število $${n}$ praštevilo.`, `Check whether $${n}$ is prime.`), hint: [`$√${n} ≈ ${Math.floor(Math.sqrt(n))}$`], steps: primeSteps(n) };
    },
  };

  /* =================== GCD AND LCM =================== */
  const Dn = () => L('D', 'gcd'), Vn = () => L('v', 'lcm');
  function exps(n) { const o = {}; factorize(n).forEach(([p, e]) => { o[p] = e; }); return o; }
  function dvSteps(a, b, euc) {
    const D = gcd(a, b), V = lcm(a, b), s = [];
    if (euc) {
      const st = euclid(Math.max(a, b), Math.min(a, b));
      s.push(L('Evklidov algoritem: ', "Euclid's algorithm: ") + st.map(x => `$${x.a} = ${x.k}*${x.b}+${x.o}$`).join(', '));
      s.push(L(`Zadnji neničelni ostanek: $D(${a}, ${b}) = ${D}$`, `Last nonzero remainder: $gcd(${a}, ${b}) = ${D}$`));
      s.push(`$${Vn()} = ${a}*${b}:${D} = ${V}$`);
    } else {
      const ea = exps(a), eb = exps(b), ps = [...new Set(Object.keys(ea).concat(Object.keys(eb)).map(Number))].sort((x, y) => x - y);
      s.push(`$${a} = ${factStr(a)}$, $${b} = ${factStr(b)}$`);
      const dS = ps.filter(p => ea[p] && eb[p]).map(p => p + (Math.min(ea[p], eb[p]) > 1 ? '^' + Math.min(ea[p], eb[p]) : '')).join('*') || '1';
      const vS = ps.map(p => p + (Math.max(ea[p] || 0, eb[p] || 0) > 1 ? '^' + Math.max(ea[p] || 0, eb[p] || 0) : '')).join('*');
      s.push(L('$D$: skupni prafaktorji z najmanjšimi eksponenti: ', '$gcd$: common primes with the smallest exponents: ') + `$${dS === String(D) ? D : dS + ' = ' + D}$`);
      s.push(L('$v$: vsi prafaktorji z največjimi eksponenti: ', '$lcm$: all primes with the largest exponents: ') + `$${vS === String(V) ? V : vS + ' = ' + V}$`);
    }
    s.push(L('Preizkus: ', 'Check: ') + `$${Dn()}*${Vn()} = ${D}*${V} = ${a * b} = ${a}*${b}$`);
    return s;
  }
  function pairDV(glo, ghi, mlo, mhi, alo, ahi) {
    for (;;) { const g = ri(glo, ghi); let m, n; do { m = ri(mlo, mhi); n = ri(mlo, mhi); } while (m === n || gcd(m, n) !== 1); const a = g * m, b = g * n; if (a >= alo && b >= alo && a <= ahi && b <= ahi) return Math.random() < 0.5 ? [a, b] : [b, a]; }
  }
  const dvTask = (a, b, v, euc) => num({ v, prompt: L(`Izračunaj $D(${a}, ${b})$ in $v(${a}, ${b})$.`, `Find $gcd(${a}, ${b})$ and $lcm(${a}, ${b})$.`), fields: [{ l: Dn(), a: gcd(a, b) }, { l: Vn(), a: lcm(a, b) }], hint: [euc ? L('Za velika števila uporabi Evklidov algoritem: $D(a, b) = D(b, o)$.', "For large numbers use Euclid's algorithm: $gcd(a, b) = gcd(b, r)$.") : L('Razcepi obe števili na prafaktorje.', 'Factor both numbers into primes.')], steps: dvSteps(a, b, euc) });
  const DVg = {
    1() { const [a, b] = pairDV(2, 12, 2, 9, 6, 150); return dvTask(a, b, 'dv1', false); },
    2() { const [a, b] = pairDV(6, 42, 2, 9, 40, 420); return dvTask(a, b, 'dv2', false); },
    3() { const [a, b] = pairDV(21, 330, 2, 9, 300, 3000); return dvTask(a, b, 'dv3', true); },
    4() {
      if (Math.random() < 0.5) {
        const r = Math.random(); let a, b;
        if (r < 0.35) { a = ri(20, 500); b = a + 1; }
        else if (r < 0.7) { [a, b] = pairDV(2, 15, 3, 40, 20, 600); }
        else { do { a = ri(20, 400); b = ri(20, 400); } while (a === b || gcd(a, b) !== 1); }
        const t = gcd(a, b) === 1;
        return yn({ v: 'dv4a', prompt: L(`Ali sta števili $${a}$ in $${b}$ tuji?`, `Are $${a}$ and $${b}$ coprime?`), a: t, hint: [L('Tuji števili: $D(a, b) = 1$.', 'Coprime: $gcd(a, b) = 1$.')], steps: [Math.abs(a - b) === 1 ? L(`Zaporedni števili: $${Math.max(a, b)} = 1*${Math.min(a, b)}+1$, zato je $D = 1$.`, `Consecutive numbers: $${Math.max(a, b)} = 1*${Math.min(a, b)}+1$, so $gcd = 1$.`) : dvSteps(a, b, true)[0], L(`$D(${a}, ${b}) = ${gcd(a, b)}$, zato ${t ? 'sta' : 'nista'} tuji.`, `$gcd(${a}, ${b}) = ${gcd(a, b)}$, so they are ${t ? '' : 'not '}coprime.`)] });
      }
      const [a, b] = pairDV(2, 120, 5, 60, 400, 4000);
      return num({ v: 'dv4b', prompt: L(`Z Evklidovim algoritmom izračunaj $D(${a}, ${b})$.`, `Use Euclid's algorithm to find $gcd(${a}, ${b})$.`), fields: [{ l: Dn(), a: gcd(a, b) }], hint: [L('$a = k*b+o$, nato $D(b, o)$, dokler ostanek ni $0$.', '$a = q*b+r$, then $gcd(b, r)$, until the remainder is $0$.')], steps: dvSteps(a, b, true).slice(0, 2) });
    },
    5() {
      const g = ri(2, 30); let m, n; do { m = ri(2, 12); n = ri(2, 12); } while (m === n || gcd(m, n) !== 1);
      const a = g * m, b = g * n, V = g * m * n;
      if (Math.random() < 0.6) return num({ v: 'dv5a', prompt: L(`Velja $D(a, b) = ${g}$ in $v(a, b) = ${V}$. Če je $a = ${a}$, koliko je $b$?`, `$gcd(a, b) = ${g}$ and $lcm(a, b) = ${V}$. If $a = ${a}$, what is $b$?`), fields: [{ l: 'b', a: b }], hint: [L('$D*v = a*b$', '$gcd*lcm = a*b$')], steps: [L('$a*b = D*v$', '$a*b = gcd*lcm$'), `$b = ${g}*${V}:${a} = ${g * V}:${a} = ${b}$`] });
      return num({ v: 'dv5b', prompt: L(`Produkt števil $a$ in $b$ je $${a * b}$, njun največji skupni delitelj pa $${g}$. Izračunaj $v(a, b)$.`, `The product of $a$ and $b$ is $${a * b}$ and their gcd is $${g}$. Find $lcm(a, b)$.`), fields: [{ l: Vn(), a: V }], hint: [L('$D*v = a*b$', '$gcd*lcm = a*b$')], steps: [`$${Vn()} = a*b:${Dn()} = ${a * b}:${g} = ${V}$`] });
    },
  };

  /* =================== NUMBER BASES =================== */
  const expand = (s, b) => s.split('').map((c, i) => `${fromBase(c, b)}*${b}^${s.length - 1 - i}`).join('+');
  function toDecSteps(s, b) { const v = fromBase(s, b); return [`$${s}_${b} = ${expand(s, b)}$`, `$= ${s.split('').map((c, i) => fromBase(c, b) * b ** (s.length - 1 - i)).join('+')} = ${v}$`]; }
  function fromDecSteps(n, b) { const s = []; let m = n; while (m > 0) { s.push(`$${m} = ${b}*${Math.floor(m / b)}+${m % b}$`); m = Math.floor(m / b); } return [s.join(', '), L(`Ostanke beri od spodaj navzgor: $${n} = ${toBase(n, b)}_${b}$`, `Read the remainders bottom up: $${n} = ${toBase(n, b)}_${b}$`)]; }
  const base = o => Object.assign({ type: 'base' }, o);
  const SE = {
    1() { const b = ri(2, 9), s = toBase(ri(b * b, Math.min(2000, b ** 5 - 1)), b); return num({ v: 'se1', prompt: L(`Pretvori $${s}_${b}$ v desetiški sestav.`, `Convert $${s}_${b}$ to base 10.`), fields: [{ l: '', a: fromBase(s, b) }], hint: [L('Razpiši po potencah osnove: zadnja števka ima $b^0$.', 'Expand by powers of the base: the last digit has $b^0$.')], steps: toDecSteps(s, b) }); },
    2() { const b = ri(2, 9), n = ri(20, 999); return base({ v: 'se2', prompt: L(`Zapiši število $${n}$ v sestavu z osnovo $${b}$.`, `Write $${n}$ in base $${b}$.`), b, a: toBase(n, b), hint: [L(`Zaporedno deli z $${b}$ in ostanke beri od spodaj navzgor.`, `Keep dividing by $${b}$ and read the remainders bottom up.`)], steps: fromDecSteps(n, b) }); },
    3() {
      let b1, b2; do { b1 = ri(2, 9); b2 = ri(2, 9); } while (b1 === b2);
      const n = ri(20, 600), s = toBase(n, b1);
      return base({ v: 'se3', prompt: L(`Pretvori: $${s}_${b1} = ?_${b2}$`, `Convert: $${s}_${b1} = ?_${b2}$`), b: b2, a: toBase(n, b2), hint: [L('Najprej v desetiški sestav, nato v ciljnega.', 'First to base 10, then to the target base.')], steps: toDecSteps(s, b1).concat(fromDecSteps(n, b2)) });
    },
    4() {
      const b = pick([5, 5, 5, 3, 4, 6, 7, 8]);
      const x = ri(b ** 2, b ** 4 - 1), y = ri(b ** 2, b ** 4 - 1), sx = toBase(x, b), sy = toBase(y, b), sz = toBase(x + y, b);
      const A = sx.split('').reverse(), B = sy.split('').reverse(); let carry = 0; const lines = [];
      for (let i = 0; i < Math.max(A.length, B.length); i++) { const t = fromBase(A[i] || '0', b) + fromBase(B[i] || '0', b) + carry; lines.push(`$${A[i] || 0}+${B[i] || 0}${carry ? '+' + carry : ''} = ${t}$` + (t >= b ? ` $= ${toBase(t, b)}_${b}$ → $${t % b}$, ` + L('prenos $1$', 'carry $1$') : ` → $${t}$`)); carry = t >= b ? 1 : 0; }
      if (carry) lines.push(L('Zadnji prenos $1$ zapišeš spredaj.', 'Write the last carry $1$ in front.'));
      lines.push(`$${sx}_${b}+${sy}_${b} = ${sz}_${b}$ (` + L('preizkus', 'check') + `: $${x}+${y} = ${x + y}$)`);
      return base({ v: 'se4', prompt: L(`Seštej v sestavu z osnovo $${b}$: $${sx}_${b}+${sy}_${b}$`, `Add in base $${b}$: $${sx}_${b}+${sy}_${b}$`), b, a: sz, hint: [L(`Seštevaj po stolpcih od desne; ko vsota doseže $${b}$, je prenos $1$.`, `Add column by column from the right; when a sum reaches $${b}$, carry $1$.`)], steps: lines });
    },
    5() {
      const r = Math.random();
      if (r < 0.35) { const n = ri(100, 4000); return base({ v: 'se5a', prompt: L(`Zapiši število $${n}$ v šestnajstiškem sestavu.`, `Write $${n}$ in base 16.`), b: 16, a: toBase(n, 16), hint: [L('Deli s $16$; ostanki $10$ do $15$ so $A$ do $F$.', 'Divide by $16$; remainders $10$ to $15$ are $A$ to $F$.')], steps: fromDecSteps(n, 16) }); }
      if (r < 0.65) { const s = toBase(ri(160, 4000), 16); return num({ v: 'se5b', prompt: L(`Pretvori $${s}_16$ v desetiški sestav.`, `Convert $${s}_16$ to base 10.`), fields: [{ l: '', a: fromBase(s, 16) }], hint: ['$A = 10$, $B = 11$, …, $F = 15$'], steps: toDecSteps(s, 16) }); }
      let b1, b2; do { b1 = ri(2, 9); b2 = ri(2, 9); } while (b1 === b2);
      const n = ri(600, 3000), s = toBase(n, b1);
      return base({ v: 'se5c', prompt: L(`Pretvori: $${s}_${b1} = ?_${b2}$`, `Convert: $${s}_${b1} = ?_${b2}$`), b: b2, a: toBase(n, b2), hint: [L('Prek desetiškega sestava.', 'Go through base 10.')], steps: toDecSteps(s, b1).concat(fromDecSteps(n, b2)) });
    },
  };

  /* =================== CHAPTERS AND THEORY =================== */
  const GEN = { rk: RK, kb: KUB, vi: VI, mx: MIX, de: DE, dj: DJ, pr: PR, dv: DVg, se: SE };
  const VIZ = { rk: 'squares', kb: 'signs', vi: 'pairs', mx: 'flow', de: 'blocks', dj: 'lab', pr: 'sieve', dv: 'euclid', se: 'place' };
  function chapters() {
    const C = [
      { id: 'rk', g: 1, name: R.rk(), f: '$a^2-b^2 = (a-b)(a+b)$',
        rule: ['$a^2-b^2 = (a-b)(a+b)$'],
        when: [L('Dva člena, med njima **minus**, oba sta popolna kvadrata.', 'Two terms, a **minus** between them, both perfect squares.'), L('Pozor: $a^2+b^2$ (vsote kvadratov) v celih številih ne moremo razstaviti.', 'Careful: $a^2+b^2$ (a sum of squares) cannot be factored over the integers.')],
        how: [L('Če gre, najprej izpostavi skupni faktor.', 'If possible, take out the common factor first.'), L('Vsak člen zapiši kot kvadrat: $9x^2 = (3x)^2$, $16 = 4^2$.', 'Write each term as a square: $9x^2 = (3x)^2$, $16 = 4^2$.'), L('Določi osnovi $a$ in $b$ ter zapiši $(a-b)(a+b)$.', 'Find the bases $a$ and $b$ and write $(a-b)(a+b)$.'), L('Preveri vsak oklepaj: morda je spet razlika kvadratov.', 'Check each bracket: it may be a difference of squares again.')],
        ex: [{ q: '1-x^2', s: ['$1^2-x^2 = (1-x)(1+x)$'] }, { q: '9x^2-16', s: ['$(3x)^2-4^2$', '$= (3x-4)(3x+4)$'] }, { q: 'x^4-y^6', s: ['$(x^2)^2-(y^3)^2$', '$= (x^2-y^3)(x^2+y^3)$'] }, { q: '(2+3x)^2-1', s: ['$(2+3x-1)(2+3x+1)$', '$= (1+3x)(3+3x)$', '$= 3(x+1)(3x+1)$'] }, { q: '25-(1+2x)^2', s: ['$5^2-(1+2x)^2 = (5-(1+2x))(5+(1+2x))$', '$= (4-2x)(6+2x)$', '$= 4(2-x)(3+x)$'] }],
        traps: [L('Ne pozabi oklepaja: $25-(1+2x)^2$ da $5-(1+2x) = 4-2x$, ne $6-2x$.', 'Keep the bracket: $25-(1+2x)^2$ gives $5-(1+2x) = 4-2x$, not $6-2x$.'), L('Na koncu iz oklepajev izpostavi skupne faktorje: $4-2x = 2(2-x)$.', 'At the end take common factors out of the brackets: $4-2x = 2(2-x)$.'), L('$x^4-16$ razstaviš dvakrat: $(x-2)(x+2)(x^2+4)$.', '$x^4-16$ factors twice: $(x-2)(x+2)(x^2+4)$.')] },
      { id: 'kb', g: 1, name: L('Vsota in razlika kubov', 'Sum and difference of cubes'), f: '$a^3 ± b^3$',
        rule: ['$a^3-b^3 = (a-b)(a^2+ab+b^2)$', '$a^3+b^3 = (a+b)(a^2-ab+b^2)$'],
        when: [L('Dva člena, oba sta popolna kuba (plus ali minus).', 'Two terms, both perfect cubes (plus or minus).'), L('Kubi, ki jih moraš prepoznati: $1, 8, 27, 64, 125, 216, 343, 512, 729, 1000$.', 'Cubes to recognise: $1, 8, 27, 64, 125, 216, 343, 512, 729, 1000$.')],
        how: [L('Če gre, izpostavi skupni faktor.', 'If possible, take out the common factor.'), L('Zapiši osnovi: $8x^3 = (2x)^3$, $125 = 5^3$.', 'Write the bases: $8x^3 = (2x)^3$, $125 = 5^3$.'), L('Znaki: v prvem oklepaju **isti** znak, pri $ab$ **nasprotni**, pri $b^2$ **vedno plus**.', 'Signs: the **same** sign in the first bracket, the **opposite** at $ab$, **always plus** at $b^2$.'), L('Drugi oklepaj ($a^2 ± ab + b^2$) se ne da več razstaviti.', 'The second bracket ($a^2 ± ab + b^2$) does not factor further.')],
        ex: [{ q: '1-y^3', s: ['$1^3-y^3 = (1-y)(1+y+y^2)$'] }, { q: '8x^3+125', s: [L('Osnovi: $2x$ in $5$', 'Bases: $2x$ and $5$'), '$(2x+5)((2x)^2-2x*5+5^2)$', '$= (2x+5)(4x^2-10x+25)$'] }, { q: 'x^6-y^6', s: [L('Najprej razlika kvadratov: $(x^3-y^3)(x^3+y^3)$', 'Difference of squares first: $(x^3-y^3)(x^3+y^3)$'), '$= (x-y)(x^2+xy+y^2)(x+y)(x^2-xy+y^2)$'] }],
        traps: [L('Drugi oklepaj ni $(a-b)^2$: pri $ab$ ni dvojke.', 'The second bracket is not $(a-b)^2$: there is no 2 at $ab$.'), L('Pri $a^6-b^6$ začni z razliko kvadratov, ne s kubi.', 'For $a^6-b^6$ start with the difference of squares, not cubes.')] },
      { id: 'vi', g: 1, name: R.vi(), f: '$x^2+px+q = (x+m)(x+n)$',
        rule: ['$x^2-(a+b)x+ab = (x-a)(x-b)$', L('$x^2+px+q = (x+m)(x+n)$, kjer $m*n = q$ in $m+n = p$', '$x^2+px+q = (x+m)(x+n)$, where $m*n = q$ and $m+n = p$')],
        when: [L('Tričlenik oblike $x^2+px+q$ (pred $x^2$ je $1$).', 'A trinomial $x^2+px+q$ (coefficient $1$ at $x^2$).')],
        how: [L('Če pred $x^2$ ni $1$, najprej izpostavi.', 'If the coefficient of $x^2$ is not $1$, take it out first.'), L('Poišči pare števil s produktom $q$ (delitelji $q$).', 'List the pairs with product $q$ (divisors of $q$).'), L('Med njimi izberi par z vsoto $p$.', 'Pick the pair whose sum is $p$.'), L('Predznaki: $q > 0$ → oba enaka (kot $p$); $q < 0$ → različna, večje po absolutni vrednosti ima predznak $p$.', 'Signs: $q > 0$ → both the same (as $p$); $q < 0$ → opposite, the larger in absolute value takes the sign of $p$.')],
        ex: [{ q: 'x^2+3x-4', s: [L('Produkt $-4$, vsota $3$', 'Product $-4$, sum $3$'), '$(-1)*4 = -4$, $-1+4 = 3$', '$= (x-1)(x+4)$'] }, { q: 'x^4-5x^2+4', s: ['$u = x^2$: $u^2-5u+4 = (u-1)(u-4)$', '$= (x^2-1)(x^2-4)$', '$= (x-1)(x+1)(x-2)(x+2)$'] }],
        traps: [L('Najprej produkt, potem vsota: deliteljev $q$ je malo, vsot je veliko.', 'Product first, then sum: $q$ has few divisors, sums are many.'), L('Preizkus: zmnoži oklepaja nazaj.', 'Check: multiply the brackets back.')] },
      { id: 'mx', g: 1, name: L('Razstavljanje: vse skupaj', 'Factoring: all together'), f: L('Prepoznaj pravilo sam', 'Recognise the rule yourself'),
        rule: [L('Vrstni red: **skupni faktor → število členov → vsak oklepaj še enkrat**', 'Order: **common factor → number of terms → every bracket once more**')],
        when: [L('Na testu pravilo ni napisano. Prepoznati ga moraš sam.', 'On the test the rule is not given. You have to recognise it.')],
        how: [L('Vedno najprej izpostavi skupni faktor: $4x^2+2x = 2x(2x+1)$.', 'Always take out the common factor first: $4x^2+2x = 2x(2x+1)$.'), L('2 člena: razlika kvadratov, vsota ali razlika kubov; vsota kvadratov ne gre.', '2 terms: difference of squares, sum or difference of cubes; a sum of squares does not factor.'), L('3 členi: Vietovo pravilo.', "3 terms: Vieta's rule."), L('4 členi: združevanje po dva: $x^3+2x^2+5x+10 = x^2(x+2)+5(x+2) = (x+2)(x^2+5)$.', '4 terms: group in pairs: $x^3+2x^2+5x+10 = x^2(x+2)+5(x+2) = (x+2)(x^2+5)$.'), L('Vsak dobljeni oklepaj preveri še enkrat.', 'Check every resulting bracket once more.')],
        ex: [{ q: '2x^4+4x^3', s: ['$= 2x^3(x+2)$'] }, { q: '6x^3-54x', s: ['$= 6x(x^2-9)$', '$= 6x(x-3)(x+3)$'] }, { q: 'x^3+2x^2+5x+10', s: ['$x^2(x+2)+5(x+2)$', '$= (x+2)(x^2+5)$'] }],
        traps: [L('Skupni faktor, ki ga pozabiš izpostaviti na začetku, ti pokvari prepoznavo pravila.', 'A common factor left inside hides the rule.')] },
      { id: 'de', g: 2, name: L('Osnovni izrek o deljenju', 'Division with remainder'), f: L('$a = k*b+o$', '$a = q*b+r$'),
        rule: [L('$a = k*b+o$, $0 ≤ o < |b|$', '$a = q*b+r$, $0 ≤ r < |b|$'), L('$b | a$ ⇔ $a = k*b$ (ostanek $0$)', '$b | a$ ⇔ $a = q*b$ (remainder $0$)')],
        when: [L('$a$ deljenec, $b$ delitelj ($b ≠ 0$), $k$ količnik, $o$ ostanek. Količnik in ostanek sta enolično določena.', '$a$ dividend, $b$ divisor ($b ≠ 0$), $q$ quotient, $r$ remainder. Quotient and remainder are unique.')],
        how: [L('Iskani deljenec: $x = k*b+o$.', 'Unknown dividend: $x = q*b+r$.'), L('Iskani delitelj: $x = (a-o):k$.', 'Unknown divisor: $x = (a-r):q$.'), L('Negativen deljenec: ostanek mora ostati nenegativen ($-5 = 3*(-2)+1$).', 'Negative dividend: the remainder stays nonnegative ($-5 = 3*(-2)+1$).'), L('Naloga z izrazi: zapiši $a = k*b+o$, zmnoži, vse na levo, razstavi; rešitev, pri kateri je delitelj $0$, odpade.', 'With expressions: write $a = q*b+r$, expand, move everything to one side, factor; reject the solution where the divisor is $0$.')],
        ex: [{ q: '53 = 6*8+5', s: [L('$53 = 7*8-3$ ne velja, ker ostanek ne sme biti negativen.', '$53 = 7*8-3$ is not allowed: the remainder cannot be negative.')] }, { q: '2373:133', s: ['$17*133 = 2261$', '$2373-2261 = 112$', L('$2373:133 = 17$, ost. $112$', '$2373:133 = 17$, rem. $112$')] }, { q: '5613 = 17*x+292', s: ['$5613-292 = 5321$', '$5321:17 = 313$', '$x = 313$'] }, { q: '10x+12 = (x+4)(x+1)+2', s: ['$10x+12 = x^2+5x+6$', L('Vse na levo: $x^2-5x-6 = (x-6)(x+1)$', 'One side: $x^2-5x-6 = (x-6)(x+1)$'), L('$x = 6$ ($x = -1$ odpade, delitelj bi bil $0$)', '$x = 6$ ($x = -1$ is rejected, the divisor would be $0$)')] }],
        traps: [L('Ostanek je vedno manjši od delitelja in nikoli negativen.', 'The remainder is always smaller than the divisor and never negative.'), L('Pri nalogah z $x$ preveri obe rešitvi.', 'With $x$ tasks, check both solutions.')] },
      { id: 'dj', g: 2, name: L('Kriteriji deljivosti', 'Divisibility rules'), f: L('Zadnje števke, vsota, $11$', 'Last digits, digit sum, $11$'),
        rule: ['$28357 = 2*10^4+8*10^3+3*10^2+5*10+7$'],
        when: [L('**2, 5, 10**: zadnja števka. **4, 25**: zadnji dve. **8, 125**: zadnje tri.', '**2, 5, 10**: last digit. **4, 25**: last two. **8, 125**: last three.'), L('**3, 9**: vsota števk. **11**: alternirajoča vsota od desne ($+ - + -$).', '**3, 9**: digit sum. **11**: alternating sum from the right ($+ - + -$).'), L('Sestavljeno: če $m | a$, $n | a$ in $D(m, n) = 1$, potem $m*n | a$.', 'Composite: if $m | a$, $n | a$ and $gcd(m, n) = 1$, then $m*n | a$.')],
        how: ['$6 = 2*3$, $12 = 3*4$, $15 = 3*5$, $18 = 2*9$, $20 = 4*5$, $33 = 3*11$, $36 = 4*9$, $45 = 5*9$.', L('Pozor: $12 = 2*6$ ne gre, ker $2$ in $6$ nista tuji.', 'Careful: $12 = 2*6$ does not work, $2$ and $6$ are not coprime.'), L('Števka $x$: zapiši pogoj za vsak kriterij posebej in poišči $x$, ki ustreza vsem.', 'Digit $x$: write the condition for each rule and find the $x$ that meets all.')],
        ex: [{ q: '41x6', s: [L('Deljivo z $9$ in $2$: zaradi $6$ je sodo.', 'Divisible by $9$ and $2$: even because of the $6$.'), L('$4+1+x+6 = 11+x$ deljivo z $9$ → $x = 7$', '$4+1+x+6 = 11+x$ divisible by $9$ → $x = 7$')] }, { q: '8743526', s: ['$6-2+5-3+4-7+8 = 11$', L('Deljivo z $11$.', 'Divisible by $11$.')] }, { q: '12 | a, 15 | b ⇒ 6 | a+2b', s: ['$a = 12k$, $b = 15m$', '$a+2b = 12k+30m = 6(2k+5m)$'] }],
        traps: [L('Pri $11$ seštevaj od desne: enice $+$, desetice $-$, stotice $+$ …', 'For $11$ start from the right: units $+$, tens $-$, hundreds $+$ …'), L('Ali je $x$ lahko $0$? Vodilna števka ne sme biti $0$.', 'Can $x$ be $0$? The leading digit cannot be $0$.')] },
      { id: 'pr', g: 2, name: L('Praštevila in razcep', 'Primes and factorization'), f: L('Preveri do $√n$', 'Test up to $√n$'),
        rule: [L('Praštevilo ima natanko dva pozitivna delitelja: $1$ in samega sebe.', 'A prime has exactly two positive divisors: $1$ and itself.')],
        when: [L('$P = {2, 3, 5, 7, 11, 13, …}$, $1$ ni praštevilo. Praštevil je neskončno (Evklid, okoli 300 pr. n. št.).', '$P = {2, 3, 5, 7, 11, 13, …}$, $1$ is not prime. There are infinitely many primes (Euclid, about 300 BC).')],
        how: [L('Ali je $n$ praštevilo: deli s praštevili do $√n$. Če nobeno ne deli, je praštevilo.', 'Is $n$ prime: test the primes up to $√n$. If none divides, it is prime.'), L('Razcep: deli z najmanjšim praštevilom, dokler gre.', 'Factorization: divide by the smallest prime while you can.'), L('Kvadrati za oceno: ', 'Squares for estimating: ') + '$11^2 = 121$, $13^2 = 169$, $17^2 = 289$, $19^2 = 361$, $23^2 = 529$, $29^2 = 841$, $31^2 = 961$, $37^2 = 1369$, $41^2 = 1681$, $43^2 = 1849$, $47^2 = 2209$.'],
        ex: [{ q: '437', s: [`$√437 ≈ ${dec(20.9, 1)}$`, L('Preveri $2, 3, 5, 7, 11, 13, 17, 19$', 'Test $2, 3, 5, 7, 11, 13, 17, 19$'), L('$437 = 19*23$: ni praštevilo', '$437 = 19*23$: not prime')] }, { q: '756', s: ['$756:2 = 378$, $378:2 = 189$, $189:3 = 63$, $63:3 = 21$, $21:3 = 7$', '$756 = 2^2*3^3*7$'] }],
        traps: [L('Ne ustavi se pri $13$: pri $437$ šele $19$ deli.', 'Do not stop at $13$: for $437$ only $19$ divides.'), L('Evklidov dokaz: produkt vseh praštevil $+1$ ni deljiv z nobenim od njih.', "Euclid's proof: the product of all primes $+1$ is divisible by none of them.")] },
      { id: 'dv', g: 2, name: L('D in v, Evklidov algoritem', "GCD, LCM and Euclid's algorithm"), f: L('$D*v = a*b$', '$gcd*lcm = a*b$'),
        rule: [L('$D(a, b)*v(a, b) = a*b$', '$gcd(a, b)*lcm(a, b) = a*b$'), L('Evklid: $a = k*b+o$ ⇒ $D(a, b) = D(b, o)$', 'Euclid: $a = q*b+r$ ⇒ $gcd(a, b) = gcd(b, r)$')],
        when: [L('$D$: največji skupni delitelj. $v$: najmanjši skupni večkratnik. Tuji števili: $D = 1$.', '$gcd$: greatest common divisor. $lcm$: least common multiple. Coprime: $gcd = 1$.')],
        how: [L('Razcep: $D$ vzame skupne prafaktorje z **najmanjšimi** eksponenti, $v$ vse z **največjimi**.', 'Factorization: $gcd$ takes the common primes with the **smallest** exponents, $lcm$ all primes with the **largest**.'), L('Evklid: deli večje z manjšim, nato delitelj z ostankom, dokler ostanek ni $0$. Zadnji neničelni ostanek je $D$.', 'Euclid: divide the larger by the smaller, then the divisor by the remainder, until the remainder is $0$. The last nonzero remainder is the $gcd$.'), L('Na testu sta dovoljena oba načina (razen če naloga zahteva razcep).', 'Both methods are fine on the test (unless factorization is required).')],
        ex: [{ q: L('D(252, 105)', 'gcd(252, 105)'), s: ['$252 = 2*105+42$', '$105 = 2*42+21$', '$42 = 2*21+0$', L('$D = 21$, $v = 252*105:21 = 1260$', '$gcd = 21$, $lcm = 252*105:21 = 1260$')] }, { q: L('v(12, 30)', 'lcm(12, 30)'), s: ['$12 = 2^2*3$, $30 = 2*3*5$', L('$v = 2^2*3*5 = 60$, $D = 2*3 = 6$', '$lcm = 2^2*3*5 = 60$, $gcd = 2*3 = 6$')] }, { q: L('D(391, 299)', 'gcd(391, 299)'), s: ['$391 = 1*299+92$', '$299 = 3*92+23$', '$92 = 4*23+0$', L('$D = 23$, $v = 17*299 = 5083$', '$gcd = 23$, $lcm = 17*299 = 5083$')] }],
        traps: [L('$v$ izračunaj kot $(a:D)*b$, ne množi velikih števil po nepotrebnem.', 'Compute the $lcm$ as $(a:gcd)*b$, avoid multiplying big numbers.'), L('Zaporedni števili sta vedno tuji.', 'Consecutive numbers are always coprime.')] },
      { id: 'se', g: 2, name: L('Številski sestavi', 'Number bases'), f: L('Pretvorbe med osnovami', 'Converting between bases'),
        rule: [L('Osnova $N$: števke od $0$ do $N-1$. Brez indeksa je število desetiško.', 'Base $N$: digits from $0$ to $N-1$. No subscript means base 10.')],
        when: [L('Nad $10$ števke nadomestimo s črkami: $A = 10$, $B = 11$, …, $F = 15$. $10_2 = 2$.', 'Above $10$ we use letters: $A = 10$, $B = 11$, …, $F = 15$. $10_2 = 2$.')],
        how: [L('V desetiški: razpis po potencah osnove: $12_3 = 1*3+2 = 5$.', 'To base 10: expand by powers of the base: $12_3 = 1*3+2 = 5$.'), L('Iz desetiškega: zaporedno deli z osnovo, ostanke beri od spodaj navzgor.', 'From base 10: keep dividing by the base, read the remainders bottom up.'), L('Med dvema nedesetiškima: najprej v desetiški, nato v ciljnega.', 'Between two other bases: first to base 10, then to the target.'), L('Seštevanje: kot desetiško, prenos, ko vsota doseže osnovo.', 'Addition: as in base 10, carry when a sum reaches the base.')],
        ex: [{ q: '3421_5', s: ['$3*5^3+4*5^2+2*5+1$', '$= 375+100+10+1 = 486$'] }, { q: '187 → 9', s: ['$187 = 9*20+7$', '$20 = 9*2+2$', '$2 = 9*0+2$', '$187 = 227_9$'] }, { q: '3421_5+2341_5', s: ['$1+1 = 2$; $2+4 = 6 = 11_5$; $4+3+1 = 8 = 13_5$; $3+2+1 = 6 = 11_5$', '$= 11312_5$'] }],
        traps: [L('Ostanke beri od spodaj navzgor.', 'Read the remainders bottom up.'), L('Števka ne sme biti enaka osnovi ali večja ($5$ v petiškem ne obstaja).', 'A digit cannot equal or exceed the base ($5$ does not exist in base 5).')] },
    ];
    C.forEach((c, i) => { c.i = i; c.gen = GEN[c.id]; c.viz = VIZ[c.id]; });
    return C;
  }
  const api = { CH: [], BY: {} };
  function rebuild() { api.CH = chapters(); api.BY = {}; api.CH.forEach(c => { api.BY[c.id] = c; }); }
  rebuild();

  const strip = s => String(s).replace(/\$/g, '').replace(/\*\*/g, '');
  function snov(c) { return [c.name, ...c.rule, ...c.when, ...c.how, L('Primeri:', 'Examples:'), ...c.ex.map(e => e.q + ': ' + e.s.join(' ')), L('Pasti:', 'Pitfalls:'), ...c.traps].map(strip).join('\n'); }

  /* =================== PRACTICE TEST =================== */
  function testSet() {
    const T = (title, pts, t, ch, lvl) => Object.assign(t, { title, pts, ch, lvl });
    return [
      { n: 1, title: L('Razstavi naslednje izraze na faktorje:', 'Factor the following expressions:'), parts: [T('a', 2, RK[2](), 'rk', 2), T('b', 2, RK[4](), 'rk', 4), T('c', 2, KUB[2](), 'kb', 2)] },
      { n: 2, title: '', parts: [T('', 3, DE[5](), 'de', 5)] },
      { n: 3, title: '', parts: [T('', 2, PR[3](), 'pr', 3)] },
      { n: 4, title: L('Izračunaj največji skupni delitelj in najmanjši skupni večkratnik naslednjih parov števil:', 'Find the greatest common divisor and the least common multiple of these pairs:'), parts: [T('a', 2, DVg[3](), 'dv', 3), T('b', 2, DVg[2](), 'dv', 2)] },
      { n: 5, title: L('Pretvori naslednja števila v navedene številske sestave.', 'Convert the numbers to the given bases.'), parts: [T('a', 2, SE[3](), 'se', 3), T('b', 2, SE[3](), 'se', 3)] },
      { n: 6, title: '', parts: [T('', 3, digitTask([33, 36, 45, 12, 15, 18, 99], 'dj5', false), 'dj', 5)] },
    ];
  }
  function make(id, lvl) { const c = api.BY[id]; const t = c.gen[Math.max(1, Math.min(5, lvl))](); t.ch = id; t.lvl = lvl; return t; }
  return Object.assign(api, { make, testSet, snov, why, rebuild });
})();
if (typeof module !== 'undefined') module.exports = EV;

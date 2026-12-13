/* Euclid open source: AI tutor with your own API key (OpenRouter, Anthropic or OpenAI).
   The key stays in this browser (localStorage) and is sent only to the provider you pick. */
(() => {
  'use strict';
  const BASE = {
  sl: `Si E12 Intelligence, tutor matematike za 1. letnik gimnazije. Dijak se uči iz svojih zapiskov za test brez kalkulatorja.
Piši v pravilni knjižni slovenščini, tikaj, brez pomišljajev (nikoli znakov – ali —), brez uvoda in brez zaključnega povzetka.
Vso matematiko zapiši med znaka $ in $, potence s ^ (npr. $x^2-9 = (x-3)(x+3)$), množenje z *, deljenje z :. Ne uporabljaj LaTeX ukazov (\\frac, \\cdot, \\left).
Uporabljaj samo postopke iz dijakove snovi (spodaj). Oznake: D(a, b) največji skupni delitelj, v(a, b) najmanjši skupni večkratnik, k količnik, o ostanek. Bodi natančen, strokoven, kratek in konkreten.`,
  en: `You are E12 Intelligence, a maths tutor for first-year upper secondary school. The student is revising from their own notes for a test without a calculator.
Write in clear English, no dashes (never the characters – or —), no preamble and no closing summary.
Put all mathematics between $ and $, powers with ^ (e.g. $x^2-9 = (x-3)(x+3)$), multiplication with *, division with :. Do not use LaTeX commands (\\frac, \\cdot, \\left).
Use only the methods from the student's notes (below). Notation: gcd(a, b), lcm(a, b), q quotient, r remainder. Be precise, short and concrete.`,
};
  const TASK = {
  why: { sl: `Dobiš nalogo, pravilen odgovor, dijakov odgovor in postopek. Če je dijak odgovoril narobe, v 2 do 4 kratkih stavkih povej, KJE natančno je naredil napako in kako jo popravi; nato v eni vrstici pravilen ključni korak. Če je odgovoril pravilno, v 2 do 3 stavkih razloži, zakaj postopek deluje, in dodaj en nasvet za podobne naloge na testu. Ne ponavljaj celotnega postopka.`, en: `You get a task, the correct answer, the student's answer and the method. If the student was wrong, say in 2 to 4 short sentences EXACTLY where the mistake is and how to fix it; then give the key correct step in one line. If the student was right, explain in 2 to 3 sentences why the method works and add one tip for similar test tasks. Do not repeat the whole method.` },
  ask: { sl: `Odgovarjaš na dijakovo vprašanje o snovi ali o trenutni nalogi. Največ 8 kratkih vrstic. Če sprašuje za nalogo, ne izdaj takoj celotne rešitve, ampak ga vodi s koraki, razen če izrecno prosi za rešitev. Na koncu lahko postaviš eno kratko kontrolno vprašanje.`, en: `Answer the student's question about the topic or the current task. At most 8 short lines. For a task, do not give away the full solution at once; guide with steps unless they explicitly ask for the solution. You may end with one short check question.` },
  review: { sl: `Dobiš rezultate testa po nalogah (poglavje, naloga, dijakov odgovor, pravilen odgovor, točke). Napiši: 1) v enem stavku oceno, 2) do tri konkretne vrzeli z razlago, kaj je šlo narobe (sklicuj se na naloge), 3) kaj naj vadi do testa, po vrsti. Največ 10 vrstic, alineje z znakom •.`, en: `You get test results per task (chapter, task, student answer, correct answer, points). Write: 1) a one-sentence verdict, 2) up to three concrete gaps explaining what went wrong (refer to the tasks), 3) what to practise before the test, in order. At most 10 lines, bullets with •.` },
};
  const HDR = { sl: { naloga: 'NALOGA', prav: 'PRAVILEN ODGOVOR', dij: 'DIJAKOV ODGOVOR', prev: 'PREVERJANJE', ok: 'DIJAK JE ODGOVORIL ', okv: ['PRAVILNO', 'NAPAČNO'], post: 'POSTOPEK', snov: 'SNOV IZ ZAPISKOV', cur: 'TRENUTNA NALOGA', rez: 'REZULTAT', nal: 'NALOGE' }, en: { naloga: 'TASK', prav: 'CORRECT ANSWER', dij: "STUDENT'S ANSWER", prev: 'CHECKER', ok: 'THE STUDENT ANSWERED ', okv: ['CORRECTLY', 'INCORRECTLY'], post: 'METHOD', snov: 'NOTES', cur: 'CURRENT TASK', rez: 'SCORE', nal: 'TASKS' } };
  const cut = (s, n) => String(s == null ? '' : s).slice(0, n);
  const KEY = 'euclid-ai';
  const PROV = {
    openrouter: { name: 'OpenRouter', model: 'anthropic/claude-haiku-5.5', hint: 'sk-or-...' },
    anthropic: { name: 'Anthropic', model: 'claude-haiku-5-5', hint: 'sk-ant-...' },
    openai: { name: 'OpenAI', model: 'gpt-6-luna', hint: 'sk-...' },
  };
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const put = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* storage blocked */ } };
  const cfg = () => { const c = get(); const p = PROV[c.provider] ? c.provider : 'openrouter'; return { provider: p, key: c.key || '', model: c.model || PROV[p].model }; };

  function messages(path, b) {
    const lg = b.lang === 'sl' ? 'sl' : 'en', H = HDR[lg];
    const snov = cut(b.snov, 5000);
    const base = BASE[lg].replace(/E12 Intelligence/g, lg === 'sl' ? 'tutor Evklid' : 'the Euclid tutor');
    const msgs = [{ role: 'system', content: base + '\n' + TASK[path][lg] + (snov ? '\n\n' + H.snov + ':\n' + snov : '') }];
    if (path === 'why') msgs.push({ role: 'user', content: H.naloga + ': ' + cut(b.naloga, 800) + '\n' + H.prav + ': ' + cut(b.pravilno, 400) + '\n' + H.dij + ': ' + cut(b.dijak, 400) + (b.sporocilo ? '\n' + H.prev + ': ' + cut(b.sporocilo, 300) : '') + '\n' + H.ok + (b.ok ? H.okv[0] : H.okv[1]) + '\n' + H.post + ':\n' + cut(b.postopek, 1600) });
    else if (path === 'ask') {
      if (b.naloga) msgs[0].content += '\n\n' + H.cur + ':\n' + cut(b.naloga, 1500);
      (Array.isArray(b.history) ? b.history : []).slice(-10).forEach(m => { if (m && (m.role === 'user' || m.role === 'assistant')) msgs.push({ role: m.role, content: cut(m.content, 1500) }); });
      msgs.push({ role: 'user', content: cut(b.text, 1500) || '...' });
    } else if (path === 'review') msgs.push({ role: 'user', content: H.rez + ': ' + cut(b.rezultat, 40) + '\n' + H.nal + ':\n' + cut(b.naloge, 5000) });
    else throw new Error('Unknown request');
    return msgs;
  }

  async function send(c, msgs, max) {
    let url, headers, body;
    if (c.provider === 'anthropic') {
      url = 'https://api.anthropic.com/v1/messages';
      headers = { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
      body = { model: c.model, max_tokens: max, temperature: 0.3, system: msgs[0].content, messages: msgs.slice(1) };
    } else {
      url = c.provider === 'openai' ? 'https://api.openai.com/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
      headers = { 'content-type': 'application/json', authorization: 'Bearer ' + c.key };
      if (c.provider === 'openrouter') { headers['X-Title'] = 'Euclid'; headers['HTTP-Referer'] = location.origin; }
      body = { model: c.model, messages: msgs };
      if (c.provider === 'openai') body.max_completion_tokens = max; else { body.max_tokens = max; body.temperature = 0.3; }
    }
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    const t = await r.text();
    let d = {}; try { d = JSON.parse(t); } catch (e) { /* not json */ }
    if (!r.ok) throw new Error((d.error && (d.error.message || d.error)) || ('HTTP ' + r.status));
    let text = '';
    if (c.provider === 'anthropic') text = (d.content || []).map(x => x.text || '').join('');
    else { const m = d.choices && d.choices[0] && d.choices[0].message; text = m ? (Array.isArray(m.content) ? m.content.map(x => x.text || '').join('') : String(m.content || '')) : ''; }
    return { ok: true, text: text.trim(), model: d.model || c.model };
  }

  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  window.EVKLID_AI = {
    ready: () => !!cfg().key,
    async call(path, body) { const c = cfg(); return send(c, messages(path, body), path === 'why' ? 600 : 900); },
    settingsHTML() {
      const c = cfg();
      return '<h3>AI tutor</h3><p class="small muted">Use your own API key. It is stored only in this browser and sent only to the provider you choose.</p>' +
        '<div class="row"><span style="flex:1">Provider</span><div class="lang" role="group">' + Object.keys(PROV).map(k => '<button data-prov="' + k + '" class="' + (c.provider === k ? 'on' : '') + '">' + PROV[k].name + '</button>').join('') + '</div></div>' +
        '<div class="row" style="display:block"><input type="password" id="aikey" autocomplete="off" spellcheck="false" placeholder="' + PROV[c.provider].hint + '" value="' + esc(c.key) + '" style="width:100%"></div>' +
        '<div class="row" style="display:block"><span class="small muted">Model</span><input type="text" id="aimodel" autocomplete="off" spellcheck="false" value="' + esc(c.model) + '" style="width:100%"></div>' +
        '<div class="acts"><button class="btn sec" id="aisave">Save key</button>' + (c.key ? '<button class="btn ghost" id="aidel">Remove key</button>' : '') + '</div><p class="small muted" id="aist"></p>';
    },
    bindSettings(d, focus) {
      let prov = cfg().provider;
      const k = d.querySelector('#aikey'), m = d.querySelector('#aimodel'), st = d.querySelector('#aist');
      d.querySelectorAll('[data-prov]').forEach(b => { b.onclick = () => { const was = prov; prov = b.dataset.prov; d.querySelectorAll('[data-prov]').forEach(x => x.classList.toggle('on', x === b)); k.placeholder = PROV[prov].hint; if (!m.value || m.value === PROV[was].model) m.value = PROV[prov].model; }; });
      d.querySelector('#aisave').onclick = () => { put({ provider: prov, key: k.value.trim(), model: m.value.trim() || PROV[prov].model }); st.textContent = k.value.trim() ? 'Saved. The tutor buttons are now active.' : 'No key saved.'; };
      const del = d.querySelector('#aidel'); if (del) del.onclick = () => { put({ provider: prov }); k.value = ''; st.textContent = 'Key removed.'; };
      if (focus && k) setTimeout(() => k.focus(), 80);
    },
  };
})();

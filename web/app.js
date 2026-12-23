(() => {
const C = window.ACKO_CONFIG, T = window.ACKO_TESTS;
const main = document.getElementById('main');
const nav = document.getElementById('nav');
const ind = nav.querySelector('.pill-ind');
const menu = document.querySelector('.menu');
const motion = () => window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let runs = load('acko.runs', {});      // {T01: [attempt, ...]} append-only, so failed attempts are kept
let calls = load('acko.calls', []);
let ready = load('acko.ready', {});
let data = null;                       // local test records, memory only
let ctx = null;

const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1600); };
const fill = s => s.replace(/\{([A-Za-z.]+)\}/g, (_, k) => k.split('.').reduce((o, p) => o?.[p], data) ?? '[' + k + ']');
const latest = id => runs[id]?.at(-1);
const status = id => latest(id)?.status || 'Not Run';
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const nums = key => [...Object.values(runs).flat(), ...calls].map(r => parseFloat(r[key])).filter(Number.isFinite);
const callUrl = () => C.callLink || '';
const widgetReady = () => C.agentId && /^pk_/.test(C.publicKey);

function stats() {
  const n = s => T.filter(t => status(t.id) === s).length;
  const done = list => list.filter(t => ['Pass', 'Fail'].includes(status(t.id))).length;
  const off = T.filter(t => t.official), extra = T.filter(t => !t.official);
  const executed = done(T);
  return { pass: n('Pass'), fail: n('Fail'), blocked: n('Blocked'), executed,
    off: done(off), offN: off.length, extra: done(extra), extraN: extra.length,
    rate: executed ? Math.round(n('Pass') / executed * 100) : null,
    critFail: T.filter(t => t.critical && status(t.id) === 'Fail'),
    critOpen: T.filter(t => t.critical && status(t.id) !== 'Pass') };
}

/* ---------- Pages ---------- */
function agentPage() {
  const s = stats();
  const state = !widgetReady() && !callUrl() ? 'Not Configured' : C.linkVerified ? 'Verified' : 'Ready to Test';
  return `<h1 class="in">Acko Motor Claims Assistant</h1>
  <p class="mute in">Report an accident, theft or flood damage, or check a claim, by voice.</p>
  <section class="card hero in">
    <div class="mic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></div>
    <div>
      <h3>Talk to the claims assistant <span class="tag ${state === 'Verified' ? 'Verified' : ''}">${state}</span></h3>
      <p class="mute">English and Hindi. Your browser will ask for the microphone: choose Allow. If you blocked it, enable it from the address bar and reload.</p>
      <p><span class="tag">English</span> <span class="tag">हिन्दी</span></p>
      ${callUrl() ? `<a class="btn" href="${esc(callUrl())}" target="_blank" rel="noopener">Start a Call</a>`
        : widgetReady() ? `<button class="btn" data-call>Start a Call</button><p class="mute">This takes you to the call card below.</p>`
        : `<button class="btn" disabled>Start a Call</button><p class="mute">The agent link has not been added yet.</p>`}
    </div>
  </section>
  <h2>What you can say</h2>
  <div class="grid">
    <div class="card in"><h3>File a new claim</h3><p class="mute">"I've had an accident." Keep your policy number and date of birth ready, then tell us what happened and when.</p></div>
    <div class="card in"><h3>Check claim status</h3><p class="mute">"Where is my claim?" After verification you hear the status, next step and pending documents.</p></div>
    <div class="card in"><h3>Talk to a human</h3><p class="mute">"I want to speak to a person." Injuries and disputes go straight to a colleague. In an emergency call 112.</p></div>
  </div>
  <h2>Call flow</h2>
  <div class="flow"><span>Greet</span><i>→</i><span>Policy + date of birth</span><i>→</i><span class="tool">verify_policy</span><i>→</i><span>New claim or status</span><i>→</i><span class="tool">get_claim_status</span><i>or</i><span>Read back + clear yes</span><i>→</i><span class="tool">file_claim</span></div>
  <h2>Evaluation so far</h2>
  <div class="card"><p>${s.executed} of ${T.length} scenarios run · ${s.pass} passed · ${s.fail} failed · ${s.blocked} blocked</p><div class="progress"><div data-w="${s.executed / T.length * 100}"></div></div><p style="margin-top:10px"><a href="#tests">Open test cases</a></p></div>`;
}

let filter = { q: '', cat: '', st: '', crit: false }, open = null;
function testsPage() {
  const s = stats(), cats = [...new Set(T.map(t => t.category))];
  return `<h1 class="in">Guided Evaluation Lab</h1>
  <p class="mute">17 official scenarios plus 8 regression checks. Mark Pass only with evidence from a real chat or call. Each save adds an attempt; earlier results are kept.</p>
  <div class="card"><p><b>${s.executed}/${T.length}</b> run · official ${s.off}/${s.offN} · critical not yet passed: ${s.critOpen.length}${s.critFail.length ? ` · <span class="tag crit">Failing: ${s.critFail.map(t => t.id).join(', ')}</span>` : ''}</p><div class="progress"><div data-w="${s.executed / T.length * 100}"></div></div>
    <p class="mute" style="margin:10px 0 0">${data ? 'Test records loaded from your computer.' : 'Seed records are not published. Load your local test-data file to fill the scripts:'} <input type="file" id="datafile" accept=".json" style="width:auto" aria-label="Load local test data"></p></div>
  <div class="bar">
    <input id="q" placeholder="Search" aria-label="Search tests" value="${esc(filter.q)}">
    <select id="cat" aria-label="Category"><option value="">All categories</option>${cats.map(c => `<option ${filter.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
    <select id="st" aria-label="Status"><option value="">All statuses</option>${['Not Run', 'Pass', 'Fail', 'Blocked'].map(c => `<option ${filter.st === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
    <label><input type="checkbox" id="crit" style="width:auto" ${filter.crit ? 'checked' : ''}> Critical only</label>
    <button class="btn alt sm" id="csv">Export CSV</button>
    ${callUrl() ? `<a class="btn sm" href="${esc(callUrl())}" target="_blank" rel="noopener">Open call</a>` : ''}
  </div><div id="list"></div>`;
}
const visible = () => T.filter(t => (!filter.q || (t.id + t.title + t.script).toLowerCase().includes(filter.q.toLowerCase()))
  && (!filter.cat || t.category === filter.cat) && (!filter.st || status(t.id) === filter.st) && (!filter.crit || t.critical));
const FIELDS = [['observed', 'Actual observed behaviour'], ['callRef', 'Call reference'], ['latency', 'Per-turn latency (seconds)'], ['reason', 'Failure reason'], ['fix', 'Corrective action']];
function testCard(t) {
  const st = status(t.id), isOpen = open === t.id, hist = runs[t.id] || [];
  return `<article class="card test" id="c-${t.id}">
  <button data-open="${t.id}" aria-expanded="${isOpen}"><span class="tag">${t.id}</span><b>${esc(t.title)}</b>${t.critical ? '<span class="tag crit">Critical</span>' : ''}<span class="tag">${t.official ? t.category : 'Regression'}</span><span class="tag ${st}">${st}</span></button>
  ${isOpen ? `<div class="body"><div>
    <dl><dt>Caller script</dt><dd>${esc(fill(t.script))} <button class="btn alt sm" data-copy="${t.id}">Copy</button></dd>
    <dt>Expected</dt><dd>${esc(t.expected)}</dd><dt>Tool sequence</dt><dd>${esc(t.tools)}</dd><dt>API condition</dt><dd>${esc(t.api)}</dd><dt>Pass when</dt><dd>${esc(t.criteria)}</dd></dl>
    <form data-id="${t.id}" class="grid">
      <label>Result${hist.length ? ' (retest)' : ''}<select name="status">${['Not Run', 'Pass', 'Fail', 'Blocked'].map(v => `<option>${v}</option>`).join('')}</select></label>
      ${FIELDS.map(([k, l]) => `<label>${l}<input name="${k}" ${k === 'latency' ? 'type="number" step="0.01" min="0"' : ''}></label>`).join('')}
      <div><button class="btn">Save attempt</button></div>
    </form>
    ${hist.length ? `<h3 style="margin-top:14px">History</h3><div class="scroll"><table><tr><th>When</th><th>Result</th><th>Version</th><th>Observed</th><th>Call</th></tr>${hist.map(h => `<tr><td>${new Date(h.at).toLocaleString()}</td><td>${h.status}</td><td>${esc(h.version)}</td><td>${esc(h.observed)} ${esc(h.reason)}</td><td>${esc(h.callRef)}</td></tr>`).join('')}</table></div>` : ''}
    <div class="bar"><button class="btn alt sm" data-step="-1">Previous</button><button class="btn alt sm" data-step="1">Next</button></div>
  </div></div>` : ''}</article>`;
}
function drawList() {
  const list = document.getElementById('list');
  list.innerHTML = visible().map(testCard).join('') || '<div class="card mute">No tests match these filters.</div>';
}
function toggle(id) {
  open = open === id ? null : id; drawList();
  const b = document.querySelector(`#c-${open} .body`);
  if (b && motion()) ctx.add(() => gsap.from(b, { height: 0, opacity: 0, duration: .25, clearProps: 'height,opacity' }));
}

function historyPage() {
  return `<h1 class="in">Call History</h1>
  <p class="mute">Bolna holds the real records. This page does not connect to them, to keep the private API key out of the browser.</p>
  <p><a class="btn" href="https://platform.bolna.ai/agent-executions" target="_blank" rel="noopener">Open Bolna Call History</a></p>
  <h2>Manual notes <span class="tag">entered by hand</span></h2>
  <p class="mute">Do not enter names, dates of birth or transcripts.</p>
  <form id="callform" class="card grid">
    <label>Call reference<input name="callRef" required></label><label>Test ID<select name="test"><option></option>${T.map(t => `<option>${t.id}</option>`).join('')}</select></label>
    <label>Duration (seconds)<input name="duration" type="number" min="0"></label><label>Per-turn latency (seconds)<input name="latency" type="number" step="0.01" min="0"></label>
    <label>Cost (USD)<input name="cost" type="number" step="0.001" min="0"></label><label>Outcome<input name="outcome"></label><div><button class="btn">Add note</button></div>
  </form>
  <div class="card scroll" style="margin-top:14px">${calls.length ? `<table><tr><th>Reference</th><th>Test</th><th>Duration</th><th>Latency</th><th>Cost</th><th>Outcome</th></tr>${calls.map(c => `<tr>${['callRef', 'test', 'duration', 'latency', 'cost', 'outcome'].map(k => `<td>${esc(c[k])}</td>`).join('')}</tr>`).join('')}</table>` : '<span class="mute">No calls recorded yet.</span>'}</div>`;
}

// All starting values are assumptions until replaced with sourced or measured figures.
const SCEN = { Conservative: { vol: 10000, human: 60, ai: 30, cont: 35, impl: 800000, over: 75000 },
  Base: { vol: 20000, human: 75, ai: 22, cont: 55, impl: 600000, over: 50000 },
  Optimistic: { vol: 30000, human: 90, ai: 18, cont: 70, impl: 500000, over: 40000 } };
let roi = { ...SCEN.Base };
function calc(r) {
  const now = r.vol * r.human, withAi = r.vol * r.ai + r.vol * (1 - r.cont / 100) * r.human + r.over, save_ = now - withAi;
  const be = r.vol && r.human ? (r.ai + r.over / r.vol) / r.human * 100 : null;
  return { now, withAi, save: save_, annual: save_ * 12, pct: now ? save_ / now * 100 : null, payback: save_ > 0 ? r.impl / save_ : null, be };
}
const inr = n => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
const OUT = [['now', 'Human-only per month', inr], ['withAi', 'AI-assisted per month', inr], ['save', 'Monthly savings', inr], ['annual', 'Annual savings', inr],
  ['pct', 'Cost reduction', v => v === null ? 'n/a' : v.toFixed(1) + '%'], ['payback', 'Payback', v => v === null ? 'No payback' : v.toFixed(1) + ' months'],
  ['be', 'Break-even containment', v => v === null ? 'n/a' : v > 100 ? 'Not reachable' : v.toFixed(1) + '%']];
let shown = {};
function drawRoi() {
  const r = calc(roi);
  OUT.forEach(([k, , f]) => {
    const el = document.getElementById('o-' + k), to = r[k], from = shown[k];
    shown[k] = to;
    if (motion() && typeof to === 'number' && typeof from === 'number' && from !== to) {
      const o = { v: from }; ctx.add(() => gsap.to(o, { v: to, duration: .35, onUpdate: () => el.textContent = f(o.v), onComplete: () => el.textContent = f(shown[k]) }));
    } else el.textContent = f(to);
  });
}
function perfPage() {
  const s = stats(), lat = nums('latency'), dur = nums('duration'), cost = nums('cost');
  const nm = 'Not Measured', avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const m = [['Official coverage', `${s.off}/${s.offN}`], ['Regression coverage', `${s.extra}/${s.extraN}`], ['Executed', s.executed], ['Passed', s.pass], ['Failed', s.fail], ['Blocked', s.blocked],
    ['Pass rate (of executed)', s.rate === null ? nm : s.rate + '%'], ['Critical failures', s.critFail.length], ['Median latency', lat.length ? median(lat).toFixed(2) + ' s' : nm],
    ['Worst latency', lat.length ? Math.max(...lat).toFixed(2) + ' s' : nm], ['Avg call duration', dur.length ? Math.round(avg(dur)) + ' s' : nm], ['Actual cost per call', cost.length ? '$' + avg(cost).toFixed(3) : nm]];
  return `<h1 class="in">Performance</h1><p class="mute">Only values you recorded are shown. Latency breakdown (speech-to-text, LLM, tool, text-to-speech) comes from Bolna call data: ${nm} here.</p>
  <div class="grid">${m.map(([l, v]) => `<div class="card metric in"><span class="mute">${l}</span><b>${v}</b></div>`).join('')}</div>
  <h2>Business case calculator <span class="tag Blocked">Assumptions, not ACKO data</span></h2>
  <div class="bar">${Object.keys(SCEN).map(k => `<button class="btn alt sm" data-scen="${k}">${k}</button>`).join('')}</div>
  <div class="card grid" id="roi">${[['vol', 'Eligible calls per month'], ['human', 'Human cost per call (₹)'], ['ai', 'AI cost per call (₹)'], ['cont', 'AI containment (%)'], ['impl', 'Implementation cost (₹)'], ['over', 'Monthly overhead (₹)']]
    .map(([k, l]) => `<label>${l}<input type="number" min="0" ${k === 'cont' ? 'max="100"' : ''} name="${k}" value="${roi[k]}"></label>`).join('')}</div>
  <div class="grid" style="margin-top:14px">${OUT.map(([k, l]) => `<div class="card metric"><span class="mute">${l}</span><b id="o-${k}"></b></div>`).join('')}</div>`;
}

const READY = [['agent', 'Bolna Agent ID'], ['link', 'Public call link'], ['voice', 'Voice providers'], ['lang', 'English and Hindi'], ['verify', 'verify_policy'], ['status', 'get_claim_status'], ['file', 'file_claim'],
  ['transfer', 'Human transfer'], ['telegram', 'Telegram notification'], ['evals', 'Evaluation set'], ['deck', 'Pitch deck'], ['repo', 'GitHub repository']];
const SUBMIT = ['Native Bolna agent link', 'Bolna Agent ID', 'Public GitHub repository', 'System prompt', 'Redacted tool JSON', 'Architecture diagram', 'Call flow diagram', 'Evaluation set', 'Actual test log',
  'One-page note', 'Editable pitch deck', 'Demo recording (60 s)', 'Claude conversation history', 'Deployment link', 'Latency measurements', 'Cost per call', 'Business case', 'Four-week pilot', 'Known limitations', '30-day API key: submission sheet only'];
function docsPage() {
  const auto = { agent: C.agentId ? 'Configured' : 'Not Configured', link: C.linkVerified ? 'Verified' : (callUrl() || widgetReady()) ? 'Configured' : 'Not Configured', telegram: 'Blocked', evals: 'Configured' };
  const sec = (t, b) => `<details class="card in"><summary>${t}</summary><div style="margin-top:10px">${b}</div></details>`;
  return `<h1 class="in">Documentation</h1>
  ${sec('Overview and architecture', `<p>Inbound voice agent for motor claims. Bolna runs the conversation and tools; the Mesa sandbox is the source of truth. This site only demonstrates and evaluates.</p><div class="flow"><span>Caller</span><i>→</i><span>Speech to text</span><i>→</i><span>LLM + prompt</span><i>→</i><span class="tool">Mesa API tools</span><i>→</i><span>Text to speech</span><i>→</i><span>Reply or human transfer</span></div>`)}
  ${sec('Tools', `<ul><li><b>verify_policy</b>: GET /v1/insurance/policies</li><li><b>get_claim_status</b>: GET /v1/insurance/claims</li><li><b>file_claim</b>: POST /v1/insurance/claims</li><li><b>Transfer Call</b>: native Bolna tool</li></ul>`)}
  ${sec('Guardrails', `<ul><li>Nothing is shared until verified is true.</li><li>A claim is read out only if it belongs to the verified policy.</li><li>Filing needs an active policy, four details read back and a clear yes. One submission, no blind retry.</li><li>No amounts or approvals. Injury, dispute, two failed checks or a request for a person go to a human.</li></ul>`)}
  ${sec('Errors and testing', `<p>401, 404, 409, 422, 503, timeouts and odd replies lead to a plain failure line and an offer of a human. Testing: page checks, read-only API checks, Bolna chat, voice calls and real phone transfer. The pack has no slow or 500 record.</p>`)}
  ${sec('Known limitations', `<ul><li>Rules are enforced by the prompt; production needs server-side authorisation and idempotency.</li><li>The sandbox does not save new claims, so a new claim ID cannot be looked up later.</li><li>No Telegram endpoint was supplied in the case study.</li><li>Test results here live in this browser; export the CSV to keep them.</li></ul>`)}
  ${sec('Scaling to 10,000 calls a day', `<p>About 420 calls an hour on average; if a peak hour is 3× that and a call lasts 4 minutes, roughly 85 concurrent calls (estimate). Needs: confirmed provider rate limits, fallback providers, monitoring and alerts, server-side authorisation, a real claims store, idempotent writes, audit logs, enough human agents for escalations, data retention rules and an incident runbook. None of this is built in the academic MVP, which stays small on purpose.</p>`)}
  <h2>Agent readiness</h2><div class="card scroll"><table>${READY.map(([k, l]) => `<tr><td>${l}</td><td><select data-ready="${k}" aria-label="${l} status">${['Not Configured', 'Configured', 'Verified', 'Failed', 'Blocked'].map(v => `<option ${(ready[k] || auto[k] || 'Not Configured') === v ? 'selected' : ''}>${v}</option>`).join('')}</select></td></tr>`).join('')}</table><p class="mute">Set Verified only after you have seen it work.</p></div>
  <h2>Submission checklist</h2><div class="card grid">${SUBMIT.map((l, i) => `<label style="font-weight:400"><input type="checkbox" style="width:auto" data-sub="${i}" ${ready['s' + i] ? 'checked' : ''}> ${l}</label>`).join('')}</div>
  <p style="margin-top:14px">${C.githubUrl ? `<a href="${esc(C.githubUrl)}">GitHub repository</a> ` : ''}${C.deckUrl ? `<a href="${esc(C.deckUrl)}">Pitch deck</a>` : ''}</p>`;
}

function exportCsv() {
  const cols = ['id', 'title', 'category', 'critical', 'script', 'expected', 'tools', 'api', 'criteria'];
  const rcols = ['status', 'at', 'version', 'observed', 'callRef', 'latency', 'reason', 'fix'];
  const q = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const rows = T.flatMap(t => (runs[t.id] || [{ status: 'Not Run' }]).map((h, i) =>
    [...cols.map(c => q(c === 'script' ? fill(t[c]) : t[c])), q(i + 1), ...rcols.map(c => q(h[c]))].join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([[...cols, 'attempt', ...rcols].join(',') + '\n' + rows.join('\n')], { type: 'text/csv' }));
  a.download = 'test_results.csv'; a.click(); URL.revokeObjectURL(a.href);
}

/* ---------- Router and events ---------- */
const PAGES = { agent: agentPage, tests: testsPage, history: historyPage, performance: perfPage, docs: docsPage };
function moveIndicator() {
  const a = nav.querySelector('[aria-current]');
  if (!a || !a.offsetHeight) return;
  const to = { y: a.offsetTop, height: a.offsetHeight };
  if (motion()) gsap.to(ind, { ...to, duration: .25 }); else { ind.style.height = to.height + 'px'; ind.style.transform = `translateY(${to.y}px)`; }
}
function render() {
  if (location.hash === '#main') return;
  const key = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'agent';
  ctx?.revert(); shown = {};
  nav.querySelectorAll('a').forEach(a => a.getAttribute('href') === '#' + key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
  main.innerHTML = PAGES[key]();
  document.getElementById('callbox').hidden = key !== 'agent' || !widgetReady();
  if (key === 'tests') drawList();
  ctx = window.gsap ? gsap.context(() => {}, main) : { add: f => f(), revert() {} };
  if (key === 'performance') drawRoi();
  if (motion()) ctx.add(() => {
    gsap.from('.in', { y: 10, opacity: 0, duration: .3, stagger: .04, clearProps: 'all' });
    if (main.querySelector('.mic')) gsap.to('.mic', { scale: 1.05, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' }); // decorative idle only
  });
  main.querySelectorAll('.progress div').forEach(d => motion() ? ctx.add(() => gsap.to(d, { width: d.dataset.w + '%', duration: .4 })) : d.style.width = d.dataset.w + '%');
  moveIndicator(); window.scrollTo(0, 0);
}

menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); moveIndicator(); });
main.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.open) toggle(b.dataset.open);
  else if (b.dataset.copy) navigator.clipboard.writeText(fill(T.find(t => t.id === b.dataset.copy).script)).then(() => toast('Script copied'), () => toast('Copy failed'));
  else if (b.dataset.step) { const v = visible(), i = v.findIndex(t => t.id === open), n = v[(i + +b.dataset.step + v.length) % v.length]; if (n && n.id !== open) { toggle(n.id); document.getElementById('c-' + n.id).scrollIntoView({ block: 'start' }); } }
  else if (b.dataset.scen) { roi = { ...SCEN[b.dataset.scen] }; document.querySelectorAll('#roi input').forEach(i => i.value = roi[i.name]); drawRoi(); }
  else if (b.id === 'csv') exportCsv();
  else if ('call' in b.dataset) document.getElementById('callbox').scrollIntoView({ behavior: motion() ? 'smooth' : 'auto' });
});
main.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { filter.q = t.value; drawList(); }
  else if (t.closest('#roi')) { let v = Math.max(0, parseFloat(t.value) || 0); if (t.name === 'cont') v = Math.min(100, v); roi[t.name] = v; drawRoi(); }
});
main.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cat' || t.id === 'st') { filter[t.id] = t.value; drawList(); }
  else if (t.id === 'crit') { filter.crit = t.checked; drawList(); }
  else if (t.id === 'datafile' && t.files[0]) t.files[0].text().then(x => { data = JSON.parse(x); render(); toast('Test data loaded'); }).catch(() => toast('That file is not valid JSON'));
  else if (t.dataset.ready) { ready[t.dataset.ready] = t.value; save('acko.ready', ready); toast('Saved'); }
  else if (t.dataset.sub) { ready['s' + t.dataset.sub] = t.checked; save('acko.ready', ready); }
});
main.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.id === 'callform') { calls.push(v); save('acko.calls', calls); render(); return; }
  if (v.status === 'Not Run') return toast('Choose Pass, Fail or Blocked');
  if (v.status === 'Pass' && !(v.observed.trim() && v.callRef.trim())) return toast('A Pass needs what you saw and a call reference');
  (runs[f.dataset.id] ||= []).push({ ...v, at: new Date().toISOString(), version: C.configVersion });
  save('acko.runs', runs); render(); toast(f.dataset.id + ' saved: ' + v.status);
});
addEventListener('hashchange', render);
addEventListener('resize', moveIndicator);

if (widgetReady()) { // official Bolna web widget (bolna.ai/docs, developer-resources/sdks/web-widget)
  const w = document.createElement('bolna-widget');
  w.setAttribute('agent-id', C.agentId); w.setAttribute('public-key', C.publicKey); w.setAttribute('variant', 'card'); w.setAttribute('heading', 'Talk to ACKO');
  w.setAttribute('subheading', 'Motor claims support in English & Hindi'); w.setAttribute('color', '#7135D8');
  const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/gh/bolna-ai/web-call@v3.1.0/dist/bolna-widget.min.js'; s.async = true;
  s.onerror = () => toast('Call widget failed to load. Use the Bolna call link.');
  document.getElementById('callbox').append(w);
  document.body.append(s);
}
render();
})();

'use strict';
/* ================= util ================= */
const $ = (s, r) => (r || document).querySelector(s);
function h(tag, attrs) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'value') e.value = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (let i = 2; i < arguments.length; i++) {
    const c = arguments[i];
    (Array.isArray(c) ? c.flat(9) : [c]).forEach(x => { if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(String(x))); });
  }
  return e;
}
const ICONS = {
  today: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4', plan: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  review: 'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5',
  quiz: 'M9 9a3 3 0 1 1 4 2.8c-.7.4-1 .9-1 1.7M12 18v.1M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0', more: 'M5 12h.1M12 12h.1M19 12h.1',
  library: 'M5 4h5v16H5zM12 4h3l4 16h-3zM5 8h5', exam: 'M7 3h10v18H7zM10 8h4M10 12h4M10 16h2', stats: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  tools: 'M14 6a4 4 0 0 0-5 5L3 17l4 4 6-6a4 4 0 0 0 5-5l-3 3-3-1-1-3z', method: 'M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10zM10 20h4',
  prefs: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6', check: 'M5 12l5 5 9-10', copy: 'M8 8h12v12H8zM4 16V4h12',
  up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', flag: 'M5 21V4h12l-2 4 2 4H5', play: 'M7 4l13 8-13 8z', pause: 'M7 5v14M17 5v14',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z'
};
function ico(n, small) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[n] || ''); s.append(p);
  const w = h('span', { class: 'ic' + (small ? ' s' : '') }); w.append(s); return w;
}
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const parseD = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parseD(a) - parseD(b)) / 864e5);
const fmtDate = s => parseD(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function wsample(items, wf, n) {
  const pool = items.map(x => ({ x, w: Math.max(0.01, wf(x)) })), out = [];
  while (out.length < n && pool.length) {
    let tot = 0; pool.forEach(p => tot += p.w); let r = Math.random() * tot, k = 0;
    for (; k < pool.length - 1; k++) { r -= pool[k].w; if (r <= 0) break; }
    out.push(pool[k].x); pool.splice(k, 1);
  }
  return out;
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const strip = html => { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent; };
const fmtDur = s => { s = Math.max(0, Math.round(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
async function copyText(txt, anchor) {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) { }
  const ta = h('textarea', { 'aria-label': 'Texte à copier', value: txt, style: 'margin-top:8px' });
  (anchor || document.body).append(ta); ta.focus(); ta.select();
  try { document.execCommand('copy'); } catch (e) { }
  return false;
}
function toast(msg) {
  const t = h('div', { class: 'msg', role: 'status', style: 'position:fixed;left:16px;right:16px;bottom:90px;z-index:50;background:var(--card);max-width:480px;margin:auto' }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}
const DOMS = { identity: 'Identités et gouvernance', storage: 'Stockage', compute: 'Calcul (compute)', network: 'Réseau virtuel', monitor: 'Supervision et maintenance', prereq: 'Prérequis' };
const DOM_SHORT = { identity: 'Identité', storage: 'Stockage', compute: 'Compute', network: 'Réseau', monitor: 'Supervision', prereq: 'Prérequis' };
const EXAM_DOMS = ['identity', 'storage', 'compute', 'network', 'monitor'];

/* ================= state ================= */
const LS_KEY = 'az104coach.state.v1', LS_DEV = 'az104coach.device', LS_THEME = 'az104coach.theme';
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
function rid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
let DEVICE = lsGet(LS_DEV); if (!DEVICE) { DEVICE = rid(); lsSet(LS_DEV, DEVICE); }
function defState() {
  return { v: 1, updatedAt: 0, deviceId: DEVICE, startDate: '2026-11-30', examDate: '2026-12-24', dailyGoalMin: 90, onboarded: false, resetAt: 0, lessons: {}, cards: {}, answers: [], exams: [], activity: {}, journal: {} };
}
function normalize(o) {
  const d = defState(); if (!o || typeof o !== 'object') return d;
  const s = Object.assign(d, o);
  // migration douce : anciens défauts (28/11 - 23/12) passés aux nouveaux ; les dates personnalisées sont conservées
  if (s.startDate === '2026-11-28' && s.examDate === '2026-12-23') { s.startDate = '2026-11-30'; s.examDate = '2026-12-24'; }
  ['lessons', 'cards', 'activity', 'journal'].forEach(k => { if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {}; });
  ['answers', 'exams'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  return s;
}
function mergeStates(a, b) {
  const ra = a.resetAt || 0, rb = b.resetAt || 0;
  if (ra !== rb) return normalize(JSON.parse(JSON.stringify(ra > rb ? a : b)));
  const n = a.updatedAt >= b.updatedAt ? a : b, o = n === a ? b : a;
  const m = normalize(JSON.parse(JSON.stringify(n)));
  const ids = new Set(Object.keys(a.lessons).concat(Object.keys(b.lessons)));
  ids.forEach(id => {
    const x = a.lessons[id], y = b.lessons[id];
    if (!x || !y) { m.lessons[id] = x || y; return; }
    m.lessons[id] = Object.assign({}, o.lessons[id], n.lessons[id], {
      done: !!(x.done || y.done), doneAt: Math.max(x.doneAt || 0, y.doneAt || 0) || undefined,
      quizScore: Math.max(x.quizScore || 0, y.quizScore || 0), recallDone: !!(x.recallDone || y.recallDone), visits: Math.max(x.visits || 0, y.visits || 0)
    });
  });
  const ck = new Set(Object.keys(a.cards).concat(Object.keys(b.cards)));
  ck.forEach(k => {
    const x = a.cards[k], y = b.cards[k];
    m.cards[k] = !x ? y : !y ? x : ((x.lastReview || 0) >= (y.lastReview || 0) ? x : y);
  });
  const seen = new Set(), all = [];
  a.answers.concat(b.answers).forEach(r => { const k = r.qid + '|' + r.at; if (!seen.has(k)) { seen.add(k); all.push(r); } });
  m.answers = all.sort((p, q) => p.at - q.at).slice(-600);
  const es = new Set(); m.exams = a.exams.concat(b.exams).filter(e => !es.has(e.at) && es.add(e.at)).sort((p, q) => p.at - q.at);
  const days = new Set(Object.keys(a.activity).concat(Object.keys(b.activity)));
  days.forEach(d => {
    const x = a.activity[d] || {}, y = b.activity[d] || {};
    m.activity[d] = { min: Math.max(x.min || 0, y.min || 0), cards: Math.max(x.cards || 0, y.cards || 0), q: Math.max(x.q || 0, y.q || 0) };
  });
  m.journal = Object.assign({}, o.journal, n.journal);
  m.updatedAt = Math.max(a.updatedAt, b.updatedAt);
  return m;
}
let S = (() => { try { const r = lsGet(LS_KEY); return r ? normalize(JSON.parse(r)) : defState(); } catch (e) { return defState(); } })();
function saveLocal() { lsSet(LS_KEY, JSON.stringify(S)); }
function commit() {
  S.updatedAt = Date.now(); S.deviceId = DEVICE;
  if (S.answers.length > 600) S.answers = S.answers.slice(-600);
  saveLocal(); scheduleSync();
}
function addActivity(o) {
  const d = today(), a = S.activity[d] || (S.activity[d] = { min: 0, cards: 0, q: 0 });
  a.min = (a.min || 0) + (o.min || 0); a.cards = (a.cards || 0) + (o.cards || 0); a.q = (a.q || 0) + (o.q || 0);
}
function dayActive(d) { const a = S.activity[d]; return !!a && ((a.min || 0) > 0 || (a.cards || 0) > 0 || (a.q || 0) > 0); }
function streak() {
  let d = today(), n = 0; if (!dayActive(d)) d = addDays(d, -1);
  while (dayActive(d)) { n++; d = addDays(d, -1); } return n;
}

/* ================= sync (fournisseurs : claude | github | local) ================= */
const LS_GH = 'az104coach.github', LS_API = 'az104coach.apikey', LS_MODEL = 'az104coach.model';
const ghCfg = () => { try { return JSON.parse(lsGet(LS_GH) || 'null') || {}; } catch (e) { return {}; } };
let provider = 'local', dbRef = null, syncTimer = null, writing = false, dirty = false, lastJson = '', syncState = 'local', syncErr = '', onRemoteApplied = null, ghSha = null, pollTimer = null;
const PNAME = { claude: 'Claude', github: 'GitHub', local: '' };
function setSync(st, err) {
  syncState = st; syncErr = err || ''; const p = $('#pill'); if (!p) return;
  p.className = 'pill ' + (st === 'synced' ? 'synced' : st === 'syncing' ? 'syncing' : '');
  p.textContent = st === 'synced' ? 'Synchronisé · ' + PNAME[provider] : st === 'syncing' ? 'Synchronisation…' : st === 'error' ? 'Erreur de synchro · ' + PNAME[provider] + ' (local conservé)' : 'Local uniquement';
  p.title = syncErr;
}
function absorb(r) {
  r = normalize(r); const merged = mergeStates(S, r); merged.deviceId = DEVICE;
  const strip = o => { const c = Object.assign({}, o); delete c.deviceId; return JSON.stringify(c); };
  const changed = strip(merged) !== strip(S), needs = strip(merged) !== strip(r);
  S = merged; if (changed) { saveLocal(); if (onRemoteApplied) onRemoteApplied(); }
  return needs;
}
function scheduleSync() { if (provider === 'local') return; dirty = true; clearTimeout(syncTimer); syncTimer = setTimeout(pushNow, provider === 'github' ? 5000 : 2000); }
async function pushNow() {
  if (provider === 'local' || writing || !dirty) return;
  writing = true; dirty = false; setSync('syncing');
  try {
    if (provider === 'claude') { const json = JSON.stringify(S); if (json !== lastJson) { await dbRef.set({ json: json, updatedAt: S.updatedAt, deviceId: DEVICE }); lastJson = json; } }
    else await ghPush();
    setSync('synced');
  } catch (e) { dirty = true; setSync('error', e.message); clearTimeout(syncTimer); syncTimer = setTimeout(pushNow, 30000); }
  writing = false;
  if (dirty && syncState !== 'error') { clearTimeout(syncTimer); syncTimer = setTimeout(pushNow, 2000); }
}
/* github */
const b64enc = s => { const by = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < by.length; i += 8192) bin += String.fromCharCode.apply(null, by.subarray(i, i + 8192)); return btoa(bin); };
const b64dec = s => { const bin = atob(s.replace(/\s/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); };
const ghBase = c => 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo || 'az104-progress');
const ghHead = c => ({ Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
async function ghGet(c) {
  const r = await fetch(ghBase(c) + '/contents/progress.json', { headers: ghHead(c), cache: 'no-store' });
  if (r.status === 404) { ghSha = null; return null; }
  if (!r.ok) throw new Error('GitHub ' + r.status);
  const j = await r.json(); ghSha = j.sha; return JSON.parse(b64dec(j.content));
}
async function ghPut(c, json) {
  const body = { message: 'sync ' + DEVICE + ' ' + new Date().toISOString(), content: b64enc(json) }; if (ghSha) body.sha = ghSha;
  const r = await fetch(ghBase(c) + '/contents/progress.json', { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHead(c)), body: JSON.stringify(body) });
  if (r.status === 409 || r.status === 422) return false;
  if (!r.ok) throw new Error('GitHub ' + r.status);
  const j = await r.json(); ghSha = j.content && j.content.sha; return true;
}
async function ghPush() {
  const c = ghCfg(); let json = JSON.stringify(S);
  if (json === lastJson) return;
  if (!(await ghPut(c, json))) {
    const rem = await ghGet(c); if (rem) absorb(rem); json = JSON.stringify(S);
    if (!(await ghPut(c, json))) throw new Error('conflit persistant');
  }
  lastJson = json;
}
async function ghPull() { const r = await ghGet(ghCfg()); if (r) { if (absorb(r)) dirty = true; } else dirty = true; }
async function syncNow() {
  if (provider === 'local') return;
  try {
    setSync('syncing'); if (provider === 'github') await ghPull();
    dirty = true; await pushNow();
  } catch (e) { setSync('error', e.message); }
}
async function ghTest(c) {
  if (!c.owner || !c.token) return 'Renseigne le propriétaire et le jeton.';
  try {
    const r = await fetch(ghBase(c), { headers: ghHead(c), cache: 'no-store' });
    if (r.status === 401) return 'Jeton invalide ou expiré.';
    if (r.status === 404) return 'Dépôt introuvable, ou jeton sans accès à ce dépôt.';
    if (!r.ok) return 'Erreur GitHub ' + r.status + '.';
    const j = await r.json();
    return j.private ? 'Connexion OK (dépôt privé).' : 'Connexion OK, mais ce dépôt est PUBLIC : ta progression serait visible par tous. Utilise un dépôt privé.';
  } catch (e) { return 'Réseau indisponible : ' + e.message; }
}
async function initSync() {
  if (provider === 'claude') return;
  const to = (p, ms) => Promise.race([Promise.resolve(p), new Promise(r => setTimeout(() => r(null), ms))]);
  try {
    const cl = window.claude;
    if (cl && cl.use) {
      const db = await to(cl.use('db'), 10000), user = db ? await to(cl.use('user'), 10000) : null, uid = user ? await to(user.id(), 10000) : null;
      if (db && uid) {
        const ref = db.doc('data/users/' + uid + '/coach'); provider = 'claude'; setSync('syncing');
        const snap = await to(ref.get(), 10000);
        if (snap) {
          dbRef = ref;
          if (snap.exists) { const d = snap.data(); if (d && d.json) { if (absorb(JSON.parse(d.json))) dirty = true; lastJson = d.json; } }
          dirty = true; await pushNow();
          ref.onSnapshot(sn => { if (sn.metadata && sn.metadata.hasPendingWrites) return; if (sn.exists) { const d = sn.data(); if (d && d.json) { if (absorb(JSON.parse(d.json))) scheduleSync(); } } }, () => setSync('error', 'abonnement interrompu'));
          startVisibility(); return;
        }
        provider = 'local';
      }
    }
  } catch (e) { provider = 'local'; }
  const c = ghCfg();
  if (c.owner && c.token) {
    provider = 'github'; setSync('syncing');
    try { await ghPull(); dirty = true; await pushNow(); } catch (e) { setSync('error', e.message); }
    startVisibility();
  } else { provider = 'local'; setSync('local'); }
}
let visBound = false;
function startVisibility() {
  if (!visBound) {
    visBound = true;
    document.addEventListener('visibilitychange', async () => {
      if (provider === 'local') return;
      if (document.visibilityState === 'hidden') { clearTimeout(syncTimer); if (dirty) pushNow(); }
      else if (provider === 'github') { try { await ghPull(); if (dirty) await pushNow(); else setSync('synced'); } catch (e) { setSync('error', e.message); } }
    });
  }
  clearInterval(pollTimer);
  if (provider === 'github') pollTimer = setInterval(async () => { if (document.visibilityState !== 'visible' || writing) return; try { await ghPull(); if (dirty) await pushNow(); } catch (e) { } }, 60000);
}
async function reinitSync() { if (provider === 'claude') return; clearInterval(pollTimer); provider = 'local'; await initSync(); }

/* ================= content ================= */
const C = { plan: null, lessons: {}, order: [], qmap: {}, missing: [], sample: false, mods: [] };
async function fetchJSON(u) { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); }
function registerModule(m) {
  C.mods.push(m);
  (m.lessons || []).forEach(l => {
    l._mod = m.module; l._modTitle = m.title; l._domain = l.domain || m.domain || 'prereq';
    C.lessons[l.id] = l;
    (l.quiz || []).forEach(q => { q._lid = l.id; q._domain = l._domain; C.qmap[q.id] = q; });
  });
}
async function loadContent() {
  C.plan = await fetchJSON('content/plan.json');
  await Promise.all((C.plan.modules || []).map(async f => {
    try { registerModule(await fetchJSON('content/' + f)); } catch (e) { C.missing.push(f); }
  }));
  if (!Object.keys(C.lessons).length) {
    try { registerModule(await fetchJSON('content/_sample.json')); C.sample = true; } catch (e) { }
  }
  const seq = []; (C.plan.days || []).forEach(d => (d.lessons || []).forEach(id => { if (C.lessons[id] && seq.indexOf(id) < 0) seq.push(id); }));
  Object.keys(C.lessons).forEach(id => { if (seq.indexOf(id) < 0) seq.push(id); });
  C.order = seq;
}
const dayDate = n => addDays(S.startDate, n - 1);
function curDay() { const n = (C.plan && C.plan.days ? C.plan.days.length : 25); return clamp(diffDays(today(), S.startDate) + 1, 1, n); }
function dayLessons(d) { return ((C.plan.days[d - 1] || {}).lessons || []).filter(id => C.lessons[id]); }
function lessonDone(id) { return !!(S.lessons[id] && S.lessons[id].done); }
function dayStatus(n) {
  const day = C.plan.days[n - 1], ls = dayLessons(n), date = dayDate(n), cur = curDay();
  let st;
  if (ls.length) { const dn = ls.filter(lessonDone).length; st = dn === ls.length ? 'done' : dn > 0 ? 'part' : null; }
  else if (day.mock) st = S.exams.some(e => diffDays(ymd(new Date(e.at)), date) >= 0) ? 'done' : null;
  else st = dayActive(date) ? 'done' : null;
  if (!st) st = diffDays(today(), date) > 0 ? 'late' : 'todo';
  return st;
}
const lessonDomain = id => (C.lessons[id] || {})._domain || 'prereq';
function lessonMastery(id) {
  const st = S.lessons[id]; if (!st || !st.done) return 0;
  const l = C.lessons[id], nf = ((l && l.flashcards) || []).length; let bx = 0;
  for (let i = 0; i < nf; i++) { const c = S.cards[id + '#f' + i]; bx += c ? c.box / 6 : 0; }
  return 0.55 * (st.quizScore || 0) + 0.45 * (nf ? bx / nf : 0);
}
function masteryByDomain() {
  const out = {};
  EXAM_DOMS.forEach(d => out[d] = { total: 0, done: 0, sum: 0 });
  C.order.forEach(id => {
    const d = lessonDomain(id); if (!out[d]) return; const o = out[d]; o.total++;
    if (lessonDone(id)) { o.done++; o.sum += lessonMastery(id); }
  });
  EXAM_DOMS.forEach(d => { const o = out[d]; o.mastery = o.done ? o.sum / o.done : 0; o.coverage = o.total ? o.done / o.total : 0; o.score = o.mastery * o.coverage; });
  return out;
}
function domWeights() { const w = {}; ((C.plan && C.plan.examDomains) || []).forEach(d => w[d.id] = d.w); EXAM_DOMS.forEach(d => { if (!w[d]) w[d] = 20; }); return w; }
function readiness() {
  const m = masteryByDomain(), w = domWeights(); let a = 0, b = 0;
  EXAM_DOMS.forEach(d => { a += w[d] * m[d].score; b += w[d]; }); return b ? a / b : 0;
}

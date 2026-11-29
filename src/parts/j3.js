
/* ================= router & shell ================= */
const main = () => $('#main');
const NAV_MAIN = [['today', 'Aujourd’hui'], ['plan', 'Plan'], ['review', 'Révisions'], ['quiz', 'Quiz']];
const NAV_MORE = [['library', 'Bibliothèque'], ['exam', 'Examen blanc'], ['stats', 'Statistiques'], ['tools', 'Outils'], ['method', 'Méthode'], ['prefs', 'Préférences']];
let leaveFns = [];
const onLeave = fn => leaveFns.push(fn);
function buildNav() {
  const nav = $('#nav'), more = $('#more'); nav.replaceChildren(); more.replaceChildren();
  NAV_MAIN.forEach(x => nav.append(h('a', { href: '#' + x[0], 'data-r': x[0] }, ico(x[0]), x[1])));
  NAV_MORE.forEach(x => nav.append(h('a', { href: '#' + x[0], class: 'full', 'data-r': x[0] }, ico(x[0]), x[1])));
  const pb = h('button', { class: 'nv plus', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'more', onclick: () => { const o = more.classList.toggle('open'); pb.setAttribute('aria-expanded', o); } }, ico('more'), 'Plus');
  nav.append(pb);
  NAV_MORE.forEach(x => more.append(h('a', { href: '#' + x[0], onclick: () => more.classList.remove('open') }, ico(x[0]), x[1])));
}
function markNav(r) {
  const key = r.slice(0, 2) === 'l-' ? 'library' : r;
  document.querySelectorAll('#nav [data-r]').forEach(a => a.classList.toggle('on', a.getAttribute('data-r') === key));
  const p = $('#nav .plus'); if (p) p.classList.toggle('on', NAV_MORE.some(x => x[0] === key));
}
const VIEWS = {};
function route(keepScroll) {
  leaveFns.forEach(f => { try { f(); } catch (e) { } }); leaveFns = [];
  const more = $('#more'); if (more) more.classList.remove('open');
  let r = (location.hash || '#today').slice(1); if (!/^[A-Za-z0-9-]+$/.test(r)) r = 'today';
  const m = main(); m.replaceChildren();
  document.body.classList.toggle('onb', !S.onboarded);
  try {
    if (!S.onboarded) { markNav(''); onboarding(m); }
    else if (r.slice(0, 2) === 'l-') { markNav(r); lessonView(m, r.slice(2)); }
    else { const v = VIEWS[r] || VIEWS.today; markNav(VIEWS[r] ? r : 'today'); v(m); }
  } catch (e) { m.append(h('div', { class: 'msg' }, 'Erreur d’affichage : ' + e.message)); }
  if (!keepScroll) window.scrollTo(0, 0);
}
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function head(t, sub) { return h('div', null, h('h1', null, t), sub ? h('p', { class: 'mut' }, sub) : null); }
function domBadge(d) { return h('span', { class: 'badge dm-' + d }, DOM_SHORT[d] || d); }
function lessonRow(id, extra) {
  const l = C.lessons[id], st = S.lessons[id];
  if (!l) return h('div', { class: 'lrow' }, h('span', { class: 'mut' }, id + ' : contenu indisponible'));
  return h('a', { class: 'lrow dm-' + l._domain, href: '#l-' + id }, h('div', { class: 'sp', style: 'min-width:0' }, h('div', { class: 't' }, l.title), h('div', { class: 'small mut' }, l.minutes + ' min · ' + (DOM_SHORT[l._domain] || ''))),
    st && st.quizScore != null && st.done ? h('span', { class: 'small mono' }, Math.round(st.quizScore * 100) + ' %') : null,
    h('span', { class: 'stat' + (st && st.done ? ' done' : extra === 'late' ? ' late' : '') }, st && st.done ? 'Fait' : extra === 'late' ? 'En retard' : 'À faire'));
}

/* ================= pomodoro ================= */
const POMO = { mode: 'focus', running: false, left: 1500, total: 1500, end: 0 };
function pomoSet(mode) { POMO.mode = mode; POMO.total = mode === 'focus' ? 1500 : 300; POMO.left = POMO.total; POMO.running = false; }
function pomoCredit() { if (POMO.mode === 'focus') { const m = Math.floor((POMO.total - POMO.left) / 60); if (m > 0) { addActivity({ min: m }); commit(); } } }
function pomoTick() {
  if (POMO.running) {
    POMO.left = Math.max(0, Math.round((POMO.end - Date.now()) / 1000));
    if (POMO.left <= 0) { pomoCredit(); const wasFocus = POMO.mode === 'focus'; pomoSet(wasFocus ? 'diffuse' : 'focus'); toast(wasFocus ? 'Pause diffuse : 5 min, éloigne-toi de l’écran.' : 'Retour au mode concentré.'); const b = $('#pomo-mode'); if (b) b.textContent = POMO.mode === 'focus' ? 'Mode concentré · 25 min' : 'Mode diffus · pause 5 min'; syncPomoBtn(); }
  }
  const e = $('#pomo-t'); if (e) e.textContent = fmtDur(POMO.left);
}
function syncPomoBtn() { const b = $('#pomo-go'); if (b) { b.replaceChildren(ico(POMO.running ? 'pause' : 'play', true), POMO.running ? 'Pause' : 'Démarrer'); } }
setInterval(pomoTick, 1000);
function pomoCard() {
  const c = h('div', { class: 'card' }), t = h('div', { class: 'timer', id: 'pomo-t', 'aria-live': 'off' }, fmtDur(POMO.left));
  const go = h('button', { class: 'btn', id: 'pomo-go', type: 'button', onclick: () => {
    if (POMO.running) { POMO.running = false; } else { POMO.running = true; POMO.end = Date.now() + POMO.left * 1000; }
    syncPomoBtn();
  } });
  const reset = h('button', { class: 'btn sec', type: 'button', onclick: () => { pomoCredit(); pomoSet(POMO.mode); pomoTick(); syncPomoBtn(); } }, 'Réinitialiser');
  const sw = h('button', { class: 'btn sec', type: 'button', onclick: () => { pomoCredit(); pomoSet(POMO.mode === 'focus' ? 'diffuse' : 'focus'); $('#pomo-mode').textContent = POMO.mode === 'focus' ? 'Mode concentré · 25 min' : 'Mode diffus · pause 5 min'; pomoTick(); syncPomoBtn(); } }, 'Basculer');
  c.append(h('h3', { style: 'margin-top:0' }, 'Minuteur Pomodoro'), h('div', { class: 'small mut', id: 'pomo-mode' }, POMO.mode === 'focus' ? 'Mode concentré · 25 min' : 'Mode diffus · pause 5 min'), t, h('div', { class: 'row', style: 'margin-top:8px' }, go, reset, sw));
  setTimeout(syncPomoBtn, 0); return c;
}

/* ================= focus quiz helper ================= */
let FOCUS = null;
function startFocusQuiz(dom) { FOCUS = dom; go('#quiz'); }

/* ================= today ================= */
VIEWS.today = function (m) {
  const N = C.plan.days.length, d = curDay(), day = C.plan.days[d - 1], rem = diffDays(S.examDate, today());
  const late = []; for (let i = 1; i < d; i++) dayLessons(i).forEach(id => { if (!lessonDone(id)) late.push(id); });
  const due = dueKeys().length, rd = Math.round(readiness() * 100), before = diffDays(today(), S.startDate) < 0;
  m.append(head('Jour ' + d + ' / ' + N, before ? 'Le plan démarre le ' + fmtDate(S.startDate) + '. Tu peux déjà commencer.' : day.theme));
  m.append(h('div', { class: 'kpis', style: 'margin:12px 0' },
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, rem >= 0 ? 'J-' + rem : 'J+' + (-rem)), h('div', { class: 'l' }, 'avant l’examen · ' + fmtDate(S.examDate))),
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, streak()), h('div', { class: 'l' }, 'jours actifs d’affilée')),
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, due), h('div', { class: 'l' }, 'révisions dues')),
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, ((S.activity[today()] || {}).min || 0) + ' / ' + S.dailyGoalMin), h('div', { class: 'l' }, 'minutes aujourd’hui'))));
  m.append(h('div', { class: 'card', style: 'margin-bottom:12px' }, h('div', { class: 'row' }, h('b', null, 'Préparation à l’examen'), h('span', { class: 'sp' }), h('span', { class: 'big', style: 'font-size:1.5rem' }, rd + ' %')),
    h('div', { class: 'bar', style: 'margin-top:8px', role: 'progressbar', 'aria-valuenow': rd, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: 'width:' + rd + '%' })),
    h('p', { class: 'small mut', style: 'margin-bottom:0' }, 'Maîtrise pondérée par le poids de chaque domaine à l’examen × part du programme terminée.')));
  if (C.missing.length || C.sample) m.append(h('div', { class: 'msg' }, C.sample ? 'Contenu d’essai chargé (aucun module réel trouvé).' : 'Modules indisponibles pour l’instant : ' + C.missing.join(', ') + '. Ils apparaîtront dès leur publication.'));
  if (late.length) { m.append(h('h2', null, 'Rattrapage'), h('p', { class: 'small mut' }, 'Leçons des jours passés non terminées. Fais-les en premier.')); late.forEach(id => m.append(lessonRow(id, 'late'))); }
  m.append(h('h2', null, 'Au programme aujourd’hui'));
  const tl = (day.lessons || []);
  if (!tl.length && !day.mock) m.append(h('p', { class: 'mut' }, 'Pas de nouvelle leçon : journée de révision.'));
  tl.forEach(id => { if (C.lessons[id]) m.append(lessonRow(id)); });
  if (day.mock) m.append(h('div', { class: 'card dm-network', style: 'border-left:4px solid var(--dc)' }, h('h3', { style: 'margin-top:0' }, 'Examen blanc'), h('p', null, 'Conditions réelles : chronomètre, pas de correction avant la fin. Vise 700 / 1000.'), h('a', { class: 'btn', href: '#exam' }, 'Passer l’examen blanc')));
  if (day.review) {
    const lab = day.review === 'mixed' ? 'mixte' : day.review === 'weak' ? 'ciblée sur tes points faibles' : DOMS[day.review];
    m.append(h('div', { class: 'card', style: 'margin-top:8px' }, h('h3', { style: 'margin-top:0' }, 'Révision interleavée : ' + lab), h('p', null, 'Questions mélangées issues des leçons déjà vues. Mélanger les sujets est inconfortable, mais c’est ce qui ancre la mémoire.'), h('button', { class: 'btn', type: 'button', onclick: () => startFocusQuiz(day.review) }, 'Lancer la révision')));
  }
  m.append(h('div', { class: 'grid', style: 'margin-top:16px' },
    h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Défi du jour'), h('p', null, '10 questions mélangées, avec feedback immédiat.'), h('a', { class: 'btn', href: '#quiz' }, 'Relever le défi')),
    h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Révisions espacées'), h('p', null, due ? due + ' carte(s) à revoir.' : 'Rien à revoir pour le moment.'), h('a', { class: 'btn' + (due ? '' : ' sec'), href: '#review' }, 'Réviser')),
    pomoCard()));
  const tip = METHOD[(d - 1) % METHOD.length];
  m.append(h('h2', null, 'Conseil de méthode du jour'), h('div', { class: 'callout tip' }, h('div', { class: 'ct' }, tip.t), h('div', null, tip.tip), h('a', { href: '#method', class: 'small' }, 'Toute la méthode')));
  const ta = h('textarea', { 'aria-label': 'Journal', placeholder: 'Une chose qui m’a résisté aujourd’hui…', value: S.journal[today()] || '' });
  ta.addEventListener('change', () => { S.journal[today()] = ta.value; commit(); toast('Journal enregistré'); });
  m.append(h('h2', null, 'Une chose qui m’a résisté aujourd’hui'), ta);
};

/* ================= plan ================= */
let planSel = 0;
VIEWS.plan = function (m) {
  const N = C.plan.days.length, cur = curDay(); if (!planSel) planSel = cur;
  m.append(head('Plan des ' + N + ' jours', 'Touche un jour pour voir ses leçons. Tu peux revenir sur n’importe quel jour.'));
  const grid = h('div', { class: 'pgrid' }), det = h('div', { style: 'margin-top:14px' });
  const draw = () => {
    grid.replaceChildren(); det.replaceChildren();
    C.plan.days.forEach(dy => {
      const st = dayStatus(dy.day);
      grid.append(h('button', { type: 'button', class: 'pday ' + (st === 'todo' ? '' : st) + (dy.day === cur ? ' cur' : '') + (dy.day === planSel ? ' sel' : ''), 'aria-label': 'Jour ' + dy.day + ' : ' + dy.theme, onclick: () => { planSel = dy.day; draw(); } }, h('b', null, dy.day), h('small', null, dy.theme)));
    });
    const dy = C.plan.days[planSel - 1], st = dayStatus(planSel);
    det.append(h('div', { class: 'row' }, h('h2', { style: 'margin:0' }, 'Jour ' + dy.day + ' · ' + fmtDate(dayDate(dy.day))), h('span', { class: 'stat ' + (st === 'done' ? 'done' : st === 'late' ? 'late' : '') }, { done: 'Fait', part: 'Partiel', late: 'En retard', todo: 'À venir' }[st])), h('p', { class: 'mut' }, dy.theme));
    (dy.lessons || []).forEach(id => { if (C.lessons[id]) det.append(lessonRow(id, st === 'late' ? 'late' : '')); else if (!dy.mock) det.append(h('div', { class: 'msg' }, id + ' : contenu pas encore disponible.')); });
    if (dy.mock) det.append(h('a', { class: 'btn', href: '#exam' }, 'Examen blanc'));
    if (dy.review) det.append(h('button', { class: 'btn sec', type: 'button', onclick: () => startFocusQuiz(dy.review) }, 'Révision : ' + (dy.review === 'mixed' ? 'mixte' : dy.review === 'weak' ? 'points faibles' : DOM_SHORT[dy.review])));
  };
  draw(); m.append(grid, det);
};

/* ================= library ================= */
let libTab = 'mods', libQ = '', glossQ = '';
function buildIndex() {
  if (C.idx) return C.idx;
  C.idx = C.order.map(id => {
    const l = C.lessons[id], f = [['Titre', l.title]];
    (l.keyPoints || []).forEach(k => f.push(['Point clé', k]));
    (l.flashcards || []).forEach(c => f.push(['Flashcard', c.q + ' ' + c.a]));
    (l.glossary || []).forEach(g => f.push(['Glossaire', g.term + ' ' + g.def]));
    return { id: id, f: f.map(x => [x[0], x[1], x[1].toLowerCase()]) };
  });
  return C.idx;
}
VIEWS.library = function (m) {
  m.append(head('Bibliothèque'));
  const tabs = h('div', { class: 'tabs', role: 'tablist' }), body = h('div');
  [['mods', 'Modules'], ['gloss', 'Glossaire']].forEach(t => tabs.append(h('button', { type: 'button', role: 'tab', class: libTab === t[0] ? 'on' : '', onclick: () => { libTab = t[0]; route(true); } }, t[1])));
  m.append(tabs, body);
  if (libTab === 'gloss') {
    const list = h('div'), inp = h('input', { type: 'text', placeholder: 'Filtrer le glossaire…', 'aria-label': 'Filtrer le glossaire', value: glossQ });
    const all = []; C.order.forEach(id => (C.lessons[id].glossary || []).forEach(g => all.push({ t: g.term, d: g.def, id: id })));
    all.sort((a, b) => a.t.localeCompare(b.t, 'fr'));
    const draw = () => {
      list.replaceChildren(); const q = glossQ.toLowerCase();
      const r = all.filter(g => !q || (g.t + ' ' + g.d).toLowerCase().indexOf(q) >= 0);
      if (!r.length) list.append(h('p', { class: 'mut' }, 'Aucun terme.'));
      r.forEach(g => list.append(h('div', { class: 'card', style: 'margin-bottom:8px' }, h('b', null, g.t), h('div', { class: 'prose', html: g.d }), h('a', { class: 'small', href: '#l-' + g.id }, C.lessons[g.id].title))));
    };
    inp.addEventListener('input', () => { glossQ = inp.value; draw(); });
    body.append(inp, h('div', { style: 'height:10px' }), list); draw(); return;
  }
  const inp = h('input', { type: 'text', placeholder: 'Rechercher (titres, points clés, flashcards, glossaire)…', 'aria-label': 'Recherche', value: libQ }), res = h('div');
  const draw = () => {
    res.replaceChildren(); const q = libQ.trim().toLowerCase();
    if (q.length >= 2) {
      let n = 0;
      buildIndex().forEach(e => {
        const hit = e.f.find(x => x[2].indexOf(q) >= 0); if (!hit) return; n++;
        const l = C.lessons[e.id];
        res.append(h('a', { class: 'lrow dm-' + l._domain, href: '#l-' + e.id }, h('div', { style: 'min-width:0' }, h('div', { class: 't' }, l.title), h('div', { class: 'small mut' }, hit[0] + ' : ' + hit[1].slice(0, 140)))));
      });
      if (!n) res.append(h('p', { class: 'mut' }, 'Aucun résultat.'));
      return;
    }
    const mods = {}; C.order.forEach(id => { const l = C.lessons[id]; (mods[l._mod] = mods[l._mod] || { t: l._modTitle, ids: [] }).ids.push(id); });
    Object.keys(mods).forEach(k => { res.append(h('h3', null, mods[k].t)); mods[k].ids.forEach(id => res.append(lessonRow(id))); });
    if (!C.order.length) res.append(h('p', { class: 'mut' }, 'Aucune leçon disponible pour le moment.'));
  };
  inp.addEventListener('input', () => { libQ = inp.value; draw(); });
  body.append(inp, h('div', { style: 'height:10px' }), res); draw();
};

/* ================= lesson ================= */
function renderSection(sec, host) {
  if (sec.widget) { const w = h('div', { class: 'card', style: 'margin:12px 0' }); if (sec.h) w.append(h('h3', { style: 'margin-top:0' }, sec.h)); host.append(w); mountWidget(sec.widget, w); return; }
  if (sec.callout) { host.append(h('div', { class: 'callout ' + sec.callout }, h('div', { class: 'ct' }, { trap: 'Piège d’examen', tip: 'Astuce', aws: 'Pont AWS', recap: 'Avant de commencer', retain: 'À retenir' }[sec.callout] || 'Note'), h('div', { class: 'prose', html: sec.html || '' }))); return; }
  if (sec.try) {
    const t = sec.try, title = sec.h || t.h, ans = h('div', { class: 'prose try-ans', hidden: true, html: t.a || '' });
    const btn = h('button', { class: 'btn sec sm', type: 'button', 'aria-expanded': 'false' }, 'Voir la réponse');
    btn.onclick = () => { const open = ans.hidden; ans.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Masquer la réponse' : 'Voir la réponse'; };
    host.append(h('div', { class: 'try' }, h('div', { class: 'ct' }, 'À toi'), title ? h('h3', { style: 'margin-top:0' }, title) : null, h('div', { class: 'prose', html: t.q || '' }), btn, ans));
    return;
  }
  if (sec.h) host.append(h('h3', null, sec.h));
  if (sec.svg) host.append(h('figure', null, h('div', { class: 'svgw', html: sec.svg }), sec.caption ? h('figcaption', { html: sec.caption }) : null));
  if (sec.html) host.append(h('div', { class: 'prose', html: sec.html }));
}
function copyBtn(txt, label) {
  const b = h('button', { class: 'btn sec sm', type: 'button' }, ico('copy', true), label || 'Copier');
  b.onclick = async () => { const ok = await copyText(txt, b.parentNode); toast(ok ? 'Copié' : 'Sélectionne puis copie le texte ci-dessous'); };
  return b;
}
function lessonText(l) {
  let t = l.title + '\nPoints clés :\n' + (l.keyPoints || []).map(k => '- ' + k).join('\n') + '\nTexte :\n';
  (l.sections || []).forEach(s => { if (s.html) t += (s.h ? s.h + ' : ' : '') + strip(s.html) + '\n'; });
  return t.slice(0, 6000);
}
let SAMPLE = null;
const samplePromise = (async () => {
  try { const cl = window.claude; if (!cl || !cl.use) return null; SAMPLE = await Promise.race([cl.use('sample'), new Promise(r => setTimeout(() => r(null), 10000))]) || null; } catch (e) { SAMPLE = null; }
  return SAMPLE;
})();
async function anthropicStream(prompt, onText, signal) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal: signal,
    headers: { 'x-api-key': lsGet(LS_API) || '', 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'content-type': 'application/json' },
    body: JSON.stringify({ model: lsGet(LS_MODEL) || 'claude-haiku-5-5', max_tokens: 1024, stream: true, system: 'Tu es un tuteur AZ-104 francophone, concis et exact.', messages: [{ role: 'user', content: prompt }] })
  });
  if (!r.ok) { let t = ''; try { t = (await r.json()).error.message; } catch (e) { } throw new Error('API ' + r.status + (t ? ' : ' + t : '')); }
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', txt = '';
  for (;;) {
    const x = await rd.read(); if (x.done) break; buf += dec.decode(x.value, { stream: true }); let i;
    while ((i = buf.indexOf(String.fromCharCode(10))) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line.indexOf('data:') !== 0) continue;
      try { const ev = JSON.parse(line.slice(5)); if (ev.type === 'content_block_delta' && ev.delta && ev.delta.text) { txt += ev.delta.text; onText({ text: txt }); } } catch (e) { }
    }
  }
  return txt;
}
function tutorBlock(l) {
  const wrap = h('div', { class: 'card', hidden: true }); let ctl = null;
  samplePromise.then(smp => {
    const key = lsGet(LS_API);
    if (!smp && !key) { wrap.hidden = false; wrap.append(h('p', { class: 'small mut', style: 'margin:0' }, 'Tuteur IA désactivé. ', h('a', { href: '#prefs' }, 'Activer le tuteur'))); return; }
    wrap.hidden = false;
    const out = h('div', { class: 'tut-out', 'aria-live': 'polite' }), ta = h('textarea', { 'aria-label': 'Ta saisie pour le tuteur', placeholder: 'Écris ici ton explication ou ta question…' });
    const ask = async prompt => {
      if (ctl) ctl.abort(); const mine = ctl = new AbortController(); out.textContent = '…';
      try { if (smp) { const r = await smp(prompt, { onText: u => { out.textContent = u.text; }, signal: mine.signal }); if (r && r.text) out.textContent = r.text; } else { const t = await anthropicStream(prompt, u => { out.textContent = u.text; }, mine.signal); if (t) out.textContent = t; } }
      catch (e) { if (e && (e.code === 'cancelled' || e.name === 'AbortError')) return; out.textContent = ((e && e.text) ? e.text + '\n\n' : '') + 'Tuteur indisponible : ' + ((e && e.message) || 'erreur'); }
    };
    const base = 'Tu es un tuteur AZ-104 francophone. L’apprenant connaît AWS mais pas Microsoft. Réponds en français, de façon concise (max 12 lignes), sans mise en forme lourde.\n\nContexte de la leçon :\n' + lessonText(l) + '\n\n';
    const btn = (t, fn) => h('button', { class: 'btn sec sm', type: 'button', onclick: fn }, t);
    wrap.append(h('h3', { style: 'margin-top:0' }, 'Tuteur'), h('p', { class: 'small mut' }, (smp ? 'Utilise ton quota Claude. ' : 'Utilise ta clé API (modèle ' + (lsGet(LS_MODEL) || 'claude-haiku-5-5') + '). ') + 'Les réponses ne sont pas garanties exactes : vérifie sur Microsoft Learn.'),
      h('div', { class: 'row' },
        btn('Explique autrement', () => ask(base + 'Tâche : explique l’idée maîtresse de cette leçon autrement, avec un exemple concret différent.')),
        btn('Analogie AWS', () => ask(base + 'Tâche : donne une analogie avec AWS (équivalents et différences pièges) pour les notions clés de cette leçon.')),
        btn('Teste mon explication (Feynman)', () => { if (!ta.value.trim()) { out.textContent = 'Écris d’abord ton explication dans la zone ci-dessous.'; return; } ask(base + 'Tâche : l’apprenant explique la leçon avec ses mots. Évalue en 5 lignes maximum, avec trois rubriques : Juste / Manquant / Faux.\n\nExplication de l’apprenant :\n' + ta.value.slice(0, 3000)); })),
      h('label', { class: 'lbl' }, 'Explication ou question libre'), ta,
      h('div', { class: 'row', style: 'margin-top:8px' }, btn('Poser la question', () => { if (!ta.value.trim()) { out.textContent = 'Écris ta question dans la zone ci-dessus.'; return; } ask(base + 'Question de l’apprenant : ' + ta.value.slice(0, 2000)); })), out);
  });
  onLeave(() => { if (ctl) ctl.abort(); });
  return wrap;
}
function lessonView(m, id) {
  const l = C.lessons[id];
  if (!l) { m.append(head('Leçon introuvable'), h('p', { class: 'mut' }, 'La leçon « ' + id + ' » n’est pas disponible.'), h('a', { class: 'btn', href: '#library' }, 'Bibliothèque')); return; }
  const st = S.lessons[id] || (S.lessons[id] = {}); st.visits = (st.visits || 0) + 1; commit();
  const idx = C.order.indexOf(id), box = h('article', { class: 'dm-' + l._domain });
  box.append(h('div', { class: 'row small' }, h('span', { class: 'mut' }, l._modTitle), domBadge(l._domain), h('span', { class: 'mut' }, l.minutes + ' min'), st.done ? h('span', { class: 'stat done' }, 'Terminée') : null),
    h('h1', { style: 'margin-top:6px' }, l.title));
  if ((l.objectives || []).length) box.append(h('div', { class: 'card' }, h('b', null, 'Objectifs'), h('ul', null, l.objectives.map(o => h('li', null, o)))));
  if (l.hook) box.append(h('div', { class: 'hook prose', html: l.hook }));
  (l.sections || []).forEach(s => renderSection(s, box));
  if (l.awsBridge) box.append(h('div', { class: 'callout aws' }, h('div', { class: 'ct' }, 'Pont AWS → Azure'), h('div', { class: 'prose', html: l.awsBridge })));
  // active recall
  if ((l.keyPoints || []).length) {
    const rc = h('div', { class: 'card', style: 'margin:16px 0' }), kp = h('div', { hidden: true });
    const ta = h('textarea', { 'aria-label': 'Rappel actif', placeholder: 'Sans regarder la leçon, écris les idées clés…' });
    const cmp = h('button', { class: 'btn', type: 'button', onclick: () => { kp.hidden = false; cmp.hidden = true; } }, 'Comparer');
    kp.append(h('h4', null, 'Les points clés'), h('ul', { class: 'prose' }, l.keyPoints.map(k => h('li', { html: k }))), h('p', { class: 'lbl' }, 'Auto-évaluation : qu’as-tu retrouvé ?'),
      h('div', { class: 'row' }, [['Presque tout', 2], ['En partie', 1], ['Peu', 0]].map(x => h('button', { class: 'btn sec', type: 'button', onclick: e => { st.recallDone = true; st.recall = x[1]; commit(); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.style.opacity = .5); e.currentTarget.style.opacity = 1; toast(x[1] === 0 ? 'Relis la leçon, puis réessaie demain.' : 'Noté.'); } }, x[0]))));
    rc.append(h('h2', { style: 'margin-top:0' }, 'Rappel actif'), h('p', null, 'Écris ce que tu retiens avant de regarder. L’effort de récupération est ce qui crée la mémoire.'), ta, h('div', { class: 'row', style: 'margin-top:8px' }, cmp), kp);
    box.append(rc);
  }
  if ((l.glossary || []).length) box.append(h('details', null, h('summary', null, 'Glossaire de la leçon (' + l.glossary.length + ')'), h('dl', null, l.glossary.map(g => [h('dt', null, h('b', null, g.term)), h('dd', { class: 'prose', html: g.def })]))));
  if (l.lab) {
    const lb = l.lab, c = h('div', { class: 'card', style: 'margin:16px 0' });
    c.append(h('h2', { style: 'margin-top:0' }, 'Lab : ' + lb.title), h('p', null, h('strong', null, 'Objectif : '), lb.goal), h('p', { class: 'small mut' }, 'Coût : ' + (lb.cost || 'n/a')));
    (lb.steps || []).forEach(s => c.append(h('label', { class: 'chk' }, h('input', { type: 'checkbox' }), h('span', { class: 'prose', html: s }))));
    if (lb.cli) c.append(h('div', { class: 'row', style: 'margin-top:8px' }, h('b', null, 'Commandes'), h('span', { class: 'sp' }), copyBtn(lb.cli)), h('pre', null, h('code', null, lb.cli)));
    if (lb.cleanup) c.append(h('div', { class: 'row' }, h('b', null, 'Nettoyage'), h('span', { class: 'sp' }), copyBtn(lb.cleanup)), h('pre', null, h('code', null, lb.cleanup)));
    if (lb.ref) c.append(h('a', { href: lb.ref, target: '_blank', rel: 'noopener' }, 'Lab officiel Microsoft'));
    box.append(c);
  }
  if ((l.links || []).length) box.append(h('h3', null, 'Pour aller plus loin'), h('ul', null, l.links.map(k => h('li', null, h('a', { href: k.u, target: '_blank', rel: 'noopener' }, k.t)))));
  if ((l.flashcards || []).length) box.append(h('details', null, h('summary', null, 'Flashcards de la leçon (' + l.flashcards.length + ')'), l.flashcards.map(f => h('div', { class: 'card', style: 'margin-bottom:6px' }, h('b', { class: 'prose', html: f.q }), h('div', { class: 'prose mut', html: f.a })))));
  box.append(tutorBlock(l));
  if ((l.quiz || []).length) {
    const qb = h('div', { class: 'card', style: 'margin:16px 0' }), run = h('div');
    const start = () => quizSession(run, shuffle(l.quiz), { mode: 'lesson', title: l.title, again: start, onDone: r => { const s2 = S.lessons[id]; s2.quizScore = Math.max(s2.quizScore || 0, r.good / r.n); commit(); } });
    qb.append(h('h2', { style: 'margin-top:0' }, 'Quiz de la leçon'), h('p', { class: 'mut' }, l.quiz.length + ' questions style examen' + (st.quizScore != null ? ' · meilleur score : ' + Math.round(st.quizScore * 100) + ' %' : '') + '.'), run);
    const sb = h('button', { class: 'btn', type: 'button', onclick: () => { sb.remove(); start(); } }, 'Commencer le quiz'); run.append(sb);
    box.append(qb);
  }
  const fin = h('div', { class: 'card', style: 'margin:16px 0' });
  if (st.done) fin.append(h('p', { style: 'margin-top:0' }, h('b', { class: 'ok' }, 'Leçon terminée.'), ' Les flashcards sont dans ton paquet de révision.'));
  else fin.append(h('p', { style: 'margin-top:0' }, 'Quand tu as fait le rappel actif et le quiz, termine la leçon : ses flashcards rejoignent ton paquet (première révision demain).'),
    h('button', { class: 'btn', type: 'button', onclick: () => { st.done = true; st.doneAt = Date.now(); addLessonCards(id); addActivity({ min: l.minutes || 0 }); commit(); toast('Leçon terminée'); route(true); } }, ico('check', true), 'Terminer la leçon'));
  box.append(fin);
  const pv = C.order[idx - 1], nx = C.order[idx + 1];
  box.append(h('div', { class: 'row' }, pv ? h('a', { class: 'btn sec', href: '#l-' + pv }, ico('left', true), 'Précédente') : null, h('span', { class: 'sp' }), nx ? h('a', { class: 'btn sec', href: '#l-' + nx }, 'Suivante', ico('right', true)) : null));
  m.append(box);
}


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
function lessonRow(id) {
  const l = C.lessons[id], st = S.lessons[id];
  if (!l) return h('div', { class: 'lrow' }, h('span', { class: 'mut' }, id + ' : contenu indisponible'));
  const started = st && !st.done && (st.parts || []).length > 0;
  return h('a', { class: 'lrow dm-' + l._domain, href: '#l-' + id }, h('div', { class: 'sp', style: 'min-width:0' }, h('div', { class: 't' }, l.title), h('div', { class: 'small mut' }, l.minutes + ' min · ' + (DOM_SHORT[l._domain] || ''))),
    st && st.quizScore != null && st.done ? h('span', { class: 'small mono' }, Math.round(st.quizScore * 100) + ' %') : null,
    h('span', { class: 'stat' + (st && st.done ? ' done' : '') }, st && st.done ? 'Fait' : started ? 'En cours' : 'À faire'));
}

/* ================= bloc focus ================= */
const BLK = { phase: 'idle', end: 0, total: 0, cycle: 0, intentOpen: false, intent: '', note: '', long: false };
let audioCtx = null;
const soundOn = () => lsGet(LS_SOUND) !== '0';
function unlockAudio() {
  try { if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); } if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) { }
}
function softBeep() {
  if (!audioCtx || !soundOn()) return;
  try {
    [[0, 523], [0.35, 659]].forEach(x => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + x[0];
      o.type = 'sine'; o.frequency.value = x[1]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + 0.75);
    });
  } catch (e) { }
}
const focusMin = () => [15, 20, 25].indexOf(S.focusMin) >= 0 ? S.focusMin : 20;
const blkLeft = () => Math.max(0, Math.round((BLK.end - Date.now()) / 1000));
function blkStart() { const m = focusMin(); BLK.phase = 'focus'; BLK.total = m * 60; BLK.end = Date.now() + m * 60000; BLK.intentOpen = false; focusRender(); }
function blkStop() {
  if (BLK.phase === 'focus') { const m = Math.floor((BLK.total - blkLeft()) / 60); if (m > 0) { addActivity({ min: m }); commit(); } }
  BLK.phase = 'idle'; focusRender();
}
function blkEndFocus() { addActivity({ min: Math.round(BLK.total / 60), blocks: 1 }); commit(); BLK.cycle++; BLK.phase = 'note'; BLK.note = ''; softBeep(); focusRender(); }
function blkToBreak() {
  const long = BLK.cycle >= 3; if (long) BLK.cycle = 0; const m = long ? 15 : 5;
  BLK.phase = 'break'; BLK.long = long; BLK.total = m * 60; BLK.end = Date.now() + m * 60000; focusRender();
}
function blkTick() {
  if (BLK.phase === 'focus' && blkLeft() <= 0) blkEndFocus();
  else if (BLK.phase === 'break' && blkLeft() <= 0) { BLK.phase = 'idle'; softBeep(); toast('Pause terminée. Prêt pour le prochain bloc quand tu veux.'); focusRender(); return; }
  document.querySelectorAll('.blk-t').forEach(e => { e.textContent = fmtDur(blkLeft()); });
}
setInterval(blkTick, 1000);
function blkStartFlow(intent) {
  unlockAudio(); BLK.intent = intent || ''; blkStart();
  const st = nextStep(); if (st) go('#l-' + st.id + '-p' + (st.k + 1));
}
function focusBarBody() {
  const out = [];
  if (BLK.phase === 'focus') out.push(h('b', null, 'Bloc focus'), h('b', { class: 'mono blk-t' }, fmtDur(blkLeft())), BLK.intent ? h('span', { class: 'small mut', style: 'flex:1;min-width:0;overflow-wrap:anywhere' }, BLK.intent) : h('span', { class: 'sp' }), h('button', { class: 'btn sec sm', type: 'button', onclick: blkStop }, 'Arrêter'));
  else if (BLK.phase === 'note') {
    const inp = h('input', { type: 'text', 'aria-label': 'Ce que tu as compris', placeholder: 'En une phrase…', value: BLK.note });
    inp.addEventListener('input', () => { BLK.note = inp.value; });
    out.push(h('b', null, 'Stop. Note en une phrase ce que tu as compris.'), inp, h('button', { class: 'btn sm', type: 'button', onclick: () => {
      const t = BLK.note.trim(); if (t) { const d = today(), prev = S.journal[d]; S.journal[d] = (prev ? prev + '\n' : '') + '[Bloc] ' + t; commit(); }
      blkToBreak();
    } }, 'Enregistrer, puis pause'));
  } else if (BLK.phase === 'break') out.push(h('b', null, BLK.long ? 'Pause longue' : 'Pause'), h('b', { class: 'mono blk-t' }, fmtDur(blkLeft())), h('span', { class: 'small mut', style: 'flex:1;min-width:0' }, 'Lève-toi, bois un verre d’eau, regarde au loin : pas d’écran.'), h('button', { class: 'btn sec sm', type: 'button', onclick: () => { BLK.phase = 'idle'; focusRender(); } }, 'Passer la pause'));
  return out;
}
function focusCardBody() {
  const a = S.activity[today()] || {}, out = [h('h3', { style: 'margin-top:0' }, 'Bloc focus'),
    h('p', { class: 'small mut', style: 'margin-top:0' }, 'Blocs focus : ' + (a.blocks || 0) + ' · ' + (a.min || 0) + ' min')];
  if (BLK.phase === 'idle' && !BLK.intentOpen) {
    const snd = h('input', { type: 'checkbox', checked: soundOn() }); snd.addEventListener('change', () => { lsSet(LS_SOUND, snd.checked ? '1' : '0'); if (snd.checked) unlockAudio(); });
    out.push(h('p', null, focusMin() + ' minutes de travail, puis 5 minutes de pause (15 après 3 blocs). Le bloc ouvre ta prochaine partie.'),
      h('button', { class: 'btn', type: 'button', onclick: () => { BLK.intentOpen = true; focusRender(); } }, ico('play', true), 'Démarrer un bloc focus'),
      h('label', { class: 'chk-inline' }, snd, h('span', null, 'Son doux à la fin du bloc')));
  } else if (BLK.phase === 'idle') {
    const st = nextStep(), inp = h('input', { type: 'text', 'aria-label': 'Pendant ce bloc, je vais', value: st ? 'Partie ' + (st.k + 1) + ' : ' + st.part.title : '' });
    const ph = h('input', { type: 'checkbox' });
    out.push(h('label', { class: 'lbl' }, 'Pendant ce bloc, je vais :'), inp, h('label', { class: 'chk-inline' }, ph, h('span', null, 'Téléphone en mode silencieux / notifications coupées')),
      h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn', type: 'button', onclick: () => blkStartFlow(inp.value.trim()) }, 'C’est parti'), h('button', { class: 'btn sec', type: 'button', onclick: () => { BLK.intentOpen = false; focusRender(); } }, 'Annuler')));
  } else if (BLK.phase === 'focus') out.push(h('div', { class: 'timer blk-t' }, fmtDur(blkLeft())), h('p', { class: 'small mut' }, 'Un seul onglet, téléphone loin. Le temps est affiché aussi en haut de page.'), h('button', { class: 'btn sec', type: 'button', onclick: blkStop }, 'Arrêter le bloc'));
  else if (BLK.phase === 'note') out.push(h('p', null, 'Bloc terminé. Note en une phrase ce que tu as compris (champ en haut de page).'));
  else out.push(h('div', { class: 'timer blk-t' }, fmtDur(blkLeft())), h('p', { class: 'small mut' }, 'Pause : marche, eau, regard au loin. Évite l’écran.'));
  return out;
}
function focusRender() {
  const bar = $('#focusbar');
  if (bar) { bar.replaceChildren(...focusBarBody()); bar.hidden = BLK.phase === 'idle' || !S.onboarded; }
  const card = $('#focus-card'); if (card) card.replaceChildren(...focusCardBody());
}
function focusCard() { const c = h('div', { class: 'card', id: 'focus-card' }); c.append(...focusCardBody()); return c; }


/* ================= focus quiz helper ================= */
let FOCUS = null;
function startFocusQuiz(dom) { FOCUS = dom; go('#quiz'); }

/* ================= today ================= */
let PREFS_FOCUS = null;
function projMessage(p) {
  if (p.status === 'done') return 'Tu as parcouru tout le programme. Il reste à consolider avec les révisions et l’examen blanc.';
  if (p.status === 'none') return 'Pas encore assez de données pour estimer ton rythme. Tu peux le régler dans les préférences.';
  const dt = d => fmtDate(d).replace(/[.]$/, ''), base = 'À ce rythme, tu termines le ' + dt(p.end) + '. Ton examen est le ' + dt(S.examDate) + '.';
  return base + (p.status === 'ahead' ? ' Tu es en avance : continue comme ça.' : p.status === 'ontrack' ? ' Tu es dans les temps.' : '');
}
function projCard(p) {
  const c = h('div', { class: 'card', style: 'margin-bottom:12px' }), tips = h('div', { class: 'callout tip', hidden: true });
  c.append(h('b', null, 'Projection'), h('p', { style: 'margin:6px 0' }, projMessage(p)), h('p', { class: 'small mut', style: 'margin:0 0 8px' }, p.status === 'done' || p.status === 'none' ? '' : (p.source === 'real' ? 'Estimé d’après tes 7 derniers jours.' : 'Estimé d’après ton objectif de ' + S.dailyGoalMin + ' min par jour, ' + S.daysPerWeek + ' jours par semaine.')));
  if (p.status === 'behind') {
    tips.append(h('div', { class: 'ct' }, 'Des pistes'), h('ul', { style: 'margin:0' },
      h('li', null, 'Alléger les révisions du jour pour garder du temps aux nouvelles parties.'),
      h('li', null, 'Reporter l’examen : Microsoft permet de le reprogrammer gratuitement jusqu’à 24 h avant.'),
      h('li', null, 'Ajouter une micro-séance le week-end (un seul bloc focus).')));
    c.append(h('div', { class: 'row' }, h('button', { class: 'btn sec', type: 'button', onclick: () => { PREFS_FOCUS = 'rythme'; go('#prefs'); } }, 'Ajuster mon rythme'),
      h('button', { class: 'btn sec', type: 'button', onclick: () => { tips.hidden = !tips.hidden; } }, 'Voir des pistes')), tips);
  }
  return c;
}
VIEWS.today = function (m) {
  const rem = diffDays(S.examDate, today()), step = nextStep(), due = dueKeys().length, rd = Math.round(readiness() * 100), pr = progressInfo(), act = S.activity[today()] || {};
  m.append(head('Aujourd’hui', 'Une étape à la fois, à ton rythme.'));
  if (C.missing.length || C.sample) m.append(h('div', { class: 'msg' }, C.sample ? 'Contenu d’essai chargé (aucun module réel trouvé).' : 'Modules indisponibles pour l’instant : ' + C.missing.join(', ') + '. Ils apparaîtront dès leur publication.'));
  m.append(h('h2', null, 'Ta prochaine étape'));
  if (step) {
    const l = C.lessons[step.id], np = partsOf(step.id).length, started = ((S.lessons[step.id] || {}).parts || []).length > 0;
    m.append(h('div', { class: 'card dm-' + l._domain, style: 'border-left:4px solid var(--dc);margin-bottom:12px' },
      h('div', { class: 'small mut' }, l._modTitle + ' · ' + (DOM_SHORT[l._domain] || '')), h('h3', { style: 'margin:4px 0' }, l.title),
      h('p', { style: 'margin:0 0 10px' }, 'Partie ' + (step.k + 1) + ' / ' + np + ' · ≈ ' + step.part.minutes + ' min : ' + step.part.title),
      h('a', { class: 'btn', style: 'width:100%;min-height:52px;font-size:1.05rem', href: '#l-' + step.id + '-p' + (step.k + 1) }, started ? 'Reprendre' : 'Commencer (≈ ' + step.part.minutes + ' min)')));
  } else m.append(h('div', { class: 'card', style: 'margin-bottom:12px' }, h('p', { style: 'margin-top:0' }, 'Tu as terminé toutes les leçons. Consolide avec les révisions, le défi du jour et l’examen blanc.'), h('a', { class: 'btn', href: '#exam' }, 'Passer un examen blanc')));
  m.append(h('div', { class: 'kpis', style: 'margin:12px 0' },
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, rem >= 0 ? 'J-' + rem : 'J+' + (-rem)), h('div', { class: 'l' }, 'avant l’examen · ' + fmtDate(S.examDate))),
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, streak()), h('div', { class: 'l' }, 'jours actifs d’affilée')),
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, due), h('div', { class: 'l' }, 'révisions dues')),
    h('div', { class: 'kpi' }, h('div', { class: 'big' }, (act.min || 0) + ' / ' + S.dailyGoalMin), h('div', { class: 'l' }, 'minutes aujourd’hui'))));
  const pp = pr.partsTotal ? Math.round(pr.partsDone / pr.partsTotal * 100) : 0;
  m.append(h('div', { class: 'card', style: 'margin-bottom:12px' }, h('b', null, 'Où tu en es'),
    h('p', { style: 'margin:6px 0' }, pr.lessonsDone + ' / ' + pr.lessonsTotal + ' leçons terminées · ' + pr.partsDone + ' / ' + pr.partsTotal + ' parties terminées'),
    h('div', { class: 'bar', role: 'progressbar', 'aria-label': 'Progression du programme', 'aria-valuenow': pp, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: 'width:' + pp + '%' }))));
  m.append(projCard(projection()), focusCard());
  m.append(h('div', { class: 'card', style: 'margin:12px 0' }, h('div', { class: 'row' }, h('b', null, 'Préparation à l’examen'), h('span', { class: 'sp' }), h('span', { class: 'big', style: 'font-size:1.5rem' }, rd + ' %')),
    h('div', { class: 'bar', style: 'margin-top:8px', role: 'progressbar', 'aria-valuenow': rd, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: 'width:' + rd + '%' })),
    h('p', { class: 'small mut', style: 'margin-bottom:0' }, 'Maîtrise pondérée par le poids de chaque domaine à l’examen × part du programme terminée.')));
  m.append(h('div', { class: 'grid', style: 'margin-top:16px' },
    h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Défi du jour'), h('p', null, '10 questions mélangées, avec feedback immédiat.'), h('a', { class: 'btn', href: '#quiz' }, 'Relever le défi')),
    h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Révisions espacées'), h('p', null, due ? due + ' carte(s) à revoir.' : 'Rien à revoir pour le moment.'), h('a', { class: 'btn' + (due ? '' : ' sec'), href: '#review' }, 'Réviser'))));
  const tip = METHOD[(Math.max(0, diffDays(today(), S.startDate))) % METHOD.length];
  m.append(h('h2', null, 'Conseil de méthode du jour'), h('div', { class: 'callout tip' }, h('div', { class: 'ct' }, tip.t), h('div', null, tip.tip), h('a', { href: '#method', class: 'small' }, 'Toute la méthode')));
  const ta = h('textarea', { 'aria-label': 'Journal', placeholder: 'Une chose qui m’a résisté aujourd’hui…', value: S.journal[today()] || '' });
  ta.addEventListener('change', () => { S.journal[today()] = ta.value; commit(); toast('Journal enregistré'); });
  m.append(h('h2', null, 'Une chose qui m’a résisté aujourd’hui'), ta);
  focusRender();
};

/* ================= plan ================= */
let planSel = 0;
const PLAN_LBL = { done: 'Fait', part: 'En cours', todo: 'À venir' };
VIEWS.plan = function (m) {
  const N = C.plan.days.length, cur = curDay(); if (!planSel) planSel = cur;
  m.append(head('Plan des ' + N + ' jours', 'Le plan avance avec toi : le jour en cours est celui de ta prochaine étape. Touche un jour pour voir ses leçons.'));
  const grid = h('div', { class: 'pgrid' }), det = h('div', { style: 'margin-top:14px' });
  const draw = () => {
    grid.replaceChildren(); det.replaceChildren();
    C.plan.days.forEach(dy => {
      const st = dayStatus(dy.day);
      grid.append(h('button', { type: 'button', class: 'pday ' + (st === 'todo' ? '' : st) + (dy.day === cur ? ' cur' : '') + (dy.day === planSel ? ' sel' : ''), 'aria-label': 'Jour ' + dy.day + ' : ' + dy.theme + ' (' + PLAN_LBL[st] + ')', onclick: () => { planSel = dy.day; draw(); } }, h('b', null, dy.day), h('small', null, dy.theme)));
    });
    const dy = C.plan.days[planSel - 1], st = dayStatus(planSel);
    det.append(h('div', { class: 'row' }, h('h2', { style: 'margin:0' }, 'Jour ' + dy.day), h('span', { class: 'stat ' + (st === 'done' ? 'done' : '') }, PLAN_LBL[st])), h('p', { class: 'mut' }, dy.theme));
    (dy.lessons || []).forEach(id => { if (C.lessons[id]) det.append(lessonRow(id)); else if (!dy.mock) det.append(h('div', { class: 'msg' }, id + ' : contenu pas encore disponible.')); });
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
/* ================= tuteur multi-fournisseurs ================= */
const TUTOR_SYS = 'Tu es un tuteur AZ-104 francophone, concis et exact.';
const TUTOR_PRESETS = [['openai', 'OpenAI', 'https://api.openai.com/v1'], ['gemini', 'Google Gemini', 'https://generativelanguage.googleapis.com/v1beta/openai'], ['mistral', 'Mistral', 'https://api.mistral.ai/v1'],
  ['openrouter', 'OpenRouter', 'https://openrouter.ai/api/v1'], ['groq', 'Groq', 'https://api.groq.com/openai/v1'], ['deepseek', 'DeepSeek', 'https://api.deepseek.com/v1'], ['custom', 'Personnalisé (URL libre)', '']];
const CORS_MSG = 'Ce fournisseur refuse peut-être les appels directs depuis un navigateur. Essaie OpenRouter ou Google Gemini.';
function tutorCfg() {
  let c = null; try { c = JSON.parse(lsGet(LS_TUTOR) || 'null'); } catch (e) { }
  if (!c || !c.provider) {
    c = { provider: 'anthropic', base: '', model: lsGet(LS_MODEL) || 'claude-haiku-5-5' };
    const old = lsGet(LS_API); if (old && !lsGet(LS_KEY_PREFIX + 'anthropic')) { lsSet(LS_KEY_PREFIX + 'anthropic', old); lsSet(LS_TUTOR, JSON.stringify(c)); }
  }
  return c;
}
const tutorKey = p => lsGet(LS_KEY_PREFIX + p) || '';
function tutorBase(c) { const p = TUTOR_PRESETS.find(x => x[0] === c.provider); return String((p && p[2]) || c.base || '').trim().replace(/\/+$/, ''); }
function providerName(c) { if (c.provider === 'anthropic') return 'Anthropic'; const p = TUTOR_PRESETS.find(x => x[0] === c.provider); return p ? p[1].replace(' (URL libre)', '') : c.provider; }
function tutorReady() {
  const c = tutorCfg(); if (c.provider === 'anthropic') return !!tutorKey('anthropic');
  return !!c.model && !!tutorBase(c) && (!!tutorKey(c.provider) || c.provider === 'custom');
}
function tutorErrMsg(e) { if (e && e.name === 'TypeError') return CORS_MSG; return (e && e.message) || 'erreur'; }
async function httpFail(r) { let t = ''; try { const j = await r.json(); t = (j.error && (j.error.message || j.error)) || j.message || ''; } catch (e) { } const x = new Error('API ' + r.status + (t ? ' : ' + (typeof t === 'string' ? t : JSON.stringify(t)) : '')); x.http = r.status; return x; }
function parseSSE(buf) {
  const out = { text: '', rest: '', done: false }, lines = String(buf).split('\n'); out.rest = lines.pop();
  lines.forEach(raw => {
    const line = raw.trim(); if (line.indexOf('data:') !== 0) return; const d = line.slice(5).trim();
    if (d === '[DONE]') { out.done = true; return; }
    try { const j = JSON.parse(d), c = j.choices && j.choices[0], t = c && c.delta && c.delta.content; if (t) out.text += t; } catch (e) { }
  });
  return out;
}
async function anthropicStream(prompt, onText, signal, cfg) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal: signal,
    headers: { 'x-api-key': tutorKey('anthropic'), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'content-type': 'application/json' },
    body: JSON.stringify({ model: cfg.model || 'claude-haiku-5-5', max_tokens: 1024, stream: true, system: TUTOR_SYS, messages: [{ role: 'user', content: prompt }] })
  });
  if (!r.ok) throw await httpFail(r);
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', txt = '';
  for (;;) {
    const x = await rd.read(); if (x.done) break; buf += dec.decode(x.value, { stream: true }); let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line.indexOf('data:') !== 0) continue;
      try { const ev = JSON.parse(line.slice(5)); if (ev.type === 'content_block_delta' && ev.delta && ev.delta.text) { txt += ev.delta.text; onText({ text: txt }); } } catch (e) { }
    }
  }
  return txt;
}
function openaiHeaders(c) {
  const hd = { 'content-type': 'application/json' }, k = tutorKey(c.provider); if (k) hd.Authorization = 'Bearer ' + k;
  if (c.provider === 'openrouter') { hd['HTTP-Referer'] = location.origin; hd['X-Title'] = 'AZ-104 Coach'; }
  return hd;
}
// Limite de longueur : OpenAI (modèles récents) exige max_completion_tokens, la plupart des autres max_tokens.
// On commence par le paramètre attendu du fournisseur et on bascule sur l'autre si l'API le refuse (erreur 400).
const tokParam = { v: {} };
function tokKeyFor(cfg) { return tokParam.v[cfg.provider + '|' + cfg.model] || (cfg.provider === 'openai' ? 'max_completion_tokens' : 'max_tokens'); }
function isTokParamErr(e) { return e && e.http === 400 && /max_(completion_)?tokens/.test(e.message || ''); }
async function oaFetch(url, hd, signal, cfg, mk) {
  let r = await fetch(url, { method: 'POST', signal: signal, headers: hd, body: mk(tokKeyFor(cfg)) });
  if (r.ok) return r;
  const e = await httpFail(r);
  if (!isTokParamErr(e)) throw e;
  const other = tokKeyFor(cfg) === 'max_tokens' ? 'max_completion_tokens' : 'max_tokens';
  r = await fetch(url, { method: 'POST', signal: signal, headers: hd, body: mk(other) });
  if (!r.ok) throw await httpFail(r);
  tokParam.v[cfg.provider + '|' + cfg.model] = other; return r;
}
async function openaiChat(prompt, onText, signal, cfg) {
  const url = tutorBase(cfg) + '/chat/completions', hd = openaiHeaders(cfg);
  // 4096 : les modèles « qui réfléchissent » consomment une partie du budget avant de répondre.
  const body = stream => tk => { const o = { model: cfg.model, stream: stream, messages: [{ role: 'system', content: TUTOR_SYS }, { role: 'user', content: prompt }] }; o[tk] = 4096; return JSON.stringify(o); };
  try {
    const r = await oaFetch(url, hd, signal, cfg, body(true));
    if (!r.body || !r.body.getReader) throw new Error('pas de flux');
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', txt = '';
    for (;;) {
      const x = await rd.read(); if (x.done) break; buf += dec.decode(x.value, { stream: true });
      const p = parseSSE(buf); buf = p.rest; if (p.text) { txt += p.text; onText({ text: txt }); } if (p.done) break;
    }
    if (!txt) throw new Error('flux vide');
    return txt;
  } catch (e) {
    if (e && e.name === 'AbortError') throw e;
    if (e && (e.http === 401 || e.http === 403 || e.http === 429)) throw e;
    const r = await oaFetch(url, hd, signal, cfg, body(false));
    const j = await r.json(), t = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    onText({ text: t }); return t;
  }
}
function tutorAsk(prompt, onText, signal) { const c = tutorCfg(); return c.provider === 'anthropic' ? anthropicStream(prompt, onText, signal, c) : openaiChat(prompt, onText, signal, c); }
async function tutorModels(c) {
  const r = await fetch(tutorBase(c) + '/models', { headers: openaiHeaders(c) });
  if (!r.ok) throw await httpFail(r);
  const j = await r.json(); return (j.data || j.models || []).map(x => x.id || x.name).filter(Boolean);
}
function tutorBlock(l) {
  const wrap = h('div', { class: 'card', hidden: true }); let ctl = null;
  samplePromise.then(smp => {
    if (!smp && !tutorReady()) { wrap.hidden = false; wrap.append(h('p', { class: 'small mut', style: 'margin:0' }, 'Tuteur IA désactivé. ', h('a', { href: '#prefs' }, 'Activer le tuteur'))); return; }
    wrap.hidden = false;
    const out = h('div', { class: 'tut-out', 'aria-live': 'polite' }), ta = h('textarea', { 'aria-label': 'Ta saisie pour le tuteur', placeholder: 'Écris ici ton explication ou ta question…' });
    const ask = async prompt => {
      if (ctl) ctl.abort(); const mine = ctl = new AbortController(); out.textContent = '…';
      try { if (smp) { const r = await smp(prompt, { onText: u => { out.textContent = u.text; }, signal: mine.signal }); if (r && r.text) out.textContent = r.text; } else { const t = await tutorAsk(prompt, u => { out.textContent = u.text; }, mine.signal); if (t) out.textContent = t; } }
      catch (e) { if (e && (e.code === 'cancelled' || e.name === 'AbortError')) return; out.textContent = ((e && e.text) ? e.text + '\n\n' : '') + 'Tuteur indisponible : ' + tutorErrMsg(e); }
    };
    const base = 'Tu es un tuteur AZ-104 francophone. L’apprenant connaît AWS mais pas Microsoft. Réponds en français, de façon concise (max 12 lignes), sans mise en forme lourde.\n\nContexte de la leçon :\n' + lessonText(l) + '\n\n';
    const btn = (t, fn) => h('button', { class: 'btn sec sm', type: 'button', onclick: fn }, t);
    const tc = tutorCfg();
    wrap.append(h('h3', { style: 'margin-top:0' }, 'Tuteur · ' + (smp ? 'Claude (ton quota)' : providerName(tc) + ' · ' + (tc.model || '?'))), h('p', { class: 'small mut' }, (smp ? 'Utilise ton quota Claude. ' : 'Utilise ta clé ' + providerName(tc) + '. ') + 'Les réponses ne sont pas garanties exactes : vérifie sur Microsoft Learn.'),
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

/* ================= leçon (en parties) ================= */
function parseLessonHash(s) {
  if (C.lessons[s]) return { id: s, k: null };
  const mt = String(s).match(/^(.*)-p(\d+)$/); if (mt && C.lessons[mt[1]]) return { id: mt[1], k: +mt[2] - 1 };
  return { id: s, k: null };
}
function pauseScreen(id, k, onGo) {
  const l = C.lessons[id], fc = l.flashcards || [], box = h('div', { class: 'pause' });
  box.append(h('h2', { style: 'margin-top:0' }, 'Bien joué. Pause de 5 min ?'), h('p', null, 'Lève-toi, bois un verre d’eau, regarde au loin. Avant, une question pour ancrer ce que tu viens de lire :'));
  if (fc.length) {
    const f = fc[rnd(0, fc.length - 1)], ans = h('div', { class: 'prose', hidden: true, html: f.a });
    const see = h('button', { class: 'btn sec', type: 'button', onclick: () => { ans.hidden = false; see.hidden = true; } }, 'Voir');
    box.append(h('div', { class: 'card' }, h('div', { class: 'prose', html: f.q }), h('div', { style: 'margin-top:8px' }, see), ans));
  }
  box.append(h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn', type: 'button', onclick: onGo }, 'Continuer'), h('button', { class: 'btn sec', type: 'button', onclick: () => go('#today') }, 'Je m’arrête là')));
  return box;
}
function lessonView(m, sid, kk) {
  const pr = parseLessonHash(sid), id = pr.id, l = C.lessons[id];
  if (!l) { m.append(head('Leçon introuvable'), h('p', { class: 'mut' }, 'La leçon « ' + id + ' » n’est pas disponible.'), h('a', { class: 'btn', href: '#library' }, 'Bibliothèque')); return; }
  const ps = partsOf(id), n = ps.length, st = S.lessons[id] || (S.lessons[id] = {});
  let k = kk != null ? kk : pr.k; if (k == null) { const nx = nextPartIdx(id); k = nx >= 0 ? nx : 0; }
  k = clamp(k, 0, n - 1); const part = ps[k], final = part.kind === 'final';
  st.visits = (st.visits || 0) + 1; st.lastPart = k; commit();
  const idx = C.order.indexOf(id), box = h('article', { class: 'dm-' + l._domain }), partHref = j => '#l-' + id + '-p' + (j + 1);
  box.append(h('div', { class: 'row small' }, h('span', { class: 'mut' }, l._modTitle), domBadge(l._domain), h('span', { class: 'mut' }, l.minutes + ' min'), st.done ? h('span', { class: 'stat done' }, 'Terminée') : null),
    h('h1', { style: 'margin-top:6px' }, l.title),
    h('p', { style: 'margin:0 0 6px' }, h('b', null, 'Partie ' + (k + 1) + ' / ' + n + ' · ≈ ' + part.minutes + ' min'), k > 0 ? ' : ' + part.title : ''));
  box.append(h('details', null, h('summary', null, 'Sommaire des parties (' + n + ')'), h('div', { class: 'ptoc' }, ps.map((p, j) => h('a', { href: partHref(j), class: (j === k ? 'cur ' : '') + (partDone(id, j) ? 'ok' : ''), 'aria-current': j === k ? 'page' : null },
    h('span', { class: 'mono' }, (j + 1) + '.'), h('span', null, p.title), partDone(id, j) ? ico('check', true) : null, h('span', { class: 'small mut' }, '≈ ' + p.minutes + ' min'))))));
  const navRow = () => {
    const prev = k > 0 ? h('a', { class: 'btn sec', href: partHref(k - 1) }, ico('left', true), 'Partie précédente') : null;
    const nxt = !final ? h('button', { class: 'btn', type: 'button', onclick: () => {
      completePart(id, k);
      box.replaceChildren(pauseScreen(id, k, () => go(partHref(k + 1))));
      window.scrollTo(0, 0);
    } }, ico('check', true), 'J’ai fini cette partie → suivante') : null;
    return h('div', { class: 'row', style: 'margin:16px 0' }, prev, h('span', { class: 'sp' }), nxt);
  };
  if (k === 0) {
    if ((l.objectives || []).length) box.append(h('div', { class: 'card' }, h('b', null, 'Objectifs'), h('ul', null, l.objectives.map(o => h('li', null, o)))));
    if (l.hook) box.append(h('div', { class: 'hook prose', html: l.hook }));
  }
  part.sections.forEach(s => renderSection(s, box));
  if (!final) {
    if (k === n - 2 && l.awsBridge) box.append(h('div', { class: 'callout aws' }, h('div', { class: 'ct' }, 'Pont AWS → Azure'), h('div', { class: 'prose', html: l.awsBridge })));
    box.append(navRow());
  } else {
    // rappel actif
    if ((l.keyPoints || []).length) {
      const rc = h('div', { class: 'card', style: 'margin:16px 0' }), kp = h('div', { hidden: true });
      const ta = h('textarea', { 'aria-label': 'Rappel actif', placeholder: 'Sans regarder la leçon, écris les idées clés…' });
      const cmp = h('button', { class: 'btn', type: 'button', onclick: () => { kp.hidden = false; cmp.hidden = true; } }, 'Comparer');
      kp.append(h('h4', null, 'Les points clés'), h('ul', { class: 'prose' }, l.keyPoints.map(x => h('li', { html: x }))), h('p', { class: 'lbl' }, 'Auto-évaluation : qu’as-tu retrouvé ?'),
        h('div', { class: 'row' }, [['Presque tout', 2], ['En partie', 1], ['Peu', 0]].map(x => h('button', { class: 'btn sec', type: 'button', onclick: e => { st.recallDone = true; st.recall = x[1]; commit(); e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.style.opacity = .5); e.currentTarget.style.opacity = 1; toast(x[1] === 0 ? 'Relis la leçon, puis réessaie demain.' : 'Noté.'); } }, x[0]))));
      rc.append(h('h2', { style: 'margin-top:0' }, 'Rappel actif'), h('p', null, 'Écris ce que tu retiens avant de regarder. L’effort de récupération est ce qui crée la mémoire.'), ta, h('div', { class: 'row', style: 'margin-top:8px' }, cmp), kp);
      box.append(rc);
    }
    if ((l.quiz || []).length) {
      const qb = h('div', { class: 'card', style: 'margin:16px 0' }), run = h('div');
      const start = () => quizSession(run, shuffle(l.quiz), { mode: 'lesson', title: l.title, again: start, onDone: r => { const s2 = S.lessons[id]; s2.quizScore = Math.max(s2.quizScore || 0, r.good / r.n); commit(); completePart(id, n - 1); refreshFin(); } });
      qb.append(h('h2', { style: 'margin-top:0' }, 'Quiz de la leçon'), h('p', { class: 'mut' }, l.quiz.length + ' questions style examen' + (st.quizScore != null ? ' · meilleur score : ' + Math.round(st.quizScore * 100) + ' %' : '') + '.'), run);
      const sb = h('button', { class: 'btn', type: 'button', onclick: () => { sb.remove(); start(); } }, 'Commencer le quiz'); run.append(sb);
      box.append(qb);
    }
    if (l.lab) {
      const lb = l.lab, c = h('div', { class: 'card', style: 'margin:16px 0' });
      c.append(h('h2', { style: 'margin-top:0' }, 'Lab : ' + lb.title), h('p', { class: 'small mut' }, 'Optionnel, à faire quand tu as 30 min.'), h('p', null, h('strong', null, 'Objectif : '), lb.goal), h('p', { class: 'small mut' }, 'Coût : ' + (lb.cost || 'n/a')));
      (lb.steps || []).forEach(s => c.append(h('label', { class: 'chk' }, h('input', { type: 'checkbox' }), h('span', { class: 'prose', html: s }))));
      if (lb.cli) c.append(h('div', { class: 'row', style: 'margin-top:8px' }, h('b', null, 'Commandes'), h('span', { class: 'sp' }), copyBtn(lb.cli)), h('pre', null, h('code', null, lb.cli)));
      if (lb.cleanup) c.append(h('div', { class: 'row' }, h('b', null, 'Nettoyage'), h('span', { class: 'sp' }), copyBtn(lb.cleanup)), h('pre', null, h('code', null, lb.cleanup)));
      if (lb.ref) c.append(h('a', { href: lb.ref, target: '_blank', rel: 'noopener' }, 'Lab officiel Microsoft'));
      box.append(c);
    }
    if ((l.glossary || []).length) box.append(h('details', null, h('summary', null, 'Glossaire de la leçon (' + l.glossary.length + ')'), h('dl', null, l.glossary.map(g => [h('dt', null, h('b', null, g.term)), h('dd', { class: 'prose', html: g.def })]))));
    if ((l.links || []).length) box.append(h('h3', null, 'Pour aller plus loin'), h('ul', null, l.links.map(x => h('li', null, h('a', { href: x.u, target: '_blank', rel: 'noopener' }, x.t)))));
    if ((l.flashcards || []).length) box.append(h('details', null, h('summary', null, 'Flashcards de la leçon (' + l.flashcards.length + ')'), l.flashcards.map(f => h('div', { class: 'card', style: 'margin-bottom:6px' }, h('b', { class: 'prose', html: f.q }), h('div', { class: 'prose mut', html: f.a })))));
    box.append(tutorBlock(l));
    const fin = h('div', { class: 'card', style: 'margin:16px 0' });
    function refreshFin() {
      const cur = S.lessons[id] || {}; fin.replaceChildren();
      if (cur.done) fin.append(h('p', { style: 'margin:0 0 8px' }, h('b', { class: 'ok' }, 'Leçon terminée.'), ' Les flashcards sont dans ton paquet de révision.'), h('a', { class: 'btn', href: '#today' }, 'Voir ma prochaine étape'));
      else fin.append(h('p', { style: 'margin-top:0' }, 'Quand tu as fait le rappel actif et le quiz, termine la leçon : ses flashcards rejoignent ton paquet (première révision demain).'),
        h('button', { class: 'btn', type: 'button', onclick: () => { const d = completePart(id, n - 1); toast(d ? 'Leçon terminée' : 'Il reste des parties de lecture à terminer'); route(true); } }, ico('check', true), 'Terminer la leçon'));
    }
    refreshFin(); box.append(fin);
    if (k > 0) box.append(navRow());
  }
  const pv = C.order[idx - 1], nx = C.order[idx + 1];
  if (final || k === 0) box.append(h('div', { class: 'row' }, pv ? h('a', { class: 'btn sec', href: '#l-' + pv }, ico('left', true), 'Leçon précédente') : null, h('span', { class: 'sp' }), nx ? h('a', { class: 'btn sec', href: '#l-' + nx }, 'Leçon suivante', ico('right', true)) : null));
  m.append(box);
}

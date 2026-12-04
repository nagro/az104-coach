
/* ================= review (SRS view) ================= */
VIEWS.review = function (m) {
  const keys = interleave(dueKeys()), total = Math.min(40, keys.length), queue = keys.slice(0, 40);
  m.append(head('Révisions espacées', 'Boîtes de Leitner : plus tu réussis, plus l’intervalle s’allonge (1, 2, 4, 7, 12, 20 jours).'));
  const box = h('div'); m.append(box);
  if (!total) {
    const nxt = Object.keys(S.cards).filter(k => cardInfo(k)).map(k => S.cards[k].due).sort()[0];
    box.append(h('div', { class: 'card' }, h('p', { style: 'margin-top:0' }, Object.keys(S.cards).length ? 'Rien à revoir maintenant. Prochaine carte : ' + (nxt ? fmtDate(nxt) : 'bientôt') + '.' : 'Ton paquet est vide. Termine une leçon : ses flashcards seront ajoutées automatiquement.'), h('a', { class: 'btn', href: '#today' }, 'Retour à Aujourd’hui')));
    return;
  }
  let i = 0; const stats = [0, 0, 0, 0];
  const show = () => {
    box.replaceChildren();
    if (i >= total) {
      commit();
      box.append(h('div', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Session terminée'), h('p', null, total + ' cartes revues : ' + stats[0] + ' ratée(s), ' + stats[1] + ' difficile(s), ' + stats[2] + ' bien, ' + stats[3] + ' facile(s).'),
        keys.length > total ? h('p', { class: 'mut' }, (keys.length - total) + ' carte(s) restent dues. Refais une session quand tu veux.') : null, h('div', { class: 'row' }, keys.length > total ? h('button', { class: 'btn', type: 'button', onclick: () => route() }, 'Nouvelle session') : null, h('a', { class: 'btn sec', href: '#today' }, 'Aujourd’hui'))));
      return;
    }
    const key = queue[i], info = cardInfo(key), dom = info.dom;
    const card = h('div', { class: 'card flip dm-' + dom, style: 'border-left:4px solid var(--dc)' });
    const front = info.kind === 'f' ? h('div', { class: 'prose', html: info.q }) : h('div', { class: 'prose', html: stmtListHtml(info.q) });
    const back = h('div', { hidden: true });
    if (info.kind === 'f') back.append(h('hr'), h('div', { class: 'prose', html: info.a }));
    else back.append(h('hr'), h('b', null, 'Bonne réponse'), h('div', { class: 'prose', html: answerHtml(info.q) }), info.q.explain ? h('div', { class: 'explain prose', html: info.q.explain }) : null);
    card.append(h('div', { class: 'small mut' }, (info.kind === 'f' ? 'Flashcard' : 'Question ratée') + ' · ' + (DOM_SHORT[dom] || '') + ' · boîte ' + S.cards[key].box), front, back);
    const rate = h('div', { class: 'rate', hidden: true }, [['Raté', 0], ['Difficile', 1], ['Bien', 2], ['Facile', 3]].map(x => h('button', { type: 'button', class: 'r' + x[1], onclick: () => { rateCard(key, x[1]); stats[x[1]]++; i++; commit(); show(); } }, x[0])));
    const flip = h('button', { class: 'btn', type: 'button', style: 'width:100%;margin-top:12px', onclick: () => { back.hidden = false; rate.hidden = false; flip.hidden = true; rate.querySelector('button.r2').focus(); } }, 'Retourner');
    box.append(h('div', { class: 'row', style: 'margin-bottom:8px' }, h('b', null, (i + 1) + ' / ' + total), h('span', { class: 'sp' }), h('span', { class: 'mut small' }, (total - i) + ' restante(s)')), h('div', { class: 'bar', style: 'margin-bottom:12px' }, h('i', { style: 'width:' + (i / total * 100) + '%' })), card, flip, rate);
  };
  show();
};

/* ================= daily quiz ================= */
function allQuestionsOf(ids) { const o = []; ids.forEach(id => ((C.lessons[id] || {}).quiz || []).forEach(q => o.push(q))); return o; }
function qWeight(mast) {
  return q => { const mm = mast[q._domain], base = mm && mm.total ? 1 + (1 - mm.mastery) * 2 : 1.5; const c = S.cards[q.id]; return base + (c ? (c.box < 3 ? 3 : 1) : 0); };
}
function pickFocus(dom, n) {
  const mast = masteryByDomain(), wf = qWeight(mast); let ids = C.order.filter(lessonDone), note = '';
  if (dom === 'weak') {
    ids = ids.slice().sort((a, b) => lessonMastery(a) - lessonMastery(b)).slice(0, Math.max(5, Math.ceil(ids.length / 2)));
    const missed = Object.keys(S.cards).map(k => C.qmap[k]).filter(Boolean);
    const pool = allQuestionsOf(ids).concat(missed.filter(q => ids.indexOf(q._lid) < 0));
    return { qs: wsample(pool, wf, n), note: 'Questions ciblées sur tes leçons les plus faibles et tes erreurs.' };
  }
  if (dom !== 'mixed') {
    let l2 = ids.filter(id => lessonDomain(id) === dom);
    if (!l2.length) { l2 = C.order.filter(id => lessonDomain(id) === dom); note = 'Aucune leçon terminée dans ce domaine : questions tirées de tout le domaine.'; }
    ids = l2;
  } else if (!ids.length) { ids = C.order; note = 'Aucune leçon terminée : questions tirées de tout le contenu.'; }
  return { qs: wsample(allQuestionsOf(ids), wf, n), note: note };
}
function pickDaily(n) {
  const d = curDay(), mast = masteryByDomain(), wf = qWeight(mast), todays = dayLessons(d), doneIds = C.order.filter(lessonDone);
  const picked = shuffle(allQuestionsOf(todays)).slice(0, doneIds.length ? 4 : n);
  const got = new Set(picked.map(q => q.id));
  if (picked.length < n) {
    let pool = allQuestionsOf(doneIds).filter(q => !got.has(q.id));
    if (!pool.length) pool = allQuestionsOf(todays).filter(q => !got.has(q.id));
    if (!pool.length && !picked.length) pool = allQuestionsOf(C.order);
    wsample(pool, wf, n - picked.length).forEach(q => picked.push(q));
  }
  return shuffle(picked);
}
VIEWS.quiz = function (m) {
  const focus = FOCUS; FOCUS = null;
  m.append(head(focus ? 'Révision interleavée' : 'Défi du jour', focus ? 'Questions mélangées entre leçons pour forcer ton cerveau à choisir la bonne stratégie.' : '10 questions : celles du jour, plus un mélange des leçons déjà vues, orienté vers tes points faibles.'));
  const run = h('div'); m.append(run);
  const start = () => {
    let qs, note = '';
    if (focus) { const r = pickFocus(focus, 15); qs = r.qs; note = r.note; } else qs = pickDaily(10);
    run.replaceChildren();
    if (!qs.length) { run.append(h('div', { class: 'msg' }, 'Aucune question disponible pour l’instant (contenu en cours de publication).')); return; }
    if (note) run.append(h('div', { class: 'msg' }, note));
    const holder = h('div'); run.append(holder);
    quizSession(holder, qs, { mode: 'daily', title: focus ? 'Révision' : 'Défi du jour', again: start });
  };
  const b = h('button', { class: 'btn', type: 'button', onclick: start }, 'Commencer');
  run.append(h('div', { class: 'card' }, h('p', { style: 'margin-top:0' }, 'Avant chaque validation, indique ta confiance : c’est ce qui révèle les illusions de compétence.'), b));
  if (focus) start();
};

/* ================= mock exam ================= */
let EXAM = null, EXAM_RES = null, examTimer = null;
function buildExam(n, rng) {
  rng = rng || Math.random;
  const w = domWeights(), tw = EXAM_DOMS.reduce((a, d) => a + w[d], 0), pools = {};
  EXAM_DOMS.forEach(d => pools[d] = shuffle(allQuestionsOf(C.order.filter(id => lessonDomain(id) === d)), rng));
  const out = [], cnt = {};
  EXAM_DOMS.forEach(d => cnt[d] = Math.min(pools[d].length, Math.round(n * w[d] / tw)));
  EXAM_DOMS.forEach(d => out.push(...pools[d].slice(0, cnt[d])));
  if (out.length < n) {
    const have = new Set(out.map(q => q.id)), rest = shuffle(EXAM_DOMS.flatMap(d => pools[d]).filter(q => !have.has(q.id)), rng);
    out.push(...rest.slice(0, n - out.length));
  }
  return shuffle(out, rng).slice(0, n);
}
/* tirage complet (questions + ordre des choix), déterministe si un code de série est fourni */
function makeExam(n, code) {
  const rng = rngFor(code), qs = buildExam(n, rng);
  return { qs: qs, pqs: qs.map(q => prepQ(q, rng)), code: normCode(code) };
}
const letter = i => String.fromCharCode(65 + i), CONF_LBL = { sure: 'sûr', unsure: 'hésitant', guess: 'hasard' };
function answerCompact(pq, a) {
  if (a == null) return '-';
  const t = pq.q.type;
  if (t === 'single') return letter(pq.perm.indexOf(a));
  if (t === 'multi') return a.map(oi => pq.perm.indexOf(oi)).sort((x, y) => x - y).map(letter).join(',');
  if (t === 'yesno') return a.map(v => v === true ? 'O' : v === false ? 'N' : '-').join(',');
  return a.map(oi => oi + 1).join('>');
}
function compactText(code, rows) { return (code || 'sans code') + ' · ' + rows.map((r, i) => 'Q' + (i + 1) + ':' + answerCompact(r.pq, r.a) + (r.conf ? '(' + CONF_LBL[r.conf] + ')' : '')).join(' '); }
function finishExam() {
  const ex = EXAM; if (!ex) return; clearInterval(examTimer); EXAM = null;
  const dur = Math.round((Date.now() - ex.start) / 1000), by = {}, cnt = {}; let sum = 0;
  const rows = ex.qs.map((pq, i) => {
    const a = ex.ans[i], g = gradeQ(pq.q, a); sum += g.score; const d = pq.q._domain;
    by[d] = (by[d] || 0) + g.score; cnt[d] = (cnt[d] || 0) + 1;
    recordAnswer(pq.q, g.ok, ex.conf[i] || null, 'exam'); return { pq: pq, a: a, g: g, conf: ex.conf[i] || null };
  });
  Object.keys(by).forEach(d => by[d] = +(by[d] / cnt[d]).toFixed(3));
  const n = ex.qs.length, score = n ? Math.round(sum / n * 1000) : 0;
  S.exams.push({ at: Date.now(), n: n, score1000: score, byDomain: by, durationS: dur }); addActivity({ min: Math.round(dur / 60) });
  commit(); EXAM_RES = { score: score, by: by, dur: dur, rows: rows, n: n, code: ex.code || '' };
}
VIEWS.exam = function (m) {
  m.append(head('Examen blanc'));
  const root = h('div'); m.append(root);
  if (EXAM && Date.now() >= EXAM.end) finishExam();
  if (EXAM) return examRun(root);
  if (EXAM_RES) return examResult(root);
  examHome(root);
};
function examHome(root) {
  const total = allQuestionsOf(C.order).length;
  root.append(h('p', { class: 'mut' }, 'Conditions réelles : pas de correction avant la fin, navigation libre, marquage pour revue. Seuil de réussite : 700 / 1000. Questions tirées selon le poids des domaines (' + total + ' disponibles).'));
  const codeInp = h('input', { type: 'text', 'aria-label': 'Code de série', placeholder: 'ex. SAM05', maxlength: 24, autocapitalize: 'characters', autocomplete: 'off' });
  root.append(h('div', { class: 'card', style: 'margin-bottom:12px' }, h('label', { class: 'lbl', style: 'margin-top:0' }, 'Code de série (pour passer le même examen qu’un partenaire)'), codeInp, h('p', { class: 'small mut', style: 'margin:6px 0 0' }, 'Facultatif. Deux personnes avec le même code et le même format (50 ou 20 questions) obtiennent les mêmes questions dans le même ordre. Laisse vide pour un tirage au hasard.')));
  const mk = (t, n, min) => h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, t), h('p', null, n + ' questions · ' + min + ' minutes'), h('button', { class: 'btn', type: 'button', disabled: !total, onclick: () => {
    const ex0 = makeExam(n, codeInp.value), qs = ex0.qs; if (!qs.length) return;
    EXAM = { qs: ex0.pqs, code: ex0.code, conf: [], ans: qs.map(() => null), marks: new Set(), idx: 0, start: Date.now(), end: Date.now() + min * 60000, ctl: null }; EXAM_RES = null; route();
  } }, 'Démarrer'));
  root.append(h('div', { class: 'grid' }, mk('Examen complet', 50, 100), mk('Examen court', 20, 40)));
  if (S.exams.length) {
    root.append(h('h2', null, 'Historique'));
    root.append(h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, ['Date', 'Questions', 'Score', 'Durée'].map(x => h('th', null, x)))), h('tbody', null, S.exams.slice().reverse().map(e => h('tr', null, h('td', null, new Date(e.at).toLocaleDateString('fr-FR')), h('td', null, e.n), h('td', { class: e.score1000 >= 700 ? 'ok' : 'ko' }, e.score1000 + ' / 1000'), h('td', null, fmtDur(e.durationS))))))));
  }
}
function examRun(root) {
  const ex = EXAM, n = ex.qs.length, tm = h('b', { class: 'mono', role: 'timer' });
  const tick = () => { const left = Math.round((ex.end - Date.now()) / 1000); tm.textContent = fmtDur(left); if (left <= 0) { finishExam(); route(); } };
  clearInterval(examTimer); examTimer = setInterval(tick, 1000); onLeave(() => clearInterval(examTimer)); tick();
  const area = h('div'), pal = h('div', { class: 'pal', role: 'group', 'aria-label': 'Navigation entre les questions' });
  const save = () => { if (ex.ctl) ex.ans[ex.idx] = ex.ctl.get(); };
  const draw = () => {
    area.replaceChildren(); pal.replaceChildren();
    for (let i = 0; i < n; i++) pal.append(h('button', { type: 'button', class: (ex.ans[i] != null ? 'a ' : '') + (ex.marks.has(i) ? 'm ' : '') + (i === ex.idx ? 'c' : ''), 'aria-label': 'Question ' + (i + 1), onclick: () => { save(); ex.idx = i; draw(); } }, i + 1));
    const pq = ex.qs[ex.idx]; ex.ctl = renderQ(pq, ex.ans[ex.idx]);
    ex.ctl.el.addEventListener('change', () => { ex.ans[ex.idx] = ex.ctl.get(); const b = pal.children[ex.idx]; if (b) b.classList.toggle('a', ex.ans[ex.idx] != null); });
    const mk = ex.marks.has(ex.idx);
    const cr = h('div', { class: 'conf', role: 'group', 'aria-label': 'Niveau de confiance (facultatif)' }, CONFS.map(c => h('button', { type: 'button', class: ex.conf[ex.idx] === c[0] ? 'on' : '', onclick: e => { ex.conf[ex.idx] = ex.conf[ex.idx] === c[0] ? null : c[0]; cr.querySelectorAll('button').forEach(b => b.classList.remove('on')); if (ex.conf[ex.idx]) e.currentTarget.classList.add('on'); } }, c[1])));
    area.append(h('div', { class: 'row' }, h('b', null, 'Question ' + (ex.idx + 1) + ' / ' + n), h('span', { class: 'sp' }), h('button', { class: 'btn sec sm', type: 'button', onclick: () => { if (mk) ex.marks.delete(ex.idx); else ex.marks.add(ex.idx); save(); draw(); } }, ico('flag', true), mk ? 'Marquée' : 'Marquer')), ex.ctl.el, cr,
      h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn sec', type: 'button', disabled: ex.idx === 0, onclick: () => { save(); ex.idx--; draw(); } }, 'Précédente'), h('span', { class: 'sp' }), h('button', { class: 'btn sec', type: 'button', disabled: ex.idx === n - 1, onclick: () => { save(); ex.idx++; draw(); } }, 'Suivante')));
  };
  const fin = h('div', { class: 'card', style: 'margin-top:14px' });
  const showFin = () => {
    save(); const un = ex.ans.filter(a => a == null).length;
    fin.replaceChildren(h('p', { style: 'margin-top:0' }, un ? un + ' question(s) sans réponse. Terminer quand même ?' : 'Toutes les questions ont une réponse. Terminer l’examen ?'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { save(); finishExam(); route(); } }, 'Oui, terminer'), h('button', { class: 'btn sec', type: 'button', onclick: () => fin.replaceChildren(finBtn) }, 'Continuer')));
  };
  const finBtn = h('button', { class: 'btn bad', type: 'button', onclick: showFin }, 'Terminer l’examen'); fin.append(finBtn);
  root.append(h('div', { class: 'row card', style: 'margin-bottom:12px' }, h('span', null, 'Temps restant'), tm, h('span', { class: 'sp' }), h('span', { class: 'small mut' }, 'Marquées : ' + ex.marks.size)), pal, h('div', { style: 'height:12px' }), area, fin);
  draw();
}
function examResult(root) {
  const r = EXAM_RES, pass = r.score >= 700;
  root.append(h('div', { class: 'card', style: 'border-left:4px solid var(--' + (pass ? 'good' : 'bad') + ')' }, h('div', { class: 'big ' + (pass ? 'ok' : 'ko') }, r.score + ' / 1000'), h('p', { style: 'margin-bottom:0' }, (pass ? 'Réussi' : 'Sous le seuil de 700') + ' · ' + r.n + ' questions · ' + fmtDur(r.dur))));
  root.append(h('h2', null, 'Par domaine'));
  Object.keys(r.by).forEach(d => root.append(h('div', { class: 'dm-' + d, style: 'margin-bottom:8px' }, h('div', { class: 'row small' }, h('span', null, DOMS[d] || d), h('span', { class: 'sp' }), h('b', null, Math.round(r.by[d] * 100) + ' %')), h('div', { class: 'bar' }, h('i', { style: 'width:' + r.by[d] * 100 + '%' })))));
  const cpOut = h('div');
  root.append(h('h2', null, 'Revue des réponses'), h('div', { class: 'row', style: 'margin-bottom:8px' }, r.code ? h('span', { class: 'small mut' }, 'Code de série : ' + r.code) : null, h('button', { class: 'btn sec sm', type: 'button', onclick: async () => { const ok = await copyText(compactText(r.code, r.rows), cpOut); toast(ok ? 'Réponses copiées' : 'Sélectionne puis copie le texte ci-dessous'); } }, ico('copy', true), 'Copier mes réponses')), cpOut);
  r.rows.forEach((x, i) => {
    const ctl = renderQ(x.pq, x.a); ctl.reveal();
    root.append(h('details', { open: !x.g.ok }, h('summary', null, h('span', { class: x.g.ok ? 'ok' : 'ko' }, (i + 1) + '. ' + (x.g.ok ? 'Correct' : x.a == null ? 'Sans réponse' : 'Incorrect')), h('span', { class: 'mut small', style: 'margin-left:8px' }, (DOM_SHORT[x.pq.q._domain] || '') + ' · réponse : ' + answerCompact(x.pq, x.a) + ' · confiance : ' + (x.conf ? CONF_LBL[x.conf] : '—'))), h('div', { class: 'card' }, ctl.el, x.pq.q.explain ? h('div', { class: 'explain prose', html: '<strong>Explication.</strong> ' + x.pq.q.explain }) : null, h('a', { class: 'small', href: '#l-' + x.pq.q._lid }, 'Revoir la leçon'))));
  });
  root.append(h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn', type: 'button', onclick: () => { EXAM_RES = null; route(); } }, 'Nouvel examen'), h('a', { class: 'btn sec', href: '#stats' }, 'Statistiques')));
}

/* ================= stats ================= */
function examChart() {
  const ex = S.exams.slice(-12), W = 600, H = 220, L = 44, R = 16, T = 12, B = 30, pw = W - L - R, ph = H - T - B;
  const y = v => T + ph - v / 1000 * ph, x = i => L + (ex.length === 1 ? pw / 2 : i * pw / (ex.length - 1));
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'chart'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Scores des examens blancs');
  const add = (tag, at, txt) => { const e = document.createElementNS(ns, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; svg.append(e); return e; };
  [0, 250, 500, 750, 1000].forEach(v => { add('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'line', 'stroke-opacity': .35 }); add('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, v); });
  add('line', { x1: L, x2: W - R, y1: y(700), y2: y(700), class: 'dash' }); add('text', { x: W - R, y: y(700) - 4, 'text-anchor': 'end' }, 'seuil 700');
  add('polyline', { points: ex.map((e, i) => x(i) + ',' + y(e.score1000)).join(' '), fill: 'none', stroke: 'var(--acc)', 'stroke-width': 2.5 });
  ex.forEach((e, i) => { add('circle', { cx: x(i), cy: y(e.score1000), r: 5, fill: e.score1000 >= 700 ? 'var(--good)' : 'var(--bad)' }); add('text', { x: x(i), y: H - 10, 'text-anchor': 'middle' }, fmtDate(ymd(new Date(e.at)))); });
  return h('div', { class: 'svgw' }, svg);
}
VIEWS.stats = function (m) {
  m.append(head('Statistiques'));
  const mast = masteryByDomain(), w = domWeights();
  m.append(h('h2', null, 'Maîtrise par domaine'));
  EXAM_DOMS.forEach(d => { const o = mast[d]; m.append(h('div', { class: 'dm-' + d, style: 'margin-bottom:10px' }, h('div', { class: 'row small' }, h('b', null, DOMS[d]), h('span', { class: 'mut' }, 'poids ' + w[d] + ' %'), h('span', { class: 'sp' }), h('span', null, o.done + '/' + o.total + ' leçons · ' + Math.round(o.mastery * 100) + ' %')), h('div', { class: 'bar' }, h('i', { style: 'width:' + o.mastery * 100 + '%' })))); });
  m.append(h('h2', null, 'Examens blancs'));
  if (S.exams.length) m.append(examChart()); else m.append(h('p', { class: 'mut' }, 'Aucun examen blanc pour l’instant.'));
  m.append(h('h2', null, 'Activité (minutes par jour du plan)'));
  const heat = h('div', { class: 'heat' }); const goal = S.dailyGoalMin || 90;
  C.plan.days.forEach(d => { const a = S.activity[dayDate(d.day)] || {}, mm = a.min || 0; heat.append(h('div', { class: mm >= goal * 0.6 ? 'h2' : mm > 0 || a.cards || a.q ? 'h1' : '', title: 'Jour ' + d.day + ' : ' + mm + ' min, ' + (a.cards || 0) + ' cartes, ' + (a.q || 0) + ' questions' }, h('b', null, d.day), ' ' + mm + ' min')); });
  m.append(heat);
  m.append(h('h2', null, 'Calibration'));
  const cal = {}; S.answers.forEach(a => { if (!a.conf) return; const c = cal[a.conf] || (cal[a.conf] = { n: 0, ok: 0 }); c.n++; if (a.ok) c.ok++; });
  m.append(h('div', { class: 'tw' }, h('table', null, h('thead', null, h('tr', null, ['Confiance', 'Réponses', 'Justes'].map(x => h('th', null, x)))), h('tbody', null, CONFS.map(c => { const v = cal[c[0]]; return h('tr', null, h('td', null, c[1]), h('td', null, v ? v.n : 0), h('td', null, v ? Math.round(v.ok / v.n * 100) + ' %' : '—')); })))));
  const sure = cal.sure; if (sure && sure.n >= 5 && sure.ok / sure.n < 0.8) m.append(h('div', { class: 'callout trap' }, h('div', { class: 'ct' }, 'Illusion de compétence'), 'Quand tu te dis « Sûr », tu n’as raison que ' + Math.round(sure.ok / sure.n * 100) + ' % du temps. Teste-toi davantage avant de te croire prêt.'));
  m.append(h('h2', null, 'Leçons les plus faibles'));
  const weak = C.order.filter(lessonDone).sort((a, b) => lessonMastery(a) - lessonMastery(b)).slice(0, 10);
  if (!weak.length) m.append(h('p', { class: 'mut' }, 'Termine des leçons pour voir apparaître tes points faibles.'));
  weak.forEach(id => m.append(h('a', { class: 'lrow dm-' + lessonDomain(id), href: '#l-' + id }, h('div', { class: 'sp' }, h('div', { class: 't' }, C.lessons[id].title), h('div', { class: 'small mut' }, 'Maîtrise ' + Math.round(lessonMastery(id) * 100) + ' %')), h('span', { class: 'stat' }, 'Revoir'))));
};

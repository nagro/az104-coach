
/* ================= srs ================= */
const INTERVALS = [0, 1, 2, 4, 7, 12, 20];
function newCard(due) { return { box: 0, due: due || addDays(today(), 1), lastReview: 0, lapses: 0, reps: 0 }; }
function addLessonCards(id) {
  const l = C.lessons[id]; if (!l) return;
  (l.flashcards || []).forEach((f, i) => { const k = id + '#f' + i; if (!S.cards[k]) S.cards[k] = newCard(); });
}
function cardInfo(key) {
  if (key.indexOf('#f') > 0) {
    const p = key.split('#f'), l = C.lessons[p[0]], f = l && (l.flashcards || [])[+p[1]];
    return f ? { kind: 'f', q: f.q, a: f.a, dom: l._domain, lid: p[0] } : null;
  }
  const q = C.qmap[key]; return q ? { kind: 'q', q: q, dom: q._domain, lid: q._lid } : null;
}
function dueKeys() { const t = today(); return Object.keys(S.cards).filter(k => S.cards[k].due <= t && cardInfo(k)); }
function interleave(keys) {
  const pool = shuffle(keys), out = [];
  while (pool.length) {
    const last = out.length ? cardInfo(out[out.length - 1]).dom : null;
    let i = pool.findIndex(k => cardInfo(k).dom !== last); if (i < 0) i = 0;
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
function rateCard(key, r) { // 0 raté 1 difficile 2 bien 3 facile
  const c = S.cards[key] || (S.cards[key] = newCard()), t = today();
  c.reps = (c.reps || 0) + 1; c.lastReview = Date.now();
  if (r === 0) { c.box = 0; c.lapses = (c.lapses || 0) + 1; c.due = addDays(t, 1); }
  else if (r === 1) { c.due = addDays(t, 1); }
  else { c.box = Math.min(6, c.box + (r === 2 ? 1 : 2)); c.due = addDays(t, Math.max(1, INTERVALS[c.box])); }
  addActivity({ cards: 1 });
}
function answerHtml(q) {
  if (q.type === 'single') return q.choices[q.answer];
  if (q.type === 'multi') return '<ul>' + q.answer.map(i => '<li>' + q.choices[i] + '</li>').join('') + '</ul>';
  if (q.type === 'yesno') return '<ul>' + q.statements.map((s, i) => '<li>' + s + ' : <strong>' + (q.answer[i] ? 'Oui' : 'Non') + '</strong></li>').join('') + '</ul>';
  return '<ol>' + q.items.map(s => '<li>' + s + '</li>').join('') + '</ol>';
}
function stmtListHtml(q) {
  if (q.type === 'yesno') return q.q + '<ul>' + q.statements.map(s => '<li>' + s + '</li>').join('') + '</ul>';
  if (q.type === 'order') return q.q + '<ul>' + shuffle(q.items).map(s => '<li>' + s + '</li>').join('') + '</ul>';
  if (q.type === 'single' || q.type === 'multi') return q.q + '<ul>' + q.choices.map(s => '<li>' + s + '</li>').join('') + '</ul>';
  return q.q;
}

/* ================= quiz engine ================= */
function prepQ(q, rng) {
  const pq = { q: q };
  if (q.type === 'single' || q.type === 'multi') pq.perm = shuffle(q.choices.map((_, i) => i), rng);
  else if (q.type === 'order') {
    let p, n = 0; do { p = shuffle(q.items.map((_, i) => i), rng); n++; } while (q.items.length > 1 && n < 20 && p.every((v, i) => v === i));
    pq.perm = p;
  }
  return pq;
}
let qUid = 0;
function renderQ(pq, init) {
  const q = pq.q, name = 'q' + (++qUid), el = h('div', { class: 'q' });
  el.append(h('div', { class: 'qtext prose', html: q.q }));
  let get, set, reveal, disable;
  if (q.type === 'single' || q.type === 'multi') {
    const multi = q.type === 'multi', ins = {};
    pq.perm.forEach(oi => {
      const inp = h('input', { type: multi ? 'checkbox' : 'radio', name: name, value: oi });
      ins[oi] = { inp: inp, lab: h('label', { class: 'ch' }, inp, h('span', { html: q.choices[oi] })) };
      el.append(ins[oi].lab);
    });
    const sel = () => pq.perm.filter(oi => ins[oi].inp.checked);
    get = () => { const s = sel(); if (!s.length) return null; return multi ? s.sort((a, b) => a - b) : s[0]; };
    set = a => { if (a == null) return; (multi ? a : [a]).forEach(oi => { if (ins[oi]) ins[oi].inp.checked = true; }); };
    disable = () => Object.keys(ins).forEach(k => ins[k].inp.disabled = true);
    reveal = () => {
      const ans = multi ? q.answer : [q.answer];
      pq.perm.forEach(oi => { const x = ins[oi]; if (ans.indexOf(oi) >= 0) x.lab.classList.add('ok'); else if (x.inp.checked) x.lab.classList.add('ko'); });
      disable();
    };
  } else if (q.type === 'yesno') {
    const rows = q.statements.map((s, i) => {
      const y = h('input', { type: 'radio', name: name + '_' + i, value: '1' }), n = h('input', { type: 'radio', name: name + '_' + i, value: '0' });
      const r = h('div', { class: 'yn' }, h('div', { class: 'prose', html: s }), h('div', { class: 'opts' }, h('label', null, y, ' Oui'), h('label', null, n, ' Non')));
      el.append(r); return { r: r, y: y, n: n };
    });
    get = () => { const a = rows.map(x => x.y.checked ? true : x.n.checked ? false : null); return a.some(v => v === null) ? null : a; };
    set = a => { if (a) a.forEach((v, i) => { if (v === true) rows[i].y.checked = true; else if (v === false) rows[i].n.checked = true; }); };
    disable = () => rows.forEach(x => { x.y.disabled = x.n.disabled = true; });
    reveal = () => {
      rows.forEach((x, i) => { const v = x.y.checked ? true : x.n.checked ? false : null; x.r.classList.add(v === q.answer[i] ? 'ok' : 'ko'); });
      disable();
    };
  } else { // order
    let cur = init && init.length ? init.slice() : pq.perm.slice(), locked = false, showAns = false;
    const box = h('div'); el.append(box);
    const draw = () => {
      box.replaceChildren();
      cur.forEach((oi, pos) => {
        const row = h('div', { class: 'ord' + (showAns ? (oi === pos ? ' ok' : ' ko') : '') }, h('span', { class: 'mono' }, (pos + 1) + '.'), h('span', { class: 'tx prose', html: q.items[oi] }),
          h('button', { class: 'ib', type: 'button', 'aria-label': 'Monter', disabled: locked || pos === 0, onclick: () => { const t = cur[pos]; cur[pos] = cur[pos - 1]; cur[pos - 1] = t; draw(); } }, ico('up')),
          h('button', { class: 'ib', type: 'button', 'aria-label': 'Descendre', disabled: locked || pos === cur.length - 1, onclick: () => { const t = cur[pos]; cur[pos] = cur[pos + 1]; cur[pos + 1] = t; draw(); } }, ico('down')));
        box.append(row);
      });
      if (showAns) box.append(h('div', { class: 'explain prose', html: '<strong>Ordre correct :</strong><ol>' + q.items.map(s => '<li>' + s + '</li>').join('') + '</ol>' }));
    };
    draw();
    get = () => cur.slice(); set = a => { if (a && a.length) { cur = a.slice(); draw(); } };
    disable = () => { locked = true; draw(); };
    reveal = () => { locked = true; showAns = true; draw(); };
  }
  if (init != null && q.type !== 'order') set(init);
  return { el: el, get: get, set: set, reveal: reveal, disable: disable };
}
function gradeQ(q, a) {
  if (a == null) return { score: 0, ok: false };
  if (q.type === 'single') { const ok = a === q.answer; return { score: ok ? 1 : 0, ok: ok }; }
  if (q.type === 'multi') {
    const hits = a.filter(x => q.answer.indexOf(x) >= 0).length, wrong = a.length - hits, ok = hits === q.answer.length && wrong === 0;
    return { score: ok ? 1 : Math.max(0, (hits - wrong) / q.answer.length), ok: ok };
  }
  if (q.type === 'yesno') { const n = a.filter((v, i) => v === q.answer[i]).length; return { score: n / q.answer.length, ok: n === q.answer.length }; }
  const ok = a.every((v, i) => v === i); return { score: ok ? 1 : 0, ok: ok };
}
function recordAnswer(q, ok, conf, mode) {
  S.answers.push({ qid: q.id, ok: !!ok, conf: conf || null, at: Date.now(), mode: mode });
  addActivity({ q: 1 });
  const c = S.cards[q.id];
  if (!ok) {
    if (c) { c.box = 0; c.lapses = (c.lapses || 0) + 1; c.due = addDays(today(), 1); c.lastReview = Date.now(); }
    else { const n = newCard(); n.lapses = 1; n.lastReview = Date.now(); S.cards[q.id] = n; }
  } else if (c && mode !== 'review') {
    c.box = Math.min(6, c.box + 1); c.due = addDays(today(), Math.max(1, INTERVALS[c.box])); c.lastReview = Date.now();
  }
}
const CONFS = [['sure', 'Sûr'], ['unsure', 'Hésitant'], ['guess', 'Au hasard']];
function quizSession(root, qs, o) {
  const n = qs.length, res = [], t0 = Date.now(); let i = 0;
  const step = () => {
    root.replaceChildren();
    if (i >= n) return summary();
    const q = qs[i], pq = prepQ(q), ctl = renderQ(pq); let conf = null, done = false;
    const info = h('div', { class: 'msg', hidden: true });
    const confRow = h('div', { class: 'conf', role: 'group', 'aria-label': 'Niveau de confiance' }, CONFS.map(c => h('button', {
      type: 'button', onclick: e => { conf = c[0]; confRow.querySelectorAll('button').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); info.hidden = true; }
    }, c[1])));
    const act = h('div', { class: 'row' });
    const val = h('button', { class: 'btn', type: 'button' }, 'Valider');
    val.onclick = () => {
      if (done) return;
      const a = ctl.get();
      if (a == null) { info.textContent = 'Choisis une réponse (ou complète tous les énoncés).'; info.hidden = false; return; }
      if (!conf) { info.textContent = 'Indique ton niveau de confiance avant de valider.'; info.hidden = false; return; }
      done = true; const g = gradeQ(q, a);
      recordAnswer(q, g.ok, conf, o.mode); res.push({ q: q, ok: g.ok, conf: conf, score: g.score }); commit();
      ctl.reveal(); confRow.hidden = true; val.remove();
      root.append(h('div', { class: 'msg ' + (g.ok ? 'ok' : 'ko'), role: 'status' }, g.ok ? 'Correct.' : (g.score > 0 ? 'Partiellement correct.' : 'Incorrect.')));
      if (q.explain) root.append(h('div', { class: 'explain prose', html: '<strong>Explication.</strong> ' + q.explain }));
      act.append(h('button', { class: 'btn', type: 'button', onclick: () => { i++; step(); } }, i + 1 < n ? 'Question suivante' : 'Voir le résultat'));
      root.append(act); act.scrollIntoView({ block: 'nearest' });
    };
    act.append(val);
    root.append(h('div', { class: 'row', style: 'margin-bottom:8px' }, h('b', null, 'Question ' + (i + 1) + ' / ' + n), h('span', { class: 'sp' }), o.title ? h('span', { class: 'mut small' }, o.title) : null),
      h('div', { class: 'bar', style: 'margin-bottom:12px' }, h('i', { style: 'width:' + (i / n * 100) + '%' })), ctl.el,
      h('p', { class: 'lbl' }, 'Ta confiance dans ta réponse :'), confRow, info, act);
  };
  const summary = () => {
    const good = res.filter(r => r.ok).length, bad = res.filter(r => !r.ok), sec = Math.round((Date.now() - t0) / 1000);
    const sureBad = bad.filter(r => r.conf === 'sure').length;
    root.append(h('h3', null, 'Résultat'),
      h('div', { class: 'kpis' }, h('div', { class: 'kpi' }, h('div', { class: 'big' }, good + ' / ' + n), h('div', { class: 'l' }, 'bonnes réponses')), h('div', { class: 'kpi' }, h('div', { class: 'big' }, fmtDur(sec)), h('div', { class: 'l' }, 'durée'))),
      sureBad ? h('div', { class: 'msg' }, sureBad + ' erreur(s) où tu étais « Sûr » : ce sont les plus utiles à retravailler (illusion de compétence).') : null);
    if (bad.length) {
      root.append(h('h4', null, 'Questions à revoir'), h('p', { class: 'mut small' }, 'Elles ont été ajoutées à tes révisions (cartes « question »).'));
      bad.forEach(r => root.append(h('div', { class: 'card', style: 'margin-bottom:8px' }, h('div', { class: 'prose', html: r.q.q }), h('div', { class: 'small' }, h('strong', null, 'Réponse : '), h('span', { class: 'prose', html: answerHtml(r.q) })), h('a', { href: '#l-' + r.q._lid, class: 'small' }, 'Revoir la leçon'))));
    }
    root.append(h('div', { class: 'row', style: 'margin-top:12px' }, o.again ? h('button', { class: 'btn sec', type: 'button', onclick: o.again }, 'Recommencer') : null, h('a', { class: 'btn sec', href: '#review' }, 'Aller aux révisions')));
    commit(); if (o.onDone) o.onDone({ good: good, n: n, res: res, sec: sec });
  };
  step();
}

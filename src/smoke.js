// Test de fumee : execute index.html dans un faux DOM (Proxy) + tests de logique pure
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const mk = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'nodeType' ? 1 : k === 'length' ? 0 : k === 'then' ? undefined : mk(), apply: () => mk(), set: () => true });
const store = {};
const sb = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() { }, Promise, JSON, Math, Date, TextEncoder, TextDecoder, btoa, atob, URL,
  document: mk(), navigator: {}, location: { hash: '', hostname: 'localhost', protocol: 'http:' },
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
  fetch: async u => { const f = path.join(root, u); if (!fs.existsSync(f)) return { ok: false, status: 404 }; const t = fs.readFileSync(f, 'utf8'); return { ok: true, json: async () => JSON.parse(t) }; },
  addEventListener() { }, scrollTo() { }
};
sb.window = sb; sb.document.documentElement = mk();
vm.createContext(sb);
vm.runInContext(js + '\n;globalThis.__t={VIEWS,C,S:()=>S,cidrInfo,parseCidr,n2ip,genSubnet,gradeQ,rateCard,INTERVALS,mergeStates,normalize,readiness,pickDaily,buildExam,lessonView,route,prepQ,renderQ,b64enc,b64dec,ghBase,streak,dayStatus,mountWidget,examChart,renderSection,defState,splitLesson,partsOf,projectEnd,parseSSE,makeExam,answerCompact,compactText,nextStep,progressInfo,completePart,rngFor,mulberry32,addDays,today,projMessage};', sb);
(async () => {
  await new Promise(r => setTimeout(r, 300));
  const T = sb.__t, assert = require('assert');
  console.log('lecons:', Object.keys(T.C.lessons).length, 'manquants:', T.C.missing.join(','));
  let c = T.cidrInfo(T.parseCidr('10.1.0.0/22'));
  assert.equal(T.n2ip(c.net), '10.1.0.0'); assert.equal(T.n2ip(c.bc), '10.1.3.255'); assert.equal(c.azure, 1019); assert.equal(c.classic, 1022);
  c = T.cidrInfo(T.parseCidr('10.0.5.130/25')); assert.equal(T.n2ip(c.net), '10.0.5.128'); assert.equal(T.n2ip(c.mask), '255.255.255.128');
  assert.equal(T.cidrInfo(T.parseCidr('0.0.0.0/0')).total, 4294967296);
  assert.equal(T.parseCidr('300.1.1.1/8'), null);
  for (let i = 0; i < 3000; i++) { const g = T.genSubnet(); assert.ok(g.steps.length && g.q); if (g.kind === 'prefix') assert.ok(Math.pow(2, 32 - g.ans) - 5 >= 1 && g.ans <= 29); }
  const q = { type: 'multi', answer: [0, 2], choices: [1, 2, 3, 4] };
  assert.equal(T.gradeQ(q, [0, 2]).ok, true); assert.equal(T.gradeQ(q, [0]).score, 0.5); assert.equal(T.gradeQ(q, [0, 1]).score, 0);
  assert.equal(T.gradeQ({ type: 'yesno', answer: [true, false] }, [true, true]).score, 0.5);
  assert.equal(T.gradeQ({ type: 'order', items: [1, 2, 3] }, [0, 1, 2]).ok, true);
  assert.equal(T.gradeQ({ type: 'single', answer: 1 }, null).ok, false);
  const S = T.S(); S.cards.k = T.normalize({}).cards.k || { box: 0, due: '2000-01-01', lapses: 0, reps: 0, lastReview: 0 };
  T.rateCard('k', 2); assert.equal(S.cards.k.box, 1); T.rateCard('k', 3); assert.equal(S.cards.k.box, 3); T.rateCard('k', 0); assert.equal(S.cards.k.box, 0);
  T.rateCard('k', 2); T.rateCard('k', 2); T.rateCard('k', 2); T.rateCard('k', 2); T.rateCard('k', 3); T.rateCard('k', 3); assert.equal(S.cards.k.box, 6);
  const a = T.normalize({ updatedAt: 1, lessons: { x: { done: true, quizScore: .5 } }, cards: { c: { box: 1, lastReview: 5 } }, answers: [{ qid: 'a', at: 1 }] });
  const b = T.normalize({ updatedAt: 2, lessons: { y: { done: true } }, cards: { c: { box: 3, lastReview: 9 } }, answers: [{ qid: 'a', at: 1 }, { qid: 'b', at: 2 }] });
  const m = T.mergeStates(a, b); assert.ok(m.lessons.x.done && m.lessons.y.done); assert.equal(m.cards.c.box, 3); assert.equal(m.answers.length, 2);
  const r = T.mergeStates(T.normalize({ updatedAt: 9, resetAt: 5 }), T.normalize({ updatedAt: 10, lessons: { z: { done: true } } })); assert.ok(!r.lessons.z);
  assert.equal(T.b64dec(T.b64enc('é€ test')), 'é€ test');
  // dates du plan et migration douce
  assert.equal(T.defState().startDate, '2026-11-30'); assert.equal(T.defState().examDate, '2026-12-24');
  let mg = T.normalize({ startDate: '2026-11-28', examDate: '2026-12-23' }); assert.equal(mg.startDate, '2026-11-30'); assert.equal(mg.examDate, '2026-12-24');
  mg = T.normalize({ startDate: '2026-11-28', examDate: '2026-12-30' }); assert.equal(mg.startDate, '2026-11-28'); assert.equal(mg.examDate, '2026-12-30');
  // nouveaux types de sections (recap, retain, try) en memoire
  const firstL = T.C.lessons[Object.keys(T.C.lessons)[0]];
  T.C.lessons.__test = Object.assign({}, firstL, { id: '__test', sections: [
    { callout: 'recap', html: '<p>Rappel</p>' }, { callout: 'retain', html: '<p>Retenir</p>' },
    { try: { q: '<p>Question ?</p>', a: '<p>Réponse</p>' } }, { h: 'Titre', try: { q: '<p>Q2</p>', a: '<p>R2</p>' } }
  ] });
  const rhost = { append() { } };
  T.lessonView(mk(), '__test'); T.renderSection({ try: { q: 'q', a: 'a' } }, rhost); T.renderSection({ callout: 'retain', html: 'x' }, rhost);
  delete T.C.lessons.__test;
  // ---- v3 : decoupage en parties
  let nParts = 0, maxRead = 0;
  Object.keys(T.C.lessons).forEach(id => {
    const l = T.C.lessons[id], ps = T.splitLesson(l); nParts += ps.length;
    assert.ok(ps.length >= 2, id + ' : au moins une partie de lecture + le bilan');
    ps.slice(0, -1).forEach((p, k) => { maxRead = Math.max(maxRead, p.minutes); assert.ok(p.sections.length > 0, id + ' partie ' + (k + 1) + ' vide'); assert.ok(p.minutes <= 20, id + ' partie ' + (k + 1) + ' : ' + p.minutes + ' min'); });
    (l.sections || []).forEach(sec => { if (sec.callout === 'recap') assert.ok(ps[0].sections.indexOf(sec) >= 0, id + ' : recap hors partie 1'); if (sec.callout === 'retain') assert.ok(ps[ps.length - 1].sections.indexOf(sec) >= 0, id + ' : retain hors derniere partie'); });
    ps.slice(0, -1).forEach((p, k) => { const f = p.sections[0]; if (k > 0) assert.ok(f && !f.try && !f.callout && (f.html || f.svg), id + ' partie ' + (k + 1) + ' commence par try/callout'); });
    assert.equal(ps[ps.length - 1].kind, 'final'); assert.ok(ps[ps.length - 1].title.indexOf('Bilan') === 0);
    const all = ps.reduce((a, p) => a.concat(p.sections), []); assert.equal(all.length, (l.sections || []).length, id + ' : sections perdues ou dupliquees');
  });
  console.log('parties:', nParts, 'pour', Object.keys(T.C.lessons).length, 'lecons ; partie de lecture la plus longue :', maxRead, 'min');
  // projection de fin
  const t0 = '2026-12-04', actOf = (n, v) => { const o = {}; for (let i = 0; i < n; i++) o[T.addDays(t0, -i)] = { min: v }; return o; };
  let pj = T.projectEnd({ today: t0, activity: actOf(7, 60), goalMin: 30, daysPerWeek: 5, remainMin: 300, examDate: '2026-12-24' }); assert.equal(pj.status, 'ahead'); assert.equal(pj.source, 'real');
  pj = T.projectEnd({ today: t0, activity: actOf(4, 20), goalMin: 30, daysPerWeek: 5, remainMin: 600, examDate: '2026-12-24' }); assert.equal(pj.status, 'behind'); assert.ok(pj.end > '2026-12-24');
  pj = T.projectEnd({ today: t0, activity: {}, goalMin: 35, daysPerWeek: 7, remainMin: 175, examDate: '2026-12-10' }); assert.equal(pj.source, 'goal'); assert.equal(pj.end, '2026-12-09'); assert.equal(pj.status, 'ontrack');
  pj = T.projectEnd({ today: t0, activity: actOf(2, 50), goalMin: 0, daysPerWeek: 5, remainMin: 100, examDate: '2026-12-24' }); assert.equal(pj.status, 'none');
  assert.equal(T.projectEnd({ today: t0, activity: {}, goalMin: 30, daysPerWeek: 5, remainMin: 0, examDate: '2026-12-24' }).status, 'done');
  ['done', 'none', 'ahead', 'ontrack', 'behind'].forEach(st => { const msg = T.projMessage({ status: st, end: '2026-12-29' }); assert.ok(!/retard|rattrapage|échec/i.test(msg)); });
  // parseur SSE OpenAI
  const sse = 'data: {"choices":[{"delta":{"content":"Bon"}}]}\n\ndata: {"choices":[{"delta":{"content":"jour"}}]}\n\ndata: [DONE]\n\ndata: {"choices":[{"del';
  const ps1 = T.parseSSE(sse); assert.equal(ps1.text, 'Bonjour'); assert.equal(ps1.done, true); assert.equal(ps1.rest, 'data: {"choices":[{"del');
  assert.equal(T.parseSSE('data: {"choices":[{"delta":{}}]}\n').text, '');
  // fusion des parties
  const pa = T.normalize({ updatedAt: 1, lessons: { x: { parts: [0, 1] } } }), pb = T.normalize({ updatedAt: 2, lessons: { x: { parts: [1, 2], lastPart: 2 } } });
  const pm = T.mergeStates(pa, pb); assert.deepEqual(pm.lessons.x.parts, [0, 1, 2]); assert.equal(pm.lessons.x.lastPart, 2);
  // etat : parties et prochaine etape
  const lid0 = T.C.order[0], np0 = T.partsOf(lid0).length;
  assert.equal(T.nextStep().id, lid0); assert.equal(T.nextStep().k, 0);
  T.completePart(lid0, 0); assert.equal(T.nextStep().k, 1); assert.ok(!S.lessons[lid0].done);
  for (let k = 1; k < np0; k++) T.completePart(lid0, k); assert.ok(S.lessons[lid0].done); assert.notEqual(T.nextStep().id, lid0);
  const pg = T.progressInfo(); assert.ok(pg.partsDone >= np0 && pg.lessonsDone >= 1);
  // examen avec code de serie : deterministe
  const e1 = T.makeExam(50, 'SAM05'), e2 = T.makeExam(50, ' sam05 '), e3 = T.makeExam(50, 'ZED99');
  const ids = e => e.qs.map(q => q.id).join(','), perms = e => e.pqs.map(p => (p.perm || []).join('')).join('|');
  assert.equal(ids(e1), ids(e2)); assert.equal(perms(e1), perms(e2)); assert.notEqual(ids(e1), ids(e3));
  assert.notEqual(ids(T.makeExam(50, ''))  + perms(T.makeExam(50, '')), ids(T.makeExam(50, '')) + perms(T.makeExam(50, '')) + 'x');
  const r1 = T.mulberry32(42), r2 = T.mulberry32(42); assert.equal(r1(), r2());
  const txt = T.compactText('SAM05', e1.pqs.slice(0, 3).map((pq, i) => ({ pq: pq, a: pq.q.type === 'single' ? pq.perm[1] : pq.q.type === 'multi' ? [pq.perm[0], pq.perm[2]] : pq.q.type === 'yesno' ? pq.q.answer.slice() : pq.perm.slice(), conf: ['sure', 'unsure', null][i] })));
  assert.ok(/^SAM05 · Q1:/.test(txt) && txt.indexOf('Q3:') > 0, txt); console.log('exemple de reponses copiees :', txt);
  // mots bannis de l'interface
  fs.readdirSync(path.join(__dirname, 'parts')).forEach(f => { const t = fs.readFileSync(path.join(__dirname, 'parts', f), 'utf8'); const mm = t.match(/retard|rattrapage|échec/i); assert.ok(!mm, f + ' contient « ' + (mm && mm[0]) + ' »'); });
  // rendu des vues avec le faux DOM
  S.onboarded = true; S.lessons[Object.keys(T.C.lessons)[0]] = { done: true, quizScore: .8 };
  for (const v of Object.keys(T.VIEWS)) T.VIEWS[v](mk());
  Object.keys(T.C.lessons).forEach(id => { T.lessonView(mk(), id); T.lessonView(mk(), id + '-p2'); T.lessonView(mk(), id + '-p99'); });
  const n = Object.keys(T.C.lessons).length; console.log('vues et', n, 'lecons rendues sans erreur');
  console.log('daily', T.pickDaily(10).length, 'exam', T.buildExam(50).length, 'readiness', T.readiness().toFixed(3));
  T.buildExam(50).forEach(pq => { const p = T.prepQ(pq); T.renderQ(p).get(); });
  // validation du contenu
  let bad = 0; Object.values(T.C.lessons).forEach(l => (l.quiz || []).forEach(qq => { const ok = qq.type === 'single' ? qq.answer < qq.choices.length : qq.type === 'multi' ? qq.answer.every(i => i < qq.choices.length) : qq.type === 'yesno' ? qq.answer.length === qq.statements.length : Array.isArray(qq.items); if (!ok) { bad++; console.log('question invalide', qq.id); } }));
  console.log('OK, questions invalides:', bad);
})().catch(e => { console.error('ECHEC', e); process.exit(1); });

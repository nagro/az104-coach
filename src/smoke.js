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
vm.runInContext(js + '\n;globalThis.__t={VIEWS,C,S:()=>S,cidrInfo,parseCidr,n2ip,genSubnet,gradeQ,rateCard,INTERVALS,mergeStates,normalize,readiness,pickDaily,buildExam,lessonView,route,prepQ,renderQ,b64enc,b64dec,ghBase,streak,dayStatus,mountWidget,examChart,renderSection,defState};', sb);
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
  // rendu des vues avec le faux DOM
  S.onboarded = true; S.lessons[Object.keys(T.C.lessons)[0]] = { done: true, quizScore: .8 };
  for (const v of Object.keys(T.VIEWS)) T.VIEWS[v](mk());
  Object.keys(T.C.lessons).forEach(id => T.lessonView(mk(), id));
  const n = Object.keys(T.C.lessons).length; console.log('vues et', n, 'lecons rendues sans erreur');
  console.log('daily', T.pickDaily(10).length, 'exam', T.buildExam(50).length, 'readiness', T.readiness().toFixed(3));
  T.buildExam(50).forEach(pq => { const p = T.prepQ(pq); T.renderQ(p).get(); });
  // validation du contenu
  let bad = 0; Object.values(T.C.lessons).forEach(l => (l.quiz || []).forEach(qq => { const ok = qq.type === 'single' ? qq.answer < qq.choices.length : qq.type === 'multi' ? qq.answer.every(i => i < qq.choices.length) : qq.type === 'yesno' ? qq.answer.length === qq.statements.length : Array.isArray(qq.items); if (!ok) { bad++; console.log('question invalide', qq.id); } }));
  console.log('OK, questions invalides:', bad);
})().catch(e => { console.error('ECHEC', e); process.exit(1); });

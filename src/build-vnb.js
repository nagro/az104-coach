const fs = require('fs');
const path = require('path');
const lessons = ['l06','l07','l08','l09','m01','m02','m03','e01'].map(f => require('./vnb/' + f));
const out = { module: 'vnb', title: 'Réseau avancé, supervision et examen', domain: 'network', lessons };
const file = path.join(__dirname, '..', 'content', '06-network-b-monitor.json');
fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');

// Validation
const j = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [];
const ids = new Set();
const order = ['vn-06','vn-07','vn-08','vn-09','mo-01','mo-02','mo-03','exam-01'];
if (j.lessons.map(l => l.id).join() !== order.join()) errs.push('ordre/ids leçons');
for (const l of j.lessons) {
  let svgs = 0;
  for (const s of l.sections) if (s.svg) { svgs++; 
    if (/#[0-9a-fA-F]{3,8}\b|rgb\(|fill=|stroke=|style=|"/.test(s.svg)) errs.push(l.id + ' svg couleur/attr: ' + s.h);
    if (!/viewBox='/.test(s.svg)) errs.push(l.id + ' viewBox');
  }
  for (const s of l.sections) for (const k of ['html','callout']) if (typeof s[k]==='string' && k==='html' && /\sclass="|style=|<script/.test(s.html)) errs.push(l.id+' html interdit');
  if (svgs < 2 || svgs > 4) errs.push(l.id + ' svg hors 2-4 (' + svgs + ')');
  if (!(l.sections[0] && l.sections[0].callout === 'recap')) errs.push(l.id + ' recap en 1re section');
  if (!l.sections.some(s => s.callout === 'retain')) errs.push(l.id + ' retain manquant');
  if (l.sections.filter(s => s.try).length < 2) errs.push(l.id + ' <2 sections try');
  if (l.glossary.length < 8) errs.push(l.id + ' glossaire court');
  if (!l.domain) errs.push(l.id + ' domain');
  const okTag = /^(p|ul|ol|li|strong|em|code|pre|table|thead|tbody|tr|th|td|br|h4|span|kbd)$/;
  for (const s of l.sections) for (const m of (s.html || '').matchAll(/<\/?([a-zA-Z0-9]+)/g)) if (!okTag.test(m[1])) errs.push(l.id + ' balise non autorisée <' + m[1] + '> : ' + (s.h || ''));
  if (l.flashcards.length < 10 || l.flashcards.length > 12) errs.push(l.id + ' flashcards ' + l.flashcards.length);
  if (l.quiz.length < 8 || l.quiz.length > 10) errs.push(l.id + ' quiz ' + l.quiz.length);
  if (l.keyPoints.length < 4 || l.keyPoints.length > 7) errs.push(l.id + ' keyPoints');
  if (l.links.length < 2 || l.links.length > 4) errs.push(l.id + ' links');
  for (const q of l.quiz) {
    if (ids.has(q.id)) errs.push('id dup ' + q.id); ids.add(q.id);
    if (!q.id.startsWith(l.id + '-q')) errs.push('id ' + q.id);
    if (q.type === 'single') { if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) errs.push(q.id + ' answer'); }
    else if (q.type === 'multi') { if (!Array.isArray(q.answer) || q.answer.length < 2 || q.answer.some(a => a < 0 || a >= q.choices.length)) errs.push(q.id + ' answer'); }
    else if (q.type === 'yesno') { if (q.answer.length !== q.statements.length || q.answer.some(a => typeof a !== 'boolean')) errs.push(q.id + ' answer'); }
    else if (q.type === 'order') { if (!q.items || q.items.length < 3) errs.push(q.id + ' items'); }
    else errs.push(q.id + ' type');
    if (!q.explain) errs.push(q.id + ' explain');
  }
  console.log(l.id, 'svg', svgs, 'fc', l.flashcards.length, 'quiz', l.quiz.length, l.quiz.map(q=>q.type[0]).join(''));
}
console.log(errs.length ? 'ERREURS:\n' + errs.join('\n') : 'OK');

const fs = require('fs'), path = require('path');
const ids = ['id-01','id-02','id-03','id-04','id-05','id-06'];
const lessons = ids.map(i => {
  const l = require('./idg/' + i + '.js');
  l.awsBridge = l.awsBridge.replace(/<\/?[a-z]+>/g, '');
  return l;
});
const out = { module: 'idg', title: 'Identités et gouvernance', domain: 'identity', lessons };
const file = path.join(__dirname, '..', 'content', '02-identity-governance.json');
fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
// validation
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const seen = new Set(); let errs = [];
for (const l of d.lessons) {
  const svgs = l.sections.filter(s => s.svg);
  let fc = l.flashcards.length;
  console.log(l.id, l.minutes + 'min', 'try', l.sections.filter(s=>s.try).length, 'sections', l.sections.length, 'svg', svgs.length, 'cards', fc, 'quiz', l.quiz.length, 'traps', l.sections.filter(s=>s.callout==='trap').length, l.quiz.map(q=>q.type[0]).join(''));
  if (svgs.length < 2 || svgs.length > 4) errs.push(l.id + ' svg hors 2-4');
  if (!(l.sections[0].callout === 'recap')) errs.push(l.id + ' recap manquant en tête');
  const ri = l.sections.findIndex(s => s.callout === 'retain'); if (ri < 0) errs.push(l.id + ' retain manquant');
  if (!l.sections.some(s => s.try && s.try.q && s.try.a)) errs.push(l.id + ' aucun try');
  if (l.flashcards.length < 10 || l.flashcards.length > 12) errs.push(l.id + ' flashcards hors 10-12');
  if (l.quiz.length < 8 || l.quiz.length > 10) errs.push(l.id + ' quiz hors 8-10');
  for (const s of svgs) {
    if (/#[0-9a-fA-F]{3,6}|rgb|fill=|stroke=|style=|"/.test(s.svg)) errs.push(l.id + ' svg literal: ' + s.h);
    if ((s.svg.match(/<svg/g)||[]).length !== 1) errs.push(l.id+' svg count');
  }
  for (const s of l.sections) for (const k of ['html','caption']) if (s[k] && /\sclass="|\sstyle=/.test(s[k])) errs.push(l.id + ' dq attr');
  for (const q of l.quiz) {
    if (seen.has(q.id)) errs.push('dup ' + q.id); seen.add(q.id);
    if (q.type === 'single' && !(q.answer >= 0 && q.answer < q.choices.length)) errs.push(q.id + ' ans');
    if (q.type === 'multi' && !(q.answer.length === 2 && q.answer.every(a => a >= 0 && a < q.choices.length))) errs.push(q.id + ' multi');
    if (q.type === 'yesno' && q.answer.length !== q.statements.length) errs.push(q.id + ' yesno');
    if (!q.explain) errs.push(q.id + ' explain');
  }
}
console.log(errs.length ? 'ERREURS:\n' + errs.join('\n') : 'OK');

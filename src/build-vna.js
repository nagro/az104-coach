const fs = require('fs');
const out = {
  module: 'vna',
  title: 'Réseau virtuel — fondations',
  domain: 'network',
  lessons: ['./vna-l1', './vna-l2', './vna-l3', './vna-l4', './vna-l5'].map(p => require(p))
};
const file = 'C:\\Users\\guynk\\az104-coach\\content\\05-network-a.json';
fs.writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');

// validation
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const ids = new Set(); let errs = [];
let svgs = 0, fc = 0, qz = 0;
for (const l of d.lessons) {
  const sv = l.sections.filter(s => s.svg);
  svgs += sv.length; fc += l.flashcards.length; qz += l.quiz.length;
  console.log(l.id, 'svg', sv.length, 'fc', l.flashcards.length, 'quiz', l.quiz.length, 'kp', l.keyPoints.length);
  for (const q of l.quiz) {
    if (ids.has(q.id)) errs.push('dup ' + q.id); ids.add(q.id);
    if (q.type === 'single' && !(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length)) errs.push('bad ' + q.id);
    if (q.type === 'multi' && !q.answer.every(a => a >= 0 && a < q.choices.length)) errs.push('bad ' + q.id);
    if (q.type === 'yesno' && q.answer.length !== q.statements.length) errs.push('bad ' + q.id);
  }
  for (const s of sv) {
    if (/#[0-9a-fA-F]{3,6}|rgb|fill='(?!none)|stroke='|style=|"/.test(s.svg.replace(/viewBox/g, ''))) errs.push('svg color ' + l.id + ' ' + s.h);
    if ((s.svg.match(/<text/g) || []).length !== (s.svg.match(/<\/text>/g) || []).length) errs.push('text ' + l.id);
  }
  const tries = l.sections.filter(s => s.try).length;
  const hasRec = l.sections.some(s => s.callout === 'recap'), hasRet = l.sections.some(s => s.callout === 'retain');
  console.log('  try', tries, 'recap', hasRec, 'retain', hasRet, 'min', l.minutes, 'sections', l.sections.length);
  if (sv.length < 2 || sv.length > 4) errs.push('svg count ' + l.id);
  if (l.flashcards.length < 10 || l.flashcards.length > 12) errs.push('fc count ' + l.id);
  if (l.quiz.length < 8 || l.quiz.length > 10) errs.push('quiz count ' + l.id);
  if (!hasRec || !hasRet || !tries) errs.push('structure ' + l.id);
  const all = JSON.stringify(l.sections);
  if (/\bhtml\b[^}]*class="/.test(all)) errs.push('dq class');
}
console.log('total svg', svgs, 'fc', fc, 'quiz', qz, 'errors', errs);

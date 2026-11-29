const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, '..', 'content', '01-ms-foundations.json');
const lessons = ['l1', 'l2', 'l3', 'l4'].map((f) => require('./msf/' + f));
const data = { module: 'msf', title: 'L’univers Microsoft et Azure', domain: 'prereq', lessons };
fs.writeFileSync(out, JSON.stringify(data, null, 2), 'utf8');
// validation
const d = JSON.parse(fs.readFileSync(out, 'utf8'));
const ids = new Set(); let err = 0; const bad = (m) => { err++; console.log('ERR', m); };
let sv = 0, fc = 0, qz = 0;
for (const l of d.lessons) {
  const tr = l.sections.filter(s => s.try).length; if (l.sections[0].callout !== 'recap') bad(l.id + ' pas de recap en tete'); if (!l.sections.some(s => s.callout === 'retain')) bad(l.id + ' pas de retain'); if (l.flashcards.length < 10 || l.flashcards.length > 12) bad(l.id + ' flashcards 10-12'); if (l.quiz.length < 8 || l.quiz.length > 10) bad(l.id + ' quiz 8-10'); if (l.sections.filter(s => s.svg).length > 4) bad(l.id + ' trop de svg'); for (const s of l.sections) if (s.try && !(s.try.q && s.try.a)) bad(l.id + ' try incomplet');
  console.log(l.id, 'min', l.minutes, 'try', tr, 'sections', l.sections.filter(s => s.h).length, 'svg', l.sections.filter(s => s.svg).length, 'fc', l.flashcards.length, 'quiz', l.quiz.length, 'gloss', l.glossary.length, 'kp', l.keyPoints.length);
  sv += l.sections.filter(s => s.svg).length; fc += l.flashcards.length; qz += l.quiz.length;
  for (const s of l.sections) {
    if (s.svg) {
      if (/#[0-9a-fA-F]{3,6}|rgb|fill=|stroke=|style=|"/.test(s.svg)) bad(l.id + ' svg couleur/guillemet: ' + s.h);
      if ((s.svg.match(/<text /g) || []).length !== (s.svg.match(/<\/text>/g) || []).length) bad('text');
      const cls = [...s.svg.matchAll(/class='([^']*)'/g)].flatMap(m => m[1].split(' '));
      const ok = new Set(['box','box2','line','dash','arrow','net','id','st','cp','mon','ok','ko','warn','t','ts','tb','tm','tc']);
      cls.forEach(c => { if (!ok.has(c)) bad('classe ' + c); });
    }
    for (const k of ['html', 'caption']) if (s[k] && /="/.test(s[k])) bad(l.id + ' guillemets dans html');
  }
  for (const q of l.quiz) {
    if (ids.has(q.id)) bad('dup ' + q.id); ids.add(q.id);
    if (q.type === 'single' && !(q.answer >= 0 && q.answer < q.choices.length)) bad(q.id);
    if (q.type === 'multi' && !q.answer.every(a => a >= 0 && a < q.choices.length)) bad(q.id);
    if (q.type === 'yesno' && q.answer.length !== q.statements.length) bad(q.id);
    if (q.type === 'order' && !q.items) bad(q.id);
  }
}
console.log('svg', sv, 'flashcards', fc, 'questions', qz, 'errors', err);

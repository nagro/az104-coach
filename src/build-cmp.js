const fs = require('fs'), path = require('path');
const lessons = ['cp01','cp02','cp03','cp04','cp05','cp06'].map(f => require('./cmp/' + f));
const extra = require('./cmp/extra');
for (const l of lessons) {
  const e = extra[l.id]; if (!e) continue;
  const i = l.sections.findIndex(x => x.h === e.after);
  if (i < 0) throw new Error('after ' + l.id);
  l.sections.splice(i + 1, 0, e.section);
}
const out = { module: 'cmp', title: 'Calcul (compute)', domain: 'compute', lessons };
const target = path.join(__dirname, '..', 'content', '04-compute.json');
fs.writeFileSync(target, JSON.stringify(out, null, 2), 'utf8');

// validation
const d = JSON.parse(fs.readFileSync(target, 'utf8'));
const ids = new Set(); let svgs = 0, fc = 0, qs = 0, errs = [];
const dup = id => { if (ids.has(id)) errs.push('dup ' + id); ids.add(id); };
for (const l of d.lessons) {
  dup(l.id); let ls = 0;
  for (const s of l.sections) {
    if (s.svg) {
      svgs++; ls++;
      if (/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(|fill='(?!url)[a-z]|stroke='[a-z#]|<style|<script/.test(s.svg)) errs.push(l.id + ' svg couleur/style');
      if (/"/.test(s.svg)) errs.push(l.id + ' svg double quote');
    }
    if (s.html && /<[a-z]+[^>]*="/.test(s.html)) errs.push(l.id + ' html guillemets doubles: ' + s.h);
  }
  if (ls < 2 || ls > 4) errs.push(l.id + ' svg ' + ls);
  if (l.sections[0].callout !== 'recap') errs.push(l.id + ' recap');
  if (!l.sections.some(x => x.callout === 'retain')) errs.push(l.id + ' retain');
  const tries = l.sections.filter(x => x.try).length; if (tries < 3) errs.push(l.id + ' try ' + tries);
  fc += l.flashcards.length; qs += l.quiz.length;
  if (l.flashcards.length < 10 || l.flashcards.length > 12) errs.push(l.id + ' fc ' + l.flashcards.length);
  if (l.quiz.length < 8 || l.quiz.length > 10) errs.push(l.id + ' quiz');
  if (l.keyPoints.length < 5 || l.keyPoints.length > 7) errs.push(l.id + ' kp');
  if (l.links.length < 2 || l.links.length > 4) errs.push(l.id + ' links');
  for (const q of l.quiz) {
    dup(q.id);
    const n = q.choices && q.choices.length;
    if (q.type === 'single' && !(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < n)) errs.push(q.id + ' answer');
    if (q.type === 'multi' && !(Array.isArray(q.answer) && q.answer.every(a => a >= 0 && a < n))) errs.push(q.id + ' answer');
    if (q.type === 'yesno' && q.answer.length !== q.statements.length) errs.push(q.id + ' yesno');
    if (q.type === 'order' && !q.items) errs.push(q.id + ' order');
  }
}
console.log(d.lessons.map(l => ({ id: l.id, min: l.minutes, sec: l.sections.length, svg: l.sections.filter(x => x.svg).length, tries: l.sections.filter(x => x.try).length, fc: l.flashcards.length, q: l.quiz.length, gl: l.glossary.length })));
console.log({ lessons: d.lessons.length, svgs, fc, qs, errs });

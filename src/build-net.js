// Construit content/00-net-fundamentals.json à partir de src/net/l1.js ... l5.js
// Usage : node src/build-net.js            -> valide puis écrit le JSON
//         node src/build-net.js --check 3  -> valide seulement net-03 (n'écrit rien)
const fs = require('fs');
const path = require('path');

// ---------- validation (charte PEDAGOGIE.md v2 + SPEC.md) ----------
const HTML_TAGS = new Set(['p', 'ul', 'ol', 'li', 'strong', 'em', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'h4', 'span', 'kbd', 'sup', 'sub']);
const HTML_CLASSES = new Set(['mono', 'hl', 'bin', 'ok', 'ko']);
const SVG_CLASSES = new Set(['box', 'box2', 'line', 'dash', 'arrow', 'net', 'id', 'st', 'cp', 'mon', 'ok', 'ko', 'warn', 't', 'ts', 'tb', 'tm', 'tc']);
const WIDGET_BY_LESSON = { 'net-01': 'binary', 'net-02': 'cidr', 'net-03': 'subnet-trainer' };

function checkHtml(where, s, errs) {
  if (typeof s !== 'string' || !s.trim()) { errs.push(where + ' : html vide'); return; }
  if (s.includes('"')) errs.push(where + ' : guillemet double interdit (attributs en apostrophes)');
  for (const m of s.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)) {
    if (!HTML_TAGS.has(m[1].toLowerCase())) errs.push(where + ' : balise <' + m[1] + '> hors sous-ensemble');
    if (/\bstyle\s*=/.test(m[2])) errs.push(where + ' : style inline interdit');
    const c = m[2].match(/class='([^']*)'/);
    if (c) c[1].split(/\s+/).filter(Boolean).forEach(k => { if (!HTML_CLASSES.has(k)) errs.push(where + ' : classe HTML inconnue ' + k); });
  }
}
function checkSvg(where, s, errs) {
  if (s.includes('"')) errs.push(where + ' : guillemet double dans le SVG');
  if (/#[0-9a-fA-F]{3,8}\b(?![^<]*<\/text>)/.test(s.replace(/url\(#arr\)/g, ''))) errs.push(where + ' : couleur littérale (#hex) ?');
  if (/rgba?\(|hsla?\(|\b(fill|stroke|color|style)\s*=/.test(s)) errs.push(where + ' : couleur/style littéral interdit');
  if (/<style|<script|<image|xlink:href/.test(s)) errs.push(where + ' : élément interdit');
  const root = s.match(/^<svg[^>]*>/);
  if (!root) errs.push(where + ' : ne commence pas par <svg>');
  else if (/\s(width|height)=/.test(root[0])) errs.push(where + ' : width/height fixes sur <svg>');
  if (!/viewBox='0 0 \d+ \d+'/.test(s)) errs.push(where + ' : viewBox manquant');
  for (const m of s.matchAll(/class='([^']*)'/g)) m[1].split(/\s+/).filter(Boolean).forEach(k => { if (!SVG_CLASSES.has(k)) errs.push(where + ' : classe SVG inconnue ' + k); });
}
function validateLesson(l) {
  const errs = [], warns = [], id = l.id || '?';
  ['id', 'title', 'hook', 'awsBridge'].forEach(k => { if (typeof l[k] !== 'string' || !l[k]) errs.push(id + ' : champ ' + k + ' manquant'); });
  if (!(l.minutes >= 20 && l.minutes <= 60)) errs.push(id + ' : minutes hors bornes');
  if (!Array.isArray(l.objectives) || !l.objectives.length) errs.push(id + ' : objectives vides');
  const S = l.sections || [];
  if (!S.length || S[0].callout !== 'recap') errs.push(id + ' : la 1re section doit être le callout recap');
  const retainIdx = S.findIndex(s => s.callout === 'retain');
  if (retainIdx < 0) errs.push(id + ' : callout retain manquant');
  else if (S.slice(retainIdx + 1).some(s => !s.callout)) warns.push(id + ' : du contenu suit le callout retain');
  let nSvg = 0, nTry = 0;
  S.forEach((s, i) => {
    const w = id + ' section ' + i + (s.h ? ' « ' + s.h + ' »' : '');
    if (s.widget) { if (!['cidr', 'subnet-trainer', 'scope', 'binary'].includes(s.widget)) errs.push(w + ' : widget inconnu'); return; }
    if (s.callout) { if (!['trap', 'tip', 'aws', 'recap', 'retain'].includes(s.callout)) errs.push(w + ' : callout inconnu'); checkHtml(w, s.html, errs); return; }
    if (s.try) { nTry++; checkHtml(w + ' (try.q)', s.try.q, errs); checkHtml(w + ' (try.a)', s.try.a, errs); return; }
    if (s.svg) { nSvg++; checkSvg(w, s.svg, errs); if (!s.caption) errs.push(w + ' : légende manquante'); else checkHtml(w + ' (caption)', s.caption, errs); return; }
    if (!s.html) errs.push(w + ' : section sans contenu'); else checkHtml(w, s.html, errs);
  });
  if (nSvg < 2 || nSvg > 4) errs.push(id + ' : ' + nSvg + ' SVG (attendu 2-4)');
  if (nTry < 3) warns.push(id + ' : seulement ' + nTry + ' sections try');
  const wd = WIDGET_BY_LESSON[id];
  if (wd && !S.some(s => s.widget === wd)) errs.push(id + ' : widget ' + wd + ' manquant');
  if (!(l.keyPoints && l.keyPoints.length >= 4 && l.keyPoints.length <= 7)) errs.push(id + ' : keyPoints hors 4-7');
  if (!(l.flashcards && l.flashcards.length >= 10 && l.flashcards.length <= 12)) errs.push(id + ' : flashcards hors 10-12');
  (l.flashcards || []).forEach((f, i) => { if (!f.q || !f.a) errs.push(id + ' : flashcard ' + i + ' incomplète'); });
  if (!(l.glossary && l.glossary.length)) errs.push(id + ' : glossaire vide');
  (l.glossary || []).forEach((g, i) => { if (!g.term || !g.def) errs.push(id + ' : glossaire ' + i + ' incomplet'); });
  if (!(l.links && l.links.length)) errs.push(id + ' : liens manquants');
  (l.links || []).forEach(k => { if (!/^https:\/\//.test(k.u || '')) errs.push(id + ' : lien invalide ' + k.u); });
  if (!l.lab || !l.lab.title || !l.lab.steps || !l.lab.steps.length || !l.lab.cost) errs.push(id + ' : lab incomplet');
  const Q = l.quiz || [];
  if (Q.length < 8 || Q.length > 10) errs.push(id + ' : ' + Q.length + ' questions (attendu 8-10)');
  const types = new Set();
  Q.forEach(q => {
    const w = id + ' ' + q.id;
    if (!new RegExp('^' + id + '-q\\d+$').test(q.id || '')) errs.push(w + ' : id mal formé');
    if (!q.q || !q.explain) errs.push(w + ' : énoncé ou explication manquant');
    types.add(q.type);
    if (q.type === 'single') { if (!Array.isArray(q.choices) || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) errs.push(w + ' : answer invalide'); }
    else if (q.type === 'multi') { if (!Array.isArray(q.choices) || !Array.isArray(q.answer) || q.answer.length < 2 || q.answer.some(a => !Number.isInteger(a) || a < 0 || a >= q.choices.length) || new Set(q.answer).size !== q.answer.length) errs.push(w + ' : answer invalide'); }
    else if (q.type === 'yesno') { if (!Array.isArray(q.statements) || !Array.isArray(q.answer) || q.answer.length !== q.statements.length || q.answer.some(a => typeof a !== 'boolean')) errs.push(w + ' : answer invalide'); }
    else if (q.type === 'order') { if (!Array.isArray(q.items) || q.items.length < 3) errs.push(w + ' : items invalides'); }
    else errs.push(w + ' : type inconnu ' + q.type);
  });
  if (types.size < 4) warns.push(id + ' : seulement ' + types.size + ' types de questions');
  return { errs, warns, stats: { id, minutes: l.minutes, sections: S.length, svg: nSvg, try: nTry, flashcards: (l.flashcards || []).length, quiz: Q.length } };
}

// ---------- construction ----------
const args = process.argv.slice(2);
const only = args[0] === '--check' ? args.slice(1).map(Number) : null;
const nums = only && only.length ? only : [1, 2, 3, 4, 5];
const lessons = nums.map(n => require('./net/l' + n + '.js'));
let errs = [], warns = [];
const ids = new Set(), qids = new Set();
lessons.forEach(l => {
  const r = validateLesson(l);
  errs = errs.concat(r.errs); warns = warns.concat(r.warns);
  if (ids.has(l.id)) errs.push('id de leçon en double ' + l.id); ids.add(l.id);
  (l.quiz || []).forEach(q => { if (qids.has(q.id)) errs.push('id de question en double ' + q.id); qids.add(q.id); });
  console.log(JSON.stringify(r.stats));
});
warns.forEach(w => console.warn('ATTENTION ' + w));
if (errs.length) { errs.forEach(e => console.error('ERREUR ' + e)); process.exit(1); }
if (only) { console.log('validation OK (rien écrit)'); process.exit(0); }

const obj = { module: 'net', title: 'Fondamentaux réseau', domain: 'prereq', lessons };
const out = path.join(__dirname, '..', 'content', '00-net-fundamentals.json');
const txt = JSON.stringify(obj, null, 1);
JSON.parse(txt);
fs.writeFileSync(out, txt, 'utf8');
console.log('written', out);

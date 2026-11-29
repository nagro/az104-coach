// Helpers pour le module vnb
const R = (x, y, w, h, c = 'box') => `<rect class='${c}' x='${x}' y='${y}' width='${w}' height='${h}' rx='6'/>`;
const T = (x, y, s, c = 't') => `<text class='${c}' x='${x}' y='${y}'>${s}</text>`;
const L = (x1, y1, x2, y2, c = 'line') => `<line class='${c}' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}'/>`;
const A = (x1, y1, x2, y2) => `<line class='arrow' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' marker-end='url(#arr)'/>`;
const svg = (w, h, label, body) =>
  `<svg viewBox='0 0 ${w} ${h}' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${label}'>${body}</svg>`;
// boite avec texte centré (lignes multiples)
const B = (x, y, w, h, lines, c = 'box', tc = 't tc') => {
  const arr = Array.isArray(lines) ? lines : [lines];
  const lh = 17;
  const y0 = y + h / 2 - ((arr.length - 1) * lh) / 2 + 5;
  return R(x, y, w, h, c) + arr.map((s, i) => T(x + w / 2, y0 + i * lh, s, tc)).join('');
};
const S = (id, q, choices, answer, explain) => ({ id, type: 'single', q, choices, answer, explain });
const M = (id, q, choices, answer, explain) => ({ id, type: 'multi', q, choices, answer, explain });
const Y = (id, q, statements, answer, explain) => ({ id, type: 'yesno', q, statements, answer, explain });
const O = (id, q, items, explain) => ({ id, type: 'order', q, items, explain });
const sec = (h, html) => ({ h, html });
const fig = (h, svgs, caption) => ({ h, svg: svgs, caption });
const co = (callout, html) => ({ callout, html });
const fc = (q, a) => ({ q, a });
module.exports = { R, T, L, A, svg, B, S, M, Y, O, sec, fig, co, fc };
// --- v2 ---
// boîte avec titre gras + sous-lignes petites
const BX = (x, y, w, h, title, subs, c = 'box') =>
  R(x, y, w, h, c) + T(x + w / 2, y + 22, title, 't tb tc') +
  (subs || []).map((s, i) => T(x + w / 2, y + 42 + i * 15, s, 'ts tc')).join('');
const tr = (q, a) => ({ try: { q, a } });
module.exports.BX = BX;
module.exports.tr = tr;

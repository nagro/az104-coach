// Helpers pour le module "net" (construction de SVG et de questions)
const svg = (w, h, label, body) =>
  `<svg viewBox='0 0 ${w} ${h}' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${label}'>${body}</svg>`;
const R = (x, y, w, h, c = 'box', rx = 6) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='${rx}' class='${c}'/>`;
const T = (x, y, s, c = 't') => `<text x='${x}' y='${y}' class='${c}'>${s}</text>`;
const Ln = (x1, y1, x2, y2, c = 'line') => `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' class='${c}'/>`;
const Ar = (x1, y1, x2, y2) => `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' class='arrow' marker-end='url(#arr)'/>`;

const single = (id, q, choices, answer, explain) => ({ id, type: 'single', q, choices, answer, explain });
const multi = (id, q, choices, answer, explain) => ({ id, type: 'multi', q, choices, answer, explain });
const yesno = (id, q, statements, answer, explain) => ({ id, type: 'yesno', q, statements, answer, explain });
const order = (id, q, items, explain) => ({ id, type: 'order', q, items, explain });
const fc = (q, a) => ({ q, a });

module.exports = { svg, R, T, Ln, Ar, single, multi, yesno, order, fc };

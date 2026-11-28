const q = (s) => s;
exports.svg = (h, label, body) => `<svg viewBox='0 0 640 ${h}' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${label}'>${body}</svg>`;
exports.T = (x, y, s, c = 't tc') => `<text x='${x}' y='${y}' class='${c}'>${s}</text>`;
exports.R = (x, y, w, h, c = 'box', rx = 8) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='${rx}' class='${c}'/>`;
exports.L = (x1, y1, x2, y2, c = 'line') => `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' class='${c}'/>`;
exports.A = (x1, y1, x2, y2, c = 'arrow') => `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' class='${c}' marker-end='url(#arr)'/>`;

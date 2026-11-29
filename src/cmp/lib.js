// helpers partagés cmp
exports.S = (label, h, body) => `<svg viewBox='0 0 680 ${h}' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${label}'>${body}</svg>`;
// numérote les lignes d'un bloc de code
exports.num = (txt) => txt.split('\n').map((l, i) => String(i + 1).padStart(2, '0') + '  ' + l).join('\n');

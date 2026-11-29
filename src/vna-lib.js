// Helpers pour le module vna
const svg = (w, h, label, body) =>
  `<svg viewBox='0 0 ${w} ${h}' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${label}'>${body}</svg>`;
const R = (c, x, y, w, h) => `<rect class='${c}' x='${x}' y='${y}' width='${w}' height='${h}' rx='6'/>`;
const T = (c, x, y, s) => `<text class='${c}' x='${x}' y='${y}'>${s}</text>`;
const L = (c, x1, y1, x2, y2, arrow) =>
  `<line class='${c}' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}'${arrow ? " marker-end='url(#arr)'" : ''}/>`;

// quiz
const S = (q, choices, answer, explain) => ({ type: 'single', q, choices, answer, explain });
const M = (q, choices, answer, explain) => ({ type: 'multi', q, choices, answer, explain });
const Y = (q, statements, answer, explain) => ({ type: 'yesno', q, statements, answer, explain });
const O = (q, items, explain) => ({ type: 'order', q, items, explain });

function lesson(id, base, quiz) {
  base.id = id;
  base.quiz = quiz.map((q, i) => Object.assign({ id: `${id}-q${i + 1}` }, q));
  return base;
}
const ref = {
  lab4: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_04-Implement_Virtual_Networking.html',
  lab5: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_05-Implement_Intersite_Connectivity.html',
  lab6: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_06-Implement_Network_Traffic_Management.html',
};
module.exports = { svg, R, T, L, S, M, Y, O, lesson, ref };

// --- helpers charte v2 ---
const rec = items => ({ callout: 'recap', html: `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` });
const retain = items => ({ callout: 'retain', html: `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` });
const tr = (q, a) => ({ try: { q, a } });
const sec = (h, html) => ({ h, html });
module.exports.rec = rec; module.exports.retain = retain; module.exports.tr = tr; module.exports.sec = sec;

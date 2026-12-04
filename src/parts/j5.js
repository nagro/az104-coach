
/* ================= widgets ================= */
const ip2n = s => { const p = s.trim().split('.'); if (p.length !== 4) return null; let n = 0; for (const x of p) { if (!/^\d{1,3}$/.test(x) || +x > 255) return null; n = n * 256 + (+x); } return n; };
const n2ip = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const maskOf = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
function parseCidr(s) { const m = String(s).trim().match(/^([\d.]+)\s*\/\s*(\d{1,2})$/); if (!m) return null; const ip = ip2n(m[1]), p = +m[2]; if (ip == null || p > 32) return null; return { ip: ip, p: p }; }
function cidrInfo(c) {
  const mask = maskOf(c.p), net = (c.ip & mask) >>> 0, total = Math.pow(2, 32 - c.p), bc = (net + total - 1) >>> 0;
  const classic = c.p >= 31 ? (c.p === 31 ? 2 : 1) : total - 2;
  return { mask: mask, net: net, total: total, bc: bc, first: c.p >= 31 ? net : net + 1, last: c.p >= 31 ? bc : bc - 1, classic: classic, azure: Math.max(0, total - 5) };
}
function bitsHtml(n, p) {
  let o = ''; for (let i = 0; i < 32; i++) { const b = (n >>> (31 - i)) & 1; o += '<span class="' + (i < p ? 'n' : 'hh') + '">' + b + '</span>' + (i % 8 === 7 && i < 31 ? '.' : ''); }
  return '<span class="oc">' + o + '</span>';
}
function widgetCidr(el) {
  const inp = h('input', { type: 'text', value: '10.1.0.0/22', 'aria-label': 'Adresse CIDR', placeholder: '10.1.0.0/22', autocapitalize: 'off', inputmode: 'text' }), out = h('div'), sub = h('div');
  const show = () => {
    out.replaceChildren(); sub.replaceChildren(); const c = parseCidr(inp.value);
    if (!c) { out.append(h('div', { class: 'msg' }, 'Saisis une adresse au format 10.1.0.0/22.')); return; }
    const i = cidrInfo(c), row = (k, v) => h('tr', null, h('th', null, k), h('td', { class: 'mono', html: v }));
    const res = [n2ip(i.net), n2ip((i.net + 1) >>> 0), n2ip((i.net + 2) >>> 0), n2ip((i.net + 3) >>> 0), n2ip(i.bc)];
    out.append(h('div', { class: 'tw' }, h('table', null,
      row('Réseau', n2ip(i.net) + '/' + c.p), row('Masque', n2ip(i.mask)), row('Masque binaire', bitsHtml(i.mask, c.p)), row('Adresse binaire', bitsHtml(c.ip, c.p)),
      row('Broadcast', n2ip(i.bc)), row('Première / dernière', n2ip(i.first) + ' → ' + n2ip(i.last)), row('Total d’adresses', String(i.total)),
      row('Utilisables (classique, −2)', String(i.classic)), row('Utilisables Azure (−5)', String(i.azure) + (c.p > 29 ? ' <span class="ko">(Azure impose /29 au plus petit)</span>' : '')))),
      h('p', { class: 'small mut' }, 'Bits colorés : partie réseau en bleu, partie hôte en ambre.'),
      h('details', null, h('summary', null, 'Les 5 adresses réservées par Azure'), h('ul', null, h('li', null, res[0] + ' : adresse réseau'), h('li', null, res[1] + ' : passerelle par défaut'), h('li', null, res[2] + ' et ' + res[3] + ' : DNS Azure'), h('li', null, res[4] + ' : broadcast'))));
    const n = h('input', { type: 'number', min: c.p + 1, max: 32, value: Math.min(32, c.p + 2), 'aria-label': 'Nouveau préfixe', style: 'width:90px' }), list = h('div');
    const split = () => {
      list.replaceChildren(); const q = +n.value; if (!(q > c.p && q <= 32)) { list.append(h('div', { class: 'msg' }, 'Le préfixe doit être entre /' + (c.p + 1) + ' et /32.')); return; }
      const cnt = Math.pow(2, q - c.p), size = Math.pow(2, 32 - q), lim = Math.min(cnt, 64);
      const ul = h('ul', { class: 'mono' }); for (let k = 0; k < lim; k++) ul.append(h('li', null, n2ip((i.net + k * size) >>> 0) + '/' + q));
      list.append(h('p', null, cnt + ' sous-réseau(x) /' + q + ' de ' + size + ' adresses chacun' + (cnt > lim ? ' (64 premiers affichés)' : '') + '.'), ul);
    };
    sub.append(h('div', { class: 'row' }, h('span', null, 'Découper en /'), n, h('button', { class: 'btn sec sm', type: 'button', onclick: split }, 'Découper')), list);
  };
  inp.addEventListener('input', show); show();
  el.append(h('h3', { style: 'margin-top:0' }, 'Calculatrice CIDR'), inp, h('div', { style: 'height:8px' }), out, sub);
}
function genSubnet() {
  const t = rnd(0, 5), A = () => rnd(10, 10) + '.' + rnd(0, 255) + '.' + rnd(0, 255) + '.';
  if (t === 0) { const p = rnd(16, 28); return { q: 'Combien d’adresses utilisables Azure dans un /' + p + ' ?', kind: 'num', ans: Math.pow(2, 32 - p) - 5, steps: ['Un /' + p + ' laisse 32 − ' + p + ' = ' + (32 - p) + ' bits d’hôte.', '2^' + (32 - p) + ' = ' + Math.pow(2, 32 - p) + ' adresses au total.', 'Azure en réserve 5 : ' + Math.pow(2, 32 - p) + ' − 5 = ' + (Math.pow(2, 32 - p) - 5) + '.'] }; }
  if (t === 1) {
    const p = rnd(17, 28), ip = A() + rnd(1, 254), c = { ip: ip2n(ip), p: p }, i = cidrInfo(c);
    return { q: 'À quel réseau appartient ' + ip + '/' + p + ' ? (adresse réseau)', kind: 'ip', ans: n2ip(i.net), steps: ['Masque /' + p + ' = ' + n2ip(i.mask) + '.', 'Taille du bloc : 2^' + (32 - p) + ' = ' + i.total + ' adresses.', 'On arrondit l’adresse vers le bas au multiple de ' + i.total + ' le plus proche (sur l’octet concerné).', 'Réseau : ' + n2ip(i.net) + '.'] };
  }
  if (t === 2) {
    const N = rnd(10, 1000); let p = 29; while (p > 8 && Math.pow(2, 32 - (p - 1)) - 5 >= N) p--;
    return { q: 'Quel est le plus petit préfixe (le plus grand /n) pour héberger ' + N + ' VM dans un subnet Azure ?', kind: 'prefix', ans: p, steps: ['Il faut ' + N + ' + 5 réservées = ' + (N + 5) + ' adresses minimum.', 'Plus petite puissance de 2 ≥ ' + (N + 5) + ' : ' + Math.pow(2, 32 - p) + ' (2^' + (32 - p) + ').', 'Préfixe = 32 − ' + (32 - p) + ' = /' + p + '.'] };
  }
  if (t === 3) {
    const p1 = rnd(20, 25), a = { ip: ip2n(A() + '0'), p: p1 }; a.ip = (a.ip & maskOf(p1)) >>> 0; const ai = cidrInfo(a), mode = rnd(0, 2); let b;
    if (mode === 0) { const p2 = p1 + rnd(1, 3); b = { ip: (ai.net + rnd(0, Math.pow(2, p2 - p1) - 1) * Math.pow(2, 32 - p2)) >>> 0, p: p2 }; }
    else if (mode === 1) { b = { ip: (ai.net + ai.total) >>> 0, p: p1 }; }
    else { b = { ip: (ai.net + ai.total * rnd(2, 4)) >>> 0, p: p1 + rnd(0, 2) }; }
    const bi = cidrInfo(b), ov = ai.net <= bi.bc && bi.net <= ai.bc;
    return { q: 'Ces deux plages se chevauchent-elles ? ' + n2ip(ai.net) + '/' + a.p + ' et ' + n2ip(bi.net) + '/' + b.p, kind: 'yn', ans: ov, steps: ['Plage 1 : ' + n2ip(ai.net) + ' → ' + n2ip(ai.bc) + '.', 'Plage 2 : ' + n2ip(bi.net) + ' → ' + n2ip(bi.bc) + '.', ov ? 'Elles partagent des adresses : oui, chevauchement (le peering serait refusé).' : 'Aucune adresse commune : non.'] };
  }
  if (t === 4) { const p = rnd(9, 30); return { q: 'Quel est le masque décimal d’un /' + p + ' ?', kind: 'ip', ans: n2ip(maskOf(p)), steps: ['/' + p + ' = ' + p + ' bits à 1 puis ' + (32 - p) + ' bits à 0.', 'Octet par octet : 8 bits à 1 = 255, sinon 256 − 2^(bits à 0 dans l’octet).', 'Résultat : ' + n2ip(maskOf(p)) + '.'] }; }
  const q = rnd(25, 30), p = rnd(20, 24); return { q: 'Combien de sous-réseaux /' + q + ' tiennent dans un /' + p + ' ?', kind: 'num', ans: Math.pow(2, q - p), steps: ['Différence de préfixe : ' + q + ' − ' + p + ' = ' + (q - p) + '.', 'Chaque bit supplémentaire double le nombre : 2^' + (q - p) + ' = ' + Math.pow(2, q - p) + '.'] };
}
function widgetTrainer(el) {
  let cur = null, good = 0, tot = 0;
  const box = h('div'), score = h('div', { class: 'small mut' });
  const next = () => {
    cur = genSubnet(); box.replaceChildren(); score.textContent = 'Score de session : ' + good + ' / ' + tot;
    const fb = h('div'), done = ans => {
      const ok = cur.kind === 'yn' ? ans === cur.ans : cur.kind === 'ip' ? String(ans).trim() === cur.ans : cur.kind === 'prefix' ? +String(ans).replace('/', '') === cur.ans : +String(ans).trim() === cur.ans;
      tot++; if (ok) good++; score.textContent = 'Score de session : ' + good + ' / ' + tot;
      fb.replaceChildren(h('div', { class: 'msg ' + (ok ? 'ok' : 'ko') }, ok ? 'Correct.' : 'Réponse attendue : ' + (cur.kind === 'yn' ? (cur.ans ? 'Oui' : 'Non') : cur.kind === 'prefix' ? '/' + cur.ans : cur.ans)), h('ol', null, cur.steps.map(s => h('li', null, s))), h('button', { class: 'btn', type: 'button', onclick: next }, 'Exercice suivant'));
      box.querySelectorAll('input,button.ans').forEach(x => x.disabled = true);
    };
    box.append(h('p', { style: 'font-weight:600' }, cur.q));
    if (cur.kind === 'yn') box.append(h('div', { class: 'row' }, h('button', { class: 'btn sec ans', type: 'button', onclick: () => done(true) }, 'Oui'), h('button', { class: 'btn sec ans', type: 'button', onclick: () => done(false) }, 'Non')));
    else { const i = h('input', { type: 'text', 'aria-label': 'Ta réponse', autocapitalize: 'off' }); i.addEventListener('keydown', e => { if (e.key === 'Enter' && !i.disabled) done(i.value); }); box.append(i, h('div', { style: 'height:8px' }), h('button', { class: 'btn ans', type: 'button', onclick: () => done(i.value) }, 'Valider')); }
    box.append(fb);
  };
  el.append(h('h3', { style: 'margin-top:0' }, 'Entraîneur de sous-réseaux'), score, box); next();
}
const SCOPE = [
  { id: 'root', n: 'Tenant Root Group (management group racine)', k: 'MG', c: [
    { id: 'mgp', n: 'MG-Production', k: 'MG', c: [{ id: 'sp', n: 'Sub-Prod', k: 'Subscription', c: [
      { id: 'rga', n: 'rg-app', k: 'Resource Group', c: [{ id: 'vm1', n: 'vm-web01', k: 'Ressource', c: [] }] },
      { id: 'rgd', n: 'rg-data', k: 'Resource Group', c: [{ id: 'st1', n: 'stlogs001', k: 'Ressource', c: [] }] }] }] },
    { id: 'mgd', n: 'MG-Dev', k: 'MG', c: [{ id: 'sd', n: 'Sub-Dev', k: 'Subscription', c: [
      { id: 'rgt', n: 'rg-test', k: 'Resource Group', c: [{ id: 'vm2', n: 'vm-test', k: 'Ressource', c: [] }] }] }] }] }
];
function widgetScope(el) {
  const sel = { role: 'mgp', policy: 'rga' }; let mode = 'role';
  const parent = {}, byId = {}; (function w(n, p) { byId[n.id] = n; parent[n.id] = p; n.c.forEach(c => w(c, n.id)); })(SCOPE[0], null);
  const inherits = (id, src) => { let x = id; while (x) { if (x === src) return true; x = parent[x]; } return false; };
  const tree = h('div', { class: 'tree' }), txt = h('div');
  const draw = () => {
    tree.replaceChildren(); txt.replaceChildren();
    const node = (n, host) => {
      const isRole = inherits(n.id, sel.role), isPol = inherits(n.id, sel.policy);
      const cls = 'nodebtn' + (n.id === sel.role ? ' src' : isRole ? ' inh' : '') + (n.id === sel.policy ? ' psrc' : isPol && n.id !== sel.role ? ' pinh' : '');
      const tags = []; if (isRole) tags.push(n.id === sel.role ? 'Rôle : attribué ici' : 'Rôle : hérité'); if (isPol) tags.push(n.id === sel.policy ? 'Policy : assignée ici' : 'Policy : héritée');
      host.append(h('button', { type: 'button', class: cls, onclick: () => { sel[mode] = n.id; draw(); } }, h('span', { class: 'sp' }, h('b', null, n.n), h('span', { class: 'small', style: 'display:block' }, n.k + (tags.length ? ' · ' + tags.join(' · ') : ''))), n.id === sel[mode] ? ico('check', true) : null));
      if (n.c.length) { const lv = h('div', { class: 'lv' }); n.c.forEach(c => node(c, lv)); host.append(lv); }
    };
    node(SCOPE[0], tree);
    const r = byId[sel.role], p = byId[sel.policy];
    txt.append(h('div', { class: 'callout tip' }, h('div', { class: 'ct' }, 'Rôle RBAC au scope « ' + r.n + ' »'), 'S’applique à ce scope et à tout ce qui est en dessous (en bleu). Jamais vers le haut : un rôle donné sur un Resource Group ne donne rien sur la Subscription.'),
      h('div', { class: 'callout aws' }, h('div', { class: 'ct' }, 'Azure Policy au scope « ' + p.n + ' »'), 'Évaluée pour toutes les ressources sous ce scope (en ambre). Une exclusion peut retirer un sous-scope. Une policy Deny bloque la création, Audit se contente de signaler.'),
      h('p', { class: 'small mut' }, 'Un verrou (lock) hérite de la même façon, et le plus restrictif gagne. Côté AWS : proche des SCP d’AWS Organizations pour la Policy, et des policies IAM pour le RBAC.'));
  };
  const tabs = h('div', { class: 'tabs' }, [['role', 'Choisir le scope du rôle'], ['policy', 'Choisir le scope de la Policy']].map(t => h('button', { type: 'button', class: mode === t[0] ? 'on' : '', onclick: e => { mode = t[0]; tabs.querySelectorAll('button').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, t[1])));
  el.append(h('h3', { style: 'margin-top:0' }, 'Explorateur de scopes'), h('p', { class: 'small mut' }, 'Touche un nœud pour y placer le rôle ou la policy, selon l’onglet.'), tabs, tree, txt); draw();
}
function widgetBinary(el) {
  let v = 0; const bits = [], sw = h('div', { class: 'sw', role: 'group', 'aria-label': 'Huit bits' }), dec = h('input', { type: 'number', min: 0, max: 255, value: 0, 'aria-label': 'Valeur décimale', style: 'width:110px' }), msg = h('div', { class: 'msg', hidden: true }); let target = null;
  for (let i = 7; i >= 0; i--) { const b = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { v ^= (1 << i); upd(); } }, h('span', null, 0), h('small', null, 1 << i)); bits[i] = b; sw.append(b); }
  const upd = () => { bits.forEach((b, i) => { const on = (v >> i) & 1; b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', !!on); b.firstChild.textContent = on; }); dec.value = v; bin.textContent = v.toString(2).padStart(8, '0'); };
  const bin = h('code', null, '00000000');
  dec.addEventListener('input', () => { const x = +dec.value; if (x >= 0 && x <= 255 && dec.value !== '') { v = x | 0; upd(); dec.value = dec.value; } });
  const chal = h('button', { class: 'btn sec', type: 'button', onclick: () => { target = rnd(0, 255); v = 0; upd(); msg.hidden = false; msg.textContent = 'Défi : règle les interrupteurs pour représenter ' + target + '.'; } }, 'Défi aléatoire');
  const chk = h('button', { class: 'btn sec', type: 'button', onclick: () => { if (target == null) { msg.hidden = false; msg.textContent = 'Lance d’abord un défi.'; return; } msg.textContent = v === target ? 'Bravo, ' + target + ' = ' + target.toString(2).padStart(8, '0') + '.' : 'Pas encore : tu as ' + v + ', il faut ' + target + '.'; } }, 'Vérifier');
  el.append(h('h3', { style: 'margin-top:0' }, 'Convertisseur binaire'), sw, h('div', { class: 'row', style: 'margin-top:10px' }, h('label', null, 'Décimal ', dec), h('span', null, 'Binaire ', bin)), h('div', { class: 'row', style: 'margin-top:8px' }, chal, chk), msg); upd();
}
const WIDGETS = { cidr: widgetCidr, 'subnet-trainer': widgetTrainer, scope: widgetScope, binary: widgetBinary };
function mountWidget(name, el) { const f = WIDGETS[name]; if (f) f(el); else el.append(h('div', { class: 'msg' }, 'Widget inconnu : ' + name)); }
let toolTab = 'cidr';
VIEWS.tools = function (m) {
  m.append(head('Outils', 'Calculatrices et simulateurs pour les notions qui piègent le plus.'));
  const tabs = h('div', { class: 'tabs' }), body = h('div', { class: 'card' });
  const draw = () => { body.replaceChildren(); mountWidget(toolTab, body); tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === toolTab)); };
  [['cidr', 'CIDR'], ['subnet-trainer', 'Entraînement'], ['scope', 'Scopes'], ['binary', 'Binaire']].forEach(t => tabs.append(h('button', { type: 'button', 'data-t': t[0], onclick: () => { toolTab = t[0]; draw(); } }, t[1])));
  m.append(tabs, body); draw();
};

/* ================= méthode ================= */
const METHOD = [
  { t: 'Mode concentré et mode diffus', tip: 'Alterne : 20 min de concentration, puis 5 min à regarder ailleurs. Le cerveau consolide pendant la pause.', p: 'Le mode concentré sert à attaquer un problème précis. Le mode diffus travaille en arrière-plan quand tu relâches : marche, douche, regard par la fenêtre. Quand tu bloques sur un concept, arrête-toi et reviens plus tard : la solution apparaît souvent.', app: 'Le Bloc focus (Aujourd’hui) alterne bloc concentré et pause diffuse.' },
  { t: 'Le chunking', tip: 'Un chunk, c’est une idée maîtresse que tu sais expliquer. Construis-les un par un, puis relie-les.', p: 'Un chunk est un paquet d’informations relié par le sens. Pour le former : concentre-toi, comprends l’idée de base, puis exerce-toi pour la rendre automatique, et enfin vois dans quel contexte elle s’applique. Ne mémorise pas des listes isolées.', app: 'Chaque leçon est découpée en parties de 10 à 15 minutes, avec un sommaire et une pause entre les parties.' },
  { t: 'Le Pomodoro adapté', tip: 'Lance un bloc et ne vise que le processus : 20 minutes de travail, pas « finir le chapitre ».', p: 'Travaille 20 minutes sans interruption (téléphone loin), puis 5 minutes de vraie pause. Après trois blocs, fais une pause plus longue de 15 minutes. Le minuteur transforme une montagne en petites étapes.', app: 'Bloc focus : le temps de concentration est ajouté à ton activité du jour.' },
  { t: 'Le rappel actif', tip: 'Ferme le cours et écris ce dont tu te souviens. Relire donne une fausse impression de maîtrise.', p: 'Se tester est bien plus efficace que relire. L’effort de récupérer l’information est ce qui la grave. Même rater une réponse aide, tant que tu regardes ensuite la bonne.', app: 'Bloc « Rappel actif » de chaque leçon, puis quiz avec feedback immédiat.' },
  { t: 'La répétition espacée', tip: 'Mieux vaut 10 minutes par jour sur 10 jours que 100 minutes la veille.', p: 'Revoir une information juste avant de l’oublier, à intervalles croissants, la fait passer en mémoire longue. Une carte réussie passe à la boîte suivante, une carte ratée revient demain.', app: 'Écran Révisions : boîtes de Leitner à 1, 2, 4, 7, 12 et 20 jours.' },
  { t: 'L’interleaving', tip: 'Mélange les sujets : stockage, réseau, identité dans la même séance. C’est dur, donc efficace.', p: 'Enchaîner des problèmes de types différents t’oblige à choisir la bonne méthode, comme à l’examen où les questions ne sont pas rangées par thème. La séance paraît plus difficile mais la rétention est meilleure.', app: 'Défi du jour et révisions interleavées mélangent les domaines.' },
  { t: 'Les illusions de compétence', tip: 'Si c’est facile à relire, ça ne veut pas dire que c’est su. Teste-toi pour le savoir.', p: 'Surligner, relire et reconnaître une réponse donnent le sentiment de savoir. L’examen demande de produire la réponse. Compare ta confiance à tes résultats réels pour calibrer ton jugement.', app: 'Choix « Sûr / Hésitant / Au hasard » avant chaque réponse et page Statistiques de calibration.' },
  { t: 'La technique Feynman', tip: 'Explique le concept à voix haute comme à un enfant. Là où tu bloques, tu n’as pas compris.', p: 'Choisis un concept, explique-le simplement avec tes mots, repère les trous, retourne au cours pour les combler, puis simplifie encore. Si tu dois réciter du jargon, tu n’as pas encore compris.', app: 'Bouton « Teste mon explication (Feynman) » du tuteur dans chaque leçon.' },
  { t: 'Le palais de mémoire', tip: 'Accroche des listes à des lieux que tu connais : ta maison, ton trajet.', p: 'Exemple : les 6 redondances de stockage, dans l’ordre. Imagine ta maison. Devant la porte, LRS : trois copies dans une seule pièce (un datacenter). Dans l’entrée, ZRS : copies dans trois pièces séparées (zones). Au salon, GRS : une copie dans une autre ville. À la cuisine, GZRS : zones, plus une autre ville. À la chambre, RA-GRS : tu as le droit de lire la copie de l’autre ville. Dans la salle de bain, RA-GZRS : zones, autre ville, et lecture permise. Parcours la maison dans ta tête : l’ordre vient tout seul.', app: 'Les flashcards de stockage reviennent en révision espacée pour fixer ces listes.' },
  { t: 'Sommeil et sport', tip: 'Dors avant l’examen : la mémoire se consolide la nuit. Marche 20 minutes si tu bloques.', p: 'Pendant le sommeil, le cerveau trie et renforce ce que tu as appris, et élimine les toxines accumulées. L’activité physique améliore l’attention et la mémoire. Réviser tard en sacrifiant le sommeil est contre-productif.', app: 'La veille de l’examen (jour 25), le plan est léger : révision ciblée, pas de bachotage.' },
  { t: 'La procrastination', tip: 'Ne te dis pas « je dois finir ». Dis « je fais un bloc de 20 minutes ». Commencer suffit.', p: 'Penser à la tâche déplaisante active une zone de la douleur. Elle disparaît quand tu commences. Concentre-toi sur le processus (un bloc, un petit pas) et pas sur le produit (finir). Prépare ton environnement la veille.', app: 'Objectif quotidien en minutes, série de jours actifs et Bloc focus.' },
  { t: 'Technique d’examen', tip: 'Parcours d’abord, commence par ce que tu maîtrises ou, si tu bloques, passe et reviens.', p: 'Face à un problème difficile, bascule volontairement entre le mode concentré et le mode diffus : lis la question, laisse-la de côté, traite une question facile, reviens. Marque les questions difficiles pour la revue. Lis les dernières lignes d’abord (« la solution la moins coûteuse », « le moins d’effort administratif ») car elles déterminent la réponse.', app: 'Examen blanc avec marquage pour revue et navigation libre.' },
  { t: 'Gestion du temps à l’examen AZ-104', tip: 'Vise environ 2 minutes par question et ne reste pas bloqué : marque et passe.', p: 'L’examen compte environ 40 à 60 questions pour une durée voisine de 100 minutes (vérifie les chiffres sur la page officielle de l’examen). Certaines sections, comme les études de cas, ne permettent pas de revenir en arrière : réponds-y avec soin avant de valider. Garde 10 minutes pour la revue finale. Une question à choix sans réponse compte comme fausse : réponds toujours.', app: 'Mode examen blanc complet (50 questions, 100 minutes) et court (20 questions, 40 minutes).' }
];
const TIMEBOX = [
  { t: 'Des blocs courts de 20 minutes', p: 'Au-delà de 20 à 30 minutes, l’attention baisse, surtout après une longue pause d’études. Un bloc court est plus facile à démarrer et à tenir. C’est le Pomodoro adapté : 20 minutes de travail, 5 minutes de pause, et une pause longue de 15 minutes après 3 blocs.', app: 'Le Bloc focus de l’écran Aujourd’hui (durée réglable dans Préférences, Mon rythme).' },
  { t: 'Commencer petit : la règle des 2 minutes', p: 'Le plus dur est de commencer. Promets-toi seulement d’ouvrir la partie 1 pendant 2 minutes. Une fois lancé, le cerveau continue presque toujours. Si tu t’arrêtes après 2 minutes, ce n’est pas grave : tu as gardé l’habitude.', app: 'Le bouton « Commencer » de « Ta prochaine étape » ouvre directement la bonne partie.' },
  { t: 'Écrire son intention avant le bloc', p: 'Avant de lancer le minuteur, écris en une phrase ce que tu vas faire : « je lis la partie 2 sur les sous-réseaux ». Une intention précise évite de se demander quoi faire et de partir sur autre chose.', app: 'L’écran d’intention du Bloc focus : « Pendant ce bloc, je vais : … », pré-rempli avec le titre de la partie.' },
  { t: 'Préparer son environnement', p: 'Mets le téléphone dans une autre pièce ou en mode silencieux, ferme les onglets inutiles et garde un seul onglet ouvert. Chaque notification coûte plusieurs minutes pour retrouver sa concentration. Une bouteille d’eau à portée de main évite de se lever.', app: 'La case « Téléphone en mode silencieux / notifications coupées » avant chaque bloc.' },
  { t: 'Une pause vraiment hors écran', p: 'Pendant la pause, ne regarde pas ton téléphone : marche, bois un verre d’eau, regarde par la fenêtre. C’est le mode diffus : ton cerveau range ce que tu viens d’apprendre. Une pause passée sur un écran ne repose pas.', app: 'Le message de pause après chaque bloc, avec un compte à rebours de 5 ou 15 minutes.' },
  { t: 'Ne pas étudier fatigué', p: 'Après 22 h, ou quand tu es épuisé, ce que tu lis ne se grave presque pas. Un bloc frais le matin vaut mieux que trois blocs épuisés le soir. Se coucher à l’heure aide la mémoire plus que 30 minutes de plus.', app: 'Le plan est glissant : tu ne perds rien en reportant à demain, ta prochaine étape t’attend.' },
  { t: 'Se concentrer sur le processus, pas sur le produit', p: 'Se dire « je dois finir le module » écrase. Se dire « je fais 2 blocs aujourd’hui » est atteignable. Compte ce que tu contrôles : les blocs faits, pas le chemin qui reste.', app: 'Le compteur « Blocs focus : 2 · 40 min » sur l’écran Aujourd’hui.' },
  { t: 'Garder une trace visible', p: 'Voir une chaîne de jours où tu as fait au moins un bloc motive plus qu’une grande to-do list. Ne casse pas la chaîne : un petit bloc suffit les jours difficiles.', app: 'Le compteur de jours actifs d’affilée et la grille d’activité dans Statistiques.' },
  { t: 'Une micro-révision le matin', p: 'Dès le réveil ou dans les transports, passe 5 cartes de révision. C’est court, ça réveille la mémoire de la veille et ça lance la journée sur une petite victoire.', app: 'L’écran Révisions : une session de 5 cartes suffit, tu peux t’arrêter quand tu veux.' }
];
VIEWS.method = function (m) {
  m.append(head('Apprendre à apprendre', 'Ce n’est pas du temps passé qui fait réussir, c’est la façon d’étudier.'));
  const one = (x, o) => h('details', { class: 'card', style: 'margin-bottom:8px', open: o }, h('summary', null, x.t), h('p', null, x.p), h('p', { class: 'small' }, h('b', null, 'Dans l’app : '), x.app));
  m.append(h('h2', null, 'Tenir sa concentration (timeboxing)'), h('p', { class: 'mut' }, 'Des méthodes simples pour travailler par petits blocs, même quand on est fatigué.'));
  TIMEBOX.forEach((x, i) => m.append(one(x, i < 1)));
  m.append(h('h2', null, 'Les principes d’apprentissage'));
  METHOD.forEach(x => m.append(one(x, false)));
};

/* ================= préférences ================= */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; const b = $('#install-btn'); if (b) b.hidden = false; });
function themeApply(v) { const r = document.documentElement; if (v === 'light' || v === 'dark') r.setAttribute('data-theme', v); else r.removeAttribute('data-theme'); }
VIEWS.prefs = function (m) {
  m.append(head('Préférences'));
  const sec = (t, ...k) => m.append(h('div', { class: 'card', style: 'margin-bottom:12px' }, h('h2', { style: 'margin-top:0' }, t), ...k));
  // rythme
  const sel = (vals, cur, lab) => { const v = vals.indexOf(cur) >= 0 ? vals : vals.concat([cur]).sort((a, b) => a - b); return h('select', { 'aria-label': lab }, v.map(x => h('option', { value: x, selected: x === cur }, String(x)))); };
  const d2 = h('input', { type: 'date', value: S.examDate, 'aria-label': 'Date de l’examen' }), gSel = sel([20, 30, 45, 60], S.dailyGoalMin, 'Minutes par jour'), wSel = sel([3, 4, 5, 6, 7], S.daysPerWeek, 'Jours d’étude par semaine'), fSel = sel([15, 20, 25], focusMin(), 'Durée d’un bloc focus');
  const rmsg = h('div', { class: 'msg', hidden: true, role: 'status' });
  const saveRhythm = () => { if (d2.value) S.examDate = d2.value; S.dailyGoalMin = +gSel.value; S.daysPerWeek = +wSel.value; S.focusMin = +fSel.value; commit(); };
  const rcard = h('div', { class: 'card', id: 'rythme', style: 'margin-bottom:12px' }, h('h2', { style: 'margin-top:0' }, 'Mon rythme'),
    h('label', { class: 'lbl' }, 'Date de l’examen'), d2, h('label', { class: 'lbl' }, 'Minutes par jour'), gSel, h('label', { class: 'lbl' }, 'Jours d’étude par semaine'), wSel, h('label', { class: 'lbl' }, 'Durée d’un bloc focus (minutes)'), fSel,
    h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn', type: 'button', onclick: () => { saveRhythm(); toast('Enregistré'); } }, 'Enregistrer'),
      h('button', { class: 'btn sec', type: 'button', onclick: () => { saveRhythm(); rmsg.hidden = false; rmsg.textContent = projMessage(projection()); } }, 'Recalculer')), rmsg);
  m.append(rcard);
  if (PREFS_FOCUS === 'rythme') { PREFS_FOCUS = null; setTimeout(() => { try { rcard.scrollIntoView({ block: 'start' }); } catch (e) { } }, 0); }
  // theme
  const cur = lsGet(LS_THEME) || 'system';
  const tb = h('div', { class: 'tabs' }, [['system', 'Système'], ['light', 'Clair'], ['dark', 'Sombre']].map(t => h('button', { type: 'button', class: cur === t[0] ? 'on' : '', onclick: e => { lsSet(LS_THEME, t[0]); themeApply(t[0]); tb.querySelectorAll('button').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, t[1])));
  sec('Thème', tb);
  // sync
  const gc = ghCfg(), own = h('input', { type: 'text', value: gc.owner || '', autocapitalize: 'off', 'aria-label': 'Propriétaire GitHub' }), repo = h('input', { type: 'text', value: gc.repo || 'az104-progress', autocapitalize: 'off', 'aria-label': 'Dépôt' }), tok = h('input', { type: 'password', value: gc.token || '', autocomplete: 'off', 'aria-label': 'Jeton GitHub' }), res = h('div', { class: 'msg', hidden: true, role: 'status' });
  const readCfg = () => ({ owner: own.value.trim(), repo: repo.value.trim() || 'az104-progress', token: tok.value.trim() });
  const say = t => { res.hidden = false; res.textContent = t; };
  const stText = provider === 'claude' ? 'Synchronisation automatique via ton compte Claude.' : provider === 'github' ? 'Synchronisation via GitHub.' : 'Local uniquement : ta progression reste sur cet appareil.';
  sec('Synchronisation', h('p', { class: 'small' }, 'Fournisseur actuel : ', h('b', null, provider === 'claude' ? 'Claude' : provider === 'github' ? 'GitHub' : 'Local'), '. ', stText),
    provider === 'claude' ? h('p', { class: 'small mut' }, 'Rien à configurer ici.') : h('div', null,
      h('details', null, h('summary', null, 'Guide : créer le dépôt privé et le jeton'), h('ol', { class: 'small' },
        h('li', null, 'Sur GitHub, crée un nouveau dépôt ', h('b', null, 'privé'), ' nommé az104-progress (même vide).'),
        h('li', null, 'Ouvre ', h('a', { href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noopener' }, 'la page de création de jeton fine-grained'), '.'),
        h('li', null, 'Nom : az104-coach. Expiration : après ton examen. Repository access : « Only select repositories », choisis az104-progress uniquement.'),
        h('li', null, 'Repository permissions : Contents = Read and write. Aucune autre permission.'),
        h('li', null, 'Clique « Generate token », copie le jeton (il commence par github_pat_) et colle-le ci-dessous.'),
        h('li', null, 'Renseigne ton nom d’utilisateur GitHub, puis « Tester la connexion », puis « Enregistrer ». Refais la même chose sur tes autres appareils.'))),
      h('label', { class: 'lbl' }, 'Propriétaire (utilisateur GitHub)'), own, h('label', { class: 'lbl' }, 'Dépôt privé'), repo, h('label', { class: 'lbl' }, 'Jeton fine-grained (Contents read/write)'), tok,
      h('p', { class: 'small mut' }, 'Le jeton est conservé dans ce navigateur uniquement (localStorage), jamais dans les données synchronisées.'),
      h('div', { class: 'row' },
        h('button', { class: 'btn sec', type: 'button', onclick: async () => { say('Test en cours…'); say(await ghTest(readCfg())); } }, 'Tester la connexion'),
        h('button', { class: 'btn', type: 'button', onclick: async () => { const c = readCfg(); if (!c.owner || !c.token) { say('Renseigne le propriétaire et le jeton.'); return; } lsSet(LS_GH, JSON.stringify(c)); say('Enregistré.'); await reinitSync(); say('Enregistré. État : ' + $('#pill').textContent); } }, 'Enregistrer'),
        h('button', { class: 'btn sec', type: 'button', onclick: () => { try { localStorage.removeItem(LS_GH); } catch (e) { } provider = 'local'; clearInterval(pollTimer); setSync('local'); say('Synchronisation GitHub désactivée.'); } }, 'Désactiver'))),
    provider !== 'local' ? h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn sec', type: 'button', onclick: async () => { await syncNow(); say($('#pill').textContent); } }, 'Synchroniser maintenant')) : null, res);
  // tutor
  const tc = tutorCfg(), tmsg = h('div', { class: 'msg', hidden: true, role: 'status' }), tsay = t => { tmsg.hidden = false; tmsg.textContent = t; };
  const provSel = h('select', { 'aria-label': 'Fournisseur' }, [['anthropic', 'Anthropic']].concat(TUTOR_PRESETS.map(p => [p[0], p[1]])).map(o => h('option', { value: o[0], selected: tc.provider === o[0] }, o[1])));
  const tkey = h('input', { type: 'password', autocomplete: 'off', 'aria-label': 'Clé API' }), tbase = h('input', { type: 'text', autocapitalize: 'off', 'aria-label': 'URL de base', placeholder: 'http://localhost:11434/v1', value: tc.base || '' });
  const tmodel = h('input', { type: 'text', autocapitalize: 'off', 'aria-label': 'Modèle', list: 'tutor-models', value: tc.model || '' }), dl = h('datalist', { id: 'tutor-models' });
  const baseRow = h('div'), anthModels = ['claude-haiku-5-5', 'claude-sonnet-5-5'];
  const curProv = () => provSel.value, curCfg = () => ({ provider: curProv(), base: tbase.value.trim(), model: tmodel.value.trim() });
  const syncProv = () => {
    const p = curProv(); tkey.value = tutorKey(p); tkey.placeholder = p === 'anthropic' ? 'sk-ant-…' : 'Clé API'; baseRow.hidden = p !== 'custom';
    dl.replaceChildren(...(p === 'anthropic' ? anthModels : []).map(x => h('option', { value: x })));
    const pr = TUTOR_PRESETS.find(x => x[0] === p); baseInfo.textContent = p === 'anthropic' ? 'API : api.anthropic.com' : p === 'custom' || !pr ? '' : 'URL de base : ' + pr[2];
    if (p === 'anthropic' && !tmodel.value) tmodel.value = 'claude-haiku-5-5';
  };
  const baseInfo = h('p', { class: 'small mut', style: 'margin:4px 0' });
  baseRow.append(h('label', { class: 'lbl' }, 'URL de base (compatible OpenAI, ex. Ollama local)'), tbase);
  provSel.addEventListener('change', () => { tmodel.value = provSel.value === 'anthropic' ? 'claude-haiku-5-5' : ''; syncProv(); });
  const saveTutor = () => { const c = curCfg(); lsSet(LS_TUTOR, JSON.stringify(c)); if (tkey.value.trim()) lsSet(LS_KEY_PREFIX + c.provider, tkey.value.trim()); else try { localStorage.removeItem(LS_KEY_PREFIX + c.provider); } catch (e) { } if (c.provider === 'anthropic') { lsSet(LS_MODEL, c.model); if (tkey.value.trim()) lsSet(LS_API, tkey.value.trim()); } };
  sec('Tuteur IA', h('p', { class: 'small' }, SAMPLE ? 'Sur claude.ai, le tuteur utilise ton compte Claude (aucune clé nécessaire). Le réglage ci-dessous sert hors de claude.ai.' : 'Hors de claude.ai, le tuteur appelle directement le fournisseur de ton choix avec ta clé.'),
    h('div', { class: 'msg' }, 'La clé reste sur cet appareil (localStorage) et l’appel part directement de ton navigateur vers le fournisseur. Utilise une clé dédiée avec une limite de dépense, et ne l’active pas sur un appareil partagé. Certains fournisseurs ont une offre gratuite limitée (Google AI Studio, modèles gratuits d’OpenRouter) : vérifie leurs conditions actuelles.'),
    h('label', { class: 'lbl' }, 'Fournisseur'), provSel, baseInfo, baseRow, h('label', { class: 'lbl' }, 'Clé API'), tkey, h('label', { class: 'lbl' }, 'Modèle (texte libre)'), tmodel, dl,
    h('div', { class: 'row', style: 'margin-top:10px' },
      h('button', { class: 'btn', type: 'button', onclick: () => { saveTutor(); toast('Enregistré'); } }, 'Enregistrer'),
      h('button', { class: 'btn sec', type: 'button', onclick: async () => {
        const c = curCfg(); if (c.provider === 'anthropic') { tsay('La liste des modèles est disponible pour les fournisseurs compatibles OpenAI.'); return; }
        saveTutor(); tsay('Chargement…');
        try { const ids = await tutorModels(c); dl.replaceChildren(...ids.map(x => h('option', { value: x }))); tsay(ids.length + ' modèle(s) trouvé(s) : choisis dans le champ Modèle.'); }
        catch (e) { tsay('Impossible de lister les modèles : ' + tutorErrMsg(e)); }
      } }, 'Lister les modèles'),
      h('button', { class: 'btn sec', type: 'button', onclick: async () => {
        saveTutor(); tsay('Test en cours…'); let last = '';
        try { const t = await tutorAsk('Réponds juste OK', u => { last = u.text; }, undefined); tsay('Réponse : ' + (t || last || '(vide)')); }
        catch (e) { tsay('Le test n’a pas abouti : ' + tutorErrMsg(e)); }
      } }, 'Tester'),
      h('button', { class: 'btn sec', type: 'button', onclick: () => { try { localStorage.removeItem(LS_KEY_PREFIX + curProv()); if (curProv() === 'anthropic') localStorage.removeItem(LS_API); } catch (e) { } tkey.value = ''; toast('Clé supprimée'); } }, 'Supprimer la clé')), tmsg);
  syncProv();
  // install
  const ib = h('button', { class: 'btn', id: 'install-btn', type: 'button', hidden: !deferredInstall, onclick: async () => { if (!deferredInstall) return; deferredInstall.prompt(); try { await deferredInstall.userChoice; } catch (e) { } deferredInstall = null; ib.hidden = true; } }, 'Installer l’app');
  sec('Installation', h('p', { class: 'small' }, 'Installe l’app sur ton téléphone pour l’ouvrir comme une application, même hors ligne (quand elle est hébergée en HTTPS).'), ib, h('p', { class: 'small mut' }, 'Sur iPhone / iPad (Safari) : Partager → Sur l’écran d’accueil.'));
  // backup
  const out = h('div'), imp = h('textarea', { 'aria-label': 'Coller pour restaurer', placeholder: 'Colle ici ta progression exportée…' }), imsg = h('div', { class: 'msg', hidden: true });
  sec('Sauvegarde manuelle', h('div', { class: 'row' }, h('button', { class: 'btn sec', type: 'button', onclick: async () => { const ok = await copyText(JSON.stringify(S), out); toast(ok ? 'Progression copiée' : 'Copie automatique impossible : sélectionne le texte'); } }, ico('copy', true), 'Copier ma progression')), out,
    h('label', { class: 'lbl' }, 'Coller pour restaurer'), imp, imsg,
    h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn sec', type: 'button', onclick: () => {
      try { const o = JSON.parse(imp.value); if (!o || o.v !== 1) throw new Error('format'); S = normalize(o); S.onboarded = true; commit(); imsg.hidden = false; imsg.textContent = 'Progression restaurée.'; }
      catch (e) { imsg.hidden = false; imsg.textContent = 'Texte invalide : ' + e.message; }
    } }, 'Restaurer')));
  // reset
  const rz = h('div');
  const ask = () => rz.replaceChildren(h('p', { class: 'ko' }, 'Tout effacer (progression, cartes, examens) ? Action irréversible.'), h('div', { class: 'row' }, h('button', { class: 'btn bad', type: 'button', onclick: () => { const g2 = { startDate: S.startDate, examDate: S.examDate, dailyGoalMin: S.dailyGoalMin, daysPerWeek: S.daysPerWeek, focusMin: S.focusMin }; S = Object.assign(defState(), g2); S.resetAt = Date.now(); S.onboarded = true; commit(); route(); toast('Progression réinitialisée'); } }, 'Oui, tout effacer'), h('button', { class: 'btn sec', type: 'button', onclick: () => rz.replaceChildren(btn0) }, 'Annuler')));
  const btn0 = h('button', { class: 'btn sec', type: 'button', onclick: ask }, 'Réinitialiser la progression'); rz.append(btn0);
  sec('Réinitialisation', rz);
};

/* ================= onboarding ================= */
function onboarding(m) {
  let step = 0; const box = h('div', { class: 'ovl' }); m.append(box);
  const draw = () => {
    box.replaceChildren();
    if (step === 0) {
      const d2 = h('input', { type: 'date', value: S.examDate }), g = h('select', { 'aria-label': 'Minutes par jour' }, [20, 30, 45, 60].map(x => h('option', { value: x, selected: x === (S.dailyGoalMin > 60 ? 60 : S.dailyGoalMin) }, String(x))));
      box.append(h('h1', null, 'Bienvenue'), h('p', { class: 'mut' }, 'On prépare l’AZ-104 étape par étape. Le programme avance à ton rythme, sans pression de calendrier.'), h('label', { class: 'lbl' }, 'Date de l’examen'), d2, h('label', { class: 'lbl' }, 'Minutes de travail par jour'), g,
        h('div', { style: 'margin-top:14px' }, h('button', { class: 'btn', type: 'button', onclick: () => { if (d2.value) S.examDate = d2.value; S.dailyGoalMin = +g.value || 45; commit(); step = 1; draw(); } }, 'Continuer')));
    } else if (step === 1) {
      box.append(h('h1', null, 'Comment cette app te fait apprendre'), h('ol', null,
        h('li', null, h('b', null, 'Rappel actif : '), 'tu te testes avant de relire.'), h('li', null, h('b', null, 'Répétition espacée : '), 'les cartes reviennent juste avant l’oubli.'),
        h('li', null, h('b', null, 'Interleaving : '), 'les sujets sont mélangés pour mieux retenir.'), h('li', null, h('b', null, 'Chunks courts : '), 'chaque leçon est découpée en parties de 10 à 15 minutes.'),
        h('li', null, h('b', null, 'Pratique : '), 'chaque leçon a un lab et des questions style examen.')),
        h('div', { class: 'row' }, h('button', { class: 'btn sec', type: 'button', onclick: () => { step = 0; draw(); } }, 'Retour'), h('button', { class: 'btn', type: 'button', onclick: () => { step = 2; draw(); } }, 'Continuer')));
    } else {
      box.append(h('h1', null, 'C’est parti'), h('p', null, 'Ton plan t’attend. Chaque jour : ta prochaine étape, les révisions dues, et le défi du jour.'), h('p', { class: 'small mut' }, 'Tu pourras changer tout cela dans Préférences, et activer la synchronisation entre appareils.'),
        h('button', { class: 'btn', type: 'button', onclick: () => { S.onboarded = true; commit(); go('#today'); route(); } }, 'Démarrer'));
    }
  };
  draw();
}

/* ================= boot ================= */
function setupPwa() {
  try {
    const host = location.hostname;
    if (/claude\.(ai|site|com)|claudeusercontent/.test(host)) return;
    if (!(location.protocol === 'https:' || host === 'localhost' || host === '127.0.0.1')) return;
    if (!document.querySelector('link[rel="manifest"]')) document.head.append(h('link', { rel: 'manifest', href: 'manifest.webmanifest' }), h('link', { rel: 'apple-touch-icon', href: 'icons/icon-192.png' }));
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  } catch (e) { }
}
(async function boot() {
  themeApply(lsGet(LS_THEME) || 'system');
  buildNav(); setSync('local'); focusRender();
  onRemoteApplied = () => {
    const r = (location.hash || '#today').slice(1), a = document.activeElement;
    if (['today', 'plan', 'stats', 'library', 'review'].indexOf(r) < 0 || r === 'review') return;
    if (a && /INPUT|TEXTAREA/.test(a.tagName)) return; route(true);
  };
  const m = main(); m.append(h('p', { class: 'mut' }, 'Chargement…'));
  try { await loadContent(); }
  catch (e) { m.replaceChildren(h('div', { class: 'msg' }, 'Impossible de charger content/plan.json (' + e.message + ').'), h('button', { class: 'btn', type: 'button', onclick: () => location.reload() }, 'Réessayer')); setupPwa(); initSync(); return; }
  window.addEventListener('hashchange', () => route());
  route(); setupPwa(); initSync();
})();

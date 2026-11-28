const { svg, R, T, Ln, Ar, single, multi, yesno, order, fc } = require('./lib');

// SVG 1 : frontière réseau / hôte pour /8 /16 /24
let s1 = '';
[[8, 1, '16 777 216'], [16, 2, '65 536'], [24, 3, '256']].forEach((m, r) => {
  const y = 20 + r * 62;
  s1 += T(10, y + 28, '/' + m[0], 'tb');
  for (let i = 0; i < 4; i++) {
    s1 += R(60 + i * 100, y, 94, 44, i < m[1] ? 'net' : 'warn') + T(107 + i * 100, y + 28, i < m[1] ? 'réseau' : 'hôte', 'ts tc');
  }
  s1 += T(472, y + 20, m[2], 'tb');
  s1 += T(472, y + 36, 'adresses', 'ts');
});
s1 += T(300, 224, 'Plus le /n est grand, plus le réseau est PETIT (moins de bits pour les hôtes)', 'ts tc');
const svg1 = svg(600, 240, 'Frontière entre partie réseau et partie hôte pour les masques /8 /16 et /24', s1);

// SVG 2 : AND binaire du dernier octet
const ip = '01001101', mk = '11000000', rs = '01000000';
const X0 = 170, W = 40;
let s2 = T(10, 40, 'IP  .77', 'tb') + T(10, 98, 'Masque .192', 'tb') + T(10, 168, 'ET  = .64', 'tb');
for (let i = 0; i < 8; i++) {
  const x = X0 + i * W;
  s2 += R(x, 20, W - 4, 32, 'box') + T(x + 18, 42, ip[i], 'tm tc');
  s2 += R(x, 78, W - 4, 32, mk[i] === '1' ? 'net' : 'box') + T(x + 18, 100, mk[i], 'tm tc');
  s2 += R(x, 148, W - 4, 32, rs[i] === '1' ? 'ok' : 'box') + T(x + 18, 170, rs[i], 'tm tc');
}
s2 += T(X0 + 160, 66, 'ET : 1 et 1 = 1, sinon 0', 'ts tc');
s2 += Ln(X0 + 2 * W - 2, 8, X0 + 2 * W - 2, 196, 'dash');
s2 += T(X0 + W - 2, 214, '2 bits réseau', 'ts tc') + T(X0 + 5 * W - 2, 214, '6 bits hôte', 'ts tc');
s2 += T(X0 + 8 * W + 14, 44, '192.168.10.77', 'tm') + T(X0 + 8 * W + 14, 100, '255.255.255.192', 'tm');
s2 += T(X0 + 8 * W + 14, 168, '192.168.10.64', 'tm');
const svg2 = svg(720, 232, 'ET binaire entre le dernier octet 77 et le masque 192 donnant l adresse réseau 64', s2);

// SVG 3 : 5 adresses réservées Azure dans un /24
let s3 = '';
const seg = [[20, 70, 'ko', '.0', 'réseau'], [95, 70, 'ko', '.1', 'passerelle'], [170, 70, 'ko', '.2', 'DNS Azure'], [245, 70, 'ko', '.3', 'DNS Azure'], [320, 200, 'ok', '.4 à .254', '251 utilisables'], [525, 70, 'ko', '.255', 'broadcast']];
seg.forEach(g => {
  s3 += R(g[0], 40, g[1], 56, g[2]) + T(g[0] + g[1] / 2, 64, g[3], 'tb tc') + T(g[0] + g[1] / 2, 84, g[4], 'ts tc');
});
s3 += T(20, 24, 'Subnet 10.0.1.0/24 dans un VNet Azure (256 adresses au total)', 't');
s3 += T(20, 130, '5 adresses réservées par Azure : 256 - 5 = 251 utilisables', 'tb');
s3 += T(20, 156, '.0 = adresse du réseau · .1 = passerelle par défaut du subnet', 'ts');
s3 += T(20, 174, '.2 et .3 = adresses mappées au DNS Azure · dernière = broadcast', 'ts');
const svg3 = svg(620, 196, 'Les cinq adresses réservées par Azure dans le subnet 10.0.1.0/24', s3);

module.exports = {
  id: 'net-02',
  title: 'Masques et notation CIDR',
  minutes: 30,
  hook: "Reprenons l'adresse postale : « 12 rue des Palmiers ». Le masque dit où finit la rue et où commence le numéro. Écrit /24, il veut dire « les 24 premiers bits sont la rue, les 8 derniers sont le numéro de maison ». Maîtrise cette frontière et tu sais dire en 10 secondes combien de machines tiennent dans un subnet Azure.",
  objectives: [
    "Expliquer le rôle du masque de sous-réseau et la notation /n",
    "Passer de /n à 255.x.x.x et inversement, y compris pour /22 et /27",
    "Calculer le nombre d'adresses : 2^(32-n)",
    "Trouver l'adresse réseau et l'adresse de broadcast avec un ET binaire",
    "Calculer les adresses utilisables dans un subnet Azure (total - 5)"
  ],
  sections: [
    { h: "Le masque : la frontière réseau / hôte", html: `<p>Le <strong>masque de sous-réseau</strong> est un nombre de 32 bits fait de <strong>1 collés à gauche</strong> puis de 0. Les positions à 1 = partie <em>réseau</em> ; les positions à 0 = partie <em>hôte</em>.</p><p>La <strong>notation CIDR</strong> (<em>Classless Inter-Domain Routing</em>) écrit simplement le nombre de 1 : <code>/24</code> = 24 uns = <code>255.255.255.0</code>. Une adresse avec son masque s'écrit <code>10.0.1.0/24</code>.</p>` },
    { h: "Schéma : /8, /16, /24", svg: svg1, caption: "Chaque octet complet de 1 vaut 255. /8 = 255.0.0.0, /16 = 255.255.0.0, /24 = 255.255.255.0." },
    { h: "Quand la frontière coupe un octet : /22, /27...", html: `<p>Si n n'est pas un multiple de 8, un octet est « coupé ». Méthode : <strong>n - (8 × octets complets)</strong> = nombre de 1 dans l'octet partiel.</p><ul><li><strong>/27</strong> : 3 octets complets (24) + 3 uns -> <code>11100000</code> = 128+64+32 = <strong>224</strong> -> <code>255.255.255.224</code></li><li><strong>/22</strong> : 2 octets complets (16) + 6 uns -> <code>11111100</code> = <strong>252</strong> -> <code>255.255.252.0</code></li><li><strong>/26</strong> -> <code>11000000</code> = 192 -> <code>255.255.255.192</code></li></ul><table><thead><tr><th>CIDR</th><th>Masque</th><th>Adresses (2^(32-n))</th><th>Utilisables Azure (-5)</th></tr></thead><tbody><tr><td>/16</td><td>255.255.0.0</td><td>65 536</td><td>65 531</td></tr><tr><td>/22</td><td>255.255.252.0</td><td>1 024</td><td>1 019</td></tr><tr><td>/24</td><td>255.255.255.0</td><td>256</td><td>251</td></tr><tr><td>/25</td><td>255.255.255.128</td><td>128</td><td>123</td></tr><tr><td>/26</td><td>255.255.255.192</td><td>64</td><td>59</td></tr><tr><td>/27</td><td>255.255.255.224</td><td>32</td><td>27</td></tr><tr><td>/28</td><td>255.255.255.240</td><td>16</td><td>11</td></tr><tr><td>/29</td><td>255.255.255.248</td><td>8</td><td>3</td></tr></tbody></table>` },
    { h: "Combien d'adresses ? 2^(32-n)", html: `<p>Il reste <strong>32 - n</strong> bits pour les hôtes, donc <strong>2^(32-n)</strong> combinaisons. Exemples : /24 -> 2<sup>8</sup> = 256 ; /27 -> 2<sup>5</sup> = 32 ; /22 -> 2<sup>10</sup> = 1 024.</p><p><strong>Raccourci mental</strong> : la « taille de bloc » dans l'octet coupé = <code>256 - valeur du masque</code>. Pour /26 : 256 - 192 = <strong>64</strong>. Pour /27 : 256 - 224 = 32. Pour /22 (3<sup>e</sup> octet) : 256 - 252 = 4.</p>` },
    { h: "Adresse réseau et broadcast : le ET binaire", html: `<p>L'<strong>adresse réseau</strong> = adresse IP <strong>ET</strong> masque (bit à bit : 1 ET 1 = 1, tout le reste = 0). Elle a tous les bits hôte à 0. L'adresse de <strong>broadcast</strong> a tous les bits hôte à 1.</p><p><strong>Exemple : 192.168.10.77/26.</strong> Seul le 4<sup>e</sup> octet est coupé : 77 ET 192 = <code>01001101</code> ET <code>11000000</code> = <code>01000000</code> = 64.</p><ul><li>Réseau : <strong>192.168.10.64</strong></li><li>Broadcast : <strong>192.168.10.127</strong> (64 + 64 - 1)</li><li>Hôtes : 192.168.10.65 à .126 -> 62 hôtes sur un réseau classique</li></ul><p><strong>Exemple 2 : 172.16.37.200/20.</strong> Masque 255.255.240.0, bloc = 256 - 240 = 16 dans le 3<sup>e</sup> octet. 37 est dans le bloc 32-47 -> réseau <strong>172.16.32.0</strong>, broadcast <strong>172.16.47.255</strong>.</p>` },
    { h: "Schéma : le ET binaire du dernier octet", svg: svg2, caption: "Les 2 bits à 1 du masque conservent ceux de l'IP (01) ; les 6 bits à 0 sont forcés à 0. D'où le réseau .64." },
    { callout: "tip", html: "Trois étapes à retenir : (1) taille du bloc = 2^(32-n) ; (2) l'adresse réseau est le multiple du bloc juste en dessous de l'IP ; (3) broadcast = réseau + taille - 1." },
    { widget: "cidr" },
    { h: "Lien Azure : un VNet = un espace d'adresses CIDR", html: `<p>Quand tu crées un <strong>Virtual Network (VNet)</strong>, tu lui donnes un ou plusieurs <strong>address spaces</strong> en CIDR (ex. <code>10.0.0.0/16</code>). Tu le découpes ensuite en <strong>subnets</strong> (ex. <code>10.0.1.0/24</code>), eux aussi en CIDR, qui doivent tenir <em>dans</em> l'espace du VNet et ne pas se chevaucher.</p><p>Dans chaque subnet, <strong>Azure réserve 5 adresses</strong> :</p><ul><li><code>x.x.x.0</code> : adresse du réseau</li><li><code>x.x.x.1</code> : passerelle par défaut</li><li><code>x.x.x.2</code> et <code>x.x.x.3</code> : mappées sur le DNS Azure</li><li>la dernière adresse : broadcast</li></ul>` },
    { h: "Schéma : les 5 adresses réservées", svg: svg3, caption: "On n'en perd pas 2 comme sur un réseau classique, mais 5." },
    { callout: "trap", html: "Piège d'examen : sur Azure, utilisables = 2^(32-n) <strong>- 5</strong>. Un /24 donne 251 (pas 254), un /26 donne 59 (pas 62), un /29 donne 3. Taille des subnets Azure : le <strong>plus petit est /29</strong> (8 adresses, 3 utilisables) et le <strong>plus grand /2</strong>. Un /30 ou /31 est refusé. Certains services imposent un minimum plus grand (GatewaySubnet recommandé /27, AzureFirewallSubnet /26, AzureBastionSubnet /26)." },
    { callout: "aws", html: "Côté AWS : AWS réserve <strong>aussi 5 adresses</strong> par subnet (réseau, routeur VPC, DNS, réservée pour l'avenir, broadcast). C'est donc pareil : 256 - 5 = 251 pour un /24. La différence : un subnet AWS va de /16 à /28 ; Azure accepte de /29 jusqu'à /2." }
  ],
  awsBridge: "Un CIDR de VPC AWS (ex. 10.0.0.0/16) = l'address space d'un VNet Azure. Un subnet AWS = un subnet Azure. Dans les deux clouds, 5 adresses sont réservées par subnet, donc 2^(32-n) - 5. Petits écarts : AWS impose des subnets de /16 à /28 et un subnet y est lié à UNE zone de disponibilité, alors qu'un subnet Azure s'étend sur toutes les zones de la région. Le calcul de masque reste strictement le même.",
  keyPoints: [
    "Le masque = n uns collés à gauche ; /n = nombre de bits réseau",
    "Nombre d'adresses = 2^(32-n) ; taille de bloc = 256 - valeur du masque dans l'octet coupé",
    "/24 = 255.255.255.0, /16 = 255.255.0.0, /22 = 255.255.252.0, /27 = 255.255.255.224",
    "Adresse réseau = IP ET masque ; broadcast = réseau + taille - 1",
    "Azure réserve 5 adresses par subnet : .0, .1, .2, .3 et la dernière -> utilisables = 2^(32-n) - 5",
    "Subnet Azure : plus petit /29, plus grand /2 ; un VNet = un ou plusieurs address spaces CIDR"
  ],
  glossary: [
    { term: "Masque de sous-réseau", def: "Nombre de 32 bits (1 à gauche, 0 à droite) qui sépare la partie réseau de la partie hôte." },
    { term: "CIDR", def: "Classless Inter-Domain Routing : notation adresse/n où n = nombre de bits réseau." },
    { term: "Adresse réseau", def: "Première adresse d'un bloc (bits hôte à 0) ; identifie le réseau, non attribuable à une machine." },
    { term: "Broadcast", def: "Dernière adresse d'un bloc (bits hôte à 1) ; vise toutes les machines du réseau." },
    { term: "Address space", def: "Plage(s) CIDR attribuée(s) à un VNet Azure." },
    { term: "Subnet", def: "Sous-ensemble de l'address space d'un VNet où l'on place des ressources." },
    { term: "Passerelle par défaut", def: "Routeur vers lequel une machine envoie tout ce qui sort de son réseau (.1 dans un subnet Azure)." }
  ],
  lab: {
    title: "Calculs sur papier, puis vérification dans Azure",
    goal: "Vérifier que 2^(32-n) - 5 est bien ce que le portail affiche.",
    cost: "Gratuit (un VNet vide ne coûte rien)",
    steps: [
      "Papier : donne masque, nombre d'adresses et adresses utilisables Azure pour /23, /25, /26, /28, /29. (255.255.254.0 / 512 / 507 ; 255.255.255.128 / 128 / 123 ; 255.255.255.192 / 64 / 59 ; 255.255.255.240 / 16 / 11 ; 255.255.255.248 / 8 / 3)",
      "Papier : pour 10.20.30.141/27, trouve réseau et broadcast. (bloc 32 : 141 est dans 128-159 -> 10.20.30.128 et 10.20.30.159)",
      "Dans une sandbox Microsoft Learn (ou ton abonnement) : crée un VNet 10.0.0.0/16 avec un subnet 10.0.1.0/26 (portail ou CLI ci-dessous).",
      "Dans le portail, ouvre le VNet > Subnets : lis la colonne « Available IPs » -> 59.",
      "Essaie de créer un subnet 10.0.2.0/30 : Azure refuse (plus petit = /29).",
      "Essaie un subnet 10.1.0.0/24 : refus, il sort de l'espace du VNet."
    ],
    cli: "az group create -n rg-net-lab -l westeurope\naz network vnet create -g rg-net-lab -n vnet-lab --address-prefixes 10.0.0.0/16 --subnet-name snet-app --subnet-prefixes 10.0.1.0/26\naz network vnet subnet list -g rg-net-lab --vnet-name vnet-lab -o table\naz network vnet subnet create -g rg-net-lab --vnet-name vnet-lab -n snet-test --address-prefixes 10.0.2.0/30",
    cleanup: "az group delete -n rg-net-lab --yes --no-wait",
    ref: "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_04-Implement_Virtual_Networking.html"
  },
  links: [
    { t: "Microsoft Learn — Planifier des réseaux virtuels (plages d'adresses, subnets)", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-vnet-plan-design-arm" },
    { t: "Microsoft Learn — Ajouter, modifier ou supprimer un subnet", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-manage-subnet" },
    { t: "Microsoft Learn — Forum aux questions sur Virtual Network (adresses réservées)", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-faq" }
  ],
  flashcards: [
    fc("Que représente /24 ?", "24 bits de partie réseau, donc masque 255.255.255.0 et 256 adresses."),
    fc("Formule du nombre d'adresses d'un /n ?", "2^(32-n)."),
    fc("Masque de /22 ?", "255.255.252.0 (1 024 adresses)."),
    fc("Masque de /27 ?", "255.255.255.224 (32 adresses)."),
    fc("Masque de /26 en décimal et nombre d'adresses ?", "255.255.255.192 ; 64 adresses."),
    fc("Comment trouve-t-on l'adresse réseau ?", "IP ET masque (bit à bit)."),
    fc("Comment trouve-t-on le broadcast ?", "Adresse réseau + taille du bloc - 1 (bits hôte à 1)."),
    fc("Combien d'adresses Azure réserve-t-il par subnet ?", "5 : .0, .1, .2, .3 et la dernière."),
    fc("Rôle de x.x.x.1 dans un subnet Azure ?", "Passerelle par défaut."),
    fc("Adresses utilisables Azure dans 10.0.1.0/26 ?", "64 - 5 = 59."),
    fc("Plus petit subnet Azure ? Plus grand ?", "/29 (3 utilisables) ; /2."),
    fc("Combien d'adresses AWS réserve-t-il par subnet ?", "Aussi 5, comme Azure.")
  ],
  quiz: [
    single('net-02-q1', "Combien d'adresses IP contient un bloc /26 ?", ["32", "62", "64", "128"], 2, "2^(32-26) = 2^6 = 64 adresses au total. 62 est le nombre d'hôtes d'un réseau classique (64-2)."),
    single('net-02-q2', "Your company has an Azure subnet 10.0.1.0/26. How many IP addresses are available for resources in this subnet?", ["64", "62", "59", "58"], 2, "64 adresses - 5 réservées par Azure = 59. 62 serait le calcul classique (-2)."),
    single('net-02-q3', "Quel est le masque correspondant à /22 ?", ["255.255.248.0", "255.255.252.0", "255.255.254.0", "255.255.255.252"], 1, "22 = 16 + 6 : 6 uns dans le 3e octet = 11111100 = 252 -> 255.255.252.0."),
    single('net-02-q4', "Quelle est l'adresse de broadcast de 192.168.10.77/26 ?", ["192.168.10.63", "192.168.10.127", "192.168.10.128", "192.168.10.255"], 1, "Bloc de 64 : 77 est dans 64-127. Réseau .64, broadcast .127."),
    single('net-02-q5', "Quelle est l'adresse réseau de 172.16.37.200/20 ?", ["172.16.32.0", "172.16.37.0", "172.16.36.0", "172.16.0.0"], 0, "/20 = bloc de 16 dans le 3e octet. 37 est dans 32-47, donc réseau 172.16.32.0 (broadcast 172.16.47.255)."),
    multi('net-02-q6', "Dans le subnet 10.0.4.0/24, quelles sont deux adresses réservées par Azure ? (Choisis 2 réponses)", ["10.0.4.0", "10.0.4.255", "10.0.4.4", "10.0.4.100"], [0, 1], "Azure réserve .0 (réseau), .1, .2, .3 et .255 (broadcast). .4 est la première adresse utilisable, .100 aussi."),
    single('net-02-q7', "Quelle est la taille minimale d'un subnet Azure ?", ["/30", "/29", "/28", "/27"], 1, "Le plus petit subnet Azure est /29 (8 adresses, 3 utilisables)."),
    yesno('net-02-q8', "Tu dimensionnes des subnets dans un VNet Azure.", ["Un subnet /27 offre 27 adresses utilisables", "255.255.255.240 correspond à /28", "Un subnet /30 peut être créé dans Azure"], [true, true, false], "/27 = 32 - 5 = 27 : vrai. 240 = 11110000 = 4 bits -> 24+4 = /28 : vrai. /30 est plus petit que le minimum /29 : faux."),
    single('net-02-q9', "You need a subnet for 20 virtual machines, each with one private IP. What is the smallest Azure subnet that fits?", ["/28", "/27", "/26", "/29"], 1, "20 + 5 = 25 adresses nécessaires -> 32 = /27 (27 utilisables). /28 n'offre que 11."),
    order('net-02-q10', "Dans quel ordre calcules-tu l'adresse réseau de 192.168.10.77/26 ?", ["Écrire le dernier octet de l'IP en binaire (01001101)", "Écrire le masque en binaire (11000000)", "Faire un ET bit à bit (01000000)", "Reconvertir en décimal : 192.168.10.64"], "On écrit IP et masque en binaire, on applique ET, puis on repasse en décimal.")
  ]
};

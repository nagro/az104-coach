const { svg, R, T, Ln, Ar, single, multi, yesno, order, fc } = require('./lib');

// SVG 1 : table des poids
const bits = '11000000';
const weights = [128, 64, 32, 16, 8, 4, 2, 1];
let s1 = T(8, 46, 'poids', 'ts') + T(8, 100, 'bit', 'ts');
weights.forEach((w, i) => {
  const x = 64 + i * 64;
  s1 += R(x, 20, 64, 40, 'box') + T(x + 32, 46, w, 't tc');
  s1 += R(x, 70, 64, 50, bits[i] === '1' ? 'net' : 'box') + T(x + 32, 102, bits[i], 'tb tc');
});
s1 += Ln(64, 140, 576, 140, 'dash');
s1 += T(320, 168, '128 + 64 = 192  donc  192 = 11000000', 't tc');
s1 += T(320, 194, 'Un 1 = on garde ce poids. Un 0 = on l\'ignore.', 'ts tc');
const svg1 = svg(640, 210, 'Table des poids binaires 128 64 32 16 8 4 2 1 avec le nombre 192', s1);

// SVG 2 : 4 octets
const oct = [['192', '11000000'], ['168', '10101000'], ['10', '00001010'], ['25', '00011001']];
let s2 = '';
oct.forEach((o, i) => {
  const x = 20 + i * 144;
  s2 += R(x, 20, 130, 44, 'box2') + T(x + 65, 48, o[0], 'tb tc');
  s2 += R(x, 84, 130, 40, 'box') + T(x + 65, 109, o[1], 'tm tc');
  s2 += T(x + 65, 144, 'octet ' + (i + 1) + ' (8 bits)', 'ts tc');
  if (i < 3) s2 += T(x + 137, 50, '.', 'tb tc');
});
s2 += R(20, 164, 418, 40, 'net') + T(229, 189, 'partie RÉSEAU (exemple avec un masque /24)', 't tc');
s2 += R(452, 164, 130, 40, 'warn') + T(517, 189, 'partie HÔTE', 't tc');
s2 += T(300, 232, '4 octets x 8 bits = 32 bits  ->  2^32 = 4 294 967 296 adresses possibles', 'ts tc');
const svg2 = svg(620, 246, 'Adresse IPv4 192.168.10.25 découpée en 4 octets et en binaire', s2);

// SVG 3 : privé / public
let s3 = '';
const priv = [['10.0.0.0/8', '16 777 216 adresses'], ['172.16.0.0/12', '1 048 576 adresses'], ['192.168.0.0/16', '65 536 adresses']];
priv.forEach((p, i) => {
  const y = 20 + i * 66;
  s3 += R(20, y, 250, 50, 'box2') + T(145, y + 22, p[0], 'tm tc') + T(145, y + 40, p[1], 'ts tc');
  s3 += Ar(270, y + 25, 318, 100 + i * 20);
});
s3 += T(145, 228, 'Adresses PRIVÉES (RFC 1918)', 'tb tc');
s3 += R(320, 70, 100, 90, 'warn') + T(370, 108, 'Routeur', 't tc') + T(370, 128, 'NAT', 'tb tc');
s3 += Ar(420, 115, 460, 115);
s3 += R(462, 50, 160, 130, 'net') + T(542, 100, 'Internet', 'tb tc') + T(542, 122, 'adresses PUBLIQUES', 'ts tc') + T(542, 140, 'uniques au monde', 'ts tc');
s3 += T(380, 228, 'Les adresses privées ne sont jamais routées sur Internet', 'ts tc');
const svg3 = svg(640, 250, 'Les trois plages privées RFC 1918 derrière un routeur NAT vers Internet public', s3);

module.exports = {
  id: 'net-01',
  title: "Le binaire et l'adresse IPv4",
  minutes: 28,
  hook: "Ton adresse postale = rue + numéro. Une adresse IP fait exactement pareil, mais écrite en chiffres : une partie dit « dans quel quartier (réseau) », l'autre « quelle maison (machine) ». Et comme un ordinateur ne comprend que des interrupteurs allumés ou éteints, il lit cette adresse en binaire. Sans ça, impossible de comprendre les masques, les subnets, ni pourquoi Azure réserve certaines adresses.",
  objectives: [
    "Expliquer ce qu'est un bit et un octet",
    "Convertir un nombre de 0 à 255 en binaire et inversement avec la table 128-64-32-16-8-4-2-1",
    "Décomposer une adresse IPv4 en 4 octets / 32 bits",
    "Reconnaître les trois plages privées RFC 1918 et distinguer privé / public",
    "Savoir quelles plages l'on peut utiliser pour un VNet Azure"
  ],
  sections: [
    { h: "Bit, octet : l'alphabet de l'ordinateur", html: `<p>Un <strong>bit</strong> est un interrupteur : <code>0</code> (éteint) ou <code>1</code> (allumé). Un <strong>octet</strong> (<em>byte</em>) = <strong>8 bits</strong> côte à côte. Avec 8 interrupteurs, tu peux former 2<sup>8</sup> = <strong>256 combinaisons</strong>, donc les nombres de <strong>0 à 255</strong>.</p><p>Chaque interrupteur a un <strong>poids</strong>, qui double en allant vers la gauche : <span class='mono'>128 · 64 · 32 · 16 · 8 · 4 · 2 · 1</span>. La valeur de l'octet est la <strong>somme des poids des bits à 1</strong>.</p>` },
    { h: "Schéma : la table des poids", svg: svg1, caption: "Bits à 1 en couleur : 128 + 64 = 192. Mémorise la ligne 128 64 32 16 8 4 2 1, tu t'en serviras toute la formation." },
    { h: "Décimal → binaire, pas à pas", html: `<p>Méthode : pour chaque poids, de gauche à droite, tu te demandes « le reste est-il ≥ à ce poids ? ». Si oui, tu écris <code>1</code> et tu soustrais ; sinon <code>0</code>.</p><p><strong>Exemple : 172</strong></p><table><thead><tr><th>Poids</th><th>Reste avant</th><th>Test</th><th>Bit</th><th>Reste après</th></tr></thead><tbody><tr><td>128</td><td>172</td><td>172 ≥ 128</td><td>1</td><td>44</td></tr><tr><td>64</td><td>44</td><td>44 &lt; 64</td><td>0</td><td>44</td></tr><tr><td>32</td><td>44</td><td>44 ≥ 32</td><td>1</td><td>12</td></tr><tr><td>16</td><td>12</td><td>12 &lt; 16</td><td>0</td><td>12</td></tr><tr><td>8</td><td>12</td><td>12 ≥ 8</td><td>1</td><td>4</td></tr><tr><td>4</td><td>4</td><td>4 ≥ 4</td><td>1</td><td>0</td></tr><tr><td>2</td><td>0</td><td>non</td><td>0</td><td>0</td></tr><tr><td>1</td><td>0</td><td>non</td><td>0</td><td>0</td></tr></tbody></table><p class='bin'>172 = 10101100</p><p>Vérification : 128 + 32 + 8 + 4 = 172 ✓.</p><p>Autres exemples à connaître par cœur : <code>255 = 11111111</code> · <code>192 = 11000000</code> · <code>168 = 10101000</code> · <code>10 = 00001010</code> · <code>0 = 00000000</code>.</p><p><strong>Binaire → décimal</strong> : fais l'inverse. <code>01100100</code> → 64 + 32 + 4 = <strong>100</strong>.</p>` },
    { callout: "tip", html: "Astuce : les masques n'utilisent que 9 valeurs d'octet : 0, 128, 192, 224, 240, 248, 252, 254, 255 (des 1 collés à gauche, puis des 0). Ce sont les cumuls 128, 128+64, 128+64+32... Apprends-les, ils reviennent en leçon 2." },
    { widget: "binary" },
    { h: "Une adresse IPv4 = 4 octets", html: `<p>Une adresse IPv4 est un nombre de <strong>32 bits</strong>, écrit en <strong>4 octets</strong> séparés par des points (notation « décimale pointée »). Chaque octet va de 0 à 255, donc <code>192.168.10.256</code> ou <code>300.1.1.1</code> n'existent pas.</p><p>Comme une adresse postale, elle contient deux informations : <strong>le réseau</strong> (la rue) et <strong>l'hôte</strong> (le numéro de maison). C'est le <em>masque</em>, vu en leçon 2, qui dit où passe la frontière.</p>` },
    { h: "Schéma : 192.168.10.25 en binaire", svg: svg2, caption: "32 bits au total. Où s'arrête la partie réseau ? C'est le masque qui le décide (leçon suivante)." },
    { h: "Adresses privées (RFC 1918) et publiques", html: `<p>Une adresse <strong>publique</strong> est unique au monde et routée sur Internet (attribuée par un fournisseur d'accès ou un cloud). Une adresse <strong>privée</strong> sert à l'intérieur d'un réseau : des milliers d'entreprises utilisent le même <code>10.0.0.5</code> sans conflit, car ces adresses ne sortent pas sur Internet.</p><table><thead><tr><th>Plage CIDR</th><th>De</th><th>À</th><th>Adresses</th></tr></thead><tbody><tr><td><code>10.0.0.0/8</code></td><td>10.0.0.0</td><td>10.255.255.255</td><td>16 777 216</td></tr><tr><td><code>172.16.0.0/12</code></td><td>172.16.0.0</td><td>172.31.255.255</td><td>1 048 576</td></tr><tr><td><code>192.168.0.0/16</code></td><td>192.168.0.0</td><td>192.168.255.255</td><td>65 536</td></tr></tbody></table>` },
    { h: "Schéma : privé derrière un routeur", svg: svg3, caption: "Les plages RFC 1918 vivent à l'intérieur ; le routeur (NAT, leçon 4) fait le lien avec l'Internet public." },
    { callout: "trap", html: "Piège d'examen : <code>172.16.0.0/12</code> s'arrête à <strong>172.31.255.255</strong>. Donc 172.32.x.x et 172.15.x.x sont des adresses PUBLIQUES. De même 192.169.x.x est publique. Autres plages spéciales : <code>127.0.0.0/8</code> (boucle locale), <code>169.254.0.0/16</code> (auto-configuration APIPA) et <code>100.64.0.0/10</code> (CGNAT, ni privée RFC 1918 ni publique classique)." },
    { callout: "tip", html: "Côté Azure : tu choisis l'espace d'adresses de ton VNet. Microsoft recommande une plage privée RFC 1918. Azure <strong>refuse</strong> certaines plages dans un VNet : <code>224.0.0.0/4</code> (multicast), <code>255.255.255.255/32</code> (broadcast), <code>127.0.0.0/8</code> (loopback), <code>169.254.0.0/16</code> (link-local) et <code>168.63.129.16/32</code> (IP virtuelle de la plateforme Azure : DNS, sondes du load balancer)." },
    { callout: "aws", html: "Côté AWS : même logique. Le CIDR d'un VPC est en général un bloc RFC 1918 (10.0.0.0/16 par exemple). Rien à réapprendre : un VNet Azure = un VPC AWS pour ce qui concerne l'adressage." }
  ],
  awsBridge: "Un VNet Azure joue le rôle d'un VPC AWS : un réseau privé défini par un ou plusieurs blocs CIDR, souvent pris dans RFC 1918. Le binaire et l'IPv4 sont identiques d'un cloud à l'autre ; ce qui change plus tard, ce sont les noms (VNet/VPC, NSG/Security Group) et quelques règles de découpage. Tu as déjà écrit des CIDR dans AWS « sur le tas » : ici tu apprends à les calculer toi-même, ce qui est exactement ce que teste AZ-104.",
  keyPoints: [
    "1 octet = 8 bits = valeurs de 0 à 255 (256 combinaisons)",
    "Poids des bits de gauche à droite : 128 64 32 16 8 4 2 1 ; valeur = somme des poids des bits à 1",
    "Une IPv4 = 32 bits = 4 octets séparés par des points",
    "Privées RFC 1918 : 10.0.0.0/8, 172.16.0.0/12 (jusqu'à 172.31.255.255), 192.168.0.0/16",
    "Une adresse a une partie réseau et une partie hôte ; le masque (leçon 2) fixe la frontière",
    "Azure interdit dans un VNet : multicast 224.0.0.0/4, broadcast 255.255.255.255/32, loopback 127.0.0.0/8, link-local 169.254.0.0/16 et 168.63.129.16/32"
  ],
  glossary: [
    { term: "Bit", def: "Plus petite unité d'information : 0 ou 1." },
    { term: "Octet (byte)", def: "Groupe de 8 bits, valeur de 0 à 255. Une IPv4 en contient 4." },
    { term: "IPv4", def: "Adresse de 32 bits notée en 4 octets décimaux séparés par des points." },
    { term: "RFC 1918", def: "Norme qui réserve 10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16 aux réseaux privés." },
    { term: "Adresse publique", def: "Adresse unique et routable sur Internet." },
    { term: "Notation décimale pointée", def: "Façon d'écrire une IPv4 : quatre nombres de 0 à 255 séparés par des points." },
    { term: "Hôte", def: "Machine (ou interface) qui possède une adresse IP sur un réseau." }
  ],
  lab: {
    title: "Papier : jongler avec le binaire",
    goal: "Être capable de convertir sans calculatrice en moins de 30 secondes par octet.",
    cost: "Papier",
    steps: [
      "Écris la ligne 128 64 32 16 8 4 2 1 sur une feuille.",
      "Convertis en binaire : 5, 10, 64, 100, 172, 192, 203, 250. Corrections : 00000101, 00001010, 01000000, 01100100, 10101100, 11000000, 11001011, 11111010.",
      "Convertis en décimal : 00001111 (15), 10000001 (129), 11100000 (224), 11111000 (248).",
      "Pour chaque adresse, dis si elle est privée ou publique : 10.200.3.4, 172.31.9.9, 172.32.0.1, 192.168.50.7, 8.8.8.8, 100.64.1.1. (privée, privée, publique, privée, publique, ni l'une ni l'autre : CGNAT)",
      "Utilise ensuite le widget « binary » ci-dessus pour vérifier tes réponses.",
      "Bonus (Azure, sans rien créer) : dans le portail, ouvre « Virtual networks » > Create et regarde l'espace d'adresses proposé par défaut (10.0.0.0/16) : tu sais maintenant que c'est une plage privée."
    ],
    cleanup: "Rien à nettoyer."
  },
  links: [
    { t: "Microsoft Learn — Adressage IP privé dans Azure", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/ip-services/private-ip-addresses" },
    { t: "Microsoft Learn — Qu'est-ce que Azure Virtual Network ?", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-overview" },
    { t: "Microsoft Learn — Planifier des réseaux virtuels Azure", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-vnet-plan-design-arm" }
  ],
  flashcards: [
    fc("Combien de bits dans un octet ?", "8 bits."),
    fc("Quelle plage de valeurs peut prendre un octet ?", "De 0 à 255 (256 valeurs)."),
    fc("Poids des 8 bits de gauche à droite ?", "128, 64, 32, 16, 8, 4, 2, 1."),
    fc("192 en binaire ?", "11000000 (128 + 64)."),
    fc("172 en binaire ?", "10101100 (128 + 32 + 8 + 4)."),
    fc("11111111 en décimal ?", "255."),
    fc("Combien de bits fait une adresse IPv4 ?", "32 bits, soit 4 octets."),
    fc("Les 3 plages privées RFC 1918 ?", "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16."),
    fc("Jusqu'où va la plage privée 172.16.0.0/12 ?", "Jusqu'à 172.31.255.255. 172.32.x.x est publique."),
    fc("Une adresse IP contient quelles 2 parties ?", "Une partie réseau (la rue) et une partie hôte (le numéro)."),
    fc("Quelle IP spéciale Azure est interdite dans un VNet mais utilisée par la plateforme ?", "168.63.129.16 (DNS Azure, sondes du load balancer).")
  ],
  quiz: [
    single('net-01-q1', "Quelle est la valeur décimale de l'octet 11000000 ?", ["128", "192", "224", "240"], 1, "128 + 64 = 192. 224 serait 11100000 et 240 11110000."),
    single('net-01-q2', "Quelle est la représentation binaire de 172 ?", ["10101100", "10110100", "11001100", "10101010"], 0, "172 = 128 + 32 + 8 + 4 -> bits 1 aux positions 128, 32, 8, 4 -> 10101100. 10110100 = 180, 11001100 = 204, 10101010 = 170."),
    single('net-01-q3', "Laquelle de ces adresses est une adresse privée RFC 1918 ?", ["172.32.0.5", "172.20.4.9", "192.169.1.1", "11.0.0.1"], 1, "172.16.0.0/12 couvre 172.16.0.0 à 172.31.255.255 : 172.20.4.9 est privée. 172.32.0.5, 192.169.1.1 et 11.0.0.1 sont publiques."),
    single('net-01-q4', "Combien de bits comporte une adresse IPv4 ?", ["8", "16", "32", "128"], 2, "32 bits (4 octets). 128 bits correspond à IPv6."),
    multi('net-01-q5', "Quelles sont les deux adresses privées RFC 1918 ? (Choisis 2 réponses)", ["10.200.3.4", "192.168.255.1", "172.15.0.1", "100.64.0.1"], [0, 1], "10.x.x.x et 192.168.x.x sont privées. 172.15.0.1 est avant 172.16.0.0 donc publique ; 100.64.0.0/10 est la plage CGNAT, pas RFC 1918."),
    single('net-01-q6', "Quelle est la valeur maximale d'un octet d'une adresse IPv4 ?", ["127", "254", "255", "256"], 2, "8 bits à 1 = 255. 256 est le nombre de valeurs possibles (0 à 255)."),
    yesno('net-01-q7', "Tu analyses des adresses pour un futur VNet Azure.", ["10101010 en binaire vaut 170", "Un octet peut prendre la valeur 256", "172.16.5.4 est une adresse privée"], [true, false, true], "128+32+8+2 = 170 : vrai. Un octet va de 0 à 255 : faux pour 256. 172.16.5.4 est dans 172.16.0.0/12 : vrai."),
    single('net-01-q8', "Convertis 203 en binaire.", ["11001011", "11001101", "11010011", "10101011"], 0, "203 = 128 + 64 + 8 + 2 + 1 -> 11001011."),
    single('net-01-q9', "Your company wants to create an Azure virtual network that cannot use a range reserved by the platform. Which address space can NOT be used?", ["10.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12", "192.168.0.0/16"], 1, "169.254.0.0/16 (link-local) est réservée et refusée par Azure. Les trois plages RFC 1918 sont autorisées."),
    order('net-01-q10', "Dans quel ordre convertis-tu 100 en binaire avec la table des poids ?", ["Écrire la ligne 128 64 32 16 8 4 2 1", "Pour chaque poids, tester si le reste est supérieur ou égal au poids", "Écrire 1 et soustraire si oui, 0 sinon", "Lire les 8 bits de gauche à droite : 01100100"], "On prépare la table, on teste chaque poids, on note 1 ou 0 en soustrayant, puis on lit le résultat.")
  ]
};

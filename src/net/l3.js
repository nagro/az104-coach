const { svg, R, T, Ln, Ar, single, multi, yesno, order, fc } = require('./lib');

// SVG 1 : /24 -> 4 x /26
let s1 = T(20, 24, '10.0.0.0/24 (256 adresses) découpé en 4 sous-réseaux /26', 'tb');
const cls = ['net', 'id', 'st', 'cp'];
for (let i = 0; i < 4; i++) {
  const x = 20 + i * 150;
  s1 += R(x, 40, 144, 80, cls[i]);
  s1 += T(x + 72, 66, '10.0.0.' + i * 64 + '/26', 'tm tc');
  s1 += T(x + 72, 86, '.' + i * 64 + ' à .' + (i * 64 + 63), 'ts tc');
  s1 += T(x + 72, 106, '59 utilisables Azure', 'ts tc');
}
['.0', '.64', '.128', '.192', '.255'].forEach((l, i) => {
  s1 += T(20 + i * 150 - (i === 4 ? 0 : 0) , 146, l, 'ts');
});
s1 += T(310, 180, 'Taille d\'un bloc /26 = 2^(32-26) = 64 adresses, donc on avance de 64 en 64', 'ts tc');
const svg1 = svg(640, 196, 'Un réseau 10.0.0.0/24 découpé en quatre sous-réseaux /26 de 64 adresses', s1);

// SVG 2 : emprunter 2 bits
let s2 = T(10, 24, 'Dernier octet du /24 (8 bits hôte) : on emprunte 2 bits', 'tb');
for (let i = 0; i < 8; i++) {
  s2 += R(150 + i * 40, 40, 36, 32, i < 2 ? 'cp' : 'box') + T(168 + i * 40, 62, i < 2 ? 'x' : 'h', 'tm tc');
}
s2 += T(10, 62, 'octet 4', 't');
s2 += T(150, 94, '2 bits empruntés', 'ts') + T(310, 94, '6 bits hôte restants (2^6 = 64)', 'ts');
s2 += Ln(150, 100, 228, 100, 'line');
const comb = ['00', '01', '10', '11'], off = [0, 64, 128, 192];
comb.forEach((c, i) => {
  const y = 112 + i * 28;
  s2 += T(150, y + 16, c + '000000', 'tm') + T(260, y + 16, '=  .' + off[i], 'tm') + T(360, y + 16, '-> sous-réseau n°' + (i + 1) + ' : 10.0.0.' + off[i] + '/26', 'ts');
});
s2 += T(10, 236, '2 bits empruntés -> 2^2 = 4 sous-réseaux ; nouveau masque = 24 + 2 = /26', 'ts');
const svg2 = svg(640, 250, 'Emprunt de deux bits de la partie hôte pour créer quatre sous-réseaux', s2);

// SVG 3 : plan hub and spoke
let s3 = '';
s3 += R(210, 14, 220, 156, 'net') + T(320, 36, 'VNet Hub 10.10.0.0/24', 'tb tc');
s3 += R(222, 48, 196, 34, 'box2') + T(320, 62, 'GatewaySubnet', 'ts tc') + T(320, 76, '10.10.0.0/27', 'ts tc');
s3 += R(222, 90, 196, 34, 'box2') + T(320, 104, 'AzureFirewallSubnet', 'ts tc') + T(320, 118, '10.10.0.64/26', 'ts tc');
s3 += R(222, 128, 196, 34, 'box2') + T(320, 142, 'AzureBastionSubnet', 'ts tc') + T(320, 156, '10.10.0.128/26', 'ts tc');
s3 += R(10, 40, 160, 110, 'st') + T(90, 62, 'VNet Spoke A', 'tb tc') + T(90, 80, '10.10.1.0/24', 'tm tc') + T(90, 104, 'web 10.10.1.0/25', 'ts tc') + T(90, 122, 'db 10.10.1.128/26', 'ts tc');
s3 += R(470, 40, 160, 110, 'st') + T(550, 62, 'VNet Spoke B', 'tb tc') + T(550, 80, '10.10.2.0/24', 'tm tc') + T(550, 104, 'web 10.10.2.0/25', 'ts tc') + T(550, 122, 'db 10.10.2.128/26', 'ts tc');
s3 += Ar(170, 92, 208, 92) + Ar(208, 108, 170, 108);
s3 += Ar(432, 92, 468, 92) + Ar(468, 108, 432, 108);
s3 += T(190, 82, 'peering', 'ts tc') + T(450, 82, 'peering', 'ts tc');
s3 += Ln(320, 170, 320, 212, 'dash');
s3 += T(330, 196, 'VPN S2S', 'ts');
s3 += R(210, 212, 220, 48, 'warn') + T(320, 234, 'On-premise 192.168.0.0/16', 't tc') + T(320, 250, 'aucun chevauchement', 'ts tc');
const svg3 = svg(640, 272, 'Plan d adressage hub and spoke avec un hub, deux spokes et un site on-premise sans chevauchement', s3);

module.exports = {
  id: 'net-03',
  title: 'Découper en sous-réseaux',
  minutes: 32,
  hook: "Tu achètes un grand terrain (ton VNet) et tu le divises en parcelles : une pour les serveurs web, une pour les bases de données, une pour la gestion. Le tout sans que deux parcelles se marchent dessus. Découper un réseau, c'est exactement ça, avec des puissances de 2. Une fois la méthode comprise, un plan d'adressage Azure se fait en 5 minutes.",
  objectives: [
    "Découper un réseau en sous-réseaux en empruntant des bits",
    "Lister les sous-réseaux d'un /16 en /24 et d'un /24 en /26",
    "Dimensionner un subnet selon le nombre d'hôtes (+5 réservées Azure)",
    "Détecter un chevauchement de plages et expliquer pourquoi le peering échoue",
    "Esquisser un plan d'adressage hub and spoke sans conflit"
  ],
  sections: [
    { h: "Pourquoi découper un VNet ?", html: `<p>Un VNet unique contient souvent des rôles différents : web, application, base de données, administration. On les sépare en <strong>subnets</strong> pour appliquer des <strong>NSG</strong> (pare-feu) et des <strong>routes</strong> différents à chacun, et pour garder un plan lisible. Le NSG et la table de routage s'associent au niveau du subnet.</p>` },
    { h: "La méthode : emprunter des bits", html: `<p>Pour découper, on « emprunte » des bits à la partie hôte et on les ajoute à la partie réseau :</p><ol><li>Choisis le nouveau préfixe (ex. de /24 vers /26 : on emprunte <strong>2 bits</strong>).</li><li>Nombre de sous-réseaux = <strong>2<sup>bits empruntés</sup></strong> = 2² = 4.</li><li>Taille de chaque bloc = <strong>2<sup>(32 - nouveau préfixe)</sup></strong> = 2⁶ = 64.</li><li>Liste les blocs en avançant de 64 en 64 : .0, .64, .128, .192.</li></ol>` },
    { h: "Schéma : les bits empruntés", svg: svg2, caption: "Les 2 bits empruntés (x) prennent les 4 valeurs 00, 01, 10, 11 : chacune est un sous-réseau différent." },
    { h: "Exemple 1 : un /16 en /24", html: `<p>On part de <code>10.0.0.0/16</code> (65 536 adresses). Pour avoir des /24 on emprunte 24 - 16 = <strong>8 bits</strong> -> 2⁸ = <strong>256 sous-réseaux</strong> de 256 adresses. Le 3<sup>e</sup> octet change, le 4<sup>e</sup> reste à 0 :</p><table><thead><tr><th>N°</th><th>Sous-réseau</th><th>Plage</th><th>Utilisables Azure</th></tr></thead><tbody><tr><td>1</td><td><code>10.0.0.0/24</code></td><td>10.0.0.0 - 10.0.0.255</td><td>251</td></tr><tr><td>2</td><td><code>10.0.1.0/24</code></td><td>10.0.1.0 - 10.0.1.255</td><td>251</td></tr><tr><td>3</td><td><code>10.0.2.0/24</code></td><td>10.0.2.0 - 10.0.2.255</td><td>251</td></tr><tr><td>...</td><td>...</td><td>...</td><td>...</td></tr><tr><td>256</td><td><code>10.0.255.0/24</code></td><td>10.0.255.0 - 10.0.255.255</td><td>251</td></tr></tbody></table>` },
    { h: "Exemple 2 : un /24 en /26", svg: svg1, caption: "Quatre blocs de 64 adresses. Chacun offre 64 - 5 = 59 adresses utilisables dans Azure." },
    { callout: "tip", html: "Découper un /24 en /27 : on emprunte 3 bits -> 8 sous-réseaux de 32 adresses : .0, .32, .64, .96, .128, .160, .192, .224 (27 utilisables Azure chacun). En /28 : 16 sous-réseaux de 16 adresses (11 utilisables)." },
    { h: "Dimensionner selon le nombre d'hôtes (+5 pour Azure)", html: `<p>Procédure : <strong>besoin + 5</strong>, puis on prend la <strong>puissance de 2 supérieure ou égale</strong> ; le préfixe est 32 - (nombre de bits hôte).</p><table><thead><tr><th>Besoin (ressources)</th><th>+5</th><th>Puissance de 2</th><th>Préfixe</th><th>Utilisables</th></tr></thead><tbody><tr><td>5</td><td>10</td><td>16</td><td><strong>/28</strong></td><td>11</td></tr><tr><td>25</td><td>30</td><td>32</td><td><strong>/27</strong></td><td>27</td></tr><tr><td>50</td><td>55</td><td>64</td><td><strong>/26</strong></td><td>59</td></tr><tr><td>120</td><td>125</td><td>128</td><td><strong>/25</strong></td><td>123</td></tr><tr><td>250</td><td>255</td><td>256</td><td><strong>/24</strong></td><td>251</td></tr><tr><td>500</td><td>505</td><td>512</td><td><strong>/23</strong></td><td>507</td></tr></tbody></table><p>En vrai, on garde de la marge : les VM Scale Sets, les endpoints privés, les nœuds AKS consomment des IP, et agrandir un subnet utilisé est pénible.</p>` },
    { callout: "trap", html: "Piège d'examen : « 30 VM » -> 30 + 5 = 35 -> il faut 64 adresses, donc /26 (et non /27 qui n'offre que 27 utilisables). Beaucoup se trompent en oubliant les 5 adresses réservées." },
    { widget: "subnet-trainer" },
    { h: "Chevauchements : pourquoi le peering échoue", html: `<p>Deux plages <strong>se chevauchent</strong> si une adresse appartient aux deux. Test rapide : écris les débuts et fins. <code>10.0.0.0/16</code> (10.0.0.0 à 10.0.255.255) contient entièrement <code>10.0.5.0/24</code> : chevauchement. <code>10.1.0.0/16</code> et <code>10.2.0.0/16</code> : aucun.</p><ul><li>À l'intérieur d'un VNet : les subnets doivent être <strong>dans</strong> l'address space et <strong>ne pas se chevaucher</strong> entre eux.</li><li>Entre VNets : le <strong>peering</strong> (liaison directe de deux VNets) et les VPN/ExpressRoute exigent des plages <strong>distinctes</strong>. Sinon le routeur ne saurait pas où envoyer un paquet vers 10.0.5.9 : « chez moi » ou « chez le voisin » ?</li></ul>` },
    { callout: "trap", html: "Piège d'examen : « Le peering entre VNet1 (10.0.0.0/16) et VNet2 (10.0.5.0/24) échoue. Pourquoi ? » -> chevauchement des address spaces. La solution : changer l'adressage d'un des deux VNets (il faut d'abord supprimer ses peerings). Un VNet peut avoir plusieurs address spaces, tous doivent être distincts de ceux du pair." },
    { h: "Plan d'adressage d'une entreprise : aperçu hub and spoke", html: `<p>Une entreprise réserve un grand bloc, par exemple <code>10.10.0.0/16</code> pour Azure, et distribue des /24 : un <strong>hub</strong> (services partagés : passerelle VPN, pare-feu, Bastion) et des <strong>spokes</strong> (une charge de travail chacun), reliés par peering. Le réseau sur site (on-premise) garde sa propre plage <code>192.168.0.0/16</code>.</p><table><thead><tr><th>Élément</th><th>Plage</th></tr></thead><tbody><tr><td>Hub VNet</td><td><code>10.10.0.0/24</code></td></tr><tr><td>GatewaySubnet</td><td><code>10.10.0.0/27</code></td></tr><tr><td>AzureFirewallSubnet</td><td><code>10.10.0.64/26</code></td></tr><tr><td>AzureBastionSubnet</td><td><code>10.10.0.128/26</code></td></tr><tr><td>Spoke A</td><td><code>10.10.1.0/24</code> (web /25 + db /26)</td></tr><tr><td>Spoke B</td><td><code>10.10.2.0/24</code></td></tr></tbody></table>` },
    { h: "Schéma : hub, spokes et site on-premise", svg: svg3, caption: "Aucune plage ne chevauche une autre : c'est la condition pour que peering et VPN fonctionnent." },
    { callout: "aws", html: "Côté AWS : même réflexe de planifier les CIDR de tes VPC avant d'établir un VPC peering ou un Transit Gateway : les CIDR qui se chevauchent sont refusés. Le modèle hub and spoke Azure ressemble à Transit Gateway + VPC AWS, sauf qu'Azure utilise un VNet hub et des peerings (ou Virtual WAN)." }
  ],
  awsBridge: "Dans AWS, tu choisis un CIDR de VPC puis des subnets par zone de disponibilité ; dans Azure tu choisis l'address space du VNet puis des subnets qui couvrent toute la région. Dans les deux, les règles sont les mêmes : pas de chevauchement entre subnets, pas de chevauchement entre VNets/VPC reliés (peering, VPN), et 5 adresses perdues par subnet. Un VPC peering AWS refuse des CIDR chevauchants comme un VNet peering Azure. Pour un plan d'entreprise, on réserve un grand bloc (ex. 10.10.0.0/16) par cloud et on le distribue.",
  keyPoints: [
    "Découper = emprunter k bits : 2^k sous-réseaux, préfixe + k",
    "Un /16 en /24 donne 256 sous-réseaux ; un /24 en /26 donne 4 blocs de 64 (.0 .64 .128 .192)",
    "Dimensionner : besoin + 5 -> puissance de 2 supérieure -> préfixe (50 ressources -> /26)",
    "Les subnets d'un VNet restent dans son address space et ne se chevauchent pas",
    "Le VNet peering (et VPN/ExpressRoute) exige des address spaces sans chevauchement",
    "Plan d'entreprise : un grand bloc (ex. 10.10.0.0/16) distribué en hub + spokes, plage on-premise distincte",
    "Prévoir de la marge : agrandir un subnet utilisé est contraignant"
  ],
  glossary: [
    { term: "Sous-réseau (subnet)", def: "Portion d'un réseau obtenue en empruntant des bits d'hôte." },
    { term: "Bits empruntés", def: "Bits pris à la partie hôte pour agrandir la partie réseau et créer des sous-réseaux." },
    { term: "Chevauchement (overlap)", def: "Situation où une même adresse appartient à deux plages : interdit entre subnets et entre VNets reliés." },
    { term: "VNet peering", def: "Connexion directe, via le backbone Microsoft, entre deux VNets (nécessite des plages distinctes)." },
    { term: "Hub and spoke", def: "Topologie : un VNet central (hub) de services partagés relié par peering à des VNets de charges de travail (spokes)." },
    { term: "GatewaySubnet", def: "Subnet au nom imposé réservé à la passerelle VPN/ExpressRoute (recommandé /27 ou plus)." },
    { term: "Supernet / agrégat", def: "Grand bloc (ex. /16) dans lequel on découpe l'ensemble des subnets." }
  ],
  lab: {
    title: "Planifier puis créer un plan d'adressage",
    goal: "Dimensionner, éviter les chevauchements et constater l'échec d'un peering avec plages chevauchantes.",
    cost: "Gratuit (VNets vides)",
    steps: [
      "Papier : découpe 172.16.0.0/16 en /20 : combien de sous-réseaux, lesquels sont les 4 premiers ? (16 ; 172.16.0.0, 172.16.16.0, 172.16.32.0, 172.16.48.0)",
      "Papier : découpe 192.168.5.0/24 en /27 et liste les 8 sous-réseaux.",
      "Papier : pour 40 serveurs web, 100 serveurs d'appli et 12 bases de données, donne le préfixe de chaque subnet (40+5 -> /26 ; 105 -> /25 ; 17 -> /27). Place-les dans 10.20.0.0/24 sans chevauchement : /25 en .0, /26 en .128, /27 en .192.",
      "CLI (sandbox ou abonnement) : crée vnet-hub 10.10.0.0/24, vnet-spoke-a 10.10.1.0/24 et vnet-bad 10.10.0.0/16.",
      "Crée le peering hub -> spoke-a : il réussit.",
      "Crée le peering hub -> bad : il échoue (address spaces qui se chevauchent). Lis le message d'erreur."
    ],
    cli: "az group create -n rg-net-lab3 -l westeurope\naz network vnet create -g rg-net-lab3 -n vnet-hub --address-prefixes 10.10.0.0/24 --subnet-name snet-mgmt --subnet-prefixes 10.10.0.0/26\naz network vnet create -g rg-net-lab3 -n vnet-spoke-a --address-prefixes 10.10.1.0/24\naz network vnet create -g rg-net-lab3 -n vnet-bad --address-prefixes 10.10.0.0/16\naz network vnet peering create -g rg-net-lab3 -n hub-to-a --vnet-name vnet-hub --remote-vnet vnet-spoke-a --allow-vnet-access\naz network vnet peering create -g rg-net-lab3 -n hub-to-bad --vnet-name vnet-hub --remote-vnet vnet-bad --allow-vnet-access",
    cleanup: "az group delete -n rg-net-lab3 --yes --no-wait",
    ref: "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_05-Implement_Intersite_Connectivity.html"
  },
  links: [
    { t: "Microsoft Learn — Peering de réseaux virtuels", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-peering-overview" },
    { t: "Microsoft Learn — Topologie réseau hub-and-spoke", u: "https://learn.microsoft.com/fr-fr/azure/architecture/networking/architecture/hub-spoke" },
    { t: "Microsoft Learn — Planifier des réseaux virtuels", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-vnet-plan-design-arm" }
  ],
  flashcards: [
    fc("Découper un réseau : que fait-on avec les bits ?", "On en emprunte à la partie hôte pour agrandir la partie réseau."),
    fc("Emprunter k bits donne combien de sous-réseaux ?", "2^k."),
    fc("Un /16 en /24 : combien de sous-réseaux ?", "256 (8 bits empruntés)."),
    fc("Un /24 en /26 : liste des sous-réseaux ?", ".0, .64, .128, .192 (blocs de 64)."),
    fc("Un /24 en /27 : combien de sous-réseaux et quelle taille ?", "8 sous-réseaux de 32 adresses."),
    fc("Méthode de dimensionnement Azure ?", "Besoin + 5, puissance de 2 supérieure, puis préfixe = 32 - bits hôte."),
    fc("Quel préfixe pour 50 VM dans Azure ?", "/26 (55 -> 64 adresses, 59 utilisables)."),
    fc("Quel préfixe pour 120 ressources dans Azure ?", "/25 (125 -> 128 adresses, 123 utilisables)."),
    fc("Pourquoi le peering échoue avec des plages qui se chevauchent ?", "Le routage ne peut pas décider vers quel VNet envoyer l'adresse en double."),
    fc("Deux subnets d'un même VNet peuvent-ils se chevaucher ?", "Non, jamais."),
    fc("Que contient un hub dans un hub and spoke ?", "Les services partagés : passerelle VPN, pare-feu, Bastion."),
    fc("Un subnet doit être inclus dans quoi ?", "Dans l'address space de son VNet.")
  ],
  quiz: [
    single('net-03-q1', "Tu dois découper 192.168.1.0/24 en 4 sous-réseaux de taille égale. Quel préfixe utilises-tu ?", ["/25", "/26", "/27", "/28"], 1, "4 sous-réseaux = 2 bits empruntés -> 24 + 2 = /26 (64 adresses chacun)."),
    single('net-03-q2', "Combien de sous-réseaux /20 obtiens-tu en découpant un /16 ?", ["4", "8", "16", "32"], 2, "20 - 16 = 4 bits empruntés -> 2^4 = 16 sous-réseaux."),
    single('net-03-q3', "Tu découpes 10.0.0.0/24 en sous-réseaux /26. Quel est le troisième sous-réseau ?", ["10.0.0.64/26", "10.0.0.96/26", "10.0.0.128/26", "10.0.0.192/26"], 2, "Les blocs sont .0, .64, .128, .192 : le troisième est 10.0.0.128/26."),
    single('net-03-q4', "Your company has 50 VMs to deploy in one Azure subnet. What is the smallest prefix that fits, knowing Azure reserves 5 addresses?", ["/27", "/26", "/25", "/28"], 1, "50 + 5 = 55 -> 64 adresses = /26 (59 utilisables). /27 n'offre que 27 utilisables."),
    single('net-03-q5', "VNet1 utilise 10.1.0.0/16. Quel address space pourrait être appairé (peering) avec VNet1 ?", ["10.1.128.0/17", "10.1.0.0/24", "10.2.0.0/16", "10.0.0.0/8"], 2, "10.2.0.0/16 ne chevauche pas 10.1.0.0/16. 10.1.128.0/17 et 10.1.0.0/24 sont inclus dans VNet1 ; 10.0.0.0/8 le contient."),
    multi('net-03-q6', "VNet1 utilise 10.10.0.0/16. Quels deux VNets peuvent être appairés avec VNet1 ? (Choisis 2 réponses)", ["10.10.200.0/24", "10.11.0.0/16", "192.168.0.0/24", "10.0.0.0/8"], [1, 2], "10.11.0.0/16 et 192.168.0.0/24 sont disjoints de 10.10.0.0/16. 10.10.200.0/24 est inclus dans VNet1 et 10.0.0.0/8 le contient."),
    yesno('net-03-q7', "Le VNet VNet1 a l'address space 10.0.0.0/24.", ["Les subnets 10.0.0.0/25 et 10.0.0.128/25 peuvent coexister", "Les subnets 10.0.0.0/26 et 10.0.0.32/27 peuvent coexister", "Un subnet 10.0.1.0/26 peut être créé dans VNet1"], [true, false, false], "/25 + /25 couvrent exactement le /24 : vrai. 10.0.0.32/27 (32 à 63) est inclus dans 10.0.0.0/26 (0 à 63) : chevauchement. 10.0.1.0 est hors de 10.0.0.0/24 : faux tant qu'on n'ajoute pas d'address space."),
    single('net-03-q8', "Combien d'adresses utilisables Azure offre un subnet /28 ?", ["16", "14", "11", "10"], 2, "16 - 5 = 11. 14 serait le calcul classique (-2)."),
    single('net-03-q9', "Un subnet doit héberger 250 ressources avec une IP privée chacune. Quel est le plus petit subnet Azure possible ?", ["/26", "/25", "/24", "/23"], 2, "250 + 5 = 255 <= 256 -> /24 (251 utilisables). /25 n'offre que 123."),
    order('net-03-q10', "Dans quel ordre planifies-tu les subnets d'un VNet ?", ["Lister le nombre de ressources par subnet", "Ajouter 5 et arrondir à la puissance de 2 supérieure", "En déduire le préfixe de chaque subnet", "Allouer les blocs sans chevauchement, des plus grands aux plus petits"], "On part du besoin, on ajoute les 5 adresses Azure, on arrondit, on calcule le préfixe, puis on place les blocs en commençant par les plus grands pour limiter les pertes d'alignement.")
  ]
};

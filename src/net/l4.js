const { svg, R, T, Ln, Ar, single, multi, yesno, order, fc } = require('./lib');

// SVG 1 : décision du paquet
let s1 = '';
s1 += R(180, 10, 280, 40, 'box2') + T(320, 28, 'Paquet à envoyer depuis 192.168.10.25/24', 't tc') + T(320, 44, 'vers une adresse de destination', 'ts tc');
s1 += Ar(320, 50, 320, 72);
s1 += R(150, 72, 340, 50, 'warn') + T(320, 94, 'La destination est-elle dans MON réseau ?', 't tc') + T(320, 112, '(IP destination ET mon masque = mon adresse réseau ?)', 'ts tc');
s1 += Ar(230, 122, 140, 164) + T(150, 148, 'OUI', 'tb');
s1 += Ar(410, 122, 500, 164) + T(472, 148, 'NON', 'tb');
s1 += R(20, 164, 240, 62, 'ok') + T(140, 188, 'Envoi direct sur le réseau local', 't tc') + T(140, 208, 'ex. vers 192.168.10.80', 'ts tc');
s1 += R(380, 164, 240, 62, 'net') + T(500, 188, 'Envoi à la passerelle par défaut', 't tc') + T(500, 208, 'ex. 192.168.10.1 pour 8.8.8.8', 'ts tc');
s1 += T(320, 250, 'Une machine ne sait pas router : elle sait seulement « chez moi » ou « envoie au routeur ».', 'ts tc');
const svg1 = svg(640, 262, 'Arbre de décision d un paquet : même réseau, envoi direct, sinon passerelle par défaut', s1);

// SVG 2 : longest prefix match
let s2 = T(20, 22, 'Table de routage du subnet', 'tb') + T(400, 22, 'Destinations', 'tb');
const routes = [['10.0.0.0/16', 'next hop : Virtual network'], ['10.0.1.0/24', 'next hop : Virtual appliance 10.0.2.4'], ['0.0.0.0/0', 'next hop : Internet']];
const dests = [['vers 10.0.9.9', 'correspond à /16 et /0 : /16 gagne'], ['vers 10.0.1.7', 'correspond à /16, /24 et /0 : /24 gagne'], ['vers 8.8.8.8', 'ne correspond qu\'à /0']];
routes.forEach((r, i) => {
  const y = 36 + i * 54;
  s2 += R(20, y, 330, 44, 'net') + T(34, y + 18, r[0], 'tm') + T(34, y + 35, r[1], 'ts');
  s2 += R(400, y, 230, 44, 'box2') + T(412, y + 18, dests[i][0], 'tm') + T(412, y + 35, dests[i][1], 'ts');
  s2 += Ar(398, y + 22, 352, y + 22);
});
// pour que la flèche 2 corresponde : dest 10.0.9.9 -> /16 (ligne 1), 10.0.1.7 -> /24 (ligne 2), 8.8.8.8 -> /0 (ligne 3)
s2 += T(320, 214, 'Règle : parmi les routes qui correspondent, on garde le préfixe le plus LONG (le plus précis).', 'ts tc');
const svg2 = svg(640, 228, 'Longest prefix match : la route au préfixe le plus long gagne', s2);

// SVG 3 : Azure UDR vers NVA + NAT Gateway
let s3 = '';
s3 += R(10, 40, 120, 64, 'net') + T(70, 64, 'VM 10.0.1.4', 't tc') + T(70, 84, 'subnet snet-app', 'ts tc');
s3 += Ar(130, 72, 178, 72) + T(154, 60, 'UDR', 'ts tc');
s3 += R(180, 40, 140, 64, 'warn') + T(250, 62, 'Firewall / NVA', 't tc') + T(250, 80, '10.0.2.4', 'tm tc') + T(250, 96, 'IP forwarding', 'ts tc');
s3 += Ar(320, 72, 368, 72) + T(344, 60, 'SNAT', 'ts tc');
s3 += R(370, 40, 130, 64, 'st') + T(435, 62, 'NAT Gateway', 't tc') + T(435, 80, '203.0.113.10', 'tm tc') + T(435, 96, 'IP publique', 'ts tc');
s3 += Ar(500, 72, 528, 72);
s3 += R(530, 40, 100, 64, 'box2') + T(580, 76, 'Internet', 't tc');
s3 += Ln(70, 104, 70, 140, 'dash');
s3 += R(10, 140, 330, 84, 'box2') + T(20, 160, 'Route table rt-app (associée à snet-app)', 'tb');
s3 += T(20, 182, '0.0.0.0/0      ->  Virtual appliance 10.0.2.4', 'tm') + T(20, 202, '10.0.0.0/16   ->  Virtual network (route système)', 'tm');
s3 += T(360, 160, '5 types de next hop :', 'tb') + T(360, 180, 'Virtual network gateway', 'ts') + T(360, 196, 'Virtual network · Internet', 'ts') + T(360, 212, 'Virtual appliance · None', 'ts');
const svg3 = svg(640, 238, 'Subnet Azure dont la route 0.0.0.0/0 envoie vers un pare-feu virtuel puis un NAT Gateway vers Internet', s3);

module.exports = {
  id: 'net-04',
  title: 'Routage, passerelle et NAT',
  minutes: 33,
  hook: "Tu veux envoyer un colis. Si le destinataire habite ton immeuble, tu le lui remets en mains propres. Sinon, tu le déposes au bureau de poste (la passerelle), qui le fait suivre de bureau en bureau (les routeurs) jusqu'à destination. Et le bureau de poste colle sa propre adresse sur le colis pour que la réponse revienne chez lui : c'est le NAT. Azure utilise les mêmes idées, avec des tables de routage que tu peux modifier.",
  objectives: [
    "Expliquer comment une machine décide : même réseau ou passerelle par défaut",
    "Lire une table de routage et appliquer le longest prefix match",
    "Définir la route par défaut 0.0.0.0/0",
    "Expliquer NAT / PAT et la différence IP privée / IP publique",
    "Citer les routes système Azure, les UDR et les types de next hop",
    "Savoir à quoi sert un NAT Gateway"
  ],
  sections: [
    { h: "Comment un paquet décide de son chemin", html: `<p>Chaque machine connaît trois choses : son IP, son masque et l'IP de sa <strong>passerelle par défaut</strong> (<em>default gateway</em>), un routeur de son réseau. Pour chaque paquet elle teste : <em>« l'adresse de destination est-elle dans mon réseau ? »</em> (IP destination ET mon masque = mon adresse réseau).</p><ul><li><strong>Oui</strong> -> envoi direct sur le réseau local (via l'adresse MAC, trouvée par ARP).</li><li><strong>Non</strong> -> envoi à la passerelle par défaut, qui décide à son tour.</li></ul><p>Exemple : 192.168.10.25/24 vers 192.168.10.80 -> même réseau (192.168.10.0), direct. Vers 8.8.8.8 -> autre réseau -> passerelle 192.168.10.1.</p>` },
    { h: "Schéma : la décision du paquet", svg: svg1, caption: "Dans un subnet Azure, la passerelle par défaut est l'adresse .1 du subnet (une des 5 réservées)." },
    { h: "Table de routage et longest prefix match", html: `<p>Un routeur possède une <strong>table de routage</strong> : une liste de lignes <em>préfixe de destination -> prochain saut</em> (<em>next hop</em>). Quand plusieurs lignes correspondent, il choisit celle au <strong>préfixe le plus long</strong> (<em>longest prefix match</em>) : c'est la plus précise.</p><p>La <strong>route par défaut</strong> est <code>0.0.0.0/0</code> : préfixe de longueur 0, elle correspond à TOUT. Comme elle est la moins précise, elle ne s'applique qu'en dernier recours : « si rien d'autre ne correspond, envoie par là ».</p>` },
    { h: "Schéma : le préfixe le plus long gagne", svg: svg2, caption: "10.0.1.7 correspond à trois routes ; le /24 est le plus précis donc il l'emporte." },
    { callout: "tip", html: "Mémo : « le plus précis gagne ». /32 > /24 > /16 > /0. Ce n'est PAS le plus grand réseau qui gagne, c'est le plus petit (le plus de bits en commun)." },
    { h: "NAT et PAT : IP privées vs publiques", html: `<p>Les adresses privées ne sont pas routées sur Internet. Pour sortir, le routeur/pare-feu remplace l'adresse source privée par une adresse <strong>publique</strong> : c'est le <strong>NAT</strong> (<em>Network Address Translation</em>). Comme il y a bien plus de machines privées que d'IP publiques, on fait du <strong>PAT</strong> (<em>Port Address Translation</em>) : plusieurs machines partagent la même IP publique, distinguées par le <strong>port source</strong>.</p><table><thead><tr><th>Source privée (avant)</th><th>Source publique (après NAT)</th></tr></thead><tbody><tr><td>10.0.0.5 : 50001</td><td>203.0.113.10 : 62001</td></tr><tr><td>10.0.0.6 : 50001</td><td>203.0.113.10 : 62002</td></tr><tr><td>10.0.0.7 : 41234</td><td>203.0.113.10 : 62003</td></tr></tbody></table><p>Le routeur garde cette table : quand la réponse arrive sur 203.0.113.10:62002, il sait qu'elle est pour 10.0.0.6:50001. Conséquence : une machine privée peut <em>initier</em> une connexion vers Internet, mais Internet ne peut pas l'initier vers elle (sans règle de redirection de port ou IP publique dédiée).</p><p><em>(203.0.113.0/24 est une plage réservée aux exemples de documentation.)</em></p>` },
    { h: "Traceroute : voir le chemin", html: `<p>Chaque paquet porte un compteur <strong>TTL</strong> (<em>Time To Live</em>) décrémenté à chaque routeur. À 0, le routeur jette le paquet et renvoie un message ICMP « Time Exceeded ». <code>traceroute</code> (Linux, <code>tracert</code> sous Windows) envoie des paquets avec TTL = 1, 2, 3... : chaque routeur répond à son tour, ce qui dévoile le chemin.</p><pre>tracert 8.8.8.8
 1   &lt;1 ms   192.168.10.1     (passerelle locale)
 2    5 ms    10.20.0.1        (routeur du FAI)
 3   12 ms    172.253.1.1
 ...
 9   25 ms    8.8.8.8</pre><p>Utile pour trouver où le trafic s'arrête. Dans Azure, certains sauts ne répondent pas (<code>* * *</code>) : c'est normal, pas forcément une panne.</p>` },
    { h: "Lien Azure : routes système, UDR et next hop", html: `<p>Chaque subnet Azure a déjà une table de routage <strong>système</strong>, sans rien configurer :</p><table><thead><tr><th>Préfixe</th><th>Next hop</th></tr></thead><tbody><tr><td>address space du VNet (ex. 10.0.0.0/16)</td><td>Virtual network</td></tr><tr><td>0.0.0.0/0</td><td>Internet</td></tr><tr><td>10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10</td><td>None (trafic abandonné)</td></tr></tbody></table><p>Grâce au longest prefix match, 10.0.1.4 va au « Virtual network » (le /16 du VNet est plus précis que le /8 « None »), tandis que 10.50.0.1 (hors VNet) est abandonné. Les peerings, les passerelles VPN et BGP ajoutent d'autres routes système.</p><p>Pour imposer ton chemin, tu crées une <strong>route table</strong> avec des <strong>User-Defined Routes (UDR)</strong> et tu l'associes à un ou plusieurs <strong>subnets</strong>. À préfixe égal : UDR prioritaire sur BGP, BGP prioritaire sur système.</p><p>Types de <strong>next hop</strong> : <strong>Virtual network gateway</strong> (VPN/ExpressRoute), <strong>Virtual network</strong>, <strong>Internet</strong>, <strong>Virtual appliance</strong> (pare-feu/NVA : tu donnes son IP privée) et <strong>None</strong> (on jette le trafic).</p>` },
    { h: "Schéma : forcer le trafic vers un pare-feu, puis NAT", svg: svg3, caption: "Cas classique : UDR 0.0.0.0/0 vers un pare-feu virtuel (appliance), qui sort par un NAT Gateway." },
    { callout: "trap", html: "Piège d'examen : pour passer par une appliance virtuelle (NVA, Azure Firewall), il faut (1) une route table avec une UDR next hop type <strong>Virtual appliance</strong> + IP privée de l'appliance, (2) l'associer au <strong>subnet</strong> (pas à la VM, pas au VNet) et (3) activer <strong>IP forwarding</strong> sur la carte réseau de la NVA (et dans son OS). Oublier l'un des trois = trafic perdu. Next hop <strong>None</strong> = bloquer le trafic vers un préfixe." },
    { h: "NAT Gateway : une sortie Internet prévisible", html: `<p>Le <strong>NAT Gateway</strong> est une ressource associée à un ou plusieurs <strong>subnets</strong> : tout le trafic <em>sortant</em> vers Internet de ces subnets est traduit (PAT) vers une ou plusieurs <strong>IP publiques Standard</strong> statiques que tu contrôles. Pratique quand un partenaire doit autoriser « ton » IP, ou pour éviter l'épuisement de ports SNAT. Il ne gère que le sortant (pas d'entrant initié depuis Internet).</p><p>Les nouveaux VNets créés avec les API postérieures au 31 mars 2026 ont des subnets privés par défaut (accès sortant par défaut désactivé ; les VNets existants ne changent pas). Pour ces subnets, il faut prévoir explicitement une sortie : NAT Gateway, IP publique sur la VM, load balancer ou pare-feu.</p>` },
    { callout: "aws", html: "Côté AWS : la table de routage d'un subnet AWS associe un préfixe à une cible (Internet Gateway, NAT Gateway, Transit Gateway...). Dans Azure, il n'y a pas d'« Internet Gateway » : la route système 0.0.0.0/0 -> Internet existe d'office. Le NAT Gateway Azure se pose sur un subnet (AWS : dans un subnet public + route dans les subnets privés). Les UDR Azure ressemblent aux routes d'une route table AWS, mais l'association se fait au subnet." }
  ],
  awsBridge: "Routage : les concepts (longest prefix match, route par défaut 0.0.0.0/0, NAT) sont identiques. AWS demande de créer des Route Tables avec Internet Gateway / NAT Gateway comme cibles ; Azure fournit des routes système automatiques (VNet, Internet, None pour les plages privées hors VNet) et tu les surcharges avec des UDR dont les next hop sont Virtual network gateway, Virtual network, Internet, Virtual appliance ou None. Le NAT Gateway est présent dans les deux clouds, mais Azure l'associe directement au subnet, sans distinction « subnet public » / « subnet privé ».",
  keyPoints: [
    "Même réseau -> envoi direct ; sinon -> passerelle par défaut (.1 d'un subnet Azure)",
    "Table de routage : préfixe -> next hop ; le préfixe le plus long (le plus précis) gagne",
    "Route par défaut 0.0.0.0/0 = « tout le reste », moins précise de toutes",
    "NAT/PAT : IP privée + port source traduits en IP publique + port ; sortie possible, entrée non initiée",
    "Azure : routes système automatiques ; UDR dans une route table associée à un subnet",
    "Next hop Azure : Virtual network gateway, Virtual network, Internet, Virtual appliance, None",
    "NVA : UDR + association au subnet + IP forwarding activé ; NAT Gateway = sortie Internet à IP fixe par subnet"
  ],
  glossary: [
    { term: "Passerelle par défaut", def: "Routeur vers lequel une machine envoie tout ce qui sort de son réseau." },
    { term: "Table de routage", def: "Liste de règles préfixe de destination -> next hop." },
    { term: "Longest prefix match", def: "Règle : parmi les routes correspondantes, celle au préfixe le plus long l'emporte." },
    { term: "Route par défaut", def: "0.0.0.0/0, correspond à toute destination, utilisée en dernier recours." },
    { term: "NAT / PAT", def: "Traduction d'adresse (et de port) source privée vers une IP publique." },
    { term: "UDR", def: "User-Defined Route : route personnalisée dans une route table Azure." },
    { term: "Next hop", def: "Prochain équipement/type vers lequel envoyer le paquet (Virtual appliance, Internet, None...)." },
    { term: "NVA", def: "Network Virtual Appliance : VM qui fait office de pare-feu/routeur ; nécessite IP forwarding." }
  ],
  lab: {
    title: "Créer une route table et un NAT Gateway",
    goal: "Voir une UDR vers une appliance, une route None, et associer un NAT Gateway à un subnet.",
    cost: "Quelques centimes si supprimé dans l'heure (NAT Gateway et IP publique Standard facturés à l'heure)",
    steps: [
      "Papier : table = 10.0.0.0/16 -> VNet ; 10.0.1.0/24 -> Virtual appliance 10.0.2.4 ; 0.0.0.0/0 -> Internet. Donne la route choisie pour 10.0.1.9 (/24), 10.0.7.7 (/16), 1.1.1.1 (/0), 10.0.1.255 (/24).",
      "Crée le VNet et le subnet snet-app (CLI ci-dessous).",
      "Crée la route table rt-app avec une UDR 0.0.0.0/0 vers 10.0.2.4 (Virtual appliance) et une route 10.0.9.0/24 next hop None.",
      "Associe rt-app au subnet snet-app et liste les routes.",
      "Portail : Route tables > rt-app > Routes ; Subnets : vérifie l'association.",
      "Optionnel : crée une IP publique Standard + un NAT Gateway et associe-le au subnet."
    ],
    cli: "az group create -n rg-net-lab4 -l westeurope\naz network vnet create -g rg-net-lab4 -n vnet-lab --address-prefixes 10.0.0.0/16 --subnet-name snet-app --subnet-prefixes 10.0.1.0/24\naz network route-table create -g rg-net-lab4 -n rt-app\naz network route-table route create -g rg-net-lab4 --route-table-name rt-app -n to-nva --address-prefix 0.0.0.0/0 --next-hop-type VirtualAppliance --next-hop-ip-address 10.0.2.4\naz network route-table route create -g rg-net-lab4 --route-table-name rt-app -n block-db --address-prefix 10.0.9.0/24 --next-hop-type None\naz network vnet subnet update -g rg-net-lab4 --vnet-name vnet-lab -n snet-app --route-table rt-app\naz network route-table route list -g rg-net-lab4 --route-table-name rt-app -o table\naz network public-ip create -g rg-net-lab4 -n pip-nat --sku Standard --allocation-method Static\naz network nat gateway create -g rg-net-lab4 -n natgw --public-ip-addresses pip-nat\naz network vnet subnet update -g rg-net-lab4 --vnet-name vnet-lab -n snet-app --nat-gateway natgw",
    cleanup: "az group delete -n rg-net-lab4 --yes --no-wait",
    ref: "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_05-Implement_Intersite_Connectivity.html"
  },
  links: [
    { t: "Microsoft Learn — Routage du trafic de réseau virtuel", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-udr-overview" },
    { t: "Microsoft Learn — Créer, modifier ou supprimer une table de routage", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/manage-route-table" },
    { t: "Microsoft Learn — Qu'est-ce qu'Azure NAT Gateway ?", u: "https://learn.microsoft.com/fr-fr/azure/nat-gateway/nat-overview" }
  ],
  flashcards: [
    fc("Qu'est-ce que la passerelle par défaut ?", "Le routeur du réseau local vers lequel on envoie tout paquet destiné à un autre réseau."),
    fc("Comment sait-on qu'une destination est sur le même réseau ?", "IP destination ET masque = adresse de mon réseau."),
    fc("Que signifie longest prefix match ?", "Parmi les routes qui correspondent, on prend celle au préfixe le plus long."),
    fc("À quoi correspond 0.0.0.0/0 ?", "À la route par défaut : toutes les destinations, utilisée en dernier recours."),
    fc("Différence entre NAT et PAT ?", "PAT partage une IP publique entre plusieurs machines en distinguant les ports sources."),
    fc("Que fait traceroute ?", "Envoie des paquets avec TTL croissant ; chaque routeur répond « Time Exceeded », ce qui révèle le chemin."),
    fc("Quelles routes Azure existent sans rien configurer ?", "Routes système : VNet (Virtual network), 0.0.0.0/0 (Internet), plages privées hors VNet (None)."),
    fc("Que veut dire UDR ?", "User-Defined Route, route personnalisée dans une route table."),
    fc("À quoi associe-t-on une route table Azure ?", "À un ou plusieurs subnets."),
    fc("Les 5 types de next hop Azure ?", "Virtual network gateway, Virtual network, Internet, Virtual appliance, None."),
    fc("Que faut-il activer sur une NVA pour qu'elle route le trafic ?", "IP forwarding sur sa carte réseau (et dans l'OS)."),
    fc("À quoi sert un NAT Gateway ?", "Fournir aux subnets une sortie Internet via des IP publiques statiques (trafic sortant uniquement).")
  ],
  quiz: [
    single('net-04-q1', "Une VM 10.0.0.5/24 envoie un paquet vers 10.0.0.200. Que fait-elle ?", ["Elle l'envoie à la passerelle par défaut", "Elle l'envoie directement sur le réseau local", "Elle le jette", "Elle le passe par le NAT"], 1, "10.0.0.200 est dans 10.0.0.0/24 : même réseau, envoi direct. La passerelle n'est utilisée que pour les autres réseaux."),
    single('net-04-q2', "Une table de routage contient 10.0.0.0/16 -> Virtual network ; 10.0.1.0/24 -> Virtual appliance ; 0.0.0.0/0 -> Internet. Quelle route est utilisée pour 10.0.1.7 ?", ["10.0.0.0/16", "10.0.1.0/24", "0.0.0.0/0", "Aucune"], 1, "Les trois correspondent ; le préfixe le plus long (/24) gagne."),
    single('net-04-q3', "Your company must inspect all Internet-bound traffic from a subnet with an Azure Firewall. What should you create?", ["Une route 0.0.0.0/0 avec next hop Virtual appliance (IP du pare-feu) associée au subnet", "Une route 0.0.0.0/0 avec next hop Internet", "Un NSG sortant qui autorise tout", "Un peering vers le VNet du pare-feu uniquement"], 0, "Une UDR 0.0.0.0/0 next hop Virtual appliance envoie tout vers le pare-feu. Next hop Internet est déjà la route système ; un NSG filtre mais ne redirige pas ; un peering seul ne force pas le trafic."),
    single('net-04-q4', "Quel type de next hop fait abandonner le trafic vers un préfixe ?", ["Internet", "Virtual network", "None", "Virtual appliance"], 2, "None jette les paquets : utile pour bloquer un préfixe."),
    multi('net-04-q5', "Pour faire passer le trafic d'un subnet par une NVA, quelles deux actions sont nécessaires ? (Choisis 2 réponses)", ["Activer IP forwarding sur la carte réseau de la NVA", "Créer une route table avec une UDR next hop Virtual appliance et l'associer au subnet", "Affecter une IP publique à la NVA", "Créer un peering avec le VNet de la NVA"], [0, 1], "IP forwarding permet à la NVA de relayer des paquets qui ne lui sont pas destinés ; l'UDR associée au subnet redirige le trafic. L'IP publique et le peering ne sont pas requis."),
    single('net-04-q6', "Que fournit un Azure NAT Gateway ?", ["Une connectivité sortante vers Internet via des IP publiques statiques pour un subnet", "Un équilibrage de charge entrant", "Un tunnel VPN site à site", "Un filtrage L7 des requêtes web"], 0, "Le NAT Gateway ne gère que le sortant (SNAT) ; les autres réponses décrivent Load Balancer, VPN Gateway et Application Gateway/WAF."),
    yesno('net-04-q7', "Tu analyses le routage d'un subnet.", ["La route 0.0.0.0/0 correspond à toutes les destinations", "Une route /16 est prioritaire sur une route /24 parce que le réseau est plus grand", "Un paquet vers une IP du même subnet passe par la passerelle par défaut"], [true, false, false], "0.0.0.0/0 est la route par défaut : vrai. C'est le préfixe le plus long (/24) qui gagne : faux. Une destination locale est envoyée directement : faux."),
    single('net-04-q8', "Quel mécanisme traceroute utilise-t-il pour découvrir les routeurs ?", ["Le champ TTL et les réponses ICMP Time Exceeded", "Des requêtes DNS inverses", "Le protocole ARP", "Des tunnels VPN"], 0, "Le TTL est incrémenté ; chaque routeur qui le voit atteindre 0 répond Time Exceeded."),
    single('net-04-q9', "Dans le PAT, comment le routeur distingue-t-il plusieurs machines privées partageant la même IP publique ?", ["Par le port source traduit", "Par l'adresse MAC", "Par le TTL", "Par le masque"], 0, "Chaque connexion reçoit un port source public distinct dans la table de traduction."),
    order('net-04-q10', "Dans quel ordre un paquet de 10.0.1.4 vers 8.8.8.8 est-il traité ?", ["La VM constate que 8.8.8.8 n'est pas dans son réseau", "Elle envoie le paquet à la passerelle par défaut (.1)", "Azure applique la route au préfixe le plus long (0.0.0.0/0 ou l'UDR associée)", "Le paquet part vers le next hop, puis est traduit en IP publique avant Internet"], "La VM teste son réseau, envoie à la passerelle, le routage Azure choisit la route (UDR ou route système), puis le NAT/SNAT remplace l'IP source privée.")
  ]
};

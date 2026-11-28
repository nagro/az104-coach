const { svg, R, T, L, S, M, Y, O, lesson, ref } = require('./vna-lib');

const s1 = svg(680, 260, 'Ordre d’évaluation des NSG : entrant puis sortant',
  R('warn', 20, 30, 110, 60) + T('tb tc', 75, 66, 'Internet') +
  R('net', 190, 30, 130, 60) + T('tb tc', 255, 56, 'NSG subnet') + T('ts tc', 255, 76, 'évalué en 1er') +
  R('net', 380, 30, 130, 60) + T('tb tc', 445, 56, 'NSG NIC') + T('ts tc', 445, 76, 'évalué en 2e') +
  R('box2', 570, 30, 90, 60) + T('tb tc', 615, 66, 'VM') +
  L('arrow', 130, 60, 190, 60, true) + L('arrow', 320, 60, 380, 60, true) + L('arrow', 510, 60, 570, 60, true) +
  T('tb', 20, 118, 'Entrant (Internet vers VM)') +
  R('box2', 20, 150, 90, 60) + T('tb tc', 65, 186, 'VM') +
  R('net', 130, 150, 130, 60) + T('tb tc', 195, 176, 'NSG NIC') + T('ts tc', 195, 196, 'évalué en 1er') +
  R('net', 320, 150, 130, 60) + T('tb tc', 385, 176, 'NSG subnet') + T('ts tc', 385, 196, 'évalué en 2e') +
  R('warn', 510, 150, 110, 60) + T('tb tc', 565, 186, 'Internet') +
  L('arrow', 110, 180, 130, 180, true) + L('arrow', 260, 180, 320, 180, true) + L('arrow', 450, 180, 510, 180, true) +
  T('tb', 20, 140, 'Sortant (VM vers Internet)') +
  T('ts', 20, 240, 'Un refus à n’importe quelle étape bloque le paquet. Les deux NSG doivent autoriser.'));

const s2 = svg(680, 330, 'Règles NSG par priorité : première correspondance',
  R('box', 20, 20, 640, 30) + T('tb', 30, 40, 'Prio') + T('tb', 90, 40, 'Nom') + T('tb', 270, 40, 'Source') + T('tb', 390, 40, 'Port') + T('tb', 470, 40, 'Proto') + T('tb', 560, 40, 'Action') +
  R('ok', 20, 56, 640, 28) + T('tm', 30, 75, '100') + T('t', 90, 75, 'Allow-HTTPS') + T('t', 270, 75, 'Internet') + T('t', 390, 75, '443') + T('t', 470, 75, 'TCP') + T('tb', 560, 75, 'Allow') +
  R('ko', 20, 88, 640, 28) + T('tm', 30, 107, '200') + T('t', 90, 107, 'Deny-RDP') + T('t', 270, 107, 'Internet') + T('t', 390, 107, '3389') + T('t', 470, 107, 'TCP') + T('tb', 560, 107, 'Deny') +
  R('ok', 20, 120, 640, 28) + T('tm', 30, 139, '300') + T('t', 90, 139, 'Allow-SSH-Admin') + T('t', 270, 139, '203.0.113.0/24') + T('t', 390, 139, '22') + T('t', 470, 139, 'TCP') + T('tb', 560, 139, 'Allow') +
  R('box2', 20, 152, 640, 28) + T('tm', 30, 171, '65000') + T('t', 90, 171, 'AllowVnetInBound') + T('t', 270, 171, 'VirtualNetwork') + T('t', 390, 171, 'tous') + T('t', 470, 171, 'tous') + T('tb', 560, 171, 'Allow') +
  R('box2', 20, 184, 640, 28) + T('tm', 30, 203, '65500') + T('t', 90, 203, 'DenyAllInBound') + T('t', 270, 203, 'tous') + T('t', 390, 203, 'tous') + T('t', 470, 203, 'tous') + T('tb', 560, 203, 'Deny') +
  T('t', 20, 240, 'Paquet 1 : Internet vers 443/TCP : prio 100 correspond, Allow, on s’arrête.') +
  T('t', 20, 264, 'Paquet 2 : Internet vers 3389/TCP : prio 200, Deny, on s’arrête.') +
  T('t', 20, 288, 'Paquet 3 : Internet vers 8080/TCP : rien de 100 à 300, DenyAllInBound (65500).') +
  T('ts', 20, 314, 'Le plus petit numéro gagne ; une fois une règle appliquée, les suivantes ne sont plus lues.'));

const s3 = svg(680, 300, 'Application Security Groups : règles par rôle',
  R('net', 20, 20, 640, 260) + T('tb', 34, 44, 'VNet / un seul NSG') +
  R('st', 50, 70, 170, 90) + T('tb tc', 135, 96, 'ASG-web') + R('box', 62, 110, 70, 36) + T('ts tc', 97, 133, 'vm-web1') + R('box', 140, 110, 70, 36) + T('ts tc', 175, 133, 'vm-web2') +
  R('cp', 260, 70, 170, 90) + T('tb tc', 345, 96, 'ASG-app') + R('box', 272, 110, 70, 36) + T('ts tc', 307, 133, 'vm-app1') + R('box', 350, 110, 70, 36) + T('ts tc', 385, 133, 'vm-app2') +
  R('id', 470, 70, 170, 90) + T('tb tc', 555, 96, 'ASG-db') + R('box', 520, 110, 70, 36) + T('ts tc', 555, 133, 'vm-sql') +
  L('arrow', 220, 115, 260, 115, true) + L('arrow', 430, 115, 470, 115, true) +
  R('box2', 50, 190, 590, 70) + T('tm', 62, 214, 'Prio 100  Allow  ASG-web  vers  ASG-app  port 8080') + T('tm', 62, 238, 'Prio 110  Allow  ASG-app  vers  ASG-db   port 1433'));

const base = {
  title: 'NSG et ASG : filtrer le trafic', minutes: 35,
  hook: 'Le NSG, c’est le vigile de l’immeuble : il regarde chaque visiteur (paquet) avec une liste de consignes numérotées. Il lit la liste par ordre de numéro, applique la première consigne qui correspond, et ignore le reste. Il y a un vigile à la porte de l’étage (subnet) et un autre à la porte de l’appartement (NIC) : le visiteur doit passer les deux.',
  objectives: [
    'Dire où s’associe un NSG et dans quel ordre il est évalué',
    'Lire une liste de règles et décider si un paquet passe',
    'Connaître les règles par défaut et les service tags',
    'Utiliser des ASG pour écrire des règles par rôle',
    'Diagnostiquer avec effective security rules et IP flow verify'
  ],
  sections: [
    { h: 'NSG : où et comment ?', html: "<p>Un <strong>Network Security Group (NSG)</strong> est un pare-feu réseau <strong>stateful</strong> de couche 3/4 : une liste de règles qui autorisent ou refusent le trafic. Il s’associe à un <strong>subnet</strong> et/ou à une <strong>NIC</strong> (jamais directement à une VM). Un NSG peut servir plusieurs subnets/NICs, mais un subnet ou une NIC n’a qu’un NSG.</p><ul><li><strong>Entrant</strong> : NSG du subnet d’abord, puis NSG de la NIC.</li><li><strong>Sortant</strong> : NSG de la NIC d’abord, puis NSG du subnet.</li><li>Il faut que <em>les deux</em> autorisent : un seul refus suffit à bloquer.</li><li>Stateful : si la requête est autorisée, la réponse est autorisée automatiquement.</li></ul>" },
    { h: 'Schéma : ordre d’évaluation', svg: s1, caption: 'Entrant : subnet puis NIC. Sortant : NIC puis subnet.' },
    { callout: 'trap', html: "Piège d’examen : le NSG du subnet autorise 80, la NIC n’a aucun NSG : le trafic passe. Mais si la NIC a un NSG sans règle pour 80, la règle par défaut <code>DenyAllInBound</code> bloque. <strong>Les deux niveaux se cumulent</strong>." },
    { h: 'Les règles : 5-tuple et priorité', html: "<p>Une règle est définie par <strong>source</strong> (IP, CIDR, service tag, ASG), <strong>port source</strong>, <strong>destination</strong>, <strong>port destination</strong>, <strong>protocole</strong> (TCP, UDP, ICMP, Any) + <strong>action</strong> (Allow/Deny) + <strong>priorité</strong> + <strong>direction</strong>.</p><ul><li>Priorité personnalisée : <code>100</code> à <code>4096</code>.</li><li><span class='hl'>Le plus petit nombre gagne</span> ; à la première correspondance, l’évaluation s’arrête.</li><li>Règles par défaut non supprimables, priorités 65000+.</li></ul>" },
    { h: 'Schéma : lecture d’une liste de règles', svg: s2, caption: 'Trois paquets, trois résultats : on lit de haut en bas et on s’arrête à la première règle qui correspond.' },
    { h: 'Règles par défaut', html: "<table><thead><tr><th>Direction</th><th>Prio</th><th>Nom</th><th>Effet</th></tr></thead><tbody><tr><td>Entrant</td><td>65000</td><td>AllowVnetInBound</td><td>Autorise VirtualNetwork vers VirtualNetwork</td></tr><tr><td>Entrant</td><td>65001</td><td>AllowAzureLoadBalancerInBound</td><td>Autorise les sondes du Load Balancer</td></tr><tr><td>Entrant</td><td>65500</td><td>DenyAllInBound</td><td>Refuse tout le reste</td></tr><tr><td>Sortant</td><td>65000</td><td>AllowVnetOutBound</td><td>VirtualNetwork vers VirtualNetwork</td></tr><tr><td>Sortant</td><td>65001</td><td>AllowInternetOutBound</td><td>Vers Internet</td></tr><tr><td>Sortant</td><td>65500</td><td>DenyAllOutBound</td><td>Refuse le reste</td></tr></tbody></table><p>Conséquence : <strong>Internet vers VM</strong> est bloqué par défaut ; <strong>VM vers Internet</strong> est autorisé (côté NSG) ; <strong>VNet vers VNet</strong> (y compris peerés) est autorisé.</p>" },
    { callout: 'tip', html: "Pour <em>bloquer</em> un trafic autorisé par défaut (ex. VNet vers VNet), crée une règle Deny avec une priorité plus petite (ex. 100-4096) : tu ne peux pas modifier les règles par défaut, mais tu peux les surcharger." },
    { h: 'Service tags', html: "<p>Un <strong>service tag</strong> regroupe les préfixes IP d’un service Azure, maintenus par Microsoft : <code>Internet</code>, <code>VirtualNetwork</code> (espace du VNet, VNets peerés, on-premises connecté), <code>AzureLoadBalancer</code>, <code>Storage</code>, <code>Sql</code>, <code>AzureCloud</code>, etc. Tu évites de gérer des listes d’IP qui changent.</p>" },
    { h: 'Application Security Groups (ASG)', html: "<p>Un <strong>ASG</strong> regroupe des NIC par <strong>rôle applicatif</strong> (web, app, db). Tu l’utilises comme source ou destination dans une règle : plus besoin de gérer des IP. Ajouter une VM au rôle = rattacher sa NIC à l’ASG.</p><ul><li>Les NIC d’un ASG doivent être dans le même VNet.</li><li>Source et destination d’une règle doivent être dans le même VNet.</li></ul>" },
    { h: 'Schéma : règles par ASG', svg: s3, caption: 'Deux règles suffisent pour trois tiers, quel que soit le nombre de VMs.' },
    { callout: 'aws', html: "Côté AWS : le Security Group est stateful, au niveau de l’interface, <em>allow uniquement</em>, sans priorité. Le NSG Azure est stateful aussi, mais a des règles <strong>Deny</strong> et des <strong>priorités</strong>. NACL AWS (subnet, stateless, numérotée, allow+deny) ≈ le NSG associé au subnet, avec la différence que le NSG est <em>stateful</em>. L’ASG ressemble à un SG qui sert de source dans une règle d’un autre SG." },
    { h: 'Diagnostic : effective security rules et IP flow verify', html: "<ul><li><strong>Effective security rules</strong> (sur une NIC) : la fusion de toutes les règles du NSG subnet et du NSG NIC. Portail : VM &gt; Networking, ou NIC &gt; Effective security rules.</li><li><strong>IP flow verify</strong> (<em>Network Watcher</em>) : tu donnes VM, direction, protocole, IP/ports locaux et distants ; il répond Allow/Deny et <strong>nomme la règle</strong> responsable.</li><li><strong>NSG diagnostic</strong> : même idée, sur une cible.</li></ul><p>Les journaux de flux (flow logs) enregistrent le trafic ; les NSG flow logs sont remplacés progressivement par les <strong>VNet flow logs</strong>.</p>" },
    { h: 'Exercice : ce paquet passe-t-il ?', html: "<p>Règles entrantes du NSG (voir schéma de règles plus haut) : 100 Allow 443/TCP Internet ; 200 Deny 3389/TCP Internet ; 300 Allow 22/TCP de 203.0.113.0/24 ; défauts 65000/65500. Décide :</p><ol><li>Internet 198.51.100.7 vers 443/TCP ? <strong>Passe</strong> (prio 100).</li><li>203.0.113.9 vers 22/TCP ? <strong>Passe</strong> (prio 300).</li><li>198.51.100.7 vers 22/TCP ? <strong>Bloqué</strong> (aucune règle, DenyAllInBound).</li><li>VM du même VNet vers 3389/TCP ? <strong>Passe</strong> : 200 vise la source <code>Internet</code>, pas VirtualNetwork ; AllowVnetInBound s’applique.</li><li>Internet vers 443/UDP ? <strong>Bloqué</strong> : la règle 100 est TCP seulement.</li></ol>" },
    { callout: 'trap', html: "Piège d’examen : une règle Allow à priorité 500 est <em>sans effet</em> si une règle Deny de priorité 400 correspond au même trafic. Quand un énoncé t’affiche deux règles contradictoires, compare les numéros, pas l’ordre d’affichage." }
  ],
  awsBridge: 'Security Group ≈ NSG au niveau de la NIC (stateful), mais le NSG a des règles Deny et des priorités. NACL ≈ NSG au niveau du subnet, sauf qu’il est stateless et à numéros dans AWS (le NSG Azure est stateful). Par défaut AWS refuse l’entrant et autorise le sortant ; Azure aussi (DenyAllInBound / AllowInternetOutBound), mais en plus autorise tout le trafic interne au VNet.',
  keyPoints: [
    'NSG = règles stateful, associé à un subnet et/ou une NIC.',
    'Entrant : NSG subnet puis NIC. Sortant : NIC puis subnet. Les deux doivent autoriser.',
    'Priorité 100-4096 ; plus petit numéro gagne ; arrêt à la première correspondance.',
    'Défauts : AllowVnetInBound 65000, AllowAzureLoadBalancerInBound 65001, DenyAllInBound 65500.',
    'Service tags (Internet, VirtualNetwork, AzureLoadBalancer, Storage...) évitent les listes d’IP.',
    'ASG : règles par rôle plutôt que par IP.',
    'Diagnostic : effective security rules et IP flow verify (Network Watcher).'
  ],
  glossary: [
    { term: 'NSG', def: 'Network Security Group : liste de règles de filtrage L3/L4 stateful.' },
    { term: 'ASG', def: 'Application Security Group : regroupement logique de NIC utilisable dans une règle.' },
    { term: 'Service tag', def: 'Groupe de préfixes IP d’un service Azure géré par Microsoft.' },
    { term: 'Stateful', def: 'Le retour d’une connexion autorisée est autorisé automatiquement.' },
    { term: 'IP flow verify', def: 'Outil Network Watcher qui teste si un flux est autorisé ou refusé.' },
    { term: '5-tuple', def: 'Source, port source, destination, port destination, protocole.' }
  ],
  lab: {
    title: 'Filtrer le trafic avec NSG et ASG',
    goal: 'Créer deux ASG et un NSG, autoriser HTTP depuis Internet vers web, tester avec IP flow verify.',
    cost: '~0,10 € (2 VMs B1s supprimées dans l’heure) ; NSG et ASG gratuits',
    steps: [
      'Crée vnet-lab avec un subnet snet-app et deux VMs sans IP publique.',
      'Crée deux ASG : asg-web, asg-mgmt ; rattache les NIC.',
      'Crée un NSG, associe-le au subnet. Ajoute une règle 100 Allow 80,443 vers asg-web depuis Internet.',
      'Ajoute une règle 110 Deny 3389 depuis Internet, puis observe la règle par défaut.',
      'Network Watcher > IP flow verify : teste Inbound TCP vers 80 puis 22 et lis le nom de la règle.',
      'Regarde Effective security rules sur une NIC.'
    ],
    cli: "az group create -n rg-lab-nsg -l westeurope\naz network asg create -g rg-lab-nsg -n asg-web\naz network nsg create -g rg-lab-nsg -n nsg-app\naz network nsg rule create -g rg-lab-nsg --nsg-name nsg-app -n allow-web --priority 100 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes Internet --destination-asgs asg-web --destination-port-ranges 80 443\naz network nsg rule create -g rg-lab-nsg --nsg-name nsg-app -n deny-rdp --priority 110 --direction Inbound --access Deny --protocol Tcp --source-address-prefixes Internet --destination-address-prefixes '*' --destination-port-ranges 3389\naz network vnet subnet update -g rg-lab-nsg --vnet-name vnet-lab -n snet-app --network-security-group nsg-app\naz network watcher test-ip-flow -g rg-lab-nsg --vm vm1 --direction Inbound --protocol TCP --local 10.0.1.4:80 --remote 203.0.113.5:60000\naz network nic list-effective-nsg -g rg-lab-nsg -n vm1VMNic",
    cleanup: 'az group delete -n rg-lab-nsg --yes --no-wait',
    ref: ref.lab4
  },
  links: [
    { t: 'Microsoft Learn — Groupes de sécurité réseau', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/network-security-groups-overview' },
    { t: 'Microsoft Learn — Application Security Groups', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/application-security-groups' },
    { t: 'Microsoft Learn — IP flow verify', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/ip-flow-verify-overview' },
    { t: 'Microsoft Learn — Service tags', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/service-tags-overview' }
  ],
  flashcards: [
    { q: 'Où s’associe un NSG ?', a: 'À un subnet et/ou une NIC.' },
    { q: 'Ordre d’évaluation entrant ?', a: 'NSG du subnet puis NSG de la NIC.' },
    { q: 'Ordre d’évaluation sortant ?', a: 'NSG de la NIC puis NSG du subnet.' },
    { q: 'Plage de priorité des règles personnalisées ?', a: '100 à 4096.' },
    { q: 'Quelle règle gagne en cas de conflit ?', a: 'Celle au plus petit numéro de priorité.' },
    { q: 'DenyAllInBound : priorité ?', a: '65500.' },
    { q: 'AllowVnetInBound : priorité ?', a: '65000.' },
    { q: 'À quoi sert AllowAzureLoadBalancerInBound ?', a: 'Laisse passer les sondes de santé du Load Balancer (65001).' },
    { q: 'Un NSG est-il stateful ?', a: 'Oui : la réponse à un flux autorisé est autorisée.' },
    { q: 'Qu’est-ce qu’un service tag ?', a: 'Un groupe de préfixes IP d’un service Azure géré par Microsoft.' },
    { q: 'Rôle d’un ASG ?', a: 'Grouper des NIC par rôle pour les utiliser dans des règles.' },
    { q: 'Outil pour savoir quelle règle bloque un flux ?', a: 'IP flow verify (Network Watcher).' }
  ]
};

module.exports = lesson('vn-03', base, [
  S('Un paquet arrive d’Internet vers une VM. Un NSG est associé au subnet et un autre à la NIC. Dans quel ordre sont-ils évalués ?', ['NIC puis subnet', 'Subnet puis NIC', 'Les deux en parallèle, le plus permissif gagne', 'Seul le NSG de la NIC compte'], 1, 'Entrant : subnet puis NIC. Les deux doivent autoriser ; il n’y a ni « plus permissif » ni exclusivité de la NIC.'),
  S('Un NSG a la règle 100 Deny TCP 80 depuis Internet et la règle 200 Allow TCP 80 depuis Internet. Un client Internet se connecte au port 80. Résultat ?', ['Autorisé', 'Refusé', 'Autorisé seulement en HTTPS', 'Dépend de l’ordre de création'], 1, 'Le plus petit numéro (100, Deny) gagne et l’évaluation s’arrête. L’ordre de création ne compte pas.'),
  M('Quelles deux règles par défaut existent pour le trafic entrant d’un NSG ? (Choisis 2 réponses)', ['AllowVnetInBound', 'AllowInternetInBound', 'DenyAllInBound', 'AllowStorageInBound'], [0, 2], 'AllowVnetInBound (65000) et DenyAllInBound (65500), plus AllowAzureLoadBalancerInBound. Il n’y a pas d’autorisation entrante depuis Internet.'),
  Y('Your company has a NSG with rules 100 Allow 443/TCP Internet, 200 Deny 3389/TCP Internet and the default rules. Le trafic entrant décrit passe-t-il ?', ['Internet vers 443/TCP', 'Internet vers 8080/TCP', 'Une VM du même VNet vers 3389/TCP'], [true, false, true], '443 autorisé (100). 8080 tombe sur DenyAllInBound. La règle 200 vise Internet : le trafic VNet est autorisé par AllowVnetInBound.'),
  S('Tu gères 30 VMs web et 10 VMs de base de données. Tu veux autoriser les web vers les bases sur 1433 sans lister des IP. Que fais-tu ?', ['Un service tag Sql', 'Deux ASG (web, db) et une règle ASG vers ASG', 'Un NSG par VM', 'Une UDR'], 1, 'Les ASG regroupent les NIC par rôle. Le tag Sql désigne des services PaaS Azure, pas tes VMs ; une UDR route, elle ne filtre pas.'),
  S('Une VM ne répond plus sur le port 80. Tu veux savoir quelle règle NSG bloque le flux. Quel outil utilises-tu ?', ['Connection Monitor', 'IP flow verify', 'Azure Advisor', 'Traffic Analytics'], 1, 'IP flow verify indique Allow/Deny et le nom de la règle. Connection Monitor teste la connectivité mais ne nomme pas la règle de blocage.'),
  S('Le NSG du subnet autorise RDP depuis Internet. La NIC a son propre NSG sans règle RDP. Que se passe-t-il pour une connexion RDP depuis Internet ?', ['Elle passe', 'Elle est bloquée par DenyAllInBound du NSG de la NIC', 'Elle passe car le subnet est évalué en premier', 'Elle est bloquée par le NSG du subnet'], 1, 'Les deux NSG s’appliquent : celui de la NIC refuse par défaut. Le premier évalué ne « gagne » pas : il faut deux autorisations.'),
  O('Classe les étapes d’évaluation d’un paquet entrant depuis Internet.', ['Le paquet atteint le NSG du subnet', 'Les règles du subnet sont lues par priorité croissante jusqu’à une correspondance', 'Le NSG de la NIC applique le même principe', 'Le paquet atteint la VM s’il a été autorisé deux fois'], 'Subnet d’abord, puis NIC ; chaque NSG s’arrête à la première correspondance et les deux doivent autoriser.'),
  S('Une VM ne doit pouvoir joindre en sortie que Azure Storage. Quelle règle sortante crées-tu en prio 100 en plus d’un Deny Internet ?', ['Allow vers le service tag Storage', 'Allow vers VirtualNetwork', 'Allow vers AzureLoadBalancer', 'Deny vers Storage'], 0, 'Le tag Storage évite de lister les IP. Les autres tags ne correspondent pas à Storage.'),
  M('Quelles deux affirmations sur les NSG sont exactes ? (Choisis 2 réponses)', ['Un NSG est stateful', 'Une règle à priorité 4096 est lue avant une règle à priorité 100', 'Un NSG peut être associé à un subnet', 'Un NSG s’associe à un Resource Group'], [0, 2], 'Stateful et associable à un subnet. 100 est lu avant 4096 ; un NSG ne s’associe pas à un RG.')
]);

const { svg, R, T, L, S, M, Y, O, lesson, ref } = require('./vna-lib');

const s1 = svg(680, 330, 'Un VNet avec deux subnets, des VMs et un NAT Gateway',
  R('net', 20, 20, 640, 290) + T('tb', 36, 44, 'VNet vnet-prod  (westeurope)  10.0.0.0/16') +
  R('box2', 40, 62, 290, 200) + T('tb', 54, 86, 'snet-web  10.0.1.0/24') +
  R('box', 56, 104, 120, 54) + T('t tc', 116, 126, 'vm-web1') + T('ts tc', 116, 146, '10.0.1.4') +
  R('box', 190, 104, 120, 54) + T('t tc', 250, 126, 'vm-web2') + T('ts tc', 250, 146, '10.0.1.5') +
  T('ts', 56, 190, 'Réservées : .0 .1 .2 .3 et .255') + T('ts', 56, 210, 'NSG-web associé au subnet') +
  R('box2', 350, 62, 290, 200) + T('tb', 364, 86, 'snet-data  10.0.2.0/24') +
  R('box', 366, 104, 120, 54) + T('t tc', 426, 126, 'vm-sql') + T('ts tc', 426, 146, '10.0.2.4') +
  T('ts', 366, 190, 'Pas d’IP publique : privé') +
  R('warn', 366, 214, 258, 36) + T('ts', 376, 236, 'Sortie Internet : NAT Gateway (explicite)') +
  L('arrow', 250, 280, 250, 160, true) + R('ok', 190, 280, 120, 26) + T('ts tc', 250, 298, 'IP publique Standard') +
  L('line', 310, 160, 366, 160, false));

const s2 = svg(680, 190, 'Les 5 adresses réservées dans un subnet 10.0.1.0/24',
  T('tb', 20, 26, 'Subnet 10.0.1.0/24 = 256 adresses, 256 – 5 = 251 utilisables') +
  R('ko', 20, 44, 100, 56) + T('tm tc', 70, 68, '10.0.1.0') + T('ts tc', 70, 88, 'réseau') +
  R('ko', 126, 44, 100, 56) + T('tm tc', 176, 68, '10.0.1.1') + T('ts tc', 176, 88, 'passerelle') +
  R('ko', 232, 44, 100, 56) + T('tm tc', 282, 68, '10.0.1.2') + T('ts tc', 282, 88, 'DNS Azure') +
  R('ko', 338, 44, 100, 56) + T('tm tc', 388, 68, '10.0.1.3') + T('ts tc', 388, 88, 'DNS Azure') +
  R('ok', 444, 44, 100, 56) + T('tm tc', 494, 68, '10.0.1.4') + T('ts tc', 494, 88, '1re VM') +
  T('t', 550, 76, '...') + R('ko', 580, 44, 80, 56) + T('tm tc', 620, 68, '.255') + T('ts tc', 620, 88, 'broadcast') +
  T('t', 20, 140, 'Plus petit subnet : /29 = 8 adresses, 8 – 5 = 3 utilisables.') +
  T('t', 20, 164, 'Formule examen : utilisables = 2^(32 – préfixe) – 5.'));

const s3 = svg(680, 250, 'Sortie Internet explicite via NAT Gateway',
  R('net', 20, 30, 220, 180) + T('tb', 34, 54, 'Subnet privé') +
  R('box', 40, 70, 90, 44) + T('t tc', 85, 98, 'VM 1') + R('box', 140, 70, 90, 44) + T('t tc', 185, 98, 'VM 2') +
  T('ts', 36, 150, 'Aucune IP publique') + T('ts', 36, 170, 'Pas d’accès sortant par défaut') +
  R('ok', 290, 80, 150, 64) + T('tb tc', 365, 106, 'NAT Gateway') + T('ts tc', 365, 126, '1 ou + IP publiques') +
  R('box2', 500, 80, 150, 64) + T('tb tc', 575, 106, 'Internet') + T('ts tc', 575, 126, 'voit l’IP du NAT GW') +
  L('arrow', 240, 112, 290, 112, true) + L('arrow', 440, 112, 500, 112, true) +
  T('ts', 20, 236, 'Le NAT GW est attaché au subnet (pas à la VM) et ne gère que le trafic sortant initié.'));

const base = {
  title: 'VNet, sous-réseaux et adresses IP', minutes: 30,
  hook: 'Un VNet, c’est un immeuble que tu loues dans une ville (la région) : il a son propre plan d’adressage, personne d’autre n’y entre sans ta clé. Les subnets sont les étages, les VMs sont les appartements, et chaque appartement reçoit un numéro (IP privée). Pour recevoir des visiteurs de la rue, il faut une adresse publique ; pour sortir, un portail de sortie explicite (NAT Gateway).',
  objectives: [
    'Décrire un VNet (espace d’adresses, région, abonnement) et ses subnets',
    'Calculer les adresses utilisables d’un subnet (total – 5)',
    'Choisir entre IP privée dynamique/statique et IP publique Standard',
    'Expliquer pourquoi et comment fournir un accès sortant (NAT Gateway)',
    'Planifier un adressage sans chevauchement'
  ],
  sections: [
    { h: 'Le VNet : ton réseau privé dans Azure', html: "<p>Un <strong>Virtual Network (VNet)</strong> est un réseau privé isolé, rattaché à <strong>une région</strong> et <strong>un abonnement</strong> (et un Resource Group). Il est défini par un ou plusieurs <strong>espaces d’adresses</strong> en notation CIDR, par exemple <code>10.0.0.0/16</code>. Il n’y a rien à payer pour le VNet lui-même.</p><ul><li>Il couvre toutes les zones de disponibilité de sa région : un subnet n’est pas lié à une AZ.</li><li>Les ressources d’un même VNet communiquent entre elles par défaut, sans configuration de routage.</li><li>Utilise les plages privées RFC 1918 : <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>.</li></ul><p>Rappel des bases : un <code>/16</code> a 65 536 adresses, un <code>/24</code> en a 256.</p>" },
    { h: 'Schéma : un VNet, deux subnets, des VMs', svg: s1, caption: 'Le VNet contient l’espace d’adresses ; chaque subnet en prend une tranche. Un NSG s’associe à un subnet.' },
    { h: 'Subnets et les 5 adresses réservées', html: "<p>Un <strong>subnet</strong> est une tranche de l’espace d’adresses du VNet. Dans chaque subnet, Azure réserve <strong>5 adresses</strong> : la première (adresse réseau), les trois suivantes (<code>.1</code> passerelle par défaut, <code>.2</code> et <code>.3</code> pour le DNS Azure) et la dernière (broadcast). Donc <span class='hl'>utilisables = total – 5</span>.</p><table><thead><tr><th>Préfixe</th><th>Total</th><th>Utilisables Azure</th></tr></thead><tbody><tr><td><code>/29</code> (minimum)</td><td>8</td><td>3</td></tr><tr><td><code>/28</code></td><td>16</td><td>11</td></tr><tr><td><code>/24</code></td><td>256</td><td>251</td></tr></tbody></table><p>Certains services exigent un subnet nommé : <code>GatewaySubnet</code> (VPN/ExpressRoute), <code>AzureFirewallSubnet</code>, <code>AzureBastionSubnet</code> (min. /26).</p>" },
    { h: 'Schéma : les adresses réservées', svg: s2, caption: 'Dans 10.0.1.0/24, la première VM reçoit 10.0.1.4.' },
    { callout: 'trap', html: "Piège d’examen : on te demande le nombre d’adresses <em>utilisables</em> d’un <code>/27</code> ? 32 – 5 = <strong>27</strong>, pas 30 (le chiffre « classique » des réseaux on-premises). Et le plus petit subnet possible est un <code>/29</code>." },
    { callout: 'tip', html: "Entraîne-toi avec la calculatrice et le générateur d’exercices ci-dessous : le calcul total – 5 doit devenir un réflexe." },
    { widget: 'cidr' },
    { widget: 'subnet-trainer' },
    { h: 'Ajouter ou modifier un espace d’adresses', html: "<p>Un VNet peut avoir <strong>plusieurs espaces d’adresses</strong> : tu peux en ajouter un nouveau plus tard (portail : <em>Virtual networks &gt; Address space</em>). Les subnets doivent rester inclus dans un espace du VNet. Tu ne peux pas supprimer un espace qui contient encore des subnets, et un subnet qui héberge déjà des NIC ne peut pas être redimensionné librement : on le vide d’abord.</p><p>Si le VNet est en <strong>peering</strong>, après ajout d’un espace d’adresses il faut <strong>synchroniser</strong> le peering pour que l’autre côté connaisse la nouvelle plage (voir leçon suivante).</p>" },
    { h: 'Adresses IP privées et publiques', html: "<table><thead><tr><th></th><th>Privée</th><th>Publique</th></tr></thead><tbody><tr><td>Origine</td><td>Plage du subnet</td><td>Plage Microsoft</td></tr><tr><td>Allocation</td><td><strong>Dynamique</strong> (défaut, DHCP Azure) ou <strong>statique</strong> (réservée à la NIC)</td><td><strong>Statique</strong> avec le SKU Standard</td></tr><tr><td>SKU</td><td>sans objet</td><td><strong>Standard uniquement</strong> : le SKU Basic est retiré depuis le 30/09/2025</td></tr><tr><td>Résilience</td><td>sans objet</td><td>Zone-redundant (défaut dans les régions à AZ), zonal (une AZ précise) ou non zonal</td></tr></tbody></table><ul><li>Une IP privée statique se configure dans <strong>Azure</strong> (propriétés de la NIC), jamais en la saisissant à la main dans l’OS.</li><li>Un <strong>Public IP Prefix</strong> réserve une plage contiguë d’IP publiques Standard (utile pour des listes d’autorisation chez un partenaire).</li><li>Une IP publique Standard est « secure by default » : tout trafic entrant est bloqué tant qu’un NSG ne l’autorise pas.</li></ul>" },
    { callout: 'trap', html: "Piège d’examen : le SKU <strong>Basic</strong> d’IP publique et de Load Balancer n’existe plus pour les nouveaux déploiements. Si une réponse propose « Basic, dynamique, pas de zone », elle est périmée. Standard = statique + sécurisé par défaut + zones." },
    { h: 'Accès sortant : plus d’accès « par défaut »', html: "<p>Avant, une VM sans IP publique pouvait sortir sur Internet grâce à une IP implicite que tu ne contrôlais pas. Cet <strong>accès sortant par défaut est retiré</strong> pour les nouveaux VNets (subnets privés par défaut). Il faut donc un moyen <strong>explicite</strong> :</p><ol><li><strong>NAT Gateway</strong> attaché au subnet (recommandé : IP sortante stable, scalable) ;</li><li>une IP publique sur la VM ;</li><li>des règles sortantes d’un Load Balancer Standard ;</li><li>un Azure Firewall / NVA avec une route UDR.</li></ol>" },
    { h: 'Schéma : NAT Gateway', svg: s3, caption: 'Les VMs du subnet sortent avec l’IP publique du NAT Gateway ; rien ne peut initier une connexion depuis Internet vers elles.' },
    { callout: 'aws', html: "Côté AWS : le NAT Gateway AWS vit dans un subnet <em>public</em> et on route les subnets privés vers lui. Dans Azure, le NAT Gateway est simplement <strong>associé au subnet privé</strong> : pas de route à écrire. Autre différence : il n’y a pas d’Internet Gateway ; Azure route vers Internet par défaut (route système)." },
    { h: 'Subnets délégués et plan d’adressage', html: "<p>Un <strong>subnet délégué</strong> est réservé à un service PaaS qui y injecte ses propres ressources (ex. <code>Microsoft.Web/serverFarms</code> pour l’intégration VNet d’App Service, <code>Microsoft.Sql/managedInstances</code>). Le service y configure ses règles réseau ; ne mets pas d’autres ressources dedans.</p><p><strong>Plan d’adressage</strong> : alloue des plages <span class='hl'>qui ne se chevauchent pas</span> entre tes VNets, et avec ton réseau on-premises, sinon le peering et les VPN seront impossibles. Réserve de la marge (un /16 par VNet, des /24 par rôle) : changer plus tard coûte cher.</p>" },
    { callout: 'trap', html: "Piège d’examen : deux VNets aux espaces <code>10.0.0.0/16</code> et <code>10.0.5.0/24</code> se chevauchent : le peering est refusé. Corriger = changer l’adressage d’un VNet (recréer ses ressources), pas « forcer » le peering." }
  ],
  awsBridge: 'VPC → VNet. Les subnets AWS sont liés à une AZ ; ceux d’Azure couvrent toute la région. Les deux plateformes réservent 5 adresses. L’Elastic IP ≈ IP publique Standard statique. Pas d’Internet Gateway ni de route table obligatoire dans Azure : le routage système est déjà fait. Le NAT Gateway s’attache directement au subnet.',
  keyPoints: [
    'Un VNet est régional, lié à un abonnement, avec un ou plusieurs espaces d’adresses CIDR.',
    'Chaque subnet perd 5 adresses ; le plus petit est un /29 (3 utilisables).',
    'IP publique : SKU Standard uniquement (Basic retiré le 30/09/2025), statique, zone-redundant ou zonal.',
    'IP privée dynamique par défaut ; statique se configure dans Azure, pas dans l’OS.',
    'L’accès sortant par défaut est retiré : utilise un NAT Gateway sur le subnet.',
    'Les espaces d’adresses ne doivent pas se chevaucher (peering, VPN).',
    'Un subnet délégué est réservé à un service PaaS.'
  ],
  glossary: [
    { term: 'VNet', def: 'Virtual Network : réseau privé isolé, régional, défini par un ou plusieurs espaces d’adresses.' },
    { term: 'Subnet', def: 'Sous-réseau : tranche de l’espace d’adresses du VNet.' },
    { term: 'NAT Gateway', def: 'Passerelle de traduction d’adresses pour le trafic sortant d’un subnet.' },
    { term: 'Public IP Prefix', def: 'Plage contiguë d’adresses IP publiques Standard réservées.' },
    { term: 'Subnet délégué', def: 'Subnet confié à un service PaaS spécifique.' },
    { term: 'RFC 1918', def: 'Plages d’adresses privées : 10/8, 172.16/12, 192.168/16.' }
  ],
  lab: {
    title: 'Créer un VNet, deux subnets et une IP publique',
    goal: 'Créer un VNet, y ajouter un second subnet et un espace d’adresses, puis créer une IP publique Standard statique.',
    cost: 'Gratuit (VNet) ; IP publique Standard ~0,004 €/h, supprimée dans l’heure',
    steps: [
      'Portail : Virtual networks > Create, nom vnet-lab, région West Europe, espace 10.0.0.0/16, subnet snet-web 10.0.1.0/24.',
      'Ajoute un subnet snet-data 10.0.2.0/24 et note le nombre d’adresses disponibles affiché (251).',
      'Ajoute un second espace d’adresses 10.1.0.0/16 puis supprime-le.',
      'Crée une IP publique Standard statique, zone-redundant.',
      'Essaie de créer un subnet 10.0.3.0/30 : l’erreur confirme le minimum /29.'
    ],
    cli: "az group create -n rg-lab-vn -l westeurope\naz network vnet create -g rg-lab-vn -n vnet-lab --address-prefixes 10.0.0.0/16 --subnet-name snet-web --subnet-prefixes 10.0.1.0/24\naz network vnet subnet create -g rg-lab-vn --vnet-name vnet-lab -n snet-data --address-prefixes 10.0.2.0/24\naz network vnet update -g rg-lab-vn -n vnet-lab --address-prefixes 10.0.0.0/16 10.1.0.0/16\naz network public-ip create -g rg-lab-vn -n pip-lab --sku Standard --allocation-method Static --zone 1 2 3\naz network nat gateway create -g rg-lab-vn -n natgw-lab --public-ip-addresses pip-lab\naz network vnet subnet update -g rg-lab-vn --vnet-name vnet-lab -n snet-data --nat-gateway natgw-lab",
    cleanup: 'az group delete -n rg-lab-vn --yes --no-wait',
    ref: ref.lab4
  },
  links: [
    { t: 'Microsoft Learn — Réseau virtuel Azure', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-overview' },
    { t: 'Microsoft Learn — Adresses IP dans Azure', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/ip-services/public-ip-addresses' },
    { t: 'Microsoft Learn — NAT Gateway', u: 'https://learn.microsoft.com/fr-fr/azure/nat-gateway/nat-overview' }
  ],
  flashcards: [
    { q: 'Combien d’adresses Azure réserve-t-il par subnet ?', a: '5 : réseau, .1 passerelle, .2 et .3 DNS, broadcast.' },
    { q: 'Plus petit subnet Azure ?', a: '/29 : 8 adresses, 3 utilisables.' },
    { q: 'Adresses utilisables d’un /24 dans Azure ?', a: '251.' },
    { q: 'Portée d’un VNet ?', a: 'Une région, un abonnement ; couvre toutes les AZ.' },
    { q: 'SKU d’IP publique encore disponible ?', a: 'Standard uniquement (Basic retiré le 30/09/2025).' },
    { q: 'Mode d’allocation d’une IP publique Standard ?', a: 'Statique.' },
    { q: 'Standard IP : trafic entrant par défaut ?', a: 'Bloqué tant qu’un NSG ne l’autorise pas (secure by default).' },
    { q: 'Remplaçant de l’accès sortant par défaut ?', a: 'NAT Gateway associé au subnet (ou IP publique, LB outbound, firewall).' },
    { q: 'À quoi sert un Public IP Prefix ?', a: 'Réserver une plage contiguë d’IP publiques Standard.' },
    { q: 'Où fixer l’IP privée statique d’une VM ?', a: 'Dans la NIC côté Azure, pas dans l’OS.' },
    { q: 'Qu’est-ce qu’un subnet délégué ?', a: 'Un subnet réservé à un service PaaS précis (ex. Microsoft.Web/serverFarms).' },
    { q: 'Deux VNets avec espaces chevauchants ?', a: 'Peering impossible : il faut un adressage distinct.' }
  ]
};

module.exports = lesson('vn-01', base, [
  S('Un subnet est créé avec 10.0.1.0/27. Combien d’adresses peuvent être attribuées à des ressources ?', ['32', '30', '27', '25'], 2, '/27 = 32 adresses, moins 5 réservées Azure = 27. 30 est le calcul on-premises ; 25 est faux.'),
  S('Quelle est la plus petite taille de subnet que tu peux créer dans un VNet ?', ['/30', '/29', '/28', '/24'], 1, '/29 = 8 adresses (3 utilisables). /30 n’est pas autorisé car 4 – 5 serait négatif.'),
  S('Your company needs a VM to reach the Internet for updates, but the VM must have no public IP address. The VNet was created recently. What should you do?', ['Rien : l’accès sortant par défaut fonctionne', 'Associer un NAT Gateway au subnet', 'Créer une IP publique Basic', 'Ajouter un NSG autorisant Internet en sortie'], 1, 'L’accès sortant par défaut est retiré : un NAT Gateway sur le subnet fournit la sortie sans IP publique sur la VM. Basic est retiré, et le NSG ne crée pas de chemin de sortie, il filtre seulement.'),
  S('Quelle option d’IP publique est disponible pour de nouveaux déploiements ?', ['Basic dynamique', 'Basic statique', 'Standard statique', 'Standard dynamique'], 2, 'Seul le SKU Standard subsiste (Basic retiré le 30/09/2025) et il est statique.'),
  M('Quelles deux affirmations sur un VNet sont exactes ? (Choisis 2 réponses)', ['Il est lié à une région', 'Il peut avoir plusieurs espaces d’adresses', 'Un subnet est lié à une zone de disponibilité', 'Il peut s’étendre sur plusieurs abonnements'], [0, 1], 'Un VNet est régional et accepte plusieurs espaces d’adresses. Les subnets couvrent toutes les AZ ; un VNet appartient à un seul abonnement.'),
  S('Tu veux fixer l’IP privée d’une VM à 10.0.1.10 de façon durable. Que fais-tu ?', ['Modifier l’IP dans les paramètres réseau de l’OS', 'Passer l’allocation de la NIC en statique avec cette IP', 'Créer une IP publique statique', 'Créer un Public IP Prefix'], 1, 'L’IP privée statique se configure sur la NIC dans Azure. Un changement dans l’OS casse la cohérence avec Azure ; les IP publiques n’ont aucun lien.'),
  S('Un VNet a l’espace 10.0.0.0/16. Tu dois en connecter un autre, 10.0.5.0/24, en peering. Quel est le problème ?', ['Aucun problème', 'Les espaces se chevauchent', 'Le peering exige des /16', 'Le second doit être dans une autre région'], 1, '10.0.5.0/24 est inclus dans 10.0.0.0/16 : chevauchement, peering interdit.'),
  Y('Your company has a VNet 10.0.0.0/16 with subnet 10.0.1.0/24. Pour chaque énoncé, dis s’il est vrai.', ['Le subnet offre 251 adresses utilisables', 'La première VM créée reçoit 10.0.1.1', 'Un Public IP Prefix réserve une plage contiguë d’IP publiques'], [true, false, true], '.1 est la passerelle : la première VM reçoit .4. Les autres énoncés sont corrects.'),
  O('Place dans l’ordre pour donner un accès sortant à des VMs privées.', ['Créer une IP publique Standard', 'Créer le NAT Gateway avec cette IP', 'Associer le NAT Gateway au subnet', 'Vérifier l’IP sortante depuis une VM'], 'Le NAT Gateway a besoin d’une IP publique, puis on l’associe au subnet ; on teste enfin.')
]);

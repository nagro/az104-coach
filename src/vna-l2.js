const { svg, R, T, L, S, M, Y, O, lesson, ref } = require('./vna-lib');

const s1 = svg(680, 250, 'Peering non transitif : A-B et B-C mais pas A-C',
  R('net', 30, 80, 150, 80) + T('tb tc', 105, 112, 'VNet A') + T('ts tc', 105, 134, '10.1.0.0/16') +
  R('net', 265, 80, 150, 80) + T('tb tc', 340, 112, 'VNet B') + T('ts tc', 340, 134, '10.2.0.0/16') +
  R('net', 500, 80, 150, 80) + T('tb tc', 575, 112, 'VNet C') + T('ts tc', 575, 134, '10.3.0.0/16') +
  L('arrow', 180, 120, 265, 120, true) + L('arrow', 265, 130, 180, 130, true) +
  L('arrow', 415, 120, 500, 120, true) + L('arrow', 500, 130, 415, 130, true) +
  T('ts tc', 222, 106, 'peering') + T('ts tc', 457, 106, 'peering') +
  `<path class='dash' d='M105 80 C105 20 575 20 575 80' fill='none'/>` +
  R('ko', 280, 22, 120, 30) + T('ts tc', 340, 42, 'A vers C : impossible') +
  T('t', 30, 210, 'Pour joindre C depuis A : peering A-C direct, ou transit via NVA/Azure Firewall + UDR.') +
  T('ts', 30, 232, 'Le peering ne se « propage » pas : chaque paire se déclare explicitement.'));

const s2 = svg(680, 330, 'Hub-and-spoke avec gateway transit',
  R('net', 250, 120, 180, 100) + T('tb tc', 340, 148, 'VNet Hub') + T('ts tc', 340, 170, 'VPN Gateway / Firewall') + T('ts tc', 340, 190, 'Allow gateway transit') +
  R('box2', 30, 20, 170, 70) + T('tb tc', 115, 48, 'Spoke 1') + T('ts tc', 115, 70, 'Use remote gateways') +
  R('box2', 480, 20, 170, 70) + T('tb tc', 565, 48, 'Spoke 2') + T('ts tc', 565, 70, 'Use remote gateways') +
  R('box2', 30, 250, 170, 60) + T('tb tc', 115, 285, 'Spoke 3') +
  R('warn', 480, 250, 170, 60) + T('tb tc', 565, 275, 'On-premises') + T('ts tc', 565, 295, 'via VPN / ExpressRoute') +
  L('arrow', 200, 70, 250, 140, true) + L('arrow', 480, 70, 430, 140, true) + L('arrow', 200, 270, 250, 205, true) +
  L('arrow', 430, 205, 480, 270, true) +
  T('ts', 230, 245, 'Spoke 1 et 2 ne se voient pas sans NVA') );

const s3 = svg(680, 230, 'Statuts du peering : Initiated puis Connected',
  R('box', 30, 40, 180, 70) + T('tb tc', 120, 68, 'VNet A') + T('ts tc', 120, 90, 'lien A vers B créé') +
  R('box', 470, 40, 180, 70) + T('tb tc', 560, 68, 'VNet B') + T('ts tc', 560, 90, 'lien B vers A absent') +
  R('warn', 240, 40, 200, 70) + T('tb tc', 340, 70, 'Statut : Initiated') + T('ts tc', 340, 92, 'un seul sens configuré') +
  L('arrow', 210, 75, 240, 75, true) +
  R('box', 30, 140, 180, 60) + T('tb tc', 120, 176, 'A vers B : créé') +
  R('box', 470, 140, 180, 60) + T('tb tc', 560, 176, 'B vers A : créé') +
  R('ok', 240, 140, 200, 60) + T('tb tc', 340, 176, 'Statut : Connected') +
  T('ts', 30, 222, 'Dans le portail, les deux liens sont créés d’un coup. En CLI : deux commandes.'));

const base = {
  title: 'Peering de VNets', minutes: 30,
  hook: 'Deux immeubles voisins veulent partager des couloirs : le peering construit une passerelle privée directe entre eux, sur le réseau de Microsoft. Mais attention : si A est relié à B et B à C, A et C ne se croisent pas pour autant. Chaque passerelle est une paire, jamais un réseau maillé automatique.',
  objectives: [
    'Distinguer peering régional et global',
    'Expliquer pourquoi le peering est non transitif et comment contourner',
    'Configurer gateway transit, use remote gateways et forwarded traffic',
    'Interpréter les statuts Initiated et Connected',
    'Comparer peering et VPN VNet-to-VNet'
  ],
  sections: [
    { h: 'Principe du peering', html: "<p>Le <strong>VNet peering</strong> relie deux VNets pour que leurs ressources communiquent par <strong>adresses IP privées</strong>, sur le backbone Microsoft : faible latence, pas de passerelle, pas de chiffrement VPN, pas d’Internet public.</p><ul><li><strong>Peering régional</strong> : deux VNets de la même région.</li><li><strong>Peering global</strong> (Global VNet Peering) : régions différentes.</li><li>Fonctionne entre <strong>abonnements différents</strong> et même entre <strong>tenants Entra ID différents</strong> (avec les permissions des deux côtés).</li><li>Les espaces d’adresses <span class='hl'>ne doivent pas se chevaucher</span>.</li><li>Le trafic est <strong>facturé</strong> en entrée et en sortie (tarif par Go, plus élevé en global).</li></ul>" },
    { h: 'Schéma : la non-transitivité', svg: s1, caption: 'A-B et B-C existent, mais A et C ne communiquent pas.' },
    { callout: 'trap', html: "Piège d’examen : « VNet1 est en peering avec VNet2, VNet2 avec VNet3. Une VM de VNet1 peut-elle joindre VNet3 ? » Réponse : <strong>non</strong>, sauf peering direct ou NVA/Azure Firewall dans VNet2 avec une UDR et <em>Allow forwarded traffic</em>." },
    { h: 'Statuts et paramètres du peering', html: "<p>Un peering se déclare <strong>dans les deux sens</strong> (un lien par VNet). Le portail crée les deux d’un coup ; en CLI, deux commandes.</p><ul><li><strong>Initiated</strong> : un seul sens créé.</li><li><strong>Connected</strong> : les deux sens existent, le trafic passe.</li><li><strong>Disconnected</strong> : l’autre lien a été supprimé : recrée-le.</li></ul><table><thead><tr><th>Paramètre</th><th>Effet</th></tr></thead><tbody><tr><td>Allow virtual network access</td><td>Autorise le trafic entre les deux VNets (activé par défaut)</td></tr><tr><td>Allow forwarded traffic</td><td>Accepte le trafic <em>qui n’a pas pour origine</em> le VNet pair (ex. venant d’un NVA)</td></tr><tr><td>Allow gateway transit</td><td>Côté hub : le pair peut utiliser ma VPN/ER gateway</td></tr><tr><td>Use remote gateways</td><td>Côté spoke : j’utilise la gateway du pair</td></tr></tbody></table>" },
    { h: 'Schéma : statuts', svg: s3, caption: 'Tant que les deux sens ne sont pas créés, le statut reste Initiated.' },
    { h: 'Hub-and-spoke et gateway transit', html: "<p>Dans une architecture <strong>hub-and-spoke</strong>, un VNet central (hub) héberge les services partagés : VPN Gateway, ExpressRoute, Azure Firewall, DNS. Les <strong>spokes</strong> se peerent au hub. Avantage : une seule gateway pour tous.</p><ol><li>Hub : <em>Allow gateway transit</em> activé.</li><li>Spoke : <em>Use remote gateways</em> activé.</li><li>Un spoke ne peut pas utiliser <em>Use remote gateways</em> s’il possède sa propre gateway.</li><li>Pour que les spokes se parlent : route UDR vers un NVA/Azure Firewall du hub + <em>Allow forwarded traffic</em>.</li></ol>" },
    { h: 'Schéma : hub-and-spoke', svg: s2, caption: 'Les spokes atteignent l’on-premises par la gateway du hub ; entre eux, ils passent par un NVA.' },
    { callout: 'tip', html: "Retiens la paire : <em>gateway transit</em> se coche sur le <strong>hub</strong> (celui qui possède la gateway), <em>use remote gateways</em> sur le <strong>spoke</strong>." },
    { callout: 'aws', html: "Côté AWS : le VPC peering AWS est aussi non transitif. Le « hub » AWS passe plutôt par un <strong>Transit Gateway</strong>. Dans Azure, le hub-and-spoke utilise le peering + gateway transit, ou <strong>Azure Virtual WAN</strong> pour la version managée. Le VPC peering AWS n’a pas de notion de « use remote gateways »." },
    { h: 'Peering ou VPN VNet-to-VNet ?', html: "<table><thead><tr><th></th><th>Peering</th><th>VPN VNet-to-VNet</th></tr></thead><tbody><tr><td>Chemin</td><td>Backbone Microsoft</td><td>Tunnel IPsec chiffré via VPN Gateway</td></tr><tr><td>Latence / débit</td><td>Faible latence, débit élevé</td><td>Limité par la SKU de gateway</td></tr><tr><td>Coût</td><td>Trafic facturé</td><td>Heures de gateway + trafic</td></tr><tr><td>Mise en place</td><td>Simple, pas de passerelle</td><td>Gateway des deux côtés</td></tr><tr><td>Chiffrement</td><td>Non géré par défaut</td><td>IPsec</td></tr></tbody></table><p>Réponse d’examen habituelle : <em>le plus simple et le moins cher</em> = peering ; <em>chiffrement IPsec exigé</em> = VPN.</p>" },
    { callout: 'trap', html: "Piège d’examen : ajouter un espace d’adresses à un VNet déjà peeré ne suffit pas : il faut <strong>synchroniser</strong> le peering (<em>Sync</em>) pour que le pair connaisse la nouvelle plage." }
  ],
  awsBridge: 'VPC peering → VNet peering : mêmes limites (non transitif, pas de chevauchement). Transit Gateway AWS ≈ hub VNet + gateway transit, ou Virtual WAN. Côté Azure, il faut aussi cocher Allow forwarded traffic pour le trafic relayé par un NVA, ce qui n’existe pas côté AWS.',
  keyPoints: [
    'Peering régional (même région) ou global (régions différentes), possible entre abonnements et tenants.',
    'Non transitif : A-B et B-C ne donnent pas A-C.',
    'Statut Connected seulement quand les deux sens sont créés (sinon Initiated).',
    'Gateway transit sur le hub, use remote gateways sur le spoke.',
    'Allow forwarded traffic pour le trafic relayé par un NVA.',
    'Pas de chevauchement d’adresses ; synchroniser après ajout d’un espace.',
    'Peering : trafic facturé ; VPN VNet-to-VNet : chiffré mais plus lent et plus cher.'
  ],
  glossary: [
    { term: 'VNet peering', def: 'Liaison privée entre deux VNets sur le backbone Microsoft.' },
    { term: 'Global VNet peering', def: 'Peering entre deux VNets de régions différentes.' },
    { term: 'Hub-and-spoke', def: 'Topologie avec un VNet central de services partagés et des VNets périphériques.' },
    { term: 'Gateway transit', def: 'Permet à un VNet pair d’utiliser la gateway VPN/ExpressRoute du hub.' },
    { term: 'NVA', def: 'Network Virtual Appliance : VM réseau (pare-feu, routeur) qui relaie du trafic.' }
  ],
  lab: {
    title: 'Peering entre deux VNets et test de connectivité',
    goal: 'Créer deux VNets, les peerer, tester ping/HTTP, puis observer l’échec du peering avec chevauchement.',
    cost: '~0,10 € pour 2 petites VMs B1s supprimées dans l’heure ; peering sans coût notable pour un test',
    steps: [
      'Crée vnet-a (10.1.0.0/16) et vnet-b (10.2.0.0/16) avec une VM Linux dans chacun.',
      'Dans vnet-a : Peerings > Add, en créant aussi le lien inverse (portail).',
      'Vérifie que le statut passe à Connected.',
      'Depuis vm-a, ping/curl l’IP privée de vm-b (autorise ICMP/HTTP via NSG si nécessaire).',
      'Crée vnet-c en 10.1.5.0/24 et tente le peering avec vnet-a : l’erreur de chevauchement apparaît.'
    ],
    cli: "az group create -n rg-lab-peer -l westeurope\naz network vnet create -g rg-lab-peer -n vnet-a --address-prefixes 10.1.0.0/16 --subnet-name s1 --subnet-prefixes 10.1.0.0/24\naz network vnet create -g rg-lab-peer -n vnet-b --address-prefixes 10.2.0.0/16 --subnet-name s1 --subnet-prefixes 10.2.0.0/24\naz network vnet peering create -g rg-lab-peer -n a-to-b --vnet-name vnet-a --remote-vnet vnet-b --allow-vnet-access\naz network vnet peering create -g rg-lab-peer -n b-to-a --vnet-name vnet-b --remote-vnet vnet-a --allow-vnet-access\naz network vnet peering list -g rg-lab-peer --vnet-name vnet-a -o table",
    cleanup: 'az group delete -n rg-lab-peer --yes --no-wait',
    ref: ref.lab5
  },
  links: [
    { t: 'Microsoft Learn — Peering de réseaux virtuels', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-peering-overview' },
    { t: 'Microsoft Learn — Gérer le peering', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-manage-peering' },
    { t: 'Microsoft Learn — Architecture hub-and-spoke', u: 'https://learn.microsoft.com/fr-fr/azure/architecture/networking/architecture/hub-spoke' }
  ],
  flashcards: [
    { q: 'Le peering est-il transitif ?', a: 'Non : A-B et B-C ne donnent pas A-C.' },
    { q: 'Peering global ?', a: 'Entre VNets de régions différentes.' },
    { q: 'Statut quand un seul sens est créé ?', a: 'Initiated.' },
    { q: 'Statut quand les deux sens existent ?', a: 'Connected.' },
    { q: 'Contrainte d’adressage pour un peering ?', a: 'Aucun chevauchement entre les espaces d’adresses.' },
    { q: 'Option à cocher sur le hub pour partager sa gateway ?', a: 'Allow gateway transit.' },
    { q: 'Option à cocher sur le spoke ?', a: 'Use remote gateways.' },
    { q: 'Allow forwarded traffic sert à quoi ?', a: 'Accepter du trafic relayé par un NVA qui n’a pas pour origine le VNet pair.' },
    { q: 'Que faire après ajout d’un espace d’adresses à un VNet peeré ?', a: 'Synchroniser le peering.' },
    { q: 'Le trafic de peering est-il gratuit ?', a: 'Non, facturé par Go entrant et sortant (plus cher en global).' },
    { q: 'Peering ou VPN VNet-to-VNet : le moins cher et le plus simple ?', a: 'Peering.' },
    { q: 'Peering possible entre tenants différents ?', a: 'Oui, avec les permissions adéquates des deux côtés.' }
  ]
};

module.exports = lesson('vn-02', base, [
  S('VNet1 est en peering avec VNet2, et VNet2 avec VNet3. Une VM de VNet1 doit joindre une VM de VNet3. Que faut-il faire de plus simple ?', ['Rien : le peering est transitif', 'Créer un peering direct VNet1-VNet3', 'Déployer une VPN Gateway dans VNet2', 'Changer les adresses de VNet3'], 1, 'Le peering est non transitif ; la solution la plus simple est un peering direct. Une VPN Gateway est inutilement complexe, et l’adressage n’est pas en cause.'),
  S('Tu crées un peering de VNet1 vers VNet2 en CLI, sans créer le lien inverse. Quel est le statut ?', ['Connected', 'Initiated', 'Disconnected', 'Failed'], 1, 'Un seul sens créé = Initiated. Connected exige les deux liens ; Disconnected arrive quand un lien est supprimé.'),
  S('VNet1 (10.0.0.0/16, East US) doit être relié à VNet2 (10.0.0.0/24, West Europe). Quelle est la solution ?', ['Peering global', 'Peering régional', 'Changer l’adressage de l’un des VNets puis peerer', 'Ajouter un NSG'], 2, 'Les espaces se chevauchent : peering impossible quelle que soit la région. Il faut changer l’adressage.'),
  S('Un hub possède une VPN Gateway. Tu veux que les spokes l’utilisent pour joindre l’on-premises. Que configures-tu ?', ['Use remote gateways sur le hub', 'Allow gateway transit sur le hub et Use remote gateways sur les spokes', 'Allow forwarded traffic sur le hub uniquement', 'Une gateway dans chaque spoke'], 1, 'Le hub partage (gateway transit), les spokes utilisent (remote gateways). Inverser l’un casse la logique ; forwarded traffic concerne le trafic relayé.'),
  M('Quelles deux affirmations sur le peering sont vraies ? (Choisis 2 réponses)', ['Il peut relier des VNets de tenants différents', 'Il est transitif', 'Le trafic entre pairs est facturé', 'Il chiffre le trafic en IPsec'], [0, 2], 'Peering inter-tenants possible et trafic facturé. Il n’est pas transitif et n’utilise pas IPsec.'),
  S('Des spokes doivent communiquer via un Azure Firewall dans le hub. Quel paramètre du peering est indispensable côté hub-spoke ?', ['Allow forwarded traffic', 'Allow gateway transit', 'Use remote gateways', 'Disable BGP route propagation'], 0, 'Le trafic relayé par le firewall n’a pas son origine dans le VNet pair : Allow forwarded traffic. Les autres concernent les gateways.'),
  Y('Your company has VNet1 peered with VNet2 (Connected). Évalue chaque énoncé.', ['Le peering fonctionne entre deux abonnements', 'Une VM de VNet1 peut joindre un VNet3 peeré uniquement à VNet2', 'Un VPN VNet-to-VNet est moins cher qu’un peering'], [true, false, false], 'Inter-abonnements : oui. Non transitif : non. Le VPN coûte plus (gateway) : faux.'),
  S('Tu dois relier deux VNets avec chiffrement IPsec obligatoire. Que choisis-tu ?', ['Peering régional', 'Peering global', 'VPN Gateway VNet-to-VNet', 'Service endpoints'], 2, 'Seule la connexion VPN chiffre en IPsec. Le peering et les service endpoints ne le font pas.')
]);

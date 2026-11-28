const { svg, R, T, L, S, M, Y, O, lesson, ref } = require('./vna-lib');

const s1 = svg(680, 300, 'Routes système par défaut et table UDR',
  R('box', 20, 20, 310, 150) + T('tb', 34, 44, 'Routes système (par défaut)') +
  T('tm', 34, 70, '10.0.0.0/16     VNet') + T('tm', 34, 92, '0.0.0.0/0       Internet') +
  T('tm', 34, 114, '10.0.0.0/8      None') + T('tm', 34, 136, '192.168.0.0/16  None') + T('ts', 34, 158, 'Si le préfixe est dans le VNet, la route VNet l’emporte.') +
  R('cp', 350, 20, 310, 150) + T('tb', 364, 44, 'Route table rt-spoke (UDR)') +
  T('tm', 364, 70, '0.0.0.0/0     Virtual appliance') + T('tm', 364, 92, '              10.0.100.4') +
  T('tm', 364, 114, '10.0.2.0/24  Virtual appliance') + T('tm', 364, 136, '              10.0.100.4') + T('ts', 364, 158, 'Associée au subnet : Subnets > Associate') +
  R('ok', 20, 200, 640, 80) + T('tb', 34, 224, 'Résultat pour une VM du subnet associé') +
  T('t', 34, 248, 'Les UDR remplacent les routes système de même préfixe (0.0.0.0/0).') +
  T('t', 34, 268, 'Le trafic interne VNet reste direct sauf préfixe plus précis dans l’UDR.'));

const s2 = svg(680, 320, 'Forcer le trafic via un NVA : IP forwarding',
  R('box2', 20, 40, 150, 70) + T('tb tc', 95, 70, 'Subnet spoke') + T('ts tc', 95, 92, 'UDR 0.0.0.0/0 vers NVA') +
  R('warn', 260, 40, 170, 70) + T('tb tc', 345, 66, 'NVA / Firewall') + T('ts tc', 345, 86, '10.0.100.4') + T('ts tc', 345, 102, 'IP forwarding : ON') +
  R('box2', 520, 40, 140, 70) + T('tb tc', 590, 70, 'Internet') +
  L('arrow', 170, 75, 260, 75, true) + L('arrow', 430, 75, 520, 75, true) +
  T('ts tc', 215, 62, '1') + T('ts tc', 475, 62, '2') +
  R('ko', 20, 150, 640, 150) + T('tb', 34, 176, 'IP forwarding : deux endroits à activer pour un NVA VM') +
  T('t', 34, 202, '1. Sur la NIC dans Azure : enable-ip-forwarding true') +
  T('t', 34, 226, '2. Dans l’OS : net.ipv4.ip_forward=1 (Linux) / routage activé (Windows)') +
  T('t', 34, 254, 'Sans cela, Azure supprime le paquet dont la destination n’est pas la NIC.') +
  T('ts', 34, 280, 'Azure Firewall gère déjà cela : pas de case IP forwarding à cocher.'));

const s3 = svg(680, 300, 'Sélection de la route : longest prefix match puis priorité',
  T('tb', 20, 26, 'Destination du paquet : 10.0.2.5') +
  R('box', 20, 44, 640, 30) + T('tb', 30, 64, 'Route') + T('tb', 230, 64, 'Préfixe') + T('tb', 400, 64, 'Origine') + T('tb', 540, 64, 'Retenue ?') +
  R('box2', 20, 78, 640, 28) + T('t', 30, 97, 'Système VNet') + T('tm', 230, 97, '10.0.0.0/16') + T('t', 400, 97, 'System') + T('t', 540, 97, 'non (/16)') +
  R('box2', 20, 110, 640, 28) + T('t', 30, 129, 'UDR spoke') + T('tm', 230, 129, '10.0.2.0/24') + T('t', 400, 129, 'User') + T('t', 540, 129, 'oui (/24)') +
  R('box2', 20, 142, 640, 28) + T('t', 30, 161, 'Route par défaut') + T('tm', 230, 161, '0.0.0.0/0') + T('t', 400, 161, 'System') + T('t', 540, 161, 'non (/0)') +
  R('ok', 20, 194, 640, 90) + T('tb', 34, 218, 'Règle : 1) préfixe le plus long  2) si égalité : UDR > BGP > système') +
  T('t', 34, 244, 'Même préfixe en UDR, BGP et système : l’UDR gagne.') +
  T('t', 34, 266, 'Un /24 plus précis bat toujours un /16, quelle que soit l’origine.'));

const base = {
  title: 'Routage dans Azure : routes système et UDR', minutes: 30,
  hook: 'Les routes, ce sont les panneaux indicateurs de l’immeuble. Azure en pose déjà : « étage voisin par là, sortie par là ». Avec une UDR, tu poses tes propres panneaux, par exemple « toute sortie passe d’abord par la guérite de sécurité ». Le visiteur suit toujours le panneau le plus précis ; à précision égale, ton panneau prime sur celui d’Azure.',
  objectives: [
    'Lister les routes système par défaut',
    'Créer et associer une route table (UDR)',
    'Prévoir la route retenue (longest prefix match puis UDR > BGP > système)',
    'Forcer le trafic via un NVA ou Azure Firewall en pensant à IP forwarding',
    'Diagnostiquer avec effective routes et next hop'
  ],
  sections: [
    { h: 'Routes système', html: "<p>Chaque subnet reçoit automatiquement des <strong>routes système</strong> : pas de route table à créer pour que les VMs d’un VNet se parlent ou sortent.</p><ul><li>Préfixe du VNet : next hop <strong>Virtual network</strong>.</li><li><code>0.0.0.0/0</code> : next hop <strong>Internet</strong>.</li><li><code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>, <code>100.64.0.0/10</code> : next hop <strong>None</strong> (trafic abandonné), sauf s’ils sont dans le VNet.</li></ul><p>D’autres routes s’ajoutent automatiquement : peering (next hop <em>VNet peering</em>), gateway VPN/ExpressRoute (next hop <em>Virtual network gateway</em>, apprises en BGP), service endpoints.</p>" },
    { h: 'Les UDR : User Defined Routes', html: "<p>Une <strong>route table</strong> contient des <strong>UDR</strong> (préfixe + next hop type). Elle s’<strong>associe à un ou plusieurs subnets</strong> (pas à une NIC) ; un subnet n’a qu’une route table. Les next hops possibles :</p><table><thead><tr><th>Next hop type</th><th>Usage</th></tr></thead><tbody><tr><td><strong>Virtual appliance</strong></td><td>NVA ou Azure Firewall (IP privée)</td></tr><tr><td><strong>Virtual network gateway</strong></td><td>Vers VPN/ExpressRoute (ex. forced tunneling)</td></tr><tr><td><strong>Virtual network</strong></td><td>Rester dans le VNet</td></tr><tr><td><strong>Internet</strong></td><td>Sortie directe vers Internet</td></tr><tr><td><strong>None</strong></td><td>Bloquer (le trafic est abandonné)</td></tr></tbody></table>" },
    { h: 'Schéma : routes système et UDR', svg: s1, caption: 'Une UDR avec le même préfixe remplace la route système.' },
    { h: 'Quelle route est retenue ?', html: "<ol><li><strong>Longest prefix match</strong> : la route au préfixe le plus long (le plus précis) gagne.</li><li>À préfixe identique : <strong>UDR &gt; BGP &gt; route système</strong>.</li></ol>" },
    { h: 'Schéma : sélection de la route', svg: s3, caption: 'Pour 10.0.2.5, le /24 de l’UDR bat le /16 système et le /0.' },
    { callout: 'trap', html: "Piège d’examen : on te donne une UDR <code>0.0.0.0/0</code> vers un NVA et on demande où va un paquet pour <code>10.0.0.5</code> du même VNet. Le /16 système est plus précis : <strong>le paquet reste dans le VNet</strong>, il ne passe pas par le NVA. Pour le forcer, il faut une UDR avec le préfixe exact." },
    { h: 'Forcer le trafic via un NVA ou Azure Firewall', html: "<p>Scénario classique : tout le trafic des spokes doit passer par un pare-feu dans le hub.</p><ol><li>Route table avec <code>0.0.0.0/0</code> : next hop <strong>Virtual appliance</strong>, IP privée du NVA/firewall.</li><li>Associer la table aux subnets des spokes.</li><li>Sur un NVA VM : activer <strong>IP forwarding</strong> (NIC dans Azure <em>et</em> OS).</li><li>Si peering : <em>Allow forwarded traffic</em> sur les liens.</li></ol>" },
    { h: 'Schéma : NVA et IP forwarding', svg: s2, caption: 'Sans IP forwarding sur la NIC, le NVA ne peut pas relayer de trafic qui ne lui est pas destiné.' },
    { callout: 'trap', html: "Piège d’examen : l’UDR et le NVA sont corrects mais le trafic n’arrive pas ? Cause classique : <strong>IP forwarding non activé sur la NIC</strong> du NVA (ou pas dans l’OS), ou un NSG qui bloque." },
    { h: 'Forced tunneling et propagation des routes', html: "<ul><li><strong>Forced tunneling</strong> : UDR <code>0.0.0.0/0</code> avec next hop <em>Virtual network gateway</em> : tout le trafic Internet repasse par l’on-premises (inspection, compliance).</li><li><strong>Propagate gateway routes</strong> : option de la route table. Désactivée (<em>Disable BGP route propagation</em>), les routes apprises par BGP depuis la gateway ne sont plus ajoutées au subnet.</li></ul>" },
    { h: 'Diagnostic : effective routes et next hop', html: "<ul><li><strong>Effective routes</strong> : sur une NIC, la table finale (système + BGP + UDR) avec le statut Active/Invalid ; portail : NIC &gt; Effective routes. CLI : <code>az network nic show-effective-route-table</code>.</li><li><strong>Next hop</strong> (<em>Network Watcher</em>) : donne la VM, l’IP source et l’IP de destination, il indique le type de next hop et la route table utilisée. CLI : <code>az network watcher show-next-hop</code>.</li></ul>" },
    { callout: 'tip', html: "Ordre de diagnostic réseau : <strong>NSG</strong> (IP flow verify) puis <strong>routes</strong> (next hop / effective routes) puis DNS. Un trafic qui « disparaît » est soit bloqué (NSG), soit mal routé (UDR/IP forwarding)." },
    { callout: 'aws', html: "Côté AWS : la route table est associée au subnet aussi, avec une route <em>local</em>, et une route vers l’Internet Gateway ou NAT Gateway à écrire. Azure fournit les routes système, donc pas d’IGW. Dans AWS, la route la plus spécifique gagne et une route statique prime sur une route propagée ; Azure ajoute la hiérarchie <strong>UDR &gt; BGP &gt; système</strong>. Le « Gateway Route Table » AWS n’a pas d’équivalent direct." }
  ],
  awsBridge: 'Route table AWS → route table (UDR) Azure, associée au subnet. Mais Azure part avec des routes système pré-remplies (pas d’Internet Gateway à déclarer). Le routage par longest prefix match est commun. L’équivalent d’un appliance de sécurité (firewall appliance) AWS demande de désactiver « Source/Dest. check » ; Azure demande d’activer IP forwarding sur la NIC.',
  keyPoints: [
    'Routes système par défaut : VNet, Internet (0.0.0.0/0), None (plages privées hors VNet).',
    'Une UDR vit dans une route table associée à un ou plusieurs subnets.',
    'Next hop types : Virtual appliance, Virtual network gateway, Virtual network, Internet, None.',
    'Sélection : préfixe le plus long, puis UDR > BGP > système.',
    'Passer par un NVA : UDR vers son IP privée + IP forwarding sur la NIC (et dans l’OS).',
    'Forced tunneling : 0.0.0.0/0 vers Virtual network gateway.',
    'Diagnostic : effective routes (NIC) et next hop (Network Watcher).'
  ],
  glossary: [
    { term: 'UDR', def: 'User Defined Route : route personnalisée dans une route table.' },
    { term: 'Next hop', def: 'Prochain saut vers lequel Azure envoie les paquets correspondant au préfixe.' },
    { term: 'NVA', def: 'Network Virtual Appliance : VM qui assure une fonction réseau (pare-feu, routeur).' },
    { term: 'IP forwarding', def: 'Autorise une NIC à émettre/recevoir des paquets non destinés à son IP.' },
    { term: 'Forced tunneling', def: 'Forcer tout le trafic Internet vers l’on-premises via la gateway.' },
    { term: 'BGP', def: 'Border Gateway Protocol : protocole d’échange de routes avec les gateways.' }
  ],
  lab: {
    title: 'Router le trafic via une VM NVA',
    goal: 'Forcer le trafic d’un subnet à passer par une VM relais avec IP forwarding, et le vérifier avec next hop.',
    cost: '~0,15 € (3 VMs B1s supprimées dans l’heure)',
    steps: [
      'Crée vnet-lab avec subnets snet-a, snet-b et snet-nva ; une VM dans chaque.',
      'Active IP forwarding sur la NIC de vm-nva et dans l’OS (sysctl net.ipv4.ip_forward=1).',
      'Crée rt-a : route 10.0.2.0/24 next hop Virtual appliance vers l’IP de vm-nva ; associe-la à snet-a.',
      'Depuis vm-a, fais un traceroute vers vm-b : le saut intermédiaire est vm-nva.',
      'Utilise Network Watcher > Next hop puis Effective routes pour confirmer.'
    ],
    cli: "az group create -n rg-lab-route -l westeurope\naz network route-table create -g rg-lab-route -n rt-a\naz network route-table route create -g rg-lab-route --route-table-name rt-a -n to-b --address-prefix 10.0.2.0/24 --next-hop-type VirtualAppliance --next-hop-ip-address 10.0.3.4\naz network vnet subnet update -g rg-lab-route --vnet-name vnet-lab -n snet-a --route-table rt-a\naz network nic update -g rg-lab-route -n vm-nvaVMNic --ip-forwarding true\naz network watcher show-next-hop -g rg-lab-route --vm vm-a --source-ip 10.0.1.4 --dest-ip 10.0.2.4\naz network nic show-effective-route-table -g rg-lab-route -n vm-aVMNic -o table",
    cleanup: 'az group delete -n rg-lab-route --yes --no-wait',
    ref: ref.lab5
  },
  links: [
    { t: 'Microsoft Learn — Routage du trafic de réseau virtuel', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-udr-overview' },
    { t: 'Microsoft Learn — Créer une table de routage', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/manage-route-table' },
    { t: 'Microsoft Learn — Next hop (Network Watcher)', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/next-hop-overview' }
  ],
  flashcards: [
    { q: 'Route système vers Internet ?', a: '0.0.0.0/0 avec next hop Internet.' },
    { q: 'À quoi s’associe une route table ?', a: 'À un ou plusieurs subnets.' },
    { q: 'Priorité à préfixe égal ?', a: 'UDR > BGP > route système.' },
    { q: 'Première règle de sélection de route ?', a: 'Longest prefix match : le préfixe le plus précis.' },
    { q: 'Next hop pour envoyer vers un pare-feu ?', a: 'Virtual appliance avec son IP privée.' },
    { q: 'Next hop pour bloquer un trafic ?', a: 'None.' },
    { q: 'Prérequis d’un NVA VM qui relaie du trafic ?', a: 'IP forwarding activé sur la NIC (Azure) et dans l’OS.' },
    { q: 'Forced tunneling : route et next hop ?', a: '0.0.0.0/0 vers Virtual network gateway.' },
    { q: 'Afficher les routes effectives d’une VM ?', a: 'NIC > Effective routes (ou az network nic show-effective-route-table).' },
    { q: 'Outil pour connaître le prochain saut d’un flux ?', a: 'Next hop de Network Watcher.' },
    { q: 'Rôle de Disable BGP route propagation ?', a: 'Empêche l’ajout au subnet des routes apprises par BGP depuis la gateway.' },
    { q: 'Route 0.0.0.0/0 vers NVA : un paquet 10.0.0.5 du même VNet y passe-t-il ?', a: 'Non, le /16 système est plus précis.' }
  ]
};

module.exports = lesson('vn-04', base, [
  S('Un subnet utilise les routes système et une UDR 0.0.0.0/0 vers un NVA. Une VM envoie un paquet vers 10.0.0.9 (même VNet, 10.0.0.0/16). Où va le paquet ?', ['Vers le NVA', 'Directement vers la VM', 'Vers Internet', 'Il est abandonné'], 1, 'Le préfixe /16 du VNet est plus précis que le /0 de l’UDR : le paquet reste dans le VNet.'),
  S('Route système 10.0.0.0/16 (VNet), route BGP 10.0.0.0/16, UDR 10.0.0.0/16. Laquelle est retenue ?', ['Système', 'BGP', 'UDR', 'Elles se partagent le trafic'], 2, 'À préfixe égal : UDR > BGP > système.'),
  S('Your company must route all traffic from a spoke subnet to a firewall NVA VM in the hub. The UDR is set but traffic fails. What is missing?', ['Activer IP forwarding sur la NIC du NVA', 'Créer une IP publique pour le NVA', 'Désactiver le NSG', 'Utiliser next hop None'], 0, 'Sans IP forwarding, Azure abandonne les paquets non destinés à la NIC. L’IP publique n’est pas requise ; None bloquerait tout.'),
  S('Tu veux envoyer tout le trafic Internet de tes VMs vers l’on-premises via une VPN Gateway. Quel next hop type utilises-tu ?', ['Internet', 'Virtual appliance', 'Virtual network gateway', 'VNet'], 2, 'Forced tunneling : 0.0.0.0/0 vers Virtual network gateway. Virtual appliance vise un NVA.'),
  M('Quelles deux valeurs sont des next hop types valides pour une UDR ? (Choisis 2 réponses)', ['Virtual appliance', 'NSG', 'None', 'Load balancer rule'], [0, 2], 'Virtual appliance et None. NSG filtre, ne route pas.'),
  S('Quel outil affiche le next hop pour un flux d’une VM vers une IP de destination donnée ?', ['IP flow verify', 'Next hop', 'Connection troubleshoot', 'NSG flow logs'], 1, 'Next hop (Network Watcher) donne le type de next hop et la route table. IP flow verify teste le filtrage NSG.'),
  S('Où peut-on associer une route table ?', ['À une VM', 'À une NIC', 'À un subnet', 'À un Resource Group'], 2, 'Les route tables s’associent aux subnets.'),
  Y('Your company uses a route table with UDR 0.0.0.0/0 vers 10.0.100.4 (Virtual appliance). Évalue.', ['Le trafic vers 8.8.8.8 passe par 10.0.100.4', 'Le trafic vers une VM du même VNet passe par 10.0.100.4', 'Le NVA doit avoir IP forwarding activé s’il s’agit d’une VM'], [true, false, true], 'Internet suit le /0. Le /16 système est plus précis pour le trafic interne. IP forwarding est nécessaire pour un NVA VM.')
]);

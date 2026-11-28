const { R, T, L, A, svg, B, S, M, Y, O, sec, fig, co, fc } = require('./lib');

// ---------- vn-06 ----------
const vn06svg1 = svg(680, 330, 'Deux chemins : service endpoint et private endpoint',
  T(340, 22, 'Service endpoint vs private endpoint', 't tb tc') +
  B(20, 50, 150, 100, ['VNet / subnet app', 'VM 10.0.1.4', '(endpoint activé)'], 'net') +
  B(20, 190, 150, 100, ['VNet / subnet PE', 'VM 10.0.1.4', 'Private endpoint', 'NIC 10.0.2.5'], 'net') +
  B(250, 70, 150, 60, ['Backbone Azure', 'route système'], 'box2') +
  B(250, 210, 150, 60, ['Private Link', 'lien privé'], 'box2') +
  B(490, 50, 170, 100, ['Storage account', 'IP publique du service', 'pare-feu : subnet autorisé'], 'st') +
  B(490, 190, 170, 100, ['Storage account', 'accès public désactivé', 'privatelink.blob...'], 'st') +
  A(170, 100, 250, 100) + A(400, 100, 490, 100) +
  A(170, 240, 250, 240) + A(400, 240, 490, 240) +
  T(210, 85, 'Chemin A', 'ts tc') + T(210, 225, 'Chemin B', 'ts tc') +
  T(445, 175, 'DNS : A = IP privée', 'ts tc'));

const vn06svg2 = svg(680, 300, 'Arbre de décision service endpoint ou private endpoint',
  B(220, 12, 240, 44, ['Sécuriser l’accès', 'à un service PaaS'], 'box2') +
  A(340, 56, 340, 80) +
  B(190, 80, 300, 48, ['Accès depuis on-prem', 'ou IP privée exigée ?'], 'warn') +
  A(190, 104, 130, 104) + T(160, 96, 'Oui', 'ts tc') +
  B(20, 80, 110, 48, ['Private', 'endpoint'], 'ok') +
  A(340, 128, 340, 160) + T(360, 148, 'Non', 'ts') +
  B(190, 160, 300, 48, ['Une seule ressource ciblée', 'ou blocage d’exfiltration ?'], 'warn') +
  A(190, 184, 130, 184) + T(160, 176, 'Oui', 'ts tc') +
  B(20, 160, 110, 48, ['Private', 'endpoint'], 'ok') +
  A(340, 208, 340, 238) + T(360, 228, 'Non', 'ts') +
  B(215, 238, 250, 46, ['Service endpoint', '(gratuit, simple)'], 'ok') +
  B(520, 238, 150, 46, ['Moins coûteux ?', '= service endpoint'], 'box2'));

const vn06 = {
  id: 'vn-06', title: 'Service endpoints et private endpoints', minutes: 30, domain: 'network',
  hook: 'Ton Storage account est une salle des coffres dans une banque ouverte à tout Internet. Le service endpoint, c’est un couloir réservé aux employés de ton immeuble qui mène à la même porte publique, mais le gardien (le pare-feu du service) ne laisse entrer que ceux venant de ton couloir. Le private endpoint, c’est faire livrer un guichet de la banque directement à ton étage : tu y accèdes avec une adresse interne, sans jamais sortir.',
  objectives: [
    'Expliquer comment un service endpoint garde le trafic sur le backbone Azure et ce qu’il change côté subnet et côté service',
    'Décrire un private endpoint : NIC, IP privée, Private Link, sous-ressource',
    'Configurer la résolution DNS privée (zone privatelink.*) et expliquer pourquoi elle est indispensable',
    'Choisir entre service endpoint et private endpoint selon le scénario (coût, on-prem, exfiltration)',
    'Citer les service endpoint policies et leur rôle'
  ],
  sections: [
    sec('Le problème : les services PaaS ont une IP publique',
      '<p>Un Storage account, un Azure SQL ou un Key Vault sont des services <strong>PaaS</strong> : par défaut ils répondent sur un nom public (<code>monstock.blob.core.windows.net</code>) résolu vers une <strong>IP publique</strong>. Ta VM y accède donc… en passant par la porte publique. Deux mécanismes permettent de verrouiller cet accès :</p><ul><li><strong>Service endpoint</strong> : extension de ton VNet vers le service, le trafic reste sur le backbone Microsoft.</li><li><strong>Private endpoint</strong> : le service obtient une <strong>IP privée dans ton subnet</strong>.</li></ul>'),
    sec('Service endpoint : comment ça marche',
      '<ol><li>Tu <strong>actives</strong> le service endpoint (ex. <code>Microsoft.Storage</code>) <strong>sur un subnet</strong> du VNet. C’est par subnet, pas par VNet.</li><li>Azure ajoute une route système vers le service (next hop <code>VirtualNetworkServiceEndpoint</code>) : le trafic reste sur le <strong>backbone Microsoft</strong>.</li><li>Côté service (pare-feu du Storage account : <em>Networking &gt; Selected networks</em>), tu ajoutes une <strong>règle réseau virtuel</strong> autorisant ce subnet. Le service voit désormais l’<strong>IP privée</strong> de la VM comme source.</li><li>Le reste d’Internet est refusé par le pare-feu.</li></ol><p>La destination reste l’<strong>IP publique du service</strong>. Il n’y a <strong>pas de coût</strong> pour les service endpoints.</p><h4>Service endpoint policies</h4><p>Un service endpoint ouvre l’accès à <em>tous</em> les comptes de stockage Azure, y compris celui d’un attaquant (exfiltration). Une <strong>service endpoint policy</strong> filtre le trafic sortant du subnet vers une liste précise de comptes de stockage (aujourd’hui surtout Azure Storage).</p>'),
    co('trap', 'Piège d’examen : le service endpoint s’active sur le <strong>subnet</strong> ET la règle d’autorisation se configure sur le <strong>service</strong> (pare-feu du Storage). Faire un seul des deux = accès refusé. Il ne fonctionne <strong>pas depuis on-premises</strong> : l’adresse source on-prem n’est pas celle d’un subnet Azure.'),
    sec('Private endpoint : comment ça marche',
      '<ul><li>Un <strong>private endpoint</strong> est une <strong>NIC</strong> posée dans <strong>ton</strong> subnet, avec une <strong>IP privée</strong> (ex. 10.0.2.5), liée à <strong>une ressource précise</strong> (ton compte, pas tous les comptes) et à une <strong>sous-ressource</strong> (<code>blob</code>, <code>file</code>, <code>sqlServer</code>…).</li><li>La technologie sous-jacente s’appelle <strong>Azure Private Link</strong>.</li><li>Tu peux alors <strong>désactiver l’accès public</strong> du service : plus aucune porte publique.</li><li>Accessible depuis <strong>on-premises</strong> via VPN Gateway ou ExpressRoute, et depuis les VNets peerés, puisque c’est une IP de ton espace privé.</li><li>Facturé : par heure + données traitées.</li></ul>'),
    fig('Schéma : les deux chemins', vn06svg1, 'Chemin A : IP publique du service, backbone Azure, pare-feu du service. Chemin B : IP privée dans ton subnet, Private Link, accès public coupé.'),
    sec('DNS privé : la partie qu’on oublie',
      '<p>Le nom <code>monstock.blob.core.windows.net</code> doit se résoudre en <strong>10.0.2.5</strong> (et non l’IP publique) depuis tes VMs. Azure crée un alias <code>monstock.privatelink.blob.core.windows.net</code> et tu relies une <strong>zone DNS privée</strong> <code>privatelink.blob.core.windows.net</code> à ton VNet (avec un enregistrement A vers l’IP du private endpoint). Dans le portail, cocher « Intégrer avec une zone DNS privée » le fait pour toi.</p><table><thead><tr><th>Service</th><th>Zone privée</th></tr></thead><tbody><tr><td>Blob</td><td><code>privatelink.blob.core.windows.net</code></td></tr><tr><td>Files</td><td><code>privatelink.file.core.windows.net</code></td></tr><tr><td>Azure SQL</td><td><code>privatelink.database.windows.net</code></td></tr><tr><td>Key Vault</td><td><code>privatelink.vaultcore.azure.net</code></td></tr></tbody></table><p>Depuis on-prem, il faut que le DNS local <strong>redirige</strong> ces noms vers Azure (forwarder conditionnel vers un résolveur Azure, ex. Azure DNS Private Resolver).</p>'),
    co('trap', 'Piège d’examen : private endpoint créé mais la VM résout toujours l’IP publique (accès refusé car l’accès public est coupé) → il manque la <strong>zone DNS privée liée au VNet</strong>. Ce n’est pas un problème de NSG.'),
    sec('Tableau comparatif',
      '<table><thead><tr><th></th><th>Service endpoint</th><th>Private endpoint</th></tr></thead><tbody><tr><td>IP utilisée</td><td>IP publique du service</td><td>IP privée de ton subnet</td></tr><tr><td>Chemin</td><td>Backbone Azure</td><td>Backbone Azure (Private Link)</td></tr><tr><td>Portée</td><td>Tout le service (ex. tous les Storage)</td><td>Une ressource précise</td></tr><tr><td>Depuis on-prem</td><td>Non</td><td>Oui (VPN / ExpressRoute)</td></tr><tr><td>DNS</td><td>Inchangé</td><td>Zone privatelink.* requise</td></tr><tr><td>Coût</td><td>Gratuit</td><td>Payant (heure + données)</td></tr><tr><td>Activation</td><td>Par subnet + règle côté service</td><td>NIC par ressource et sous-ressource</td></tr></tbody></table>'),
    fig('Schéma : arbre de décision', vn06svg2, 'Choisir un private endpoint si on-prem ou IP privée ou ressource précise ; sinon service endpoint, gratuit.'),
    co('tip', 'Réflexe examen : « le trafic ne doit pas passer par Internet » est satisfait par les <strong>deux</strong>. Départage avec : on-prem → private endpoint ; « moins coûteux / minimum d’effort » → service endpoint.'),
    co('aws', 'Côté AWS : le service endpoint ressemble au <strong>VPC Gateway endpoint</strong> (S3, DynamoDB : route dans la table de routage, gratuit). Le private endpoint ressemble au <strong>VPC Interface endpoint / PrivateLink</strong> (ENI avec IP privée, payant, DNS privé).')
  ],
  awsBridge: 'VPC Gateway endpoint (S3/DynamoDB, gratuit, basé sur la route) ≈ service endpoint Azure (gratuit, activé par subnet). VPC Interface endpoint / AWS PrivateLink (ENI + IP privée + DNS privé) ≈ private endpoint + Azure Private Link. Différence clé : sur AWS le Gateway endpoint ne marche pas depuis on-prem, comme le service endpoint Azure ; l’Interface endpoint, oui, comme le private endpoint. Les politiques d’endpoint AWS (endpoint policy) rappellent les service endpoint policies.',
  keyPoints: [
    'Service endpoint : activé par subnet, trafic sur le backbone, destination = IP publique du service, gratuit, règle réseau à ajouter côté service.',
    'Service endpoint inutilisable depuis on-prem ; les service endpoint policies limitent aux comptes de stockage autorisés.',
    'Private endpoint = NIC avec IP privée dans ton subnet, liée à UNE ressource et une sous-ressource, via Private Link.',
    'Le private endpoint permet de couper l’accès public et fonctionne depuis on-prem (VPN/ExpressRoute) et les VNets peerés.',
    'DNS : zone privée privatelink.* liée au VNet, sinon la résolution reste publique.',
    'Examen : moins coûteux = service endpoint ; on-prem, IP privée, ressource unique = private endpoint.'
  ],
  glossary: [
    { term: 'Service endpoint', def: 'Extension de l’identité du subnet vers un service PaaS ; le trafic reste sur le backbone Microsoft.' },
    { term: 'Private endpoint', def: 'NIC avec IP privée dans ton subnet, connectée à une ressource PaaS via Private Link.' },
    { term: 'Private Link', def: 'Technologie Azure qui fournit l’accès privé à des services PaaS ou à tes propres services.' },
    { term: 'Service endpoint policy', def: 'Filtre le trafic sortant d’un subnet vers des ressources PaaS précises (ex. certains Storage accounts).' },
    { term: 'Zone DNS privée', def: 'Zone DNS (privatelink.*) résolue uniquement dans les VNets liés ; renvoie l’IP du private endpoint.' }
  ],
  lab: {
    title: 'Verrouiller un Storage account avec un service endpoint puis un private endpoint',
    goal: 'Restreindre un compte de stockage à un subnet, puis le rendre privé avec un private endpoint et la zone DNS associée.',
    cost: '~0,10 € si supprimé dans l’heure (private endpoint facturé à l’heure)',
    steps: [
      'Portail : créer un VNet vnet-lab (10.0.0.0/16) avec les subnets app (10.0.1.0/24) et pe (10.0.2.0/24) et un Storage account (nom unique) LRS.',
      'Sur le subnet app : Service endpoints > Microsoft.Storage.',
      'Storage account > Networking : « Enabled from selected virtual networks », ajouter vnet-lab/app. Vérifier que ton poste (Internet) n’accède plus aux blobs.',
      'Créer un private endpoint (sous-ressource blob) dans le subnet pe, avec intégration à la zone privatelink.blob.core.windows.net.',
      'Désactiver l’accès au réseau public du Storage account. Depuis une VM du VNet : nslookup du nom du compte doit renvoyer 10.0.2.x.',
      'Observer : Private endpoint > DNS configuration et la NIC créée.'
    ],
    cli: 'az group create -n rg-vnb06 -l westeurope\naz network vnet create -g rg-vnb06 -n vnet-lab --address-prefix 10.0.0.0/16 --subnet-name app --subnet-prefix 10.0.1.0/24\naz network vnet subnet create -g rg-vnb06 --vnet-name vnet-lab -n pe --address-prefixes 10.0.2.0/24\naz network vnet subnet update -g rg-vnb06 --vnet-name vnet-lab -n app --service-endpoints Microsoft.Storage\naz storage account create -g rg-vnb06 -n stvnb06$RANDOM --sku Standard_LRS --default-action Deny\nSTID=$(az storage account list -g rg-vnb06 --query [0].id -o tsv)\naz storage account network-rule add -g rg-vnb06 --account-name ${STID##*/} --vnet-name vnet-lab --subnet app\naz network private-endpoint create -g rg-vnb06 -n pe-blob --vnet-name vnet-lab --subnet pe --private-connection-resource-id $STID --group-id blob --connection-name conn-blob\naz network private-dns zone create -g rg-vnb06 -n privatelink.blob.core.windows.net\naz network private-dns link vnet create -g rg-vnb06 -n link1 -z privatelink.blob.core.windows.net -v vnet-lab -e false\naz network private-endpoint dns-zone-group create -g rg-vnb06 --endpoint-name pe-blob -n zg --private-dns-zone privatelink.blob.core.windows.net --zone-name blob',
    cleanup: 'az group delete -n rg-vnb06 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_07-Manage_Azure_Storage.html'
  },
  links: [
    { t: 'Microsoft Learn — Service endpoints de réseau virtuel', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-service-endpoints-overview' },
    { t: 'Microsoft Learn — Qu’est-ce qu’un private endpoint ?', u: 'https://learn.microsoft.com/fr-fr/azure/private-link/private-endpoint-overview' },
    { t: 'Microsoft Learn — DNS pour private endpoint', u: 'https://learn.microsoft.com/fr-fr/azure/private-link/private-endpoint-dns' }
  ],
  flashcards: [
    fc('Un service endpoint s’active à quel niveau ?', 'Sur un subnet (service par service, ex. Microsoft.Storage).'),
    fc('Quelle IP de destination avec un service endpoint ?', 'L’IP publique du service ; seul le chemin reste sur le backbone Azure.'),
    fc('Que faut-il configurer côté service avec un service endpoint ?', 'Une règle réseau virtuel (subnet autorisé) dans le pare-feu du service.'),
    fc('Un service endpoint est-il accessible depuis on-prem ?', 'Non. Il faut un private endpoint.'),
    fc('Coût d’un service endpoint ?', 'Gratuit.'),
    fc('À quoi sert une service endpoint policy ?', 'Limiter le trafic sortant d’un subnet à certains comptes de stockage (anti-exfiltration).'),
    fc('Qu’est-ce qu’un private endpoint ?', 'Une NIC avec IP privée dans ton subnet, liée à une ressource PaaS via Private Link.'),
    fc('Un private endpoint cible…', 'Une ressource précise et une sous-ressource (blob, file, sqlServer…).'),
    fc('Zone DNS privée pour le Blob ?', 'privatelink.blob.core.windows.net, liée au VNet.'),
    fc('Private endpoint créé mais la VM obtient l’IP publique : cause ?', 'Zone DNS privée absente ou non liée au VNet.'),
    fc('Équivalent AWS du service endpoint ?', 'VPC Gateway endpoint (S3, DynamoDB).'),
    fc('Équivalent AWS du private endpoint ?', 'VPC Interface endpoint / AWS PrivateLink.')
  ],
  quiz: [
    S('vn-06-q1', 'Your company has a virtual network named VNet1 with a subnet named Subnet1. You need to ensure that VMs in Subnet1 access a storage account over the Microsoft backbone and that the storage account refuses all other traffic. The solution must minimize cost. What should you do?',
      ['Create a private endpoint and a private DNS zone', 'Enable a service endpoint for Microsoft.Storage on Subnet1 and add Subnet1 to the storage account firewall', 'Deploy Azure Firewall with an application rule', 'Deploy a VPN Gateway'], 1,
      'Le service endpoint est gratuit et couvre le besoin. A est valide techniquement mais payant. C et D sont inutiles et coûteux.'),
    S('vn-06-q2', 'You enabled a service endpoint on Subnet1 for Microsoft.Storage. Users in the on-premises network connected by site-to-site VPN still cannot reach the storage account that only allows Subnet1. You need on-premises access over a private IP. What should you do?',
      ['Add the on-prem prefix to the subnet', 'Create a private endpoint for the storage account', 'Enable a second service endpoint', 'Create a user-defined route to Internet'], 1,
      'Les service endpoints ne fonctionnent pas depuis on-prem. Seul un private endpoint donne une IP privée atteignable par VPN/ExpressRoute.'),
    S('vn-06-q3', 'You created a private endpoint for a storage account blob service and disabled public network access. A VM in the VNet still resolves the account name to a public IP and fails. What is missing?',
      ['An NSG rule allowing port 443', 'A private DNS zone privatelink.blob.core.windows.net linked to the VNet', 'A service endpoint on the subnet', 'A route table'], 1,
      'La résolution doit retourner l’IP privée : zone DNS privée liée au VNet. NSG et route ne changent pas la résolution ; le service endpoint n’est pas nécessaire.'),
    S('vn-06-q4', 'What does a private endpoint create in your subnet?',
      ['A public IP address', 'A network interface with a private IP address', 'A VPN connection', 'A route with next hop Internet'], 1,
      'Le private endpoint est une NIC avec IP privée ; pas d’IP publique, ni de VPN, ni de route Internet.'),
    S('vn-06-q5', 'You must prevent VMs in a subnet from copying data to storage accounts outside your company, while still using a service endpoint. Which feature should you use?',
      ['Network security group', 'Service endpoint policy', 'Azure Policy deny effect on VMs', 'Application security group'], 1,
      'La service endpoint policy autorise seulement des comptes de stockage précis. Un NSG filtre par IP/tag, pas par compte ; ASG regroupe des NIC.'),
    M('vn-06-q6', 'Which TWO statements about service endpoints are true? (Choisis 2 réponses)',
      ['They are enabled per subnet', 'They give the service a private IP in your subnet', 'Traffic stays on the Microsoft backbone', 'They work from on-premises networks', 'They require a private DNS zone'], [0, 2],
      'Activation par subnet et trafic backbone. Pas d’IP privée (B), pas depuis on-prem (D), pas de DNS privé (E).'),
    M('vn-06-q7', 'Which TWO benefits does a private endpoint provide? (Choisis 2 réponses)',
      ['Access from on-premises through VPN or ExpressRoute', 'No cost', 'Ability to disable public access to the resource', 'Automatic scope to all storage accounts', 'No DNS configuration needed'], [0, 2],
      'Accès on-prem et coupure de l’accès public. Il est payant (B), ciblé sur une ressource (D) et nécessite le DNS (E).'),
    Y('vn-06-q8', 'Your company has a storage account named st1 and a subnet Subnet1 in VNet1. Statements about the design:',
      ['A service endpoint to Microsoft.Storage on Subnet1 makes the VMs reach st1 via its public IP address over the backbone.', 'A private endpoint for st1 requires the subnet to have a service endpoint enabled.', 'A private endpoint of the blob sub-resource also allows access to the file service of st1.'],
      [true, false, false],
      'Le service endpoint garde l’IP publique. Le private endpoint est indépendant des service endpoints. Chaque sous-ressource (blob, file) a son propre private endpoint.'),
    O('vn-06-q9', 'Dans quel ordre configures-tu l’accès privé d’un compte de stockage par private endpoint ?',
      ['Créer le private endpoint (sous-ressource blob) dans un subnet', 'Créer la zone DNS privée privatelink.blob.core.windows.net', 'Lier la zone au VNet et créer l’enregistrement A', 'Désactiver l’accès au réseau public'],
      'D’abord l’endpoint, puis la zone DNS, la liaison au VNet (le portail fait les étapes 2-3 ensemble) et enfin on coupe l’accès public une fois que la résolution privée fonctionne.')
  ]
};

// ---------- vn-07 ----------
const vn07svg1 = svg(700, 340, 'Connectivité hybride entre le réseau on-premises et Azure',
  R(15, 40, 190, 270, 'box') + T(110, 62, 'Réseau on-premises', 't tb tc') +
  B(35, 80, 150, 50, ['Serveurs', '192.168.0.0/16'], 'box2') +
  B(35, 150, 150, 50, ['Routeur / pare-feu', 'VPN device'], 'box2') +
  B(35, 230, 150, 50, ['Routeur partenaire', 'ExpressRoute'], 'box2') +
  R(495, 40, 190, 270, 'net') + T(590, 62, 'VNet Azure 10.0.0.0/16', 't tb tc') +
  B(515, 80, 150, 50, ['Subnet app', 'VMs 10.0.1.0/24'], 'box2') +
  B(515, 150, 150, 50, ['GatewaySubnet', 'VPN Gateway'], 'warn') +
  B(515, 230, 150, 50, ['GatewaySubnet', 'ExpressRoute GW'], 'warn') +
  A(185, 175, 515, 175) + A(515, 185, 185, 185) +
  T(350, 168, 'Site-à-site IPsec/IKE sur Internet', 'ts tc') +
  B(260, 215, 180, 36, ['Fournisseur de connectivité'], 'box2') +
  A(185, 255, 260, 233) + A(440, 233, 515, 255) +
  T(350, 275, 'Privé : pas Internet', 'ts tc') +
  T(350, 32, 'Local network gateway = représentation d’on-prem côté Azure', 'ts tc'));

const vn07svg2 = svg(680, 280, 'Azure Bastion : accès RDP SSH sans IP publique sur la VM',
  B(15, 100, 120, 70, ['Toi', 'navigateur', 'portail Azure'], 'box2') +
  R(190, 20, 470, 240, 'net') + T(425, 42, 'VNet', 't tb tc') +
  B(215, 90, 150, 90, ['AzureBastionSubnet', '/26 minimum', 'Bastion + IP publique'], 'warn') +
  B(480, 90, 150, 90, ['Subnet app', 'VM sans IP publique', '10.0.1.4'], 'box2') +
  A(135, 135, 215, 135) + T(175, 125, 'TLS 443', 'ts tc') +
  A(365, 135, 480, 135) + T(422, 125, 'RDP 3389 / SSH 22', 'ts tc') +
  T(425, 215, 'NSG de la VM : autoriser depuis AzureBastionSubnet seulement', 'ts tc') +
  T(425, 240, 'Aucun port RDP/SSH exposé sur Internet', 'ts tc'));

const vn07 = {
  id: 'vn-07', title: 'Accès sécurisé et connectivité hybride', minutes: 35, domain: 'network',
  hook: 'Ta VM est un coffre. Laisser son RDP ouvert sur Internet, c’est mettre la clé sous le paillasson. Azure Bastion, c’est un sas gardé : tu entres par la porte principale (le navigateur, en HTTPS) et c’est le sas qui t’ouvre le coffre de l’intérieur. Pour relier ton bureau à Azure, tu as le tunnel chiffré creusé sous la voie publique (VPN) ou ta propre route privée dédiée (ExpressRoute).',
  objectives: [
    'Déployer Azure Bastion : subnet AzureBastionSubnet, SKU, absence d’IP publique sur la VM',
    'Décrire VPN Gateway : GatewaySubnet, SKU, policy-based vs route-based',
    'Distinguer site-à-site, point-à-site et VNet-to-VNet, et les objets associés (local network gateway, connection)',
    'Situer ExpressRoute et Virtual WAN',
    'Choisir la bonne solution de connectivité selon le scénario'
  ],
  sections: [
    sec('Azure Bastion : RDP/SSH sans IP publique',
      '<p><strong>Azure Bastion</strong> est un service PaaS déployé <strong>dans ton VNet</strong>. Tu te connectes depuis le portail Azure (navigateur, TLS sur 443) et Bastion ouvre RDP ou SSH vers la VM via son IP <strong>privée</strong>. La VM n’a <strong>pas besoin d’IP publique</strong> et n’a aucun port exposé à Internet.</p><ul><li>Il exige un subnet nommé exactement <code>AzureBastionSubnet</code>, de taille <strong>/26 minimum</strong>.</li><li>Il a sa propre IP publique (Standard, statique) et reste hors de la VM.</li><li>Règles NSG : sur la VM, autoriser RDP/SSH depuis le subnet Bastion.</li></ul><table><thead><tr><th>SKU</th><th>À retenir</th></tr></thead><tbody><tr><td>Developer</td><td>Gratuit, test/dev (pas pour la production), infrastructure partagée, une seule VM à la fois, pas de subnet AzureBastionSubnet ni d’IP publique à fournir, <strong>pas de peering</strong> (VMs du même VNet seulement), régions limitées</td></tr><tr><td>Basic</td><td>Déploiement dédié, 2 instances, RDP/SSH via portail</td></tr><tr><td>Standard</td><td>Instances configurables (scale), client natif, connexion par IP, partage de lien, téléversement de fichiers</td></tr><tr><td>Premium</td><td>Tout Standard + enregistrement de session + option de déploiement <em>private-only</em> (sans IP publique)</td></tr></tbody></table><p>Un seul Bastion dans un VNet (ou hub) peut atteindre aussi les VNets <strong>peerés</strong> (SKU Basic et supérieur).</p>'),
    fig('Schéma : Bastion', vn07svg2, 'Le navigateur parle TLS à Bastion, qui ouvre RDP/SSH vers l’IP privée de la VM.'),
    co('trap', 'Piège d’examen : le subnet doit s’appeler <code>AzureBastionSubnet</code> (et <code>GatewaySubnet</code> pour les passerelles), avec /26 minimum pour Bastion. « Se connecter sans IP publique sur la VM, sans client VPN » → Azure Bastion. Le plus économique pour un test ponctuel : SKU Developer.'),
    sec('VPN Gateway : le tunnel chiffré',
      '<p>La <strong>VPN Gateway</strong> est une passerelle virtuelle qui chiffre le trafic (IPsec/IKE) entre Azure et un autre réseau, <strong>sur Internet</strong>. Elle vit dans un subnet nommé <code>GatewaySubnet</code> (recommandé /27 ou plus grand). Un VNet n’a qu’<strong>une</strong> VPN gateway. Le déploiement prend <strong>45 minutes ou plus</strong> selon le SKU.</p><h4>SKU et type</h4><ul><li>SKU : Basic (legacy, fonctions limitées), puis la gamme <strong>VpnGw1 à VpnGw5</strong> (débit et nombre de tunnels croissants) ; les variantes <strong>AZ</strong> (<strong>VpnGw1AZ à VpnGw5AZ</strong>, redondantes entre zones) remplacent progressivement les SKU non-AZ (vérifie la page « About gateway SKUs »).</li><li><strong>Route-based</strong> (le choix normal) : routes dynamiques, IKEv2, plusieurs tunnels, nécessaire pour point-à-site, VNet-to-VNet, BGP.</li><li><strong>Policy-based</strong> : sélecteurs de trafic statiques, IKEv1, un seul tunnel S2S, ancien équipement.</li></ul>'),
    sec('Site-à-site, point-à-site, VNet-to-VNet',
      '<table><thead><tr><th>Mode</th><th>Pour qui</th><th>Objets Azure</th></tr></thead><tbody><tr><td><strong>Site-à-site (S2S)</strong></td><td>Un bureau ou datacenter entier</td><td>VPN gateway + <strong>local network gateway</strong> (IP publique + préfixes on-prem) + <strong>connection</strong> (clé partagée)</td></tr><tr><td><strong>Point-à-site (P2S)</strong></td><td>Un poste individuel, télétravail</td><td>VPN gateway route-based + pool d’adresses client ; authentification par certificat, Microsoft Entra ID ou RADIUS ; protocoles OpenVPN, IKEv2, SSTP</td></tr><tr><td><strong>VNet-to-VNet</strong></td><td>Relier deux VNets via passerelles</td><td>Deux gateways + connexions de type VNet2VNet</td></tr></tbody></table><p>Pour relier deux VNets Azure, le <strong>peering</strong> est en général plus simple, moins cher et plus rapide ; VNet-to-VNet par gateway ajoute le chiffrement IPsec.</p>'),
    fig('Schéma : on-prem ↔ Azure', vn07svg1, 'VPN site-à-site sur Internet, ou ExpressRoute privé via un fournisseur ; les deux se terminent dans le GatewaySubnet.'),
    co('trap', 'Piège d’examen : le <strong>local network gateway</strong> représente le site on-prem (pas un objet Azure à déployer côté on-prem). Si on change l’adresse IP publique du routeur ou ajoute un réseau on-prem, il faut <strong>modifier le local network gateway</strong>. Une connexion S2S nécessite : gateway + local network gateway + connection avec la même clé partagée des deux côtés.'),
    sec('ExpressRoute et Virtual WAN (aperçu)',
      '<ul><li><strong>ExpressRoute</strong> : liaison <strong>privée</strong> via un fournisseur de connectivité, qui <strong>ne passe pas par Internet</strong>. Latence plus stable, débit plus élevé. Le <strong>circuit</strong> expose le <strong>peering privé</strong> (accès aux VNets, IP privées) et le <strong>peering Microsoft</strong> (Microsoft 365 et services publics Azure). Il faut une <strong>ExpressRoute gateway</strong> dans le GatewaySubnet. Pas de chiffrement par défaut (on peut ajouter MACsec ou un VPN par-dessus).</li><li><strong>Virtual WAN</strong> : service managé de hub-and-spoke à grande échelle ; des <strong>virtual hubs</strong> Microsoft regroupent VPN S2S, P2S, ExpressRoute et routage transitif entre branches et VNets.</li></ul>'),
    co('tip', 'Décision rapide : poste isolé → P2S ; site entier, budget serré → S2S ; contrat avec exigence de bande passante/latence stable ou conformité « pas d’Internet » → ExpressRoute ; plusieurs dizaines de sites/VNets → Virtual WAN ; accès admin aux VMs → Bastion.'),
    co('aws', 'Côté AWS : Bastion ≈ <strong>SSM Session Manager / EC2 Instance Connect Endpoint</strong> ; VPN Gateway ≈ <strong>Site-to-Site VPN + Virtual Private Gateway</strong> ; local network gateway ≈ <strong>Customer Gateway</strong> ; P2S ≈ <strong>Client VPN</strong> ; ExpressRoute ≈ <strong>Direct Connect</strong> ; Virtual WAN ≈ <strong>Transit Gateway / Cloud WAN</strong>.')
  ],
  awsBridge: 'Azure Bastion ≈ SSM Session Manager ou EC2 Instance Connect Endpoint (pas d’IP publique, pas de bastion à gérer). VPN Gateway ≈ Virtual Private Gateway + Site-to-Site VPN ; Customer Gateway ≈ local network gateway ; Client VPN ≈ point-à-site ; Direct Connect ≈ ExpressRoute (peering privé ≈ private VIF) ; Transit Gateway / Cloud WAN ≈ Virtual WAN. Différence : sur Azure, la passerelle vit dans un subnet dédié (GatewaySubnet) de ton VNet et l’on facture à l’heure tant qu’elle existe.',
  keyPoints: [
    'Bastion : subnet AzureBastionSubnet /26 minimum, SKU Developer/Basic/Standard/Premium, aucune IP publique requise sur la VM.',
    'VPN Gateway : subnet GatewaySubnet, une seule par VNet, SKU VpnGw1-5 (et AZ), 30-45 min à déployer.',
    'Route-based = choix par défaut (IKEv2, plusieurs tunnels, P2S, VNet-to-VNet) ; policy-based = ancien, un seul tunnel.',
    'S2S = VPN gateway + local network gateway + connection (clé partagée) ; P2S = poste individuel (cert, Entra ID, RADIUS).',
    'VNet-to-VNet par gateway est possible, mais le peering est plus simple et moins cher.',
    'ExpressRoute = liaison privée via un fournisseur, pas Internet, peering privé (VNets) et Microsoft ; Virtual WAN = hubs managés.'
  ],
  glossary: [
    { term: 'Azure Bastion', def: 'Service PaaS qui offre RDP/SSH via le portail en TLS, sans IP publique sur la VM.' },
    { term: 'GatewaySubnet', def: 'Subnet au nom imposé qui héberge les passerelles VPN et ExpressRoute.' },
    { term: 'Local network gateway', def: 'Objet Azure décrivant le site on-prem : IP publique du routeur et préfixes d’adresses.' },
    { term: 'Route-based VPN', def: 'VPN utilisant des routes dynamiques et IKEv2 ; requis pour P2S, VNet-to-VNet, multi-tunnels.' },
    { term: 'ExpressRoute', def: 'Connexion privée dédiée entre on-prem et Microsoft via un fournisseur, sans passer par Internet.' },
    { term: 'Virtual WAN', def: 'Service de réseau managé avec virtual hubs reliant branches, VPN, ExpressRoute et VNets.' }
  ],
  lab: {
    title: 'Relier deux VNets et accéder à une VM par Bastion',
    goal: 'Pratiquer Bastion et l’interconnexion de VNets (inspiré de LAB_05 Implement Intersite Connectivity) ; la passerelle VPN est lente et coûteuse, on la décrit seulement.',
    cost: '~0,50 à 1 € si Bastion supprimé dans l’heure (Bastion Standard facturé à l’heure)',
    steps: [
      'Portail : créer vnet-a (10.0.0.0/16, subnet app 10.0.1.0/24) et une VM Windows ou Linux sans IP publique.',
      'Ajouter le subnet AzureBastionSubnet 10.0.2.0/26 puis déployer Bastion (SKU Developer ou Basic).',
      'Se connecter à la VM via Connect > Bastion, vérifier qu’aucune IP publique n’est attachée à la VM.',
      'Créer vnet-b (10.1.0.0/16) avec une seconde VM, puis un peering bidirectionnel vnet-a ↔ vnet-b (comme dans LAB_05).',
      'Tester un ping ou un SSH depuis la VM A vers la VM B.',
      'Lecture seule : parcourir l’assistant de création d’une VPN Gateway (GatewaySubnet, SKU, route-based) sans la déployer.'
    ],
    cli: 'az group create -n rg-vnb07 -l westeurope\naz network vnet create -g rg-vnb07 -n vnet-a --address-prefix 10.0.0.0/16 --subnet-name app --subnet-prefix 10.0.1.0/24\naz network vnet subnet create -g rg-vnb07 --vnet-name vnet-a -n AzureBastionSubnet --address-prefixes 10.0.2.0/26\naz network public-ip create -g rg-vnb07 -n pip-bastion --sku Standard --allocation-method Static\naz network bastion create -g rg-vnb07 -n bastion-a --vnet-name vnet-a --public-ip-address pip-bastion --sku Basic\naz network vnet create -g rg-vnb07 -n vnet-b --address-prefix 10.1.0.0/16 --subnet-name app --subnet-prefix 10.1.1.0/24\naz network vnet peering create -g rg-vnb07 -n a-to-b --vnet-name vnet-a --remote-vnet vnet-b --allow-vnet-access\naz network vnet peering create -g rg-vnb07 -n b-to-a --vnet-name vnet-b --remote-vnet vnet-a --allow-vnet-access',
    cleanup: 'az group delete -n rg-vnb07 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_05-Implement_Intersite_Connectivity.html'
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce qu’Azure Bastion ?', u: 'https://learn.microsoft.com/fr-fr/azure/bastion/bastion-overview' },
    { t: 'Microsoft Learn — À propos de VPN Gateway', u: 'https://learn.microsoft.com/fr-fr/azure/vpn-gateway/vpn-gateway-about-vpngateways' },
    { t: 'Microsoft Learn — Présentation d’ExpressRoute', u: 'https://learn.microsoft.com/fr-fr/azure/expressroute/expressroute-introduction' }
  ],
  flashcards: [
    fc('Nom exact du subnet pour Azure Bastion ?', 'AzureBastionSubnet, /26 minimum.'),
    fc('Une VM accédée via Bastion a-t-elle besoin d’une IP publique ?', 'Non, Bastion utilise son IP privée.'),
    fc('Quel port utilise ton navigateur pour parler à Bastion ?', 'TLS sur 443 (le portail Azure).'),
    fc('Les 4 SKU de Bastion ?', 'Developer, Basic, Standard, Premium.'),
    fc('Nom exact du subnet d’une VPN Gateway ?', 'GatewaySubnet.'),
    fc('Combien de VPN gateways par VNet ?', 'Une seule.'),
    fc('Policy-based vs route-based ?', 'Policy : sélecteurs statiques, IKEv1, un tunnel. Route-based : IKEv2, dynamique, plusieurs tunnels, P2S.'),
    fc('Objets pour un VPN site-à-site ?', 'VPN gateway + local network gateway + connection (clé partagée).'),
    fc('Que décrit le local network gateway ?', 'Le site on-prem : IP publique du routeur et préfixes.'),
    fc('Point-à-site : pour qui et authentification ?', 'Un poste individuel ; certificat, Microsoft Entra ID ou RADIUS.'),
    fc('ExpressRoute passe-t-il par Internet ?', 'Non, liaison privée via un fournisseur ; peering privé et Microsoft.'),
    fc('Rôle de Virtual WAN ?', 'Hubs managés qui interconnectent branches, VPN, ExpressRoute et VNets à grande échelle.')
  ],
  quiz: [
    S('vn-07-q1', 'Your company has VMs in a subnet and no public IP addresses. Administrators must use RDP and SSH from the Azure portal without installing a VPN client. What should you deploy?',
      ['VPN Gateway point-to-site', 'Azure Bastion', 'A jump box with a public IP', 'Azure Firewall DNAT rule'], 1,
      'Bastion offre RDP/SSH par le portail sans IP publique sur la VM. P2S demande un client VPN ; jump box = IP publique ; DNAT expose des ports.'),
    S('vn-07-q2', 'You plan to deploy Azure Bastion in VNet1. What must you do first?',
      ['Create a subnet named AzureBastionSubnet with at least /26', 'Create a subnet named GatewaySubnet with /24', 'Assign a public IP to each VM', 'Enable service endpoints'], 0,
      'AzureBastionSubnet /26 minimum. GatewaySubnet est pour les passerelles ; aucune IP publique sur la VM.'),
    S('vn-07-q3', 'You must connect an entire branch office to Azure with an encrypted tunnel over the Internet at the lowest cost. Which solution should you use?',
      ['ExpressRoute with private peering', 'Site-to-site VPN', 'Point-to-site VPN', 'Azure Virtual WAN with 50 hubs'], 1,
      'S2S relie un site entier sur Internet à faible coût. ExpressRoute est plus cher ; P2S est pour un poste ; Virtual WAN est surdimensionné.'),
    S('vn-07-q4', 'Which Azure resource stores the public IP address and address prefixes of your on-premises VPN device?',
      ['Virtual network gateway', 'Local network gateway', 'Route table', 'Application security group'], 1,
      'Le local network gateway décrit le site on-prem. Le virtual network gateway est la passerelle côté Azure.'),
    S('vn-07-q5', 'You need to support individual employees connecting from home with OpenVPN authenticated by Microsoft Entra ID. Which VPN gateway type is required?',
      ['Policy-based', 'Route-based', 'Basic with IKEv1', 'ExpressRoute gateway'], 1,
      'P2S exige une passerelle route-based. Policy-based ne supporte pas P2S ; ExpressRoute gateway est un autre type.'),
    S('vn-07-q6', 'Your company needs a dedicated private connection to Azure that does not traverse the Internet, with consistent latency. What should you use?',
      ['Site-to-site VPN', 'VNet peering', 'ExpressRoute', 'Azure Bastion'], 2,
      'ExpressRoute est privé via un fournisseur. Le peering relie des VNets Azure ; Bastion sert aux accès VM.'),
    M('vn-07-q7', 'Which TWO resources are required to create a site-to-site VPN connection to on-premises? (Choisis 2 réponses)',
      ['Local network gateway', 'Azure Bastion host', 'Connection resource', 'Application Gateway', 'Private endpoint'], [0, 2],
      'On a besoin d’un local network gateway et d’une connexion (avec la gateway). Bastion, Application Gateway et private endpoint ne sont pas concernés.'),
    Y('vn-07-q8', 'You plan to deploy a VPN gateway in VNet1. Statements:',
      ['The gateway must be deployed in a subnet named GatewaySubnet.', 'A VNet can have two VPN gateways.', 'A policy-based gateway supports point-to-site connections.'],
      [true, false, false],
      'GatewaySubnet est obligatoire. Une seule VPN gateway par VNet. P2S nécessite route-based.'),
    O('vn-07-q9', 'Dans quel ordre établis-tu un VPN site-à-site ?',
      ['Créer le GatewaySubnet et la virtual network gateway', 'Créer le local network gateway (IP publique et préfixes on-prem)', 'Créer la connection avec la clé partagée', 'Configurer le routeur on-prem avec la même clé'],
      'D’abord la passerelle Azure, puis la description du site, la connexion et enfin la configuration de l’équipement on-prem avec la même clé.')
  ]
};

module.exports = [vn06, vn07];

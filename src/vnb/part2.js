const { R, T, L, A, svg, B, S, M, Y, O, sec, fig, co, fc } = require('./lib');

// ---------- vn-08 ----------
const vn08svg1 = svg(700, 320, 'Azure Load Balancer : frontend, règle, backend pool et health probe',
  B(15, 120, 100, 60, ['Clients', 'Internet'], 'box2') +
  R(160, 40, 230, 240, 'net') + T(275, 62, 'Load Balancer Standard', 't tb tc') +
  B(180, 80, 190, 44, ['Frontend IP', 'IP publique 203.0.113.10'], 'box2') +
  B(180, 140, 190, 44, ['Règle : TCP 443 → 443', 'hash 5-tuple (défaut)'], 'warn') +
  B(180, 200, 190, 44, ['Health probe', 'HTTP /health toutes les 5 s'], 'mon') +
  R(450, 40, 235, 240, 'box') + T(567, 62, 'Backend pool', 't tb tc') +
  B(470, 80, 195, 40, ['VM1 10.0.1.4  sain'], 'ok') +
  B(470, 135, 195, 40, ['VM2 10.0.1.5  sain'], 'ok') +
  B(470, 190, 195, 40, ['VM3 10.0.1.6  KO : retirée'], 'ko') +
  A(115, 150, 180, 150) + A(370, 150, 470, 100) + A(370, 150, 470, 155) +
  L(370, 222, 470, 210, 'dash') +
  T(567, 262, 'NSG : autoriser AzureLoadBalancer (sonde)', 'ts tc'));

const vn08svg2 = svg(700, 310, 'Application Gateway : listener, routage par chemin et pools',
  B(15, 115, 100, 60, ['Clients', 'HTTPS'], 'box2') +
  R(160, 20, 260, 270, 'net') + T(290, 42, 'Application Gateway v2', 't tb tc') +
  B(180, 58, 220, 40, ['Listener : site.contoso.com :443', 'certificat TLS'], 'box2') +
  B(180, 112, 220, 40, ['WAF : OWASP (Prévention)'], 'ko') +
  B(180, 166, 220, 58, ['Règle par chemin', '/images/* → pool 1', '/api/*    → pool 2'], 'warn') +
  T(290, 252, 'Sous-réseau dédié (/24 conseillé)', 'ts tc') +
  B(500, 40, 185, 60, ['Pool 1 : images', 'VM / App Service'], 'cp') +
  B(500, 130, 185, 60, ['Pool 2 : API', 'VMSS'], 'cp') +
  B(500, 220, 185, 52, ['Pool par défaut', 'autres chemins'], 'cp') +
  A(115, 145, 180, 80) + A(400, 190, 500, 70) + A(400, 195, 500, 160) + A(400, 200, 500, 245));

const vn08svg3 = svg(680, 320, 'Arbre de décision : quel service d’équilibrage choisir',
  B(220, 10, 240, 40, ['Équilibrer du trafic'], 'box2') +
  A(340, 50, 340, 75) +
  B(220, 75, 240, 44, ['Global (plusieurs régions) ?'], 'warn') +
  A(220, 97, 150, 97) + T(185, 88, 'Oui', 'ts tc') +
  A(460, 97, 530, 97) + T(495, 88, 'Non', 'ts tc') +
  B(20, 70, 130, 56, ['HTTP(S) ?'], 'warn') +
  A(85, 126, 40, 165) + T(45, 150, 'Oui', 'ts') + A(85, 126, 130, 165) + T(125, 150, 'Non', 'ts') +
  B(10, 165, 100, 46, ['Front Door', '(L7 global)'], 'ok') +
  B(120, 165, 110, 46, ['Traffic Manager', '(DNS global)'], 'ok') +
  B(530, 75, 140, 44, ['HTTP(S) / L7 ?'], 'warn') +
  A(570, 119, 545, 165) + T(545, 148, 'Oui', 'ts') + A(630, 119, 635, 165) + T(650, 148, 'Non', 'ts') +
  B(470, 165, 150, 46, ['Application Gateway', '(L7 régional)'], 'ok') +
  B(625, 165, 50, 46, ['LB', 'L4'], 'ok') +
  T(340, 250, 'L7 : chemin, hôte, TLS, WAF   |   L4 : TCP/UDP, IP et port', 'ts tc') +
  T(340, 275, 'Régional : Application Gateway, Load Balancer   |   Global : Front Door, Traffic Manager', 'ts tc'));

const vn08 = {
  id: 'vn-08', title: 'Azure Load Balancer et Application Gateway', minutes: 35, domain: 'network',
  hook: 'Un restaurant avec plusieurs serveurs. L’hôtesse à l’entrée (Load Balancer) répartit les clients entre les serveurs libres sans regarder ce qu’ils commandent : elle voit seulement « table de 4, porte 443 ». Le maître d’hôtel (Application Gateway) lit la réservation : « Dessert ? Table de gauche. Plat ? Table de droite. » et refuse les clients louches (WAF).',
  objectives: [
    'Configurer un Azure Load Balancer Standard : frontend IP, backend pool, health probe, règles',
    'Distinguer public et interne, expliquer la distribution par hash et la persistance de session',
    'Utiliser règles de NAT entrante et règles sortantes',
    'Décrire Application Gateway : listeners, règles par chemin, WAF, subnet dédié',
    'Choisir entre Load Balancer, Application Gateway, Front Door et Traffic Manager'
  ],
  sections: [
    sec('Azure Load Balancer : couche 4',
      '<p>Le <strong>Load Balancer</strong> travaille en <strong>couche 4</strong> (TCP/UDP) : il décide selon IP et port, sans lire le contenu HTTP. Il est <strong>régional</strong>. Le SKU <strong>Standard</strong> est le seul disponible pour les nouveaux déploiements (le SKU Basic a été retiré le 30/09/2025). Standard est « sécurisé par défaut » : fermé jusqu’à ce qu’un NSG autorise le trafic.</p><ul><li><strong>Public</strong> : frontend avec IP publique, répartit le trafic Internet vers les VMs.</li><li><strong>Interne (privé)</strong> : frontend avec IP privée du VNet, pour répartir entre tiers (web → app → base).</li></ul><h4>Composants</h4><ul><li><strong>Frontend IP configuration</strong> : l’adresse que les clients visent.</li><li><strong>Backend pool</strong> : les NIC / VMs / VMSS qui reçoivent le trafic.</li><li><strong>Health probe</strong> (TCP, HTTP ou HTTPS) : une instance qui échoue est retirée du pool. La sonde vient de <code>168.63.129.16</code> : le NSG doit autoriser le service tag <code>AzureLoadBalancer</code>.</li><li><strong>Load-balancing rule</strong> : frontend:port → backend:port, avec la sonde associée.</li></ul>'),
    fig('Schéma : Load Balancer', vn08svg1, 'La règle envoie le trafic vers les instances saines ; la sonde retire celles qui échouent.'),
    sec('Distribution, persistance, NAT, sortie',
      '<ul><li><strong>Distribution par défaut</strong> : hash à 5 éléments (IP source, port source, IP destination, port destination, protocole). Chaque nouvelle connexion peut aller vers une VM différente.</li><li><strong>Persistance de session</strong> (session persistence / source IP affinity) : <em>Source IP</em> (2-tuple) ou <em>Source IP and protocol</em> (3-tuple) : un même client revient toujours sur la même VM. À utiliser pour les applications qui gardent un état en mémoire.</li><li><strong>Inbound NAT rule</strong> : redirige un port du frontend vers <em>une seule</em> VM (ex. 50001 → RDP de VM1). Ne répartit pas la charge.</li><li><strong>Outbound rules</strong> : contrôlent la sortie Internet (SNAT) des VMs du pool et le nombre de ports. Important car l’accès sortant par défaut a été retiré pour les nouveaux VNets.</li></ul>'),
    co('trap', 'Piège d’examen : « la VM reste en échec de sonde » → vérifier que le NSG autorise <code>AzureLoadBalancer</code> et que l’application écoute sur le port de la sonde. « Un client doit toujours atteindre la même VM » → persistance de session (Source IP). Inbound NAT rule ≠ équilibrage.'),
    co('tip', 'Un Load Balancer interne avec <strong>HA ports</strong> (règle sur tous les ports) est le motif classique devant des appliances réseau (NVA).'),
    sec('Application Gateway : couche 7',
      '<p>L’<strong>Application Gateway</strong> est un équilibreur <strong>HTTP/HTTPS (couche 7)</strong> régional qui comprend l’URL, l’hôte et les cookies. Le SKU actuel est <strong>v2</strong> (Standard_v2 ou WAF_v2, mise à l’échelle automatique, redondance de zones). Elle exige un <strong>subnet dédié</strong> (un /24 est recommandé).</p><ul><li><strong>Frontend IP</strong> : publique, privée ou les deux.</li><li><strong>Listener</strong> : écoute un protocole, port et éventuellement un nom d’hôte (<em>multi-site</em> : plusieurs sites derrière une IP) ; porte le certificat pour la <strong>terminaison TLS</strong>.</li><li><strong>Routing rule</strong> : <em>basic</em> (tout vers un pool) ou <strong>path-based</strong> (<code>/images/*</code> → pool 1, <code>/api/*</code> → pool 2).</li><li><strong>Backend pool</strong> + <strong>backend settings</strong> (HTTP/HTTPS, affinité par cookie) + <strong>health probe</strong> HTTP(S).</li><li><strong>WAF</strong> (Web Application Firewall) : règles OWASP contre injections SQL, XSS ; modes <em>Detection</em> et <em>Prevention</em>.</li></ul>'),
    fig('Schéma : Application Gateway', vn08svg2, 'Listener TLS, WAF puis règle par chemin vers le bon pool.'),
    co('trap', 'Piège d’examen : si l’énoncé parle d’URL, de chemin, de plusieurs sites sur le même IP, de terminaison TLS ou de WAF, la réponse est Application Gateway ; pour du trafic TCP non HTTP ou UDP, la réponse est Load Balancer. L’Application Gateway demande son propre subnet, sans autres ressources conseillées.'),
    sec('Front Door et Traffic Manager en 3 lignes',
      '<ul><li><strong>Azure Front Door</strong> : L7 <strong>global</strong> (point d’entrée anycast, accélération, CDN, WAF) pour des applications web multi-régions.</li><li><strong>Traffic Manager</strong> : équilibrage <strong>global par DNS</strong> (priorité, pondéré, performance, géographique…), ne voit pas le trafic, n’en fait pas de proxy.</li><li>Ni l’un ni l’autre ne remplace un LB régional : on les combine (global devant, régional derrière).</li></ul>'),
    fig('Schéma : arbre de décision', vn08svg3, 'Global ou régional, puis HTTP ou non.'),
    co('aws', 'Côté AWS : Load Balancer Standard ≈ <strong>NLB</strong> ; Application Gateway ≈ <strong>ALB + AWS WAF</strong> ; Front Door ≈ <strong>CloudFront + Global Accelerator</strong> ; Traffic Manager ≈ <strong>Route 53 (routing policies)</strong>.')
  ],
  awsBridge: 'Azure Load Balancer (L4) ≈ Network Load Balancer ; Application Gateway (L7, WAF) ≈ Application Load Balancer + AWS WAF ; Traffic Manager ≈ Route 53 avec politiques de routage ; Front Door ≈ CloudFront / Global Accelerator. Différence : un ALB est un service sans subnet « à lui » côté utilisateur et accepte plusieurs listeners/règles ; l’Application Gateway occupe un subnet dédié de ton VNet. Le health probe Azure vient de 168.63.129.16 (service tag AzureLoadBalancer), à autoriser dans le NSG, là où AWS demande d’autoriser le Security Group de l’ELB.',
  keyPoints: [
    'Load Balancer = couche 4, régional ; seul le SKU Standard existe pour les nouveaux déploiements (Basic retiré le 30/09/2025).',
    'Composants : frontend IP, backend pool, health probe, règles de répartition, inbound NAT, règles sortantes.',
    'Distribution par défaut : hash 5-tuple ; persistance de session = Source IP (2-tuple) ou Source IP et protocole (3-tuple).',
    'Probe depuis 168.63.129.16 : autoriser le service tag AzureLoadBalancer dans le NSG.',
    'Application Gateway = couche 7 : listener, règle basic ou path-based, WAF, terminaison TLS, subnet dédié, SKU v2.',
    'Global : Front Door (L7) et Traffic Manager (DNS) ; régional : Application Gateway (L7) et Load Balancer (L4).'
  ],
  glossary: [
    { term: 'Frontend IP configuration', def: 'Adresse IP (publique ou privée) que les clients visent sur le Load Balancer.' },
    { term: 'Backend pool', def: 'Ensemble d’instances (NIC, VM, VMSS) qui reçoivent le trafic équilibré.' },
    { term: 'Health probe', def: 'Test périodique (TCP/HTTP/HTTPS) qui retire du pool les instances défaillantes.' },
    { term: 'Session persistence', def: 'Affinité qui renvoie un même client vers la même instance (Source IP).' },
    { term: 'Listener', def: 'Composant d’Application Gateway qui écoute un protocole/port/nom d’hôte.' },
    { term: 'WAF', def: 'Web Application Firewall : protège contre les attaques web courantes (OWASP).' }
  ],
  lab: {
    title: 'Load Balancer public et Application Gateway par chemin',
    goal: 'Répartir du trafic entre deux VMs web (inspiré de LAB_06 Implement Network Traffic Management).',
    cost: '~1 à 2 € si supprimé dans l’heure (Application Gateway est facturée à l’heure)',
    steps: [
      'Portail : créer un VNet avec deux subnets (web 10.0.1.0/24, appgw 10.0.2.0/24) et deux VMs Linux (vm1, vm2) avec nginx installé, SANS IP publique.',
      'Créer un Load Balancer Standard public : frontend IP, backend pool (vm1, vm2), probe HTTP:80 et règle TCP 80.',
      'NSG des VMs : autoriser TCP 80 et le tag AzureLoadBalancer. Tester l’IP publique du LB et arrêter nginx sur vm1 pour voir la sonde la retirer.',
      'Tester la persistance : modifier la règle en Source IP et observer.',
      'Créer une Application Gateway v2 dans le subnet appgw : listener HTTP 80, backend pool (vm1, vm2), règle basic.',
      'Ajouter une règle par chemin /images/* vers un 2e pool et observer le routage (étapes inspirées de LAB_06).'
    ],
    cli: 'az group create -n rg-vnb08 -l westeurope\naz network vnet create -g rg-vnb08 -n vnet-lb --address-prefix 10.0.0.0/16 --subnet-name web --subnet-prefix 10.0.1.0/24\naz network vnet subnet create -g rg-vnb08 --vnet-name vnet-lb -n appgw --address-prefixes 10.0.2.0/24\naz network public-ip create -g rg-vnb08 -n pip-lb --sku Standard --allocation-method Static\naz network lb create -g rg-vnb08 -n lb-web --sku Standard --public-ip-address pip-lb --frontend-ip-name fe --backend-pool-name be\naz network lb probe create -g rg-vnb08 --lb-name lb-web -n probe80 --protocol http --port 80 --path /\naz network lb rule create -g rg-vnb08 --lb-name lb-web -n rule80 --protocol Tcp --frontend-port 80 --backend-port 80 --frontend-ip-name fe --backend-pool-name be --probe-name probe80 --load-distribution SourceIP\n# Ajoute ensuite les NIC des VMs au pool be (une commande par VM) :\naz network nic ip-config address-pool add -g rg-vnb08 --nic-name <nic-vm> --ip-config-name ipconfig1 --lb-name lb-web --address-pool be\n# Puis Application Gateway :\naz network public-ip create -g rg-vnb08 -n pip-agw --sku Standard --allocation-method Static\naz network application-gateway create -g rg-vnb08 -n agw-web --sku Standard_v2 --capacity 1 --vnet-name vnet-lb --subnet appgw --public-ip-address pip-agw --http-settings-port 80 --http-settings-protocol Http --frontend-port 80',
    cleanup: 'az group delete -n rg-vnb08 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_06-Implement_Network_Traffic_Management.html'
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce qu’Azure Load Balancer ?', u: 'https://learn.microsoft.com/fr-fr/azure/load-balancer/load-balancer-overview' },
    { t: 'Microsoft Learn — Qu’est-ce qu’Azure Application Gateway ?', u: 'https://learn.microsoft.com/fr-fr/azure/application-gateway/overview' },
    { t: 'Microsoft Learn — Choisir un service d’équilibrage de charge', u: 'https://learn.microsoft.com/fr-fr/azure/architecture/guide/technology-choices/load-balancing-overview' }
  ],
  flashcards: [
    fc('Couche OSI du Load Balancer Azure ?', 'Couche 4 (TCP/UDP).'),
    fc('Couche OSI de l’Application Gateway ?', 'Couche 7 (HTTP/HTTPS).'),
    fc('SKU de Load Balancer pour de nouveaux déploiements ?', 'Standard uniquement (Basic retiré le 30/09/2025).'),
    fc('Distribution par défaut du Load Balancer ?', 'Hash 5-tuple : IP et port source/destination + protocole.'),
    fc('Comment fixer un client sur une VM ?', 'Persistance de session : Source IP (2-tuple) ou Source IP et protocole (3-tuple).'),
    fc('À quoi sert la health probe ?', 'Retirer du pool les instances qui ne répondent plus.'),
    fc('Quel tag NSG autoriser pour les sondes ?', 'AzureLoadBalancer (168.63.129.16).'),
    fc('Inbound NAT rule ?', 'Redirige un port du frontend vers UNE VM précise (ex. RDP) ; pas d’équilibrage.'),
    fc('Rôle des outbound rules ?', 'Contrôler le SNAT sortant vers Internet des VMs du pool.'),
    fc('Application Gateway : exigence de réseau ?', 'Un subnet dédié (/24 conseillé), SKU v2.'),
    fc('Routage /images/* vers un pool : quelle règle ?', 'Routing rule de type path-based sur Application Gateway.'),
    fc('Rôle du WAF ?', 'Bloquer les attaques web (injection SQL, XSS) selon OWASP ; modes Detection ou Prevention.')
  ],
  quiz: [
    S('vn-08-q1', 'Your company has two web servers in a subnet. You need to distribute inbound TCP 443 traffic from the Internet between them. TLS does not need to be inspected and no WAF is required. The solution must minimize cost and administrative effort. What should you deploy?',
      ['Application Gateway v2', 'Azure Load Balancer Standard (public)', 'Azure Front Door', 'Traffic Manager'], 1,
      'Un LB Standard public suffit pour du L4 simple. Application Gateway et Front Door sont plus complets et chers ; Traffic Manager est DNS et global.'),
    S('vn-08-q2', 'You need to route requests to /images/* to one backend pool and /api/* to another, and block SQL injection attempts. What should you deploy?',
      ['Load Balancer Standard with two rules', 'Application Gateway with WAF and a path-based routing rule', 'Traffic Manager with performance routing', 'Azure Bastion'], 1,
      'Le routage par chemin et le WAF sont des fonctions L7 de l’Application Gateway. Un LB ne lit pas l’URL ; Traffic Manager route par DNS.'),
    S('vn-08-q3', 'Backend VMs behind a Standard load balancer are all marked unhealthy, although the application runs. What is the most likely cause?',
      ['An NSG blocks the AzureLoadBalancer service tag', 'The load balancer is zone redundant', 'The frontend IP is private', 'A route table exists on the subnet'], 0,
      'Les sondes viennent de 168.63.129.16 ; si le NSG les bloque, les VMs sont vues comme non saines. Les autres options n’affectent pas la sonde.'),
    S('vn-08-q4', 'Users of a stateful web application must always return to the same backend VM through your Azure load balancer. What should you configure?',
      ['An inbound NAT rule', 'Session persistence (Source IP) on the load-balancing rule', 'An outbound rule', 'A second health probe'], 1,
      'La persistance Source IP lie un client à une VM. Une NAT entrante cible une VM mais ne répartit pas ; l’outbound rule gère la sortie.'),
    S('vn-08-q5', 'You must allow an administrator to RDP to VM1 only, through the public IP of the load balancer, using port 50001. What should you create?',
      ['A load-balancing rule', 'An inbound NAT rule', 'An outbound rule', 'A health probe'], 1,
      'La règle NAT entrante redirige un port vers une VM précise. La règle d’équilibrage répartirait entre toutes les VMs.'),
    S('vn-08-q6', 'You are designing a multi-region web application. You need a global entry point with HTTP acceleration and WAF. Which service should you use?',
      ['Azure Load Balancer', 'Application Gateway', 'Azure Front Door', 'Azure Bastion'], 2,
      'Front Door est le point d’entrée L7 global avec WAF. Load Balancer et Application Gateway sont régionaux.'),
    M('vn-08-q7', 'Which TWO services operate at Layer 7 (HTTP/HTTPS)? (Choisis 2 réponses)',
      ['Azure Load Balancer', 'Application Gateway', 'Azure Front Door', 'Traffic Manager', 'VPN Gateway'], [1, 2],
      'Application Gateway et Front Door sont L7. Load Balancer est L4 ; Traffic Manager répond au niveau DNS ; VPN Gateway n’est pas un équilibreur.'),
    M('vn-08-q8', 'You deploy an Application Gateway v2. Which TWO elements are required? (Choisis 2 réponses)',
      ['A dedicated subnet', 'At least one listener and routing rule', 'A public IP on every backend VM', 'An ExpressRoute circuit', 'A Basic SKU load balancer'], [0, 1],
      'Subnet dédié et au moins un listener avec une règle. Les VMs backend n’ont pas besoin d’IP publique.'),
    Y('vn-08-q9', 'Your company plans to use a Standard public load balancer. Statements:',
      ['It can balance UDP traffic.', 'It reads the URL path to choose the backend pool.', 'It can be used with the Basic SKU, which is still available for new deployments.'],
      [true, false, false],
      'Le LB est L4 : TCP/UDP. Il ne lit pas l’URL. Le SKU Basic est retiré (30/09/2025).')
  ]
};

// ---------- vn-09 ----------
const vn09svg1 = svg(700, 320, 'Les outils Network Watcher et la question qu’ils posent',
  B(15, 15, 670, 36, ['Network Watcher (créé automatiquement par région) : une boîte à outils de diagnostic'], 'box2') +
  B(15, 70, 215, 70, ['IP flow verify', 'Ce paquet est-il autorisé', 'ou refusé (quelle règle NSG) ?'], 'net') +
  B(243, 70, 215, 70, ['Next hop', 'Où part le paquet ?', '(route, UDR, passerelle)'], 'net') +
  B(471, 70, 215, 70, ['Effective rules', 'NSG et routes réellement', 'appliqués à la NIC'], 'net') +
  B(15, 155, 215, 70, ['Connection troubleshoot', 'Mon VM joint-elle cette', 'cible (port, FQDN) ?'], 'mon') +
  B(243, 155, 215, 70, ['Connection Monitor', 'Surveillance continue', 'latence, perte, alertes'], 'mon') +
  B(471, 155, 215, 70, ['Packet capture', 'Capture .cap des paquets', 'sur la VM'], 'mon') +
  B(15, 240, 215, 60, ['Topology', 'Vue graphique du VNet'], 'box2') +
  B(243, 240, 443, 60, ['VNet flow logs (remplacent NSG flow logs)', 'Journal des flux, vers Storage / Traffic Analytics'], 'box2'));

const vn09svg2 = svg(680, 330, 'Diagnostic pas à pas : la VM ne répond pas sur 443',
  B(210, 10, 260, 38, ['VM ne répond pas sur 443'], 'ko') +
  A(340, 48, 340, 66) +
  B(160, 66, 360, 38, ['1. Le service écoute-t-il ? (ss -lnt / netstat)'], 'box2') +
  A(340, 104, 340, 122) +
  B(160, 122, 360, 38, ['2. IP flow verify : NSG autorise-t-il 443 ?'], 'net') +
  A(340, 160, 340, 178) +
  B(160, 178, 360, 38, ['3. Effective security rules : règle prioritaire ?'], 'net') +
  A(340, 216, 340, 234) +
  B(160, 234, 360, 38, ['4. Next hop : la route mène-t-elle à la bonne cible ?'], 'net') +
  A(340, 272, 340, 290) +
  B(160, 290, 360, 34, ['5. Connection troubleshoot / packet capture'], 'mon') +
  T(130, 134, 'Deny ?', 'ts tc') + A(160, 141, 108, 141) + B(15, 121, 90, 40, ['Corrige la', 'règle NSG'], 'ok') +
  T(540, 246, 'Route KO ?', 'ts tc') + A(520, 253, 565, 253) + B(570, 233, 105, 40, ['Corrige l’UDR', 'ou le NVA'], 'ok'));

const vn09 = {
  id: 'vn-09', title: 'Dépanner le réseau avec Network Watcher', minutes: 28, domain: 'network',
  hook: 'Quand ton colis n’arrive pas, tu ne cries pas sur le facteur : tu suis le suivi. À quel dépôt est-il passé ? Le dépôt l’a-t-il accepté ? La route est-elle coupée ? Network Watcher est ce suivi de colis pour tes paquets : chaque outil répond à une question précise.',
  objectives: [
    'Associer chaque outil Network Watcher à la question qu’il résout',
    'Utiliser IP flow verify, next hop et effective security rules pour isoler une panne',
    'Utiliser connection troubleshoot, Connection Monitor et packet capture',
    'Expliquer les flow logs et le remplacement des NSG flow logs par les VNet flow logs',
    'Dérouler une méthode de diagnostic sur un scénario « la VM ne répond pas sur 443 »'
  ],
  sections: [
    sec('Network Watcher : boîte à outils par région',
      '<p><strong>Azure Network Watcher</strong> regroupe des outils de supervision et de diagnostic réseau pour les ressources IaaS (VMs, VNets, passerelles, Load Balancers). Il est <strong>activé automatiquement par région</strong> lors de la création d’un VNet (ressource <code>NetworkWatcher_&lt;région&gt;</code> dans le groupe <code>NetworkWatcherRG</code>). Les outils de diagnostic ponctuels sont gratuits ; certains consomment du stockage ou du Log Analytics.</p>'),
    fig('Schéma : la boîte à outils', vn09svg1, 'Chaque outil pose une question ; on choisit selon le symptôme.'),
    sec('Les outils de diagnostic',
      '<table><thead><tr><th>Outil</th><th>Question</th><th>Détail</th></tr></thead><tbody><tr><td><strong>IP flow verify</strong></td><td>Ce paquet (5-tuple) est-il autorisé ?</td><td>Tu donnes VM/NIC, direction, protocole, IP et ports locaux/distants ; résultat Allow/Deny + <strong>nom de la règle NSG</strong>.</td></tr><tr><td><strong>Next hop</strong></td><td>Où part le trafic de cette VM vers cette IP ?</td><td>Type de next hop (VirtualAppliance, VnetLocal, Internet, VirtualNetworkGateway, None) et la route (UDR ou système).</td></tr><tr><td><strong>Effective security rules</strong></td><td>Quelles règles NSG s’appliquent réellement ?</td><td>Fusion des NSG de la NIC et du subnet. Même idée avec <strong>Effective routes</strong> pour les routes.</td></tr><tr><td><strong>Connection troubleshoot</strong></td><td>La source peut-elle joindre cette destination (IP, FQDN, URI, port) ?</td><td>Teste une fois, affiche les sauts et le point de blocage ; nécessite l’extension Network Watcher sur la VM source.</td></tr><tr><td><strong>Connection Monitor</strong></td><td>La connexion est-elle stable dans le temps ?</td><td>Tests synthétiques continus (latence, pertes), alertes via Azure Monitor.</td></tr><tr><td><strong>Packet capture</strong></td><td>Que voit réellement la VM ?</td><td>Capture de paquets (fichier .cap) vers un Storage account ou un fichier local ; nécessite l’extension sur la VM.</td></tr><tr><td><strong>Topology</strong></td><td>Quelles ressources sont connectées ?</td><td>Vue graphique d’un VNet.</td></tr></tbody></table>'),
    co('trap', 'Piège d’examen : IP flow verify teste <strong>les règles NSG</strong> (autorisé/refusé), pas le routage. Next hop teste <strong>le routage</strong>, pas les NSG. « Quelle règle bloque le trafic ? » → IP flow verify ; « le trafic passe-t-il par le NVA ? » → Next hop.'),
    sec('Flow logs : tout ce qui a circulé',
      '<p>Les <strong>flow logs</strong> enregistrent les flux IP (source, destination, port, protocole, décision Allow/Deny) et se stockent dans un <strong>Storage account</strong>, avec option <strong>Traffic Analytics</strong> (Log Analytics) pour des tableaux de bord.</p><ul><li><strong>NSG flow logs</strong> : l’ancienne approche, par NSG. Microsoft les retire : création de nouveaux NSG flow logs impossible depuis le <strong>30/06/2025</strong> et retrait le <strong>30/09/2027</strong> (migration vers les VNet flow logs).</li><li><strong>VNet flow logs</strong> : la solution de remplacement, activée au niveau du VNet, d’un subnet ou d’une NIC, et couvrant tout le trafic du périmètre, même sans NSG.</li></ul>'),
    co('trap', 'Piège d’examen : l’énoncé « enregistrer les flux autorisés et refusés d’un VNet » demande aujourd’hui les <strong>VNet flow logs</strong> (activés au niveau du VNet) ; les NSG flow logs sont en voie de retrait.'),
    sec('Méthode : « la VM ne répond pas sur 443 »',
      '<ol><li><strong>Côté VM</strong> : le service écoute-t-il (netstat/ss), le pare-feu de l’OS laisse-t-il passer ?</li><li><strong>IP flow verify</strong> (entrant, TCP, port local 443, IP source du client) : Allow ou Deny, avec la règle fautive.</li><li><strong>Effective security rules</strong> : une règle de priorité inférieure (numéro plus petit) du NSG subnet masque-t-elle ton Allow ?</li><li><strong>Next hop</strong> depuis la VM vers l’IP du client (retour) : une UDR renvoie-t-elle vers un NVA ou None ?</li><li><strong>Connection troubleshoot</strong> depuis une autre source vers la VM:443 pour confirmer le point de rupture.</li><li><strong>Packet capture</strong> en dernier recours : voit-on le SYN arriver ? Une réponse part-elle ?</li><li><strong>Flow logs</strong> pour l’historique : le flux a-t-il été refusé hier ?</li></ol>'),
    fig('Schéma : méthode pas à pas', vn09svg2, 'On remonte du plus simple au plus fin, en isolant NSG, puis routage.'),
    co('tip', 'Retiens la boucle : <strong>NSG → route → service</strong>. Dans 80 % des pannes d’énoncé, c’est une règle NSG de priorité trop faible ou une UDR vers un appliance mal configuré.'),
    co('aws', 'Côté AWS : Reachability Analyzer et le Network Access Analyzer ≈ IP flow verify / connection troubleshoot ; VPC Flow Logs ≈ flow logs Azure ; Traffic Mirroring ≈ packet capture.')
  ],
  awsBridge: 'Reachability Analyzer (analyse statique d’un chemin) ≈ IP flow verify + next hop + connection troubleshoot. VPC Flow Logs ≈ VNet flow logs (sur AWS on active au niveau VPC, subnet ou ENI, comme les VNet flow logs Azure). Traffic Mirroring ≈ packet capture. CloudWatch Network Monitor ≈ Connection Monitor. Différence : Network Watcher est automatiquement activé par région dans l’abonnement ; on l’utilise depuis le portail sans écrire de requête.',
  keyPoints: [
    'Network Watcher est activé automatiquement par région à la création d’un VNet.',
    'IP flow verify : autorisé ou refusé ? (5-tuple, règle NSG fautive) ; Next hop : quelle route / prochain saut ?',
    'Effective security rules et effective routes : vue réelle fusionnée à l’échelle de la NIC.',
    'Connection troubleshoot : test ponctuel ; Connection Monitor : surveillance continue ; Packet capture : paquets bruts.',
    'Packet capture et connection troubleshoot exigent l’extension Network Watcher sur la VM.',
    'VNet flow logs remplacent les NSG flow logs ; Traffic Analytics pour l’analyse dans Log Analytics.',
    'Méthode : service → NSG (IP flow verify) → routes (next hop) → connexion (troubleshoot) → capture.'
  ],
  glossary: [
    { term: 'Network Watcher', def: 'Service Azure de diagnostic et de supervision du réseau IaaS, activé par région.' },
    { term: 'IP flow verify', def: 'Teste si un paquet est autorisé ou refusé par les NSG et indique la règle responsable.' },
    { term: 'Next hop', def: 'Indique le prochain saut et la route utilisée pour un trafic sortant d’une VM.' },
    { term: 'Connection Monitor', def: 'Surveille en continu la connectivité (latence, perte) entre sources et destinations.' },
    { term: 'VNet flow logs', def: 'Journaux de flux IP au niveau VNet/subnet/NIC ; remplacent les NSG flow logs.' },
    { term: 'Traffic Analytics', def: 'Analyse des flow logs dans Log Analytics avec tableaux de bord.' }
  ],
  lab: {
    title: 'Diagnostiquer un blocage 443 avec Network Watcher',
    goal: 'Créer volontairement un blocage NSG et le retrouver avec IP flow verify, effective rules et next hop (inspiré des labs réseau LAB_05/LAB_06).',
    cost: '~0,10 € si supprimé dans l’heure (une petite VM)',
    steps: [
      'Portail : créer une VM Linux (B1s) avec nginx, un NSG autorisant 443 puis ajouter une règle Deny 443 de priorité plus forte (100).',
      'Network Watcher > IP flow verify : VM, direction Inbound, TCP, local 443, remote = ton IP:50000 → Access denied, règle citée.',
      'Network Watcher > Next hop : source = VM, destination = 8.8.8.8 → Internet.',
      'VM > Networking > Effective security rules : lire les règles réelles.',
      'Supprimer la règle Deny, relancer IP flow verify : Access allowed.',
      'Optionnel : activer des VNet flow logs vers un Storage account.'
    ],
    cli: 'az group create -n rg-vnb09 -l westeurope\naz vm create -g rg-vnb09 -n vm-diag --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz network nsg rule create -g rg-vnb09 --nsg-name vm-diagNSG -n deny443 --priority 100 --access Deny --protocol Tcp --direction Inbound --destination-port-ranges 443\naz network watcher test-ip-flow -g rg-vnb09 --vm vm-diag --direction Inbound --protocol TCP --local 10.0.0.4:443 --remote 203.0.113.50:50000\naz network watcher show-next-hop -g rg-vnb09 --vm vm-diag --source-ip 10.0.0.4 --dest-ip 8.8.8.8\naz network nic list-effective-nsg -g rg-vnb09 -n vm-diagVMNic',
    cleanup: 'az group delete -n rg-vnb09 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_05-Implement_Intersite_Connectivity.html'
  },
  links: [
    { t: 'Microsoft Learn — Présentation d’Azure Network Watcher', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/network-watcher-overview' },
    { t: 'Microsoft Learn — Journaux de flux de réseau virtuel', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/vnet-flow-logs-overview' },
    { t: 'Microsoft Learn — Vérification de flux IP', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/ip-flow-verify-overview' }
  ],
  flashcards: [
    fc('Qu’est-ce que Network Watcher ?', 'Boîte à outils de diagnostic réseau IaaS, activée automatiquement par région.'),
    fc('IP flow verify répond à…', 'Un paquet (5-tuple) est-il autorisé ou refusé par un NSG, et par quelle règle ?'),
    fc('Next hop répond à…', 'Quel est le prochain saut (route système ou UDR) pour ce trafic ?'),
    fc('Effective security rules : où ?', 'Sur la NIC de la VM : règles NSG réellement appliquées (NIC + subnet).'),
    fc('Connection troubleshoot vs Connection Monitor ?', 'Troubleshoot : test ponctuel. Monitor : surveillance continue avec alertes.'),
    fc('Pré-requis de packet capture ?', 'L’extension Network Watcher sur la VM ; sortie vers Storage ou fichier local.'),
    fc('Que montre Topology ?', 'Une vue graphique des ressources d’un VNet et de leurs liens.'),
    fc('Flow logs : stockage de base ?', 'Un Storage account (plus Traffic Analytics dans Log Analytics en option).'),
    fc('Remplaçant des NSG flow logs ?', 'Les VNet flow logs (niveau VNet, subnet ou NIC).'),
    fc('IP flow verify teste le routage ?', 'Non, seulement les NSG ; le routage = Next hop.'),
    fc('Première étape pour « la VM ne répond pas sur 443 » ?', 'Vérifier que le service écoute, puis IP flow verify pour le NSG.'),
    fc('Équivalent AWS de VPC Flow Logs ?', 'Les flow logs Azure (VNet flow logs).')
  ],
  quiz: [
    S('vn-09-q1', 'Users cannot reach a web server on VM1 on TCP port 443. You must determine which NSG security rule blocks the traffic. Which Network Watcher feature should you use?',
      ['Next hop', 'IP flow verify', 'Topology', 'Packet capture'], 1,
      'IP flow verify indique Allow/Deny et le nom de la règle NSG. Next hop vérifie le routage ; Topology est un schéma ; Packet capture montre les paquets mais ne nomme pas la règle.'),
    S('vn-09-q2', 'VM1 must send traffic to a network virtual appliance, but packets seem to go to the Internet. You need to verify the route used. What should you use?',
      ['IP flow verify', 'Next hop', 'Effective security rules', 'Connection Monitor'], 1,
      'Next hop affiche le type de saut et la route. IP flow verify et les règles de sécurité testent les NSG.'),
    S('vn-09-q3', 'You need continuous monitoring of latency and packet loss between an Azure VM and an on-premises server, with alerts. What should you use?',
      ['Connection troubleshoot', 'Connection Monitor', 'Packet capture', 'Topology'], 1,
      'Connection Monitor est continu avec alertes. Connection troubleshoot est un test unique.'),
    S('vn-09-q4', 'You must capture network packets on VM1 to analyze a TCP handshake issue. What is required on VM1?',
      ['A public IP address', 'The Network Watcher extension', 'A second NIC', 'A service endpoint'], 1,
      'Packet capture et connection troubleshoot exigent l’extension Network Watcher sur la VM ; les autres éléments ne sont pas nécessaires.'),
    S('vn-09-q5', 'You must log all allowed and denied IP flows for a virtual network for several months for an audit, using a feature that is not being retired. What should you configure?',
      ['NSG flow logs on each NSG', 'VNet flow logs to a storage account', 'An activity log alert', 'Packet capture on each VM'], 1,
      'Les VNet flow logs remplacent les NSG flow logs en cours de retrait. L’activity log ne contient pas les flux ; la capture est ponctuelle.'),
    S('vn-09-q6', 'You want a view of the effective NSG rules, merged from the subnet NSG and the NIC NSG, for VM1. Where do you look?',
      ['VM1 > Networking > Effective security rules', 'Activity log', 'Azure Advisor', 'Service Health'], 0,
      'Les règles de sécurité effectives se lisent sur la NIC. Les autres blades ne montrent pas les NSG fusionnés.'),
    M('vn-09-q7', 'Which TWO tools help you determine why a VM cannot reach a destination? (Choisis 2 réponses)',
      ['Connection troubleshoot', 'Next hop', 'Azure Cost Management', 'Azure Policy', 'Microsoft Defender for Cloud secure score'], [0, 1],
      'Connection troubleshoot et Next hop sont des outils Network Watcher de diagnostic. Les autres ne diagnostiquent pas la connectivité.'),
    Y('vn-09-q8', 'Your company has VM1 in VNet1. Statements about Network Watcher:',
      ['IP flow verify identifies the NSG rule that denies a flow.', 'Next hop evaluates NSG rules.', 'Network Watcher is enabled automatically in a region when you create a virtual network there.'],
      [true, false, true],
      'IP flow verify cite la règle ; Next hop évalue le routage, pas les NSG ; l’activation est automatique par région.'),
    O('vn-09-q9', 'Dans quel ordre diagnostiquer « la VM ne répond pas sur 443 » ?',
      ['Vérifier que le service écoute sur la VM', 'IP flow verify pour le NSG', 'Next hop pour la route de retour', 'Packet capture en dernier recours'],
      'On commence par le plus simple (service), puis NSG, puis routage, et on capture les paquets en dernier car c’est le plus lourd.')
  ]
};

module.exports = [vn08, vn09];

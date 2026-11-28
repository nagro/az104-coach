const { svg, R, T, Ln, Ar, single, multi, yesno, order, fc } = require('./lib');

// SVG 1 : résolution DNS
let s1 = '';
s1 += R(10, 80, 100, 60, 'net') + T(60, 106, 'Ton PC', 't tc') + T(60, 124, 'client', 'ts tc');
s1 += R(170, 80, 130, 60, 'warn') + T(235, 106, 'Résolveur', 't tc') + T(235, 124, 'récursif + cache', 'ts tc');
s1 += R(400, 10, 230, 50, 'box2') + T(515, 30, 'Serveur racine  .', 't tc') + T(515, 48, '« demande aux serveurs .com »', 'ts tc');
s1 += R(400, 75, 230, 50, 'box2') + T(515, 95, 'Serveur TLD  .com', 't tc') + T(515, 113, '« demande à ns1.contoso.com »', 'ts tc');
s1 += R(400, 140, 230, 50, 'ok') + T(515, 160, 'Autoritatif  contoso.com', 't tc') + T(515, 178, '« www = 203.0.113.20 »', 'ts tc');
s1 += Ar(110, 100, 168, 100) + T(139, 92, '1', 'tb tc');
s1 += Ar(300, 90, 398, 36) + T(350, 56, '2', 'tb tc');
s1 += Ar(300, 105, 398, 100) + T(350, 92, '3', 'tb tc');
s1 += Ar(300, 120, 398, 165) + T(350, 156, '4', 'tb tc');
s1 += Ar(168, 124, 112, 124) + T(139, 140, '5', 'tb tc');
s1 += T(10, 170, '1 : www.contoso.com ?', 'ts') + T(10, 186, '5 : 203.0.113.20', 'ts') + T(10, 206, 'Le résolveur met la réponse en cache pour la durée du TTL.', 'ts');
const svg1 = svg(640, 220, 'Résolution DNS : le client interroge un résolveur qui interroge racine, TLD puis serveur autoritatif', s1);

// SVG 2 : NSG
let s2 = '';
s2 += R(10, 30, 190, 160, 'box2') + T(105, 52, 'Paquet entrant', 'tb tc');
['source IP   203.0.113.50', 'port src    51514', 'dest IP     10.0.1.4', 'port dest   443', 'protocole   TCP'].forEach((l, i) => { s2 += T(22, 78 + i * 22, l, 'tm'); });
s2 += T(260, 22, 'Règles du NSG, lues par priorité croissante', 'tb');
const rules = [['100    Allow  TCP/443   Internet', 'ok'], ['200    Deny   TCP/3389  Internet', 'ko'], ['65000  Allow  VirtualNetwork', 'box'], ['65500  Deny   Any / Any', 'ko']];
rules.forEach((r, i) => { s2 += R(260, 34 + i * 42, 370, 34, r[1]) + T(272, 56 + i * 42, r[0], 'tm'); });
s2 += Ar(200, 80, 258, 52) + T(210, 66, '1re règle', 'ts');
s2 += T(440, 210, '= correspondance : on s\'arrête, trafic AUTORISÉ', 'ts tc');
s2 += T(105, 210, 'Réponse : retour automatique (stateful)', 'ts tc');
const svg2 = svg(640, 226, 'Un paquet décrit par son 5-tuple traverse les règles d un NSG par ordre de priorité', s2);

// SVG 3 : VPN S2S et P2S
let s3 = T(10, 22, 'Site-à-site (S2S)', 'tb') + T(10, 142, 'Point-à-site (P2S)', 'tb');
s3 += Ln(180, 70, 460, 70, 'dash') + Ln(180, 190, 460, 190, 'dash');
s3 += R(10, 36, 170, 70, 'warn') + T(95, 60, 'Site on-premise', 't tc') + T(95, 80, '192.168.0.0/16', 'tm tc') + T(95, 96, 'routeur / pare-feu VPN', 'ts tc');
s3 += R(10, 156, 170, 70, 'id') + T(95, 180, 'Poste distant', 't tc') + T(95, 200, 'client VPN', 'ts tc') + T(95, 216, 'OpenVPN, IKEv2, SSTP', 'ts tc');
s3 += R(250, 40, 120, 60, 'box2') + T(310, 66, 'Internet', 't tc') + T(310, 84, 'tunnel chiffré', 'ts tc');
s3 += R(250, 160, 120, 60, 'box2') + T(310, 186, 'Internet', 't tc') + T(310, 204, 'tunnel chiffré', 'ts tc');
s3 += R(460, 30, 170, 196, 'net') + T(545, 54, 'VNet 10.10.0.0/16', 't tc') + R(472, 76, 146, 70, 'box2') + T(545, 100, 'GatewaySubnet', 'ts tc') + T(545, 118, 'VPN Gateway', 'tb tc') + T(545, 136, 'IP publique', 'ts tc') + T(545, 176, 'subnets, VM...', 'ts tc');
const svg3 = svg(640, 238, 'VPN site à site et point à site vers une VPN Gateway Azure dans le GatewaySubnet', s3);

module.exports = {
  id: 'net-05',
  title: 'DNS, ports, pare-feu et VPN',
  minutes: 34,
  hook: "Un annuaire téléphonique (DNS) transforme le nom « Fatou » en numéro. Chaque numéro a des « extensions » (les ports) : 443 pour le coffre sécurisé, 22 pour la porte de service. Un vigile (pare-feu) lit une liste de règles et décide qui entre. Et le VPN, c'est un tunnel opaque entre deux bâtiments pour que personne ne voie ce qui circule. Ces quatre briques sont le cœur de la sécurité réseau Azure.",
  objectives: [
    "Décrire la résolution DNS et les enregistrements A, AAAA, CNAME, MX, TXT, NS, SOA, TTL",
    "Distinguer TCP et UDP et connaître les ports courants (22, 80, 443, 3389, 445, 53, 1433)",
    "Expliquer un pare-feu stateful et le 5-tuple",
    "Distinguer VPN site-à-site et point-à-site, et résumer TLS",
    "Faire le lien avec NSG (5-tuple + priorité), Azure DNS et VPN Gateway"
  ],
  sections: [
    { h: "DNS : traduire un nom en adresse IP", html: `<p>Les humains retiennent <code>www.contoso.com</code>, les machines utilisent des IP. Le <strong>DNS</strong> (<em>Domain Name System</em>) est l'annuaire mondial qui fait la traduction. Ton PC demande à un <strong>résolveur récursif</strong> (celui de ton FAI, ou dans Azure l'IP virtuelle <code>168.63.129.16</code>), qui fait le tour de l'arborescence et mémorise la réponse (<strong>cache</strong>).</p>` },
    { h: "Schéma : de la question à l'adresse", svg: svg1, caption: "Le résolveur interroge la racine, puis le serveur du TLD (.com), puis le serveur autoritatif de la zone contoso.com." },
    { h: "Les enregistrements DNS", html: `<p>Une <strong>zone</strong> DNS est l'ensemble des enregistrements d'un domaine (ex. contoso.com). Chaque enregistrement a un <strong>TTL</strong> (<em>Time To Live</em>, en secondes) : durée pendant laquelle les caches peuvent le garder.</p><table><thead><tr><th>Type</th><th>Rôle</th><th>Exemple</th></tr></thead><tbody><tr><td><strong>A</strong></td><td>nom -> IPv4</td><td>www -> 203.0.113.20</td></tr><tr><td><strong>AAAA</strong></td><td>nom -> IPv6</td><td>www -> 2001:db8::20</td></tr><tr><td><strong>CNAME</strong></td><td>alias : un nom -> un autre nom</td><td>shop -> www.contoso.com</td></tr><tr><td><strong>MX</strong></td><td>serveurs de messagerie (avec priorité)</td><td>10 mail.contoso.com</td></tr><tr><td><strong>TXT</strong></td><td>texte libre : SPF, vérification de domaine</td><td>v=spf1 include:...</td></tr><tr><td><strong>NS</strong></td><td>serveurs de noms qui font autorité sur la zone</td><td>ns1-01.azure-dns.com</td></tr><tr><td><strong>SOA</strong></td><td>« start of authority » : serveur principal, numéro de série, délais de rafraîchissement</td><td>1 par zone</td></tr><tr><td><strong>PTR</strong></td><td>IP -> nom (résolution inverse)</td><td>20.113.0.203.in-addr.arpa</td></tr></tbody></table>` },
    { callout: "trap", html: "Piège d'examen : un enregistrement <strong>CNAME</strong> ne peut pas être placé à l'apex de la zone (contoso.com lui-même) ni coexister avec un autre type sur le même nom. Pour l'apex, Azure DNS propose des <strong>alias record sets</strong>. Et le TTL est la durée de cache : après une modification, l'ancienne valeur peut survivre jusqu'à l'expiration du TTL." },
    { h: "TCP vs UDP et ports courants", html: `<p><strong>TCP</strong> : orienté connexion, fiable. Poignée de main en 3 temps (<code>SYN</code>, <code>SYN-ACK</code>, <code>ACK</code>), données ordonnées et retransmises en cas de perte. <strong>UDP</strong> : sans connexion, rapide, sans garantie. Un <strong>port</strong> (0 à 65535) identifie le service visé sur une machine.</p><table><thead><tr><th>Port</th><th>Protocole</th><th>Service</th></tr></thead><tbody><tr><td>22</td><td>TCP</td><td>SSH (administration Linux)</td></tr><tr><td>80</td><td>TCP</td><td>HTTP</td></tr><tr><td>443</td><td>TCP</td><td>HTTPS (HTTP + TLS)</td></tr><tr><td>3389</td><td>TCP (et UDP)</td><td>RDP (Bureau à distance Windows)</td></tr><tr><td>445</td><td>TCP</td><td>SMB (partages de fichiers, Azure Files)</td></tr><tr><td>53</td><td>UDP (et TCP)</td><td>DNS</td></tr><tr><td>1433</td><td>TCP</td><td>SQL Server</td></tr></tbody></table>` },
    { callout: "tip", html: "Retiens les paires « usage -> port » : administrer Linux = 22, Windows = 3389, web chiffré = 443, fichiers Windows/Azure Files = 445, base SQL Server = 1433. Exposer 22 ou 3389 à Internet est la faute classique ; on utilise Bastion, JIT ou un VPN." },
    { h: "Pare-feu stateful et 5-tuple", html: `<p>Un <strong>pare-feu</strong> filtre le trafic selon des règles. Il identifie un flux par son <strong>5-tuple</strong> : <em>IP source, port source, IP destination, port destination, protocole</em>. Il est <strong>stateful</strong> (à suivi d'état) : s'il autorise une connexion, il retient le flux et laisse passer automatiquement les paquets de <em>réponse</em>, sans règle supplémentaire dans l'autre sens.</p>` },
    { h: "Schéma : un paquet traverse un NSG", svg: svg2, caption: "Les règles sont lues de la plus petite priorité à la plus grande ; la première qui correspond s'applique et on s'arrête." },
    { h: "VPN : site-à-site, point-à-site et TLS", html: `<p>Un <strong>VPN</strong> (<em>Virtual Private Network</em>) crée un tunnel <strong>chiffré</strong> sur un réseau public pour relier des réseaux privés.</p><ul><li><strong>Site-à-site (S2S)</strong> : relie tout un réseau on-premise à un VNet, via un équipement VPN et une VPN Gateway Azure (protocole IPsec/IKE). Les deux plages d'adresses ne doivent pas se chevaucher.</li><li><strong>Point-à-site (P2S)</strong> : relie <em>un seul poste</em> (télétravailleur) au VNet avec un client VPN (OpenVPN, IKEv2 ou SSTP).</li></ul><p><strong>TLS en 3 lignes</strong> : (1) le serveur envoie son certificat à ton navigateur ; (2) le navigateur vérifie qu'il est signé par une autorité de confiance, puis ils s'accordent sur une clé secrète ; (3) tout le trafic suivant est chiffré avec cette clé. C'est le « S » de HTTPS.</p>` },
    { h: "Schéma : S2S et P2S", svg: svg3, caption: "Le tunnel traverse Internet mais son contenu est chiffré. Il se termine sur la VPN Gateway, dans le GatewaySubnet du VNet." },
    { h: "Lien Azure : NSG, Azure DNS, VPN Gateway", html: `<p><strong>Network Security Group (NSG)</strong> : liste de règles <em>Allow/Deny</em> sur le 5-tuple (source, port source, destination, port destination, protocole), avec une <strong>priorité de 100 à 4096</strong> (plus petit nombre = traité d'abord). Il est stateful, s'associe à un <strong>subnet</strong> et/ou à une <strong>carte réseau (NIC)</strong>. Règles par défaut inbound : <code>65000 AllowVnetInBound</code>, <code>65001 AllowAzureLoadBalancerInBound</code>, <code>65500 DenyAllInBound</code> ; en sortie : <code>AllowVnetOutBound</code>, <code>AllowInternetOutBound</code>, <code>DenyAllOutBound</code>. Tu les couvres avec tes propres règles, tu ne peux pas les supprimer. Entrant : NSG du subnet d'abord, puis NSG de la NIC ; sortant : l'inverse.</p><p><strong>Azure DNS</strong> héberge des zones DNS : <em>publiques</em> (il faut déléguer les NS chez ton registrar) ou <em>privées</em> (résolution de noms internes dans tes VNets via des « virtual network links »). Par défaut, un VNet utilise le DNS fourni par Azure (<code>168.63.129.16</code>) ; tu peux configurer des serveurs DNS personnalisés.</p><p><strong>VPN Gateway</strong> : passerelle déployée dans un subnet nommé obligatoirement <code>GatewaySubnet</code>, avec IP publique, pour S2S, P2S et VNet-à-VNet.</p>` },
    { callout: "trap", html: "Piège d'examen : priorité NSG = <strong>plus le nombre est petit, plus la règle est prioritaire</strong>. Règle 100 Deny RDP et règle 200 Allow RDP : RDP est refusé. Le NSG est stateful : inutile de créer une règle sortante pour la réponse à une connexion autorisée. Le port 445 est souvent bloqué par les FAI : pour Azure Files depuis chez toi, passe par un VPN ou un private endpoint." },
    { callout: "aws", html: "Côté AWS : un Security Group est stateful mais n'a que des règles Allow, sans priorité (toutes évaluées) ; un NSG a Allow ET Deny avec priorités (comme un mélange Security Group + Network ACL). Route 53 ≈ Azure DNS ; Site-to-Site VPN + Virtual Private Gateway ≈ VPN Gateway ; Client VPN ≈ P2S." }
  ],
  awsBridge: "NSG ≈ Security Group AWS (stateful, associé à ENI/subnet) mais avec règles Deny et priorités 100 à 4096, ce qui le rapproche aussi des Network ACL. Azure DNS ≈ Route 53 (zones publiques et privées ; DNS interne par défaut 168.63.129.16 ≈ résolveur Amazon à VPC+2). VPN Gateway ≈ Virtual Private Gateway + Site-to-Site VPN ; P2S ≈ AWS Client VPN. Les ports et protocoles (22, 443, 3389, 1433...) sont exactement les mêmes : tu les connais déjà de tes Security Groups.",
  keyPoints: [
    "DNS : nom -> IP ; résolveur récursif + cache (TTL) -> racine -> TLD -> serveur autoritatif",
    "A = IPv4, AAAA = IPv6, CNAME = alias, MX = mail, TXT = texte/vérification, NS = serveurs de la zone, SOA = autorité",
    "Ports : 22 SSH, 80 HTTP, 443 HTTPS, 3389 RDP, 445 SMB, 53 DNS, 1433 SQL Server",
    "TCP = connexion fiable (3-way handshake) ; UDP = rapide sans garantie",
    "5-tuple = IP/port source, IP/port destination, protocole ; pare-feu stateful = réponses autorisées automatiquement",
    "NSG : Allow/Deny, priorité 100-4096 (petit = d'abord), première correspondance gagne, règles par défaut 65000-65500",
    "VPN S2S = réseau à réseau (IPsec) ; P2S = poste isolé ; VPN Gateway exige un GatewaySubnet ; TLS = certificat + clé de session"
  ],
  glossary: [
    { term: "DNS", def: "Système qui traduit les noms de domaine en adresses IP." },
    { term: "TTL (DNS)", def: "Durée en secondes pendant laquelle un enregistrement peut être mis en cache." },
    { term: "Zone DNS", def: "Ensemble des enregistrements d'un domaine géré par un même serveur autoritatif." },
    { term: "5-tuple", def: "IP source, port source, IP destination, port destination, protocole : identifie un flux." },
    { term: "Stateful", def: "Se dit d'un pare-feu qui suit les connexions et autorise automatiquement le trafic retour." },
    { term: "NSG", def: "Network Security Group : règles Allow/Deny avec priorité appliquées à un subnet ou une NIC." },
    { term: "VPN Gateway", def: "Passerelle Azure qui termine les tunnels VPN (S2S, P2S, VNet à VNet)." },
    { term: "TLS", def: "Protocole de chiffrement des échanges (certificat + clé de session) utilisé par HTTPS." }
  ],
  lab: {
    title: "Créer un NSG avec priorités et une zone DNS",
    goal: "Voir l'effet des priorités NSG, lister les règles par défaut, créer des enregistrements DNS.",
    cost: "Quelques centimes (une zone DNS publique est facturée au mois, au prorata ; NSG gratuit)",
    steps: [
      "Papier : règles 100 Allow TCP/443 ; 200 Deny TCP/3389 Internet ; 65500 DenyAll. Que se passe-t-il pour HTTPS depuis Internet ? RDP ? SSH (22) ? (autorisé ; refusé ; refusé par 65500)",
      "Terminal : lance nslookup (ou dig) sur un domaine : nslookup -type=NS microsoft.com puis nslookup -type=MX microsoft.com. Repère les types d'enregistrements.",
      "CLI : crée un NSG, deux règles et liste-les avec --include-default pour voir les règles 65000/65001/65500.",
      "CLI : crée une zone DNS publique de test, un enregistrement A et un CNAME, puis interroge-la directement avec nslookup sur l'un de ses serveurs de noms.",
      "Portail : ouvre le NSG > Inbound security rules et compare avec la liste CLI."
    ],
    cli: "az group create -n rg-net-lab5 -l westeurope\naz network nsg create -g rg-net-lab5 -n nsg-web\naz network nsg rule create -g rg-net-lab5 --nsg-name nsg-web -n allow-https --priority 100 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes Internet --source-port-ranges '*' --destination-address-prefixes '*' --destination-port-ranges 443\naz network nsg rule create -g rg-net-lab5 --nsg-name nsg-web -n deny-rdp --priority 200 --direction Inbound --access Deny --protocol Tcp --source-address-prefixes Internet --source-port-ranges '*' --destination-address-prefixes '*' --destination-port-ranges 3389\naz network nsg rule list -g rg-net-lab5 --nsg-name nsg-web --include-default -o table\naz network dns zone create -g rg-net-lab5 -n contoso-lab.example\naz network dns record-set a add-record -g rg-net-lab5 -z contoso-lab.example -n www -a 203.0.113.20\naz network dns record-set cname set-record -g rg-net-lab5 -z contoso-lab.example -n shop -c www.contoso-lab.example\naz network dns zone show -g rg-net-lab5 -n contoso-lab.example --query nameServers",
    cleanup: "az group delete -n rg-net-lab5 --yes --no-wait",
    ref: "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_04-Implement_Virtual_Networking.html"
  },
  links: [
    { t: "Microsoft Learn — Vue d'ensemble des groupes de sécurité réseau", u: "https://learn.microsoft.com/fr-fr/azure/virtual-network/network-security-groups-overview" },
    { t: "Microsoft Learn — Qu'est-ce qu'Azure DNS ?", u: "https://learn.microsoft.com/fr-fr/azure/dns/dns-overview" },
    { t: "Microsoft Learn — À propos de Azure VPN Gateway", u: "https://learn.microsoft.com/fr-fr/azure/vpn-gateway/vpn-gateway-about-vpngateways" },
    { t: "Microsoft Learn — Concepts DNS : zones et enregistrements", u: "https://learn.microsoft.com/fr-fr/azure/dns/dns-zones-records" }
  ],
  flashcards: [
    fc("Que fait un enregistrement A ?", "Associe un nom à une adresse IPv4."),
    fc("Que fait un enregistrement AAAA ?", "Associe un nom à une adresse IPv6."),
    fc("Que fait un CNAME ?", "Crée un alias : un nom pointe vers un autre nom (impossible à l'apex de la zone)."),
    fc("À quoi sert un enregistrement MX ?", "Indique les serveurs de messagerie du domaine, avec une priorité."),
    fc("À quoi servent NS et SOA ?", "NS : serveurs de noms de la zone. SOA : informations d'autorité (serveur principal, série, délais)."),
    fc("Que signifie TTL en DNS ?", "Durée (secondes) pendant laquelle un enregistrement peut rester en cache."),
    fc("TCP ou UDP pour DNS ? Pour HTTPS ?", "DNS : UDP 53 (et TCP). HTTPS : TCP 443."),
    fc("Ports de SSH, RDP, SMB, SQL Server ?", "22, 3389, 445, 1433."),
    fc("Que contient un 5-tuple ?", "IP source, port source, IP destination, port destination, protocole."),
    fc("Que veut dire pare-feu stateful ?", "Il suit les connexions et autorise automatiquement le trafic de réponse."),
    fc("Quelle priorité NSG est traitée en premier ?", "La plus petite (100 avant 200). Plage 100 à 4096."),
    fc("Différence entre VPN S2S et P2S ?", "S2S relie un réseau entier à Azure ; P2S relie un poste individuel.")
  ],
  quiz: [
    single('net-05-q1', "Quel enregistrement DNS permet à shop.contoso.com de pointer vers www.contoso.com ?", ["A", "CNAME", "MX", "NS"], 1, "CNAME crée un alias nom -> nom. A associe un nom à une IPv4, MX désigne les serveurs de mail, NS les serveurs de noms de la zone."),
    single('net-05-q2', "Quel enregistrement DNS indique où livrer les e-mails d'un domaine ?", ["TXT", "SOA", "MX", "AAAA"], 2, "MX (Mail eXchange) liste les serveurs de messagerie. TXT sert au SPF/à la vérification, AAAA donne une IPv6."),
    single('net-05-q3', "Quel port TCP utilise le Bureau à distance Windows (RDP) ?", ["22", "445", "3389", "1433"], 2, "RDP = 3389. 22 = SSH, 445 = SMB, 1433 = SQL Server."),
    single('net-05-q4', "Un NSG contient : 100 Deny TCP/3389 depuis Internet ; 200 Allow TCP/3389 depuis Any. Un utilisateur sur Internet tente une connexion RDP. Que se passe-t-il ?", ["Autorisée, car la règle 200 est une règle Allow", "Refusée, car la règle 100 est évaluée en premier", "Refusée, car les règles Deny l'emportent toujours à égalité", "Autorisée, car le NSG est stateful"], 1, "Les règles sont lues par priorité croissante : la 100 correspond, Deny, on s'arrête. Ce n'est pas le type de règle qui compte mais l'ordre (priorité). Stateful concerne le trafic retour."),
    multi('net-05-q5', "Quels deux éléments font partie du 5-tuple utilisé par un NSG ? (Choisis 2 réponses)", ["Le protocole", "Le port de destination", "L'adresse MAC", "Le nom d'utilisateur"], [0, 1], "Le 5-tuple = IP/port source, IP/port destination, protocole. L'adresse MAC et l'utilisateur ne sont pas des critères de règle NSG."),
    single('net-05-q6', "Que signifie qu'un NSG est stateful ?", ["Le trafic de réponse d'une connexion autorisée est automatiquement autorisé", "Il garde un historique des règles modifiées", "Il ne filtre que le trafic entrant", "Il refuse tout trafic par défaut dans les deux sens"], 0, "Stateful = suivi d'état des connexions : le retour est autorisé sans règle sortante. Il filtre entrant ET sortant."),
    yesno('net-05-q7', "Your company has an on-premises network and an Azure virtual network.", ["Un VPN site-à-site relie un réseau on-premise entier à un VNet", "Un VPN site-à-site passe par une liaison privée dédiée sans utiliser Internet", "Une VPN Gateway doit être déployée dans un subnet nommé GatewaySubnet"], [true, false, true], "S2S relie deux réseaux : vrai. Il passe par Internet (chiffré en IPsec) : faux ; la liaison privée dédiée est ExpressRoute. GatewaySubnet est obligatoire : vrai."),
    single('net-05-q8', "Que représente le TTL d'un enregistrement DNS ?", ["Le nombre maximum de sauts de routeurs", "La durée pendant laquelle l'enregistrement peut rester en cache", "La priorité du serveur de messagerie", "La durée de validité du certificat TLS"], 1, "Le TTL DNS est la durée de cache. Le TTL d'un paquet IP (sauts) est un autre concept ; la priorité appartient à MX."),
    single('net-05-q9', "Quel port TCP est utilisé par défaut par SQL Server ?", ["1433", "3306", "443", "5432"], 0, "SQL Server = 1433. 3306 = MySQL, 5432 = PostgreSQL."),
    order('net-05-q10', "Dans quel ordre se déroule une résolution DNS pour www.contoso.com ?", ["Le PC interroge son résolveur récursif (cache vide)", "Le résolveur interroge un serveur racine", "Le résolveur interroge le serveur du TLD .com", "Le résolveur interroge le serveur autoritatif de contoso.com et obtient l'IP"], "Résolveur -> racine -> TLD (.com) -> serveur autoritatif de la zone ; la réponse est ensuite mise en cache selon le TTL.")
  ]
};

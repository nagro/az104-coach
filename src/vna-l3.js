const { svg, R, T, L, S, M, Y, O, lesson, ref, rec, retain, tr, sec } = require('./vna-lib');

// S1 : ordre d'évaluation subnet puis NIC
const s1 = svg(680, 290, 'Un paquet entrant passe par le NSG du subnet puis celui de la NIC',
  T('tb', 20, 22, 'Entrant : le visiteur vient d’Internet vers la VM') +
  R('box2', 20, 36, 110, 56) + T('tb tc', 75, 70, 'Internet') +
  R('net', 180, 36, 150, 56) + T('tb tc', 255, 60, 'NSG du subnet') + T('ts tc', 255, 80, '1er contrôle') +
  R('net', 380, 36, 150, 56) + T('tb tc', 455, 60, 'NSG de la NIC') + T('ts tc', 455, 80, '2e contrôle') +
  R('box', 570, 36, 90, 56) + T('tb tc', 615, 70, 'vm-web1') +
  L('arrow', 130, 64, 180, 64, true) + L('arrow', 330, 64, 380, 64, true) + L('arrow', 530, 64, 570, 64, true) +
  T('tb', 20, 142, 'Sortant : la VM envoie vers Internet') +
  R('box', 570, 156, 90, 56) + T('tb tc', 615, 190, 'vm-web1') +
  R('net', 380, 156, 150, 56) + T('tb tc', 455, 180, 'NSG de la NIC') + T('ts tc', 455, 200, '1er contrôle') +
  R('net', 180, 156, 150, 56) + T('tb tc', 255, 180, 'NSG du subnet') + T('ts tc', 255, 200, '2e contrôle') +
  R('box2', 20, 156, 110, 56) + T('tb tc', 75, 190, 'Internet') +
  L('arrow', 570, 184, 530, 184, true) + L('arrow', 380, 184, 330, 184, true) + L('arrow', 180, 184, 130, 184, true) +
  T('ts', 20, 250, 'Il faut que les deux NSG autorisent : un seul refus suffit à bloquer.') +
  T('ts', 20, 270, 'Un NSG est facultatif : s’il n’y en a pas à un niveau, ce niveau laisse tout passer.'));

// S2 : table de règles et 5 paquets
const s2 = svg(680, 300, 'Cinq paquets lus ligne par ligne dans la liste de règles du NSG de snet-web',
  T('tb', 20, 22, 'Règles entrantes (lues de haut en bas)') +
  R('ok', 20, 34, 340, 30) + T('ts', 30, 54, '100  Allow  source Internet     vers  443/TCP') +
  R('ko', 20, 68, 340, 30) + T('ts', 30, 88, '110  Deny   source 192.168.0.0/16  vers  22/TCP') +
  R('ok', 20, 102, 340, 30) + T('ts', 30, 122, '120  Allow  source 192.168.10.0/24 vers 22/TCP') +
  R('box2', 20, 136, 340, 30) + T('ts', 30, 156, '65000  Allow  AllowVnetInBound (VirtualNetwork)') +
  R('box2', 20, 170, 340, 30) + T('ts', 30, 190, '65001  Allow  AllowAzureLoadBalancerInBound') +
  R('ko', 20, 204, 340, 30) + T('ts', 30, 224, '65500  Deny   DenyAllInBound (tout le reste)') +
  T('tb', 390, 22, 'Résultat pour chaque paquet') +
  R('ok', 390, 34, 270, 30) + T('ts', 400, 54, 'P1 Internet → 443/TCP : ligne 100, PASSE') +
  R('ko', 390, 68, 270, 30) + T('ts', 400, 88, 'P2 Internet → 22/TCP : ligne 65500, REFUSÉ') +
  R('ko', 390, 102, 270, 30) + T('ts', 400, 122, 'P3 192.168.10.7 → 22 : ligne 110, REFUSÉ') +
  R('ok', 390, 136, 270, 30) + T('ts', 400, 156, 'P4 10.2.1.4 → 443 : ligne 65000, PASSE') +
  R('ko', 390, 170, 270, 30) + T('ts', 400, 190, 'P5 Internet → 443/UDP : ligne 65500, REFUSÉ') +
  T('ts', 20, 262, 'On lit de haut en bas, on s’arrête à la première ligne qui correspond.') +
  T('ts', 20, 282, 'P3 est refusé par la ligne 110 : la ligne 120 qui l’autoriserait n’est jamais lue.'));

// S3 : ASG
const s3 = svg(680, 290, 'Deux ASG et une seule règle pour les relier',
  R('net', 30, 30, 260, 170) + T('tb', 46, 54, 'asg-web') +
  R('box', 46, 70, 108, 44) + T('t tc', 100, 98, 'vm-web1') +
  R('box', 166, 70, 108, 44) + T('t tc', 220, 98, 'vm-web2') +
  R('warn', 100, 132, 120, 44) + T('ts tc', 160, 150, 'vm-web3 (nouvelle)') + T('ts tc', 160, 166, 'NIC ajoutée à l’ASG') +
  R('net', 400, 30, 250, 170) + T('tb', 416, 54, 'asg-sql') +
  R('box', 470, 80, 110, 44) + T('t tc', 525, 108, 'vm-sql') +
  L('arrow', 290, 100, 400, 100, true) + T('ts tc', 345, 90, '1433/TCP') +
  T('tm', 30, 228, '100  Allow  asg-web  →  asg-sql  1433/TCP') +
  T('ts', 30, 256, 'Quand vm-web3 arrive, on rattache sa NIC à asg-web : la règle ne change pas.'));

const base = {
  title: 'NSG et ASG : filtrer le trafic', minutes: 45,
  hook: 'Dans vnet-boutique, tout ce qui est dans le même VNet se parle librement. Atlantic veut l’inverse : que le monde entier puisse atteindre le site web sur le port 443, que seul le bureau puisse administrer les serveurs, et que seule la boutique puisse parler à la base de données. Il faut un vigile avec une liste de consignes numérotées. Dans Azure, ce vigile s’appelle le NSG.',
  objectives: [
    'Lire une liste de règles NSG et décider si un paquet passe, ligne par ligne',
    'Dire où s’associe un NSG et dans quel ordre les NSG d’un subnet et d’une NIC s’appliquent',
    'Lire les six règles par défaut',
    'Utiliser un service tag et un ASG pour écrire des règles sans adresses IP',
    'Diagnostiquer un blocage avec IP flow verify et Effective security rules'
  ],
  sections: [
    rec([
      'Un <strong>pare-feu</strong> filtre le trafic réseau selon des règles. Il décrit un flux par son <strong>5-tuple</strong> : adresse IP source, port source, adresse IP destination, port destination, protocole.',
      'Un <strong>port</strong> est un numéro (0 à 65535) qui désigne un service sur une machine : 22 = administration Linux (SSH), 3389 = administration Windows (RDP), 80 = web, 443 = web chiffré (HTTPS), 1433 = base SQL Server.',
      'Un pare-feu <strong>stateful</strong> (à suivi d’état) retient les connexions qu’il a autorisées et laisse passer les réponses automatiquement, sans règle dans l’autre sens.',
      'Le <strong>TCP</strong> est le protocole « avec connexion et accusé de réception » (web, SSH, SQL) ; l’<strong>UDP</strong> est le protocole « sans connexion » (DNS, vidéo). Le <strong>ICMP</strong> est celui du <em>ping</em> (la commande qui demande « es-tu là ? »).',
      'Une <strong>NIC</strong> est la carte réseau virtuelle d’une VM ; un <strong>subnet</strong> est une tranche d’un VNet. Plan d’Atlantic : <code>snet-web</code> = <code>10.1.1.0/24</code> (<code>vm-web1</code> = <code>10.1.1.4</code>), <code>snet-data</code> = <code>10.1.2.0/24</code> (<code>vm-sql</code> = <code>10.1.2.10</code>), bureau = <code>192.168.10.0/24</code>.'
    ]),
    sec('Le vigile et sa liste de consignes', `<p><strong>Le problème.</strong> Sans filtre, une VM d’un VNet est joignable par toutes les autres machines du réseau, et si elle a une IP publique, il suffit d’une règle pour l’ouvrir au monde. Il faut dire précisément : « ceci passe, ceci ne passe pas ».</p>
<p><strong>L’image.</strong> Un vigile à l’entrée d’un immeuble avec un classeur de consignes <strong>numérotées</strong>. Chaque visiteur se présente. Le vigile lit les consignes dans l’ordre des numéros (le plus petit numéro d’abord). Dès qu’une consigne <em>correspond</em> au visiteur, il l’applique (« entrez » ou « refusé ») et <strong>arrête de lire</strong>. Les consignes plus bas ne sont jamais consultées pour ce visiteur. L’analogie s’arrête là : le vigile Azure ne regarde que l’adresse, le port et le protocole, jamais la personne.</p>
<p><strong>Définition.</strong> <strong>Un NSG (Network Security Group) est un pare-feu réseau stateful : un ensemble de règles qui autorisent (Allow) ou refusent (Deny) du trafic selon son 5-tuple. Tu l’associes à un subnet et/ou à une NIC (jamais directement à une VM).</strong></p>`),
    sec('Anatomie d’une règle', `<p>Chaque règle contient :</p>
<ul>
<li>un <strong>nom</strong> ;</li>
<li>une <strong>priorité</strong> : un nombre de <code>100</code> à <code>4096</code> pour tes règles. <span class='hl'>Le plus petit nombre est lu en premier et gagne</span> ;</li>
<li>une <strong>direction</strong> : <em>Inbound</em> (entrant : le trafic arrive vers la ressource protégée) ou <em>Outbound</em> (sortant) ;</li>
<li>une <strong>source</strong> (adresse, plage <code>/n</code>, service tag ou ASG, expliqués plus bas) et un <strong>port source</strong> (presque toujours « Any », car le client choisit un port au hasard : rappel du 5-tuple) ;</li>
<li>une <strong>destination</strong> et un <strong>port de destination</strong> (celui du service visé : 443, 22…) ;</li>
<li>un <strong>protocole</strong> : TCP, UDP, ICMP ou Any ;</li>
<li>une <strong>action</strong> : Allow ou Deny.</li>
</ul>
<p>Une règle « correspond » à un paquet si <strong>tous</strong> ses critères correspondent.</p>`),
    sec('Exemple déroulé : cinq paquets, ligne par ligne', `<p>Atlantic place ce NSG, <code>nsg-web</code>, sur <code>snet-web</code>. Voici les règles entrantes, de la plus prioritaire à la moins prioritaire. <strong>Comment lire :</strong> « la première ligne dit : un paquet venant d’Internet vers le port 443 en TCP est autorisé ».</p>
<table><thead><tr><th>Prio.</th><th>Nom</th><th>Source</th><th>Port dest.</th><th>Proto.</th><th>Action</th></tr></thead><tbody>
<tr><td>100</td><td>Allow-HTTPS</td><td>Internet</td><td>443</td><td>TCP</td><td>Allow</td></tr>
<tr><td>110</td><td>Deny-SSH-large</td><td>192.168.0.0/16</td><td>22</td><td>TCP</td><td>Deny</td></tr>
<tr><td>120</td><td>Allow-SSH-bureau</td><td>192.168.10.0/24</td><td>22</td><td>TCP</td><td>Allow</td></tr>
<tr><td>65000</td><td>AllowVnetInBound</td><td>VirtualNetwork</td><td>tous</td><td>Any</td><td>Allow</td></tr>
<tr><td>65001</td><td>AllowAzureLoadBalancerInBound</td><td>AzureLoadBalancer</td><td>tous</td><td>Any</td><td>Allow</td></tr>
<tr><td>65500</td><td>DenyAllInBound</td><td>tous</td><td>tous</td><td>Any</td><td>Deny</td></tr>
</tbody></table>
<p>(« Internet », « VirtualNetwork » et « AzureLoadBalancer » sont des <em>service tags</em> : des étiquettes que tu comprendras plus bas. Pour l’instant, lis « Internet = toute adresse publique », « VirtualNetwork = les adresses du VNet et des réseaux reliés ». Les trois lignes du bas sont les <em>règles par défaut</em>, expliquées juste après.)</p>
<p>Chaque paquet vise <code>10.1.1.4</code> (<code>vm-web1</code>).</p>
<ol>
<li><strong>P1 : <code>198.51.100.7</code> vers le port 443, TCP.</strong> Ligne 100 : la source est une adresse publique (Internet : oui), le port 443 (oui), TCP (oui). Correspondance : <strong>Allow</strong>. On s’arrête. <span class='ok'>Passe.</span></li>
<li><strong>P2 : <code>198.51.100.7</code> vers le port 22, TCP.</strong> Ligne 100 : port 22 ≠ 443, non. Ligne 110 : la source n’est pas dans <code>192.168.0.0/16</code>, non. Ligne 120 : non. Ligne 65000 : la source est publique, pas dans le VNet, non. Ligne 65001 : non. Ligne 65500 : tout correspond. <strong>Deny</strong>. <span class='ko'>Refusé.</span></li>
<li><strong>P3 : <code>192.168.10.7</code> (un PC du bureau) vers le port 22, TCP.</strong> Ligne 100 : la source n’est pas « Internet » (c’est une adresse privée du bureau relié), non. Ligne 110 : <code>192.168.10.7</code> est dans <code>192.168.0.0/16</code> (les deux premiers nombres, 192.168, correspondent), port 22, TCP : correspondance, <strong>Deny</strong>. On s’arrête ici. <span class='ko'>Refusé.</span> La ligne 120, qui l’aurait autorisé, n’est <strong>jamais lue</strong> : la règle large 110 est passée avant la règle précise 120. <em>Correction : donner à Allow-SSH-bureau un numéro plus petit que 110 (par exemple 105).</em></li>
<li><strong>P4 : <code>10.2.1.4</code> (<code>vm-compta</code>, d’un VNet relié par peering) vers le port 443, TCP.</strong> Ligne 100 : la source est privée, pas Internet, non. Lignes 110 et 120 : non. Ligne 65000 : « VirtualNetwork » inclut les VNets reliés par peering, oui. <strong>Allow</strong>. <span class='ok'>Passe.</span></li>
<li><strong>P5 : <code>198.51.100.7</code> vers le port 443, mais en UDP.</strong> Ligne 100 : le protocole est TCP seulement, UDP ne correspond pas. Rien d’autre ne correspond jusqu’à 65500. <strong>Deny</strong>. <span class='ko'>Refusé.</span></li>
</ol>`),
    { h: 'Schéma : cinq paquets, ligne par ligne', svg: s2, caption: 'Lecture : à gauche la liste de règles (vert = Allow, rouge = Deny, gris = règles par défaut Allow). À droite, le résultat de chaque paquet et la ligne qui a décidé. Lis chaque paquet de haut en bas dans la liste.' },
    { callout: 'trap', html: 'Piège d’examen : une règle Allow à la priorité 500 est <em>sans effet</em> si une règle Deny à la priorité 400 correspond au même paquet. Compare toujours les <strong>numéros</strong> de priorité, pas l’ordre d’affichage.' },
    tr('Reprends la table : un PC du bureau (<code>192.168.10.7</code>) doit pouvoir administrer <code>vm-web1</code> en SSH. Que modifies-tu, et pourquoi la configuration actuelle échoue ?', `<p>La règle 110 (Deny, <code>192.168.0.0/16</code>, port 22) correspond au paquet et passe en premier : il est refusé et la règle 120 n’est jamais lue. On change la priorité de la règle Allow-SSH-bureau pour qu’elle soit <strong>plus petite que 110</strong> (par exemple 105). Elle est alors lue en premier et autorise le paquet.</p>`),
    sec('Les règles par défaut, une par une', `<p>Chaque NSG contient six règles que tu ne peux <strong>ni modifier ni supprimer</strong>, avec des priorités très grandes (65000 et plus) pour que tes règles (100 à 4096) passent avant. Lis-les une par une :</p>
<table><thead><tr><th>Dir.</th><th>Prio.</th><th>Nom</th><th>Ce que ça fait</th></tr></thead><tbody>
<tr><td>Entrant</td><td>65000</td><td>AllowVnetInBound</td><td>Autorise le trafic venant du VNet (et des réseaux reliés : peering, VPN) vers le VNet. C’est pourquoi deux VM d’un même VNet se parlent sans rien configurer.</td></tr>
<tr><td>Entrant</td><td>65001</td><td>AllowAzureLoadBalancerInBound</td><td>Autorise les sondes de santé du Load Balancer (répartiteur de charge) : de petites requêtes « es-tu vivante ? » envoyées par Azure pour savoir quelles VM sont en bonne santé.</td></tr>
<tr><td>Entrant</td><td>65500</td><td>DenyAllInBound</td><td>Refuse tout le reste : Internet vers la VM est donc fermé par défaut.</td></tr>
<tr><td>Sortant</td><td>65000</td><td>AllowVnetOutBound</td><td>Autorise la VM à parler au VNet.</td></tr>
<tr><td>Sortant</td><td>65001</td><td>AllowInternetOutBound</td><td>Autorise la VM à sortir vers Internet.</td></tr>
<tr><td>Sortant</td><td>65500</td><td>DenyAllOutBound</td><td>Refuse tout le reste.</td></tr>
</tbody></table>
<p>Conséquence : <strong>Internet vers VM</strong> est refusé ; <strong>VM vers Internet</strong> est autorisé (côté NSG : il faut en plus un moyen de sortie, leçon 1) ; <strong>VM vers VM du VNet</strong> est autorisé.</p>
<p><strong>Pour bloquer ce qui est autorisé par défaut</strong> (par exemple tout le trafic entre VM du VNet), tu ne modifies pas AllowVnetInBound : tu ajoutes <strong>une règle Deny avec un numéro plus petit</strong>, qui passe avant.</p>`),
    tr('Aucune règle personnalisée n’existe dans un NSG. Une VM du même VNet envoie un paquet au port 80 de <code>vm-web1</code>. Un visiteur d’Internet fait de même. Que se passe-t-il pour chacun ?', `<p>Pour la VM du VNet : la règle 65000 AllowVnetInBound correspond, <strong>Allow</strong>, le paquet passe. Pour le visiteur d’Internet : ni 65000 ni 65001 ne correspondent, la règle 65500 DenyAllInBound correspond, <strong>Deny</strong>, le paquet est refusé.</p>`),
    sec('Où poser le NSG : subnet, NIC, ou les deux', `<p><strong>Le problème.</strong> On peut poser un NSG sur un subnet et un autre sur la NIC. Lequel s’applique ?</p>
<p><strong>L’image.</strong> Deux vigiles : un à la porte de l’étage (subnet), un à la porte de l’appartement (NIC). Le visiteur doit passer les deux.</p>
<p><strong>La règle.</strong> Les <strong>deux se cumulent</strong>. Trafic entrant : NSG du subnet d’abord, puis celui de la NIC. Trafic sortant : NIC d’abord, puis subnet. <strong>Un seul refus suffit à bloquer.</strong> S’il n’y a pas de NSG à un niveau, ce niveau laisse tout passer.</p>
<p><strong>Exemple.</strong> P1 (vers le 443) passe <code>nsg-web</code> sur le subnet. Si la NIC de <code>vm-web1</code> a aussi un NSG dont les seules règles sont celles par défaut, le paquet y rencontre DenyAllInBound (Internet n’est pas autorisé) : <strong>refusé</strong>, malgré l’Allow du subnet. Bonne pratique : un NSG par subnet, et un NSG de NIC seulement pour un cas particulier.</p>
<p><strong>Stateful, rappel.</strong> Si P1 est autorisé, la réponse de <code>vm-web1</code> repart automatiquement, sans règle sortante.</p>`),
    { h: 'Schéma : ordre d’évaluation', svg: s1, caption: 'Lecture : en haut, le chemin d’un paquet entrant (de gauche à droite, subnet puis NIC). En bas, le chemin d’un paquet sortant (de droite à gauche, NIC puis subnet).' },
    tr('Le NSG du subnet autorise le port 443 entrant. La NIC de la VM a un NSG sans règle Allow pour 443. Le paquet passe-t-il ?', `<p><strong>Non.</strong> Le paquet passe le NSG du subnet, puis arrive au NSG de la NIC : aucune règle Allow ne correspond, DenyAllInBound (65500) le refuse. Un seul refus suffit.</p>`),
    sec('Service tags : des étiquettes pour des groupes d’adresses', `<p><strong>Le problème.</strong> <code>vm-sql</code> doit envoyer ses sauvegardes vers Azure Storage. Le service Storage utilise des milliers d’adresses IP qui changent. Comment écrire la règle sans les connaître ?</p>
<p><strong>L’image.</strong> Au lieu de lister les noms de tous les employés d’une entreprise, tu écris « tout le personnel de l’entreprise X » : la liste est tenue à jour par quelqu’un d’autre.</p>
<p><strong>Définition.</strong> <strong>Un service tag est un nom qui représente un groupe d’adresses IP d’un service Azure, maintenu par Microsoft : tu l’utilises comme source ou destination dans une règle.</strong> Les principaux :</p>
<ul>
<li><code>Internet</code> : l’espace d’adresses publiques situé hors du VNet, y compris les adresses publiques des services Azure (Storage compris).</li>
<li><code>VirtualNetwork</code> : l’espace d’adresses du VNet, ceux des VNets reliés par peering et ceux des réseaux reliés par VPN (le bureau).</li>
<li><code>AzureLoadBalancer</code> : l’origine des sondes de santé du Load Balancer.</li>
<li><code>Storage</code> : les adresses du service Azure Storage.</li>
</ul>
<p><strong>Exemple.</strong> Sur le NSG de <code>snet-data</code>, sortant : règle 100 <strong>Allow</strong> vers <code>Storage</code> port 443 TCP ; règle 4000 <strong>Deny</strong> vers <code>Internet</code>, tous ports. <code>vm-sql</code> peut sauvegarder dans Storage et ne peut rien envoyer d’autre sur Internet. La règle 100 est lue d’abord : le trafic vers Storage est autorisé avant que la 4000 ne l’atteigne.</p>
<p><strong>Attention, conséquence.</strong> Cette règle 4000 bloque aussi les mises à jour de <code>vm-sql</code> via le NAT Gateway de la leçon 1 : le NAT Gateway fournit le chemin de sortie, mais le NSG décide encore de ce qui a le droit de passer. Pour les mises à jour, il faudrait une règle Allow plus prioritaire vers leur destination. Chemin + filtre : il faut les deux.</p>`),
    sec('ASG : des étiquettes de rôle pour les machines', `<p><strong>Le problème.</strong> Tu veux autoriser <strong>les serveurs web</strong> à parler à <strong>la base de données</strong> sur le port 1433. Avec des adresses : source <code>10.1.1.4</code> et <code>10.1.1.5</code>. Quand tu ajoutes <code>vm-web3</code>, il faut modifier la règle. Et si les adresses changent, la règle devient fausse.</p>
<p><strong>L’image.</strong> Un badge « Équipe web » épinglé sur chaque employé concerné. La règle de sécurité dit « les porteurs du badge web peuvent entrer dans la salle des serveurs » : un nouvel arrivant reçoit le badge, la règle ne change pas.</p>
<p><strong>Définition.</strong> <strong>Un ASG (Application Security Group) est un groupe de NIC regroupées par rôle applicatif (web, base de données…). Tu l’utilises comme source ou destination dans une règle NSG, à la place d’adresses.</strong> Les NIC d’un ASG doivent être dans le même VNet.</p>
<p><strong>Exemple déroulé.</strong></p>
<ol>
<li>On crée <code>asg-web</code> et <code>asg-sql</code>.</li>
<li>On rattache les NIC de <code>vm-web1</code> et <code>vm-web2</code> à <code>asg-web</code>, et celle de <code>vm-sql</code> à <code>asg-sql</code>.</li>
<li>Sur <code>nsg-data</code> (associé à <code>snet-data</code>) : règle 100, Allow, source <code>asg-web</code>, destination <code>asg-sql</code>, port 1433, TCP.</li>
<li>Atlantic ajoute <code>vm-web3</code> : on rattache sa NIC à <code>asg-web</code>. <strong>La règle n’a pas bougé</strong> et <code>vm-web3</code> peut déjà parler à la base.</li>
</ol>`),
    { h: 'Schéma : deux ASG, une règle', svg: s3, caption: 'Lecture : à gauche, le groupe des serveurs web (la case orange est une machine ajoutée plus tard). À droite, le groupe de la base. La flèche et la règle en dessous sont la seule autorisation nécessaire.' },
    tr('Atlantic a 8 serveurs web et 2 serveurs de base. Combien de règles faut-il avec des ASG pour autoriser web vers base sur 1433 ? Et quand un 9e serveur web arrive ?', `<p><strong>Une seule règle</strong> : source <code>asg-web</code>, destination <code>asg-sql</code>, port 1433. Pour le 9e serveur, on rattache sa NIC à <code>asg-web</code> : aucune règle à modifier. Sans ASG, il aurait fallu lister 8 puis 9 adresses sources.</p>`),
    sec('Diagnostiquer : IP flow verify et règles effectives', `<p>Quand « ça ne passe pas », deux outils te disent <strong>quelle règle</strong> décide. Ils sont dans <strong>Network Watcher</strong>, la boîte à outils de diagnostic réseau d’Azure.</p>
<ul>
<li><strong>IP flow verify</strong> : tu donnes la VM, la direction, le protocole, le port et l’IP locaux et distants. Il répond <strong>Access allowed</strong> ou <strong>Access denied</strong> et <strong>nomme la règle responsable</strong>. Pour P3 : « Access denied, règle Deny-SSH-large ».</li>
<li><strong>Effective security rules</strong> (sur la NIC) : l’ensemble des règles qui s’appliquent réellement, fusion du NSG du subnet et de celui de la NIC.</li>
</ul>
<p>Les <em>journaux de flux</em> (flow logs) enregistrent les connexions autorisées et refusées ; les « NSG flow logs » sont progressivement remplacés par les « VNet flow logs ».</p>`),
    { callout: 'aws', html: 'Côté AWS : le Security Group est stateful, posé sur l’interface, avec seulement des règles Allow et sans priorité. Le NSG Azure est stateful lui aussi mais a des règles <strong>Deny</strong> et des <strong>priorités</strong>, et se pose sur le subnet <em>ou</em> la NIC. Le NACL AWS (au niveau du subnet, stateless, numéroté) ressemble au NSG de subnet, avec la différence que le NSG est stateful. Un ASG ressemble à un Security Group utilisé comme source dans la règle d’un autre.' },
    retain([
      'Un NSG est une liste de règles numérotées lues par ordre de priorité (100 à 4096 pour les tiens). La <strong>plus petite priorité gagne</strong>, et on s’arrête à la première règle qui correspond.',
      'Il filtre selon le 5-tuple (source, port source, destination, port destination, protocole), et il est stateful : la réponse d’une connexion autorisée passe seule.',
      'Il s’associe à un subnet et/ou à une NIC ; les deux se cumulent, un seul refus bloque (entrant : subnet puis NIC ; sortant : NIC puis subnet).',
      'Règles par défaut (65000, 65001, 65500) : le VNet se parle, Internet entrant est refusé, la sortie vers Internet est autorisée. On les surcharge avec des règles de plus petit numéro.',
      'Un service tag désigne un groupe d’adresses géré par Microsoft ; un ASG désigne un groupe de NIC par rôle. Ils évitent de gérer des adresses.',
      'Pour comprendre un blocage : IP flow verify (nomme la règle) et Effective security rules.'
    ])
  ],
  awsBridge: 'Security Group ≈ NSG au niveau de la NIC (stateful), mais le NSG a des règles Deny et des priorités. NACL ≈ NSG de subnet, sauf qu’il est stateless et numéroté côté AWS. Par défaut AWS refuse l’entrant et autorise le sortant ; Azure aussi, et autorise en plus tout le trafic interne au VNet. L’ASG joue le rôle d’un Security Group référencé comme source dans une autre règle.',
  keyPoints: [
    'NSG : règles Allow/Deny stateful, associées à un subnet et/ou à une NIC (jamais à une VM).',
    'Priorités personnalisées de 100 à 4096 ; le plus petit numéro gagne ; on s’arrête à la première correspondance.',
    'Règles par défaut : AllowVnetInBound 65000, AllowAzureLoadBalancerInBound 65001, DenyAllInBound 65500 (et les trois équivalentes en sortie).',
    'Subnet puis NIC en entrée, NIC puis subnet en sortie ; les deux doivent autoriser.',
    'Pour bloquer ce qu’une règle par défaut autorise : ajoute un Deny de plus petit numéro.',
    'Service tags (Internet, VirtualNetwork, AzureLoadBalancer, Storage…) et ASG (rôles) remplacent les listes d’adresses.',
    'IP flow verify (Network Watcher) donne le verdict et la règle ; Effective security rules montre la fusion des NSG.'
  ],
  glossary: [
    { term: 'NSG (Network Security Group)', def: 'Pare-feu réseau stateful : liste de règles Allow/Deny associée à un subnet et/ou à une NIC.' },
    { term: 'Priorité (NSG)', def: 'Numéro de 100 à 4096 pour les règles personnalisées ; le plus petit est lu en premier et gagne.' },
    { term: 'Inbound / Outbound', def: 'Entrant : le trafic arrive vers la ressource protégée. Sortant : il en part.' },
    { term: 'Règles par défaut', def: 'Six règles non supprimables (65000, 65001, 65500 en entrée et en sortie) placées après les tiennes.' },
    { term: 'Service tag', def: 'Nom représentant un groupe d’adresses IP d’un service Azure, maintenu par Microsoft (Internet, VirtualNetwork, Storage…).' },
    { term: 'ASG (Application Security Group)', def: 'Groupe de NIC par rôle applicatif, utilisable comme source ou destination dans une règle NSG.' },
    { term: 'Stateful', def: 'Le pare-feu retient les connexions autorisées et laisse passer les réponses sans règle supplémentaire.' },
    { term: 'Sonde de santé (health probe)', def: 'Petite requête envoyée par un Load Balancer pour savoir si une VM est en bonne santé.' },
    { term: 'Network Watcher', def: 'Boîte à outils de diagnostic réseau d’Azure (IP flow verify, next hop…).' },
    { term: 'IP flow verify', def: 'Outil de Network Watcher : dit si un flux est autorisé ou refusé et nomme la règle NSG responsable.' },
    { term: 'Effective security rules', def: 'Vue des règles qui s’appliquent réellement à une NIC (NSG du subnet et de la NIC fusionnés).' },
    { term: 'ICMP', def: 'Protocole du ping.' },
    { term: 'Flow logs', def: 'Journaux qui enregistrent les flux réseau autorisés et refusés.' }
  ],
  lab: {
    title: 'Filtrer le trafic d’Atlantic avec un NSG et des ASG',
    goal: 'Créer deux ASG et un NSG, autoriser HTTPS depuis Internet vers le web, refuser le reste, puis diagnostiquer avec IP flow verify.',
    cost: 'Environ 0,10 € (deux VM B1s supprimées dans l’heure) ; NSG et ASG gratuits',
    steps: [
      'Portail : crée rg-lab-nsg (West Europe), un VNet vnet-boutique 10.1.0.0/16 avec snet-web 10.1.1.0/24, un second subnet snet-data 10.1.2.0/24, et deux VM Ubuntu B1s sans IP publique : vm-web1 dans snet-web et vm-sql dans snet-data. Ports entrants : None.',
      'Application security groups > Create : asg-web et asg-sql (même région, même Resource group).',
      'vm-web1 > Networking > Network interface > Application security groups > rattache asg-web. Fais de même avec asg-sql pour la NIC de vm-sql.',
      'Network security groups > Create : nsg-web. Puis nsg-web > Subnets > Associate : vnet-boutique / snet-web.',
      'nsg-web > Inbound security rules > Add : Source = Any, Destination = Application security group asg-web, Service = HTTPS, Action = Allow, Priority = 100, Name = Allow-HTTPS.',
      'Ajoute : Source = IP Addresses 192.168.0.0/16, Destination port = 22, Protocol = TCP, Action = Deny, Priority = 110, Name = Deny-SSH-large. Puis une règle 120 Allow pour 192.168.10.0/24 vers 22.',
      'Network Watcher > IP flow verify : VM = vm-web1, Direction = Inbound, Protocol = TCP, Local = 10.1.1.4:22, Remote = 192.168.10.7:50000. Résultat attendu : Access denied, règle Deny-SSH-large. Corrige la priorité de la règle Allow à 105 et recommence : Access allowed.',
      'vm-web1 > Networking > Effective security rules : repère les six règles par défaut et tes règles.'
    ],
    cli: `# 0) Prérequis : VNet, subnets et deux VM (sans IP publique)
az group create -n rg-lab-nsg -l westeurope
az network vnet create -g rg-lab-nsg -n vnet-boutique --address-prefixes 10.1.0.0/16 --subnet-name snet-web --subnet-prefixes 10.1.1.0/24
az network vnet subnet create -g rg-lab-nsg --vnet-name vnet-boutique -n snet-data --address-prefixes 10.1.2.0/24
az vm create -g rg-lab-nsg -n vm-web1 --image Ubuntu2204 --size Standard_B1s --vnet-name vnet-boutique --subnet snet-web --public-ip-address "" --nsg "" --admin-username azureuser --generate-ssh-keys
az vm create -g rg-lab-nsg -n vm-sql --image Ubuntu2204 --size Standard_B1s --vnet-name vnet-boutique --subnet snet-data --public-ip-address "" --nsg "" --admin-username azureuser --generate-ssh-keys
# 1) Deux groupes de sécurité applicatifs (étiquettes de rôle)
az network asg create -g rg-lab-nsg -n asg-web
az network asg create -g rg-lab-nsg -n asg-sql
# Rattacher les NIC aux ASG
az network nic ip-config update -g rg-lab-nsg --nic-name vm-web1VMNic -n ipconfigvm-web1 --application-security-groups asg-web
az network nic ip-config update -g rg-lab-nsg --nic-name vm-sqlVMNic -n ipconfigvm-sql --application-security-groups asg-sql
# 2) Un NSG
az network nsg create -g rg-lab-nsg -n nsg-web
# 3) Règle 100 : Allow HTTPS depuis Internet vers asg-web
az network nsg rule create -g rg-lab-nsg --nsg-name nsg-web -n Allow-HTTPS --priority 100 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes Internet --destination-asgs asg-web --destination-port-ranges 443
# 4) Règle 110 : Deny SSH depuis 192.168.0.0/16 (règle trop large)
az network nsg rule create -g rg-lab-nsg --nsg-name nsg-web -n Deny-SSH-large --priority 110 --direction Inbound --access Deny --protocol Tcp --source-address-prefixes 192.168.0.0/16 --destination-address-prefixes '*' --destination-port-ranges 22
# 5) Règle 105 : Allow SSH depuis le bureau, lue AVANT la 110
az network nsg rule create -g rg-lab-nsg --nsg-name nsg-web -n Allow-SSH-bureau --priority 105 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes 192.168.10.0/24 --destination-address-prefixes '*' --destination-port-ranges 22
# 6) Associer le NSG au subnet
az network vnet subnet update -g rg-lab-nsg --vnet-name vnet-boutique -n snet-web --network-security-group nsg-web
# 7) Demander à Network Watcher qui décide pour ce paquet
az network watcher test-ip-flow -g rg-lab-nsg --vm vm-web1 --direction Inbound --protocol TCP --local 10.1.1.4:22 --remote 192.168.10.7:50000
# 8) Voir les règles effectives de la NIC
az network nic list-effective-nsg -g rg-lab-nsg -n vm-web1VMNic`,
    cleanup: 'az group delete -n rg-lab-nsg --yes --no-wait',
    ref: ref.lab4
  },
  links: [
    { t: 'Microsoft Learn — Groupes de sécurité réseau', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/network-security-groups-overview' },
    { t: 'Microsoft Learn — Application Security Groups', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/application-security-groups' },
    { t: 'Microsoft Learn — Service tags', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/service-tags-overview' },
    { t: 'Microsoft Learn — IP flow verify', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/ip-flow-verify-overview' }
  ],
  flashcards: [
    { q: 'Où s’associe un NSG ?', a: 'À un subnet et/ou à une NIC, jamais directement à une VM.' },
    { q: 'Quelle plage de priorité pour les règles personnalisées ?', a: '100 à 4096.' },
    { q: 'Quelle règle gagne si deux règles correspondent ?', a: 'Celle dont le numéro de priorité est le plus petit.' },
    { q: 'Ordre d’évaluation entrant ?', a: 'NSG du subnet, puis NSG de la NIC.' },
    { q: 'Ordre d’évaluation sortant ?', a: 'NSG de la NIC, puis NSG du subnet.' },
    { q: 'Si le NSG du subnet autorise mais celui de la NIC refuse ?', a: 'Refusé : les deux doivent autoriser.' },
    { q: 'Que fait DenyAllInBound (65500) ?', a: 'Refuse tout le trafic entrant qu’aucune règle plus prioritaire n’autorise.' },
    { q: 'Que fait AllowVnetInBound (65000) ?', a: 'Autorise le trafic venant du VNet et des réseaux reliés vers le VNet.' },
    { q: 'À quoi sert AllowAzureLoadBalancerInBound (65001) ?', a: 'Laisse passer les sondes de santé du Load Balancer.' },
    { q: 'Comment bloquer ce que permet une règle par défaut ?', a: 'Ajouter une règle Deny avec un numéro de priorité plus petit.' },
    { q: 'Qu’est-ce qu’un service tag ?', a: 'Un nom qui représente un groupe d’adresses IP d’un service Azure, tenu à jour par Microsoft.' },
    { q: 'Qu’est-ce qu’un ASG ?', a: 'Un groupe de NIC par rôle, utilisable comme source ou destination dans une règle.' }
  ]
};

module.exports = lesson('vn-03', base, [
  S('Un NSG contient une règle 200 Allow TCP 22 depuis Internet et une règle 150 Deny TCP 22 depuis Internet. Un visiteur d’Internet tente de se connecter en SSH (port 22). Que se passe-t-il ?', ['Il est autorisé : la règle Allow a le plus grand numéro', 'Il est refusé : la règle 150 est lue avant la 200', 'Il est autorisé : Allow l’emporte toujours sur Deny', 'Les deux règles s’annulent et la règle par défaut décide'], 1, 'Le plus petit numéro de priorité est lu en premier et on s’arrête à la première correspondance. La règle 150 (Deny) correspond donc le paquet est refusé, et la 200 n’est jamais lue. Il n’y a pas de règle « Allow l’emporte toujours » : seul le numéro compte.'),
  S('Un NSG est associé au subnet et un autre à la NIC. Un paquet entre depuis Internet. Dans quel ordre les NSG sont-ils évalués ?', ['NIC puis subnet', 'Subnet puis NIC', 'Les deux en même temps, le plus permissif gagne', 'Seul le NSG du subnet est évalué'], 1, 'En entrée, le NSG du subnet est évalué d’abord, puis celui de la NIC. Les deux doivent autoriser le trafic. En sortie, l’ordre est inversé (NIC puis subnet).'),
  S('Un NSG n’a aucune règle personnalisée. Une VM du VNet tente de se connecter au port 3389 d’une autre VM du même VNet. Que se passe-t-il ?', ['Refusé par DenyAllInBound', 'Autorisé par AllowVnetInBound', 'Refusé par AllowInternetOutBound', 'Autorisé seulement si les deux VM ont une IP publique'], 1, 'La règle par défaut AllowVnetInBound (65000) autorise le trafic venant du VNet vers le VNet, sur tous les ports. Elle est lue avant DenyAllInBound (65500). Une IP publique n’a aucun rôle dans un trafic interne au VNet.'),
  S('Your company must allow web servers to reach the database servers on port 1433. Servers are added and removed often. You need to minimize rule maintenance. What should you use in the NSG rule?', ['Les adresses IP des serveurs web comme source', 'Un ASG pour les serveurs web et un ASG pour les bases', 'Le service tag Internet', 'Une règle par serveur'], 1, 'Un ASG regroupe les NIC par rôle : la règle « asg-web vers asg-sql sur 1433 » reste identique quand une VM arrive ou part, il suffit de rattacher ou détacher sa NIC. Des adresses ou une règle par serveur obligent à modifier le NSG à chaque changement. Le tag Internet désigne les adresses publiques, pas tes serveurs.'),
  S('Tu dois autoriser vm-sql à envoyer des données vers Azure Storage, tout en refusant les autres sorties vers Internet. Quelle approche écris-tu ?', ['Un Allow vers le service tag Storage avec un numéro plus petit qu’un Deny vers Internet', 'Un Deny vers Internet avec un numéro plus petit que le Allow vers Storage', 'Supprimer la règle AllowInternetOutBound', 'Modifier AllowInternetOutBound en Deny'], 0, 'Il faut lire le Allow Storage avant le Deny Internet : numéro plus petit pour le Allow. Le tag Internet couvre toutes les adresses publiques hors du VNet, y compris celles des services Azure : le stockage <code>stboutique.blob.core.windows.net</code> est joint par une adresse publique, donc concerné par un Deny Internet. Lu en premier, ce Deny bloquerait donc aussi Storage. Les règles par défaut ne peuvent être ni supprimées ni modifiées.'),
  M('Quelles deux affirmations sur les NSG sont vraies ? (Choisis 2 réponses)', ['Ils sont stateful', 'Ils s’associent directement à une VM', 'Les priorités personnalisées vont de 100 à 4096', 'Les règles par défaut peuvent être supprimées'], [0, 2], 'Un NSG est stateful (la réponse à un flux autorisé passe seule) et ses règles personnalisées ont une priorité de 100 à 4096. Il s’associe à un subnet ou à une NIC, pas à une VM, et les règles par défaut ne peuvent pas être supprimées.'),
  S('Un utilisateur du bureau (192.168.10.7) ne peut pas se connecter en SSH à vm-web1. Quel outil te dit quelle règle NSG bloque ce flux ?', ['IP flow verify', 'Un service tag', 'Un ASG', 'Une route table'], 0, 'IP flow verify, dans Network Watcher, indique si le flux est autorisé ou refusé et nomme la règle responsable. Un service tag et un ASG servent à écrire des règles, pas à les diagnostiquer. Une route table gère le chemin des paquets, pas leur filtrage.'),
  Y('Your company has nsg-web with the rules 100 Allow TCP 443 depuis Internet, 110 Deny TCP 22 depuis 192.168.0.0/16, 120 Allow TCP 22 depuis 192.168.10.0/24. Évalue chaque énoncé.', ['Un paquet de 192.168.10.7 vers le port 22 est refusé', 'Un paquet d’Internet vers 443 en TCP est autorisé', 'Un paquet d’Internet vers 443 en UDP est autorisé'], [true, true, false], 'Premier : la règle 110 correspond avant la 120 (192.168.10.7 est dans 192.168.0.0/16), donc refusé. Deuxième : la règle 100 correspond, autorisé. Troisième : la règle 100 vise TCP seulement ; l’UDP tombe sur DenyAllInBound, refusé.'),
  O('Place dans l’ordre les étapes pour autoriser le web vers la base sur 1433 avec des ASG.', ['Créer asg-web et asg-sql', 'Rattacher les NIC des VM à leur ASG', 'Créer la règle Allow asg-web vers asg-sql sur 1433', 'Associer le NSG au subnet de la base'], 'Les ASG doivent exister avant de pouvoir y rattacher des NIC et avant d’être utilisés dans une règle. On écrit ensuite la règle dans le NSG, puis on associe le NSG au subnet pour qu’il s’applique.')
]);

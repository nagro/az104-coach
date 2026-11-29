const { svg, T, R, L, A } = require('./h');

// Schéma 1 : le domaine de Contoso Cotonou
let ou = '';
const ous = [
  [25, 'OU Ventes', 'Awa', 'PC-V01'],
  [227, 'OU Compta', 'Koffi', 'PC-C01'],
  [429, 'OU IT', 'Sika', 'PC-I01'],
];
for (const [x, n, u, pc] of ous) {
  ou += R(x, 150, 186, 140, 'box2') + T(x + 93, 172, n, 't tb tc')
    + R(x + 10, 184, 166, 44, 'box') + T(x + 93, 202, 'fiche utilisateur', 'ts tc') + T(x + 93, 219, u, 't tc')
    + R(x + 10, 238, 166, 44, 'box') + T(x + 93, 256, 'fiche ordinateur', 'ts tc') + T(x + 93, 273, pc, 't tc')
    + L(320, 104, x + 93, 150, 'dash');
}
const svg1 = svg(310, 'Le domaine corp.contoso.com : deux contrôleurs de domaine qui se copient l’annuaire, et trois OU contenant des fiches',
  R(8, 6, 624, 298, 'dash', 14) + T(20, 26, 'Domaine corp.contoso.com (Contoso Cotonou)', 't tb')
  + R(90, 38, 200, 54, 'id') + T(190, 60, 'DC01', 't tb tc') + T(190, 78, 'contrôleur de domaine', 'ts tc')
  + R(350, 38, 200, 54, 'id') + T(450, 60, 'DC02', 't tb tc') + T(450, 78, 'contrôleur de domaine', 'ts tc')
  + A(290, 58, 350, 58) + A(350, 72, 290, 72) + T(320, 36, 'copie', 'ts tc')
  + T(320, 120, 'L’annuaire (les fiches) est rangé dans des OU', 'ts tc')
  + ou);

// Schéma 2 : Kerberos
const svg2 = svg(330, 'Ouverture de session Kerberos : un badge du jour puis un ticket par service',
  R(20, 12, 120, 44, 'cp') + T(80, 39, 'PC d’Awa', 't tb tc')
  + R(250, 12, 140, 44, 'id') + T(320, 33, 'Guichet (KDC)', 't tb tc') + T(320, 48, 'sur le contrôleur DC01', 'ts tc')
  + R(500, 12, 120, 44, 'st') + T(560, 39, 'SRV-FICHIERS', 't tb tc')
  + L(80, 56, 80, 316, 'dash') + L(320, 56, 320, 316, 'dash') + L(560, 56, 560, 316, 'dash')
  + A(80, 100, 320, 100) + T(200, 92, '1. Je suis Awa (preuve)', 'ts tc')
  + A(320, 142, 80, 142) + T(200, 134, '2. Badge du jour (TGT)', 'ts tc')
  + A(80, 188, 320, 188) + T(200, 180, '3. Badge + je veux SRV-FICHIERS', 'ts tc')
  + A(320, 230, 80, 230) + T(200, 222, '4. Ticket pour SRV-FICHIERS', 'ts tc')
  + A(80, 280, 560, 280) + T(430, 272, '5. Je montre le ticket : accès accordé', 'ts tc'));

// Schéma 3 : forêt
const svg3 = svg(300, 'Une forêt contenant deux domaines et une approbation créée à la main vers une seconde forêt',
  R(10, 8, 400, 284, 'dash', 14) + T(24, 28, 'Forêt de Contoso', 't tb')
  + R(110, 50, 190, 46, 'id') + T(205, 70, 'contoso.com', 't tb tc') + T(205, 86, 'premier domaine (la racine)', 'ts tc')
  + L(205, 96, 205, 158) + R(110, 158, 190, 46, 'box2') + T(205, 178, 'cotonou.contoso.com', 't tc') + T(205, 194, 'domaine enfant (agence)', 'ts tc')
  + T(205, 232, 'Approbations automatiques à l’intérieur', 'ts tc') + T(205, 252, 'La forêt est la frontière de sécurité', 'ts tc')
  + R(450, 50, 170, 56, 'cp') + T(535, 72, 'fabrikam.com', 't tb tc') + T(535, 90, 'Forêt de la société rachetée', 'ts tc')
  + A(410, 150, 535, 106) + A(535, 106, 410, 160) + T(500, 150, 'approbation', 'ts tc') + T(500, 190, 'créée à la main', 'ts tc'));

module.exports = {
  id: 'idf-01',
  title: 'Active Directory (AD DS) expliqué',
  minutes: 45,
  hook: 'Contoso Cotonou est une entreprise de 50 employés avec 50 PC. Question 1 : comment chaque employé peut-il s’asseoir devant n’importe lequel des 50 PC et se connecter avec le même nom et le même mot de passe ? Question 2 : comment l’administrateur interdit-il les clés USB sur tous les PC de la comptabilité sans passer dans les bureaux un par un ? Active Directory est la réponse de Microsoft à ces deux questions. Dans cette leçon, on part du problème et on ajoute les pièces une par une, avec la même entreprise du début à la fin.',
  objectives: [
    'Expliquer le problème que résout Active Directory : un seul compte utilisable sur tous les PC',
    'Définir, dans l’ordre : annuaire, objet, domaine, contrôleur de domaine, OU, groupe, GPO',
    'Raconter une ouverture de session Kerberos avec l’image du guichet, du badge et des tickets',
    'Dire à quoi servent LDAP, le DNS, la forêt et l’approbation, sans les retenir par cœur',
    'Savoir ce qui est indispensable pour l’AZ-104 : ce qu’est AD DS et en quoi il diffère d’Entra ID',
  ],
  sections: [
    { callout: 'recap', html: `<strong>Avant de commencer.</strong> Tu as besoin de quatre idées du module réseau :<ul>
<li><strong>DNS</strong> : l’annuaire des noms d’Internet. On lui donne un nom (<code>corp.contoso.com</code>), il répond par une adresse IP.</li>
<li><strong>Port</strong> : le numéro de la « porte » d’un service sur une machine. Une machine peut offrir plusieurs services, chacun derrière son numéro.</li>
<li><strong>Pare-feu</strong> : le vigile qui laisse passer ou bloque le trafic selon l’adresse et le port.</li>
<li><strong>TLS</strong> : le chiffrement d’une connexion, pour qu’une personne qui écoute le réseau ne puisse pas lire ce qui passe. C’est le cadenas que tu vois dans la barre d’adresse du navigateur.</li></ul>
<p>Rien d’autre n’est supposé connu : tout le vocabulaire Microsoft est expliqué ici.</p>` },
    { h: 'Ce qui est indispensable, ce qui est de la culture', html: `<p>Cette leçon contient beaucoup de vocabulaire. Avant de plonger, voici ce qui compte pour l’examen.</p>
<ul><li><strong>Indispensable pour l’AZ-104 :</strong> savoir ce qu’est Active Directory (AD DS) : le système d’identité des PC Windows d’une entreprise, installé sur site, avec ses utilisateurs, ses groupes et ses règles. Et savoir en quoi il est <em>différent</em> d’Entra ID (le système d’identité du cloud, leçon suivante).</li>
<li><strong>Utile à comprendre, à ne pas apprendre par cœur :</strong> le système de connexion par tickets, la manière d’interroger la liste centrale et le regroupement de plusieurs domaines. L’examen les cite rarement. Ils sont expliqués, avec leurs noms, pour que le tout te paraisse logique.</li></ul>
<p>Les passages concernés sont marqués <span class='hl'>culture générale</span>.</p>` },
    { h: 'Le problème : 50 employés, 50 PC', html: `<p>Un <strong>PC Windows</strong> sort d’usine avec sa propre petite liste de comptes, enregistrée à l’intérieur du PC. On l’appelle la liste des <strong>comptes locaux</strong>. Un compte local n’existe que sur ce PC : le PC voisin ne le connaît pas.</p>
<p>Chez Contoso Cotonou, Awa travaille aux Ventes. Elle veut pouvoir utiliser n’importe lequel des 50 PC (aujourd’hui le sien, demain celui d’un collègue absent). Avec des comptes locaux, l’administrateur doit créer le compte d’Awa <strong>sur chacun des 50 PC</strong>.</p>
<p>Calcule : 50 employés × 50 PC = <strong>2 500 comptes</strong> à créer. Quand Awa change son mot de passe, il y a 50 mots de passe à modifier, un PC après l’autre. Quand un employé quitte l’entreprise, il faut penser à le supprimer des 50 PC, sinon il garde un accès.</p>
<p>Ce n’est pas tenable. La solution : <strong>une seule liste de comptes, gardée à un seul endroit</strong>, que les 50 PC consultent chaque fois que quelqu’un se connecte. Awa a un seul compte, un seul mot de passe, valable partout.</p>` },
    { try: { q: `<p>Chez Contoso Cotonou, 10 nouveaux employés arrivent et les 50 PC utilisent des comptes locaux. Combien de comptes faut-il créer au total pour que chaque nouveau puisse utiliser n’importe quel PC ?</p>`, a: `<p>10 employés × 50 PC = <strong>500 comptes</strong>. Chaque compte doit être créé séparément sur chaque PC, parce qu’un compte local n’existe que sur son PC. Avec une liste centrale, il faudrait créer 10 comptes, une seule fois.</p>` } },
    { h: 'L’annuaire : la liste centrale', html: `<p><strong>Le problème :</strong> il faut un endroit unique où sont écrits tous les comptes.</p>
<p><strong>L’image :</strong> le registre de l’accueil d’un grand immeuble. Une personne, une fiche : nom, étage, service. Tout le monde consulte le même registre. L’analogie s’arrête là : ce registre est une base de données informatique, que les machines interrogent en une fraction de seconde.</p>
<p><strong>Définition : un <span class='hl'>annuaire</span> (<em>directory</em>) est une base de données qui contient une fiche pour chaque personne, chaque ordinateur et chaque groupe de l’entreprise.</strong></p>
<p>Chaque fiche s’appelle un <strong>objet</strong>. Il existe plusieurs types d’objets :</p>
<ul><li>l’<strong>objet utilisateur</strong> : la fiche d’Awa (son nom, son mot de passe, son service) ;</li>
<li>l’<strong>objet ordinateur</strong> : la fiche du PC <code>PC-V01</code> ;</li>
<li>l’<strong>objet groupe</strong> : une liste de personnes (on y revient plus bas).</li></ul>
<p><strong>Exemple :</strong> la fiche utilisateur d’Awa contient son nom de connexion, par exemple <code>awa@corp.contoso.com</code>. Ce format, qui ressemble à une adresse e-mail, s’appelle l’<strong>UPN</strong> (<em>User Principal Name</em>, « nom principal d’utilisateur »). Quand Awa se connecte, elle tape son UPN et son mot de passe ; le PC va lire la fiche dans l’annuaire pour vérifier.</p>
<p><strong>Piège :</strong> ne confonds pas « annuaire » (la base de fiches) et « domaine » (la zone administrée qui utilise cette base). On les distingue juste après.</p>` },
    { try: { q: `<p>Dans l’annuaire de Contoso, quelles fiches (objets) sont indispensables pour qu’Awa puisse se connecter au PC PC-V01 ? Et quelle fiche s’ajoute si l’on veut lui donner accès à des dossiers partagés ?</p>`, a: `<p>Il y a la fiche <strong>utilisateur</strong> d’Awa (son nom et son mot de passe), la fiche <strong>ordinateur</strong> de PC-V01, et si l’on veut lui donner des accès, la fiche <strong>groupe</strong> à laquelle elle appartient. Pour la simple connexion, les deux premières suffisent.</p>` } },
    { h: 'Le domaine et le contrôleur de domaine', html: `<p><strong>Le problème :</strong> il faut savoir <em>quels PC</em> utilisent cet annuaire, et <em>quel serveur</em> détient l’annuaire.</p>
<p>Un <strong>serveur</strong> est un ordinateur dont le travail est de rendre un service aux autres ordinateurs (ici : répondre « oui, Awa est bien Awa »). Il fonctionne avec une version de Windows spéciale, <strong>Windows Server</strong>.</p>
<p><strong>L’image :</strong> un immeuble de bureaux. Tous les bureaux de l’immeuble utilisent le même registre d’accueil et suivent le même règlement. L’analogie s’arrête là : un domaine n’est pas un lieu physique, c’est une frontière administrative.</p>
<p><strong>Définition : un <span class='hl'>domaine</span> est un groupe de PC, d’utilisateurs et de serveurs gérés ensemble, qui partagent le même annuaire et les mêmes règles. Il porte un nom DNS, par exemple <code>corp.contoso.com</code>.</strong></p>
<p><strong>Définition : un <span class='hl'>contrôleur de domaine</span> (<em>domain controller</em>, abrégé <strong>DC</strong>) est un serveur Windows qui garde une copie de l’annuaire et répond aux demandes de connexion.</strong></p>
<p>On installe au moins <strong>deux</strong> contrôleurs de domaine. Si l’un tombe en panne, l’autre répond. Ils se <strong>répliquent</strong> : cela veut dire qu’ils se recopient mutuellement chaque modification, pour que les deux aient toujours la même copie.</p>
<p><strong>Exemple déroulé : joindre un PC au domaine.</strong></p>
<ol><li>L’administrateur de Contoso va sur le PC <code>PC-V01</code> et demande « joindre le domaine <code>corp.contoso.com</code> ».</li>
<li>Le PC demande au DNS (rappel : l’annuaire des noms) : « où est le contrôleur de domaine de corp.contoso.com ? » Le DNS répond avec l’adresse de DC01. <strong>Sans DNS qui fonctionne, cette étape échoue.</strong></li>
<li>Le PC contacte DC01 ; l’administrateur donne un compte autorisé à ajouter des PC.</li>
<li>DC01 crée une fiche ordinateur « PC-V01 » dans l’annuaire. On dit que le PC est <strong>joint au domaine</strong> : il fait désormais confiance au DC pour dire qui est qui.</li>
<li>À partir de là, Awa peut taper son UPN sur ce PC, et le PC interroge le DC.</li></ol>
<p><strong>Erreur fréquente :</strong> croire qu’un seul DC suffit. Si l’unique DC tombe en panne, plus personne ne peut se connecter.</p>` },
    { try: { q: `<p>DC01 tombe en panne un lundi matin. Chez Contoso, il y a aussi DC02. Les employés peuvent-ils se connecter ? Pourquoi ?</p>`, a: `<p>Oui. DC02 contient une copie identique de l’annuaire, parce que les deux contrôleurs se répliquent (se recopient les changements). Il répond donc aux connexions. Si Contoso n’avait eu que DC01, personne n’aurait pu se connecter.</p>` } },
    { h: 'OU : ranger les fiches dans des dossiers', html: `<p><strong>Le problème :</strong> avec 50 fiches utilisateur et 50 fiches ordinateur mélangées, on ne s’y retrouve pas. Et on voudra appliquer des règles différentes à la comptabilité et aux ventes.</p>
<p><strong>L’image :</strong> des dossiers dans une armoire, un par service. L’analogie s’arrête là : un dossier informatique sert aussi à <em>appliquer des règles</em> à ce qu’il contient.</p>
<p><strong>Définition : une <span class='hl'>OU</span> (<em>Organizational Unit</em>, « unité d’organisation ») est un dossier de l’annuaire dans lequel on range des objets.</strong></p>
<p><strong>Exemple :</strong> Contoso crée trois OU : <code>Ventes</code>, <code>Compta</code> et <code>IT</code>. Il range la fiche d’Awa et celle de PC-V01 dans l’OU Ventes ; celles de Koffi et PC-C01 dans Compta ; celles de Sika et PC-I01 dans IT.</p>
<p>Une OU sert à trois choses : <strong>ranger</strong> ; <strong>appliquer des règles</strong> à tout son contenu (des paquets de réglages appelés GPO, expliqués plus bas) ; <strong>déléguer</strong>, c’est-à-dire autoriser quelqu’un (par exemple le support) à gérer uniquement cette OU, sans lui donner les clés de tout le domaine. Un objet est dans <strong>une seule OU</strong> à la fois, comme un papier n’est que dans un seul dossier.</p>` },
    { h: 'Schéma : le domaine de Contoso Cotonou', svg: svg1, caption: 'Lis de haut en bas : en haut, les deux contrôleurs de domaine qui se copient l’annuaire. En dessous, l’annuaire est rangé en trois OU ; chaque OU contient une fiche utilisateur et une fiche ordinateur.' },
    { try: { q: `<p>Koffi, de la Compta, est muté aux Ventes. Que fait l’administrateur dans l’annuaire ?</p>`, a: `<p>Il <strong>déplace la fiche de Koffi</strong> de l’OU Compta vers l’OU Ventes. Un objet est dans une seule OU : la fiche quitte l’ancienne et rejoint la nouvelle. Les règles liées à l’OU Ventes s’appliqueront alors à Koffi.</p>` } },
    { h: 'Groupes : donner des droits à plusieurs personnes', html: `<p><strong>Le problème :</strong> le dossier partagé « Factures » ne doit être lisible que par la comptabilité. On ne veut pas régler les droits personne par personne, ni PC par PC.</p>
<p>Un <strong>droit</strong> (ou <strong>permission</strong>) est l’autorisation de faire une action sur une ressource : lire un dossier partagé, modifier un fichier, utiliser une imprimante.</p>
<p><strong>L’image :</strong> la liste d’invités à l’entrée d’une salle : on donne le droit d’entrer à la liste, pas à chaque personne séparément. L’analogie s’arrête là : une personne peut figurer sur plusieurs listes.</p>
<p><strong>Définition : un <span class='hl'>groupe</span> est une liste d’utilisateurs (ou d’autres groupes) à qui l’on donne des droits en une seule fois.</strong></p>
<p><strong>Exemple déroulé :</strong></p>
<ol><li>L’administrateur crée le groupe <code>G-Compta-Lecture</code> et y met Koffi et deux collègues.</li>
<li>Il dit au dossier « Factures » : « le groupe G-Compta-Lecture peut lire ».</li>
<li>Une nouvelle comptable arrive : il l’ajoute au groupe. Elle accède aussitôt au dossier, sans toucher au dossier lui-même.</li></ol>
<p>Lis ce tableau ligne par ligne : à gauche, la question ; au milieu, la réponse pour une OU ; à droite, la réponse pour un groupe.</p>
<table><thead><tr><th>Question</th><th>OU</th><th>Groupe</th></tr></thead><tbody>
<tr><td>À quoi ça sert ?</td><td>Ranger, appliquer des règles, déléguer</td><td>Donner des droits</td></tr>
<tr><td>Combien par objet ?</td><td>Un objet dans une seule OU</td><td>Un objet dans plusieurs groupes</td></tr>
<tr><td>Peut-on lui donner un droit d’accès ?</td><td>Non</td><td>Oui</td></tr></tbody></table>
<p>Il existe deux types de groupe : le groupe de <strong>sécurité</strong> peut recevoir des droits ; le groupe de <strong>distribution</strong> sert seulement à écrire à tout le monde d’un coup (liste de diffusion e-mail) et ne reçoit jamais de droit.</p>` },
    { try: { q: `<p>Sika (IT) doit lire le dossier « Factures » en plus de son travail. Faut-il le déplacer dans l’OU Compta ?</p>`, a: `<p>Non. Une OU ne donne pas de droit d’accès, et le déplacer changerait les règles qui s’appliquent à lui. Il suffit de l’<strong>ajouter au groupe de sécurité G-Compta-Lecture</strong> : il reste dans l’OU IT et lit le dossier.</p>` } },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> seul un groupe de <strong>sécurité</strong> reçoit des droits. Un groupe de distribution ne sert qu’à l’e-mail. Et retiens la phrase « une OU ne donne aucun droit : elle range et elle porte des règles ».` },
    { h: 'GPO : une règle pour tous les PC d’un coup', html: `<p><strong>Le deuxième problème :</strong> l’administrateur veut bloquer les clés USB sur les PC de la comptabilité, parce que des données financières ne doivent pas sortir sur une clé. Il y a 10 PC en Compta. Passer sur chaque PC est long, et on oublie toujours un PC.</p>
<p><strong>L’image :</strong> le règlement intérieur affiché à chaque étage d’un immeuble. On écrit les règles une fois, tout le monde sur l’étage les suit. L’analogie s’arrête là : ici, le règlement s’applique tout seul, sans que personne n’ait à le lire.</p>
<p><strong>Définition : une <span class='hl'>GPO</span> (<em>Group Policy Object</em>, « objet de stratégie de groupe ») est un paquet de réglages Windows qu’on <em>lie</em> à une OU (ou au domaine entier) : tous les PC et utilisateurs de cette OU les appliquent automatiquement.</strong></p>
<p><strong>Exemple déroulé :</strong></p>
<ol><li>L’administrateur crée la GPO « Bloquer les clés USB » (un réglage : « refuser les périphériques de stockage amovibles »).</li>
<li>Il la <strong>lie à l’OU Compta</strong>. Il ne la lie pas à l’OU Ventes.</li>
<li>Koffi allume PC-C01. Au démarrage, le PC demande à DC01 : « quelles règles s’appliquent à moi ? » DC01 voit que PC-C01 est dans l’OU Compta et répond : « bloque les clés USB ».</li>
<li>Koffi branche une clé USB : refusée.</li>
<li>Awa branche une clé sur PC-V01 (OU Ventes) : acceptée. La GPO n’est pas liée à son OU.</li>
<li>Les PC redemandent les règles toutes les 90 minutes environ : une modification de la GPO atteint tous les PC dans l’heure et demie.</li></ol>
<p>Autres exemples de réglages : mot de passe de 12 caractères minimum, écran verrouillé après 5 minutes, lecteur réseau ajouté automatiquement, logiciel installé.</p>
<p>Si deux règles se contredisent, celle liée <strong>le plus près de l’objet</strong> (l’OU) l’emporte sur celle du domaine entier.</p>
<p><strong>Erreur fréquente :</strong> lier la GPO à un groupe. On la lie à une OU (ou au domaine), pas à un groupe.</p>` },
    { try: { q: `<p>Contoso veut que tous les PC des Ventes verrouillent l’écran après 5 minutes, et seulement eux. Que crée l’administrateur, et où l’attache-t-il ?</p>`, a: `<p>Il crée une <strong>GPO</strong> avec le réglage « verrouillage après 5 minutes » et la <strong>lie à l’OU Ventes</strong>. Les PC de l’OU Ventes l’appliquent ; ceux de Compta et d’IT ne sont pas concernés.</p>` } },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> les OU et les GPO sont des notions d’AD DS. Microsoft Entra ID, le système d’identité du cloud Microsoft que tu découvres à la leçon suivante, n’a ni OU ni GPO. Si une question demande d’appliquer une stratégie de groupe à des PC d’un réseau d’entreprise, la réponse est AD DS.` },
    { h: 'Kerberos : le guichet, le badge et les tickets (culture générale)', html: `<p><span class='hl'>Culture générale</span> : tu n’as pas besoin de retenir les détails. L’idée générale aide à comprendre pourquoi on ne retape pas son mot de passe toute la journée.</p>
<p><strong>Le problème :</strong> Awa se connecte le matin. Ensuite, elle ouvre un dossier sur le serveur de fichiers <code>SRV-FICHIERS</code>, puis une imprimante. Chaque service doit vérifier qui elle est. Elle n’a pas envie de retaper son mot de passe à chaque fois, et on ne veut pas que son mot de passe voyage vers chaque serveur.</p>
<p><strong>L’image :</strong> l’accueil d’un grand immeuble. Tu montres ta carte d’identité à un guichet, une seule fois. On te remet un <strong>badge du jour</strong>. Ensuite, devant chaque salle, tu montres ton badge au guichet, qui te remet un <strong>ticket pour cette salle précise</strong>. Tu présentes le ticket à la porte. Ta carte d’identité (ton mot de passe) ne sort qu’une fois.</p>
<p><strong>Définition : <span class='hl'>Kerberos</span> est le système de connexion d’AD DS qui fonctionne comme ce guichet : il délivre un badge, puis des tickets.</strong> Un <strong>ticket</strong> est un petit justificatif numérique, valable un temps limité, qui prouve que le guichet a vérifié ton identité.</p>
<p>Le guichet s’appelle le <strong>KDC</strong> (<em>Key Distribution Center</em>) et tourne sur chaque contrôleur de domaine. Le badge du jour s’appelle le <strong>TGT</strong> (<em>Ticket-Granting Ticket</em>, « ticket qui donne droit à d’autres tickets »), valable une dizaine d’heures.</p>
<p><strong>Exemple déroulé (suis les flèches du schéma) :</strong></p>
<ol><li><strong>Étape 1.</strong> Awa tape son identifiant et son mot de passe sur son PC. Le PC prouve son identité au guichet de DC01.</li>
<li><strong>Étape 2.</strong> Le guichet la reconnaît (il a sa fiche) et renvoie le <strong>badge du jour (TGT)</strong>.</li>
<li><strong>Étape 3.</strong> Awa ouvre un dossier sur SRV-FICHIERS. Son PC retourne au guichet avec le badge : « je veux accéder à SRV-FICHIERS ».</li>
<li><strong>Étape 4.</strong> Le guichet renvoie un <strong>ticket pour SRV-FICHIERS</strong>.</li>
<li><strong>Étape 5.</strong> Le PC montre ce ticket à SRV-FICHIERS, qui laisse entrer. Pour l’imprimante, les étapes 3, 4 et 5 (demander un ticket, le recevoir, le montrer) recommencent, sans retaper le mot de passe.</li></ol>
<p>Cette connexion unique, valable pour tous les services de l’entreprise, s’appelle le <strong>SSO</strong> (<em>Single Sign-On</em>, « connexion unique »).</p>
<p>Kerberos utilise le port <strong>88</strong> (rappel : le numéro de porte du service). Il existe aussi un ancien système, <strong>NTLM</strong>, que Windows utilise quand Kerberos n’est pas possible (anciennes applications). Il est moins sûr : on le désactive dès que possible.</p>` },
    { h: 'Schéma : une ouverture de session Kerberos', svg: svg2, caption: 'Lis de haut en bas, une flèche par étape. À gauche le PC d’Awa, au milieu le guichet (KDC), à droite le serveur de fichiers. Les étapes 1 et 2 donnent le badge du jour ; 3 et 4 donnent un ticket pour un service ; 5 montre le ticket au service.' },
    { try: { q: `<p>Pourquoi Awa n’a-t-elle pas à retaper son mot de passe quand elle ouvre l’imprimante après le serveur de fichiers ?</p>`, a: `<p>Parce qu’elle possède déjà son <strong>badge du jour (TGT)</strong>, obtenu à la connexion du matin. Pour chaque nouveau service, son PC présente ce badge au guichet (KDC), qui répond avec un ticket pour ce service. Le mot de passe n’est utilisé qu’une fois, au début.</p>` } },
    { h: 'LDAP et DNS : interroger et trouver (culture générale)', html: `<p><span class='hl'>Culture générale</span>.</p>
<p><strong>Le problème :</strong> parfois, un logiciel doit <em>poser une question à l’annuaire</em> : « donne-moi tous les utilisateurs de l’OU Ventes ». Il lui faut un langage commun.</p>
<p><strong>Définition : <span class='hl'>LDAP</span> (<em>Lightweight Directory Access Protocol</em>) est le langage standard pour interroger un annuaire.</strong> C’est comme demander au bibliothécaire « tous les livres de tel auteur ». Il utilise le port <strong>389</strong>. Sa version chiffrée, <strong>LDAPS</strong>, utilise le port <strong>636</strong> : les échanges sont protégés contre quelqu’un qui écouterait le réseau (rappel : TLS, vu en fin de module réseau, est le chiffrement des échanges).</p>
<p>Le <strong>DNS</strong> (rappel) a un rôle clé : c’est lui qui permet aux PC de trouver les contrôleurs de domaine. Sans DNS correct, un PC ne trouve pas DC01, ne peut pas rejoindre le domaine, et personne ne peut se connecter. Un contrôleur de domaine est presque toujours aussi serveur DNS.</p>` },
    { callout: 'tip', html: `<strong>Mémo des ports :</strong> <span class='mono'>88</span> = Kerberos, <span class='mono'>389</span> = LDAP, <span class='mono'>636</span> = LDAP chiffré. Si le pare-feu bloque ces ports entre un PC et son contrôleur de domaine, la connexion au domaine échoue.` },
    { try: { q: `<p>Un nouveau PC ne trouve pas le domaine corp.contoso.com, alors que DC01 et DC02 fonctionnent. Quel service vérifier en premier, et pourquoi ?</p>`, a: `<p>Le <strong>DNS</strong>. Le PC demande au DNS où se trouve le contrôleur de domaine ; si le DNS ne répond pas correctement, le PC ne sait pas où aller, même si les DC sont allumés.</p>` } },
    { h: 'Forêt et approbation (culture générale)', html: `<p><span class='hl'>Culture générale</span>.</p>
<p><strong>Le problème :</strong> Contoso rachète Fabrikam, une autre société de Cotonou qui a déjà son propre annuaire. Les employés de Fabrikam doivent pouvoir ouvrir quelques dossiers de Contoso, sans tout fusionner.</p>
<p>D’abord, un domaine peut avoir des <strong>domaines enfants</strong> : Contoso crée <code>cotonou.contoso.com</code> pour son agence, sous <code>contoso.com</code>.</p>
<p><strong>Définition : une <span class='hl'>forêt</span> est l’ensemble des domaines qui partagent la même structure de base et s’administrent ensemble.</strong> Ici, <code>contoso.com</code> et <code>cotonou.contoso.com</code> forment une forêt. Les domaines d’une même forêt se font confiance automatiquement.</p>
<p>La forêt est la <strong>frontière de sécurité</strong> d’AD : pour séparer réellement deux organisations, on les met dans deux forêts distinctes.</p>
<p><strong>Définition : une <span class='hl'>approbation</span> (<em>trust</em>) est une relation de confiance entre deux domaines ou deux forêts : les comptes de l’un peuvent recevoir des droits dans l’autre.</strong> Entre la forêt de Contoso et celle de Fabrikam, l’administrateur crée l’approbation à la main. Les employés de Fabrikam peuvent alors être ajoutés à un groupe de Contoso, sans que Contoso recrée leurs comptes.</p>` },
    { h: 'Schéma : forêt et approbation', svg: svg3, caption: 'À gauche, la forêt de Contoso avec un domaine et son enfant ; à l’intérieur, la confiance est automatique. À droite, la forêt de Fabrikam : la double flèche est l’approbation, créée à la main entre deux forêts.' },
    { try: { q: `<p>Contoso et Fabrikam sont deux forêts. Les employés de Fabrikam peuvent-ils recevoir des droits sur un dossier de Contoso sans approbation ?</p>`, a: `<p>Non. Deux forêts sont séparées par défaut : leurs comptes s’ignorent. Il faut qu’un administrateur crée une <strong>approbation</strong> entre elles. Une fois créée, les comptes de Fabrikam peuvent recevoir des droits chez Contoso.</p>` } },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> tu n’as probablement jamais eu besoin de ça, car IAM d’AWS gère les droits sur les services cloud, pas la connexion de PC Windows. AWS propose <em>AWS Managed Microsoft AD</em>, qui est un vrai Active Directory hébergé par AWS. AD DS sert au monde Windows classique : postes et serveurs d’une entreprise.` },
    { callout: 'retain', html: `<ul><li>Un <strong>annuaire</strong> est une base de fiches (objets) : utilisateurs, ordinateurs, groupes. AD DS est l’annuaire des PC Windows d’une entreprise.</li>
<li>Un <strong>domaine</strong> est servi par des <strong>contrôleurs de domaine</strong>, qui se recopient l’annuaire. On en met au moins deux.</li>
<li>Une <strong>OU</strong> est un dossier : elle range, porte des règles (GPO) et permet de déléguer. Un <strong>groupe</strong> donne des droits. Seul un groupe de sécurité reçoit des droits.</li>
<li>Une <strong>GPO</strong> applique des réglages à tous les PC d’une OU, automatiquement.</li>
<li><strong>Kerberos</strong> : un guichet donne un badge du jour, puis un ticket par service. Un mot de passe, une fois par jour.</li>
<li>Le <strong>DNS</strong> est indispensable : il permet de trouver les contrôleurs de domaine.</li>
<li>Pour l’examen : sache dire ce qu’est AD DS et en quoi il diffère d’Entra ID (suite de la formation).</li></ul>` },
  ],
  awsBridge: 'AWS IAM gère qui peut appeler quelles API du cloud ; il ne connecte pas des utilisateurs à des PC Windows. AD DS est une brique du monde « entreprise » : annuaire, tickets Kerberos et GPO, conçue pour des postes et serveurs Windows dans un réseau. Côté AWS, le plus proche est AWS Managed Microsoft AD (un vrai AD DS hébergé). Côté Azure, l’équivalent cloud moderne est Microsoft Entra ID (leçon suivante) : il complète AD DS et ne le remplace pas.',
  keyPoints: [
    'AD DS = annuaire + connexion centralisée + GPO pour les PC Windows d’une organisation : un compte, tous les PC.',
    'Un domaine (corp.contoso.com) est servi par des contrôleurs de domaine qui se répliquent ; la forêt est la frontière de sécurité.',
    'OU = dossier pour ranger, porter des GPO et déléguer (un objet dans une seule OU) ; groupe = droits (un objet dans plusieurs groupes).',
    'Groupe de sécurité = reçoit des droits ; groupe de distribution = e-mail uniquement.',
    'Une GPO liée à une OU s’applique automatiquement à tous les PC et utilisateurs de l’OU.',
    'Kerberos (port 88) : le KDC du DC délivre un TGT (badge du jour) puis un ticket par service.',
    'LDAP (389, ou 636 en chiffré) interroge l’annuaire ; le DNS est indispensable pour trouver les DC.',
  ],
  glossary: [
    { term: 'Compte local', def: 'Compte qui n’existe que dans un seul PC ; les autres PC ne le connaissent pas.' },
    { term: 'Serveur', def: 'Ordinateur dont le travail est de rendre un service aux autres ordinateurs.' },
    { term: 'Windows Server', def: 'Version de Windows conçue pour les serveurs.' },
    { term: 'Annuaire (directory)', def: 'Base de données contenant une fiche pour chaque utilisateur, ordinateur et groupe.' },
    { term: 'Objet', def: 'Une fiche de l’annuaire : un utilisateur, un ordinateur, un groupe…' },
    { term: 'AD DS', def: 'Active Directory Domain Services : le rôle Windows Server qui fournit l’annuaire, la connexion centralisée et les GPO.' },
    { term: 'UPN', def: 'User Principal Name : nom de connexion qui ressemble à une adresse e-mail (awa@corp.contoso.com).' },
    { term: 'Domaine', def: 'Groupe de PC, utilisateurs et serveurs gérés ensemble, avec le même annuaire et les mêmes règles, nommé par un nom DNS.' },
    { term: 'DC', def: 'Domain Controller (contrôleur de domaine) : serveur qui garde une copie de l’annuaire et répond aux connexions.' },
    { term: 'Réplication', def: 'Copie automatique des modifications d’un contrôleur de domaine vers les autres.' },
    { term: 'PC joint au domaine', def: 'PC qui a une fiche ordinateur dans l’annuaire et fait confiance au contrôleur de domaine pour authentifier.' },
    { term: 'OU', def: 'Organizational Unit : dossier de l’annuaire pour ranger les objets, porter des GPO et déléguer.' },
    { term: 'Délégation', def: 'Autoriser quelqu’un à gérer seulement une partie de l’annuaire, par exemple une OU.' },
    { term: 'Droit (permission)', def: 'Autorisation de faire une action sur une ressource : lire, modifier, utiliser.' },
    { term: 'Groupe (sécurité / distribution)', def: 'Liste d’utilisateurs. Sécurité : reçoit des droits. Distribution : liste e-mail uniquement.' },
    { term: 'GPO', def: 'Group Policy Object : paquet de réglages Windows lié à une OU ou au domaine, appliqué automatiquement.' },
    { term: 'Kerberos', def: 'Système de connexion d’AD DS par tickets, comme un guichet qui donne un badge puis des tickets (port 88).' },
    { term: 'Ticket', def: 'Justificatif numérique à durée limitée prouvant que l’identité a été vérifiée.' },
    { term: 'KDC / TGT', def: 'KDC : le guichet de Kerberos, sur chaque DC. TGT : le badge du jour qui permet de demander des tickets de service.' },
    { term: 'SSO', def: 'Single Sign-On : une seule connexion donne accès à plusieurs services.' },
    { term: 'NTLM', def: 'Ancien système de connexion Windows, moins sûr, utilisé quand Kerberos n’est pas possible.' },
    { term: 'LDAP / LDAPS', def: 'Langage standard pour interroger un annuaire (port 389), version chiffrée sur le port 636.' },
    { term: 'Forêt', def: 'Ensemble de domaines qui partagent la même structure et s’administrent ensemble ; frontière de sécurité d’AD.' },
    { term: 'Domaine enfant', def: 'Domaine placé sous un autre, par ex. cotonou.contoso.com sous contoso.com.' },
    { term: 'Approbation (trust)', def: 'Relation de confiance entre deux domaines ou forêts : les comptes de l’un reçoivent des droits dans l’autre.' },
  ],
  lab: {
    title: 'Dessine le domaine de Contoso Cotonou (exercice papier)',
    goal: 'Fixer le vocabulaire en modélisant l’entreprise fictive.',
    cost: 'Papier',
    steps: [
      'Sur une feuille, dessine le domaine corp.contoso.com avec deux contrôleurs de domaine DC01 et DC02, et une flèche de réplication entre eux.',
      'Dessine trois OU (Ventes, Compta, IT) ; place dans chacune un utilisateur et un PC.',
      'Crée deux groupes de sécurité (G-Compta-Lecture, G-Ventes-CRM) et note leurs membres ; un utilisateur doit être dans deux groupes.',
      'Choisis une GPO (par exemple bloquer les clés USB) et écris sur quelle OU tu la lies, et quels PC elle touche.',
      'Trace les cinq flèches d’une connexion Kerberos d’Awa vers un serveur de fichiers, sans regarder le schéma.',
      'Écris de mémoire les ports 88, 389 et 636 et ce que chacun fait.',
    ],
  },
  links: [
    { t: 'Microsoft Learn — Présentation d’Active Directory Domain Services', u: 'https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview' },
    { t: 'Microsoft Learn — Vue d’ensemble de l’authentification Kerberos', u: 'https://learn.microsoft.com/fr-fr/windows-server/security/kerberos/kerberos-authentication-overview' },
    { t: 'Microsoft Learn — Vue d’ensemble de la stratégie de groupe', u: 'https://learn.microsoft.com/fr-fr/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh831791(v=ws.11)' },
  ],
  flashcards: [
    { q: 'Quel problème résout Active Directory ?', a: 'Un seul compte, centralisé, utilisable sur tous les PC de l’entreprise, avec des règles communes.' },
    { q: 'Qu’est-ce qu’un annuaire ?', a: 'Une base de données avec une fiche (objet) par utilisateur, ordinateur et groupe.' },
    { q: 'Qu’est-ce qu’un contrôleur de domaine (DC) ?', a: 'Un serveur Windows qui garde une copie de l’annuaire et répond aux connexions. On en met au moins deux.' },
    { q: 'Qu’est-ce qu’un domaine ?', a: 'Un groupe de PC, utilisateurs et serveurs gérés ensemble, avec le même annuaire, nommé par un nom DNS.' },
    { q: 'Différence entre OU et groupe ?', a: 'OU : ranger, porter des GPO, déléguer (une seule par objet). Groupe : donner des droits (plusieurs possibles).' },
    { q: 'Groupe de sécurité ou de distribution : lequel reçoit des droits ?', a: 'Le groupe de sécurité. Le groupe de distribution sert seulement à l’e-mail.' },
    { q: 'Que fait une GPO ?', a: 'Applique automatiquement des réglages à tous les PC et utilisateurs d’une OU (ou du domaine) à laquelle elle est liée.' },
    { q: 'Comment fonctionne Kerberos en une phrase ?', a: 'Un guichet (KDC) donne un badge du jour (TGT), puis un ticket pour chaque service demandé.' },
    { q: 'Port de Kerberos ?', a: '88.' },
    { q: 'À quoi sert LDAP, et quels ports ?', a: 'À interroger l’annuaire. Port 389, et 636 pour la version chiffrée (LDAPS).' },
    { q: 'Pourquoi le DNS est-il indispensable à AD ?', a: 'Les PC l’utilisent pour trouver les contrôleurs de domaine.' },
    { q: 'La forêt, c’est quoi ?', a: 'L’ensemble des domaines qui s’administrent ensemble ; c’est la frontière de sécurité d’AD.' },
  ],
  quiz: [
    { id: 'idf-01-q1', type: 'single', q: 'Your company has an on-premises Windows network with 800 computers. You need a single set of user accounts that can sign in to any of the computers. What should you deploy?', choices: ['Active Directory Domain Services', 'A web server', 'A print server', 'A backup server'], answer: 0, explain: 'AD DS garde l’annuaire central des comptes et authentifie les connexions sur tous les PC du domaine. Un serveur web, d’impression ou de sauvegarde ne gère pas les comptes.' },
    { id: 'idf-01-q2', type: 'single', q: 'You need to enforce a screen lock after 5 minutes on all computers of the Sales department. The computer accounts are in an OU named Sales. What should you use?', choices: ['A distribution group', 'A GPO linked to the Sales OU', 'A trust relationship', 'An LDAP query'], answer: 1, explain: 'Une GPO liée à l’OU Sales s’applique à tous les PC et utilisateurs de l’OU. Un groupe de distribution sert à l’e-mail, une approbation relie des domaines ou forêts, et LDAP interroge l’annuaire sans rien configurer.' },
    { id: 'idf-01-q3', type: 'single', q: 'Which port does the Kerberos authentication system use?', choices: ['389', '636', '88', '443'], answer: 2, explain: 'Kerberos utilise le port 88. 389 est LDAP, 636 est LDAPS (LDAP chiffré). 443 est le port du web chiffré, sans rapport avec Kerberos.' },
    { id: 'idf-01-q4', type: 'single', q: 'Domain-joined computers cannot locate any domain controller, although the domain controllers are running. Which service should you check first?', choices: ['DNS', 'The screen saver settings', 'The printer queue', 'The backup schedule'], answer: 0, explain: 'Les PC trouvent les contrôleurs de domaine en interrogeant le DNS. Si le DNS ne répond pas correctement, les PC ne savent pas où aller, même si les DC fonctionnent. Les autres options n’ont aucun rôle là-dedans.' },
    { id: 'idf-01-q5', type: 'single', q: 'Which element is the security boundary in Active Directory?', choices: ['An OU', 'A group', 'A forest', 'A GPO'], answer: 2, explain: 'La forêt est la frontière de sécurité. Une OU range et porte des GPO, un groupe donne des droits, une GPO applique des réglages : aucun n’est une frontière de sécurité.' },
    { id: 'idf-01-q6', type: 'multi', q: 'Which two statements about a domain controller are true? (Choisis 2 réponses)', choices: ['It holds a copy of the directory', 'It answers sign-in requests', 'It is the PC that each employee uses', 'A domain must have exactly one per PC'], answer: [0, 1], explain: 'Un contrôleur de domaine garde une copie de l’annuaire et répond aux connexions. Ce n’est pas le PC de l’employé, et il n’y en a pas un par PC : on en met au moins deux pour tout le domaine.' },
    { id: 'idf-01-q7', type: 'yesno', q: 'Your company has an Active Directory domain named corp.contoso.com. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['A user object can be in only one OU at a time.', 'A distribution group can be used to grant permissions on a shared folder.', 'A user can be a member of several security groups.'], answer: [true, false, true], explain: 'Un objet est rangé dans une seule OU (un papier dans un seul dossier) mais peut appartenir à plusieurs groupes. Un groupe de distribution ne reçoit jamais de droits : il faut un groupe de sécurité.' },
    { id: 'idf-01-q8', type: 'order', q: 'Dans quel ordre se déroule l’accès d’un utilisateur à un serveur de fichiers avec Kerberos ?', items: ['L’utilisateur prouve son identité au guichet (KDC)', 'Le guichet renvoie un TGT (badge du jour)', 'Le PC présente le TGT et demande un ticket pour le serveur de fichiers', 'Le PC présente le ticket de service au serveur de fichiers'], explain: 'On prouve d’abord son identité pour obtenir le badge (TGT), puis on échange le badge contre un ticket pour le service voulu, puis on montre ce ticket au serveur. Le mot de passe ne sert qu’au début.' },
    { id: 'idf-01-q9', type: 'single', q: 'Contoso acquires Fabrikam, which has its own Active Directory forest. Fabrikam users must be granted access to Contoso resources without recreating their accounts. What should you create?', choices: ['A new OU in the Contoso domain', 'A trust between the two forests', 'A distribution group', 'A GPO linked to the domain'], answer: 1, explain: 'Une approbation (trust) permet aux comptes d’une forêt de recevoir des droits dans l’autre. Une OU range des objets de Contoso, un groupe de distribution ne sert qu’à l’e-mail, une GPO applique des réglages.' },
    { id: 'idf-01-q10', type: 'single', q: 'Which protocol, using port 636, is the encrypted version of the language used to query a directory?', choices: ['LDAPS', 'Kerberos', 'DNS', 'NTLM'], answer: 0, explain: 'LDAPS est la version chiffrée de LDAP, sur le port 636. Kerberos utilise le port 88 pour des tickets, le DNS sert à trouver les noms, NTLM est un ancien système de connexion.' },
  ],
};

const { svg, T, R, L, A } = require('./h');

// Schéma 1 : un domaine
let ou = '';
const ous = [
  [25, 'OU Ventes', 'Awa', 'PC-V01', 'GPO : verrouillage 5 min'],
  [227, 'OU Compta', 'Koffi', 'PC-C01', 'GPO : pas de clé USB'],
  [429, 'OU IT', 'Sika', 'PC-I01', 'GPO : PowerShell autorisé'],
];
for (const [x, n, u, pc, g] of ous) {
  ou += R(x, 130, 186, 165, 'box2') + T(x + 93, 152, n, 't tb tc')
    + R(x + 10, 164, 80, 32, 'box') + T(x + 50, 185, u, 'ts tc')
    + R(x + 96, 164, 80, 32, 'box') + T(x + 136, 185, pc, 'ts tc')
    + R(x + 10, 206, 166, 28, 'box') + T(x + 93, 224, 'PC joint au domaine', 'ts tc')
    + R(x + 10, 246, 166, 38, 'warn') + T(x + 93, 262, 'GPO liée à l’OU', 'ts tc') + T(x + 93, 277, g, 'ts tc')
    + A(320, 92, x + 93, 130, 'dash');
}
const svg1 = svg(310, 'Un domaine Active Directory avec son contrôleur de domaine, trois OU, des utilisateurs, des PC et des GPO',
  R(8, 6, 624, 300, 'dash', 14) + T(20, 24, 'Domaine corp.contoso.com', 't tb')
  + R(220, 32, 200, 60, 'id') + T(320, 54, 'DC01 (contrôleur de domaine)', 't tb tc') + T(320, 72, 'annuaire + KDC + DNS', 'ts tc') + T(320, 86, 'ports 389, 636, 88', 'ts tc')
  + ou);

// Schéma 2 : Kerberos
const svg2 = svg(330, 'Ouverture de session Kerberos avec TGT et ticket de service',
  R(20, 12, 120, 44, 'cp') + T(80, 39, 'PC d’Awa', 't tb tc')
  + R(250, 12, 140, 44, 'id') + T(320, 33, 'DC = KDC', 't tb tc') + T(320, 48, 'Key Distribution Center', 'ts tc')
  + R(500, 12, 120, 44, 'st') + T(560, 39, 'Serveur fichiers', 't tb tc')
  + L(80, 56, 80, 316, 'dash') + L(320, 56, 320, 316, 'dash') + L(560, 56, 560, 316, 'dash')
  + A(80, 100, 320, 100) + T(200, 92, '1. Je suis Awa (preuve par mot de passe)', 'ts tc')
  + A(320, 142, 80, 142) + T(200, 134, '2. TGT (ticket-roi, ~10 h)', 'ts tc')
  + A(80, 188, 320, 188) + T(200, 180, '3. TGT + je veux « SRV-FICHIERS »', 'ts tc')
  + A(320, 230, 80, 230) + T(200, 222, '4. Ticket de service', 'ts tc')
  + A(80, 280, 560, 280, 'arrow') + T(430, 272, '5. Ticket de service : accès accordé', 'ts tc'));

// Schéma 3 : forêt
const svg3 = svg(300, 'Une forêt avec deux arbres et un trust vers une seconde forêt',
  R(10, 8, 400, 284, 'dash', 14) + T(24, 28, 'Forêt A', 't tb')
  + R(40, 50, 150, 46, 'id') + T(115, 70, 'contoso.com', 't tb tc') + T(115, 86, 'racine de la forêt', 'ts tc')
  + L(115, 96, 115, 158) + R(40, 158, 150, 46, 'box2') + T(115, 178, 'emea.contoso.com', 't tc') + T(115, 194, 'domaine enfant', 'ts tc')
  + R(230, 50, 150, 46, 'id') + T(305, 70, 'fabrikam.com', 't tb tc') + T(305, 86, 'racine d’un 2e arbre', 'ts tc')
  + A(190, 73, 230, 73) + A(230, 80, 190, 80)
  + T(210, 118, 'trust transitif', 'ts tc')
  + T(210, 250, 'Domaine = limite de réplication', 'ts tc') + T(210, 270, 'Forêt = limite de sécurité', 'ts tc')
  + R(450, 50, 170, 46, 'cp') + T(535, 70, 'partner.net', 't tb tc') + T(535, 86, 'Forêt B (autre société)', 'ts tc')
  + A(380, 160, 450, 160) + A(450, 168, 380, 168) + T(415, 150, 'forest trust', 'ts tc') + T(415, 190, 'créé à la main', 'ts tc'));

module.exports = {
  id: 'idf-01',
  title: 'Active Directory (AD DS) expliqué',
  minutes: 30,
  hook: 'Imagine un immeuble de bureaux de 500 personnes. À l’accueil, un grand annuaire liste tout le monde (nom, étage, service) et un service de badges décide qui ouvre quelle porte. Active Directory, c’est exactement ça pour un réseau de PC Windows : un annuaire central des comptes et des machines, plus un service qui vérifie les identités. Sans lui, tu devrais créer le compte d’Awa sur chacun des 500 PC, un par un.',
  objectives: [
    'Expliquer le problème que résout Active Directory (un compte, tous les PC)',
    'Définir domaine, contrôleur de domaine (DC), objet, OU, GPO, forêt et trust',
    'Distinguer une OU d’un groupe, et un groupe de sécurité d’un groupe de distribution',
    'Décrire l’ouverture de session Kerberos (TGT, ticket de service) et situer NTLM, LDAP et DNS',
    'Retenir les ports 389, 636 et 88',
  ],
  sections: [
    { h: 'Le problème : un compte, mille PC', html: `<p>Au départ, chaque PC Windows a sa <strong>base de comptes locale</strong>. Si Awa travaille dans une entreprise de 500 PC, il faudrait créer son compte sur chaque machine, et changer son mot de passe 500 fois. Impossible à gérer, impossible à sécuriser.</p>
<p><strong>Active Directory Domain Services (AD DS)</strong> est un service de Windows Server qui centralise tout :</p>
<ul><li>un <strong>annuaire</strong> (une base de données) : qui sont les utilisateurs, les groupes, les ordinateurs ;</li><li>un <strong>service d’authentification</strong> : prouver qu’on est bien Awa, une seule fois, sur n’importe quel PC de l’entreprise ;</li><li>un <strong>moyen de configurer</strong> tous les PC d’un coup (les GPO).</li></ul>
<p>Analogie : l’annuaire de l’immeuble = la base AD ; le service de badges = l’authentification Kerberos ; le règlement intérieur affiché à chaque étage = les GPO.</p>` },
    { h: 'Les briques : annuaire, domaine, contrôleur de domaine', html: `<table><thead><tr><th>Terme</th><th>C’est quoi, concrètement</th></tr></thead><tbody>
<tr><td><strong>Annuaire</strong> (directory)</td><td>La base de données (fichier <code>NTDS.dit</code>) qui stocke les <em>objets</em></td></tr>
<tr><td><strong>Domaine</strong></td><td>Une zone administrative avec un nom DNS, par ex. <code>corp.contoso.com</code>. Tous les comptes du domaine partagent la même base et les mêmes règles</td></tr>
<tr><td><strong>Contrôleur de domaine (DC)</strong></td><td>Un serveur Windows qui héberge une copie de l’annuaire et répond aux demandes de connexion. On en met au moins deux, qui se répliquent entre eux</td></tr>
<tr><td><strong>Objets</strong></td><td>Les fiches de l’annuaire : <em>users</em> (comptes), <em>groups</em>, <em>computers</em> (les PC joints au domaine), imprimantes…</td></tr>
<tr><td><strong>Joindre un PC au domaine</strong></td><td>Le PC reçoit un compte ordinateur et fait confiance au DC pour authentifier les utilisateurs</td></tr></tbody></table>
<p>Chaque objet a un identifiant unique, le <strong>SID</strong> (Security Identifier, ex. <code>S-1-5-21-…-1104</code>), et un nom de connexion moderne, le <strong>UPN</strong> (User Principal Name, ex. <code>awa@corp.contoso.com</code>, qui ressemble à une adresse e-mail). L’ancien format est <code>CORP\\awa</code>.</p>` },
    { h: 'Schéma : un domaine avec son DC, ses OU et ses PC', svg: svg1, caption: 'Le DC détient l’annuaire. Les objets sont rangés dans des OU ; une GPO liée à une OU s’applique aux utilisateurs et PC qu’elle contient.' },
    { h: 'OU, groupes : ne pas les confondre', html: `<p>Une <strong>OU (Organizational Unit, unité d’organisation)</strong> est un <em>dossier</em> dans l’annuaire. Elle sert à (1) ranger les objets, (2) y <strong>lier des GPO</strong>, (3) <strong>déléguer</strong> l’administration (« le support peut réinitialiser les mots de passe de l’OU Ventes »). Un objet est dans <strong>une seule</strong> OU.</p>
<p>Un <strong>groupe</strong> sert à <strong>donner des permissions</strong> (accès à un dossier partagé, à une imprimante). Un objet peut appartenir à <strong>plusieurs</strong> groupes, et les groupes peuvent contenir d’autres groupes.</p>
<table><thead><tr><th></th><th>OU</th><th>Groupe</th></tr></thead><tbody>
<tr><td>Rôle</td><td>Organiser, appliquer des GPO, déléguer</td><td>Attribuer des permissions</td></tr>
<tr><td>Appartenance</td><td>Un objet dans une seule OU</td><td>Un objet dans plusieurs groupes</td></tr>
<tr><td>Cible d’une permission ?</td><td>Non</td><td>Oui</td></tr></tbody></table>
<p><strong>Types de groupe :</strong> un groupe de <strong>sécurité</strong> peut recevoir des permissions (et servir aussi à l’e-mail) ; un groupe de <strong>distribution</strong> ne sert qu’aux listes de diffusion e-mail, jamais aux droits.</p>
<p><strong>Étendues (scopes) en une phrase :</strong> <em>Domaine local</em> = pour donner des droits sur des ressources du domaine ; <em>Global</em> = pour regrouper des utilisateurs du domaine ; <em>Universel</em> = pour regrouper des objets de plusieurs domaines de la forêt.</p>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> les termes OU et GPO n’existent <strong>pas</strong> dans Microsoft Entra ID. Si une question demande d’appliquer une stratégie de groupe à des PC, la réponse est AD DS (ou Intune pour des appareils cloud), pas Entra ID seul. À l’inverse, retiens la distinction « sécurité vs distribution » : seul le groupe de sécurité reçoit des droits.` },
    { h: 'Les GPO : configurer mille PC en un clic', html: `<p>Une <strong>GPO (Group Policy Object, stratégie de groupe)</strong> est un paquet de réglages Windows : mot de passe de 12 caractères minimum, écran verrouillé après 5 minutes, lecteur réseau mappé, USB bloqué, logiciel installé…</p>
<p>On la <strong>lie</strong> à un site, au domaine ou à une <strong>OU</strong>. Les PC et utilisateurs concernés l’appliquent au démarrage ou à la connexion, puis toutes les ~90 minutes. Les GPO s’appliquent dans l’ordre <strong>L</strong>ocal → <strong>S</strong>ite → <strong>D</strong>omaine → <strong>O</strong>U (le dernier gagne en cas de conflit, c’est le « LSDOU »). Retiens simplement : plus la GPO est proche de l’objet (OU), plus elle est prioritaire.</p>` },
    { h: 'Schéma : forêt, arbre, trust', svg: svg3, caption: 'Une forêt = un ou plusieurs domaines qui partagent le même annuaire de base. Un arbre = domaines qui partagent un espace de noms DNS continu.' , },
    { h: 'Forêt, arbre et trusts', html: `<p>Une <strong>forêt</strong> est le conteneur de plus haut niveau : un ou plusieurs domaines qui partagent le même schéma et le même catalogue global. C’est la vraie <strong>limite de sécurité</strong>. Un <strong>arbre</strong> est un groupe de domaines avec un nom DNS contigu (<code>contoso.com</code> → <code>emea.contoso.com</code>). Un deuxième arbre dans la même forêt aurait un autre nom (<code>fabrikam.com</code>).</p>
<p>Un <strong>trust (approbation)</strong> est une relation de confiance entre deux domaines ou forêts : les comptes de l’un peuvent recevoir des droits dans l’autre. Dans une forêt, les trusts sont <strong>automatiques et transitifs</strong>. Entre deux forêts (rachat d’une société, partenaire), un administrateur crée un <strong>forest trust</strong> à la main.</p>` },
    { h: 'Comment on s’authentifie : Kerberos, NTLM, LDAP, DNS', html: `<ul>
<li><strong>Kerberos</strong> (port <span class='mono'>88</span>) : protocole principal. Le mot de passe ne circule jamais ; on échange des <strong>tickets</strong> délivrés par le <strong>KDC (Key Distribution Center)</strong>, un service qui tourne sur chaque DC.</li>
<li><strong>NTLM</strong> : ancien protocole « défi-réponse », utilisé en repli (accès par adresse IP, applis anciennes). Moins sûr : à désactiver quand c’est possible.</li>
<li><strong>LDAP</strong> (Lightweight Directory Access Protocol) : le langage pour <em>interroger</em> l’annuaire (« donne-moi tous les utilisateurs de l’OU Ventes »). Port <span class='mono'>389</span> ; <strong>LDAPS</strong> (chiffré) port <span class='mono'>636</span>.</li>
<li><strong>DNS</strong> : <strong>indispensable</strong>. Les PC trouvent les DC grâce à des enregistrements DNS spéciaux (SRV). Pas de DNS correct = pas de jonction au domaine, pas de connexion. Un DC est presque toujours aussi serveur DNS.</li></ul>` },
    { h: 'Schéma : une ouverture de session Kerberos', svg: svg2, caption: 'Awa prouve son identité une seule fois pour obtenir un TGT, puis le TGT sert à demander un ticket pour chaque service.' },
    { callout: 'tip', html: `<strong>Image du badge :</strong> à l’accueil (KDC) tu montres ta carte d’identité et on te donne un <strong>badge journalier (TGT, Ticket-Granting Ticket)</strong>. Ensuite, à chaque porte (serveur de fichiers, imprimante), tu montres ce badge au service de sécurité qui te remet un <strong>ticket pour cette porte</strong>. Tu n’as plus jamais à ressortir ta carte d’identité (ton mot de passe) de la journée : c’est le <strong>SSO</strong> (Single Sign-On) de l’entreprise.` },
    { callout: 'tip', html: `<strong>Mémo ports :</strong> <span class='mono'>88</span> = Kerberos (« 88 = les tickets »), <span class='mono'>389</span> = LDAP, <span class='mono'>636</span> = LDAP chiffré (SSL), <span class='mono'>53</span> = DNS. Si un pare-feu bloque ces ports entre un PC et son DC, la connexion au domaine échoue.` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> il n’y a pas d’équivalent « natif » dans EC2 : AWS propose <em>AWS Managed Microsoft AD</em> (un vrai AD DS managé). IAM d’AWS gère des permissions sur des API cloud, pas des PC Windows ni des GPO. AD DS, c’est de l’identité pour le <strong>monde Windows classique (serveurs, postes)</strong>.` },
  ],
  awsBridge: 'AWS IAM gère qui peut appeler quelles API cloud ; il ne connecte pas des utilisateurs à des PC Windows. AD DS, lui, est une brique du monde « entreprise » : annuaire + Kerberos + GPO, fait pour des postes et serveurs Windows dans un réseau. Côté AWS, le plus proche est AWS Managed Microsoft AD (un vrai AD DS hébergé) ou Simple AD / AD Connector. Pour Azure, tu verras que l’équivalent cloud moderne est Microsoft Entra ID (leçon suivante), mais il ne remplace pas AD DS : il le complète.',
  keyPoints: [
    'AD DS = annuaire + authentification + GPO pour les PC Windows d’une organisation : un compte, tous les PC.',
    'Un domaine (corp.contoso.com) est servi par des contrôleurs de domaine (DC) qui se répliquent ; la forêt est la vraie limite de sécurité.',
    'OU = dossier pour ranger, lier des GPO et déléguer (un objet dans une seule OU) ; groupe = permissions (un objet dans plusieurs groupes).',
    'Groupe de sécurité = reçoit des droits ; groupe de distribution = e-mail uniquement.',
    'Kerberos (port 88) : le KDC du DC délivre un TGT puis des tickets de service ; NTLM est l’ancien repli.',
    'LDAP = interroger l’annuaire (389, ou 636 en chiffré) ; DNS est indispensable pour trouver les DC.',
    'Pas d’OU ni de GPO dans Entra ID : ces notions sont propres à AD DS.',
  ],
  glossary: [
    { term: 'AD DS', def: 'Active Directory Domain Services : le rôle Windows Server qui fournit annuaire, authentification et GPO.' },
    { term: 'DC', def: 'Domain Controller (contrôleur de domaine) : serveur qui héberge une copie de l’annuaire et authentifie les connexions.' },
    { term: 'Domaine', def: 'Zone administrative AD avec un nom DNS (corp.contoso.com), une base de comptes et des règles communes.' },
    { term: 'Forêt', def: 'Ensemble de domaines partageant schéma et catalogue global ; limite de sécurité d’AD.' },
    { term: 'OU', def: 'Organizational Unit : dossier de l’annuaire pour ranger les objets, lier des GPO, déléguer.' },
    { term: 'GPO', def: 'Group Policy Object : jeu de réglages appliqué automatiquement aux PC et utilisateurs d’un site, domaine ou OU.' },
    { term: 'SID / UPN', def: 'SID : identifiant unique de sécurité d’un objet. UPN : nom de connexion type awa@corp.contoso.com.' },
    { term: 'Kerberos / KDC', def: 'Protocole d’authentification par tickets (port 88) ; le KDC (Key Distribution Center) est le service du DC qui les délivre.' },
    { term: 'NTLM', def: 'Ancien protocole d’authentification défi-réponse, gardé pour compatibilité, moins sûr que Kerberos.' },
    { term: 'LDAP', def: 'Lightweight Directory Access Protocol : protocole d’interrogation de l’annuaire (389, 636 en LDAPS).' },
  ],
  lab: {
    title: 'Dessine ton domaine (exercice papier)',
    goal: 'Fixer le vocabulaire en modélisant l’entreprise fictive Contoso Bénin.',
    cost: 'Papier',
    steps: [
      'Sur une feuille, dessine le domaine corp.contoso.com avec 2 DC (DC01 et DC02).',
      'Crée 3 OU : Ventes, Compta, IT ; place dans chacune 2 utilisateurs et 1 PC.',
      'Crée 2 groupes de sécurité (G-Compta-Lecture, G-Ventes-CRM) et note quels utilisateurs en sont membres ; un utilisateur doit être dans 2 groupes.',
      'Choisis une GPO (ex. écran verrouillé en 5 min) et indique sur quelle OU tu la lies.',
      'Trace les 5 flèches d’une connexion Kerberos de ton utilisateur vers un serveur de fichiers, sans regarder le schéma.',
      'Écris de mémoire les ports 88, 389, 636 et ce que chacun fait.',
    ],
  },
  links: [
    { t: 'Microsoft Learn — Présentation d’Active Directory Domain Services', u: 'https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview' },
    { t: 'Microsoft Learn — Vue d’ensemble de l’authentification Kerberos', u: 'https://learn.microsoft.com/fr-fr/windows-server/security/kerberos/kerberos-authentication-overview' },
    { t: 'Microsoft Learn — Vue d’ensemble de la stratégie de groupe', u: 'https://learn.microsoft.com/fr-fr/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh831791(v=ws.11)' },
  ],
  flashcards: [
    { q: 'Quel problème résout Active Directory ?', a: 'Un seul compte centralisé utilisable sur tous les PC et serveurs de l’entreprise, avec des règles communes.' },
    { q: 'Qu’est-ce qu’un contrôleur de domaine (DC) ?', a: 'Un serveur Windows qui héberge une copie de l’annuaire AD et authentifie les connexions.' },
    { q: 'Qu’est-ce qu’un domaine AD ?', a: 'Une zone administrative avec un nom DNS (ex. corp.contoso.com), une base de comptes et des règles communes.' },
    { q: 'Différence OU / groupe ?', a: 'OU : ranger, lier des GPO, déléguer (1 seule OU par objet). Groupe : donner des permissions (plusieurs groupes possibles).' },
    { q: 'Groupe de sécurité vs distribution ?', a: 'Sécurité : reçoit des permissions. Distribution : listes e-mail seulement.' },
    { q: 'Que fait une GPO ?', a: 'Applique automatiquement des réglages à des PC/utilisateurs, liée à un site, un domaine ou une OU.' },
    { q: 'Forêt vs domaine : qui est la limite de sécurité ?', a: 'La forêt. Le domaine est la limite de réplication/administration.' },
    { q: 'Que fait le KDC dans Kerberos ?', a: 'Il délivre le TGT puis les tickets de service ; il tourne sur chaque DC.' },
    { q: 'Port de Kerberos ?', a: '88.' },
    { q: 'Ports de LDAP et LDAPS ?', a: '389 (LDAP) et 636 (LDAPS chiffré).' },
    { q: 'Pourquoi le DNS est-il indispensable à AD ?', a: 'Les clients localisent les DC via des enregistrements SRV dans le DNS.' },
    { q: 'Est-ce qu’Entra ID a des OU et des GPO ?', a: 'Non. Ce sont des notions d’AD DS (Entra ID utilise des administrative units et Intune).' },
  ],
  quiz: [
    { id: 'idf-01-q1', type: 'single', q: 'Your company has an on-premises Windows network with 800 computers. You need a single set of user accounts that can sign in to any of the computers. Which server role should you deploy?', choices: ['Active Directory Domain Services', 'Hyper-V', 'Web Server (IIS)', 'DHCP Server'], answer: 0, explain: 'AD DS centralise les comptes et l’authentification. Hyper-V virtualise, IIS sert des sites web, DHCP distribue des adresses IP : aucun ne gère les comptes.' },
    { id: 'idf-01-q2', type: 'single', q: 'You need to enforce a screen lock after 5 minutes on all computers of the Sales department. The computer accounts are in an OU named Sales. What should you use?', choices: ['A distribution group', 'A GPO linked to the Sales OU', 'A trust relationship', 'An LDAP query'], answer: 1, explain: 'Une GPO liée à l’OU Sales s’applique à tous les objets de l’OU. Un groupe de distribution ne sert qu’à l’e-mail ; un trust relie des domaines ; LDAP interroge l’annuaire mais ne configure rien.' },
    { id: 'idf-01-q3', type: 'single', q: 'Which port is used by the Kerberos authentication protocol?', choices: ['389', '636', '88', '443'], answer: 2, explain: 'Kerberos = 88. 389 est LDAP, 636 LDAPS, 443 HTTPS.' },
    { id: 'idf-01-q4', type: 'single', q: 'Domain-joined computers cannot locate any domain controller, although the DCs are running. Which dependency should you check first?', choices: ['DNS', 'DHCP lease duration', 'Windows Update', 'BitLocker'], answer: 0, explain: 'Les clients trouvent les DC via les enregistrements SRV du DNS. Les autres options ne jouent aucun rôle dans la localisation des DC.' },
    { id: 'idf-01-q5', type: 'single', q: 'Which statement about security boundaries in Active Directory is correct?', choices: ['An OU is the security boundary', 'A domain is the security boundary', 'A forest is the security boundary', 'A group is the security boundary'], answer: 2, explain: 'La forêt est la vraie limite de sécurité. Le domaine est une limite de réplication/administration ; l’OU sert à organiser et déléguer.' },
    { id: 'idf-01-q6', type: 'multi', q: 'Which two protocols can authenticate users against Active Directory Domain Services? (Choisis 2 réponses)', choices: ['Kerberos', 'NTLM', 'SAML', 'OpenID Connect'], answer: [0, 1], explain: 'AD DS utilise Kerberos (principal) et NTLM (repli). SAML et OpenID Connect sont des protocoles web utilisés avec Entra ID.' },
    { id: 'idf-01-q7', type: 'yesno', q: 'Your company has an Active Directory domain named corp.contoso.com. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['A user object can be located in only one OU at a time.', 'A distribution group can be used to grant permissions on a shared folder.', 'A user can be a member of several security groups.'], answer: [true, false, true], explain: 'Un objet est dans une seule OU mais dans plusieurs groupes. Un groupe de distribution ne reçoit jamais de permissions : il faut un groupe de sécurité.' },
    { id: 'idf-01-q8', type: 'order', q: 'Dans quel ordre se déroule l’accès d’un utilisateur à un serveur de fichiers avec Kerberos ?', items: ['L’utilisateur s’authentifie auprès du KDC', 'Le KDC renvoie un TGT', 'Le client présente le TGT et demande un ticket pour le serveur de fichiers', 'Le client présente le ticket de service au serveur de fichiers'], explain: 'On obtient d’abord le TGT (preuve d’identité), puis un ticket de service par ressource, puis on le présente au serveur. Le mot de passe ne circule jamais vers le serveur de fichiers.' },
  ],
};

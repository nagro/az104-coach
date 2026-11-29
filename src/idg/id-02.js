module.exports = {
  id: 'id-02',
  title: 'SSPR, unités administratives et rôles Entra',
  minutes: 40,
  hook: `Brice, technicien à Parakou, a oublié son mot de passe un lundi matin. Carine, à Cotonou, est la seule à pouvoir le réinitialiser, et elle est en réunion. Deux problèmes : (1) comment Brice peut-il se dépanner lui-même, en toute sécurité ? (2) comment donner à un collègue de Parakou le droit de réinitialiser les mots de passe de Parakou, sans lui donner les clés de tout l’annuaire ? Et un troisième, que tout débutant confond : être « administrateur » de l’annuaire, est-ce la même chose qu’être « administrateur » des ressources Azure ? Non. Cette leçon explique pourquoi.`,
  objectives: [
    'Configurer le Self-Service Password Reset (portée, méthodes, nombre requis, write-back)',
    'Expliquer MFA et méthode d’authentification',
    'Utiliser une unité administrative pour déléguer par périmètre',
    'Distinguer sans erreur rôle Entra et rôle Azure',
    'Savoir élever l’accès d’un Global Administrator ; situer PIM et accès conditionnel'
  ],
  sections: [
    { callout: 'recap', html: `<ul>
<li><strong>Utilisateur et attributs</strong> : un utilisateur est une fiche de l’annuaire Entra ; ses informations (Department, Usage location…) s’appellent des attributs.</li>
<li><strong>Compte synchronisé</strong> : un compte créé dans l’AD DS du siège (l’annuaire Windows, dans les locaux) et copié dans Entra par Entra Connect ; sa source de vérité reste l’AD DS.</li>
<li><strong>Groupe de sécurité</strong> : une liste de comptes à laquelle on donne des accès une seule fois.</li>
<li><strong>Licences P1 / P2</strong> : niveaux payants d’Entra ID qui ajoutent des fonctions.</li>
<li><strong>Hiérarchie Azure</strong> : tenant → management groups → subscriptions → resource groups → ressources, du plus large au plus petit.</li>
</ul>` },

    { h: 'Notion 1 : la réinitialisation en libre-service (SSPR)', html: `<p><strong>Le problème.</strong> Chaque oubli de mot de passe appelle le support. Si Carine est absente, Brice ne travaille pas. Mais laisser n’importe qui réinitialiser un mot de passe serait dangereux : il faut d’abord vérifier que c’est bien Brice.</p>
<p><strong>L’image.</strong> Au guichet de la banque, tu as perdu ta carte : le banquier te demande ta pièce d’identité et un code reçu sur ton téléphone avant de t’en donner une nouvelle. L’analogie s’arrête là : ici, c’est Entra qui joue le banquier, sans humain.</p>
<p><strong>Définition.</strong> <strong>Le Self-Service Password Reset (SSPR) permet à un utilisateur de réinitialiser ou débloquer lui-même son mot de passe, après avoir prouvé son identité par une ou deux méthodes d’authentification.</strong></p>
<p>Deux mots à définir avant de continuer :</p>
<ul>
<li><strong>Méthode d’authentification</strong> : <strong>une façon de prouver que tu es bien toi</strong> : une notification dans l’application Microsoft Authenticator du téléphone, un SMS, un appel, un e-mail de secours, une question secrète.</li>
<li><strong>MFA (authentification multifacteur)</strong> : <strong>exiger au moins deux preuves de nature différente</strong> : quelque chose que tu sais (mot de passe) + quelque chose que tu possèdes (ton téléphone). Un voleur qui connaît le mot de passe n’a pas ton téléphone. (Le MFA protège la connexion ; le SSPR protège la réinitialisation, mais ils utilisent les mêmes méthodes.)</li>
</ul>
<p><strong>Où se règle SSPR.</strong> Centre d’administration Entra → <strong>Protection</strong> → <strong>Password reset</strong>. Les réglages :</p>
<ul>
<li><strong>Self service password reset enabled</strong> : <code>None</code> (personne), <code>Selected</code> (<em>un</em> groupe choisi) ou <code>All</code> (tout le monde).</li>
<li><strong>Authentication methods</strong> : combien de méthodes exiger (1 ou 2) et lesquelles autoriser.</li>
<li><strong>Registration</strong> : l’utilisateur doit enregistrer ses méthodes à l’avance (son numéro, l’application…), sinon il ne pourra pas se prouver le jour où il oublie son mot de passe.</li>
<li><strong>Notifications</strong>, <strong>Customization</strong> (adresse du support à afficher).</li>
<li><strong>On-premises integration</strong> : <em>Write back passwords to on-premises directory</em>, expliqué plus bas.</li>
</ul>
<p><strong>Exemple déroulé.</strong> L’entreprise active SSPR en mode <em>Selected</em> pour le groupe <code>grp-sspr</code> (pilote), avec <strong>2 méthodes</strong> exigées : Authenticator et e-mail. (1) Brice s’est enregistré la semaine dernière avec ces deux méthodes. (2) Lundi, il clique sur « Mot de passe oublié ». (3) Entra vérifie qu’il est dans <code>grp-sspr</code> : oui. (4) Il valide la notification sur son téléphone, puis saisit le code reçu par e-mail. (5) Il choisit un nouveau mot de passe.</p>
<p><strong>Erreur fréquente.</strong> Activer SSPR mais oublier l’enregistrement : l’utilisateur n’a aucune méthode à présenter et reste bloqué.</p>
<p><strong>À savoir.</strong> Pour les comptes d’administrateurs, Microsoft impose <strong>au minimum deux méthodes</strong>, sans questions secrètes, quoi que tu configures.</p>` },
    { try: { h: 'Vérifie : SSPR', q: 'Pour que seuls les membres de grp-sspr puissent utiliser SSPR, quelle valeur de « Self service password reset enabled » choisis-tu ? Quelle est la différence avec « All » ?', a: `<p><strong>Selected</strong>, avec le groupe grp-sspr (un seul groupe peut être choisi). <strong>All</strong> ouvre SSPR à tous les utilisateurs de l’annuaire ; <strong>None</strong> le désactive pour tous.</p>` } },

    { h: 'Notion 2 : le write-back, quand le compte vient de l’AD DS', html: `<p><strong>Le problème.</strong> Le compte de Brice est <strong>synchronisé</strong> : son mot de passe « officiel » est dans l’AD DS du siège (c’est la source de vérité). Si Brice change son mot de passe dans le cloud via SSPR, l’AD DS ne le sait pas : le mot de passe cloud et le mot de passe de l’AD DS sont différents. Brice peut ouvrir Microsoft 365 mais plus son PC du siège.</p>
<p><strong>L’image.</strong> Tu modifies ton adresse chez ton opérateur mobile, mais pas à la mairie : les deux fichiers ne disent plus la même chose. Il faut que le changement arrive à l’endroit « officiel ».</p>
<p><strong>Définition.</strong> <strong>Le write-back des mots de passe (« écriture différée ») renvoie le nouveau mot de passe, choisi dans le cloud, vers l’AD DS du siège.</strong> Il passe par Entra Connect (l’outil de synchronisation) et demande une licence P1 ou P2.</p>
<p><strong>Exemple déroulé.</strong> (1) Brice réinitialise via SSPR. (2) Entra enregistre le nouveau mot de passe. (3) Entra Connect, grâce au write-back, l’écrit dans l’AD DS. (4) Brice peut se connecter au cloud ET à son PC du siège avec le même mot de passe.</p>
<p><strong>Erreur fréquente.</strong> Penser que le write-back est actif par défaut : il se coche dans l’installation d’Entra Connect et dans la section « On-premises integration » de Password reset.</p>` },
    { h: 'Schéma : le parcours d’une réinitialisation', svg: "<svg viewBox='0 0 700 260' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Brice se prouve par deux méthodes, Entra enregistre le mot de passe, le write-back le renvoie vers l’AD DS'><rect class='box' x='20' y='30' width='130' height='64' rx='8'/><text class='tb tc' x='85' y='58'>Brice</text><text class='ts tc' x='85' y='76'>mot de passe oublié</text><rect class='box2 id' x='190' y='30' width='130' height='64' rx='8'/><text class='tb tc' x='255' y='58'>Entra ID</text><text class='ts tc' x='255' y='76'>Brice est-il autorisé ?</text><rect class='box2 warn' x='360' y='30' width='150' height='64' rx='8'/><text class='tb tc' x='435' y='58'>Preuves</text><text class='ts tc' x='435' y='76'>1 ou 2 méthodes</text><rect class='box2 ok' x='550' y='30' width='130' height='64' rx='8'/><text class='tb tc' x='615' y='58'>Nouveau</text><text class='ts tc' x='615' y='76'>mot de passe</text><path class='arrow' d='M150 62 L190 62' marker-end='url(#arr)'/><path class='arrow' d='M320 62 L360 62' marker-end='url(#arr)'/><path class='arrow' d='M510 62 L550 62' marker-end='url(#arr)'/><rect class='box' x='360' y='160' width='150' height='64' rx='8'/><text class='tb tc' x='435' y='188'>Entra Connect</text><text class='ts tc' x='435' y='206'>write-back</text><rect class='box' x='550' y='160' width='130' height='64' rx='8'/><text class='tb tc' x='615' y='188'>AD DS du siège</text><text class='ts tc' x='615' y='206'>source officielle</text><path class='arrow' d='M615 94 L480 160' marker-end='url(#arr)'/><path class='arrow' d='M510 192 L550 192' marker-end='url(#arr)'/><text class='ts' x='20' y='170'>Sans write-back : mot de passe</text><text class='ts' x='20' y='188'>différent dans le cloud et dans l’AD DS.</text></svg>", caption: 'Lis la rangée du haut de gauche à droite : Brice demande, Entra vérifie qu’il a le droit, il prouve son identité, il reçoit son nouveau mot de passe. La rangée du bas ne concerne que les comptes synchronisés : le nouveau mot de passe repart vers l’AD DS par Entra Connect.' },
    { callout: 'trap', html: `Piège d’examen : des utilisateurs synchronisés réinitialisent leur mot de passe via SSPR mais ne peuvent pas ouvrir de session sur les serveurs du siège → il manque le <strong>write-back</strong> (Entra Connect, P1/P2). Autres points : SSPR « Selected » = un seul groupe ; les administrateurs ont au minimum 2 méthodes imposées.` },

    { h: 'Notion 3 : les rôles Entra et la délégation', html: `<p><strong>Le problème.</strong> Carine ne peut pas tout faire toute seule. Mais lui donner les pleins pouvoirs sur l’annuaire à chaque collègue serait imprudent : l’un d’eux pourrait supprimer tous les comptes.</p>
<p><strong>L’image.</strong> Dans un immeuble, le gardien a la clé du hall, la secrétaire celle des bureaux administratifs, l’électricien celle du local technique. Chacun a la clé de ce dont il a besoin.</p>
<p><strong>Définition.</strong> <strong>Un rôle est un ensemble de permissions (ce qu’on a le droit de faire) donné à une personne ou à un groupe.</strong> Un <strong>rôle Microsoft Entra</strong> donne des permissions <em>sur l’annuaire</em> : créer des utilisateurs, réinitialiser des mots de passe, gérer des licences, des domaines.</p>
<p>Quelques rôles Entra à connaître (le nom anglais est celui de l’examen) :</p>
<table><thead><tr><th>Rôle Entra</th><th>Ce qu’il permet</th></tr></thead><tbody>
<tr><td>Global Administrator</td><td>Tout, sur tout l’annuaire (à donner à très peu de personnes)</td></tr>
<tr><td>User Administrator</td><td>Créer et gérer les utilisateurs et groupes</td></tr>
<tr><td>Helpdesk Administrator</td><td>Réinitialiser les mots de passe des utilisateurs non administrateurs</td></tr>
<tr><td>Groups Administrator</td><td>Gérer les groupes</td></tr>
<tr><td>License Administrator</td><td>Attribuer et retirer des licences</td></tr>
</tbody></table>
<p>Lis une ligne ainsi : « avec le rôle Helpdesk Administrator, on peut réinitialiser des mots de passe ».</p>
<p>Un rôle s’applique à un <strong>périmètre</strong> (en anglais <strong>scope</strong>) : l’étendue sur laquelle il agit. Par défaut, un rôle Entra agit sur tout le tenant. Pour le restreindre, on utilise une unité administrative.</p>` },
    { h: 'Notion 4 : l’unité administrative (administrative unit)', html: `<p><strong>Le problème.</strong> Cotonou Fret veut qu’un technicien de Parakou réinitialise les mots de passe des gens de Parakou seulement. Helpdesk Administrator sur tout le tenant lui permettrait de toucher aussi les comptes de Cotonou.</p>
<p><strong>L’image.</strong> Une clé qui ouvre un seul étage au lieu de tout l’immeuble.</p>
<p><strong>Définition.</strong> <strong>Une unité administrative (administrative unit, AU) est un conteneur d’objets de l’annuaire (utilisateurs, groupes, appareils) auquel on peut donner un rôle Entra qui ne s’applique que dedans.</strong> Elle ne donne aucun accès aux ressources Azure.</p>
<p><strong>Exemple déroulé.</strong></p>
<ol>
<li>Carine crée l’AU « AU-Parakou ».</li>
<li>Elle y ajoute les utilisateurs de Parakou, dont Brice (à la main, ou par règle dynamique avec P1).</li>
<li>Dans l’AU, elle ouvre <strong>Roles and administrators</strong> → <strong>Helpdesk Administrator</strong> → <strong>Add assignments</strong> → elle choisit Ibrahim, le chef du support de Parakou.</li>
<li>Ibrahim peut réinitialiser le mot de passe de Brice (dans l’AU). Il ne peut pas réinitialiser celui d’Aïcha à Cotonou (hors AU).</li>
</ol>
<p><strong>Erreur fréquente.</strong> Croire qu’une AU est un dossier de ressources Azure, comme un resource group ou un management group. Elle ne contient que des objets d’annuaire : elle n’a aucun lien avec la hiérarchie Azure.</p>` },
    { try: { h: 'Vérifie : unité administrative', q: 'Ibrahim est Helpdesk Administrator sur l’AU-Parakou. Peut-il réinitialiser le mot de passe d’Aïcha, qui est à Cotonou et hors de l’AU ? Peut-il créer une machine virtuelle Azure ?', a: `<p>Non aux deux. Son rôle Entra est limité aux objets <em>de l’AU</em> : Aïcha est hors de l’AU. Et une AU ne donne aucun accès aux ressources Azure : créer une machine virtuelle demande un rôle Azure (voir la section suivante).</p>` } },

    { h: 'Notion 5 : rôle Entra ou rôle Azure ? Le point le plus confus', html: `<p><strong>Le problème.</strong> Le mot « rôle » existe dans deux systèmes séparés, et à l’examen les réponses piègent là-dessus. Un Global Administrator (le plus grand administrateur de l’annuaire) pense qu’il peut tout faire dans Azure : c’est faux.</p>
<p><strong>L’image.</strong> Une entreprise a deux services : les <em>Ressources humaines</em> (qui gèrent les badges et les employés) et la <em>Maintenance</em> (qui gère les machines). Le directeur RH n’a pas la clé de l’atelier ; le chef de maintenance ne peut pas embaucher.</p>
<p><strong>Les deux systèmes.</strong></p>
<ul>
<li><strong>Rôles Microsoft Entra</strong> : permissions sur <strong>l’annuaire</strong> (les utilisateurs, groupes, domaines, SSPR…).</li>
<li><strong>Azure RBAC</strong> (Role-Based Access Control, « contrôle d’accès basé sur les rôles ») : permissions sur <strong>les ressources Azure</strong> (machines virtuelles, comptes de stockage, réseaux). On le détaille à la leçon suivante.</li>
</ul>
<p>Lis le tableau : une ligne = une question, une colonne = un des deux systèmes.</p>
<table><thead><tr><th></th><th>Rôles Entra</th><th>Rôles Azure (RBAC)</th></tr></thead><tbody>
<tr><td>Ils protègent…</td><td>L’annuaire : utilisateurs, groupes, domaines</td><td>Les ressources : VM, stockage, réseau</td></tr>
<tr><td>Où on les attribue</td><td>Entra admin center → Roles and administrators</td><td>Menu « Access control (IAM) » (gestion des accès, détaillée en leçon 3) d’un niveau Azure</td></tr>
<tr><td>Périmètre possible</td><td>Tout le tenant, ou une AU, ou une application</td><td>Management group, subscription, resource group, ressource</td></tr>
<tr><td>Exemples</td><td>Global Administrator, User Administrator, Helpdesk Administrator</td><td>Owner (tous les droits), Contributor, Reader (lecture)</td></tr>
</tbody></table>
<p><strong>Conséquences à retenir :</strong></p>
<ul>
<li>Un <strong>Global Administrator</strong> n’a, par défaut, <strong>aucun accès aux abonnements Azure</strong>.</li>
<li>Un <strong>Owner d’abonnement</strong> (rôle Azure) n’a <strong>aucun pouvoir sur l’annuaire</strong> : il ne peut pas créer d’utilisateur.</li>
</ul>
<p><strong>Exemple déroulé.</strong> Carine est Global Administrator. Elle ouvre le portail Azure : elle ne voit aucun abonnement. Pourquoi ? Parce qu’elle a un rôle Entra, pas de rôle Azure. De l’autre côté, Dossou est Owner de l’abonnement de production : il peut tout faire sur les ressources, mais le bouton « New user » d’Entra lui est refusé.</p>` },
    { h: 'Schéma : deux immeubles, deux jeux de clés', svg: "<svg viewBox='0 0 700 290' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Les rôles Entra gèrent l’annuaire, les rôles Azure gèrent les ressources, sans lien automatique'><rect class='box2 id' x='20' y='20' width='320' height='250' rx='10'/><text class='tb' x='36' y='46'>Rôles Entra : l’annuaire</text><text class='ts' x='36' y='64'>Qui existe ? Qui est dans quel groupe ?</text><rect class='box' x='36' y='80' width='288' height='32' rx='6'/><text class='t' x='46' y='101'>Global Administrator</text><rect class='box' x='36' y='120' width='288' height='32' rx='6'/><text class='t' x='46' y='141'>User Administrator</text><rect class='box' x='36' y='160' width='288' height='32' rx='6'/><text class='t' x='46' y='181'>Helpdesk Administrator</text><text class='ts' x='36' y='222'>Carine (Global Admin) crée des</text><text class='ts' x='36' y='238'>utilisateurs, pas des VM.</text><rect class='box2 cp' x='360' y='20' width='320' height='250' rx='10'/><text class='tb' x='376' y='46'>Rôles Azure (RBAC) : les ressources</text><text class='ts' x='376' y='64'>Qui peut créer, lire, supprimer quoi ?</text><rect class='box' x='376' y='80' width='288' height='32' rx='6'/><text class='t' x='386' y='101'>Owner</text><rect class='box' x='376' y='120' width='288' height='32' rx='6'/><text class='t' x='386' y='141'>Contributor</text><rect class='box' x='376' y='160' width='288' height='32' rx='6'/><text class='t' x='386' y='181'>Reader</text><text class='ts' x='376' y='222'>Dossou (Owner) gère des VM,</text><text class='ts' x='376' y='238'>pas des utilisateurs.</text><path class='dash' d='M340 150 L360 150'/></svg>", caption: 'Lis les deux grands blocs comme deux bâtiments distincts. À gauche, les rôles qui agissent sur l’annuaire ; à droite, ceux qui agissent sur les ressources Azure. Le trait pointillé au milieu rappelle qu’aucun des deux ne donne l’autre automatiquement.' },
    { try: { h: 'Vérifie : Entra ou Azure ?', q: 'Dossou est Owner de l’abonnement de production. Il veut créer un nouvel utilisateur dans l’annuaire. Y arrive-t-il ? Pourquoi ?', a: `<p>Non. Owner est un <strong>rôle Azure</strong> : il agit sur les ressources de l’abonnement. Créer un utilisateur exige un <strong>rôle Entra</strong> (par exemple User Administrator). Les deux systèmes sont indépendants.</p>` } },
    { callout: 'trap', html: `Piège d’examen : on te dit « Global Administrator » et on te demande de gérer une machine virtuelle → ça ne suffit pas, il faut un rôle Azure. Et inversement, Owner/Contributor n’ont aucun effet sur l’annuaire. Une administrative unit ne s’utilise pas comme périmètre Azure.` },

    { h: 'Notion 6 : reprendre la main sur Azure (élévation d’accès)', html: `<p><strong>Le problème.</strong> Le seul Owner de l’abonnement a quitté l’entreprise. Personne ne peut plus donner de droits sur les ressources. Carine est Global Administrator, mais elle n’a pas de rôle Azure.</p>
<p><strong>Définition.</strong> <strong>L’élévation d’accès permet à un Global Administrator de s’attribuer temporairement le rôle Azure « User Access Administrator » sur tous les abonnements du tenant.</strong> « User Access Administrator » est un rôle Azure qui permet de gérer les attributions de rôles (on le détaille à la leçon suivante).</p>
<p><strong>Étapes pour Carine.</strong></p>
<ol>
<li>Centre d’administration Entra → <strong>Identity</strong> → <strong>Overview</strong> → <strong>Properties</strong>.</li>
<li>En bas, section <strong>Access management for Azure resources</strong> : mets le bouton sur <strong>Yes</strong>, puis <strong>Save</strong>.</li>
<li>Elle reçoit « User Access Administrator » au niveau racine, c’est-à-dire au-dessus de tous les abonnements. Elle s’attribue alors un rôle sur l’abonnement voulu.</li>
<li>À la fin, elle remet l’option sur <strong>No</strong> et retire l’attribution racine.</li>
</ol>
<p><strong>Erreur fréquente.</strong> Croire que l’élévation donne Owner : elle donne « User Access Administrator », qui gère les accès, pas les ressources elles-mêmes.</p>` },

    { h: 'Aperçu : PIM et accès conditionnel', html: `<p>Deux fonctions à savoir situer. Aucune n’est à configurer dans cette leçon.</p>
<ul>
<li><strong>Privileged Identity Management (PIM)</strong> (licence <strong>P2</strong>) : <strong>on ne donne pas un rôle permanent, on le rend « éligible » et la personne l’active quand elle en a besoin, pour une durée limitée</strong> (avec justification, MFA, approbation éventuelle). Carine n’est Global Administrator que 2 heures, quand elle en a besoin, plutôt que tout le temps. Ça marche pour les rôles Entra et les rôles Azure.</li>
<li><strong>Conditional Access (accès conditionnel)</strong> (licence <strong>P1</strong>) : <strong>des règles « si… alors… » sur les connexions</strong> : « si l’utilisateur se connecte depuis l’extérieur du pays, alors exiger le MFA ».</li>
<li><strong>Security defaults</strong> : <strong>un ensemble de protections de base gratuites (dont le MFA pour tous), activable d’un clic.</strong> Ils sont incompatibles avec l’accès conditionnel : on choisit l’un ou l’autre.</li>
</ul>` },
    { callout: 'aws', html: `Côté AWS : PIM ressemble à l’assomption temporaire de rôles IAM avec approbation ; l’accès conditionnel ressemble aux conditions des politiques IAM, mais appliquées à la connexion (MFA, lieu, appareil).` },

    { h: 'Un scénario d’examen, étape par étape', html: `<p><strong>Énoncé</strong> : « Un technicien de la filiale de Parakou doit réinitialiser les mots de passe des seuls utilisateurs de Parakou, avec le moins de privilèges possible. Que fais-tu ? »</p>
<p><strong>1. On lit la contrainte.</strong> Réinitialiser des mots de passe = action sur l’annuaire (rôle Entra). « Des seuls utilisateurs de Parakou » = périmètre limité. « Moins de privilèges » = rôle le plus étroit.</p>
<p><strong>2. On associe.</strong> Périmètre limité sur l’annuaire = unité administrative.</p>
<p><strong>3. On élimine.</strong></p>
<ul>
<li>Global Administrator : trop de privilèges. Éliminé.</li>
<li>Contributor ou Owner sur un resource group : ce sont des rôles Azure, sans effet sur les mots de passe. Éliminé.</li>
<li>Helpdesk Administrator sur tout le tenant : bon rôle mais périmètre trop large. Éliminé.</li>
</ul>
<p><strong>4. Réponse</strong> : créer une AU avec les utilisateurs de Parakou, attribuer Helpdesk Administrator sur cette AU.</p>` },

    { callout: 'retain', html: `<ul>
<li>SSPR : l’utilisateur se dépanne seul après avoir prouvé son identité ; portée None / Selected (un groupe) / All ; 1 ou 2 méthodes.</li>
<li>MFA = deux preuves de natures différentes ; les administrateurs ont au minimum 2 méthodes imposées.</li>
<li>Write-back : renvoie le mot de passe du cloud vers l’AD DS, indispensable pour les comptes synchronisés (P1/P2).</li>
<li>Rôle Entra = permissions sur l’annuaire ; rôle Azure (RBAC) = permissions sur les ressources. Deux systèmes indépendants.</li>
<li>Une unité administrative limite un rôle Entra à une partie de l’annuaire ; elle ne donne aucun accès Azure.</li>
<li>Élévation d’accès : le Global Administrator obtient User Access Administrator au niveau racine.</li>
<li>PIM = rôles temporaires (P2) ; accès conditionnel = règles « si… alors » (P1).</li>
</ul>` }
  ],
  awsBridge: 'AWS IAM mélange identité et permissions dans un seul service. Chez Microsoft, l’annuaire (Entra) et l’autorisation sur les ressources (Azure RBAC) sont deux systèmes distincts. Les rôles Entra ressemblent aux permissions d’administration de l’identité ; Azure RBAC ressemble aux politiques IAM sur les ressources. Une unité administrative ressemble à une limite de périmètre sur un ensemble d’identités. PIM ressemble aux rôles temporaires assumés.',
  keyPoints: [
    'SSPR : portée None/Selected/All, 1 ou 2 méthodes, write-back pour les comptes synchronisés.',
    'Administrateurs : au minimum 2 méthodes imposées, sans questions secrètes.',
    'Une administrative unit délègue un rôle Entra à une partie de l’annuaire, pas l’accès aux ressources.',
    'Rôles Entra = annuaire ; Azure RBAC = ressources : un Global Admin n’a pas accès aux abonnements par défaut.',
    'Access management for Azure resources donne User Access Administrator au niveau racine.',
    'PIM = just-in-time (P2) ; Conditional Access = règles de connexion (P1).'
  ],
  glossary: [
    { term: 'SSPR', def: 'Self-Service Password Reset : l’utilisateur réinitialise lui-même son mot de passe.' },
    { term: 'Méthode d’authentification', def: 'Façon de prouver son identité : application, SMS, appel, e-mail, question secrète.' },
    { term: 'MFA', def: 'Authentification multifacteur : au moins deux preuves de natures différentes.' },
    { term: 'Write-back des mots de passe', def: 'Renvoie un mot de passe changé dans le cloud vers l’AD DS (via Entra Connect).' },
    { term: 'Rôle', def: 'Ensemble de permissions donné à une personne ou un groupe.' },
    { term: 'Rôle Entra', def: 'Rôle qui donne des permissions sur l’annuaire.' },
    { term: 'Azure RBAC', def: 'Système de rôles qui donne des permissions sur les ressources Azure.' },
    { term: 'Scope (périmètre)', def: 'Étendue sur laquelle un rôle s’applique.' },
    { term: 'Administrative unit', def: 'Conteneur d’objets d’annuaire pour limiter un rôle Entra à une partie de l’annuaire.' },
    { term: 'Global Administrator', def: 'Rôle Entra le plus élevé : tous les pouvoirs sur l’annuaire.' },
    { term: 'Élévation d’accès', def: 'Option qui donne au Global Administrator le rôle Azure User Access Administrator au niveau racine.' },
    { term: 'PIM', def: 'Privileged Identity Management : rôles éligibles activés à la demande pour une durée limitée (P2).' },
    { term: 'Conditional Access', def: 'Règles « si… alors » sur les connexions (P1).' },
    { term: 'Security defaults', def: 'Protections de base gratuites (dont le MFA), incompatibles avec l’accès conditionnel.' }
  ],
  lab: {
    title: 'SSPR et unité administrative',
    goal: 'Activer SSPR pour un groupe pilote et déléguer le Helpdesk d’une unité administrative.',
    cost: 'Gratuit (SSPR pour comptes cloud en partie ; AU et groupes dynamiques demandent P1, essai possible)',
    steps: [
      'entra.microsoft.com → Identity → Protection → Password reset → Properties : choisis Selected, clique « No groups selected », choisis grp-sspr, Save.',
      'Password reset → Authentication methods : Number of methods required = 2 ; coche Mobile app notification et Email ; Save.',
      'Ouvre une fenêtre de navigation privée, va sur la page de connexion, clique le lien « Can’t access your account? » (le portail de connexion est en anglais : c’est l’équivalent de « Mot de passe oublié ») avec un membre de grp-sspr et suis les étapes.',
      'Identity → Roles & admins → Admin units → Add : nom AU-Parakou, Next, Create.',
      'Ouvre AU-Parakou → Users → Add member : ajoute 2 utilisateurs.',
      'Dans l’AU → Roles and administrators → Helpdesk Administrator → Add assignments : ajoute un utilisateur test (ibrahim). Vérifie qu’il peut réinitialiser un membre de l’AU, pas un autre.',
      'Identity → Overview → Properties : repère « Access management for Azure resources » (ne l’active que si nécessaire).'
    ],
    cli: "# Créer une AU via Microsoft Graph PowerShell\nConnect-MgGraph -Scopes AdministrativeUnit.ReadWrite.All\n$au = New-MgDirectoryAdministrativeUnit -DisplayName 'AU-Parakou'\nNew-MgDirectoryAdministrativeUnitMemberByRef -AdministrativeUnitId $au.Id -BodyParameter @{'@odata.id'='https://graph.microsoft.com/v1.0/users/<idUtilisateur>'}",
    cleanup: 'Supprime l’AU de test et remets SSPR sur None.',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_01-Manage_Entra_ID_Identities.html'
  },
  links: [
    { t: 'Microsoft Learn — Planifier SSPR', u: 'https://learn.microsoft.com/fr-fr/entra/identity/authentication/concept-sspr-howitworks' },
    { t: 'Microsoft Learn — Unités administratives', u: 'https://learn.microsoft.com/fr-fr/entra/identity/role-based-access-control/administrative-units' },
    { t: 'Microsoft Learn — Élever l’accès pour gérer toutes les ressources Azure', u: 'https://learn.microsoft.com/fr-fr/azure/role-based-access-control/elevate-access-global-admin' }
  ],
  flashcards: [
    { q: 'Trois portées possibles de SSPR ?', a: 'None, Selected (un seul groupe), All.' },
    { q: 'Qu’est-ce qu’une méthode d’authentification ?', a: 'Une façon de prouver son identité : application, SMS, appel, e-mail, question secrète.' },
    { q: 'Que veut dire MFA ?', a: 'Authentification multifacteur : au moins deux preuves de natures différentes.' },
    { q: 'À quoi sert le write-back des mots de passe ?', a: 'Renvoyer le mot de passe changé dans le cloud vers l’AD DS (comptes synchronisés).' },
    { q: 'Combien de méthodes pour les comptes administrateurs ?', a: 'Au minimum 2, imposé, sans questions secrètes.' },
    { q: 'À quoi sert une administrative unit ?', a: 'Limiter un rôle Entra à une partie de l’annuaire.' },
    { q: 'Une AU donne-t-elle accès aux ressources Azure ?', a: 'Non.' },
    { q: 'Rôle Entra pour réinitialiser les mots de passe des non-administrateurs ?', a: 'Helpdesk Administrator.' },
    { q: 'Rôle Entra ou rôle Azure : Owner ?', a: 'Rôle Azure (ressources). Il n’a aucun pouvoir sur l’annuaire.' },
    { q: 'Un Global Administrator a-t-il accès aux abonnements par défaut ?', a: 'Non : il doit élever son accès.' },
    { q: 'Que donne « Access management for Azure resources » ?', a: 'Le rôle Azure User Access Administrator au niveau racine.' },
    { q: 'Licence de PIM et licence de l’accès conditionnel ?', a: 'PIM : Entra ID P2. Accès conditionnel : Entra ID P1.' }
  ],
  quiz: [
    { id: 'id-02-q1', type: 'single', q: 'Cotonou Fret veut que seuls les 50 employés du groupe grp-pilote puissent utiliser SSPR. Que configures-tu ?', choices: ['SSPR = All', 'SSPR = Selected avec le groupe grp-pilote', 'SSPR = None', 'Un accès conditionnel'], answer: 1, explain: 'Selected limite SSPR à un groupe choisi. All l’ouvre à tout l’annuaire ; None le désactive ; un accès conditionnel règle les connexions, pas la réinitialisation.' },
    { id: 'id-02-q2', type: 'single', q: 'Des utilisateurs synchronisés depuis l’AD DS réinitialisent leur mot de passe via SSPR mais ne peuvent pas ouvrir de session sur les serveurs du siège avec le nouveau mot de passe. Que faut-il activer ?', choices: ['Conditional Access', 'Password writeback dans Entra Connect', 'MFA', 'Une unité administrative'], answer: 1, explain: 'Le nouveau mot de passe est enregistré dans le cloud mais l’AD DS ne le connaît pas : le write-back le renvoie vers l’AD DS. Les autres options ne changent pas ce flux.' },
    { id: 'id-02-q3', type: 'single', q: 'Un technicien doit réinitialiser les mots de passe des seuls utilisateurs de la filiale de Parakou, avec le moins de privilèges possible. Que fais-tu ?', choices: ['Lui donner Global Administrator', 'Créer une AU avec les utilisateurs de Parakou et lui attribuer Helpdesk Administrator sur cette AU', 'Lui attribuer Contributor sur l’abonnement', 'Lui attribuer Owner sur le resource group'], answer: 1, explain: 'Réinitialiser un mot de passe est une action sur l’annuaire : il faut un rôle Entra, limité par une AU. Global Administrator est trop large ; Contributor et Owner sont des rôles Azure sans effet sur les mots de passe.' },
    { id: 'id-02-q4', type: 'single', q: 'Un Global Administrator ne voit aucun abonnement Azure dans le portail. Que fait-il pour gérer tous les abonnements du tenant ?', choices: ['Activer Access management for Azure resources', 'Créer un nouvel abonnement', 'Se mettre Owner sur le tenant dans Entra', 'Activer PIM'], answer: 0, explain: 'Cette option lui donne le rôle Azure User Access Administrator au niveau racine. « Owner sur le tenant » n’existe pas dans Entra ; PIM active des rôles à la demande mais ne les crée pas.' },
    { id: 'id-02-q5', type: 'single', q: 'Dossou est Owner d’un abonnement Azure. Peut-il créer un nouvel utilisateur dans l’annuaire Entra ?', choices: ['Oui, Owner a tous les droits', 'Non, il lui faut un rôle Entra comme User Administrator', 'Oui, mais seulement des invités', 'Oui via Azure Policy'], answer: 1, explain: 'Owner est un rôle Azure : il agit sur les ressources, pas sur l’annuaire. Créer un utilisateur demande un rôle Entra.' },
    { id: 'id-02-q6', type: 'single', q: 'Quelle fonction permet d’exiger le MFA uniquement quand l’utilisateur se connecte depuis l’extérieur du pays ?', choices: ['SSPR', 'Conditional Access (P1)', 'Administrative units', 'Write-back'], answer: 1, explain: 'L’accès conditionnel permet des règles « si le lieu est X, alors exiger le MFA ». SSPR concerne la réinitialisation, les AU la délégation, le write-back la synchronisation du mot de passe.' },
    { id: 'id-02-q7', type: 'multi', q: 'Quelles affirmations sur les rôles sont vraies ? (Choisis 2 réponses)', choices: ['Un rôle Entra s’applique à l’annuaire', 'Un rôle Azure se limite à une administrative unit', 'PIM requiert Entra ID P2', 'Un Global Administrator gère automatiquement les machines virtuelles'], answer: [0, 2], explain: 'Les rôles Entra agissent sur l’annuaire ; PIM demande P2. Une AU limite un rôle Entra, pas un rôle Azure ; un Global Administrator n’a aucun accès Azure par défaut.' },
    { id: 'id-02-q8', type: 'multi', q: 'Quelles affirmations sur les unités administratives sont exactes ? (Choisis 2 réponses)', choices: ['Elles contiennent des objets de l’annuaire', 'Elles donnent des droits sur les ressources Azure', 'Elles limitent la portée d’un rôle Entra', 'Elles remplacent les management groups'], answer: [0, 2], explain: 'Une AU est un conteneur d’objets d’annuaire qui limite la portée d’un rôle Entra. Elle ne donne aucun droit Azure et n’a aucun rapport avec les management groups.' },
    { id: 'id-02-q9', type: 'yesno', q: 'Cotonou Fret utilise Entra ID P1. Pour chaque énoncé, indique s’il est vrai.', statements: ['Un Global Administrator a automatiquement accès aux ressources de tous les abonnements.', 'Une administrative unit peut limiter la portée d’un rôle Helpdesk Administrator.', 'Les administrateurs sont soumis à une politique SSPR à 2 méthodes.'], answer: [false, true, true], explain: 'Le Global Administrator doit élever son accès pour toucher aux ressources. L’AU limite le périmètre d’un rôle Entra. Pour les administrateurs, Microsoft impose au minimum 2 méthodes.' }
  ]
};

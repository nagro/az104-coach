module.exports = {
  id: 'id-03',
  title: 'Azure RBAC : qui peut faire quoi, où',
  minutes: 45,
  hook: `Cotonou Fret a maintenant un abonnement Azure qui héberge son application de suivi de colis. Trois demandes tombent : l’équipe support doit pouvoir redémarrer les machines virtuelles de production sans pouvoir les supprimer ; l’application elle-même doit lire des fichiers stockés dans Azure sans qu’on lui donne un mot de passe ; et Marie, l’auditrice externe, ne doit voir que les journaux de la Finance. À chaque fois la question est la même : qui a le droit de faire quoi, et où ? Azure RBAC répond à cela.`,
  objectives: [
    'Décomposer une attribution de rôle : qui, quoi, où',
    'Expliquer principal, service principal et managed identity',
    'Comprendre scope, héritage et additivité',
    'Choisir le rôle intégré au moindre privilège',
    'Lire une définition de rôle JSON champ par champ, et distinguer plan de contrôle et plan de données'
  ],
  sections: [
    { callout: 'recap', html: `<ul>
<li><strong>Hiérarchie Azure</strong> : tenant → management groups → subscriptions → resource groups → ressources. Un resource group (RG) est un dossier qui regroupe des ressources ; une ressource est un objet Azure (une machine virtuelle, un compte de stockage…).</li>
<li><strong>Rôle Entra vs rôle Azure</strong> (leçon précédente) : les rôles Entra gèrent l’annuaire ; les rôles Azure, objet de cette leçon, gèrent les ressources.</li>
<li><strong>Groupe de sécurité</strong> : une liste de comptes à laquelle on donne des accès en une fois.</li>
<li><strong>ARM</strong> (Azure Resource Manager) : le guichet par lequel passent toutes les demandes de gestion (portail, CLI, PowerShell).</li>
<li><strong>Fil rouge</strong> : Cotonou Fret, avec ses groupes grp-support, grp-finance et grp-it, ses RG <code>rg-prod</code> et <code>rg-dev</code>.</li>
</ul>` },

    { h: 'Notion 1 : qui, quoi, où', html: `<p><strong>Le problème.</strong> Donner « un accès » ne veut rien dire : un accès à qui, pour faire quoi, sur quoi ? Si on confond ces trois questions, on donne trop ou pas assez.</p>
<p><strong>L’image.</strong> Dans un hôtel : « <em>la femme de ménage</em> (qui) peut <em>ouvrir les chambres</em> (quoi) <em>de l’étage 3</em> (où) ». Si on retire l’étage, on ne sait plus où ça marche ; si on retire la personne, personne n’a de passe.</p>
<p><strong>Définition.</strong> <strong>Azure RBAC (Role-Based Access Control, contrôle d’accès basé sur les rôles) est le système qui décide qui peut faire quoi sur les ressources Azure. Une attribution de rôle (role assignment) relie trois éléments : un principal (qui), un rôle (quoi), un scope (où).</strong></p>
<ul>
<li><strong>Principal de sécurité (security principal)</strong> : <strong>l’entité à qui on donne l’accès.</strong></li>
<li><strong>Rôle</strong> : <strong>un ensemble de permissions</strong> nommé (« Reader », « Contributor »…).</li>
<li><strong>Scope</strong> : <strong>le niveau de la hiérarchie sur lequel l’attribution s’applique</strong> : management group, subscription, resource group ou une ressource précise.</li>
</ul>
<p><strong>Exemple déroulé.</strong> « Le groupe grp-support (qui) a le rôle Virtual Machine Contributor (quoi) sur le resource group rg-prod (où) ». Un rôle « Virtual Machine Contributor » est un rôle intégré qui permet de gérer les machines virtuelles (une machine virtuelle, VM, est un ordinateur simulé qui tourne dans le cloud). Résultat : les membres de grp-support gèrent les VM de rg-prod et rien d’autre.</p>
<p><strong>Erreur fréquente.</strong> Donner le rôle à la personne plutôt qu’au groupe. Si 30 personnes arrivent et partent, il faut 30 attributions à suivre. Avec un groupe, on change l’appartenance au groupe, pas les attributions. Il y a aussi des limites (voir plus bas).</p>` },
    { h: 'Schéma : lire une attribution', svg: "<svg viewBox='0 0 700 210' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Une attribution de rôle relie un principal, un rôle et un scope'><rect class='box2 id' x='20' y='40' width='190' height='90' rx='8'/><text class='tb tc' x='115' y='72'>Principal</text><text class='ts tc' x='115' y='94'>grp-support</text><text class='ts tc' x='115' y='112'>qui ?</text><rect class='box2 cp' x='255' y='40' width='190' height='90' rx='8'/><text class='tb tc' x='350' y='72'>Rôle</text><text class='ts tc' x='350' y='94'>Virtual Machine Contributor</text><text class='ts tc' x='350' y='112'>quoi ?</text><rect class='box2 st' x='490' y='40' width='190' height='90' rx='8'/><text class='tb tc' x='585' y='72'>Scope</text><text class='ts tc' x='585' y='94'>rg-prod</text><text class='ts tc' x='585' y='112'>où ?</text><text class='tb tc' x='232' y='92'>+</text><text class='tb tc' x='467' y='92'>+</text><text class='ts' x='20' y='170'>Sans scope, le rôle ne s’applique nulle part ; sans principal, il ne s’applique à personne.</text></svg>", caption: 'Lis de gauche à droite : le groupe qui reçoit, le rôle qui dit quoi faire, le niveau où cela s’applique. Les trois ensemble forment une attribution de rôle.' },
    { try: { h: 'Vérifie : qui, quoi, où', q: 'Complète : « Aïcha (…) a Reader (…) sur l’abonnement de production (…) ». Donne l’élément manquant dans chaque parenthèse.', a: `<p>Aïcha = le <strong>principal</strong> (qui). Reader = le <strong>rôle</strong> (quoi : lire seulement). L’abonnement de production = le <strong>scope</strong> (où). C’est une attribution de rôle.</p>` } },

    { h: 'Notion 2 : les types de principaux, dont les applications', html: `<p><strong>Le problème.</strong> Les personnes ne sont pas les seules à agir sur Azure. L’application de suivi de colis doit lire des fichiers stockés dans Azure. Comment lui donner un droit ? Elle n’est pas une personne.</p>
<p><strong>L’image.</strong> Un robot de livraison dans un entrepôt reçoit lui aussi un badge : il ne s’agit pas d’une personne, mais il doit pouvoir passer certaines portes.</p>
<p>Un <strong>principal de sécurité</strong> est donc toute entité qui peut recevoir un rôle. Il en existe quatre types :</p>
<table><thead><tr><th>Type</th><th>C’est quoi</th><th>Exemple chez Cotonou Fret</th></tr></thead><tbody>
<tr><td>Utilisateur (user)</td><td>Une personne</td><td>Aïcha</td></tr>
<tr><td>Groupe (group)</td><td>Un ensemble de personnes</td><td>grp-support</td></tr>
<tr><td>Service principal</td><td>L’identité d’une application enregistrée dans Entra</td><td>L’application de suivi quand elle tourne ailleurs que dans Azure</td></tr>
<tr><td>Managed identity (identité managée)</td><td>Une identité donnée automatiquement à une ressource Azure</td><td>La VM qui héberge l’application de suivi</td></tr>
</tbody></table>
<p>Lis le tableau : « un service principal, c’est l’identité d’une application ; une managed identity, c’est l’identité d’une ressource Azure ».</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Service principal</strong> : <strong>l’identité d’une application dans l’annuaire Entra</strong>, un peu comme un compte utilisateur, mais pour un programme. Il s’authentifie avec un secret ou un certificat que tu dois conserver et renouveler.</li>
<li><strong>Managed identity</strong> : <strong>une identité qu’une ressource Azure reçoit automatiquement ; Azure gère le secret à ta place.</strong> Aucun mot de passe à stocker ni à renouveler. C’est la solution à privilégier pour qu’une VM ou une application hébergée dans Azure accède à d’autres ressources Azure.</li>
</ul>
<p><strong>Exemple déroulé.</strong> L’application de suivi s’exécute sur une VM. On active la managed identity de la VM, puis on attribue à cette identité le rôle « Storage Blob Data Reader » sur le compte de stockage des documents (on explique ce rôle plus bas). L’application lit les fichiers sans qu’aucun mot de passe ne soit écrit dans son code.</p>
<p><strong>Erreur fréquente.</strong> Mettre une clé ou un mot de passe dans le code de l’application. Si le code fuit, la clé fuit. La managed identity évite ce risque.</p>` },
    { try: { h: 'Vérifie : managed identity', q: 'Une application sur une VM Azure doit lire des fichiers sans qu’on stocke de secret. Quelle solution et pourquoi ?', a: `<p>Une <strong>managed identity</strong> sur la VM, à laquelle on attribue le rôle de lecture voulu. Azure fournit et renouvelle le secret lui-même : rien à stocker ni à renouveler. Un service principal demande de gérer un secret ; un compte utilisateur dédié demande un mot de passe.</p>` } },

    { h: 'Notion 3 : le scope et l’héritage', html: `<p><strong>Le problème.</strong> Cotonou Fret a 40 resource groups. Donner Reader à Marie groupe par groupe serait interminable.</p>
<p><strong>L’image.</strong> Un passe d’hôtel « bâtiment » ouvre toutes les portes du bâtiment, étages et chambres compris. Un passe « étage 3 » n’ouvre que cet étage. Le droit descend de l’étage supérieur vers les chambres, jamais l’inverse : le passe d’une chambre n’ouvre pas le bâtiment.</p>
<p><strong>Définition.</strong> <strong>L’héritage signifie qu’une attribution faite à un scope s’applique aussi à tous les scopes en dessous.</strong> Les niveaux, du plus large au plus étroit : management group → subscription → resource group → ressource.</p>
<p><strong>Exemple déroulé.</strong> Marie reçoit Reader sur l’abonnement de production. Elle peut donc lire toutes les ressources de tous les resource groups de cet abonnement, y compris une VM créée demain. Si on lui donne Reader sur un seul resource group, elle ne lit que celui-là.</p>
<p><strong>Additivité.</strong> Si une personne a plusieurs attributions, les permissions <strong>s’additionnent</strong>. Bruno est Reader sur l’abonnement et Contributor sur le RG <code>rg-dev</code>. Sur rg-dev il a Contributor (la somme de Reader et Contributor). On ne peut pas retirer un droit hérité en attribuant un rôle plus faible plus bas.</p>
<p><strong>Erreur fréquente.</strong> Penser qu’une attribution sur une ressource « remonte » au resource group. L’héritage ne va que de haut en bas.</p>` },
    { h: 'Schéma : l’héritage descend, jamais ne remonte', svg: "<svg viewBox='0 0 700 310' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Un rôle attribué au niveau abonnement est hérité par le resource group et la ressource ; un rôle attribué plus bas s’ajoute'><rect class='box' x='260' y='14' width='180' height='40' rx='6'/><text class='t tc' x='350' y='39'>Management group</text><rect class='box' x='260' y='84' width='180' height='40' rx='6'/><text class='t tc' x='350' y='109'>Subscription</text><rect class='box' x='260' y='154' width='180' height='40' rx='6'/><text class='t tc' x='350' y='179'>Resource group</text><rect class='box' x='260' y='224' width='180' height='40' rx='6'/><text class='t tc' x='350' y='249'>Ressource (VM)</text><path class='arrow' d='M350 54 L350 84' marker-end='url(#arr)'/><path class='arrow' d='M350 124 L350 154' marker-end='url(#arr)'/><path class='arrow' d='M350 194 L350 224' marker-end='url(#arr)'/><rect class='box2 ok' x='20' y='80' width='190' height='48' rx='6'/><text class='tb' x='32' y='101'>Reader attribué ici</text><text class='ts' x='32' y='119'>hérité par tous les niveaux sous lui</text><path class='arrow' d='M210 104 L260 104' marker-end='url(#arr)'/><rect class='box2 id' x='490' y='150' width='190' height='48' rx='6'/><text class='tb' x='502' y='171'>Contributor attribué ici</text><text class='ts' x='502' y='189'>RG et ressources dessous</text><path class='arrow' d='M490 174 L440 174' marker-end='url(#arr)'/><rect class='box2 warn' x='490' y='222' width='190' height='60' rx='6'/><text class='tb' x='502' y='243'>Sur la VM : Reader</text><text class='ts' x='502' y='261'>+ Contributor = Contributor</text><text class='ts' x='20' y='290'>Un rôle donné à la VM ne remonte pas au RG.</text></svg>", caption: 'Lis de haut en bas : les flèches montrent le sens de l’héritage. Le Reader posé sur l’abonnement (à gauche) descend jusqu’à la VM. Le Contributor posé sur le resource group (à droite) s’ajoute au Reader hérité : sur la VM, les deux se cumulent.' },
    { widget: 'scope' },
    { try: { h: 'Vérifie : héritage', q: 'Bruno est Reader sur l’abonnement et Contributor sur rg-dev. Quel est son accès sur rg-dev ? Et sur rg-prod (même abonnement) ?', a: `<p>Sur <strong>rg-dev</strong> : Contributor (les permissions s’additionnent). Sur <strong>rg-prod</strong> : Reader, hérité de l’abonnement, puisque Contributor n’a été donné que sur rg-dev.</p>` } },
    { callout: 'trap', html: `Piège d’examen : RBAC est <strong>additif</strong>. Aucun rôle plus faible placé plus bas ne retire un droit hérité. Pour interdire, il faut retirer l’attribution au bon niveau (ou une règle d’une autre nature, comme Azure Policy, qu’on verra plus loin).` },

    { h: 'Notion 4 : les rôles intégrés à connaître', html: `<p><strong>Le problème.</strong> Azure contient des centaines de permissions. Les assembler soi-même à chaque fois serait fastidieux : Microsoft fournit donc des rôles <strong>intégrés (built-in)</strong> prêts à l’emploi.</p>
<p>Lis le tableau : « avec le rôle de la première colonne, on peut… ».</p>
<table><thead><tr><th>Rôle</th><th>Permet</th></tr></thead><tbody>
<tr><td><strong>Owner</strong></td><td>Tout, y compris donner des rôles aux autres</td></tr>
<tr><td><strong>Contributor</strong></td><td>Tout créer, modifier, supprimer, mais <strong>pas</strong> donner de rôles</td></tr>
<tr><td><strong>Reader</strong></td><td>Voir, sans rien modifier</td></tr>
<tr><td><strong>User Access Administrator</strong></td><td>Seulement gérer les attributions de rôles</td></tr>
<tr><td><strong>Virtual Machine Contributor</strong></td><td>Gérer les VM (pas le réseau ni le stockage associés)</td></tr>
<tr><td><strong>Storage Blob Data Reader</strong></td><td>Lire les fichiers (blobs) d’un compte de stockage</td></tr>
</tbody></table>
<p>D’autres rôles spécialisés existent (Network Contributor, Monitoring Reader, Cost Management Reader…). On les rencontrera quand le sujet viendra.</p>
<p><strong>Exemple déroulé : le moindre privilège.</strong> L’équipe support doit redémarrer les VM de production. Options : Owner sur l’abonnement (trop : peut tout et donner des rôles), Contributor sur l’abonnement (trop large), <strong>Virtual Machine Contributor sur rg-prod</strong> (juste ce qu’il faut). Le principe du <strong>moindre privilège</strong> : le rôle le plus étroit, au scope le plus bas qui suffit.</p>
<p><strong>Erreur fréquente.</strong> Donner Owner « pour que ça marche ». Owner permet aussi de supprimer, de donner des droits à n’importe qui.</p>` },
    { callout: 'trap', html: `Piège d’examen : Contributor ne peut <strong>pas</strong> attribuer de rôles. Pour « déléguer la gestion des accès sans donner Contributor ni Owner », la réponse est <em>User Access Administrator</em>.` },
    { try: { h: 'Vérifie : choisir un rôle', q: 'Dossou doit pouvoir donner des accès aux collègues sur rg-prod, sans pouvoir créer ni supprimer de ressources. Quel rôle, sur quel scope ?', a: `<p><strong>User Access Administrator</strong> sur <strong>rg-prod</strong>. Il ne gère que les attributions de rôles. Owner permettrait aussi de supprimer ; Contributor ne peut pas donner de rôles.</p>` } },

    { h: 'Notion 5 : plan de contrôle et plan de données', html: `<p><strong>Le problème.</strong> Un développeur est Contributor sur le compte de stockage des documents de Cotonou Fret. Il tente de lire un fichier dedans avec son compte Entra : accès refusé. Pourquoi ? Contributor n’est-il pas « presque Owner » ?</p>
<p><strong>L’image.</strong> Une banque : le directeur d’agence a le droit d’<em>ouvrir ou fermer un coffre, d’en changer la serrure</em>. Il n’a pas forcément le droit de <em>lire le contenu</em> des papiers dans le coffre de chaque client. Gérer le coffre et lire ce qu’il contient sont deux droits différents.</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Plan de contrôle (control plane)</strong> : <strong>les actions qui gèrent la ressource elle-même</strong> : la créer, la modifier, la supprimer, la configurer. Elles passent par ARM, le guichet de gestion.</li>
<li><strong>Plan de données (data plane)</strong> : <strong>les actions qui agissent sur le contenu de la ressource</strong> : lire un fichier, écrire un message, lire un secret.</li>
</ul>
<p>Un <strong>compte de stockage (storage account)</strong> est un service Azure qui garde des fichiers (appelés <em>blobs</em>) : pense à un disque dur en ligne. Un <strong>Key Vault</strong> (« coffre de secrets ») est un service Azure qui garde des mots de passe, clés et certificats ; lire un secret dedans est aussi une action du plan de données.</p>
<p><strong>Exemple déroulé.</strong> Le développeur est Contributor sur le compte de stockage <code>stcotonoufretdocs</code> : il peut le créer, le supprimer, changer sa configuration (plan de contrôle). Mais lire le fichier <code>facture-001.pdf</code> est une action du plan de données : le rôle Contributor ne la contient pas. Solution : lui attribuer <strong>Storage Blob Data Reader</strong>, qui contient l’action de plan de données « lire un blob ».</p>
<p><strong>Erreur fréquente.</strong> Donner Owner pour « débloquer ». Owner non plus ne donne pas automatiquement les droits de données : il faut le rôle de données.</p>` },
    { h: 'Schéma : gérer le compte ou lire un fichier', svg: "<svg viewBox='0 0 700 260' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Plan de contrôle : gérer le compte de stockage. Plan de données : lire les fichiers dedans'><rect class='box2 cp' x='20' y='30' width='310' height='200' rx='10'/><text class='tb' x='36' y='56'>Plan de contrôle</text><text class='ts' x='36' y='76'>gérer la ressource (ARM)</text><rect class='box' x='36' y='92' width='278' height='30' rx='6'/><text class='ts' x='46' y='112'>Créer / supprimer le compte de stockage</text><rect class='box' x='36' y='130' width='278' height='30' rx='6'/><text class='ts' x='46' y='150'>Démarrer une VM</text><rect class='box' x='36' y='168' width='278' height='30' rx='6'/><text class='ts' x='46' y='188'>Changer la configuration</text><text class='ts' x='36' y='218'>Rôle type : Contributor</text><rect class='box2 st' x='370' y='30' width='310' height='200' rx='10'/><text class='tb' x='386' y='56'>Plan de données</text><text class='ts' x='386' y='76'>agir sur le contenu</text><rect class='box' x='386' y='92' width='278' height='30' rx='6'/><text class='ts' x='396' y='112'>Lire le fichier facture-001.pdf</text><rect class='box' x='386' y='130' width='278' height='30' rx='6'/><text class='ts' x='396' y='150'>Écrire un nouveau fichier</text><rect class='box' x='386' y='168' width='278' height='30' rx='6'/><text class='ts' x='396' y='188'>Lire un secret (Key Vault)</text><text class='ts' x='386' y='218'>Rôle type : Storage Blob Data Reader</text></svg>", caption: 'Lis les deux colonnes comme deux portes différentes. À gauche, ce qui concerne le compte lui-même (le coffre) ; à droite, ce qui concerne ce qu’il contient. Avoir la clé de gauche n’ouvre pas la porte de droite.' },
    { try: { h: 'Vérifie : plan de données', q: 'Un développeur Contributor sur le compte de stockage ne peut pas lire un fichier avec son compte Entra. Quel rôle ajoutes-tu et pourquoi Contributor ne suffit-il pas ?', a: `<p>On ajoute <strong>Storage Blob Data Reader</strong>. Contributor ne contient que des actions du <strong>plan de contrôle</strong> (gérer le compte) ; lire un fichier est une action du <strong>plan de données</strong>, qui exige un rôle de données.</p>` } },

    { h: 'Notion 6 : lire une définition de rôle (JSON)', html: `<p><strong>Le problème.</strong> Aucun rôle intégré ne convient exactement : l’équipe support doit voir et redémarrer les VM, mais pas les supprimer, pas les créer. On crée un <strong>rôle personnalisé (custom role)</strong>, décrit par un fichier JSON (un format texte où l’on écrit des champs et des valeurs).</p>
<p>Voici le fichier. On explique ensuite <em>chaque</em> champ.</p>
<pre>{
  "Name": "Support VM Operator",
  "IsCustom": true,
  "Description": "Voir et redémarrer les VM.",
  "Actions": [
    "Microsoft.Compute/virtualMachines/read",
    "Microsoft.Compute/virtualMachines/restart/action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/&lt;idAbonnement&gt;"]
}</pre>
<ul>
<li><strong>Name</strong> et <strong>Description</strong> : le nom du rôle et sa description lisible.</li>
<li><strong>IsCustom</strong> : <code>true</code> pour un rôle personnalisé, <code>false</code> pour un rôle intégré.</li>
<li><strong>Actions</strong> : <strong>la liste des opérations du plan de contrôle autorisées.</strong> Format <code>Fournisseur/type/opération</code>. <code>Microsoft.Compute</code> est le fournisseur des machines virtuelles ; <code>virtualMachines</code> le type de ressource ; <code>read</code> l’opération « lire » ; <code>restart/action</code> l’opération « redémarrer ». Le joker <code>*</code> remplace « n’importe lequel » (par ex. <code>Microsoft.Compute/*/read</code>).</li>
<li><strong>NotActions</strong> : <strong>des opérations retirées de la liste Actions.</strong> Attention : <strong>ce n’est pas un refus.</strong> Si un autre rôle de la même personne accorde l’opération, elle reste permise.</li>
<li><strong>DataActions</strong> et <strong>NotDataActions</strong> : la même chose pour le plan de données (lire un blob, lire un secret). Ici vides : ce rôle ne touche pas aux données.</li>
<li><strong>AssignableScopes</strong> : <strong>les scopes où ce rôle peut être attribué.</strong> Ici, uniquement cet abonnement. On ne pourrait pas l’attribuer sur un autre abonnement sans l’ajouter ici.</li>
</ul>
<p><strong>Exemple déroulé.</strong> Lecture ligne à ligne : le rôle « Support VM Operator » autorise de <em>voir</em> les VM (<code>read</code>) et de les <em>redémarrer</em> (<code>restart/action</code>). Il n’autorise ni suppression ni création : ces opérations ne sont pas listées. Il peut être attribué sur l’abonnement indiqué (ou sous lui).</p>
<p><strong>Comment le créer.</strong> Portail : Access control (IAM) → <strong>Add</strong> → <strong>Add custom role</strong> → <em>Clone a role</em> (on part d’un rôle existant) → onglet <em>Permissions</em> ajouter / retirer → <em>Assignable scopes</em> → Review + create. Il faut un rôle comme Owner ou User Access Administrator pour le créer.</p>
<pre>az role definition create --role-definition support-vm-operator.json\naz role assignment create --assignee-object-id &lt;idGroupe&gt; --assignee-principal-type Group --role 'Support VM Operator' --scope /subscriptions/&lt;idAbonnement&gt;/resourceGroups/rg-prod</pre>
<p>Limite : 5000 rôles personnalisés par tenant.</p>
<p><strong>Erreur fréquente.</strong> Croire que NotActions « interdit » : si Contributor est aussi attribué à la personne, l’opération reste permise.</p>` },
    { try: { h: 'Vérifie : définition JSON', q: 'Dans le JSON ci-dessus, le support peut-il supprimer une VM ? Et attribuer le rôle sur un autre abonnement ?', a: `<p>Non pour les deux. La suppression (<code>virtualMachines/delete</code>) n’est pas dans <strong>Actions</strong> : elle n’est donc pas autorisée. Et <strong>AssignableScopes</strong> ne contient que cet abonnement : pour un autre, il faudrait l’ajouter.</p>` } },

    { h: 'Voir les accès : IAM, Check access, deny assignments', html: `<p>Sur chaque niveau Azure, le menu <strong>Access control (IAM)</strong> montre les accès :</p>
<ul>
<li><strong>Check access</strong> : tu saisis un utilisateur ; Azure affiche ses droits <em>effectifs</em> à ce niveau (héritage compris).</li>
<li><strong>Role assignments</strong> : la liste de qui a quoi. La colonne <em>Scope</em> dit « This resource » (attribué ici) ou « (Inherited) » (hérité d’un niveau plus haut).</li>
<li><strong>Roles</strong> : les définitions de rôles disponibles. <strong>Deny assignments</strong> : les refus.</li>
</ul>
<p>Un <strong>deny assignment</strong> est <strong>un refus qui l’emporte sur les rôles.</strong> Il est créé par Azure pour protéger certaines ressources (par exemple pour protéger des applications installées par un éditeur) ; tu n’en crées pas à la main.</p>
<p><strong>Limites à retenir</strong> : 5000 attributions de rôles par abonnement ; 500 par management group.</p>
<pre>az role assignment list --assignee aicha@cotonoufret.com --all --output table\nGet-AzRoleAssignment -SignInName aicha@cotonoufret.com</pre>` },
    { callout: 'aws', html: `Côté AWS : une politique IAM attachée à un utilisateur ressemble à une attribution de rôle ; mais en AWS la politique contient les permissions et est attachée à l’identité, alors qu’en Azure le rôle est attribué à un scope et hérité vers le bas. NotActions rappelle NotAction, mais n’est pas un refus explicite.` },

    { h: 'Deux scénarios d’examen, étape par étape', html: `<p><strong>Scénario 1.</strong> « L’équipe support doit démarrer et arrêter les VM du resource group rg-prod, sans pouvoir créer de réseaux. Quelle est la meilleure solution ? Choix : Owner sur l’abonnement ; Virtual Machine Contributor sur rg-prod ; Contributor sur l’abonnement ; Reader sur rg-prod. »</p>
<ol>
<li><strong>Contrainte</strong> : démarrer/arrêter des VM (donc écrire), uniquement rg-prod, pas de réseaux. Mot-clé implicite : moindre privilège.</li>
<li><strong>Élimination</strong> : Owner sur l’abonnement : trop large. Contributor sur l’abonnement : trop large et permet de créer des réseaux. Reader : ne permet pas d’agir.</li>
<li><strong>Réponse</strong> : Virtual Machine Contributor sur rg-prod.</li>
</ol>
<p><strong>Scénario 2.</strong> « Un développeur Contributor sur un compte de stockage reçoit une erreur en lisant un blob avec son compte Entra. Que dois-tu attribuer ? »</p>
<ol>
<li><strong>Contrainte</strong> : il peut gérer le compte (contrôle) mais pas lire un fichier (données).</li>
<li><strong>Élimination</strong> : Owner : trop large et il n’inclut pas les données ; Reader sur le RG : plan de contrôle seulement ; Monitoring Reader : supervision.</li>
<li><strong>Réponse</strong> : Storage Blob Data Reader (rôle de données).</li>
</ol>` },

    { callout: 'retain', html: `<ul>
<li>Une attribution = principal (qui) + rôle (quoi) + scope (où). On attribue de préférence à des groupes.</li>
<li>Principaux : utilisateur, groupe, service principal (identité d’une application), managed identity (identité d’une ressource Azure, sans secret à gérer).</li>
<li>Héritage : de haut en bas (management group → subscription → resource group → ressource). Les droits s’additionnent.</li>
<li>Owner = tout ; Contributor = tout sauf donner des rôles ; Reader = lire ; User Access Administrator = gérer les accès.</li>
<li>Plan de contrôle = gérer la ressource (Actions) ; plan de données = le contenu (DataActions).</li>
<li>Dans un rôle JSON : Actions autorise, NotActions retire (ce n’est pas un refus), AssignableScopes dit où l’attribuer.</li>
<li>Limites : 5000 attributions par abonnement, 500 par management group.</li>
</ul>` }
  ],
  awsBridge: 'Les politiques IAM d’AWS sont du JSON attaché à une identité (ou une ressource), avec des Allow et Deny explicites, et un Deny l’emporte toujours. Azure RBAC : des rôles qui autorisent seulement, additifs, attribués à un scope hiérarchique avec héritage ; le refus existe via des deny assignments gérés par Azure. Équivalents : service principal ≈ utilisateur IAM programmatique, managed identity ≈ rôle IAM d’instance, Owner ≈ AdministratorAccess, Reader ≈ ReadOnlyAccess.',
  keyPoints: [
    'Attribution = principal + rôle + scope ; attribue de préférence à des groupes.',
    'Principaux : user, group, service principal, managed identity.',
    'Scopes : management group, subscription, resource group, ressource ; héritage descendant.',
    'RBAC est additif ; pas de refus manuel (deny assignments créés par Azure).',
    'Actions = plan de contrôle, DataActions = plan de données ; NotActions n’est pas un refus.',
    'Contributor ne peut pas attribuer de rôles ; User Access Administrator le peut.',
    'Limites : 5000 attributions par abonnement, 500 par management group, 5000 rôles personnalisés par tenant.'
  ],
  glossary: [
    { term: 'Azure RBAC', def: 'Système qui décide qui peut faire quoi sur les ressources Azure.' },
    { term: 'Role assignment', def: 'Attribution : lien entre un principal, un rôle et un scope.' },
    { term: 'Security principal', def: 'Entité à qui on donne un rôle : utilisateur, groupe, service principal, managed identity.' },
    { term: 'Service principal', def: 'Identité d’une application dans Entra ; s’authentifie avec un secret ou un certificat.' },
    { term: 'Managed identity', def: 'Identité donnée automatiquement à une ressource Azure ; Azure gère le secret.' },
    { term: 'Scope', def: 'Niveau où s’applique une attribution : management group, subscription, resource group, ressource.' },
    { term: 'Héritage', def: 'Une attribution s’applique aussi à tous les niveaux en dessous.' },
    { term: 'Moindre privilège', def: 'Donner le rôle le plus étroit, au scope le plus bas qui suffit.' },
    { term: 'Plan de contrôle', def: 'Actions qui gèrent la ressource : créer, modifier, supprimer.' },
    { term: 'Plan de données', def: 'Actions qui agissent sur le contenu : lire un fichier, lire un secret.' },
    { term: 'Actions / NotActions', def: 'Opérations de contrôle autorisées / retirées d’un rôle (NotActions n’est pas un refus).' },
    { term: 'DataActions', def: 'Opérations du plan de données autorisées par un rôle.' },
    { term: 'AssignableScopes', def: 'Scopes où un rôle peut être attribué.' },
    { term: 'Deny assignment', def: 'Refus créé par Azure qui l’emporte sur les rôles.' },
    { term: 'Compte de stockage (storage account)', def: 'Service Azure qui garde des fichiers (blobs) : un disque dur en ligne.' },
    { term: 'Machine virtuelle (VM)', def: 'Ordinateur simulé qui tourne dans le cloud.' },
    { term: 'JSON', def: 'Format texte où l’on écrit des champs et leurs valeurs.' }
  ],
  lab: {
    title: 'Gérer abonnements et RBAC (inspiré de LAB_02a)',
    goal: 'Attribuer un rôle intégré à un groupe, vérifier l’héritage et créer un rôle personnalisé.',
    cost: 'Gratuit (un resource group vide suffit, aucune ressource facturable)',
    steps: [
      'Portail Azure (portal.azure.com) : barre de recherche en haut, tape « Resource groups », clique Create : nom rg-rbac-lab, région West Europe, Review + create → Create.',
      'Entra : crée un groupe de sécurité grp-support et un utilisateur test (voir leçon 1).',
      'Ouvre rg-rbac-lab → menu de gauche Access control (IAM) → Add → Add role assignment. Onglet Role : cherche Virtual Machine Contributor, Next. Onglet Members : Select members, choisis grp-support, Review + assign.',
      'Onglet Role assignments : repère la colonne Scope. Remonte à l’abonnement (barre de recherche → Subscriptions → ton abonnement → Access control (IAM)) et repère les rôles hérités.',
      'Reviens sur rg-rbac-lab → Check access : saisis l’utilisateur test et lis ses droits effectifs.',
      'Enregistre dans un fichier support-vm-operator.json le JSON de la section « Lire une définition de rôle » (read + restart), en remplaçant <idAbonnement> par l’ID de ton abonnement. Portail : Access control (IAM) → Add → Add custom role → Start from JSON → téléverse le fichier → Review + create.',
      'Avec un compte seulement Contributor, essaie d’ajouter une attribution : constate l’échec.'
    ],
    cli: "az group create -n rg-rbac-lab -l westeurope\nGID=$(az ad group show -g grp-support --query id -o tsv)\naz role assignment create --assignee-object-id $GID --assignee-principal-type Group --role 'Virtual Machine Contributor' --resource-group rg-rbac-lab\naz role assignment list --resource-group rg-rbac-lab --output table\n# support-vm-operator.json = le JSON écrit à l’étape précédente\naz role definition create --role-definition support-vm-operator.json\n# PowerShell\nNew-AzRoleAssignment -ObjectId $GID -RoleDefinitionName 'Reader' -ResourceGroupName rg-rbac-lab\nGet-AzRoleAssignment -ResourceGroupName rg-rbac-lab",
    cleanup: "az role definition delete --name 'Support VM Operator'\naz group delete -n rg-rbac-lab --yes --no-wait",
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_02a_Manage_Subscriptions_and_RBAC_Entra.html'
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce qu’Azure RBAC ?', u: 'https://learn.microsoft.com/fr-fr/azure/role-based-access-control/overview' },
    { t: 'Microsoft Learn — Rôles intégrés Azure', u: 'https://learn.microsoft.com/fr-fr/azure/role-based-access-control/built-in-roles' },
    { t: 'Microsoft Learn — Rôles personnalisés Azure', u: 'https://learn.microsoft.com/fr-fr/azure/role-based-access-control/custom-roles' },
    { t: 'Microsoft Learn — Comprendre les définitions de rôles', u: 'https://learn.microsoft.com/fr-fr/azure/role-based-access-control/role-definitions' }
  ],
  flashcards: [
    { q: 'Les 3 éléments d’une attribution de rôle ?', a: 'Principal (qui), rôle (quoi), scope (où).' },
    { q: 'Quatre types de principaux de sécurité ?', a: 'User, group, service principal, managed identity.' },
    { q: 'Service principal vs managed identity ?', a: 'Service principal = identité d’une application (secret à gérer) ; managed identity = identité d’une ressource Azure (secret géré par Azure).' },
    { q: 'Scopes du plus large au plus étroit ?', a: 'Management group, subscription, resource group, ressource.' },
    { q: 'Dans quel sens va l’héritage ?', a: 'De haut en bas, jamais de bas en haut.' },
    { q: 'RBAC est-il additif ?', a: 'Oui : les permissions de toutes les attributions s’additionnent.' },
    { q: 'Rôle qui fait tout, y compris donner des rôles ?', a: 'Owner.' },
    { q: 'Rôle qui fait tout sauf donner des rôles ?', a: 'Contributor.' },
    { q: 'Rôle qui ne gère que les attributions ?', a: 'User Access Administrator.' },
    { q: 'Plan de contrôle vs plan de données ?', a: 'Contrôle = gérer la ressource (Actions) ; données = agir sur son contenu (DataActions).' },
    { q: 'NotActions est-il un refus ?', a: 'Non : il retire des permissions de la liste Actions ; un autre rôle peut les redonner.' },
    { q: 'Quel champ dit où un rôle personnalisé peut être attribué ?', a: 'AssignableScopes.' }
  ],
  quiz: [
    { id: 'id-03-q1', type: 'single', q: 'L’équipe support de Cotonou Fret doit démarrer et arrêter les VM du resource group rg-prod, sans pouvoir créer de réseaux. Quel est le meilleur choix ?', choices: ['Owner sur l’abonnement', 'Virtual Machine Contributor sur rg-prod', 'Contributor sur l’abonnement', 'Reader sur rg-prod'], answer: 1, explain: 'Le besoin est « gérer les VM, uniquement sur rg-prod » : le moindre privilège est Virtual Machine Contributor au scope rg-prod. Owner et Contributor sur l’abonnement sont trop larges ; Reader ne permet pas de démarrer ou d’arrêter.' },
    { id: 'id-03-q2', type: 'single', q: 'Carine est Contributor sur l’abonnement. Elle doit attribuer le rôle Reader à un collègue mais n’y parvient pas. Que lui donnes-tu avec le MOINS de privilèges ?', choices: ['Owner sur l’abonnement', 'User Access Administrator sur l’abonnement', 'Global Administrator', 'Contributor sur le management group'], answer: 1, explain: 'Contributor ne peut pas attribuer de rôles. User Access Administrator ne gère que les attributions : c’est le moins de privilèges. Owner donne trop ; Global Administrator est un rôle Entra, sans droit Azure par défaut.' },
    { id: 'id-03-q3', type: 'single', q: 'Bruno est Reader sur l’abonnement et Contributor sur le resource group rg-dev. Quel est son accès sur rg-dev ?', choices: ['Reader', 'Contributor', 'Aucun accès', 'Owner'], answer: 1, explain: 'Les permissions de toutes les attributions s’additionnent. Sur rg-dev il cumule le Reader hérité de l’abonnement et le Contributor attribué sur le RG : il a donc Contributor.' },
    { id: 'id-03-q4', type: 'single', q: 'Un développeur est Contributor sur un compte de stockage mais reçoit une erreur d’autorisation en lisant un blob avec son compte Entra. Que dois-tu attribuer ?', choices: ['Owner sur le compte de stockage', 'Storage Blob Data Reader', 'Reader sur le resource group', 'Monitoring Reader'], answer: 1, explain: 'Lire un blob est une action du plan de données ; Contributor ne contient que le plan de contrôle. Il faut un rôle de données comme Storage Blob Data Reader. Owner est trop large et ne règle pas le plan de données ; Reader et Monitoring Reader n’ouvrent pas les données.' },
    { id: 'id-03-q5', type: 'single', q: 'Tu veux donner le même rôle à 40 utilisateurs de la Finance. Quelle approche limite le nombre d’attributions et simplifie l’audit ?', choices: ['40 attributions individuelles', 'Un groupe de sécurité et une seule attribution', 'Un rôle personnalisé par utilisateur', 'Un service principal partagé'], answer: 1, explain: 'On attribue à un groupe : une seule attribution à suivre et à auditer, qui reste valable quand des personnes arrivent ou partent (on change l’appartenance au groupe, pas les attributions). Avec 40 attributions individuelles, il faut les retrouver une à une à chaque départ. Un service principal partagé est une mauvaise pratique : c’est l’identité d’une application, pas d’une équipe ; plusieurs personnes utiliseraient le même secret et on ne saurait plus qui a fait quoi.' },
    { id: 'id-03-q6', type: 'single', q: 'Ton rôle personnalisé a dans AssignableScopes uniquement /subscriptions/AAA. Peux-tu l’attribuer sur l’abonnement BBB ?', choices: ['Oui', 'Non, il faut ajouter BBB à AssignableScopes', 'Oui si tu es Owner', 'Oui via PowerShell'], answer: 1, explain: 'AssignableScopes liste les seuls scopes où le rôle peut être attribué. Sans BBB dans la liste, l’attribution est impossible, quel que soit ton rôle ou ton outil.' },
    { id: 'id-03-q7', type: 'single', q: 'Une application tourne sur une VM Azure et doit lire des blobs sans qu’on stocke de secret. Que configures-tu ?', choices: ['Un compte utilisateur dédié avec mot de passe', 'Une managed identity avec Storage Blob Data Reader', 'Une clé de compte dans le code', 'Owner sur la VM'], answer: 1, explain: 'La managed identity est une identité de ressource dont Azure gère le secret ; on lui attribue le rôle de données voulu. Un compte utilisateur ou une clé dans le code supposent un secret à stocker ; Owner donne bien trop.' },
    { id: 'id-03-q8', type: 'multi', q: 'Quelles affirmations sur Azure RBAC sont exactes ? (Choisis 2 réponses)', choices: ['Les permissions sont héritées vers les scopes enfants', 'NotActions crée un refus explicite prioritaire', 'Les permissions de plusieurs attributions s’additionnent', 'Un rôle attribué sur une ressource est hérité par son resource group'], answer: [0, 2], explain: 'L’héritage va du parent vers l’enfant, et les attributions s’additionnent. NotActions retire des permissions sans refuser si un autre rôle les redonne. L’héritage ne remonte jamais.' },
    { id: 'id-03-q9', type: 'multi', q: 'Quels éléments sont des principaux de sécurité ? (Choisis 2 réponses)', choices: ['Service principal', 'Resource group', 'Managed identity', 'Tag'], answer: [0, 2], explain: 'Un service principal et une managed identity sont des identités qui peuvent recevoir un rôle. Un resource group est un scope (un « où ») ; un tag est une étiquette.' },
    { id: 'id-03-q10', type: 'yesno', q: 'Cotonou Fret a un abonnement de production avec plusieurs resource groups. Pour chaque énoncé, indique s’il est vrai.', statements: ['Un Contributor peut attribuer des rôles RBAC.', 'Un rôle attribué au niveau de l’abonnement est hérité par tous ses resource groups.', 'Un Owner peut créer des rôles personnalisés.'], answer: [false, true, true], explain: 'Contributor ne peut pas attribuer de rôles. L’héritage descend de l’abonnement vers tous ses resource groups. Owner a les droits pour créer des rôles personnalisés.' }
  ]
};

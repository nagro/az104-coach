module.exports = {
  id: 'id-05',
  title: 'Verrous, tags et organisation des ressources',
  minutes: 40,
  hook: `Vendredi 17 h chez Cotonou Fret. Un technicien nettoie « ce qui traîne » et supprime le resource group qui contient l’application de suivi, en pensant que c’était un test. Même un Owner peut se tromper. Autre problème : la facture Azure arrive et personne ne sait quelle équipe consomme quoi. Et la direction demande de passer des ressources du resource group de test à celui de production. Cette leçon donne trois outils : les verrous (contre les erreurs), les étiquettes (pour s’y retrouver) et le déplacement de ressources.`,
  objectives: [
    'Poser un verrou CanNotDelete ou ReadOnly et connaître ses effets secondaires',
    'Utiliser les tags : limites, non-héritage, Policy pour les imposer',
    'Déplacer une ressource : ce qui change, ce qui ne change pas',
    'Créer et organiser des management groups, déplacer une subscription'
  ],
  sections: [
    { callout: 'recap', html: `<ul>
<li><strong>Resource group (RG)</strong> : un dossier qui regroupe des ressources liées. Une <strong>ressource</strong> est un objet Azure (VM, compte de stockage…).</li>
<li><strong>Scope et héritage</strong> : ce qu’on pose à un niveau (management group, subscription, resource group, ressource) vaut aussi pour les niveaux en dessous.</li>
<li><strong>Owner</strong> : le rôle Azure qui peut tout faire, y compris donner des rôles. <strong>User Access Administrator</strong> : ne gère que les accès. <strong>Contributor</strong> : tout sauf donner des rôles.</li>
<li><strong>Azure Policy</strong> : des règles sur les ressources, avec des effets. <strong>Deny</strong> refuse ; <strong>Modify</strong> ajoute ou corrige des propriétés ; une <strong>remediation task</strong> corrige l’existant.</li>
<li><strong>Région</strong> : l’endroit géographique où une ressource est hébergée.</li>
</ul>` },

    { h: 'Notion 1 : les verrous (resource locks)', html: `<p><strong>Le problème.</strong> RBAC dit « Aïcha peut supprimer ». Mais Aïcha, ou n’importe quel Owner, peut se tromper un vendredi soir. Il faut un garde-fou qui s’impose même à ceux qui ont le droit.</p>
<p><strong>L’image.</strong> Le cadenas sur le tiroir des contrats : même le directeur doit d’abord enlever le cadenas, ce qui lui laisse le temps de réfléchir.</p>
<p><strong>Définition.</strong> <strong>Un verrou (lock) protège un scope (subscription, resource group ou ressource) contre la suppression ou la modification accidentelle, quel que soit le rôle de la personne.</strong> Deux niveaux :</p>
<ul>
<li><strong>CanNotDelete</strong> (« Delete » dans le portail) : <strong>on peut lire et modifier, mais pas supprimer.</strong></li>
<li><strong>ReadOnly</strong> : <strong>on ne peut que lire, rien changer ni supprimer.</strong> Équivalent à n’avoir que le rôle Reader sur la ressource, pour tout le monde.</li>
</ul>
<p><strong>Héritage.</strong> Un verrou posé sur un resource group s’applique à toutes ses ressources, y compris celles ajoutées plus tard. Si plusieurs verrous se cumulent, le plus restrictif l’emporte.</p>
<p><strong>Exemple déroulé.</strong></p>
<ol>
<li>Carine pose un verrou <strong>CanNotDelete</strong> sur <code>rg-prod</code>. Portail : ouvre rg-prod → menu <strong>Settings</strong> → <strong>Locks</strong> → <strong>Add</strong> → nom <em>no-delete</em>, Lock type <strong>Delete</strong> → OK.</li>
<li>Dossou, qui est Owner, tente de supprimer la VM <code>vm-web</code> de rg-prod : refus, car le verrou est hérité.</li>
<li>Dossou peut en revanche modifier la taille de la VM : CanNotDelete autorise la modification.</li>
<li>Pour supprimer vraiment, il faut d’abord <strong>retirer le verrou</strong>.</li>
</ol>
<pre>az lock create --name no-delete --lock-type CanNotDelete --resource-group rg-prod\naz lock list --resource-group rg-prod --output table\nNew-AzResourceLock -LockName no-delete -LockLevel CanNotDelete -ResourceGroupName rg-prod -Force</pre>
<p><strong>Qui peut poser ou retirer un verrou ?</strong> Il faut la permission <code>Microsoft.Authorization/locks/*</code>. Parmi les rôles intégrés, seuls <strong>Owner</strong> et <strong>User Access Administrator</strong> l’ont. <strong>Contributor ne peut pas.</strong></p>
<p><strong>Erreur fréquente.</strong> Croire que le verrou remplace RBAC. Il le complète : RBAC décide <em>qui</em> peut agir, le verrou bloque <em>certaines actions</em> pour tout le monde.</p>` },
    { h: 'Schéma : un verrou hérité arrête même un Owner', svg: "<svg viewBox='0 0 700 270' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Un verrou sur un resource group est hérité par ses ressources et bloque la suppression demandée par un Owner'><rect class='box2 warn' x='20' y='20' width='330' height='230' rx='10'/><text class='tb' x='36' y='46'>rg-prod</text><text class='ts' x='36' y='64'>Verrou : CanNotDelete</text><rect class='box' x='36' y='80' width='298' height='44' rx='6'/><text class='t' x='48' y='107'>vm-web (verrou hérité)</text><rect class='box' x='36' y='136' width='298' height='44' rx='6'/><text class='t' x='48' y='163'>stdocs (verrou hérité)</text><rect class='box' x='36' y='192' width='298' height='44' rx='6'/><text class='t' x='48' y='219'>Ressource ajoutée plus tard : idem</text><rect class='box2 id' x='420' y='30' width='260' height='60' rx='8'/><text class='tb' x='434' y='56'>Dossou : Owner</text><text class='ts' x='434' y='76'>veut supprimer vm-web</text><path class='arrow' d='M420 70 L350 100' marker-end='url(#arr)'/><rect class='box2 ko' x='420' y='130' width='260' height='60' rx='8'/><text class='tb' x='434' y='156'>Refusé par le verrou</text><text class='ts' x='434' y='176'>retirer d’abord le lock</text><rect class='box2 ok' x='420' y='210' width='260' height='40' rx='8'/><text class='ts' x='434' y='235'>Lire et modifier : autorisés</text></svg>", caption: 'Lis de gauche à droite : le verrou (jaune) est posé sur le resource group et descend sur chaque ressource. Dossou (Owner) demande la suppression ; la flèche aboutit à « Refusé ». Le cadre vert rappelle ce que CanNotDelete laisse faire.' },
    { try: { h: 'Vérifie : verrous', q: 'Un verrou CanNotDelete est posé sur rg-prod. Dossou (Owner) peut-il (1) supprimer vm-web, (2) agrandir vm-web ? Alice, Contributor, peut-elle retirer le verrou ?', a: `<p>(1) Non : le verrou est hérité et s’impose même à un Owner. (2) Oui : CanNotDelete autorise la modification. Alice (Contributor) ne peut <strong>pas</strong> retirer le verrou : il faut Owner ou User Access Administrator.</p>` } },
    { h: 'Les surprises du verrou ReadOnly', html: `<p><strong>Le problème.</strong> ReadOnly paraît inoffensif (« on ne fait que lire »). En réalité il bloque des opérations qui semblent de la lecture.</p>
<p><strong>Pourquoi.</strong> Azure classe les opérations selon leur nature technique. Chaque demande envoyée à Azure utilise une méthode : <strong>GET</strong> = demander une information sans rien changer ; <strong>POST</strong> = lancer une action. Certaines demandes qui servent à obtenir une information sont pourtant des POST : « List keys » demande les clés mais est envoyée comme une action. ReadOnly bloque tout ce qui n’est pas un GET.</p>
<p><strong>Exemples déroulés.</strong></p>
<ul>
<li><strong>Compte de stockage</strong> : afficher les <em>clés d’accès</em> (les « mots de passe » du compte) est l’opération « List keys », de type POST. Avec ReadOnly, le portail ne peut plus les afficher.</li>
<li><strong>Resource group en ReadOnly</strong> : impossible d’y créer ou modifier des ressources, et même de démarrer ou arrêter une VM (ce sont des opérations POST).</li>
</ul>
<p><strong>Erreur fréquente.</strong> Poser ReadOnly pour « protéger » une production, puis ne plus pouvoir redémarrer une VM ni gérer un compte de stockage. Pour éviter les suppressions, CanNotDelete suffit presque toujours.</p>` },
    { callout: 'trap', html: `Piège d’examen : ReadOnly sur un compte de stockage bloque « List keys » (clés non affichables) ; ReadOnly sur un resource group bloque aussi le démarrage et l’arrêt des VM. CanNotDelete laisse tout faire sauf supprimer. Seuls Owner et User Access Administrator gèrent les verrous.` },

    { h: 'Notion 2 : les tags (étiquettes)', html: `<p><strong>Le problème.</strong> La facture mensuelle de Cotonou Fret arrive : 4 200 €. La direction demande « combien pour la Finance, combien pour le Support ? ». Azure ne le sait pas, car rien dans une ressource n’indique à quel service elle appartient.</p>
<p><strong>L’image.</strong> Les étiquettes colorées sur les dossiers d’un classeur : « Finance » en vert, « Support » en bleu. On peut ensuite retrouver et additionner par couleur.</p>
<p><strong>Définition.</strong> <strong>Un tag est une paire « nom : valeur » posée sur une ressource, un resource group ou une subscription, pour la classer.</strong> Exemples : <code>CostCenter : 1042</code>, <code>Env : prod</code>.</p>
<p><strong>Les limites</strong> (à connaître pour l’examen) :</p>
<ul>
<li>Jusqu’à <strong>50 tags</strong> par ressource, resource group ou subscription.</li>
<li>Nom de tag : jusqu’à 512 caractères (128 pour les comptes de stockage). Valeur : jusqu’à 256 caractères.</li>
<li>Tous les types de ressources ne gèrent pas les tags.</li>
</ul>
<p><strong>La règle qui piège : les tags ne sont pas hérités.</strong> Si tu mets <code>Env : prod</code> sur le resource group, les VM dedans n’ont pas ce tag. Pour que les ressources reçoivent le tag du resource group, on utilise une Azure Policy : <em>Inherit a tag from the resource group</em> (effet Modify). Pour obliger à mettre un tag : <em>Require a tag on resources</em> (effet Deny). Rappel : Modify ajoute le tag, Deny refuse la création sans tag.</p>
<p><strong>Exemple déroulé.</strong></p>
<ol>
<li>Carine tague <code>rg-prod</code> avec <code>CostCenter : 1042</code>. Portail : rg-prod → <strong>Tags</strong> (menu de gauche) → saisis nom et valeur → <strong>Apply</strong>.</li>
<li>Elle ouvre la VM <code>vm-web</code> dans rg-prod : le tag n’y est pas.</li>
<li>Elle affecte la policy « Inherit a tag from the resource group if missing » à l’abonnement et lance une remediation task.</li>
<li>Après la tâche, vm-web a <code>CostCenter : 1042</code> : on peut maintenant regrouper les coûts par tag.</li>
</ol>
<p><strong>Opérations sur les tags</strong> : <em>Merge</em> ajoute des tags aux existants ; <em>Replace</em> remplace tous les tags ; <em>Delete</em> en supprime.</p>
<pre>az tag create --resource-id /subscriptions/&lt;idAbonnement&gt;/resourceGroups/rg-prod --tags Env=prod CostCenter=1042\naz resource list --tag Env=prod --output table\nUpdate-AzTag -ResourceId $id -Tag @{Env='prod'} -Operation Merge</pre>` },
    { h: 'Schéma : un tag de RG ne descend pas tout seul', svg: "<svg viewBox='0 0 700 260' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Un tag posé sur le resource group n’apparaît pas sur la VM tant qu’une policy Modify ne le copie pas'><rect class='box2 id' x='20' y='20' width='200' height='80' rx='8'/><text class='tb' x='34' y='46'>rg-prod</text><text class='ts' x='34' y='68'>tag CostCenter : 1042</text><rect class='box' x='290' y='20' width='180' height='80' rx='8'/><text class='tb' x='304' y='46'>vm-web</text><text class='ts' x='304' y='68'>pas de tag CostCenter</text><path class='dash' d='M220 60 L290 60'/><text class='ts' x='222' y='50'>aucun héritage</text><rect class='box2 warn' x='20' y='150' width='200' height='80' rx='8'/><text class='tb' x='34' y='176'>Policy Modify</text><text class='ts' x='34' y='198'>Inherit a tag from RG</text><rect class='box2 ok' x='290' y='150' width='180' height='80' rx='8'/><text class='tb' x='304' y='176'>vm-web</text><text class='ts' x='304' y='198'>CostCenter : 1042</text><path class='arrow' d='M220 190 L290 190' marker-end='url(#arr)'/><rect class='box' x='510' y='20' width='170' height='210' rx='8'/><text class='tb' x='524' y='46'>Résultat</text><text class='ts' x='524' y='70'>Cost analysis peut</text><text class='ts' x='524' y='88'>regrouper les coûts</text><text class='ts' x='524' y='106'>par tag.</text><text class='ts' x='524' y='140'>Require a tag (Deny)</text><text class='ts' x='524' y='158'>oblige à étiqueter.</text></svg>", caption: 'Lis la rangée du haut : le resource group a un tag, la VM non, car il n’y a pas d’héritage (trait pointillé). Rangée du bas : une policy Modify copie le tag sur la VM. Le bloc de droite rappelle l’intérêt : regrouper les coûts, et imposer l’étiquetage.' },
    { try: { h: 'Vérifie : tags', q: 'Tu tagges rg-app avec Env=prod. La VM dans rg-app n’a pas ce tag. Pourquoi, et que fais-tu pour qu’elle l’ait ?', a: `<p>Les tags <strong>ne sont pas hérités</strong> par défaut. Il faut affecter la policy <strong>Inherit a tag from the resource group</strong> (effet Modify), puis une remediation task pour les ressources déjà existantes.</p>` } },

    { h: 'Notion 3 : déplacer des ressources', html: `<p><strong>Le problème.</strong> Une VM et son disque ont été créés dans <code>rg-dev</code>. Ils passent en production : on veut les ranger dans <code>rg-prod</code>.</p>
<p><strong>Définition.</strong> <strong>Déplacer une ressource change le resource group (ou la subscription) auquel elle appartient. Ses données ne sont pas copiées ailleurs et sa région ne change pas.</strong></p>
<p><strong>Étapes dans le portail.</strong> Ouvre <code>rg-dev</code> → coche les ressources → <strong>Move</strong> → <em>Move to another resource group</em> (ou <em>subscription</em>) → choisis la cible → Azure <em>valide</em> le déplacement → coche la case de confirmation → <strong>Move</strong>.</p>
<pre>az resource move --destination-group rg-prod --ids &lt;idRessource&gt;\nMove-AzResource -DestinationResourceGroupName rg-prod -ResourceId $id</pre>
<p><strong>Ce qu’il faut savoir :</strong></p>
<ul>
<li>L’<strong>identifiant</strong> de la ressource change (il contient le nom du RG), mais pas sa <strong>région</strong>. Changer de région est une autre opération : Azure Resource Mover, ou recréer la ressource.</li>
<li>Pendant le déplacement, <strong>le RG source et le RG cible sont verrouillés</strong> : lecture possible, écriture et suppression impossibles. Cela dure jusqu’à la fin.</li>
<li>Toutes les ressources ne sont pas déplaçables (une liste « Move support » existe) ; les ressources dépendantes (VM et disque) doivent partir ensemble.</li>
<li>Le déplacement entre abonnements reste dans le même tenant.</li>
<li>Les attributions de rôle faites directement sur la ressource sont conservées ; celles <em>héritées</em> de l’ancien RG ne la suivent pas (la ressource hérite désormais du nouveau RG).</li>
<li>Il faut des droits d’écriture sur la source et la cible (la permission <code>Microsoft.Resources/subscriptions/resourceGroups/moveResources/action</code> sur la source).</li>
</ul>
<p><strong>Exemple déroulé.</strong> La VM <code>vm-web</code> est en West Europe dans rg-dev. On la déplace vers rg-prod : son nom de RG change, son identifiant change, elle reste en West Europe. Pendant l’opération, les deux RG sont verrouillés en écriture.</p>
<p><strong>Erreur fréquente.</strong> Penser que « déplacer » permet de changer de région : « déplacer une VM de North Europe à West Europe » n’est pas un Move de RG.</p>` },
    { h: 'Schéma : un Move change le RG, pas la région', svg: "<svg viewBox='0 0 700 250' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Déplacement d’une VM de rg-dev vers rg-prod, la région reste West Europe, les deux RG sont verrouillés pendant l’opération'><rect class='box' x='20' y='30' width='240' height='170' rx='10'/><text class='tb' x='36' y='56'>rg-dev</text><text class='ts' x='36' y='74'>RG source</text><rect class='box2 cp' x='36' y='92' width='208' height='44' rx='6'/><text class='t' x='48' y='119'>vm-web + disque</text><text class='ts' x='36' y='170'>Région : West Europe</text><rect class='box' x='440' y='30' width='240' height='170' rx='10'/><text class='tb' x='456' y='56'>rg-prod</text><text class='ts' x='456' y='74'>RG cible</text><rect class='box2 cp' x='456' y='92' width='208' height='44' rx='6'/><text class='t' x='468' y='119'>vm-web + disque</text><text class='ts' x='456' y='170'>Région : West Europe (inchangée)</text><path class='arrow' d='M260 114 L440 114' marker-end='url(#arr)'/><text class='ts tc' x='350' y='100'>Move</text><text class='ts' x='20' y='232'>Pendant l’opération : les deux RG sont verrouillés en écriture.</text></svg>", caption: 'Lis de gauche à droite : la VM quitte rg-dev pour rg-prod. Dans les deux cadres la région reste identique : seul le RG change.' },
    { try: { h: 'Vérifie : déplacement', q: 'Tu déplaces un compte de stockage de rg-dev vers rg-prod. (1) Sa région change-t-elle ? (2) Que se passe-t-il pour les deux RG pendant l’opération ?', a: `<p>(1) Non : un Move ne change jamais la région. (2) Les deux RG sont <strong>verrouillés</strong> (pas d’écriture ni de suppression, lecture possible) jusqu’à la fin du déplacement.</p>` } },
    { callout: 'trap', html: `Piège d’examen : « déplacer une VM de North Europe vers West Europe » n’est <strong>pas</strong> un Move de resource group : il faut Azure Resource Mover ou recréer la VM. Pendant un Move, RG source et RG cible sont verrouillés.` },

    { h: 'Notion 4 : gérer les subscriptions et les management groups', html: `<p><strong>Rappel.</strong> La hiérarchie : tenant → <strong>management groups</strong> (des conteneurs de subscriptions, pour appliquer rôles et policies en bloc) → <strong>subscriptions</strong> (l’abonnement : le niveau de facturation et de limites) → resource groups → ressources.</p>
<p><strong>Le problème.</strong> Cotonou Fret a maintenant trois abonnements : Production, Développement, Sandbox. On veut appliquer « Allowed locations » à Production et Développement, mais pas à Sandbox.</p>
<p><strong>Étapes.</strong></p>
<ol>
<li>Portail → barre de recherche « Management groups » → <strong>Create</strong> : ID <code>mg-cotonoufret</code>, nom d’affichage « Cotonou Fret ».</li>
<li>Dans ce management group → <strong>Add subscription</strong> : ajoute Production et Développement.</li>
<li>Affecte la policy « Allowed locations » à <code>mg-cotonoufret</code> : par héritage, elle vaut pour les deux abonnements, pas pour Sandbox.</li>
</ol>
<pre>az account management-group create --name mg-cotonoufret --display-name 'Cotonou Fret'\naz account management-group subscription add --name mg-cotonoufret --subscription &lt;idAbonnement&gt;\nNew-AzManagementGroup -GroupName mg-cotonoufret -DisplayName 'Cotonou Fret'</pre>
<p><strong>Limites et règles.</strong> Un arbre de management groups peut avoir jusqu’à <strong>6 niveaux</strong> de profondeur (hors niveau racine et hors niveau abonnement) et un tenant peut compter jusqu’à <strong>10 000 management groups</strong>. Le management group racine, le <strong>Tenant Root Group</strong>, existe par défaut et porte l’identifiant du tenant. Chaque subscription a un seul parent. Pour déplacer une subscription dans un management group, il faut des droits d’écriture sur la subscription et sur le management group cible.</p>
<p><strong>Erreur fréquente.</strong> Laisser toutes les subscriptions dans le Tenant Root Group : tu ne peux plus appliquer une règle à seulement un sous-ensemble.</p>` },
    { callout: 'aws', html: `Côté AWS : les management groups ressemblent à AWS Organizations (le service AWS qui regroupe plusieurs comptes AWS dans des dossiers appelés OU) ; les subscriptions ressemblent aux comptes AWS. Les verrous n’ont pas d’équivalent exact (la protection contre la terminaison d’EC2, un réglage qui empêche de supprimer une machine virtuelle AWS, s’en approche). Les tags sont les mêmes qu’en AWS, mais sans héritage natif.` },

    { h: 'Un scénario d’examen, étape par étape', html: `<p><strong>Énoncé</strong> : « Cotonou Fret veut empêcher la suppression accidentelle de toutes les ressources du resource group rg-prod, tout en laissant les équipes les modifier. Que fais-tu ? Choix : verrou ReadOnly sur le RG ; verrou CanNotDelete sur le RG ; retirer le rôle Contributor ; Azure Policy en Audit. »</p>
<ol>
<li><strong>Contrainte</strong> : empêcher la <em>suppression</em> ; laisser la <em>modification</em>. Cible : tout le RG.</li>
<li><strong>Association</strong> : verrou posé au niveau du RG (hérité par les ressources) ; le niveau qui autorise la modification est CanNotDelete.</li>
<li><strong>Élimination</strong> : ReadOnly bloque aussi les modifications. Retirer Contributor empêche aussi de modifier. Audit signale seulement.</li>
<li><strong>Réponse</strong> : verrou CanNotDelete sur le RG.</li>
</ol>` },

    { callout: 'retain', html: `<ul>
<li>Un verrou protège un scope contre suppression (CanNotDelete) ou modification (ReadOnly), même contre un Owner ; il est hérité.</li>
<li>Poser et retirer un verrou : Owner ou User Access Administrator, pas Contributor.</li>
<li>ReadOnly bloque aussi des opérations qui semblent de la lecture (List keys d’un compte de stockage, démarrer une VM).</li>
<li>Un tag est une paire nom/valeur ; 50 tags maximum ; non hérité par défaut ; hériter ou imposer = Azure Policy.</li>
<li>Déplacer une ressource change son RG ou sa subscription, jamais sa région ; les deux RG sont verrouillés pendant l’opération.</li>
<li>Management groups : jusqu’à 6 niveaux, 10 000 par tenant ; règles et policies s’héritent.</li>
</ul>` }
  ],
  awsBridge: 'Les verrous Azure s’imposent à tous les rôles, comme le réglage AWS qui empêche de supprimer une machine EC2 (protection contre la terminaison), mais avec héritage hiérarchique. Les management groups d’Azure correspondent à AWS Organizations (le service qui regroupe des comptes AWS dans des dossiers appelés OU) ; les subscriptions aux comptes AWS. Les tags sont les mêmes qu’en AWS, mais l’héritage resource group vers ressource ne se fait pas tout seul (Policy remplace les tag policies). Déplacer une ressource entre resource groups n’a pas d’équivalent direct dans AWS.',
  keyPoints: [
    'CanNotDelete autorise lecture et modification ; ReadOnly bloque tout changement, même des opérations qui semblent de la lecture.',
    'Les verrous s’héritent et s’imposent aux Owners ; il faut Owner ou User Access Administrator pour les gérer.',
    'ReadOnly sur un compte de stockage empêche de lister les clés ; sur un RG, il empêche créations et modifications.',
    'Tags : 50 maximum, non hérités par défaut, héritage et obligation via Azure Policy.',
    'Move : même région, RG source et cible verrouillés pendant l’opération, toutes les ressources ne sont pas déplaçables.',
    'Management groups : 6 niveaux, 10 000 par tenant ; héritage de Policy et RBAC.'
  ],
  glossary: [
    { term: 'Resource lock (verrou)', def: 'Protection contre la suppression (CanNotDelete) ou toute modification (ReadOnly), quel que soit le rôle.' },
    { term: 'CanNotDelete', def: 'Verrou qui autorise lecture et modification mais interdit la suppression.' },
    { term: 'ReadOnly', def: 'Verrou qui n’autorise que la lecture pure ; bloque aussi des opérations de type POST.' },
    { term: 'Clés d’accès (access keys)', def: 'Secrets d’un compte de stockage qui donnent accès à ses données.' },
    { term: 'Tag', def: 'Paire nom/valeur posée sur une ressource, un RG ou une subscription.' },
    { term: 'Move', def: 'Changer le RG ou la subscription d’une ressource, sans changer sa région.' },
    { term: 'Azure Resource Mover', def: 'Service pour changer une ressource de région.' },
    { term: 'Management group', def: 'Conteneur de subscriptions pour appliquer rôles et policies en bloc.' },
    { term: 'Tenant Root Group', def: 'Management group racine d’un tenant.' },
    { term: 'Subscription', def: 'Abonnement : niveau de facturation et de limites qui contient des resource groups.' }
  ],
  lab: {
    title: 'Verrous, tags et déplacement de ressources',
    goal: 'Poser un verrou, observer ses effets, tagger et déplacer une ressource.',
    cost: 'Gratuit à ~0,05 € (un compte de stockage vide, supprimé dans l’heure)',
    steps: [
      'portal.azure.com → barre de recherche « Resource groups » → Create : crée rg-lock-a (région West Europe, onglet Tags : Env = lab) puis rg-lock-b (même région).',
      'Dans la barre de recherche, « Storage accounts » → Create : resource group rg-lock-a, nom unique (ex. stlock + chiffres), Redundancy LRS → Review + create → Create.',
      'Ouvre rg-lock-a → Settings → Locks → Add : nom nodel, type Delete → OK. Essaie de supprimer le compte de stockage : refus.',
      'Supprime ce verrou, puis ouvre le compte de stockage → Settings → Locks → Add : type Read-only. Va dans Security + networking → Access keys : constate l’échec.',
      'Retire les verrous. Ouvre rg-lock-a, coche le compte de stockage → Move → Move to another resource group → rg-lock-b → coche la confirmation → OK.',
      'Ouvre le compte de stockage : vérifie que le tag Env du RG n’a pas été copié sur la ressource.'
    ],
    cli: "az group create -n rg-lock-a -l westeurope --tags Env=lab\naz group create -n rg-lock-b -l westeurope\naz storage account create -n stlock$RANDOM -g rg-lock-a -l westeurope --sku Standard_LRS\naz lock create -n nodel --lock-type CanNotDelete -g rg-lock-a\naz lock delete -n nodel -g rg-lock-a\nSA=$(az storage account list -g rg-lock-a --query [0].id -o tsv)\naz resource move --destination-group rg-lock-b --ids $SA\n# PowerShell\nNew-AzResourceLock -LockName ro -LockLevel ReadOnly -ResourceGroupName rg-lock-a -Force",
    cleanup: "az lock delete -n nodel -g rg-lock-a  # si encore présent\naz group delete -n rg-lock-a --yes --no-wait\naz group delete -n rg-lock-b --yes --no-wait",
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_02a_Manage_Subscriptions_and_RBAC_Entra.html'
  },
  links: [
    { t: 'Microsoft Learn — Verrouiller les ressources', u: 'https://learn.microsoft.com/fr-fr/azure/azure-resource-manager/management/lock-resources' },
    { t: 'Microsoft Learn — Utiliser des étiquettes pour organiser les ressources', u: 'https://learn.microsoft.com/fr-fr/azure/azure-resource-manager/management/tag-resources' },
    { t: 'Microsoft Learn — Déplacer des ressources vers un nouveau groupe ou abonnement', u: 'https://learn.microsoft.com/fr-fr/azure/azure-resource-manager/management/move-resource-group-and-subscription' }
  ],
  flashcards: [
    { q: 'Deux types de verrous ?', a: 'CanNotDelete et ReadOnly.' },
    { q: 'Un Owner peut-il supprimer une ressource verrouillée CanNotDelete ?', a: 'Non : il doit d’abord retirer le verrou.' },
    { q: 'Qui peut gérer les verrous ?', a: 'Owner et User Access Administrator.' },
    { q: 'Effet de ReadOnly sur un compte de stockage ?', a: 'List keys bloqué : les clés d’accès ne s’affichent plus.' },
    { q: 'Les verrous sont-ils hérités ?', a: 'Oui, du RG ou de la subscription vers les ressources.' },
    { q: 'Nombre maximal de tags par ressource ?', a: '50.' },
    { q: 'Un tag de RG est-il hérité par les ressources ?', a: 'Non, sauf avec une Azure Policy Modify.' },
    { q: 'Quelle policy impose la présence d’un tag ?', a: 'Require a tag on resources (Deny).' },
    { q: 'Un Move change-t-il la région ?', a: 'Non.' },
    { q: 'État des RG source et cible pendant un Move ?', a: 'Verrouillés en écriture (lecture possible).' },
    { q: 'Outil pour changer une ressource de région ?', a: 'Azure Resource Mover.' },
    { q: 'Niveaux maximum de management groups ?', a: '6 niveaux (hors racine et abonnements) ; 10 000 management groups par tenant.' }
  ],
  quiz: [
    { id: 'id-05-q1', type: 'single', q: 'Cotonou Fret veut empêcher la suppression accidentelle de toutes les ressources du RG rg-prod, tout en laissant les équipes les modifier. Que fais-tu ?', choices: ['Verrou ReadOnly sur le RG', 'Verrou CanNotDelete sur le RG', 'Retirer le rôle Contributor', 'Azure Policy en Audit'], answer: 1, explain: 'CanNotDelete interdit la suppression mais autorise lecture et modification, et il est hérité par les ressources. ReadOnly bloquerait aussi les modifications ; retirer Contributor empêcherait de modifier ; Audit n’empêche rien.' },
    { id: 'id-05-q2', type: 'single', q: 'Un verrou ReadOnly est posé sur un compte de stockage. Un Owner ne peut plus afficher les access keys. Pourquoi ?', choices: ['Il n’a plus le rôle', 'List keys est une opération POST bloquée par ReadOnly', 'Le compte est désactivé', 'Les clés ont expiré'], answer: 1, explain: 'Afficher les clés passe par une opération de type POST, que ReadOnly bloque car ce n’est pas une lecture pure. Son rôle n’a pas changé, le compte n’est pas désactivé et les clés n’ont pas expiré.' },
    { id: 'id-05-q3', type: 'single', q: 'Alice est Contributor sur rg-prod, qui porte un verrou CanNotDelete. Elle veut retirer le verrou mais n’y arrive pas. Quel rôle minimal lui donner ?', choices: ['Reader', 'User Access Administrator', 'Virtual Machine Contributor', 'Network Contributor'], answer: 1, explain: 'Gérer un verrou demande la permission Microsoft.Authorization/locks/*, que seuls Owner et User Access Administrator ont parmi les rôles intégrés ; User Access Administrator est le plus restreint. Les autres rôles ne l’ont pas.' },
    { id: 'id-05-q4', type: 'single', q: 'Tu étiquettes le resource group rg-app avec Env=prod. Les VM du RG n’ont pas de tag Env. Pourquoi ?', choices: ['Le tag est invalide', 'Les tags ne sont pas hérités par défaut', 'Il faut redémarrer les VM', 'Le tag est limité à 50 caractères'], answer: 1, explain: 'Les tags ne se propagent pas du RG aux ressources. Il faut une Azure Policy « Inherit a tag from the resource group » pour les copier. Les autres explications sont inventées.' },
    { id: 'id-05-q5', type: 'single', q: 'Tu déplaces un compte de stockage de rg-a vers rg-b. Que devient sa région ?', choices: ['Elle change avec le RG', 'Elle reste identique', 'Elle devient celle de rg-b', 'Elle est supprimée'], answer: 1, explain: 'Un Move change le resource group ou la subscription, jamais la région. La région d’une ressource ne dépend pas de celle de son RG.' },
    { id: 'id-05-q6', type: 'single', q: 'Pendant un déplacement de ressources, quel est l’état des RG source et cible ?', choices: ['Supprimés', 'Verrouillés en écriture', 'Verrouillés en lecture', 'Inaccessibles'], answer: 1, explain: 'Les deux RG sont verrouillés (ni écriture ni suppression) jusqu’à la fin de l’opération ; la lecture reste possible.' },
    { id: 'id-05-q7', type: 'single', q: 'Une VM doit passer de North Europe à West Europe. Quelle approche ?', choices: ['Move vers un RG de West Europe', 'Azure Resource Mover', 'Changer le tag location', 'Créer un verrou'], answer: 1, explain: 'Un Move de RG ne change pas la région. Pour changer de région, on utilise Azure Resource Mover ou on recrée la ressource. Un tag ou un verrou n’y change rien.' },
    { id: 'id-05-q8', type: 'multi', q: 'Quelles affirmations sur les verrous sont exactes ? (Choisis 2 réponses)', choices: ['Les verrous sont hérités par les ressources enfants', 'Un Owner peut supprimer une ressource verrouillée sans retirer le verrou', 'CanNotDelete autorise les modifications', 'Les verrous remplacent RBAC'], answer: [0, 2], explain: 'Le verrou est hérité et CanNotDelete laisse modifier. Un Owner doit d’abord retirer le verrou, et les verrous complètent RBAC sans le remplacer.' },
    { id: 'id-05-q9', type: 'multi', q: 'Quelles policies Azure permettent de gérer les tags ? (Choisis 2 réponses)', choices: ['Require a tag (Deny)', 'Inherit a tag from the resource group (Modify)', 'Lock a tag (ReadOnly)', 'Tag Move (Append)'], answer: [0, 1], explain: 'Require a tag refuse les ressources sans tag ; Inherit a tag copie le tag du RG. Les deux autres n’existent pas.' },
    { id: 'id-05-q10', type: 'yesno', q: 'Cotonou Fret gère ses ressources avec des verrous et des tags. Pour chaque énoncé, indique s’il est vrai.', statements: ['Une ressource peut avoir jusqu’à 50 tags.', 'Un verrou ReadOnly posé sur un RG empêche de créer une nouvelle ressource dans ce RG.', 'Un tag posé sur un RG est automatiquement appliqué aux ressources.'], answer: [true, true, false], explain: 'La limite est de 50 tags. ReadOnly sur un RG bloque les créations et modifications. Un tag de RG ne se propage pas sans policy.' }
  ]
};

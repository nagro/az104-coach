module.exports = {
  id: 'id-04',
  title: 'Azure Policy',
  minutes: 45,
  hook: `La direction de Cotonou Fret découvre trois choses sur la facture Azure : un stagiaire a créé des ressources aux États-Unis (la loi de l’entreprise exige des données en Europe), des ressources n’ont aucune étiquette de centre de coût, et quelqu’un a déployé une machine virtuelle géante. Le rôle RBAC ne résout pas cela : le stagiaire avait bien le droit de créer des ressources. Il faut un <strong>règlement intérieur</strong> qui s’applique à tous, même au directeur. C’est Azure Policy.`,
  objectives: [
    'Distinguer définition, initiative, affectation, paramètres et exclusion',
    'Lire une définition de policy (if / then / effect)',
    'Choisir le bon effet et connaître l’ordre d’évaluation',
    'Lire la conformité et remédier (managed identity)',
    'Opposer Policy (quoi) et RBAC (qui)'
  ],
  sections: [
    { callout: 'recap', html: `<ul>
<li><strong>RBAC</strong> : le système qui décide <em>qui</em> a le droit de faire <em>quoi</em> et <em>où</em> (principal + rôle + scope). Il autorise des personnes.</li>
<li><strong>Scope et héritage</strong> : un scope est un niveau de la hiérarchie (management group, subscription, resource group, ressource) ; ce qu’on pose à un niveau s’applique à tous les niveaux en dessous.</li>
<li><strong>Managed identity</strong> : une identité donnée automatiquement à une ressource Azure, sans secret à gérer. On peut lui attribuer des rôles.</li>
<li><strong>Région</strong> : l’endroit géographique où une ressource est hébergée (West Europe, France Central…).</li>
<li><strong>JSON</strong> : un format texte où l’on écrit des champs et des valeurs (vu à la leçon précédente).</li>
</ul>` },

    { h: 'Notion 1 : à quoi sert Azure Policy ?', html: `<p><strong>Le problème.</strong> RBAC répond à « qui a le droit ? ». Mais Aïcha a légitimement le droit de créer un compte de stockage. Rien dans RBAC ne l’empêche de le créer dans la mauvaise région, ou sans étiquette, ou avec une configuration non conforme. Il manque une règle sur <em>ce qui est permis</em>, indépendante de qui agit.</p>
<p><strong>L’image : le règlement intérieur d’un immeuble.</strong></p>
<ul>
<li>Le règlement dit « pas de barbecue sur les balcons » : c’est la <em>règle</em>.</li>
<li>Un recueil rassemble plusieurs règles pour un thème, par exemple « sécurité incendie » : c’est un <em>groupe de règles</em>.</li>
<li>Le règlement s’applique à tout l’immeuble, ou à un seul étage : c’est <em>où</em> il est appliqué.</li>
<li>Le propriétaire doit lui aussi le respecter : la règle ne regarde pas <em>qui</em> tu es.</li>
</ul>
<p>L’analogie s’arrête là : Azure Policy peut aussi corriger automatiquement (ajouter un tag à ta place), ce qu’un règlement ne fait pas.</p>
<p><strong>Définition.</strong> <strong>Azure Policy est le service qui définit des règles sur les ressources (région, taille, étiquettes, configuration…), les applique, et mesure si les ressources les respectent (la conformité).</strong></p>` },

    { h: 'Notion 2 : les briques (définition, initiative, affectation)', html: `<p>Chaque brique a son nom précis. Chacune est expliquée avec l’image du règlement.</p>
<ul>
<li><strong>Policy definition (définition de policy)</strong> : <strong>une règle, écrite en JSON, de la forme « si (condition) alors (effet) ».</strong> C’est l’article du règlement : « si on construit un barbecue sur le balcon, alors refuser ». Elle peut être <em>intégrée (built-in)</em>, fournie par Microsoft, ou <em>personnalisée</em>.</li>
<li><strong>Initiative definition (initiative, aussi appelée policy set)</strong> : <strong>un groupe de définitions rassemblées pour un objectif.</strong> C’est le chapitre « sécurité incendie » qui regroupe dix articles. On l’affecte d’un seul bloc.</li>
<li><strong>Assignment (affectation)</strong> : <strong>l’application d’une définition ou d’une initiative à un scope.</strong> C’est l’affichage du règlement dans tel immeuble. Rappel : scope = niveau de la hiérarchie (management group, subscription, resource group). Une affectation à un niveau s’applique à tout ce qui est dessous (héritage), comme en RBAC.</li>
<li><strong>Paramètre</strong> : <strong>une valeur qu’on renseigne à l’affectation</strong> pour réutiliser la même règle : la liste des régions autorisées, par exemple.</li>
<li><strong>Exclusion (notScopes)</strong> : <strong>un niveau précis où l’affectation ne s’applique pas.</strong> « Sauf le local technique ».</li>
</ul>
<p><strong>Exemple déroulé : « Allowed locations ».</strong></p>
<ol>
<li>Microsoft fournit une définition intégrée « Allowed locations » : « si la région d’une ressource n’est pas dans la liste autorisée, alors refuser ».</li>
<li>Carine l’<em>affecte</em> à l’abonnement de production de Cotonou Fret, avec le paramètre « liste autorisée = West Europe, France Central ».</li>
<li>Par héritage, la règle s’applique à tous les resource groups et ressources de cet abonnement.</li>
<li>Carine exclut (notScopes) le resource group <code>rg-labo</code>, où l’équipe peut tester n’importe où.</li>
</ol>
<p><strong>Erreur fréquente.</strong> Croire qu’écrire ou choisir une définition suffit. Tant qu’elle n’est pas <em>affectée</em> à un scope, elle ne fait rien.</p>` },
    { h: 'Schéma : de la règle à son application', svg: "<svg viewBox='0 0 700 270' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Une définition ou une initiative est affectée à un scope avec des paramètres et exclusions, puis les ressources sont évaluées'><rect class='box' x='20' y='30' width='160' height='60' rx='8'/><text class='tb tc' x='100' y='56'>Définition</text><text class='ts tc' x='100' y='74'>1 règle : si... alors...</text><rect class='box' x='20' y='120' width='160' height='60' rx='8'/><text class='tb tc' x='100' y='146'>Initiative</text><text class='ts tc' x='100' y='164'>groupe de définitions</text><rect class='box2 id' x='240' y='65' width='170' height='80' rx='8'/><text class='tb tc' x='325' y='92'>Affectation</text><text class='ts tc' x='325' y='112'>scope + paramètres</text><text class='ts tc' x='325' y='128'>+ exclusions</text><rect class='box2 warn' x='470' y='65' width='110' height='80' rx='8'/><text class='tb tc' x='525' y='92'>Évaluation</text><text class='ts tc' x='525' y='112'>des ressources</text><rect class='box2 ok' x='620' y='30' width='70' height='50' rx='8'/><text class='tb tc' x='655' y='60'>Conforme</text><rect class='box2 ko' x='620' y='130' width='70' height='50' rx='8'/><text class='tb tc' x='655' y='152'>Non</text><text class='tb tc' x='655' y='168'>conforme</text><path class='arrow' d='M180 60 L240 90' marker-end='url(#arr)'/><path class='arrow' d='M180 150 L240 120' marker-end='url(#arr)'/><path class='arrow' d='M410 105 L470 105' marker-end='url(#arr)'/><path class='arrow' d='M580 90 L620 62' marker-end='url(#arr)'/><path class='arrow' d='M580 120 L620 150' marker-end='url(#arr)'/><text class='ts' x='20' y='230'>Sans affectation, une définition ne fait rien.</text><text class='ts' x='20' y='248'>L’héritage s’applique : une affectation à l’abonnement vaut pour tout ce qu’il contient.</text></svg>", caption: 'Lis de gauche à droite : à gauche, la règle seule ou le groupe de règles ; au centre, l’affectation qui la pose sur un scope ; à droite, chaque ressource est évaluée et classée conforme ou non conforme.' },
    { try: { h: 'Vérifie : briques', q: 'Carine a choisi la définition « Allowed locations » mais l’affectation n’est pas faite. Un stagiaire crée une ressource aux États-Unis. Que se passe-t-il ? Quelle est la différence entre une définition et une initiative ?', a: `<p>Rien : une définition qui n’est pas <strong>affectée</strong> à un scope n’est évaluée nulle part. Une <strong>définition</strong> est une seule règle ; une <strong>initiative</strong> est un groupe de définitions affectées ensemble.</p>` } },

    { h: 'Notion 3 : lire une définition (if / then)', html: `<p>Voici une définition réelle, simplifiée. Après elle, chaque partie est expliquée.</p>
<pre>{
  "mode": "Indexed",
  "parameters": {
    "listOfAllowedLocations": { "type": "Array" }
  },
  "policyRule": {
    "if": {
      "not": {
        "field": "location",
        "in": "[parameters('listOfAllowedLocations')]"
      }
    },
    "then": { "effect": "deny" }
  }
}</pre>
<ul>
<li><strong>mode</strong> : <strong>quels types de ressources sont évalués.</strong> <code>Indexed</code> : seulement ceux qui ont une région et des tags ; <code>All</code> : tous, y compris les resource groups et les abonnements.</li>
<li><strong>parameters</strong> : <strong>les valeurs variables.</strong> Ici <code>listOfAllowedLocations</code> est une liste, renseignée à l’affectation.</li>
<li><strong>policyRule → if</strong> : <strong>la condition.</strong> <code>field: "location"</code> désigne le champ « région » de la ressource ; <code>in</code> teste « fait partie de la liste » ; <code>not</code> inverse. Donc : « si la région n’est PAS dans la liste ».</li>
<li><strong>[parameters('…')]</strong> : cette écriture signifie « prends ici la valeur du paramètre qui porte ce nom », renseignée à l’affectation.</li>
<li><strong>then → effect</strong> : <strong>ce que Azure fait quand la condition est vraie.</strong> Ici <code>deny</code> = refuser.</li>
</ul>
<p><strong>Lecture complète.</strong> « Si la région de la ressource n’est pas dans la liste autorisée, alors refuser la création. »</p>
<p><strong>Erreur fréquente.</strong> Lire l’<code>if</code> comme la condition « permise ». C’est l’inverse : l’<code>if</code> décrit le cas à traiter (souvent le cas <em>non conforme</em>) et le <code>then</code> décide du traitement.</p>` },

    { h: 'Notion 4 : les effets', html: `<p><strong>Le problème.</strong> Quand une ressource ne respecte pas la règle, que fait Azure ? Cela dépend de l’<strong>effet</strong> : le « alors » de la règle.</p>
<p><strong>Définition.</strong> <strong>L’effet est l’action que Policy déclenche quand la condition est vraie.</strong> Lis le tableau : « avec cet effet, Azure fait cela ».</p>
<table><thead><tr><th>Effet</th><th>Ce qu’Azure fait</th><th>Image du règlement</th></tr></thead><tbody>
<tr><td><strong>Audit</strong></td><td>Laisse faire mais note la ressource comme non conforme</td><td>Le gardien relève l’infraction mais n’intervient pas</td></tr>
<tr><td><strong>Deny</strong></td><td>Refuse la création ou la modification</td><td>Le barbecue est interdit à l’entrée</td></tr>
<tr><td><strong>Append</strong></td><td>Ajoute des champs à la création (par ex. une règle réseau)</td><td>On ajoute l’autocollant manquant au passage</td></tr>
<tr><td><strong>Modify</strong></td><td>Ajoute, change ou retire des propriétés ou des tags, y compris sur l’existant après une remédiation (voir plus bas)</td><td>Le gardien colle l’autocollant lui-même</td></tr>
<tr><td><strong>DeployIfNotExists</strong></td><td>Déploie une ressource liée si elle manque (par ex. un agent de supervision sur chaque VM)</td><td>S’il manque un détecteur de fumée, on en installe un</td></tr>
<tr><td><strong>AuditIfNotExists</strong></td><td>Note comme non conforme si la ressource liée manque</td><td>On relève l’absence de détecteur sans l’installer</td></tr>
<tr><td><strong>DenyAction</strong></td><td>Bloque une action précise (par ex. DELETE, la suppression)</td><td>Interdit de démolir la cloison</td></tr>
<tr><td><strong>Disabled</strong></td><td>La règle est désactivée (pour tester)</td><td>Article suspendu</td></tr>
</tbody></table>
<p>Une <strong>ressource liée</strong> est une ressource associée à celle qu’on évalue : l’agent de supervision est lié à la VM. <strong>Tag</strong> : une étiquette sous forme nom/valeur posée sur une ressource (<code>CostCenter = 1042</code>) pour la classer ; on la détaille à la leçon suivante.</p>
<p><strong>Exemple déroulé.</strong> Le stagiaire crée un compte de stockage aux États-Unis. Avec <em>Allowed locations</em> en <strong>Deny</strong>, la création est refusée. Avec l’effet <strong>Audit</strong>, le compte est créé mais apparaît comme non conforme dans le rapport.</p>
<p><strong>Erreur fréquente.</strong> Croire que Deny supprime les ressources existantes non conformes. Il agit sur les nouvelles créations et modifications ; l’existant reste, étiqueté non conforme.</p>` },
    { try: { h: 'Vérifie : effets', q: '30 machines virtuelles existent déjà en East US. Tu affectes « Allowed locations » en Deny. Qu’arrive-t-il à ces 30 VM ?', a: `<p>Rien ne leur arrive : elles continuent de tourner. <strong>Deny</strong> bloque les créations et modifications futures ; l’existant est seulement marqué <strong>non conforme</strong> dans le rapport. Pour corriger l’existant il faut agir (déplacer, recréer) ou utiliser Modify/DeployIfNotExists avec une remédiation.</p>` } },

    { h: 'Notion 5 : l’ordre d’évaluation', html: `<p><strong>Le problème.</strong> Plusieurs règles peuvent s’appliquer à la même ressource en même temps. Dans quel ordre Azure les regarde-t-il ? L’ordre change le résultat.</p>
<p><strong>L’ordre à retenir.</strong></p>
<ol>
<li><strong>Disabled</strong> : les règles désactivées sont ignorées d’emblée.</li>
<li><strong>Append</strong> et <strong>Modify</strong> : ils s’exécutent avant, car ils changent la ressource.</li>
<li><strong>Deny</strong> : il juge la ressource <em>après</em> les ajouts éventuels.</li>
<li><strong>Audit</strong> : il note le résultat.</li>
<li>Après la création, <strong>AuditIfNotExists</strong> et <strong>DeployIfNotExists</strong> vérifient les ressources liées.</li>
</ol>
<p><strong>Exemple déroulé.</strong> Deux règles sont affectées : (A) <em>Modify</em> « ajoute le tag CostCenter hérité du resource group » ; (B) <em>Deny</em> « refuse toute ressource sans tag CostCenter ». Aïcha crée un compte de stockage sans tag.</p>
<ol>
<li>Azure évalue d’abord Modify (A) : le tag est ajouté.</li>
<li>Puis Deny (B) : la ressource a maintenant le tag, la condition « sans tag » est fausse, la création est acceptée.</li>
</ol>
<p>Si l’ordre était inverse, Deny refuserait avant que Modify ait pu corriger.</p>` },
    { h: 'Schéma : l’ordre d’évaluation', svg: "<svg viewBox='0 0 700 240' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Ordre : Disabled, Append ou Modify, Deny, Audit, puis AuditIfNotExists et DeployIfNotExists'><rect class='box' x='10' y='60' width='110' height='60' rx='8'/><text class='tb tc' x='65' y='86'>1. Disabled</text><text class='ts tc' x='65' y='104'>ignorée</text><rect class='box2 warn' x='150' y='60' width='130' height='60' rx='8'/><text class='tb tc' x='215' y='86'>2. Append /</text><text class='tb tc' x='215' y='102'>Modify</text><rect class='box2 ko' x='310' y='60' width='110' height='60' rx='8'/><text class='tb tc' x='365' y='86'>3. Deny</text><text class='ts tc' x='365' y='104'>refuse</text><rect class='box2 id' x='450' y='60' width='110' height='60' rx='8'/><text class='tb tc' x='505' y='86'>4. Audit</text><text class='ts tc' x='505' y='104'>note</text><rect class='box2 ok' x='590' y='50' width='100' height='80' rx='8'/><text class='tb tc' x='640' y='82'>5. AINE /</text><text class='tb tc' x='640' y='98'>DINE</text><text class='ts tc' x='640' y='116'>après création</text><path class='arrow' d='M120 90 L150 90' marker-end='url(#arr)'/><path class='arrow' d='M280 90 L310 90' marker-end='url(#arr)'/><path class='arrow' d='M420 90 L450 90' marker-end='url(#arr)'/><path class='arrow' d='M560 90 L590 90' marker-end='url(#arr)'/><text class='ts' x='10' y='170'>AINE = AuditIfNotExists ; DINE = DeployIfNotExists.</text><text class='ts' x='10' y='190'>Modify passe avant Deny : il peut rendre la ressource conforme avant qu’elle soit jugée.</text></svg>", caption: 'Lis de gauche à droite : c’est l’ordre dans lequel Azure applique les effets à une ressource. Le point à retenir est la position de Modify avant Deny.' },
    { try: { h: 'Vérifie : ordre', q: 'Une règle Modify ajoute le tag CostCenter et une règle Deny refuse les ressources sans ce tag. Aïcha crée une ressource sans tag. Est-elle créée ?', a: `<p>Oui. <strong>Modify</strong> s’évalue avant <strong>Deny</strong> : le tag est ajouté, puis Deny constate que le tag est présent et ne refuse pas.</p>` } },

    { h: 'Notion 6 : conformité et remédiation', html: `<p><strong>Le problème.</strong> Le règlement vient d’être affiché, mais l’immeuble existe déjà : des appartements enfreignent déjà la règle. Comment le sait-on, comment les corriger ?</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Conformité (compliance)</strong> : <strong>l’état d’une ressource par rapport aux règles.</strong> Le rapport est dans le portail : Policy → <strong>Compliance</strong> (pourcentage, liste des ressources non conformes, raison).</li>
<li><strong>Remédiation (remediation task)</strong> : <strong>une tâche qui corrige les ressources <em>existantes</em> non conformes</strong>, pour les effets Modify et DeployIfNotExists.</li>
</ul>
<p><strong>Quand l’évaluation a-t-elle lieu ?</strong> À la création ou modification d’une ressource ; environ 30 minutes après une nouvelle affectation ; et par un balayage complet <strong>toutes les 24 heures</strong>. On peut forcer un balayage avec <code>az policy state trigger-scan</code>.</p>
<p><strong>Pourquoi une managed identity ?</strong> Pour que Policy modifie ou déploie des choses, il faut qu’une identité en ait le droit. À l’affectation, Policy reçoit une <strong>managed identity</strong> (rappel : identité automatique d’une ressource, sans secret) à laquelle tu attribues les rôles nécessaires (par ex. Tag Contributor pour ajouter des tags). La remediation task utilise cette identité.</p>
<p><strong>Exemple déroulé.</strong> Cotonou Fret affecte « Inherit a tag from the resource group if missing » (effet Modify) à l’abonnement. Il y a déjà 60 ressources sans tag CostCenter.</p>
<ol>
<li>Après environ 30 minutes, Policy → Compliance les liste comme non conformes.</li>
<li>Carine ouvre l’affectation → <strong>Create remediation task</strong>.</li>
<li>La tâche utilise la managed identity de l’affectation pour ajouter le tag aux 60 ressources.</li>
<li>Les nouvelles ressources, elles, reçoivent le tag à la création, sans remédiation.</li>
</ol>
<pre># Allowed locations (Deny) : aucune identité nécessaire\naz policy assignment create --name allowed-locations --policy '&lt;idDefinition&gt;' --scope /subscriptions/&lt;idAbonnement&gt; --params '{"listOfAllowedLocations":{"value":["westeurope","francecentral"]}}'\n# Inherit a tag (Modify) : identité managée + région de l’identité obligatoires\naz policy assignment create --name inherit-tag --policy '&lt;idDefinitionInheritTag&gt;' --scope /subscriptions/&lt;idAbonnement&gt; --mi-system-assigned --location westeurope --params '{"tagName":{"value":"CostCenter"}}'\n# Donner à cette identité le rôle nécessaire (ici Tag Contributor)\naz role assignment create --assignee-object-id &lt;idIdentiteAffectation&gt; --assignee-principal-type ServicePrincipal --role 'Tag Contributor' --scope /subscriptions/&lt;idAbonnement&gt;\naz policy remediation create --name fix-tags --policy-assignment '&lt;idAffectation&gt;'</pre>
<p><strong>Erreur fréquente.</strong> Oublier d’attribuer le rôle à la managed identity de l’affectation : la remédiation échoue faute de droits. Le portail propose cette attribution à la création ; en CLI, il faut l’identité (<code>--mi-system-assigned</code>) et le rôle.</p>` },
    { h: 'Schéma : détecter puis corriger', svg: "<svg viewBox='0 0 700 250' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Les ressources non conformes sont listées puis corrigées par une remediation task utilisant la managed identity'><rect class='box' x='20' y='30' width='150' height='70' rx='8'/><text class='tb tc' x='95' y='58'>60 ressources</text><text class='ts tc' x='95' y='78'>existantes sans tag</text><rect class='box2 id' x='230' y='30' width='150' height='70' rx='8'/><text class='tb tc' x='305' y='58'>Évaluation</text><text class='ts tc' x='305' y='78'>~30 min puis 24 h</text><rect class='box2 ko' x='440' y='30' width='130' height='70' rx='8'/><text class='tb tc' x='505' y='58'>Non conformes</text><text class='ts tc' x='505' y='78'>rapport Compliance</text><path class='arrow' d='M170 65 L230 65' marker-end='url(#arr)'/><path class='arrow' d='M380 65 L440 65' marker-end='url(#arr)'/><rect class='box2 warn' x='440' y='150' width='130' height='70' rx='8'/><text class='tb tc' x='505' y='178'>Remediation</text><text class='ts tc' x='505' y='198'>task</text><rect class='box2 ok' x='610' y='150' width='80' height='70' rx='8'/><text class='tb tc' x='650' y='188'>Conforme</text><path class='arrow' d='M505 100 L505 150' marker-end='url(#arr)'/><path class='arrow' d='M570 185 L610 185' marker-end='url(#arr)'/><rect class='box' x='20' y='150' width='360' height='70' rx='8'/><text class='ts' x='32' y='174'>La remediation task agit avec la managed identity</text><text class='ts' x='32' y='192'>de l’affectation : elle doit avoir le bon rôle.</text><text class='ts' x='32' y='210'>Modify / DeployIfNotExists seulement.</text></svg>", caption: 'Lis la rangée du haut de gauche à droite : l’évaluation détecte les ressources non conformes. La rangée du bas montre la correction : la remediation task, qui s’appuie sur la managed identity (encadré à gauche), les rend conformes.' },
    { callout: 'trap', html: `Piège d’examen : <strong>Deny</strong> ne supprime pas l’existant ; <strong>Audit</strong> n’empêche rien ; pour <em>corriger</em> l’existant il faut <strong>Modify</strong> ou <strong>DeployIfNotExists</strong> plus une <strong>remediation task</strong>, avec une managed identity qui a le bon rôle.` },

    { h: 'Notion 7 : Policy ou RBAC ?', html: `<p><strong>Le problème.</strong> Les deux semblent « interdire des choses ». À l’examen, on te demande lequel choisir. La question à te poser : la contrainte porte-t-elle sur <em>qui</em> ou sur <em>ce qui</em> ?</p>
<p>Lis le tableau : une ligne = une question, deux colonnes = les deux systèmes.</p>
<table><thead><tr><th></th><th>Azure Policy</th><th>Azure RBAC</th></tr></thead><tbody>
<tr><td>Question posée</td><td>Quelle configuration est permise ?</td><td>Qui peut faire quoi ?</td></tr>
<tr><td>Concerne</td><td>Les ressources (région, taille, tags)</td><td>Les personnes et identités</td></tr>
<tr><td>État par défaut</td><td>Tout est permis jusqu’à une règle</td><td>Rien n’est permis jusqu’à une attribution</td></tr>
<tr><td>Un Owner est-il bloqué ?</td><td>Oui, la règle s’applique à tous</td><td>Non, Owner peut tout</td></tr>
</tbody></table>
<p><strong>Exemples déroulés.</strong></p>
<ul>
<li>« Aucune ressource ne doit être créée hors West Europe, même par un Owner » → contrainte sur la configuration, valable pour tous → <strong>Policy</strong> (Allowed locations, Deny).</li>
<li>« Empêcher Brice de supprimer des VM » → contrainte sur une personne → <strong>RBAC</strong> (ne pas lui donner ce droit).</li>
<li>« Seules les VM de taille B2s sont permises dans l’abonnement Dev » → contrainte sur la configuration → <strong>Policy</strong> (Allowed virtual machine size SKUs). Une <strong>SKU</strong> est une référence commerciale d’un produit ; pour une VM, c’est sa taille. <em>B2s</em> est le nom d’une petite taille de VM.</li>
</ul>` },
    { callout: 'aws', html: `Côté AWS : Azure Policy ressemble à la fois à AWS Config (le service AWS qui surveille la configuration des ressources et signale les écarts) et aux SCP (« service control policies » : règles qui limitent ce que peuvent faire les comptes d’une organisation AWS). Différence piège : une SCP limite ce que les <em>principaux</em> IAM peuvent faire ; Azure Policy limite les <em>propriétés des ressources</em> (région, taille, étiquettes) quel que soit le demandeur.` },

    { h: 'Un scénario d’examen, étape par étape', html: `<p><strong>Énoncé</strong> : « Cotonou Fret veut qu’aucune ressource ne puisse être créée hors de West Europe et France Central, même par les Owners. Que fais-tu ? Choix : un rôle personnalisé sans droit hors région ; Azure Policy Allowed locations en Deny ; un verrou CanNotDelete ; Azure Policy Allowed locations en Audit. »</p>
<ol>
<li><strong>Contrainte</strong> : « aucune ressource hors région » (configuration) et « même les Owners » (tous). Les deux pointent vers Policy.</li>
<li><strong>Élimination</strong> : un rôle personnalisé ne cible pas la région et n’arrête pas un Owner. Un verrou empêche de supprimer/modifier, pas de créer ailleurs. Audit signale mais ne bloque pas.</li>
<li><strong>Réponse</strong> : Azure Policy Allowed locations avec effet <strong>Deny</strong>.</li>
</ol>` },

    { callout: 'retain', html: `<ul>
<li>Azure Policy fixe des règles sur les ressources et mesure leur conformité ; elle s’applique à tous, même aux Owners.</li>
<li>Définition = une règle (si… alors… effet) ; initiative = groupe de définitions ; affectation = application à un scope, avec paramètres et exclusions.</li>
<li>Effets : Audit note ; Deny refuse ; Append/Modify ajoutent ; DeployIfNotExists déploie ; Disabled désactive.</li>
<li>Ordre : Disabled, Append/Modify, Deny, Audit, puis AuditIfNotExists/DeployIfNotExists.</li>
<li>Deny n’affecte pas l’existant. Pour corriger l’existant : Modify ou DeployIfNotExists + remediation task.</li>
<li>La remédiation utilise une managed identity qui doit avoir le bon rôle.</li>
<li>Évaluation : à la création, environ 30 minutes après une affectation, puis toutes les 24 heures.</li>
<li>Policy = quelle configuration est permise ; RBAC = qui peut agir.</li>
</ul>` }
  ],
  awsBridge: 'Les SCP (service control policies d’AWS Organizations) limitent ce que les comptes d’une organisation AWS peuvent faire (préventif) : l’équivalent proche est Azure Policy en Deny sur un management group. Les règles AWS Config (service AWS de surveillance des configurations) détectent la non-conformité : Azure Policy le fait avec Audit et AuditIfNotExists et corrige avec Modify et DeployIfNotExists. Les tag policies ressemblent aux policies « Require a tag » et « Inherit a tag ». Différence piège : une SCP restreint les principaux IAM, Policy Azure restreint les propriétés des ressources quel que soit le demandeur.',
  keyPoints: [
    'Définition → (initiative) → affectation sur un scope, avec paramètres et exclusions.',
    'Effets : Audit note, Deny refuse, Append/Modify ajoutent, DeployIfNotExists déploie.',
    'Ordre : Disabled, Append/Modify, Deny, Audit, puis AuditIfNotExists/DeployIfNotExists.',
    'Deny ne touche pas aux ressources existantes : elles deviennent non conformes.',
    'Évaluation : à la création, environ 30 min après une affectation, puis toutes les 24 h.',
    'Modify et DeployIfNotExists remédient grâce à une managed identity avec les bons rôles.',
    'Policy contrôle la configuration permise (quoi) ; RBAC contrôle qui agit.'
  ],
  glossary: [
    { term: 'Azure Policy', def: 'Service qui définit des règles sur les ressources, les applique et mesure la conformité.' },
    { term: 'Policy definition', def: 'Une règle JSON de la forme si (condition) alors (effet).' },
    { term: 'Initiative', def: 'Groupe de définitions affectées ensemble (policy set).' },
    { term: 'Assignment (affectation)', def: 'Application d’une définition ou initiative à un scope.' },
    { term: 'Paramètre', def: 'Valeur renseignée à l’affectation pour réutiliser une définition.' },
    { term: 'notScopes (exclusion)', def: 'Niveau précis où une affectation ne s’applique pas.' },
    { term: 'Effet', def: 'Action déclenchée quand la condition est vraie : Audit, Deny, Modify…' },
    { term: 'Ressource liée', def: 'Ressource associée à celle évaluée (agent de supervision d’une VM).' },
    { term: 'Conformité (compliance)', def: 'État d’une ressource par rapport aux règles affectées.' },
    { term: 'Remediation task', def: 'Tâche qui corrige les ressources existantes non conformes (Modify, DeployIfNotExists).' },
    { term: 'Mode (Indexed / All)', def: 'Quels types de ressources sont évalués par une définition.' },
    { term: 'Tag', def: 'Étiquette nom/valeur posée sur une ressource pour la classer.' }
  ],
  lab: {
    title: 'Gouvernance par Azure Policy (inspiré de LAB_02b)',
    goal: 'Exiger un tag, hériter ce tag du resource group, restreindre les régions et lire la conformité.',
    cost: 'Gratuit (Azure Policy n’est pas facturé ; ne crée pas de ressources coûteuses)',
    steps: [
      'portal.azure.com → barre de recherche : « Policy » → ouvre Azure Policy. Menu de gauche : Authoring → Definitions.',
      'Filtre sur « Require a tag and its value on resource groups ». Clique la définition → Assign. Scope : ton abonnement. Onglet Parameters : Tag Name = Role, Tag Value = Infra. Review + create → Create.',
      'Crée un resource group sans tag : refus. Crée-en un avec le tag Role = Infra : succès.',
      'Policy → Assignments → Assign policy, cherche « Inherit a tag from the resource group if missing », scope abonnement, Tag Name = Role. Onglet Remediation : coche « Create a Managed Identity ». Create. Crée un compte de stockage dans ce RG et observe le tag hérité.',
      'Assigne « Allowed locations » (effet Deny) avec une seule région. Essaie de créer une ressource dans une autre région : refus.',
      'Policy → Compliance : lis les ressources non conformes. Ouvre une affectation → Create remediation task si applicable.'
    ],
    cli: "az policy definition list --query \"[?displayName=='Require a tag and its value on resource groups'].name\" -o tsv\naz policy assignment create --name require-role-tag --display-name 'Require Role tag on RG' --policy <idDefinition> --params '{\"tagName\":{\"value\":\"Role\"},\"tagValue\":{\"value\":\"Infra\"}}'\naz group create -n rg-policy-test -l westeurope\naz policy state list --resource-group rg-policy-test --output table\n# PowerShell\nNew-AzPolicyAssignment -Name 'allowed-loc' -PolicyDefinition $def -PolicyParameterObject @{listOfAllowedLocations=@('westeurope')}",
    cleanup: "az policy assignment delete --name require-role-tag\naz policy assignment delete --name allowed-loc\naz group delete -n rg-policy-test --yes --no-wait",
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_02b-Manage_Governance_via_Azure_Policy.html'
  },
  links: [
    { t: 'Microsoft Learn — Présentation d’Azure Policy', u: 'https://learn.microsoft.com/fr-fr/azure/governance/policy/overview' },
    { t: 'Microsoft Learn — Effets de la définition de stratégie', u: 'https://learn.microsoft.com/fr-fr/azure/governance/policy/concepts/effects' },
    { t: 'Microsoft Learn — Corriger les ressources non conformes', u: 'https://learn.microsoft.com/fr-fr/azure/governance/policy/how-to/remediate-resources' }
  ],
  flashcards: [
    { q: 'Quelle est la différence entre définition et initiative ?', a: 'Définition = une règle ; initiative = un groupe de définitions affectées ensemble.' },
    { q: 'Que fait une affectation (assignment) ?', a: 'Elle applique une définition ou initiative à un scope, avec paramètres et exclusions.' },
    { q: 'Policy ou RBAC : « qui peut supprimer une VM » ?', a: 'RBAC.' },
    { q: 'Policy ou RBAC : « seules les régions X et Y sont permises » ?', a: 'Policy.' },
    { q: 'Quel effet note sans bloquer ?', a: 'Audit.' },
    { q: 'Quel effet refuse la création non conforme ?', a: 'Deny.' },
    { q: 'Deny supprime-t-il les ressources existantes non conformes ?', a: 'Non : elles restent, marquées non conformes.' },
    { q: 'Effets qui exigent une managed identity pour remédier ?', a: 'DeployIfNotExists et Modify.' },
    { q: 'Ordre d’évaluation des effets ?', a: 'Disabled, Append/Modify, Deny, Audit, puis AuditIfNotExists/DeployIfNotExists.' },
    { q: 'Fréquence du balayage complet de conformité ?', a: 'Toutes les 24 heures.' },
    { q: 'Comment exclure un resource group d’une affectation ?', a: 'Avec une exclusion (notScopes) dans l’affectation.' },
    { q: 'Quel effet pour copier un tag du resource group sur les ressources ?', a: 'Modify (policy « Inherit a tag from the resource group »).' }
  ],
  quiz: [
    { id: 'id-04-q1', type: 'single', q: 'Cotonou Fret veut interdire à tous, y compris aux Owners, de créer des ressources hors de West Europe et France Central. Quelle solution ?', choices: ['Un rôle personnalisé sans droit de création hors région', 'Azure Policy « Allowed locations » avec effet Deny', 'Un verrou CanNotDelete', 'Azure Policy « Allowed locations » en Audit'], answer: 1, explain: 'La contrainte porte sur la configuration (la région) et vaut pour tous : c’est Policy, avec Deny pour bloquer. Un rôle ne cible pas la région ; un verrou n’empêche pas de créer ailleurs ; Audit signale sans bloquer.' },
    { id: 'id-04-q2', type: 'single', q: 'Tu veux que tous les nouveaux comptes de stockage reçoivent automatiquement le tag CostCenter du resource group. Quel effet ?', choices: ['Audit', 'Deny', 'Modify (Inherit a tag from the resource group)', 'Disabled'], answer: 2, explain: 'Modify ajoute le tag à la place de l’utilisateur. Deny refuserait sans corriger ; Audit signale seulement ; Disabled désactive la règle.' },
    { id: 'id-04-q3', type: 'single', q: 'Une affectation Deny « Allowed locations » vient d’être créée. 30 VM existantes sont en East US. Que se passe-t-il ?', choices: ['Elles sont supprimées', 'Elles sont déplacées', 'Elles continuent mais apparaissent non conformes', 'Elles sont arrêtées'], answer: 2, explain: 'Deny n’agit que sur les créations et modifications. L’existant n’est pas touché ; il est seulement marqué non conforme.' },
    { id: 'id-04-q4', type: 'single', q: 'Tu dois installer automatiquement l’agent de supervision sur les VM qui n’en ont pas, y compris les existantes. Quel effet et quelle précaution ?', choices: ['Audit sans précaution', 'DeployIfNotExists avec managed identity et remediation task', 'Deny avec exclusion', 'Append avec tag'], answer: 1, explain: 'DeployIfNotExists déploie la ressource liée manquante. Pour l’existant il faut une remediation task, avec une managed identity qui a le rôle nécessaire. Audit ne déploie rien ; Deny refuserait ; Append ajoute des champs mais ne déploie pas.' },
    { id: 'id-04-q5', type: 'single', q: 'Pour limiter les coûts, seules les VM de taille B2s sont permises dans l’abonnement Dev. Quelle policy ?', choices: ['Allowed virtual machine size SKUs', 'Allowed locations', 'Require a tag', 'Not allowed resource types'], answer: 0, explain: 'La contrainte porte sur la taille des VM : « Allowed virtual machine size SKUs ». Allowed locations porte sur la région ; Require a tag sur les étiquettes.' },
    { id: 'id-04-q6', type: 'single', q: 'Une policy Deny est affectée au management group Prod, mais une subscription de ce groupe doit en être dispensée. Que faire ?', choices: ['Retirer la subscription du MG', 'Ajouter une exclusion (notScopes) à l’affectation', 'Passer l’effet en Disabled pour tous', 'Créer un verrou ReadOnly'], answer: 1, explain: 'L’exclusion cible précisément la subscription concernée. Retirer la subscription change toute son organisation ; Disabled désactive la règle pour tout le monde ; un verrou ne dispense pas d’une policy.' },
    { id: 'id-04-q7', type: 'single', q: 'Quelle est la différence entre Azure Policy et Azure RBAC ?', choices: ['Policy gère les accès des utilisateurs, RBAC gère les ressources', 'Policy impose des règles sur les ressources, RBAC autorise des actions à des principaux', 'Il n’y a pas de différence', 'RBAC évalue la conformité'], answer: 1, explain: 'Policy dit quelle configuration est permise (quoi) ; RBAC dit qui peut agir (qui). Les autres propositions inversent ou confondent les deux.' },
    { id: 'id-04-q8', type: 'multi', q: 'Quels effets nécessitent une managed identity pour remédier les ressources existantes ? (Choisis 2 réponses)', choices: ['Modify', 'Deny', 'DeployIfNotExists', 'Audit'], answer: [0, 2], explain: 'Modify et DeployIfNotExists modifient ou déploient des choses : il faut une identité avec des droits. Deny et Audit ne corrigent rien.' },
    { id: 'id-04-q9', type: 'multi', q: 'Quelles affirmations sur l’évaluation de Policy sont exactes ? (Choisis 2 réponses)', choices: ['Un balayage complet a lieu toutes les 24 heures', 'Append s’évalue après Deny', 'Les ressources sont évaluées à la création ou à la modification', 'Une nouvelle affectation s’applique instantanément à toutes les ressources'], answer: [0, 2], explain: 'Policy évalue à la création ou modification et fait un balayage complet toutes les 24 heures. Append/Modify passent avant Deny ; une nouvelle affectation prend environ 30 minutes.' },
    { id: 'id-04-q10', type: 'yesno', q: 'Cotonou Fret utilise des policies sur son management group racine. Pour chaque énoncé, indique s’il est vrai.', statements: ['Un Owner de subscription peut contourner une policy Deny du management group parent.', 'Audit empêche la création de la ressource non conforme.', 'Une initiative regroupe plusieurs définitions de policy.'], answer: [false, false, true], explain: 'Policy s’applique quel que soit le rôle, donc l’Owner ne la contourne pas. Audit note sans bloquer. Une initiative est bien un groupe de définitions.' }
  ]
};

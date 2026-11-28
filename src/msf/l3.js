const { svg, T, R, L, A } = require('./h');

// Schéma 1 : hiérarchie
const svgHier = svg(380, 'Hiérarchie Azure du tenant à la ressource avec héritage vers le bas',
  R(190, 8, 260, 50, 'id') + T(320, 29, 'Tenant Entra ID', 't tb tc') + T(320, 47, 'Tenant Root Management Group', 'ts tc')
  + L(320, 58, 320, 76) + L(150, 76, 490, 76) + L(150, 76, 150, 92) + L(490, 76, 490, 92)
  + R(50, 92, 200, 44, 'box2') + T(150, 111, 'MG-Production', 't tb tc') + T(150, 127, 'management group', 'ts tc')
  + R(390, 92, 200, 44, 'box2') + T(490, 111, 'MG-Dev', 't tb tc') + T(490, 127, 'management group', 'ts tc')
  + L(150, 136, 150, 160) + L(490, 136, 490, 160)
  + R(50, 160, 200, 44, 'cp') + T(150, 179, 'Subscription Prod-01', 't tb tc') + T(150, 195, 'facturation + quotas', 'ts tc')
  + R(390, 160, 200, 44, 'cp') + T(490, 179, 'Subscription Dev-01', 't tb tc') + T(490, 195, 'facturation + quotas', 'ts tc')
  + L(150, 204, 150, 228) + L(490, 204, 490, 228)
  + R(50, 228, 200, 44, 'st') + T(150, 247, 'rg-web-prod', 't tb tc') + T(150, 263, 'resource group', 'ts tc')
  + R(390, 228, 200, 44, 'st') + T(490, 247, 'rg-test', 't tb tc') + T(490, 263, 'resource group', 'ts tc')
  + L(150, 272, 150, 296) + L(490, 272, 490, 296)
  + R(50, 296, 200, 44, 'net') + T(150, 315, 'vm-web01 (VM)', 't tc') + T(150, 331, 'ressource', 'ts tc')
  + R(390, 296, 200, 44, 'net') + T(490, 315, 'vnet-test', 't tc') + T(490, 331, 'ressource', 'ts tc')
  + A(330, 100, 330, 330, 'dash') + T(330, 352, 'Les rôles RBAC et les Policy se transmettent vers le bas', 'ts tc')
  + R(264, 164, 52, 32, 'warn') + T(290, 184, 'héritage', 'ts tc'));

// Schéma 2 : régions
const svgReg = svg(300, 'Géographie, paire de régions et zones de disponibilité',
  R(10, 8, 620, 284, 'dash', 14) + T(24, 28, 'Géographie : Europe (frontière de données et de conformité)', 't tb')
  + R(30, 48, 280, 232, 'box2') + T(170, 70, 'Région : West Europe (Pays-Bas)', 't tb tc')
  + R(46, 90, 76, 110, 'net') + T(84, 118, 'Zone 1', 'ts tc') + T(84, 136, 'datacenter', 'ts tc')
  + R(132, 90, 76, 110, 'net') + T(170, 118, 'Zone 2', 'ts tc') + T(170, 136, 'datacenter', 'ts tc')
  + R(218, 90, 76, 110, 'net') + T(256, 118, 'Zone 3', 'ts tc') + T(256, 136, 'datacenter', 'ts tc')
  + T(170, 224, 'Zones = pannes de datacenter', 'ts tc') + T(170, 244, '≥ 3 zones dans les régions compatibles', 'ts tc') + T(170, 264, 'alimentation, froid, réseau séparés', 'ts tc')
  + R(340, 48, 280, 232, 'box2') + T(480, 70, 'Région : North Europe (Irlande)', 't tb tc')
  + R(356, 90, 248, 70, 'box') + T(480, 116, 'Autre région de la même paire', 't tc') + T(480, 138, 'À des centaines de km', 'ts tc')
  + T(480, 190, 'Paire de régions : mises à jour', 'ts tc') + T(480, 210, 'séquentielles, restauration prioritaire,', 'ts tc') + T(480, 230, 'réplication géo-redondante (GRS)', 'ts tc')
  + A(310, 120, 340, 120) + A(340, 128, 310, 128));

// Schéma 3 : ARM
const svgArm = svg(300, 'Azure Resource Manager comme guichet unique pour portail, CLI, PowerShell et Bicep',
  R(10, 14, 130, 40, 'box') + T(75, 39, 'Portail Azure', 't tc')
  + R(10, 64, 130, 40, 'box') + T(75, 89, 'Azure CLI (az)', 't tc')
  + R(10, 114, 130, 40, 'box') + T(75, 139, 'PowerShell (Az)', 't tc')
  + R(10, 164, 130, 40, 'box') + T(75, 189, 'Bicep / ARM template', 'ts tc')
  + R(10, 214, 130, 40, 'box') + T(75, 239, 'API REST / SDK', 't tc')
  + A(140, 34, 200, 120) + A(140, 84, 200, 130) + A(140, 134, 200, 140) + A(140, 184, 200, 150) + A(140, 234, 200, 160)
  + R(200, 60, 200, 180, 'id') + T(300, 88, 'Azure Resource Manager', 't tb tc') + T(300, 108, '(ARM)', 't tb tc')
  + T(300, 140, '1. authentifie (Entra ID)', 'ts tc') + T(300, 160, '2. autorise (RBAC)', 'ts tc') + T(300, 180, '3. contrôle (Policy, verrous)', 'ts tc') + T(300, 200, '4. route vers le provider', 'ts tc') + T(300, 222, 'même résultat, quel que soit l’outil', 'ts tc')
  + A(400, 100, 470, 60) + A(400, 150, 470, 150) + A(400, 200, 470, 240)
  + R(470, 30, 160, 60, 'cp') + T(550, 55, 'Microsoft.Compute', 'ts tc') + T(550, 75, 'VM, disques', 'ts tc')
  + R(470, 120, 160, 60, 'net') + T(550, 145, 'Microsoft.Network', 'ts tc') + T(550, 165, 'VNet, NSG', 'ts tc')
  + R(470, 210, 160, 60, 'st') + T(550, 235, 'Microsoft.Storage', 'ts tc') + T(550, 255, 'comptes de stockage', 'ts tc'));

module.exports = {
  id: 'cld-01',
  title: 'La hiérarchie Azure : du tenant à la ressource',
  minutes: 30,
  hook: 'Pense à une grande entreprise de distribution : le groupe (tenant) possède des filiales par pays (management groups), chaque filiale a sa comptabilité (subscriptions), chaque comptabilité range ses dépenses par projet (resource groups) et chaque projet contient des objets concrets (ressources). Les règles de la maison mère (Policy, RBAC) descendent automatiquement vers les filiales, les projets et les objets.',
  objectives: [
    'Ordonner tenant, management groups, subscriptions, resource groups et ressources',
    'Citer les règles clés des resource groups (région, une ressource dans un seul RG, suppression en cascade)',
    'Expliquer le rôle d’Azure Resource Manager (ARM)',
    'Distinguer région, paire de régions, zone de disponibilité et géographie',
    'Prévoir l’héritage RBAC/Policy le long de la hiérarchie',
  ],
  sections: [
    { h: 'Les étages de la hiérarchie', html: `<ol><li><strong>Tenant</strong> (Microsoft Entra ID) : l’annuaire de ton organisation. Il authentifie les identités.</li>
<li><strong>Management groups</strong> : conteneurs optionnels pour regrouper des abonnements et leur appliquer des règles communes. Le sommet est le <strong>Tenant Root Management Group</strong> (son ID = l’ID du tenant). Profondeur maximale : <strong>6 niveaux</strong> (sans compter la racine ni le niveau des abonnements).</li>
<li><strong>Subscriptions</strong> (abonnements) : <strong>frontière de facturation et de quotas</strong>. Un abonnement fait confiance à <strong>un seul tenant</strong> (mais un tenant peut avoir plusieurs abonnements).</li>
<li><strong>Resource groups (RG)</strong> : conteneurs logiques des ressources d’un même cycle de vie.</li>
<li><strong>Resources</strong> : VM, disques, VNet, comptes de stockage…</li></ol>` },
    { h: 'Schéma : la hiérarchie et l’héritage', svg: svgHier, caption: 'Un rôle ou une Azure Policy assigné à un étage s’applique à tout ce qui est en dessous.' },
    { h: 'Explore la hiérarchie avec le widget', widget: 'scope' },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> l’héritage va <strong>de haut en bas uniquement</strong>. Un rôle donné sur un RG ne donne aucun droit sur l’abonnement. Pour appliquer une règle à 12 abonnements, assigne-la sur le <strong>management group</strong>, pas sur chacun. Et un abonnement ne peut avoir qu’<strong>un seul tenant de confiance</strong> : le déplacer vers un autre tenant se fait par un « transfer directory », avec perte des attributions RBAC.` },
    { h: 'Resource groups : les règles à connaître', html: `<ul>
<li>Une ressource est dans <strong>un seul</strong> resource group à la fois (mais peut être <strong>déplacée</strong> vers un autre RG ou abonnement, selon le type de ressource).</li>
<li>Un RG a une <strong>région</strong> : c’est l’emplacement où sont stockées ses <strong>métadonnées</strong>. Il peut contenir des ressources situées dans <strong>d’autres régions</strong>.</li>
<li>Les RG ne peuvent <strong>pas être imbriqués</strong>.</li>
<li><strong>Supprimer un RG supprime toutes ses ressources</strong> (cascade). Pratique pour nettoyer un lab, dangereux en production : utilise des <strong>verrous</strong> (locks).</li>
<li>Les ressources d’un RG peuvent interagir avec celles d’un autre (par exemple un VNet dans rg-net, une VM dans rg-app).</li>
<li>Bon usage : regrouper ce qui naît, vit et meurt ensemble (une application, un environnement).</li></ul>` },
    { h: 'Azure Resource Manager : le guichet unique', html: `<p><strong>Azure Resource Manager (ARM)</strong> est la couche de gestion d’Azure. Toute action de création, modification ou suppression, quel que soit l’outil (portail, CLI, PowerShell, SDK, Bicep), passe par une API ARM. ARM authentifie auprès d’Entra ID, vérifie le <strong>RBAC</strong> (contrôle d’accès par rôles) et les <strong>Policy</strong>, puis transmet au <strong>resource provider</strong> concerné (<code>Microsoft.Compute</code>, <code>Microsoft.Network</code>…).</p>
<p>Conséquence : mêmes règles, mêmes journaux, mêmes résultats, peu importe l’outil. C’est aussi lui qui exécute les <strong>modèles déclaratifs</strong> (ARM templates, Bicep).</p>` },
    { h: 'Schéma : ARM, point d’entrée unique', svg: svgArm, caption: 'Tous les outils parlent à ARM ; ARM applique l’identité, le RBAC et les Policy avant de déléguer aux providers.' },
    { h: 'Régions, paires, zones, géographies', html: `<table><thead><tr><th>Terme</th><th>Définition</th></tr></thead><tbody>
<tr><td><strong>Région</strong></td><td>Zone géographique avec un ou plusieurs datacenters proches (West Europe, France Central…). Tu choisis la région de tes ressources.</td></tr>
<tr><td><strong>Géographie</strong></td><td>Ensemble de régions qui respectent les mêmes frontières de données/conformité (Europe, États-Unis…)</td></tr>
<tr><td><strong>Paire de régions</strong></td><td>Deux régions d’une même géographie, distantes de centaines de kilomètres, mises à jour séquentiellement par Microsoft et utilisées pour le stockage géo-redondant (ex. West Europe ↔ North Europe)</td></tr>
<tr><td><strong>Zone de disponibilité</strong> (Availability Zone)</td><td>Un ou plusieurs datacenters indépendants (alimentation, refroidissement, réseau) à l’intérieur d’une même région. Les régions compatibles en ont au moins <strong>3</strong></td></tr></tbody></table>` },
    { h: 'Schéma : géographie, paire, zones', svg: svgReg, caption: 'Les zones protègent d’une panne de datacenter dans une région ; la paire de régions protège d’un sinistre régional.' },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> « haute disponibilité face à une panne de datacenter » → <strong>Availability Zones</strong> (dans la région). « Reprise après sinistre régional » → <strong>paire de régions</strong> ou autre région. Un resource group n’est pas une frontière de région : une VM en East US peut vivre dans un RG enregistré en West Europe.` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> Region ≈ région, Availability Zone ≈ zone de disponibilité. Mais attention : un subnet AWS est lié à <strong>une seule AZ</strong>, alors qu’un subnet Azure <strong>couvre toutes les zones</strong> de la région. Et le « compte » AWS ressemble à la subscription Azure, mais l’identité est portée par le tenant, au-dessus.` },
  ],
  awsBridge: 'Account AWS ≈ Subscription Azure (frontière de facturation et de quotas). AWS Organizations/OU ≈ Management groups. Mais l’identité (IAM utilisateurs) est par compte dans AWS, alors qu’Azure utilise un tenant Entra ID commun à tous les abonnements rattachés. Les resource groups n’ont pas d’équivalent direct : le plus proche est un regroupement par tags ou par stack CloudFormation. ARM joue le rôle de l’API unifiée d’AWS (IAM + API Gateway de contrôle) avec un seul modèle d’autorisation.',
  keyPoints: [
    'Ordre : Tenant → Management groups (jusqu’à 6 niveaux) → Subscriptions → Resource groups → Resources.',
    'Une subscription est une frontière de facturation et de quotas, et fait confiance à un seul tenant.',
    'Une ressource est dans un seul RG ; le RG a une région de métadonnées mais peut contenir des ressources d’autres régions.',
    'Supprimer un RG supprime tout son contenu ; les RG ne s’imbriquent pas.',
    'ARM est le point d’entrée unique : authentification, RBAC, Policy, puis resource provider.',
    'Zones de disponibilité = pannes de datacenter ; paire de régions = reprise après sinistre régional.',
    'RBAC et Policy s’héritent du haut vers le bas de la hiérarchie.',
  ],
  glossary: [
    { term: 'Tenant', def: 'Instance Entra ID de l’organisation ; sommet de la hiérarchie d’identité.' },
    { term: 'Management group', def: 'Conteneur de subscriptions pour appliquer RBAC et Policy à grande échelle ; jusqu’à 6 niveaux.' },
    { term: 'Subscription', def: 'Frontière de facturation et de quotas ; fait confiance à un seul tenant.' },
    { term: 'Resource group', def: 'Conteneur logique de ressources ayant le même cycle de vie ; sa suppression supprime son contenu.' },
    { term: 'Resource', def: 'Instance d’un service Azure (VM, disque, VNet…) ; vit dans un seul RG.' },
    { term: 'ARM', def: 'Azure Resource Manager : couche de déploiement et de gestion, point d’entrée unique de toutes les actions.' },
    { term: 'Resource provider', def: 'Service qui fournit un type de ressource, par ex. Microsoft.Compute ; doit être enregistré dans l’abonnement.' },
    { term: 'Région', def: 'Emplacement géographique contenant des datacenters Azure (West Europe, France Central…).' },
    { term: 'Paire de régions', def: 'Deux régions d’une même géographie liées pour la résilience (mises à jour séquentielles, GRS).' },
    { term: 'Availability Zone', def: 'Datacenter(s) physiquement séparé(s) dans une région, avec alimentation, froid et réseau indépendants.' },
  ],
  lab: {
    title: 'Parcourir la hiérarchie dans le portail',
    goal: 'Repérer tenant, management groups, abonnement et resource groups sur ton compte.',
    cost: 'Gratuit',
    steps: [
      'Portail : recherche « Management groups » ; repère le Tenant Root Group (peut demander d’activer l’accès).',
      'Recherche « Subscriptions » : note le Subscription ID et le Directory (tenant) associé.',
      'Recherche « Resource groups » : crée rg-hierarchie en West Europe (ou France Central).',
      'Ouvre le RG, va dans Access control (IAM) > Role assignments ; observe la colonne « Scope » (héritage).',
      'Dans le RG, crée un compte de stockage dans une autre région que celle du RG pour vérifier que c’est permis.',
    ],
    cli: 'az account list -o table\naz group create -n rg-hierarchie -l westeurope\naz group show -n rg-hierarchie --query location -o tsv',
    cleanup: 'az group delete -n rg-hierarchie --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/',
  },
  links: [
    { t: 'Microsoft Learn — Vue d’ensemble d’Azure Resource Manager', u: 'https://learn.microsoft.com/fr-fr/azure/azure-resource-manager/management/overview' },
    { t: 'Microsoft Learn — Groupes d’administration Azure', u: 'https://learn.microsoft.com/fr-fr/azure/governance/management-groups/overview' },
    { t: 'Microsoft Learn — Régions et zones de disponibilité', u: 'https://learn.microsoft.com/fr-fr/azure/reliability/availability-zones-overview' },
    { t: 'Microsoft Learn — Paires de régions', u: 'https://learn.microsoft.com/fr-fr/azure/reliability/regions-paired' },
  ],
  flashcards: [
    { q: 'Ordre de la hiérarchie Azure ?', a: 'Tenant → management groups → subscriptions → resource groups → resources.' },
    { q: 'Profondeur maximale des management groups ?', a: '6 niveaux (sans compter la racine ni le niveau des abonnements).' },
    { q: 'Qu’est-ce que le Tenant Root Management Group ?', a: 'Le management group racine ; son ID est l’ID du tenant.' },
    { q: 'Une subscription est une frontière de quoi ?', a: 'De facturation et de quotas.' },
    { q: 'Combien de tenants une subscription approuve-t-elle ?', a: 'Un seul.' },
    { q: 'Une ressource peut-elle être dans deux RG ?', a: 'Non, un seul à la fois (mais on peut la déplacer).' },
    { q: 'À quoi sert la région d’un resource group ?', a: 'À stocker ses métadonnées ; il peut contenir des ressources d’autres régions.' },
    { q: 'Que se passe-t-il quand on supprime un RG ?', a: 'Toutes les ressources qu’il contient sont supprimées.' },
    { q: 'Peut-on imbriquer des resource groups ?', a: 'Non.' },
    { q: 'Rôle d’ARM ?', a: 'Point d’entrée unique : authentifie, applique RBAC et Policy, puis route vers le resource provider.' },
    { q: 'Zone de disponibilité vs paire de régions ?', a: 'Zone : panne de datacenter dans une région. Paire : résilience/sinistre entre deux régions.' },
    { q: 'Sens de l’héritage RBAC/Policy ?', a: 'Du haut vers le bas : management group → subscription → RG → ressource.' },
  ],
  quiz: [
    { id: 'cld-01-q1', type: 'single', q: 'You need to apply the same Azure Policy to 8 subscriptions with the least administrative effort. At which scope should you assign the policy?', choices: ['Each resource group', 'Each subscription separately', 'A management group that contains the subscriptions', 'Each resource'], answer: 2, explain: 'L’assignation sur le management group s’hérite par toutes les subscriptions enfants : un seul travail. Les autres options multiplient les assignations.' },
    { id: 'cld-01-q2', type: 'single', q: 'You delete a resource group named rg-app that contains a VM, a disk, and a virtual network. What happens to the resources?', choices: ['They are moved to the default resource group', 'They are deleted', 'Only the VM is deleted', 'They are kept but become orphaned'], answer: 1, explain: 'La suppression d’un RG supprime toutes les ressources qu’il contient. Il n’existe pas de RG par défaut qui les recueillerait.' },
    { id: 'cld-01-q3', type: 'single', q: 'A resource group is created in West Europe. Can it contain a virtual machine deployed in East US?', choices: ['No, resources must be in the same region as the group', 'Yes, the group location only stores metadata', 'Yes, but only if the VM uses a managed disk', 'No, unless the subscription is in a management group'], answer: 1, explain: 'La région du RG correspond à l’emplacement de ses métadonnées ; il peut contenir des ressources de n’importe quelle région.' },
    { id: 'cld-01-q4', type: 'single', q: 'How many Microsoft Entra tenants can an Azure subscription trust at the same time?', choices: ['One', 'Two', 'Up to five', 'As many as there are management groups'], answer: 0, explain: 'Une subscription fait confiance à un seul tenant. Un tenant peut en revanche avoir de nombreuses subscriptions.' },
    { id: 'cld-01-q5', type: 'single', q: 'You deploy two VMs and need them to survive the failure of a single datacenter in the same region. What should you use?', choices: ['A region pair', 'Availability Zones', 'A management group', 'A resource group lock'], answer: 1, explain: 'Les zones de disponibilité sont des datacenters distincts dans la région. La paire de régions concerne la résilience entre deux régions ; les groupes et verrous ne protègent pas d’une panne.' },
    { id: 'cld-01-q6', type: 'single', q: 'Which service receives and processes every request to create, update, or delete Azure resources, regardless of whether you use the portal, CLI, or PowerShell?', choices: ['Azure Monitor', 'Azure Resource Manager', 'Azure Policy', 'Microsoft Entra Connect'], answer: 1, explain: 'ARM est la couche de gestion qui reçoit toutes les requêtes. Policy est consulté par ARM, Monitor observe, Entra Connect synchronise des identités.' },
    { id: 'cld-01-q7', type: 'multi', q: 'Which two statements about Azure subscriptions are true? (Choisis 2 réponses)', choices: ['A subscription is a billing boundary', 'A subscription can trust several Entra tenants', 'A subscription is a quota boundary', 'A subscription can contain nested subscriptions'], answer: [0, 2], explain: 'Une subscription est une frontière de facturation et de quotas. Elle approuve un seul tenant et ne s’imbrique pas.' },
    { id: 'cld-01-q8', type: 'yesno', q: 'Your company has an Azure subscription named Sub1 with a resource group named RG1. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['A role assigned at the Sub1 scope is inherited by RG1.', 'A role assigned at the RG1 scope gives access to all resources in Sub1.', 'A resource can be in two resource groups at the same time.'], answer: [true, false, false], explain: 'L’héritage va vers le bas : Sub1 → RG1. Un rôle sur RG1 ne concerne que RG1. Une ressource n’est que dans un seul RG.' },
    { id: 'cld-01-q9', type: 'single', q: 'What is the maximum depth of management group levels, not including the root level and the subscription level?', choices: ['3', '6', '10', '12'], answer: 1, explain: 'La profondeur supportée est de 6 niveaux sans compter la racine ni le niveau des abonnements.' },
    { id: 'cld-01-q10', type: 'order', q: 'Place la hiérarchie Azure dans l’ordre, du plus haut au plus bas.', items: ['Tenant Root Management Group', 'Management group', 'Subscription', 'Resource group', 'Resource'], explain: 'Racine → management groups → subscription → resource group → ressource. RBAC et Policy s’héritent dans ce sens.' },
  ],
};

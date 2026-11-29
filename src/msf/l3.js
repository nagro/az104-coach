const { svg, T, R, L, A } = require('./h');

// Schéma 1 : hiérarchie
const svgHier = svg(380, 'Hiérarchie Azure du tenant à la ressource avec héritage vers le bas',
  R(190, 8, 260, 50, 'id') + T(320, 29, 'Tenant (Entra ID de Contoso)', 't tb tc') + T(320, 47, 'Tenant Root Management Group', 'ts tc')
  + L(320, 58, 320, 76) + L(150, 76, 490, 76) + L(150, 76, 150, 92) + L(490, 76, 490, 92)
  + R(50, 92, 200, 44, 'box2') + T(150, 111, 'MG-Production', 't tb tc') + T(150, 127, 'management group', 'ts tc')
  + R(390, 92, 200, 44, 'box2') + T(490, 111, 'MG-Dev', 't tb tc') + T(490, 127, 'management group', 'ts tc')
  + L(150, 136, 150, 160) + L(490, 136, 490, 160)
  + R(50, 160, 200, 44, 'cp') + T(150, 179, 'Subscription Prod-01', 't tb tc') + T(150, 195, 'facture + quotas', 'ts tc')
  + R(390, 160, 200, 44, 'cp') + T(490, 179, 'Subscription Dev-01', 't tb tc') + T(490, 195, 'facture + quotas', 'ts tc')
  + L(150, 204, 150, 228) + L(490, 204, 490, 228)
  + R(50, 228, 200, 44, 'st') + T(150, 247, 'rg-web-prod', 't tb tc') + T(150, 263, 'resource group', 'ts tc')
  + R(390, 228, 200, 44, 'st') + T(490, 247, 'rg-test', 't tb tc') + T(490, 263, 'resource group', 'ts tc')
  + L(150, 272, 150, 296) + L(490, 272, 490, 296)
  + R(50, 296, 200, 44, 'net') + T(150, 315, 'vm-web01', 't tc') + T(150, 331, 'ressource (une VM)', 'ts tc')
  + R(390, 296, 200, 44, 'net') + T(490, 315, 'vnet-test', 't tc') + T(490, 331, 'ressource (un réseau)', 'ts tc')
  + T(320, 362, 'Les droits (RBAC) et les règles (Policy) se transmettent vers le bas', 'ts tc')
  + R(264, 164, 52, 32, 'warn') + T(290, 184, 'sens', 'ts tc'));

// Schéma 2 : régions
const svgReg = svg(300, 'Géographie, paire de régions et zones de disponibilité',
  R(10, 8, 620, 284, 'dash', 14) + T(24, 28, 'Géographie : Europe (un ensemble de régions, mêmes règles légales)', 't tb')
  + R(30, 48, 280, 232, 'box2') + T(170, 70, 'Région : West Europe (une « ville »)', 't tb tc')
  + R(46, 90, 76, 110, 'net') + T(84, 118, 'Zone 1', 'ts tc') + T(84, 136, 'datacenter', 'ts tc')
  + R(132, 90, 76, 110, 'net') + T(170, 118, 'Zone 2', 'ts tc') + T(170, 136, 'datacenter', 'ts tc')
  + R(218, 90, 76, 110, 'net') + T(256, 118, 'Zone 3', 'ts tc') + T(256, 136, 'datacenter', 'ts tc')
  + T(170, 224, 'Zones = bâtiments séparés', 'ts tc') + T(170, 244, 'courant, froid et réseau à part', 'ts tc') + T(170, 264, 'protègent d’une panne d’un bâtiment', 'ts tc')
  + R(340, 48, 280, 232, 'box2') + T(480, 70, 'Région : North Europe (l’autre « ville »)', 't tb tc')
  + R(356, 90, 248, 70, 'box') + T(480, 116, 'Région jumelle de la paire', 't tc') + T(480, 138, 'à des centaines de km', 'ts tc')
  + T(480, 190, 'Paire de régions : Microsoft', 'ts tc') + T(480, 210, 'ne les met pas à jour en même temps', 'ts tc') + T(480, 230, 'protège d’un sinistre sur toute une région', 'ts tc')
  + A(310, 120, 340, 120) + A(340, 128, 310, 128));

// Schéma 3 : ARM
const svgArm = svg(300, 'Azure Resource Manager comme guichet unique pour le portail et les autres outils',
  R(10, 14, 130, 40, 'box') + T(75, 39, 'Portail Azure', 't tc')
  + R(10, 64, 130, 40, 'box') + T(75, 89, 'Ligne de commande', 'ts tc')
  + R(10, 114, 130, 40, 'box') + T(75, 139, 'Fichiers modèles', 'ts tc')
  + R(10, 164, 130, 40, 'box') + T(75, 189, 'Appli / script (API)', 'ts tc')
  + A(140, 34, 200, 120) + A(140, 84, 200, 130) + A(140, 134, 200, 140) + A(140, 184, 200, 150)
  + R(200, 60, 200, 180, 'id') + T(300, 88, 'Azure Resource Manager', 't tb tc') + T(300, 108, '(ARM)', 't tb tc')
  + T(300, 140, '1. qui es-tu ? (Entra ID)', 'ts tc') + T(300, 160, '2. as-tu le droit ? (RBAC)', 'ts tc') + T(300, 180, '3. les règles ? (Policy, verrous)', 'ts tc') + T(300, 200, '4. passe au bon service', 'ts tc') + T(300, 222, 'même résultat, quel que soit l’outil', 'ts tc')
  + A(400, 100, 470, 60) + A(400, 150, 470, 150) + A(400, 200, 470, 240)
  + R(470, 30, 160, 60, 'cp') + T(550, 55, 'Microsoft.Compute', 'ts tc') + T(550, 75, 'les VM', 'ts tc')
  + R(470, 120, 160, 60, 'net') + T(550, 145, 'Microsoft.Network', 'ts tc') + T(550, 165, 'les réseaux', 'ts tc')
  + R(470, 210, 160, 60, 'st') + T(550, 235, 'Microsoft.Storage', 'ts tc') + T(550, 255, 'le stockage', 'ts tc'));

module.exports = {
  id: 'cld-01',
  title: 'La hiérarchie Azure : du tenant à la ressource',
  minutes: 45,
  hook: 'Contoso Cotonou commence à utiliser Azure. Au bout de six mois, il y a des dizaines de choses créées par cinq équipes. Le directeur financier demande : « Qui paie quoi ? ». Le directeur sécurité demande : « Qui peut supprimer quoi ? ». Et un stagiaire demande : « Comment je retrouve les éléments du projet boutique en ligne ? ». Azure répond avec un classement en étages, comme les dossiers d’une grande armoire. Dans cette leçon, on construit ce classement du bas vers le haut, avec les mêmes exemples du début à la fin.',
  objectives: [
    'Dire ce qu’est une ressource, un resource group, une subscription et un management group',
    'Expliquer l’abonnement par la facture et par le quota',
    'Prévoir l’héritage des droits (RBAC) et des règles (Policy) le long de la hiérarchie',
    'Expliquer le rôle d’Azure Resource Manager',
    'Distinguer région, zone de disponibilité, paire de régions et géographie',
  ],
  sections: [
    { callout: 'recap', html: `<strong>Avant de commencer.</strong> Ce que tu dois savoir des leçons précédentes :<ul>
<li><strong>Tenant</strong> : l’instance personnelle et isolée d’Entra ID de ton organisation, c’est-à-dire l’annuaire des comptes du cloud Microsoft.</li>
<li><strong>Compte Microsoft d’entreprise</strong> : le compte professionnel d’un employé (<code>awa@contoso.com</code>) qui vit dans le tenant.</li>
<li><strong>Licence</strong> : l’autorisation d’utiliser certaines fonctions, payée par utilisateur et par mois.</li>
<li><strong>VM</strong> : un ordinateur virtuel loué dans le cloud, comme une instance EC2 si tu as fait de l’AWS.</li></ul>` },
    { h: 'Le problème : retrouver, payer, protéger', html: `<p>Un <strong>cloud</strong> comme Azure te loue, à la demande, des ordinateurs, du stockage et des réseaux, et te facture ce que tu consommes. Chaque chose louée est une <strong>ressource</strong>.</p>
<p><strong>Définition : une <span class='hl'>ressource</span> (<em>resource</em>) est un élément concret que tu as créé dans Azure : une machine virtuelle, un disque, un réseau virtuel, un espace de stockage…</strong></p>
<p>Chez Contoso Cotonou, avec 5 équipes, on arrive vite à des centaines de ressources. Trois questions se posent :</p>
<ol><li><strong>Où ranger</strong> les ressources pour les retrouver ?</li><li><strong>Qui paie</strong> quoi, et jusqu’où peut-on dépenser ?</li><li><strong>Qui a le droit</strong> d’agir, et comment appliquer les mêmes règles à beaucoup de choses ?</li></ol>
<p>Azure répond avec cinq niveaux emboîtés : tenant, management groups, subscriptions, resource groups et ressources. On les voit un par un, de la ressource vers le haut.</p>` },
    { h: 'Resource group : une boîte par projet', html: `<p><strong>Le problème :</strong> Contoso a lancé le projet « boutique en ligne ». Il y a une VM, son disque, un réseau virtuel, un espace de stockage. Comment retrouver tout cela d’un coup, et le supprimer d’un coup quand le projet est fini ?</p>
<p><strong>L’image :</strong> un carton de déménagement avec une étiquette « boutique en ligne », dans lequel on met tout ce qui va ensemble. L’analogie s’arrête là : un carton est physique ; un resource group est une boîte logique, et les objets peuvent être situés à des endroits différents.</p>
<p><strong>Définition : un <span class='hl'>resource group</span> (« groupe de ressources », abrégé RG) est un conteneur qui regroupe des ressources ayant le même cycle de vie : elles sont créées, utilisées et supprimées ensemble.</strong></p>
<p><strong>Exemple déroulé : le RG <code>rg-boutique</code> :</strong></p>
<ol><li>Sika crée le RG <code>rg-boutique</code>.</li>
<li>Il y crée la VM <code>vm-web01</code>, son disque et le réseau <code>vnet-boutique</code>. Tout apparaît dans la liste de <code>rg-boutique</code>.</li>
<li>Six mois plus tard, le projet s’arrête. Sika supprime <code>rg-boutique</code>.</li>
<li>Azure supprime <strong>toutes</strong> les ressources du RG : la VM, le disque, le réseau. Sika n’a pas eu à les chercher une à une.</li></ol>
<p><strong>Les règles à connaître :</strong></p>
<ul><li>Une ressource est dans <strong>un seul</strong> RG à la fois (on peut la <em>déplacer</em> dans un autre).</li>
<li>Un RG ne peut pas contenir un autre RG : pas d’imbrication.</li>
<li>Un RG a une <strong>région</strong> (on définit « région » plus bas). Elle indique où sont stockées ses <strong>métadonnées</strong>, c’est-à-dire les informations qui décrivent le RG (son nom, ses étiquettes), pas les ressources elles-mêmes. Un RG peut contenir des ressources situées dans d’autres régions.</li>
<li>Supprimer un RG supprime tout son contenu. C’est pratique pour nettoyer un lab, dangereux en production. On se protège avec un <strong>verrou</strong> (<em>lock</em>) : un réglage qui empêche la suppression, même par un administrateur distrait.</li>
<li>Une <strong>étiquette</strong> (<em>tag</em>) est une paire nom/valeur posée sur une ressource ou un RG, par exemple <code>projet=boutique</code>, pour classer et retrouver. Une étiquette posée sur un RG n’est <strong>pas</strong> héritée automatiquement par ses ressources.</li></ul>
<p><strong>Erreur fréquente :</strong> mélanger dans un même RG des ressources qui n’ont pas le même cycle de vie, par exemple la base de données de production et un test jetable. En supprimant le test, on supprimerait la base.</p>` },
    { try: { q: `<p>Sika supprime le RG <code>rg-boutique</code>, qui contient une VM, un disque et un réseau virtuel. Que deviennent ces trois ressources ?</p>`, a: `<p>Elles sont <strong>supprimées avec lui</strong>. Supprimer un RG supprime tout son contenu. Il n’existe pas de RG par défaut qui les recueillerait. D’où l’intérêt d’un verrou en production.</p>` } },
    { h: 'Subscription : l’abonnement, c’est la facture', html: `<p><strong>Le problème :</strong> le directeur financier veut savoir combien coûte la boutique en ligne et combien coûtent les tests de l’équipe de développement. Et il veut un plafond pour que personne ne consomme sans limite.</p>
<p><strong>L’image :</strong> un abonnement de téléphone. Chaque abonnement reçoit sa propre facture à la fin du mois, et chaque forfait a ses limites. L’analogie s’arrête là : Contoso peut avoir plusieurs abonnements Azure, comme plusieurs lignes téléphoniques.</p>
<p><strong>Définition : une <span class='hl'>subscription</span> (abonnement) est le contrat auquel Azure rattache la consommation : c’est la <em>frontière de facturation</em> (une facture par abonnement) et la <em>frontière de quotas</em> (limites par abonnement).</strong></p>
<p>Un <strong>quota</strong> est une limite d’usage, par exemple le nombre de vCPU (processeurs virtuels, la puissance de calcul des VM) que tu peux utiliser dans une région. Si tu dépasses, la création échoue, et tu demandes une augmentation.</p>
<p><strong>Exemple déroulé :</strong></p>
<ol><li>Contoso crée l’abonnement <code>Prod-01</code> pour la production et <code>Dev-01</code> pour les tests.</li>
<li>Le <code>rg-boutique</code> est créé dans <code>Prod-01</code>. Les ressources de l’équipe de développement vont dans <code>rg-test</code>, dans <code>Dev-01</code>.</li>
<li>À la fin du mois, il y a deux factures : celle de <code>Prod-01</code> (tout ce qui est dedans) et celle de <code>Dev-01</code>. Le directeur financier voit tout de suite qui a consommé quoi.</li></ol>
<p>Un abonnement fait confiance à <strong>un seul tenant</strong> (c’est lui qui dit qui sont les utilisateurs). En revanche, un tenant peut avoir plusieurs abonnements.</p>` },
    { try: { q: `<p>Contoso veut recevoir une facture séparée pour la production et pour les tests. Combien d’abonnements faut-il au minimum, et pourquoi ?</p>`, a: `<p><strong>Deux</strong>. L’abonnement est la frontière de facturation : une facture par abonnement. Deux RG dans le même abonnement donneraient une seule facture.</p>` } },
    { h: 'Management group : appliquer une règle à plusieurs abonnements', html: `<p><strong>Le problème :</strong> Contoso a maintenant 8 abonnements. La direction décide : « Aucune ressource ne doit être créée hors d’Europe. » Il faudrait appliquer cette règle huit fois.</p>
<p><strong>L’image :</strong> le siège d’un groupe qui édicte une règle pour toutes ses filiales. L’analogie s’arrête là : le siège n’intervient que par des règles, pas en gérant chaque filiale.</p>
<p><strong>Définition : un <span class='hl'>management group</span> (« groupe d’administration ») est un conteneur d’abonnements, optionnel, auquel on applique des droits et des règles qui descendent sur tous les abonnements qu’il contient.</strong></p>
<p>Le sommet est le <strong>Tenant Root Management Group</strong>, créé avec le tenant. On peut empiler jusqu’à <strong>6 niveaux</strong> de management groups (sans compter la racine ni le niveau des abonnements).</p>
<p>Deux mots à connaître dès maintenant (on les détaillera dans des leçons dédiées, une phrase suffit pour l’instant) :</p>
<ul><li><strong>RBAC</strong> (<em>Role-Based Access Control</em>, « contrôle d’accès par rôles ») : donner à une personne ou un groupe un <strong>rôle</strong>, c’est-à-dire un ensemble de droits, par exemple « Lecteur » (voir sans modifier). Il dit <em>qui a le droit de faire quoi</em>.</li>
<li><strong>Azure Policy</strong> : une règle qui dit <em>ce que les ressources ont le droit d’être</em>, par exemple « régions autorisées : West Europe seulement ». Elle ne parle pas des personnes.</li></ul>
<p>Une <strong>portée</strong> (<em>scope</em>) est le niveau où l’on applique un droit ou une règle : un management group, un abonnement, un RG ou une ressource.</p>` },
    { h: 'Schéma : la hiérarchie complète et le sens de l’héritage', svg: svgHier, caption: 'Lis de haut en bas : le tenant, puis les management groups, les abonnements, les resource groups, les ressources. Un droit ou une règle posé à un étage s’applique à tout ce qui est en dessous, jamais au-dessus.' },
    { h: 'L’héritage : un exemple pas à pas', html: `<p><strong>Définition : l’<span class='hl'>héritage</span> veut dire qu’un droit (RBAC) ou une règle (Policy) donné à un niveau s’applique automatiquement à tous les niveaux en dessous.</strong></p>
<p><strong>Exemple déroulé :</strong></p>
<ol><li>Sika reçoit le rôle « Lecteur » sur le management group <code>MG-Production</code>.</li>
<li><code>MG-Production</code> contient l’abonnement <code>Prod-01</code> : Sika peut voir <code>Prod-01</code>.</li>
<li><code>Prod-01</code> contient <code>rg-web-prod</code> : Sika peut le voir aussi.</li>
<li><code>rg-web-prod</code> contient <code>vm-web01</code> : Sika peut voir la VM.</li>
<li><code>Dev-01</code> est dans un autre management group : Sika ne voit rien dedans.</li>
<li>Autre cas : Sika reçoit « Lecteur » seulement sur <code>rg-web-prod</code>. Il ne voit pas <code>Prod-01</code> en entier : l’héritage ne remonte jamais.</li></ol>
<p>Et pour la règle « Europe seulement » de la direction : une seule assignation de la Policy sur le management group, et les 8 abonnements l’héritent.</p>` },
    { h: 'Explore la hiérarchie avec le widget', widget: 'scope' },
    { try: { q: `<p>Contoso veut appliquer la même Policy à 8 abonnements avec le moins d’effort. À quelle portée l’assigne-t-on ?</p>`, a: `<p>Au <strong>management group</strong> qui contient les 8 abonnements : une seule assignation, héritée par tous. L’assigner à chaque abonnement ou chaque RG demanderait 8 fois plus de travail.</p>` } },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> l’héritage va <strong>de haut en bas uniquement</strong>. Un rôle donné sur un RG ne donne aucun droit sur l’abonnement qui le contient. Pour une règle commune à 12 abonnements, assigne-la sur le <strong>management group</strong>. Et un abonnement ne fait confiance qu’à <strong>un seul tenant</strong>.` },
    { h: 'Azure Resource Manager : le guichet unique', html: `<p><strong>Le problème :</strong> tu peux créer une VM par le portail web, par des outils en ligne de commande (expliqués à la leçon suivante), par des fichiers de description, ou par un programme. Si chaque outil avait ses propres règles, ce serait le chaos : la sécurité devrait être configurée cinq fois.</p>
<p><strong>L’image :</strong> le guichet unique d’une mairie : quelle que soit la façon dont tu fais ta demande (en personne, par courrier, par internet), elle passe par le même service, qui applique les mêmes règles. L’analogie s’arrête là : le guichet est entièrement automatique.</p>
<p><strong>Définition : <span class='hl'>Azure Resource Manager</span> (ARM) est la couche de gestion d’Azure : toute demande de création, modification ou suppression passe par lui, quel que soit l’outil utilisé.</strong></p>
<p>Une <strong>API</strong> est la porte d’entrée par laquelle un programme envoie ses demandes à un service. Tous les outils d’Azure parlent à l’API d’ARM.</p>
<p><strong>Exemple déroulé : Awa crée une VM depuis le portail :</strong></p>
<ol><li><strong>Étape 1.</strong> Elle clique sur « Créer ». Le portail envoie la demande à ARM.</li>
<li><strong>Étape 2.</strong> ARM vérifie <strong>qui est Awa</strong> (Entra ID).</li>
<li><strong>Étape 3.</strong> ARM vérifie <strong>qu’elle a le droit</strong> (RBAC) à cet endroit de la hiérarchie.</li>
<li><strong>Étape 4.</strong> ARM vérifie <strong>les règles</strong> : la Policy dit si la région demandée est autorisée ; un verrou, s’il existe, bloquerait une modification ou une suppression.</li>
<li><strong>Étape 5.</strong> ARM passe la demande au <strong>resource provider</strong> concerné, c’est-à-dire le service spécialisé dans ce type de ressource (<code>Microsoft.Compute</code> pour les VM, <code>Microsoft.Network</code> pour les réseaux, <code>Microsoft.Storage</code> pour le stockage).</li>
<li><strong>Étape 6.</strong> La VM est créée dans le RG choisi.</li></ol>
<p>Si Awa avait utilisé un autre outil, les étapes 2 à 6 (identité, droits, règles, passage au provider, création) auraient été exactement les mêmes.</p>` },
    { h: 'Schéma : ARM, point d’entrée unique', svg: svgArm, caption: 'De gauche à droite : plusieurs outils envoient leurs demandes à ARM ; ARM fait les quatre contrôles du cadre central, puis passe la demande au service qui gère le type de ressource (à droite).' },
    { try: { q: `<p>Une règle Policy interdit les régions hors Europe. Awa tente de créer une VM aux États-Unis depuis le portail. Un collègue tente la même chose avec un outil en ligne de commande. Le résultat est-il différent ?</p>`, a: `<p>Non : <strong>les deux sont refusés</strong>. Tous les outils passent par ARM, qui applique les mêmes contrôles (identité, droits, règles) avant de passer la demande au resource provider.</p>` } },
    { h: 'Régions, zones, paires : des bâtiments dans des villes', html: `<p><strong>Le problème :</strong> les ressources tournent dans de vrais bâtiments remplis de serveurs. Où sont-ils ? Que se passe-t-il si l’un d’eux brûle, ou si une ville entière est privée de courant ?</p>
<p><strong>L’image :</strong> des villes contenant des bâtiments. Un <strong>datacenter</strong> est un bâtiment rempli de serveurs, avec son propre courant, son refroidissement et son réseau. Microsoft en possède partout dans le monde. L’analogie s’arrête là : les villes d’Azure s’appellent « régions » et sont regroupées selon des règles de conformité.</p>
<p>Lis le tableau ainsi : à gauche le mot, à droite ce qu’il désigne dans l’image des villes.</p>
<table><thead><tr><th>Terme</th><th>Dans l’image</th><th>Définition</th></tr></thead><tbody>
<tr><td><strong>Région</strong></td><td>une ville</td><td>Zone géographique avec un ou plusieurs datacenters proches (West Europe, France Central…). Tu choisis la région de tes ressources.</td></tr>
<tr><td><strong>Zone de disponibilité</strong> (<em>Availability Zone</em>)</td><td>des bâtiments séparés dans la même ville</td><td>Un ou plusieurs datacenters indépendants (courant, froid, réseau à part) <em>à l’intérieur d’une région</em>. Les régions qui proposent des zones en ont au moins 3.</td></tr>
<tr><td><strong>Paire de régions</strong></td><td>deux villes éloignées, jumelées</td><td>Deux régions d’une même géographie, à des centaines de kilomètres l’une de l’autre ; Microsoft ne les met pas à jour en même temps.</td></tr>
<tr><td><strong>Géographie</strong></td><td>un pays ou un ensemble de pays</td><td>Ensemble de régions respectant les mêmes frontières de données et règles légales (Europe, États-Unis…).</td></tr></tbody></table>
<p><strong>Exemple déroulé :</strong> Contoso place la boutique en ligne dans <code>West Europe</code> (région aux Pays-Bas), avec 3 zones de disponibilité.</p>
<ol><li>Un incendie détruit le bâtiment de la zone 1. Les VM placées dans les zones 2 et 3 continuent. Le site reste en ligne : c’est la protection par <strong>zones</strong>.</li>
<li>Autre scénario, bien plus rare : toute la région West Europe est inutilisable. Contoso a gardé une copie de ses données dans la région jumelle, <code>North Europe</code> (Irlande). Il reprend l’activité là-bas : c’est la protection par <strong>paire de régions</strong>.</li></ol>
<p>Sur AWS tu connais déjà : Region et Availability Zone, avec le même sens.</p>` },
    { h: 'Schéma : géographie, paire, zones', svg: svgReg, caption: 'Le grand cadre est la géographie. À gauche, une région avec trois zones (trois bâtiments séparés). À droite, sa région jumelle. Les zones protègent d’une panne de bâtiment ; la paire protège d’un sinistre sur toute la région.' },
    { try: { q: `<p>Tu veux que ton site reste en ligne si un seul datacenter de la région tombe en panne. Utilises-tu des zones de disponibilité ou une paire de régions ?</p>`, a: `<p>Des <strong>zones de disponibilité</strong> : elles sont des bâtiments distincts dans la même région. La paire de régions sert à reprendre l’activité si toute une région est perdue, ce qui est un besoin différent.</p>` } },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> « panne d’un datacenter » → <strong>zones de disponibilité</strong>. « Sinistre régional » → <strong>paire de régions</strong>. Un resource group n’est pas une frontière de région : une VM en East US peut vivre dans un RG enregistré en West Europe.` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> Region ≈ région, Availability Zone ≈ zone de disponibilité. Différence à retenir : un subnet AWS est lié à <strong>une seule AZ</strong>, alors qu’un subnet Azure (un sous-réseau, vu dans le module réseau) <strong>couvre toutes les zones</strong> de la région. Le « compte » AWS ressemble à la subscription Azure, mais en Azure l’identité est portée par le tenant, au-dessus.` },
    { callout: 'retain', html: `<ul><li>L’ordre, du haut vers le bas : <strong>tenant → management groups → subscriptions → resource groups → ressources</strong>.</li>
<li>La <strong>subscription</strong> est la frontière de facturation et de quotas. Elle fait confiance à un seul tenant.</li>
<li>Un <strong>resource group</strong> regroupe ce qui vit et meurt ensemble. Une ressource est dans un seul RG. Supprimer un RG supprime tout son contenu.</li>
<li>Un <strong>management group</strong> applique des droits (RBAC) et des règles (Policy) à plusieurs abonnements, jusqu’à 6 niveaux.</li>
<li>L’héritage va <strong>du haut vers le bas</strong>, jamais l’inverse.</li>
<li><strong>ARM</strong> est le guichet unique : identité, droits, règles, puis resource provider.</li>
<li><strong>Zones</strong> : panne d’un bâtiment. <strong>Paire de régions</strong> : sinistre régional.</li></ul>` },
  ],
  awsBridge: 'Account AWS ≈ Subscription Azure (frontière de facturation et de quotas). AWS Organizations/OU ≈ Management groups. Mais l’identité (IAM utilisateurs) est par compte dans AWS, alors qu’Azure utilise un tenant Entra ID commun à tous les abonnements rattachés. Les resource groups n’ont pas d’équivalent direct : le plus proche est un regroupement par tags ou par stack CloudFormation. ARM joue le rôle d’API unifiée, avec un seul modèle d’autorisation.',
  keyPoints: [
    'Ordre : Tenant → Management groups (jusqu’à 6 niveaux) → Subscriptions → Resource groups → Resources.',
    'Une subscription est une frontière de facturation et de quotas, et fait confiance à un seul tenant.',
    'Une ressource est dans un seul RG ; le RG a une région de métadonnées mais peut contenir des ressources d’autres régions.',
    'Supprimer un RG supprime tout son contenu ; les RG ne s’imbriquent pas ; un verrou protège de la suppression.',
    'ARM est le point d’entrée unique : identité, RBAC, Policy, puis resource provider.',
    'Zones de disponibilité = panne d’un datacenter ; paire de régions = sinistre régional.',
    'RBAC et Policy s’héritent du haut vers le bas de la hiérarchie.',
  ],
  glossary: [
    { term: 'Cloud', def: 'Ordinateurs, stockage et réseaux loués à la demande à un fournisseur, facturés selon l’usage.' },
    { term: 'Resource (ressource)', def: 'Élément concret créé dans Azure (VM, disque, réseau, stockage…) ; vit dans un seul RG.' },
    { term: 'Resource group', def: 'Conteneur de ressources ayant le même cycle de vie ; sa suppression supprime son contenu.' },
    { term: 'Métadonnées', def: 'Informations qui décrivent un objet (nom, étiquettes) sans être l’objet lui-même ; la région d’un RG indique où elles sont stockées.' },
    { term: 'Verrou (lock)', def: 'Réglage qui empêche de supprimer ou de modifier une ressource ou un RG.' },
    { term: 'Tag (étiquette)', def: 'Paire nom/valeur posée sur une ressource ou un RG pour la classer ; non héritée automatiquement.' },
    { term: 'Subscription', def: 'Abonnement : frontière de facturation et de quotas ; fait confiance à un seul tenant.' },
    { term: 'Quota', def: 'Limite d’usage par abonnement et par région (par exemple le nombre de vCPU).' },
    { term: 'vCPU', def: 'Processeur virtuel : la puissance de calcul d’une VM.' },
    { term: 'Management group', def: 'Conteneur d’abonnements pour appliquer droits et règles à grande échelle ; jusqu’à 6 niveaux.' },
    { term: 'Tenant Root Management Group', def: 'Management group au sommet de la hiérarchie, créé avec le tenant.' },
    { term: 'RBAC / rôle', def: 'Contrôle d’accès par rôles : donner un rôle (un ensemble de droits) à une personne ou un groupe sur une portée.' },
    { term: 'Azure Policy', def: 'Règle qui dit ce que les ressources ont le droit d’être (régions, tags…).' },
    { term: 'Scope (portée)', def: 'Niveau où un droit ou une règle s’applique : management group, abonnement, RG ou ressource.' },
    { term: 'Héritage', def: 'Un droit ou une règle posé à un niveau s’applique à tous les niveaux en dessous.' },
    { term: 'ARM', def: 'Azure Resource Manager : couche de gestion par laquelle passent toutes les demandes de création, modification, suppression.' },
    { term: 'API', def: 'Porte d’entrée par laquelle un programme envoie ses demandes à un service.' },
    { term: 'Resource provider', def: 'Service spécialisé dans un type de ressource, par exemple Microsoft.Compute pour les VM.' },
    { term: 'Datacenter', def: 'Bâtiment rempli de serveurs, avec son courant, son refroidissement et son réseau.' },
    { term: 'Région', def: 'Zone géographique avec un ou plusieurs datacenters proches (West Europe, France Central…).' },
    { term: 'Availability Zone', def: 'Datacenter(s) indépendants à l’intérieur d’une région : courant, froid et réseau à part.' },
    { term: 'Paire de régions', def: 'Deux régions d’une même géographie, éloignées, liées pour la résilience.' },
    { term: 'Géographie', def: 'Ensemble de régions avec les mêmes frontières de données et règles légales.' },
  ],
  lab: {
    title: 'Parcourir la hiérarchie dans le portail',
    goal: 'Repérer tenant, management groups, abonnement et resource groups sur ton compte, et vérifier les règles du RG.',
    cost: 'Gratuit',
    steps: [
      'Portail : recherche « Management groups » ; repère le Tenant Root Group (le portail peut demander d’activer l’accès).',
      'Recherche « Subscriptions » : note le Subscription ID et le Directory (le tenant) associé.',
      'Recherche « Resource groups » : crée rg-hierarchie en West Europe (ou France Central).',
      'Ouvre le RG, va dans Access control (IAM) > Role assignments ; observe la colonne « Scope » : c’est l’héritage.',
      'Dans le RG, crée un compte de stockage situé dans une autre région que celle du RG pour vérifier que c’est permis.',
      'Les commandes az ci-dessous sont expliquées dans la leçon suivante : tu peux d’abord tout faire au portail.',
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
    { q: 'Qu’est-ce que le Tenant Root Management Group ?', a: 'Le management group au sommet, créé avec le tenant.' },
    { q: 'Une subscription est une frontière de quoi ?', a: 'De facturation (une facture par abonnement) et de quotas.' },
    { q: 'Combien de tenants une subscription approuve-t-elle ?', a: 'Un seul.' },
    { q: 'Une ressource peut-elle être dans deux RG ?', a: 'Non, un seul à la fois (mais on peut la déplacer).' },
    { q: 'À quoi sert la région d’un resource group ?', a: 'À stocker ses métadonnées ; il peut contenir des ressources d’autres régions.' },
    { q: 'Que se passe-t-il quand on supprime un RG ?', a: 'Toutes les ressources qu’il contient sont supprimées.' },
    { q: 'Peut-on imbriquer des resource groups ?', a: 'Non.' },
    { q: 'Rôle d’ARM ?', a: 'Guichet unique : vérifie identité, droits et règles, puis passe au resource provider.' },
    { q: 'Zone de disponibilité ou paire de régions ?', a: 'Zone : panne d’un datacenter dans la région. Paire : sinistre sur toute une région.' },
    { q: 'Dans quel sens va l’héritage RBAC/Policy ?', a: 'Du haut vers le bas : management group → subscription → RG → ressource.' },
  ],
  quiz: [
    { id: 'cld-01-q1', type: 'single', q: 'You need to apply the same Azure Policy to 8 subscriptions with the least administrative effort. At which scope should you assign the policy?', choices: ['Each resource group', 'Each subscription separately', 'A management group that contains the subscriptions', 'Each resource'], answer: 2, explain: 'Une assignation sur le management group est héritée par les 8 abonnements : un seul travail. Les autres options multiplient les assignations.' },
    { id: 'cld-01-q2', type: 'single', q: 'You delete a resource group named rg-app that contains a VM, a disk, and a virtual network. What happens to the resources?', choices: ['They are moved to the default resource group', 'They are deleted', 'Only the VM is deleted', 'They are kept but become orphaned'], answer: 1, explain: 'La suppression d’un RG supprime toutes les ressources qu’il contient. Il n’existe pas de RG par défaut qui les recueillerait.' },
    { id: 'cld-01-q3', type: 'single', q: 'A resource group is created in West Europe. Can it contain a virtual machine deployed in East US?', choices: ['No, resources must be in the same region as the group', 'Yes, the group location only stores metadata', 'Yes, but only if the VM uses a managed disk', 'No, unless the subscription is in a management group'], answer: 1, explain: 'La région du RG est l’endroit où sont stockées ses métadonnées (les informations qui le décrivent). Il peut contenir des ressources de n’importe quelle région.' },
    { id: 'cld-01-q4', type: 'single', q: 'How many Microsoft Entra tenants can an Azure subscription trust at the same time?', choices: ['One', 'Two', 'Up to five', 'As many as there are management groups'], answer: 0, explain: 'Une subscription fait confiance à un seul tenant. Un tenant peut en revanche avoir de nombreuses subscriptions.' },
    { id: 'cld-01-q5', type: 'single', q: 'You deploy two VMs and need them to survive the failure of a single datacenter in the same region. What should you use?', choices: ['A region pair', 'Availability Zones', 'A management group', 'A resource group lock'], answer: 1, explain: 'Les zones de disponibilité sont des datacenters distincts dans la même région. La paire de régions concerne la reprise si une région entière est perdue ; un groupe ou un verrou ne protège pas d’une panne.' },
    { id: 'cld-01-q6', type: 'single', q: 'Which service receives and processes every request to create, update, or delete Azure resources, whether you use the portal or any other tool?', choices: ['Azure Resource Manager', 'Azure Policy', 'Microsoft Entra Connect', 'A region pair'], answer: 0, explain: 'ARM est la couche de gestion qui reçoit toutes les demandes. Policy est consulté par ARM, Entra Connect copie des comptes, une paire de régions est un concept de résilience.' },
    { id: 'cld-01-q7', type: 'multi', q: 'Which two statements about Azure subscriptions are true? (Choisis 2 réponses)', choices: ['A subscription is a billing boundary', 'A subscription can trust several Entra tenants', 'A subscription is a quota boundary', 'A subscription can contain nested subscriptions'], answer: [0, 2], explain: 'Une subscription est une frontière de facturation et de quotas. Elle fait confiance à un seul tenant et ne s’imbrique pas.' },
    { id: 'cld-01-q8', type: 'yesno', q: 'Your company has an Azure subscription named Sub1 with a resource group named RG1. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['A role assigned at the Sub1 scope is inherited by RG1.', 'A role assigned at the RG1 scope gives access to all resources in Sub1.', 'A resource can be in two resource groups at the same time.'], answer: [true, false, false], explain: 'L’héritage va vers le bas : Sub1 → RG1. Un rôle sur RG1 ne concerne que RG1. Une ressource n’est que dans un seul RG.' },
    { id: 'cld-01-q9', type: 'single', q: 'What is the maximum depth of management group levels, not including the root level and the subscription level?', choices: ['3', '6', '10', '12'], answer: 1, explain: 'La profondeur supportée est de 6 niveaux, sans compter la racine ni le niveau des abonnements.' },
    { id: 'cld-01-q10', type: 'order', q: 'Place la hiérarchie Azure dans l’ordre, du plus haut au plus bas.', items: ['Tenant Root Management Group', 'Management group', 'Subscription', 'Resource group', 'Resource'], explain: 'Racine → management groups → subscription → resource group → ressource. Les droits et règles s’héritent dans ce sens.' },
  ],
};

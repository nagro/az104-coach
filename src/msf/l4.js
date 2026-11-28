const { svg, T, R, L, A } = require('./h');

// Schéma 1 : Cloud Shell
const svgShell = svg(260, 'Cloud Shell : navigateur, conteneur Bash ou PowerShell, partage Azure Files et ARM',
  R(10, 90, 130, 70, 'box') + T(75, 118, 'Ton navigateur', 't tb tc') + T(75, 138, 'portail ou shell.azure.com', 'ts tc')
  + A(140, 125, 200, 125) + T(170, 112, 'HTTPS', 'ts tc')
  + R(200, 40, 200, 170, 'id') + T(300, 64, 'Cloud Shell (conteneur)', 't tb tc')
  + R(214, 80, 172, 36, 'box') + T(300, 103, 'Bash : az, git, terraform…', 'ts tc')
  + R(214, 124, 172, 36, 'box') + T(300, 147, 'PowerShell : module Az', 'ts tc')
  + T(300, 184, 'déjà connecté (ton compte)', 'ts tc') + T(300, 200, 'expire après ~20 min d’inactivité', 'ts tc')
  + R(450, 20, 180, 80, 'st') + T(540, 46, 'Compte de stockage', 't tb tc') + T(540, 64, 'partage Azure Files (5 Go)', 'ts tc') + T(540, 82, 'monté en ~/clouddrive', 'ts tc')
  + A(400, 85, 450, 65, 'dash')
  + R(450, 150, 180, 80, 'cp') + T(540, 176, 'Azure Resource Manager', 't tb tc') + T(540, 196, 'crée RG, VM, VNet…', 'ts tc') + T(540, 214, 'avec tes droits RBAC', 'ts tc')
  + A(400, 170, 450, 185));

// Schéma 2 : Bicep -> ARM
const svgBicep = svg(180, 'Un fichier Bicep est compilé en modèle ARM JSON puis déployé par ARM',
  R(10, 50, 150, 80, 'box2') + T(85, 80, 'main.bicep', 't tb tc') + T(85, 100, 'syntaxe lisible', 'ts tc') + T(85, 116, 'déclarative', 'ts tc')
  + A(160, 90, 220, 90) + T(190, 78, 'build', 'ts tc')
  + R(220, 50, 150, 80, 'box') + T(295, 80, 'Modèle ARM', 't tb tc') + T(295, 100, 'JSON', 'ts tc') + T(295, 116, '(sortie compilée)', 'ts tc')
  + A(370, 90, 430, 90) + T(400, 78, 'deploy', 'ts tc')
  + R(430, 30, 200, 120, 'id') + T(530, 56, 'ARM', 't tb tc') + T(530, 80, 'idempotent : on décrit', 'ts tc') + T(530, 96, 'l’état voulu, ARM crée', 'ts tc') + T(530, 112, 'ou met à jour', 'ts tc') + T(530, 134, 'dans un RG / abonnement', 'ts tc'));

// Schéma 3 : carte AWS -> Azure
const rows = [['VPC', 'VNet'], ['Security Group', 'NSG'], ['EC2', 'Virtual Machine'], ['S3', 'Blob Storage'], ['CloudFormation', 'ARM / Bicep'], ['CloudWatch', 'Azure Monitor']];
let mapBody = T(120, 24, 'AWS', 't tb tc') + T(520, 24, 'Azure', 't tb tc');
rows.forEach(([a, z], i) => {
  const y = 40 + i * 46;
  mapBody += R(30, y, 180, 34, 'box') + T(120, y + 22, a, 't tc')
    + A(210, y + 17, 430, y + 17)
    + R(430, y, 180, 34, 'id') + T(520, y + 22, z, 't tc');
});
const svgMap = svg(320, 'Équivalences principales entre services AWS et Azure', mapBody + T(320, 312, 'Mêmes idées, mais vérifie les différences de détail (voir tableau)', 'ts tc'));

module.exports = {
  id: 'cld-02',
  title: 'Les outils d’administration et la carte AWS → Azure',
  minutes: 35,
  hook: 'Tu peux conduire une voiture avec un volant, un joystick ou une commande vocale : le moteur reste le même. Dans Azure, le « moteur » c’est Azure Resource Manager ; les outils (portail, Cloud Shell, CLI, PowerShell, Bicep) ne sont que des manières différentes de lui parler. Et si tu connais AWS, tu connais déjà 70 % des idées : il suffit d’apprendre les nouveaux noms et quelques pièges.',
  objectives: [
    'Choisir le bon outil : portail, Cloud Shell, Azure CLI, Azure PowerShell, Bicep',
    'Écrire les commandes de base en CLI et en PowerShell et les comparer',
    'Expliquer l’enregistrement d’un resource provider et les quotas',
    'Traduire les services AWS courants en services Azure, avec leurs pièges',
    'Créer et supprimer un resource group depuis Cloud Shell',
  ],
  sections: [
    { h: 'Les outils d’administration', html: `<table><thead><tr><th>Outil</th><th>Quand l’utiliser</th></tr></thead><tbody>
<tr><td><strong>Portail Azure</strong> (portal.azure.com)</td><td>Découvrir, visualiser, actions ponctuelles</td></tr>
<tr><td><strong>Cloud Shell</strong></td><td>Terminal dans le navigateur, déjà authentifié, sans rien installer</td></tr>
<tr><td><strong>Azure CLI</strong> (<code>az</code>)</td><td>Commandes courtes multiplateforme (Windows, Linux, macOS), scripts Bash</td></tr>
<tr><td><strong>Azure PowerShell</strong> (module <code>Az</code>)</td><td>Environnements Windows/PowerShell, objets .NET, scripts d’automatisation</td></tr>
<tr><td><strong>Bicep / ARM templates</strong></td><td>Infrastructure as code, déploiements répétables</td></tr></tbody></table>` },
    { h: 'Cloud Shell : un terminal dans ton navigateur', svg: svgShell, caption: 'Cloud Shell tourne dans un conteneur géré par Microsoft ; tes fichiers persistent dans un partage Azure Files.' },
    { h: 'Cloud Shell : premier lancement', html: `<p>Au premier lancement, tu choisis <strong>Bash</strong> ou <strong>PowerShell</strong> (changement possible ensuite). Cloud Shell te propose de créer un <strong>compte de stockage</strong> et un <strong>partage Azure Files</strong> (5 Go) pour conserver ton répertoire personnel (<code>~/clouddrive</code>) entre les sessions. Option « sans stockage » : session éphémère, rien n’est sauvegardé. La session expire après environ 20 minutes d’inactivité. Tu es déjà connecté avec ton compte : pas besoin de <code>az login</code>.</p>` },
    { callout: 'tip', html: `<strong>Astuce :</strong> sur ton PC, installe Azure CLI ou le module Az, puis connecte-toi avec <code>az login</code> / <code>Connect-AzAccount</code>. Pour choisir l’abonnement actif : <code>az account set --subscription "Nom"</code> / <code>Set-AzContext -Subscription "Nom"</code>.` },
    { h: 'CLI vs PowerShell : la même chose, deux syntaxes', html: `<p>La CLI utilise <code>az &lt;groupe&gt; &lt;action&gt; --option valeur</code> (sortie en JSON). PowerShell utilise des <strong>cmdlets</strong> au format <code>Verbe-AzNom -Parametre valeur</code> (sortie en objets).</p>
<table><thead><tr><th>Action</th><th>Azure CLI</th><th>Azure PowerShell</th></tr></thead><tbody>
<tr><td>Se connecter</td><td><code>az login</code></td><td><code>Connect-AzAccount</code></td></tr>
<tr><td>Créer un RG</td><td><code>az group create -n rg-lab -l westeurope</code></td><td><code>New-AzResourceGroup -Name rg-lab -Location westeurope</code></td></tr>
<tr><td>Lister les RG</td><td><code>az group list -o table</code></td><td><code>Get-AzResourceGroup</code></td></tr>
<tr><td>Créer une VM</td><td><code>az vm create</code></td><td><code>New-AzVM</code></td></tr>
<tr><td>Supprimer un RG</td><td><code>az group delete -n rg-lab --yes</code></td><td><code>Remove-AzResourceGroup -Name rg-lab -Force</code></td></tr>
<tr><td>Changer d’abonnement</td><td><code>az account set --subscription ...</code></td><td><code>Set-AzContext -Subscription ...</code></td></tr>
<tr><td>Étiquettes (tags)</td><td><code>--tags env=lab</code></td><td><code>-Tag @{env='lab'}</code></td></tr></tbody></table>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> reconnais la famille d’une commande par son préfixe. <code>az …</code> = Azure CLI ; <code>New-/Get-/Set-/Remove-Az…</code> = Azure PowerShell ; <code>New-AzureRmXxx</code> ou <code>Add-AzureAccount</code> = anciens modules obsolètes. Les paramètres diffèrent aussi : <code>--location</code> (CLI) vs <code>-Location</code> (PowerShell).` },
    { h: 'ARM templates et Bicep (aperçu)', svg: svgBicep, caption: 'Bicep est une syntaxe plus lisible qui se compile en JSON ARM ; ARM déploie de façon idempotente.' },
    { h: 'Bicep et ARM : décrire l’état voulu', html: `<p>Un <strong>ARM template</strong> est un fichier JSON décrivant les ressources voulues ; <strong>Bicep</strong> est un langage déclaratif plus lisible qui se transpile en ARM JSON. Tu décris <em>l’état voulu</em>, ARM s’occupe du reste ; relancer le même déploiement est sans danger (<strong>idempotent</strong>). Commandes : <code>az deployment group create</code> / <code>New-AzResourceGroupDeployment</code>. On approfondira plus tard.</p>` },
    { h: 'Resource providers et quotas', html: `<p>Chaque type de ressource appartient à un <strong>resource provider</strong> : <code>Microsoft.Compute</code> (VM), <code>Microsoft.Network</code>, <code>Microsoft.Storage</code>… Pour utiliser un provider dans un abonnement, il doit être <strong>enregistré</strong> (la plupart le sont déjà après usage du portail). Il faut avoir un rôle Contributor ou Owner sur l’abonnement pour enregistrer.</p>
<pre>az provider register --namespace Microsoft.ContainerInstance
az provider show -n Microsoft.ContainerInstance --query registrationState</pre>
<p>PowerShell : <code>Register-AzResourceProvider -ProviderNamespace Microsoft.ContainerInstance</code>.</p>
<p><strong>Quotas</strong> : limites par abonnement et par région (ex. nombre de vCPU par famille de VM). Si un déploiement échoue avec <em>QuotaExceeded</em>, tu demandes une augmentation via « Quotas » (support) ; ce n’est pas un problème de Policy.</p>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> erreur <code>MissingSubscriptionRegistration</code> = le resource provider n’est pas enregistré → <code>az provider register</code>. Erreur <code>QuotaExceeded</code> = il manque du quota vCPU → demander une augmentation ou changer de région/taille.` },
    { h: 'La grande carte AWS → Azure', svg: svgMap, caption: 'Les concepts se ressemblent ; les différences se cachent dans les détails.' },
    { h: 'Tableau d’équivalences AWS → Azure', html: `<table><thead><tr><th>AWS</th><th>Azure</th><th>Piège / différence</th></tr></thead><tbody>
<tr><td>IAM</td><td>Entra ID + RBAC</td><td>Identité = tenant Entra ID ; permissions = RBAC par scope</td></tr>
<tr><td>Account</td><td>Subscription</td><td>La subscription approuve un tenant ; l’identité est au-dessus</td></tr>
<tr><td>Organizations / OU</td><td>Management groups</td><td>Jusqu’à 6 niveaux ; héritage RBAC et Policy</td></tr>
<tr><td>(pas d’équivalent)</td><td>Resource group</td><td>Conteneur obligatoire ; suppression en cascade</td></tr>
<tr><td>VPC</td><td>VNet</td><td>Un subnet Azure couvre toutes les zones (pas lié à une AZ)</td></tr>
<tr><td>Security Group</td><td>NSG</td><td>NSG : règles Allow et Deny, priorités, lié à subnet ou NIC</td></tr>
<tr><td>EC2</td><td>Virtual Machine</td><td>Taille (ex. Standard_D2s_v5) ; disque managé séparé</td></tr>
<tr><td>Auto Scaling Group</td><td>VM Scale Sets (VMSS)</td><td>Orchestration Flexible ou Uniform</td></tr>
<tr><td>S3</td><td>Blob Storage</td><td>Dans un Storage account (nom global unique) ; niveaux Hot/Cool/Cold/Archive</td></tr>
<tr><td>EFS</td><td>Azure Files</td><td>SMB et NFS ; aussi dans un Storage account</td></tr>
<tr><td>EBS</td><td>Managed disks</td><td>Disques managés, rattachés à une VM</td></tr>
<tr><td>ELB / ALB / NLB</td><td>Load Balancer (L4) / Application Gateway (L7)</td><td>ALB ≈ Application Gateway ; NLB ≈ Load Balancer. Basic LB retiré le 30/09/2025</td></tr>
<tr><td>Route 53</td><td>Azure DNS (+ Traffic Manager)</td><td>Azure DNS héberge les zones ; Traffic Manager fait le routage DNS global</td></tr>
<tr><td>CloudWatch</td><td>Azure Monitor</td><td>Métriques, logs (Log Analytics), alertes</td></tr>
<tr><td>CloudTrail</td><td>Activity Log</td><td>Journal des opérations de gestion sur 90 jours par défaut</td></tr>
<tr><td>CloudFormation</td><td>ARM templates / Bicep</td><td>Bicep est la syntaxe moderne ; déploiement par RG ou abonnement</td></tr>
<tr><td>Elastic Beanstalk</td><td>App Service</td><td>PaaS web avec plans App Service et slots de déploiement</td></tr>
<tr><td>ECR / ECS / Fargate</td><td>ACR / ACI / Container Apps</td><td>ACI = conteneurs simples, Container Apps = serverless pour microservices</td></tr>
<tr><td>AWS Backup</td><td>Azure Backup</td><td>Recovery Services vault ou Backup vault</td></tr>
<tr><td>Tags</td><td>Tags</td><td>Mêmes idées ; ne sont pas héritées automatiquement par les ressources du RG</td></tr>
<tr><td>SCP</td><td>Azure Policy</td><td>Policy peut auditer, refuser, modifier ; ne bloque pas des actions IAM comme un SCP</td></tr>
<tr><td>Direct Connect</td><td>ExpressRoute</td><td>Lien privé via un fournisseur, hors Internet</td></tr>
<tr><td>Transit Gateway</td><td>Virtual WAN / hub VNet</td><td>Hub-and-spoke ou Virtual WAN ; appairage VNet non transitif</td></tr>
<tr><td>KMS / Secrets Manager</td><td>Key Vault</td><td>Clés, secrets et certificats dans un même service</td></tr></tbody></table>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> SCP ≠ RBAC. Azure Policy contrôle <em>ce que les ressources peuvent être</em> (région autorisée, SKU, tags obligatoires), le RBAC contrôle <em>qui peut agir</em>. Pour « interdire de créer des ressources hors West Europe », la réponse est Azure Policy, pas RBAC.` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> dans AWS, un Security Group n’a que des règles Allow et c’est l’instance qui y est rattachée ; dans Azure, un NSG a des règles <strong>Allow et Deny avec priorité</strong> et se pose sur un <strong>subnet ou une NIC</strong>. De même, le tag AWS peut servir à la facturation ; dans Azure, un tag ajouté au RG n’est <strong>pas</strong> hérité par ses ressources.` },
  ],
  awsBridge: 'Presque chaque service AWS a un équivalent Azure (voir le tableau). Les trois différences à graver : (1) le resource group n’existe pas dans AWS et c’est l’unité de cycle de vie dans Azure ; (2) le tenant Entra ID est au-dessus des comptes (subscriptions), alors qu’IAM est par compte ; (3) Azure Policy ne se comporte pas exactement comme un SCP et ne remplace pas le RBAC. Enfin, Azure expose les mêmes opérations via l’unique API ARM, donc CLI, PowerShell, portail et Bicep sont équivalents.',
  keyPoints: [
    'Portail, Cloud Shell, Azure CLI, Azure PowerShell et Bicep parlent tous à ARM : même résultat, outils différents.',
    'Cloud Shell = terminal navigateur, Bash ou PowerShell, avec un partage Azure Files (~/clouddrive) pour garder tes fichiers.',
    'CLI : az groupe action --option ; PowerShell : Verbe-AzNom -Parametre (New-AzResourceGroup, Get-AzVM…).',
    'Un resource provider doit être enregistré (az provider register / Register-AzResourceProvider) ; QuotaExceeded se règle par une demande de quota.',
    'Bicep se compile en JSON ARM ; les déploiements sont déclaratifs et idempotents.',
    'Tableau clé : IAM→Entra ID+RBAC, Account→Subscription, Organizations→Management groups, SG→NSG, S3→Blob, EBS→Managed disks, CFN→Bicep.',
    'Azure Policy ≠ SCP et ≠ RBAC : Policy gouverne les ressources, RBAC gouverne les droits des personnes.',
  ],
  glossary: [
    { term: 'Cloud Shell', def: 'Terminal Bash ou PowerShell hébergé par Azure, accessible dans le navigateur, avec stockage Azure Files associé.' },
    { term: 'Azure CLI', def: 'Outil en ligne de commande multiplateforme (az) qui appelle ARM.' },
    { term: 'Azure PowerShell', def: 'Module Az offrant des cmdlets (New-AzResourceGroup…) pour gérer Azure.' },
    { term: 'ARM template', def: 'Fichier JSON déclaratif décrivant des ressources à déployer.' },
    { term: 'Bicep', def: 'Langage déclaratif de haut niveau qui se compile en modèle ARM.' },
    { term: 'Resource provider', def: 'Service Azure (Microsoft.Compute…) fournissant un type de ressource ; à enregistrer dans l’abonnement.' },
    { term: 'Quota', def: 'Limite d’usage d’un type de ressource par abonnement et par région, ajustable sur demande.' },
    { term: 'Idempotent', def: 'Se dit d’une opération qui donne le même résultat si on la répète (déploiement Bicep/ARM).' },
    { term: 'Azure Policy', def: 'Service qui audite ou impose des règles sur les ressources (régions, SKU, tags).' },
    { term: 'Tag', def: 'Étiquette clé/valeur posée sur une ressource ou un RG, utile pour le classement et la facturation.' },
  ],
  lab: {
    title: 'Créer et supprimer un RG avec CLI et PowerShell',
    goal: 'Maîtriser le cycle créer → vérifier → supprimer avec Azure CLI et Azure PowerShell dans Cloud Shell.',
    cost: 'Gratuit (un RG vide ne coûte rien ; supprime-le à la fin)',
    steps: [
      'Ouvre portal.azure.com (compte gratuit avec crédit de 200 $) ou une sandbox Microsoft Learn, puis clique sur l’icône Cloud Shell en haut. Choisis Bash et accepte la création du stockage.',
      'Vérifie ton abonnement : az account show.',
      'Crée le RG avec la CLI (voir commandes ci-dessous) puis liste-le : az group list -o table.',
      'Bascule en PowerShell (menu du Cloud Shell > PowerShell), crée un second RG avec New-AzResourceGroup et liste avec Get-AzResourceGroup.',
      'Dans le portail, ouvre Resource groups et constate que les deux RG existent ; regarde la région et les tags.',
      'Supprime les deux RG (cleanup) et vérifie qu’ils ont disparu.',
    ],
    cli: 'az account show -o table\naz group create --name rg-cli-lab --location westeurope --tags env=lab\naz group list -o table\n# Puis en PowerShell :\nNew-AzResourceGroup -Name rg-ps-lab -Location westeurope -Tag @{env=\'lab\'}\nGet-AzResourceGroup | Select-Object ResourceGroupName, Location',
    cleanup: 'az group delete --name rg-cli-lab --yes --no-wait\n# PowerShell :\nRemove-AzResourceGroup -Name rg-ps-lab -Force',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/',
  },
  links: [
    { t: 'Microsoft Learn — Vue d’ensemble d’Azure Cloud Shell', u: 'https://learn.microsoft.com/fr-fr/azure/cloud-shell/overview' },
    { t: 'Microsoft Learn — Prise en main d’Azure CLI', u: 'https://learn.microsoft.com/fr-fr/cli/azure/get-started-with-azure-cli' },
    { t: 'Microsoft Learn — Resource providers et types de ressources', u: 'https://learn.microsoft.com/fr-fr/azure/azure-resource-manager/management/resource-providers-and-types' },
    { t: 'Microsoft Learn — Comparaison des services Azure et AWS', u: 'https://learn.microsoft.com/fr-fr/azure/architecture/aws-professional/services' },
  ],
  flashcards: [
    { q: 'Quels outils utilisent tous ARM en coulisse ?', a: 'Portail, Cloud Shell, Azure CLI, Azure PowerShell, Bicep/ARM templates, API REST.' },
    { q: 'Que persiste Cloud Shell ?', a: 'Ton répertoire ~/clouddrive via un partage Azure Files dans un compte de stockage.' },
    { q: 'Commande CLI pour créer un RG ?', a: 'az group create --name rg-lab --location westeurope' },
    { q: 'Cmdlet PowerShell pour créer un RG ?', a: 'New-AzResourceGroup -Name rg-lab -Location westeurope' },
    { q: 'Se connecter en CLI / PowerShell ?', a: 'az login / Connect-AzAccount' },
    { q: 'Bicep vs ARM template ?', a: 'Bicep est une syntaxe lisible qui se compile en JSON ARM ; les deux sont déclaratifs et idempotents.' },
    { q: 'Comment enregistrer un resource provider ?', a: 'az provider register --namespace Microsoft.X  ou  Register-AzResourceProvider -ProviderNamespace Microsoft.X' },
    { q: 'Erreur QuotaExceeded : que faire ?', a: 'Demander une augmentation de quota (ou changer de région/taille de VM).' },
    { q: 'Équivalent Azure de IAM ?', a: 'Entra ID (identités) + RBAC (permissions).' },
    { q: 'Équivalent Azure d’un Security Group AWS ?', a: 'NSG, avec règles Allow/Deny et priorités, sur subnet ou NIC.' },
    { q: 'Équivalents de S3, EBS, EFS ?', a: 'Blob Storage, Managed disks, Azure Files.' },
    { q: 'Équivalent d’AWS Organizations ? de SCP ?', a: 'Management groups ; Azure Policy (avec un rôle différent du RBAC).' },
  ],
  quiz: [
    { id: 'cld-02-q1', type: 'single', q: 'You need to create a resource group by using Azure PowerShell. Which cmdlet should you run?', choices: ['az group create', 'New-AzResourceGroup', 'Add-AzureRmResourceGroup', 'Set-AzResourceGroup'], answer: 1, explain: 'New-AzResourceGroup est le cmdlet du module Az. az group create est la CLI ; AzureRm est obsolète ; Set- modifie un RG existant.' },
    { id: 'cld-02-q2', type: 'single', q: 'You use Azure Cloud Shell with Bash. Where are files stored so that they persist between sessions?', choices: ['In the browser local storage', 'In an Azure Files share in a storage account', 'In a managed disk attached to a VM', 'In the Entra ID tenant'], answer: 1, explain: 'Cloud Shell monte un partage Azure Files comme clouddrive. Le navigateur, un disque managé ou Entra ID ne servent pas à cela.' },
    { id: 'cld-02-q3', type: 'single', q: 'A deployment fails with the error MissingSubscriptionRegistration for Microsoft.ContainerInstance. What should you do?', choices: ['Request a vCPU quota increase', 'Register the Microsoft.ContainerInstance resource provider', 'Assign the Owner role at the management group', 'Create a new resource group'], answer: 1, explain: 'L’erreur indique que le provider n’est pas enregistré : az provider register. Le quota, les rôles ou un nouveau RG ne la corrigent pas.' },
    { id: 'cld-02-q4', type: 'single', q: 'Your team uses AWS CloudFormation. Which Azure service or language provides a comparable infrastructure-as-code capability?', choices: ['Azure Monitor', 'Bicep / ARM templates', 'Azure Backup', 'Azure DNS'], answer: 1, explain: 'Bicep et les ARM templates sont l’équivalent natif de CloudFormation. Les autres services sont la supervision, la sauvegarde et le DNS.' },
    { id: 'cld-02-q5', type: 'single', q: 'You need to ensure that nobody can deploy resources outside West Europe in 10 subscriptions. What should you use?', choices: ['An Azure RBAC custom role', 'An Azure Policy assignment (Allowed locations) at the management group', 'A resource lock on each subscription', 'A tag on each resource group'], answer: 1, explain: 'La Policy Allowed locations assignée au management group s’hérite par les abonnements. RBAC décide qui peut agir, pas où ; un verrou empêche la suppression ; un tag ne contraint rien.' },
    { id: 'cld-02-q6', type: 'single', q: 'Which Azure resource is the closest equivalent of an AWS Security Group?', choices: ['Azure Firewall policy', 'Network security group (NSG)', 'Application Gateway', 'Route table'], answer: 1, explain: 'Le NSG filtre le trafic entrant et sortant par règles priorisées (Allow/Deny). Les autres options servent au pare-feu centralisé, à l’équilibrage L7 ou au routage.' },
    { id: 'cld-02-q7', type: 'multi', q: 'Which two tools are command-line tools for managing Azure resources? (Choisis 2 réponses)', choices: ['Azure CLI', 'Azure PowerShell', 'Azure Monitor', 'Azure Policy'], answer: [0, 1], explain: 'Azure CLI et Azure PowerShell sont les deux outils en ligne de commande. Monitor et Policy sont des services Azure.' },
    { id: 'cld-02-q8', type: 'yesno', q: 'Your company plans to manage Azure with scripts. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['A Bicep file is compiled into an ARM template.', 'You must install the Az PowerShell module before using PowerShell in Cloud Shell.', 'An NSG can contain Deny rules.'], answer: [true, false, true], explain: 'Bicep se compile en JSON ARM. Cloud Shell a déjà Az installé. Contrairement à un Security Group AWS, un NSG supporte les règles Deny.' },
    { id: 'cld-02-q9', type: 'single', q: 'Which AWS service is most comparable to an Azure Application Gateway?', choices: ['Network Load Balancer', 'Application Load Balancer', 'Amazon Route 53', 'AWS Direct Connect'], answer: 1, explain: 'Application Gateway est un équilibreur de charge de couche 7, comme l’ALB. Le Load Balancer Azure (L4) correspond au NLB.' },
    { id: 'cld-02-q10', type: 'order', q: 'Dans quel ordre exécutes-tu le lab de cette leçon dans Cloud Shell ?', items: ['Ouvrir Cloud Shell', 'Vérifier l’abonnement actif', 'Créer le resource group', 'Lister le resource group pour vérifier', 'Supprimer le resource group'], explain: 'On ouvre le terminal, on vérifie l’abonnement, on crée, on contrôle, puis on supprime pour ne pas laisser de ressources.' },
  ],
};

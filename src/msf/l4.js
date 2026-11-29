const { svg, T, R, L, A } = require('./h');

// Schéma 1 : Cloud Shell
const svgShell = svg(260, 'Cloud Shell : ton navigateur ouvre un terminal hébergé par Azure, connecté à ton compte, avec un dossier conservé',
  R(10, 90, 130, 70, 'box') + T(75, 118, 'Ton navigateur', 't tb tc') + T(75, 138, 'portail ou shell.azure.com', 'ts tc')
  + A(140, 125, 200, 125) + T(170, 112, 'Internet', 'ts tc')
  + R(200, 40, 200, 170, 'id') + T(300, 64, 'Cloud Shell (chez Microsoft)', 't tb tc')
  + R(214, 80, 172, 36, 'box') + T(300, 103, 'Bash : commandes az', 'ts tc')
  + R(214, 124, 172, 36, 'box') + T(300, 147, 'PowerShell : commandes Az', 'ts tc')
  + T(300, 184, 'déjà connecté (ton compte)', 'ts tc') + T(300, 200, 'se ferme après ~20 min d’inactivité', 'ts tc')
  + R(450, 20, 180, 80, 'st') + T(540, 46, 'Dossier conservé', 't tb tc') + T(540, 64, 'partage de 5 Go', 'ts tc') + T(540, 82, 'dossier clouddrive', 'ts tc')
  + A(400, 85, 450, 65, 'dash')
  + R(450, 150, 180, 80, 'cp') + T(540, 176, 'Azure Resource Manager', 't tb tc') + T(540, 196, 'exécute tes commandes', 'ts tc') + T(540, 214, 'avec tes droits (RBAC)', 'ts tc')
  + A(400, 170, 450, 185));

// Schéma 2 : Bicep -> ARM
const svgBicep = svg(180, 'Un fichier Bicep est converti en modèle ARM puis déployé par ARM',
  R(10, 50, 150, 80, 'box2') + T(85, 80, 'main.bicep', 't tb tc') + T(85, 100, 'syntaxe lisible', 'ts tc') + T(85, 116, 'décrit le résultat voulu', 'ts tc')
  + A(160, 90, 220, 90) + T(190, 78, 'conversion', 'ts tc')
  + R(220, 50, 150, 80, 'box') + T(295, 80, 'Modèle ARM', 't tb tc') + T(295, 100, 'fichier JSON', 'ts tc') + T(295, 116, '(version convertie)', 'ts tc')
  + A(370, 90, 430, 90) + T(400, 78, 'envoi', 'ts tc')
  + R(430, 30, 200, 120, 'id') + T(530, 56, 'ARM', 't tb tc') + T(530, 80, 'relancer = même résultat', 'ts tc') + T(530, 96, 'ARM crée ce qui manque', 'ts tc') + T(530, 112, 'ou met à jour', 'ts tc') + T(530, 134, 'dans un RG ou un abonnement', 'ts tc'));

// Schéma 3 : carte AWS -> Azure (seulement des services expliqués dans la formation jusqu’ici)
const rows = [['IAM (identités)', 'Entra ID'], ['IAM (droits)', 'RBAC'], ['Account', 'Subscription'], ['Organizations', 'Management groups'], ['SCP', 'Azure Policy'], ['CloudFormation', 'ARM / Bicep']];
let mapBody = T(120, 24, 'AWS', 't tb tc') + T(520, 24, 'Azure', 't tb tc');
rows.forEach(([a, z], i) => {
  const y = 40 + i * 46;
  mapBody += R(30, y, 180, 34, 'box') + T(120, y + 22, a, 't tc')
    + A(210, y + 17, 430, y + 17)
    + R(430, y, 180, 34, 'id') + T(520, y + 22, z, 't tc');
});
const svgMap = svg(320, 'Équivalences entre services AWS et Azure déjà vus dans la formation', mapBody + T(320, 312, 'Lis chaque flèche : « côté AWS j’utilisais… , côté Azure on utilise… »', 'ts tc'));

module.exports = {
  id: 'cld-02',
  title: 'Les outils d’administration et la carte AWS → Azure',
  minutes: 45,
  hook: 'Le directeur de Contoso Cotonou te demande de créer 30 resource groups identiques, un par agence, avec les mêmes étiquettes. Dans le portail, c’est 30 fois les mêmes clics : long, ennuyeux, avec des erreurs de frappe garanties. Il y a un moyen de demander à Azure « fais-le 30 fois » en tapant quelques lignes de texte. Dans cette leçon, tu apprends cette façon de travailler, en partant de zéro, puis tu retrouves tes repères AWS dans un tableau d’équivalences.',
  objectives: [
    'Expliquer ce qu’est une ligne de commande, un terminal et un script, avec un exemple pas à pas',
    'Lire et écrire les commandes de base d’Azure CLI (az) et d’Azure PowerShell',
    'Utiliser Cloud Shell, un terminal Azure dans le navigateur',
    'Expliquer en une phrase ce que sont Bicep et les modèles ARM',
    'Expliquer l’enregistrement d’un resource provider et les quotas',
    'Traduire les services AWS déjà vus en services Azure, et savoir où seront expliqués les autres',
  ],
  sections: [
    { callout: 'recap', html: `<strong>Avant de commencer.</strong> Ce que tu dois savoir de la leçon précédente :<ul>
<li><strong>ARM</strong> (Azure Resource Manager) : le guichet unique par lequel passent toutes les demandes de création, modification, suppression, quel que soit l’outil.</li>
<li><strong>Resource group (RG)</strong> : la boîte qui regroupe les ressources d’un même projet ; la supprimer supprime tout son contenu.</li>
<li><strong>Subscription</strong> : l’abonnement, c’est-à-dire la facture et les quotas ; <strong>quota</strong> : une limite d’usage.</li>
<li><strong>RBAC</strong> : les droits donnés par rôles ; <strong>Policy</strong> : les règles sur ce que les ressources ont le droit d’être.</li></ul>` },
    { h: 'Le problème : cliquer 30 fois, ou le dire une fois', html: `<p>Tu connais la console web d’AWS : tu cliques, tu remplis des formulaires. C’est très bien pour découvrir. Mais pour un travail répétitif, cliquer a trois défauts :</p>
<ul><li><strong>C’est lent</strong> : 30 resource groups = 30 fois les mêmes écrans.</li>
<li><strong>Des erreurs se glissent</strong> : une faute de frappe sur le 17e nom, un oubli d’étiquette.</li>
<li><strong>Ce n’est pas rejouable</strong> : le mois prochain, il faudra tout refaire de mémoire.</li></ul>
<p>La solution : <strong>écrire ce qu’on veut</strong> sous forme de texte, et laisser l’ordinateur l’exécuter. On peut alors garder le texte, le relire, le corriger et le relancer.</p>
<p>Rappel important : le portail, les commandes et les fichiers de description parlent tous à ARM. Le résultat est le même, seul le moyen de le demander change.</p>` },
    { h: 'La ligne de commande : parler à l’ordinateur par écrit', html: `<p><strong>L’image :</strong> au restaurant, tu peux montrer du doigt les plats sur le menu illustré (la console web) ou écrire ta commande sur un papier que le serveur lit (la ligne de commande). L’analogie s’arrête là : l’ordinateur ne devine rien, il faut écrire exactement la bonne phrase.</p>
<p>Voici les mots, un par un :</p>
<ul><li>Un <strong>terminal</strong> est une fenêtre noire (ou blanche) dans laquelle tu tapes du texte au lieu de cliquer.</li>
<li>Une <strong>commande</strong> est une phrase d’ordre que tu tapes, puis tu appuies sur Entrée.</li>
<li>Une <strong>ligne de commande</strong> est cette façon de travailler : une commande à la fois, une ligne de texte à la fois.</li>
<li>Le <strong>shell</strong> est le programme qui lit ta commande et l’exécute. Il en existe de plusieurs sortes ; on en voit deux : <strong>Bash</strong> (le shell standard de Linux) et <strong>PowerShell</strong> (le shell de Microsoft).</li>
<li>Un <strong>script</strong> est un fichier qui contient plusieurs commandes, que l’ordinateur exécute l’une après l’autre.</li></ul>
<p><strong>Définition : la <span class='hl'>ligne de commande</span> est un moyen de piloter un programme en lui envoyant des phrases d’ordre écrites, plutôt qu’en cliquant.</strong></p>
<p><strong>Exemple déroulé : lister tes resource groups.</strong> Tu tapes cette commande :</p>
<pre>az group list -o table</pre>
<ol><li><code>az</code> : le nom du programme (ici, l’outil d’Azure).</li>
<li><code>group</code> : de quoi on parle (les resource groups).</li>
<li><code>list</code> : l’action demandée (lister).</li>
<li><code>-o table</code> : une <strong>option</strong> (un réglage de la commande). Ici « présente le résultat sous forme de tableau » (<code>-o</code> est la forme courte de <em>output</em>, « sortie »).</li></ol>
<p>Le programme répond en écrivant le résultat dans la fenêtre, par exemple une ligne par RG avec son nom et sa région. La phrase se lit comme du français : « az : liste les groupes, en tableau ».</p>` },
    { try: { q: `<p>Dans la commande <code>az group list -o table</code>, que signifient <code>az</code>, <code>group</code>, <code>list</code> et <code>-o table</code> ?</p>`, a: `<p><code>az</code> est le programme (l’outil Azure), <code>group</code> dit de quoi on parle (les resource groups), <code>list</code> est l’action (lister), et <code>-o table</code> est une option qui demande l’affichage en tableau.</p>` } },
    { h: 'Azure CLI : le programme « az »', html: `<p><strong>Définition : <span class='hl'>Azure CLI</span> (CLI = <em>Command-Line Interface</em>, « interface en ligne de commande ») est le programme <code>az</code> qui permet de gérer Azure par commandes. Il fonctionne sous Windows, Linux et macOS.</strong></p>
<p>Chaque commande suit le même schéma : <code>az &lt;sujet&gt; &lt;action&gt; --option valeur</code>. Si tu ne sais pas comment faire quelque chose, tu cherches le sujet puis l’action.</p>
<p><strong>Exemple déroulé : créer un resource group.</strong></p>
<pre>az group create --name rg-agence01 --location westeurope --tags env=lab</pre>
<ol><li><code>az group create</code> : « crée un groupe de ressources ».</li>
<li><code>--name rg-agence01</code> : « il s’appelle rg-agence01 ».</li>
<li><code>--location westeurope</code> : « dans la région West Europe » (la région où seront stockées ses métadonnées).</li>
<li><code>--tags env=lab</code> : « avec l’étiquette env = lab ».</li></ol>
<p>Azure répond avec un résultat structuré, une liste de champs écrite en <strong>JSON</strong> (un format de texte qui présente des paires nom/valeur). Tu y repères la ligne <code>"provisioningState": "Succeeded"</code>, qui veut dire « création réussie ».</p>
<p>Pour 30 agences, on écrit ce texte 30 fois dans un script en changeant seulement le nom : l’ordinateur fait les 30.</p>
<p>Avant la première commande, il faut se connecter : <code>az login</code> ouvre une page où tu t’authentifies avec ton compte Microsoft d’entreprise (voir les leçons sur Entra ID).</p>` },
    { h: 'Azure PowerShell : la même chose, avec une autre syntaxe', html: `<p><strong>Définition : <span class='hl'>Azure PowerShell</span> est la façon Microsoft de gérer Azure par commandes. Au lieu d’un programme <code>az</code>, on utilise des commandes spéciales appelées <strong>cmdlets</strong>, dont le nom suit le schéma <code>Verbe-AzNom</code>.</strong></p>
<p>Ces cmdlets viennent d’un <strong>module</strong>, une extension qu’on ajoute à PowerShell et qui apporte un lot de commandes (ici le module <code>Az</code>). Autre différence : PowerShell renvoie des <strong>objets</strong>, des résultats dont chaque champ est accessible séparément, comme les colonnes d’un tableur, plutôt que du texte brut.</p>
<p>Lis le tableau ainsi : à gauche, ce que tu veux faire ; au milieu, la commande Azure CLI ; à droite, la commande Azure PowerShell qui fait la même chose.</p>
<table><thead><tr><th>Action</th><th>Azure CLI</th><th>Azure PowerShell</th></tr></thead><tbody>
<tr><td>Se connecter</td><td><code>az login</code></td><td><code>Connect-AzAccount</code></td></tr>
<tr><td>Créer un RG</td><td><code>az group create -n rg-lab -l westeurope</code></td><td><code>New-AzResourceGroup -Name rg-lab -Location westeurope</code></td></tr>
<tr><td>Lister les RG</td><td><code>az group list -o table</code></td><td><code>Get-AzResourceGroup</code></td></tr>
<tr><td>Supprimer un RG</td><td><code>az group delete -n rg-lab --yes</code></td><td><code>Remove-AzResourceGroup -Name rg-lab -Force</code></td></tr>
<tr><td>Changer d’abonnement actif</td><td><code>az account set --subscription "Nom"</code></td><td><code>Set-AzContext -Subscription "Nom"</code></td></tr>
<tr><td>Poser une étiquette</td><td><code>--tags env=lab</code></td><td><code>-Tag @{env='lab'}</code></td></tr></tbody></table>
<p>Exemple pour la première ligne : « Créer un RG » en PowerShell se lit « Nouveau (New) groupe de ressources Azure (AzResourceGroup), de nom (Name) rg-lab, à l’endroit (Location) westeurope ». <code>-n</code> et <code>-l</code> sont les formes courtes de <code>--name</code> et <code>--location</code>.</p>
<p>Pour les étiquettes, <code>@{env='lab'}</code> est la façon PowerShell d’écrire une liste de paires nom = valeur : les accolades précédées de @ contiennent ici une seule paire, le nom <code>env</code> et la valeur <code>lab</code>. Plusieurs paires se séparent par des points-virgules : <code>@{env='lab'; projet='boutique'}</code>.</p>
<p><strong>Erreur fréquente :</strong> mélanger les deux syntaxes. En CLI, les options commencent par deux tirets (<code>--location</code>) ; en PowerShell, par un seul (<code>-Location</code>).</p>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> reconnais la famille par le début de la commande. <code>az …</code> = Azure CLI. <code>New-</code>, <code>Get-</code>, <code>Set-</code>, <code>Remove-</code> suivis de <code>Az</code> = Azure PowerShell. <code>New-AzureRmXxx</code> ou <code>Add-AzureAccount</code> = ancien module PowerShell (AzureRm), remplacé par le module Az et obsolète : à ne pas choisir.` },
    { try: { q: `<p>Parmi ces commandes, laquelle est une commande Azure CLI et laquelle est une cmdlet Azure PowerShell : <code>Get-AzResourceGroup</code> et <code>az group list</code> ?</p>`, a: `<p><code>az group list</code> est Azure CLI (elle commence par <code>az</code>). <code>Get-AzResourceGroup</code> est Azure PowerShell (forme <code>Verbe-AzNom</code>). Elles font la même chose : lister les resource groups.</p>` } },
    { h: 'Cloud Shell : un terminal déjà prêt dans le navigateur', html: `<p><strong>Le problème :</strong> pour utiliser <code>az</code> sur ton PC, il faut d’abord l’installer, puis te connecter. Sur un PC de cybercafé ou un poste verrouillé, ce n’est pas possible.</p>
<p><strong>L’image :</strong> un ordinateur à louer, avec tous les outils installés, qui s’ouvre dans un onglet de ton navigateur. L’analogie s’arrête là : il se ferme tout seul quand tu ne l’utilises plus.</p>
<p><strong>Définition : <span class='hl'>Cloud Shell</span> est un terminal hébergé par Azure, qui s’ouvre dans le navigateur (icône en haut du portail, ou shell.azure.com). Il est déjà connecté avec ton compte et contient déjà Azure CLI et le module Az.</strong></p>
<p>Il tourne dans un <strong>conteneur</strong> : un mini-ordinateur éphémère que Microsoft démarre pour toi et arrête après environ 20 minutes d’inactivité. Tout ce qui y est installé disparaît. Pour que tes fichiers survivent, Cloud Shell utilise un dossier conservé (<code>~/clouddrive</code>), hébergé dans un <strong>partage Azure Files</strong> de 5 Go : c’est un dossier réseau situé dans un <strong>compte de stockage</strong> (vu plus tard dans la formation : l’espace de rangement de données d’Azure).</p>
<p><strong>Exemple déroulé : premier lancement.</strong></p>
<ol><li>Tu cliques sur l’icône Cloud Shell du portail.</li>
<li>Tu choisis <strong>Bash</strong> ou <strong>PowerShell</strong>. Tu pourras changer plus tard.</li>
<li>Cloud Shell propose de créer un compte de stockage et un partage de fichiers. Tu acceptes (l’option « sans stockage » donne une session jetable, sans sauvegarde).</li>
<li>Une invite s’affiche. Tu es déjà connecté : pas besoin de <code>az login</code>. Tu tapes <code>az account show</code> pour voir ton abonnement.</li></ol>` },
    { h: 'Schéma : Cloud Shell', svg: svgShell, caption: 'De gauche à droite : ton navigateur ouvre Cloud Shell, hébergé chez Microsoft (au milieu). En haut à droite, le dossier conservé de 5 Go ; en bas à droite, ARM, qui exécute tes commandes avec tes droits.' },
    { callout: 'tip', html: `<strong>Sur ton PC :</strong> installe Azure CLI ou le module Az, puis connecte-toi avec <code>az login</code> ou <code>Connect-AzAccount</code>. Si ton compte a plusieurs abonnements, choisis celui sur lequel travailler avec <code>az account set --subscription "Nom"</code> ou <code>Set-AzContext -Subscription "Nom"</code>.` },
    { try: { q: `<p>Tu ouvres Cloud Shell, crées un fichier dans ton dossier personnel hors de clouddrive, tu fermes l’onglet et reviens le lendemain. Retrouves-tu le fichier ? Et dans clouddrive ?</p>`, a: `<p>Hors de clouddrive, <strong>non</strong> : le conteneur est éphémère et son contenu disparaît. Dans <strong>clouddrive</strong>, <strong>oui</strong> : ce dossier est stocké dans un partage Azure Files conservé entre les sessions.</p>` } },
    { h: 'Bicep et modèles ARM : décrire le résultat voulu', html: `<p><strong>Le problème :</strong> les commandes disent <em>quoi faire</em> étape par étape. Quand il y a 50 ressources, il est plus simple de décrire <em>ce qu’on veut au final</em> et de laisser Azure trouver les étapes.</p>
<p><strong>L’image :</strong> le plan d’une maison remis à un maçon, plutôt qu’une liste d’ordres « pose cette brique là ». L’analogie s’arrête là : Azure ne détruit pas ce qui est déjà conforme au plan.</p>
<p><strong>Définition : un <span class='hl'>modèle ARM</span> est un fichier JSON qui décrit les ressources voulues. <span class='hl'>Bicep</span> est un langage plus lisible qui se convertit en modèle ARM.</strong> On dit que ces fichiers sont <strong>déclaratifs</strong> : on déclare le résultat voulu, pas les étapes.</p>
<p>Ils sont aussi <strong>idempotents</strong> : relancer le même fichier deux fois donne le même résultat, sans créer de doublons. ARM crée ce qui manque et met à jour ce qui diffère.</p>
<p><strong>Exemple :</strong> tu déclares « un RG nommé rg-agence01 avec l’étiquette env=lab ». Premier lancement : ARM le crée. Deuxième lancement : le RG existe déjà et est conforme, ARM ne change rien.</p>
<p>Détails dans une leçon dédiée plus tard dans la formation. Pour l’instant, retiens leur rôle et que Bicep se convertit en ARM.</p>` },
    { h: 'Schéma : de Bicep à ARM', svg: svgBicep, caption: 'De gauche à droite : le fichier Bicep, lisible, est converti en modèle ARM (JSON), puis envoyé à ARM, qui crée ou met à jour les ressources voulues.' },
    { try: { q: `<p>Tu lances deux fois de suite le même déploiement Bicep. Combien de resource groups crées-tu : un ou deux ? Pourquoi ?</p>`, a: `<p><strong>Un seul</strong>. Un déploiement déclaratif est idempotent : au deuxième lancement, le RG est déjà conforme à la description, donc ARM ne crée rien de plus.</p>` } },
    { h: 'Resource providers et quotas : deux erreurs classiques', html: `<p><strong>Le problème :</strong> tu lances la création d’un conteneur et Azure répond par une erreur. Deux causes fréquentes, très différentes.</p>
<p><strong>Resource provider non enregistré.</strong> Rappel : le resource provider est le service spécialisé dans un type de ressource (<code>Microsoft.Compute</code> pour les VM…). Dans un abonnement, un provider doit être <strong>enregistré</strong> avant son premier usage. C’est comme demander l’ouverture du guichet correspondant pour ton abonnement. La plupart sont déjà enregistrés. Il faut le rôle <em>Contributor</em> ou <em>Owner</em> sur l’abonnement pour enregistrer. Rappel : un rôle est un ensemble de droits. <em>Reader</em> permet seulement de lire ; <em>Contributor</em> permet de créer et modifier des ressources ; <em>Owner</em> peut tout faire, y compris donner des droits à d’autres. L’erreur est <code>MissingSubscriptionRegistration</code>.</p>
<pre>az provider register --namespace Microsoft.ContainerInstance
az provider show -n Microsoft.ContainerInstance --query registrationState</pre>
<p>En PowerShell : <code>Register-AzResourceProvider -ProviderNamespace Microsoft.ContainerInstance</code>.</p>
<p><strong>Quota dépassé.</strong> Rappel : un quota est une limite d’usage par abonnement et par région, par exemple un nombre de vCPU. L’erreur est <code>QuotaExceeded</code>. On demande une augmentation de quota, ou on change de région ou de taille de VM. Ce n’est pas un problème de Policy.</p>
<p><strong>Exemple :</strong> le message affiche <code>MissingSubscriptionRegistration … Microsoft.ContainerInstance</code> : il faut enregistrer ce provider. S’il affiche <code>QuotaExceeded</code> : il faut du quota.</p>` },
    { try: { q: `<p>Tu vois l’erreur <code>MissingSubscriptionRegistration</code> pour <code>Microsoft.ContainerInstance</code>. Que fais-tu ? Et pour l’erreur <code>QuotaExceeded</code> ?</p>`, a: `<p>Pour la première : <strong>enregistrer le resource provider</strong> (<code>az provider register --namespace Microsoft.ContainerInstance</code>). Pour la seconde : <strong>demander une augmentation de quota</strong> (ou changer de région ou de taille). Deux causes différentes, deux corrections différentes.</p>` } },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> <code>MissingSubscriptionRegistration</code> = provider non enregistré → <code>az provider register</code>. <code>QuotaExceeded</code> = quota vCPU insuffisant → demande d’augmentation. Ni l’un ni l’autre ne se règle avec une Policy ou un rôle RBAC.` },
    { h: 'La carte AWS → Azure : comment la lire', html: `<p>Tu connais AWS : voici comment retrouver tes repères. Chaque ligne se lit ainsi : « le service AWS de la colonne de gauche correspond, à peu près, au service Azure de la colonne de droite ». <strong>« À peu près »</strong> : les concepts se ressemblent, les détails diffèrent.</p>
<p>Le tableau suit une règle : les services <strong>déjà expliqués</strong> dans cette formation ont leur explication ; les services expliqués <strong>plus tard</strong> sont marqués « vu plus tard dans la formation » avec une phrase de définition, pour que rien ne reste obscur.</p>` },
    { h: 'Schéma : les équivalences déjà expliquées', svg: svgMap, caption: 'À gauche, ce que tu utilisais côté AWS ; à droite, l’équivalent Azure. Ces six lignes ne concernent que des notions déjà expliquées dans les leçons précédentes.' },
    { h: 'Tableau 1 : les services déjà vus', html: `<p>Lis chaque ligne de gauche à droite : AWS, Azure, puis le piège ou la différence à retenir.</p>
<table><thead><tr><th>AWS</th><th>Azure</th><th>Piège / différence</th></tr></thead><tbody>
<tr><td>IAM (identités)</td><td>Entra ID</td><td>L’identité est dans un tenant, commun à tous les abonnements</td></tr>
<tr><td>IAM (droits)</td><td>RBAC</td><td>Des rôles donnés sur une portée, hérités vers le bas</td></tr>
<tr><td>Account</td><td>Subscription</td><td>Facture et quotas ; elle fait confiance à un tenant, au-dessus</td></tr>
<tr><td>Organizations / OU AWS (≠ OU d’Active Directory)</td><td>Management groups</td><td>Jusqu’à 6 niveaux ; héritage des droits et des règles</td></tr>
<tr><td>(pas d’équivalent)</td><td>Resource group</td><td>Boîte obligatoire ; sa suppression supprime le contenu</td></tr>
<tr><td>SCP (règle de contrôle d’AWS Organizations)</td><td>Azure Policy</td><td>Policy dit ce que les ressources peuvent être ; elle ne remplace pas le RBAC</td></tr>
<tr><td>CloudFormation (déploiement déclaratif AWS)</td><td>ARM templates / Bicep</td><td>Déclaratif et idempotent ; déploiement par RG ou abonnement</td></tr>
<tr><td>Tags</td><td>Tags</td><td>Même idée ; un tag du RG n’est pas hérité par ses ressources</td></tr>
</tbody></table>` },
    { h: 'Tableau 2 : les services vus plus tard dans la formation', html: `<p>Pour chaque ligne, la colonne « C’est quoi » donne une phrase de définition. Tu n’as pas à les maîtriser maintenant ; tu sauras ce qu’ils sont quand tu les rencontreras.</p>
<table><thead><tr><th>AWS</th><th>Azure</th><th>C’est quoi (vu plus tard dans la formation)</th></tr></thead><tbody>
<tr><td>VPC</td><td>VNet</td><td>Ton réseau privé dans le cloud. Un subnet Azure couvre toutes les zones de la région</td></tr>
<tr><td>Security Group</td><td>NSG</td><td>Filtre le trafic réseau par règles priorisées Allow et Deny (un security group AWS n’a que des Allow)</td></tr>
<tr><td>EC2</td><td>Virtual Machine</td><td>Un ordinateur virtuel loué</td></tr>
<tr><td>Auto Scaling Group</td><td>VM Scale Sets (VMSS)</td><td>Un groupe de VM identiques dont le nombre s’ajuste automatiquement</td></tr>
<tr><td>S3</td><td>Blob Storage</td><td>Stockage de fichiers en vrac, dans un compte de stockage</td></tr>
<tr><td>EFS</td><td>Azure Files</td><td>Dossier réseau partagé entre machines</td></tr>
<tr><td>EBS</td><td>Managed disks</td><td>Disques durs virtuels rattachés à une VM</td></tr>
<tr><td>NLB / ALB (équilibreurs de charge réseau / applicatif)</td><td>Load Balancer / Application Gateway</td><td>Répartit les visiteurs entre plusieurs VM (Load Balancer au niveau réseau, Application Gateway au niveau des requêtes web) ; le Load Balancer Basic ne doit plus être utilisé : retiré depuis le 30/09/2025</td></tr>
<tr><td>Route 53</td><td>Azure DNS</td><td>Héberge tes zones DNS</td></tr>
<tr><td>CloudWatch</td><td>Azure Monitor</td><td>Mesures, journaux et alertes</td></tr>
<tr><td>Elastic Beanstalk</td><td>App Service</td><td>Héberge une application web sans gérer de serveur</td></tr>
<tr><td>ECR / ECS / Fargate (registre, exécution de conteneurs)</td><td>ACR / ACI / Container Apps (registre de conteneurs, conteneur simple, conteneurs sans serveur à gérer)</td><td>Stocker et faire tourner des conteneurs, ces mini-ordinateurs éphémères vus avec Cloud Shell</td></tr>
<tr><td>AWS Backup</td><td>Azure Backup</td><td>Sauvegardes dans un coffre dédié</td></tr>
<tr><td>CloudTrail</td><td>Activity Log</td><td>Journal des opérations de gestion faites via ARM ; conservé 90 jours par défaut</td></tr>
<tr><td>Direct Connect</td><td>ExpressRoute</td><td>Lien privé vers Azure, hors Internet</td></tr>
<tr><td>KMS / Secrets Manager</td><td>Key Vault</td><td>Coffre pour clés, secrets et certificats</td></tr></tbody></table>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> SCP ≠ RBAC. Azure Policy contrôle <em>ce que les ressources peuvent être</em> (région autorisée, étiquettes obligatoires), le RBAC contrôle <em>qui peut agir</em>. Pour « interdire de créer des ressources hors West Europe », la réponse est Azure Policy, pas RBAC.` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> dans AWS, un tag peut servir à la facturation. Dans Azure, un tag ajouté au RG n’est <strong>pas</strong> hérité par ses ressources. Et le resource group n’existe pas dans AWS : c’est l’unité de cycle de vie dans Azure.` },
    { try: { q: `<p>Ton ancienne équipe utilisait une SCP pour interdire la création de ressources hors d’Europe. Quel outil Azure utilises-tu, et pourquoi pas le RBAC ?</p>`, a: `<p><strong>Azure Policy</strong> (par exemple la règle « régions autorisées »), assignée sur un management group. Le RBAC dit <em>qui</em> peut agir, mais ne limite pas <em>où</em> les ressources sont créées.</p>` } },
    { callout: 'retain', html: `<ul><li>Une <strong>ligne de commande</strong> pilote un programme par des phrases écrites (<code>az group list</code>), ce qui est rapide, rejouable et sans faute de frappe répétée.</li>
<li><strong>Azure CLI</strong> : commandes <code>az sujet action --option</code>. <strong>Azure PowerShell</strong> : cmdlets <code>Verbe-AzNom -Paramètre</code>.</li>
<li><strong>Cloud Shell</strong> : un terminal Azure déjà connecté dans le navigateur ; seul <code>clouddrive</code> est conservé.</li>
<li><strong>Bicep</strong> se convertit en modèle ARM ; les déploiements sont déclaratifs (on décrit le résultat) et idempotents (relancer = même résultat).</li>
<li><code>MissingSubscriptionRegistration</code> : enregistrer le provider. <code>QuotaExceeded</code> : demander du quota.</li>
<li><strong>Policy</strong> gouverne les ressources, <strong>RBAC</strong> gouverne les personnes.</li>
<li>Tous les outils passent par ARM : même résultat.</li></ul>` },
  ],
  awsBridge: 'Presque chaque service AWS a un équivalent Azure (voir les deux tableaux). Les trois différences à graver : (1) le resource group n’existe pas dans AWS et c’est l’unité de cycle de vie dans Azure ; (2) le tenant Entra ID est au-dessus des comptes (subscriptions), alors qu’IAM est par compte ; (3) Azure Policy ne se comporte pas exactement comme une SCP et ne remplace pas le RBAC. Enfin, Azure expose les mêmes opérations via l’unique API ARM, donc portail, CLI, PowerShell et Bicep sont équivalents.',
  keyPoints: [
    'Portail, Cloud Shell, Azure CLI, Azure PowerShell et Bicep parlent tous à ARM : même résultat, outils différents.',
    'Une ligne de commande pilote un programme par du texte ; un script est un fichier de commandes.',
    'CLI : az sujet action --option ; PowerShell : Verbe-AzNom -Paramètre (New-AzResourceGroup, Get-AzResourceGroup).',
    'Cloud Shell : terminal navigateur, Bash ou PowerShell, déjà connecté ; seul clouddrive (partage Azure Files) est conservé.',
    'Bicep se convertit en modèle ARM ; déploiements déclaratifs et idempotents.',
    'Un resource provider doit être enregistré (az provider register) ; QuotaExceeded se règle par une demande de quota.',
    'Tableau clé : IAM→Entra ID + RBAC, Account→Subscription, Organizations→Management groups, SCP→Azure Policy, CloudFormation→Bicep.',
  ],
  glossary: [
    { term: 'Terminal', def: 'Fenêtre dans laquelle on tape du texte au lieu de cliquer.' },
    { term: 'Commande / ligne de commande', def: 'Commande : phrase d’ordre tapée dans un terminal. Ligne de commande : le fait de piloter un programme ainsi.' },
    { term: 'Shell', def: 'Programme qui lit tes commandes et les exécute (Bash, PowerShell).' },
    { term: 'Bash', def: 'Le shell standard de Linux, proposé dans Cloud Shell.' },
    { term: 'Script', def: 'Fichier contenant plusieurs commandes exécutées l’une après l’autre.' },
    { term: 'Option', def: 'Réglage d’une commande, par exemple --location westeurope ou -o table.' },
    { term: 'JSON', def: 'Format de texte qui présente des paires nom/valeur ; utilisé pour les réponses et les modèles ARM.' },
    { term: 'Azure CLI', def: 'Programme az, multiplateforme, qui gère Azure par commandes.' },
    { term: 'Azure PowerShell', def: 'Commandes Azure pour PowerShell (module Az) : cmdlets Verbe-AzNom.' },
    { term: 'Cmdlet', def: 'Commande PowerShell de la forme Verbe-Nom, comme New-AzResourceGroup.' },
    { term: 'Module', def: 'Extension qu’on ajoute à PowerShell et qui apporte un lot de commandes.' },
    { term: 'Objet (PowerShell)', def: 'Résultat dont chaque champ est accessible séparément, comme les colonnes d’un tableur.' },
    { term: 'Cloud Shell', def: 'Terminal Bash ou PowerShell hébergé par Azure, ouvert dans le navigateur, déjà connecté.' },
    { term: 'Conteneur', def: 'Mini-ordinateur éphémère démarré pour une tâche ; son contenu disparaît à l’arrêt.' },
    { term: 'clouddrive', def: 'Dossier de Cloud Shell conservé entre les sessions dans un partage Azure Files.' },
    { term: 'Modèle ARM', def: 'Fichier JSON déclaratif décrivant des ressources à déployer.' },
    { term: 'Bicep', def: 'Langage lisible qui se convertit en modèle ARM.' },
    { term: 'Déclaratif', def: 'Qui décrit le résultat voulu, pas les étapes pour l’obtenir.' },
    { term: 'Idempotent', def: 'Qui donne le même résultat si on le répète.' },
    { term: 'Enregistrement d’un provider', def: 'Activation d’un type de ressource (Microsoft.Compute…) dans un abonnement avant son premier usage.' },
    { term: 'QuotaExceeded', def: 'Erreur indiquant que la limite de quota est atteinte ; on demande une augmentation.' },
    { term: 'Activity Log', def: 'Journal des opérations de gestion faites via ARM, conservé 90 jours par défaut.' },
    { term: 'SCP', def: 'Service Control Policy d’AWS Organizations : limite ce que les comptes peuvent faire.' },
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
    { q: 'Qu’est-ce qu’une ligne de commande ?', a: 'Piloter un programme en tapant des phrases d’ordre dans un terminal, au lieu de cliquer.' },
    { q: 'Quels outils utilisent tous ARM en coulisse ?', a: 'Portail, Cloud Shell, Azure CLI, Azure PowerShell, Bicep/modèles ARM, API.' },
    { q: 'Que conserve Cloud Shell entre les sessions ?', a: 'Le dossier ~/clouddrive, stocké dans un partage Azure Files d’un compte de stockage.' },
    { q: 'Commande CLI pour créer un RG ?', a: 'az group create --name rg-lab --location westeurope' },
    { q: 'Cmdlet PowerShell pour créer un RG ?', a: 'New-AzResourceGroup -Name rg-lab -Location westeurope' },
    { q: 'Se connecter en CLI ou en PowerShell ?', a: 'az login / Connect-AzAccount (inutile dans Cloud Shell).' },
    { q: 'Bicep et modèle ARM : quelle relation ?', a: 'Bicep, lisible, se convertit en modèle ARM (JSON) ; les deux sont déclaratifs et idempotents.' },
    { q: 'Que veut dire idempotent ?', a: 'Relancer donne le même résultat, sans doublons.' },
    { q: 'Comment enregistrer un resource provider ?', a: 'az provider register --namespace Microsoft.X ou Register-AzResourceProvider -ProviderNamespace Microsoft.X' },
    { q: 'Erreur QuotaExceeded : que faire ?', a: 'Demander une augmentation de quota (ou changer de région ou de taille de VM).' },
    { q: 'Équivalent Azure d’IAM ?', a: 'Entra ID (identités) + RBAC (droits).' },
    { q: 'Équivalents d’AWS Organizations et d’une SCP ?', a: 'Management groups ; Azure Policy (qui ne remplace pas le RBAC).' },
  ],
  quiz: [
    { id: 'cld-02-q1', type: 'single', q: 'You need to create a resource group by using Azure PowerShell. Which cmdlet should you run?', choices: ['az group create', 'New-AzResourceGroup', 'Add-AzureRmResourceGroup', 'Set-AzResourceGroup'], answer: 1, explain: 'New-AzResourceGroup est le cmdlet du module Az. az group create est la commande Azure CLI ; AzureRm est un ancien module obsolète ; Set- modifie un RG existant au lieu d’en créer un.' },
    { id: 'cld-02-q2', type: 'single', q: 'You use Azure Cloud Shell with Bash. Where are files stored so that they persist between sessions?', choices: ['In the browser local storage', 'In an Azure Files share in a storage account', 'In a managed disk attached to a VM', 'In the Entra ID tenant'], answer: 1, explain: 'Cloud Shell monte un partage Azure Files comme dossier clouddrive, conservé entre les sessions. Le navigateur, un disque de VM ou Entra ID ne servent pas à cela.' },
    { id: 'cld-02-q3', type: 'single', q: 'A deployment fails with the error MissingSubscriptionRegistration for Microsoft.ContainerInstance. What should you do?', choices: ['Request a vCPU quota increase', 'Register the Microsoft.ContainerInstance resource provider', 'Assign the Owner role at the management group', 'Create a new resource group'], answer: 1, explain: 'L’erreur indique que le resource provider n’est pas enregistré dans l’abonnement : az provider register. Le quota, les rôles ou un nouveau RG ne la corrigent pas.' },
    { id: 'cld-02-q4', type: 'single', q: 'Your team uses AWS CloudFormation. Which Azure language provides a comparable declarative deployment capability?', choices: ['Azure Monitor', 'Bicep', 'Azure Backup', 'Azure DNS'], answer: 1, explain: 'Bicep (et les modèles ARM) décrit le résultat voulu, comme CloudFormation. Azure Monitor, Backup et DNS sont d’autres services, sans rapport avec le déploiement déclaratif.' },
    { id: 'cld-02-q5', type: 'single', q: 'You need to ensure that nobody can deploy resources outside West Europe in 10 subscriptions. What should you use?', choices: ['An Azure RBAC custom role', 'An Azure Policy assignment (Allowed locations) at the management group', 'A resource lock on each subscription', 'A tag on each resource group'], answer: 1, explain: 'La Policy « Allowed locations » assignée au management group est héritée par les 10 abonnements. Le RBAC dit qui peut agir, pas où ; un verrou empêche la suppression ; un tag ne contraint rien.' },
    { id: 'cld-02-q6', type: 'single', q: 'Which of the following is an Azure CLI command?', choices: ['az vm list', 'Get-AzVM', 'Get-AzureRmVM', 'New-AzVM'], answer: 0, explain: 'Une commande Azure CLI commence par az. Get-AzVM et New-AzVM sont des cmdlets Azure PowerShell ; Get-AzureRmVM appartient à un ancien module PowerShell obsolète.' },
    { id: 'cld-02-q7', type: 'multi', q: 'Which two tools are command-line tools for managing Azure resources? (Choisis 2 réponses)', choices: ['Azure CLI', 'Azure PowerShell', 'Azure Policy', 'Management groups'], answer: [0, 1], explain: 'Azure CLI et Azure PowerShell sont les deux outils en ligne de commande. Azure Policy est un service de règles, les management groups sont des conteneurs d’abonnements.' },
    { id: 'cld-02-q8', type: 'yesno', q: 'Your company plans to manage Azure with scripts. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['A Bicep file is converted into an ARM template.', 'You must install Azure CLI before using it in Cloud Shell.', 'Running the same Bicep deployment twice creates duplicate resources.'], answer: [true, false, false], explain: 'Bicep se convertit en modèle ARM. Cloud Shell contient déjà Azure CLI et le module Az, et tu y es déjà connecté. Un déploiement déclaratif est idempotent : le relancer ne crée pas de doublons.' },
    { id: 'cld-02-q9', type: 'single', q: 'A deployment fails with the error QuotaExceeded. What is the correct action?', choices: ['Register the resource provider', 'Request a quota increase or change region or VM size', 'Add a resource lock', 'Change the Azure Policy assignment'], answer: 1, explain: 'QuotaExceeded signifie que la limite d’usage de l’abonnement dans cette région est atteinte : on demande plus de quota, ou on change de région ou de taille. Enregistrer un provider règle une autre erreur ; un verrou ou une Policy ne créent pas de quota.' },
    { id: 'cld-02-q10', type: 'order', q: 'Dans quel ordre exécutes-tu le lab de cette leçon dans Cloud Shell ?', items: ['Ouvrir Cloud Shell', 'Vérifier l’abonnement actif', 'Créer le resource group', 'Lister le resource group pour vérifier', 'Supprimer le resource group'], explain: 'On ouvre le terminal, on vérifie l’abonnement, on crée, on contrôle, puis on supprime pour ne pas laisser de ressources.' },
  ],
};

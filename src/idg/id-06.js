module.exports = {
  id: 'id-06',
  title: 'Gérer les coûts',
  minutes: 40,
  hook: `Fin de mois chez Cotonou Fret : la facture Azure est de 4 200 € au lieu des 3 000 € prévus. Le directeur demande trois choses : « Pourquoi ? Comment être prévenu avant la prochaine fois ? Comment payer moins pour les machines qui tournent toute l’année ? » Le cloud, c’est un compteur d’électricité qui tourne en permanence : si tu laisses une lumière allumée, tu paies. Cette leçon montre comment lire le compteur, poser des alarmes et négocier des forfaits.`,
  objectives: [
    'Lire l’analyse des coûts et regrouper par tag, resource group ou service',
    'Créer un budget et ses alertes ; comprendre qu’il ne coupe rien',
    'Exploiter Azure Advisor pour réduire les coûts',
    'Distinguer pay-as-you-go, réservation, savings plan et Azure Hybrid Benefit',
    'Choisir la solution la moins coûteuse dans un scénario d’examen'
  ],
  sections: [
    { callout: 'recap', html: `<ul>
<li><strong>Subscription</strong> : l’abonnement, niveau de facturation d’Azure ; il contient des resource groups, qui contiennent des ressources.</li>
<li><strong>Tag</strong> : une étiquette nom/valeur (<code>CostCenter : 1042</code>) posée sur une ressource ou un resource group ; elle n’est pas héritée par défaut, une Azure Policy peut la copier ou l’imposer.</li>
<li><strong>Rôles Azure</strong> : Owner, Contributor et Reader donnent des droits sur les ressources ; d’autres rôles plus étroits existent (par exemple pour les coûts).</li>
<li><strong>Machine virtuelle (VM)</strong> : un ordinateur simulé qui tourne dans le cloud ; c’est souvent le poste de dépense principal.</li>
<li><strong>Azure Policy</strong> : des règles sur les ressources (région, taille de VM, tags).</li>
</ul>` },

    { h: 'Notion 1 : où voir ce qu’on dépense (Cost Management)', html: `<p><strong>Le problème.</strong> La facture dit « 4 200 € » sans expliquer d’où ça vient. Il faut un tableau de bord qui découpe la dépense.</p>
<p><strong>L’image.</strong> Le relevé détaillé de ta facture d’électricité : tu vois quel appareil consomme combien.</p>
<p><strong>Définition.</strong> <strong>Microsoft Cost Management (dans le portail : « Cost Management + Billing ») est l’ensemble d’outils pour suivre, analyser et limiter les coûts Azure.</strong> Ses morceaux :</p>
<ul>
<li><strong>Cost analysis</strong> : <strong>les coûts réels et prévus, regroupés au choix par service, resource group, région ou tag.</strong></li>
<li><strong>Budgets</strong> et <strong>alertes</strong> : voir plus bas.</li>
<li><strong>Exports</strong> : envoi planifié des données de coût vers un compte de stockage.</li>
<li><strong>Billing</strong> : factures, modes de paiement, comptes de facturation.</li>
</ul>
<p><strong>Qui peut voir les coûts ?</strong> Des rôles Azure : <strong>Cost Management Reader</strong> (lire les coûts), <strong>Cost Management Contributor</strong> (lire et créer budgets et exports). Reader, Contributor et Owner voient aussi les coûts de leur scope.</p>
<p><strong>Exemple déroulé : comprendre les 4 200 €.</strong></p>
<ol>
<li>Portail → barre de recherche « Cost Management » → <strong>Cost analysis</strong>.</li>
<li>Choisis le scope : l’abonnement de production.</li>
<li>Regroupe par <strong>Resource group</strong> : rg-prod 2 600 €, rg-dev 1 300 €, autre 300 €. Les 1 300 € de rg-dev étonnent.</li>
<li>Regroupe par <strong>Tag</strong> <em>CostCenter</em> : la Finance 400 €, le Support 900 €, 2 900 € « sans tag ». Un gros montant n’a pas d’étiquette : voilà pourquoi on impose les tags avec Azure Policy.</li>
</ol>
<p><strong>Erreur fréquente.</strong> Regrouper par tag sans avoir étiqueté : tout tombe dans « non étiqueté ».</p>` },
    { try: { h: 'Vérifie : cost analysis', q: 'Dans Cost analysis, un grand montant apparaît comme « non étiqueté ». Que cela signifie-t-il et quelle action préventive proposes-tu ?', a: `<p>Cela signifie que ces ressources n’ont pas le tag sur lequel tu regroupes (par ex. CostCenter). Action préventive : imposer le tag avec Azure Policy (<em>Require a tag</em> en Deny) et le copier du resource group avec <em>Inherit a tag</em> (Modify).</p>` } },

    { h: 'Notion 2 : budgets, alertes et action groups', html: `<p><strong>Le problème.</strong> Regarder Cost analysis à la fin du mois, c’est trop tard. On veut être prévenu <em>avant</em> de dépasser.</p>
<p><strong>L’image.</strong> L’alarme « tu as dépensé 80 % de ton forfait téléphone » : elle te prévient, elle ne coupe pas ta ligne.</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Budget</strong> : <strong>un montant de dépense fixé pour une période (mois, trimestre, année) sur un scope</strong>, auquel on attache des alertes.</li>
<li><strong>Alerte de budget</strong> : <strong>un message envoyé quand un seuil est atteint</strong> (par ex. 80 % du budget). Le seuil peut porter sur le coût <em>réel</em> (Actual) ou le coût <em>prévu</em> (Forecasted) à la fin de la période.</li>
<li><strong>Action group</strong> : <strong>un ensemble de destinataires et d’actions déclenchés par une alerte</strong> : e-mail, SMS, webhook (un appel automatique vers une adresse web), Logic App (un flux de travail automatisé), runbook Azure Automation (un script qui s’exécute dans Azure).</li>
</ul>
<p><strong>Exemple déroulé.</strong></p>
<ol>
<li>Dans le portail : Cost Management → <strong>Budgets</strong> → <strong>Add</strong>.</li>
<li>Scope : l’abonnement de production. Nom : <em>bud-prod</em>. Période : mensuelle. Montant : 3 000 €.</li>
<li>Onglet <em>Set alerts</em> : alerte 1 à 80 % du coût <strong>réel</strong> ; alerte 2 à 100 % du coût <strong>prévu</strong> (on est prévenu avant le dépassement). On peut définir jusqu’à 5 conditions d’alerte.</li>
<li>Destinataires : l’e-mail de Carine et, si besoin, un <em>action group</em>.</li>
<li>Le 20 du mois, le coût réel atteint 2 400 € (80 %) : Carine reçoit un e-mail. Les ressources continuent à tourner.</li>
</ol>
<pre>az consumption budget create --budget-name bud-prod --amount 3000 --category cost --time-grain monthly --start-date 2026-12-01 --end-date 2027-12-01\nNew-AzConsumptionBudget -Name bud-prod -Amount 3000 -Category Cost -TimeGrain Monthly -StartDate 2026-12-01 -EndDate 2027-12-01</pre>
<p><strong>Erreur fréquente.</strong> Croire que le budget arrête les ressources quand il est atteint. Il <strong>ne coupe rien</strong>. Les données de coût arrivent aussi avec du retard (évaluation environ toutes les 24 heures). Pour agir automatiquement (par exemple désallouer des VM), l’action group doit lancer un runbook ou une Logic App que tu as écrit.</p>` },
    { h: 'Schéma : un budget prévient, il ne coupe pas', svg: "<svg viewBox='0 0 700 270' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Un budget avec seuils déclenche des alertes et un action group ; seule une automatisation peut arrêter des ressources'><rect class='box' x='20' y='30' width='150' height='70' rx='8'/><text class='tb tc' x='95' y='58'>Budget</text><text class='ts tc' x='95' y='78'>3 000 € / mois</text><rect class='box2 warn' x='230' y='20' width='170' height='50' rx='8'/><text class='tb tc' x='315' y='42'>Seuil 80 %</text><text class='ts tc' x='315' y='60'>coût réel</text><rect class='box2 ko' x='230' y='90' width='170' height='50' rx='8'/><text class='tb tc' x='315' y='112'>Seuil 100 %</text><text class='ts tc' x='315' y='130'>coût prévu</text><path class='arrow' d='M170 55 L230 45' marker-end='url(#arr)'/><path class='arrow' d='M170 75 L230 115' marker-end='url(#arr)'/><rect class='box2 id' x='460' y='50' width='220' height='70' rx='8'/><text class='tb tc' x='570' y='76'>Action group</text><text class='ts tc' x='570' y='96'>e-mail, SMS, webhook,</text><text class='ts tc' x='570' y='110'>Logic App, runbook</text><path class='arrow' d='M400 45 L460 75' marker-end='url(#arr)'/><path class='arrow' d='M400 115 L460 95' marker-end='url(#arr)'/><rect class='box2 ko' x='20' y='170' width='660' height='80' rx='8'/><text class='tb' x='36' y='196'>Un budget n’arrête RIEN par lui-même.</text><text class='ts' x='36' y='218'>Pour agir (arrêter ou désallouer des VM), l’action group lance un runbook ou une Logic App écrit par toi.</text><text class='ts' x='36' y='236'>Les alertes de budget sont évaluées environ toutes les 24 heures.</text></svg>", caption: 'Lis de gauche à droite : le budget définit des seuils (80 % du réel, 100 % du prévu) ; chaque seuil déclenche une alerte vers l’action group, qui prévient. Le bandeau rouge du bas répète la limite : prévenir n’est pas couper.' },
    { try: { h: 'Vérifie : budget', q: 'Le budget bud-prod de 3 000 € est dépassé. Que se passe-t-il pour les VM ? Comment en arrêter automatiquement certaines à 100 % ?', a: `<p>Rien ne s’arrête : un budget envoie seulement des alertes. Pour arrêter des VM automatiquement, on rattache à l’alerte un <strong>action group</strong> qui déclenche un <strong>runbook Automation</strong> (ou une Logic App) chargé de désallouer les VM.</p>` } },
    { callout: 'trap', html: `Piège d’examen : « dès que le budget est atteint, les ressources sont arrêtées » est <strong>faux</strong>. Un budget alerte (e-mail, action group) ; l’arrêt exige une automatisation que tu fournis. Un plafond « dur » n’existe que sur certaines offres où Microsoft offre un crédit de départ (par exemple l’essai gratuit : un montant offert à dépenser) : l’abonnement est désactivé quand ce crédit est épuisé.` },

    { h: 'Notion 3 : Azure Advisor', html: `<p><strong>Le problème.</strong> Tu ne sais pas quelles ressources sont inutiles. Personne n’a le temps de les passer en revue une par une.</p>
<p><strong>Définition.</strong> <strong>Azure Advisor est un service qui analyse ta configuration et te donne des recommandations, sans rien appliquer lui-même.</strong> Il classe ses conseils en cinq catégories : <em>Cost</em> (coût), <em>Security</em>, <em>Reliability</em> (fiabilité), <em>Operational excellence</em>, <em>Performance</em>.</p>
<p><strong>Exemple déroulé.</strong> Portail → « Advisor » → <strong>Cost</strong>. Carine y lit : « la VM vm-test a une utilisation du processeur inférieure à 5 % depuis 14 jours : réduis sa taille ou arrête-la » ; « 3 disques ne sont attachés à aucune VM : supprime-les » ; « tu pourrais économiser avec une réservation » (on l’explique ensuite). Chaque recommandation propose l’économie estimée. C’est à Carine d’appliquer.</p>
<p><strong>Erreur fréquente.</strong> Croire qu’Advisor corrige : il recommande, c’est tout.</p>` },

    { h: 'Notion 4 : payer moins avec des engagements', html: `<p><strong>Le problème.</strong> L’application de suivi tourne 24 h sur 24, toute l’année, sur 2 VM Windows Server. Au tarif de base, tu paies le plein prix pour une charge parfaitement prévisible.</p>
<p><strong>Quelques mots avant le tableau.</strong></p>
<ul>
<li><strong>Pay-as-you-go (paiement à l’usage)</strong> : <strong>le tarif de base, sans engagement.</strong> Tu paies ce que tu consommes, à la seconde ou à l’heure. Le plus flexible, le plus cher.</li>
<li><strong>Engagement</strong> : <strong>tu t’engages sur une durée (1 ou 3 ans) contre une remise.</strong></li>
</ul>
<p><strong>Les leviers.</strong> Lis le tableau : une ligne = un levier ; « principe » dit ce que tu promets ; « remise » dit ce que tu y gagnes.</p>
<table><thead><tr><th>Levier</th><th>Principe</th><th>Remise</th></tr></thead><tbody>
<tr><td><strong>Reserved Instance (réservation)</strong></td><td>Tu t’engages 1 ou 3 ans sur une ressource précise (VM, base de données…), dans une région</td><td>Jusqu’à environ 72 % par rapport au pay-as-you-go (selon la ressource)</td></tr>
<tr><td><strong>Savings plan for compute</strong></td><td>Tu t’engages 1 ou 3 ans sur un montant dépensé par heure, appliqué à plusieurs services de calcul (VM et d’autres services Azure de calcul que tu verras plus tard)</td><td>Remise sur l’usage couvert par l’engagement ; plus flexible qu’une réservation</td></tr>
<tr><td><strong>Azure Hybrid Benefit</strong></td><td>Tu réutilises des licences que tu possèdes déjà (voir ci-dessous)</td><td>Supprime la part « licence » du tarif des VM</td></tr>
<tr><td><strong>Spot VM</strong></td><td>Capacité excédentaire d’Azure ; Azure peut te la reprendre</td><td>Très forte remise, pour des tâches interruptibles seulement</td></tr>
</tbody></table>
<p><strong>Azure Hybrid Benefit, en détail.</strong> Une VM Windows Server coûte plus cher qu’une VM Linux, car le prix inclut la licence Windows Server. Si Cotonou Fret a déjà acheté des licences Windows Server <strong>avec Software Assurance</strong>, elle ne devrait pas payer la licence deux fois. <strong>Software Assurance est un contrat optionnel de Microsoft, ajouté à l’achat d’une licence, qui donne notamment le droit de réutiliser cette licence dans le cloud.</strong> Avec l’Azure Hybrid Benefit, tu déclares « j’ai déjà la licence » et Azure retire le coût de licence du tarif de la VM. Cela vaut aussi pour SQL Server, et pour certaines licences Linux (SUSE, Red Hat).</p>
<p><strong>Exemple chiffré (illustratif).</strong> Une VM coûte 100 €/mois en pay-as-you-go : 70 € de calcul + 30 € de licence Windows. (1) Hybrid Benefit seul : la licence disparaît, 70 €. (2) Réservation 3 ans seule, avec 40 % de remise sur le calcul : 70 × 0,60 = 42 €, plus 30 € de licence = 72 €. (3) Les deux ensemble : 42 € de calcul + 0 € de licence = <strong>42 €</strong>, soit 58 % d’économie. Les chiffres sont fictifs : l’examen ne te demande pas de calculer, il te demande le <em>bon levier</em>.</p>
<p><strong>Réservation ou savings plan ?</strong> Une réservation vise <em>une ressource précise</em> et donne la plus forte remise : adaptée si tu es certain de garder les mêmes VM. Un savings plan vise un <em>montant par heure</em> utilisable sur plusieurs services : adapté si ta charge de calcul change de nature.</p>
<p><strong>Erreur fréquente.</strong> Réserver une VM qui ne tourne que quelques heures par jour : tu paies l’engagement même quand elle est éteinte.</p>` },
    { h: 'Schéma : choisir le bon levier', svg: "<svg viewBox='0 0 700 260' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Choix du levier selon la stabilité de la charge, puis Hybrid Benefit possible avec des licences Software Assurance'><rect class='box2 id' x='230' y='10' width='240' height='46' rx='8'/><text class='tb tc' x='350' y='38'>La charge est-elle stable ?</text><rect class='box2 ok' x='20' y='110' width='190' height='60' rx='8'/><text class='tb tc' x='115' y='134'>Oui, même ressource</text><text class='ts tc' x='115' y='152'>1 ou 3 ans : réservation</text><rect class='box2 ok' x='255' y='110' width='190' height='60' rx='8'/><text class='tb tc' x='350' y='134'>Oui, calcul varié</text><text class='ts tc' x='350' y='152'>Savings plan for compute</text><rect class='box2 warn' x='490' y='110' width='190' height='60' rx='8'/><text class='tb tc' x='585' y='134'>Non, variable</text><text class='ts tc' x='585' y='152'>Pay-as-you-go / Spot</text><path class='arrow' d='M300 56 L130 110' marker-end='url(#arr)'/><path class='arrow' d='M350 56 L350 110' marker-end='url(#arr)'/><path class='arrow' d='M400 56 L570 110' marker-end='url(#arr)'/><rect class='box' x='20' y='195' width='660' height='50' rx='8'/><text class='ts' x='36' y='217'>Dans tous les cas : si tu as des licences Windows Server / SQL Server avec Software Assurance,</text><text class='ts' x='36' y='235'>ajoute Azure Hybrid Benefit ; il se cumule avec une réservation ou un savings plan.</text></svg>", caption: 'Lis de haut en bas : on part de la question « ma charge est-elle stable ? ». Les trois flèches mènent au levier adapté. Le bandeau du bas rappelle que l’Hybrid Benefit est un complément possible dans tous les cas.' },
    { try: { h: 'Vérifie : leviers', q: 'Cotonou Fret fait tourner 2 VM Windows Server 24 h sur 24 pendant 3 ans et possède déjà des licences Windows Server avec Software Assurance. Quelle combinaison est la moins coûteuse ?', a: `<p><strong>Réservation 3 ans + Azure Hybrid Benefit.</strong> La charge est stable (réservation, durée maximale = plus forte remise) ; la licence est déjà possédée avec Software Assurance (Hybrid Benefit supprime son coût). Pay-as-you-go est le plus cher ; Spot convient aux tâches interruptibles, pas à une application de production.</p>` } },

    { h: 'Notion 5 : arrêter ou désallouer une VM', html: `<p><strong>Le problème.</strong> Le week-end, l’équipe Dev arrête ses VM pour économiser. La facture ne baisse pas comme prévu.</p>
<p><strong>L’explication.</strong> Une VM peut être arrêtée de deux façons :</p>
<ul>
<li><strong>Arrêtée depuis le système d’exploitation</strong> (on éteint Windows ou Linux de l’intérieur) : l’état affiché est <em>Stopped</em>. Azure garde le serveur physique réservé pour toi : <strong>le calcul reste facturé</strong>.</li>
<li><strong>Désallouée (Stopped (deallocated))</strong> : on arrête la VM depuis le portail (bouton <strong>Stop</strong>), ce qui libère le serveur physique : <strong>le calcul n’est plus facturé</strong>. Les disques, eux, restent facturés (stockage).</li>
</ul>
<p><strong>Exemple.</strong> vm-dev arrêtée de l’intérieur de Windows : encore facturée. Arrêtée avec le bouton Stop du portail jusqu’à l’état « Stopped (deallocated) » : le calcul n’est plus facturé.</p>` },
    { h: 'Calculatrice de prix et TCO', html: `<ul>
<li><strong>Azure Pricing Calculator</strong> : <strong>un outil en ligne qui estime le coût d’une architecture avant de la déployer</strong> (VM, stockage, réseau, support). Tu choisis les services, tu vois le prix mensuel.</li>
<li><strong>TCO calculator (Total Cost of Ownership, coût total de possession)</strong> : <strong>compare le coût de ton infrastructure actuelle dans tes locaux à celui d’Azure sur 3 à 5 ans</strong> (matériel, électricité, personnel, licences).</li>
</ul>
<p><strong>Exemple.</strong> Avant de migrer le serveur du siège vers Azure, Carine utilise le TCO calculator pour montrer à la direction l’économie sur 5 ans, puis le Pricing Calculator pour estimer la facture mensuelle de l’architecture visée.</p>` },
    { callout: 'aws', html: `Côté AWS : Cost Management ressemble à Cost Explorer et AWS Budgets (qui peut aussi déclencher des actions) ; Advisor ressemble à Trusted Advisor ; réservations et savings plans existent aussi chez AWS ; Azure Hybrid Benefit ressemble au BYOL (bring your own license) ; le TCO calculator ressemble à l’AWS TCO Calculator.` },

    { h: 'Un scénario d’examen, étape par étape', html: `<p><strong>Énoncé</strong> : « Cotonou Fret exécute des VM Windows Server 24 h sur 24 pendant 3 ans et possède des licences Windows Server avec Software Assurance. Quelle solution est la MOINS coûteuse ? Choix : pay-as-you-go ; réservation 3 ans + Azure Hybrid Benefit ; réservation 1 an sans Hybrid Benefit ; Spot VMs. »</p>
<ol>
<li><strong>Contraintes repérées</strong> : « 24 h sur 24 » et « 3 ans » = charge stable et longue. « Licences avec Software Assurance » = Azure Hybrid Benefit possible. « La moins coûteuse » = on cherche le cumul maximal de remises.</li>
<li><strong>Élimination</strong> : pay-as-you-go est le tarif de base, le plus cher. Réservation 1 an sans Hybrid Benefit : engagement plus court, remise plus faible, et on paie la licence deux fois. Spot : Azure peut reprendre la capacité, inadapté à une charge permanente.</li>
<li><strong>Réponse</strong> : réservation 3 ans + Azure Hybrid Benefit.</li>
</ol>` },

    { callout: 'retain', html: `<ul>
<li>Cost analysis regroupe les coûts par service, resource group, région ou tag ; les tags permettent la refacturation interne.</li>
<li>Un budget alerte (e-mail, action group) mais n’arrête aucune ressource ; seule une automatisation que tu écris peut agir.</li>
<li>Advisor recommande (5 catégories dont Cost) mais n’applique rien.</li>
<li>Pay-as-you-go = flexible mais cher ; réservation = 1 ou 3 ans sur une ressource précise ; savings plan = engagement par heure sur plusieurs services de calcul.</li>
<li>Azure Hybrid Benefit : réutiliser tes licences Windows Server ou SQL Server avec Software Assurance ; il se cumule avec une réservation.</li>
<li>Une VM arrêtée depuis l’OS est encore facturée en calcul ; il faut la désallouer.</li>
<li>Pricing Calculator = estimer ; TCO calculator = comparer on-premises et Azure.</li>
</ul>` }
  ],
  awsBridge: 'AWS Cost Explorer ressemble à Cost analysis ; AWS Budgets ressemble aux budgets Azure (avec des actions automatiques optionnelles chez AWS) ; Trusted Advisor ressemble à Azure Advisor ; les Reserved Instances et Savings Plans existent des deux côtés avec la même logique ; Azure Hybrid Benefit ressemble au BYOL, surtout rentable avec Windows Server et SQL Server. Différence : un budget Azure n’arrête jamais de ressource tout seul, il faut brancher un action group sur une automatisation.',
  keyPoints: [
    'Cost analysis : coûts réels et prévus regroupés par service, resource group, région, tag.',
    'Un budget alerte (e-mail, action group) mais n’arrête aucune ressource.',
    'Azure Advisor recommande (5 catégories dont Cost) mais n’applique rien.',
    'Réservation (1 ou 3 ans, ressource précise) vs savings plan (montant horaire flexible).',
    'Azure Hybrid Benefit : réutiliser licences Windows Server / SQL Server avec Software Assurance.',
    'Calculatrice de prix = estimer ; TCO = comparer on-premises et Azure.',
    'VM arrêtée mais non désallouée : calcul encore facturé.'
  ],
  glossary: [
    { term: 'Cost Management', def: 'Ensemble d’outils pour suivre, analyser et limiter les coûts Azure.' },
    { term: 'Cost analysis', def: 'Vue des coûts réels et prévus, regroupés par service, RG, région ou tag.' },
    { term: 'Budget', def: 'Montant de dépense fixé pour une période, avec alertes ; ne coupe rien.' },
    { term: 'Action group', def: 'Ensemble de destinataires et d’actions déclenchés par une alerte.' },
    { term: 'Webhook', def: 'Appel automatique vers une adresse web quand un événement se produit.' },
    { term: 'Runbook', def: 'Script exécuté dans Azure Automation.' },
    { term: 'Azure Advisor', def: 'Service de recommandations (coût, sécurité, fiabilité, excellence opérationnelle, performance).' },
    { term: 'Pay-as-you-go', def: 'Tarif de base à l’usage, sans engagement.' },
    { term: 'Reserved Instance', def: 'Engagement de 1 ou 3 ans sur une ressource précise contre une remise.' },
    { term: 'Savings plan for compute', def: 'Engagement de 1 ou 3 ans sur un montant horaire, appliqué à plusieurs services de calcul.' },
    { term: 'Azure Hybrid Benefit', def: 'Réutilisation de licences Windows Server / SQL Server avec Software Assurance pour retirer le coût de licence.' },
    { term: 'Software Assurance', def: 'Contrat optionnel Microsoft ajouté à une licence ; donne notamment le droit de la réutiliser dans le cloud.' },
    { term: 'Spot VM', def: 'VM sur capacité excédentaire, très bon marché, que Azure peut reprendre.' },
    { term: 'Désallocation', def: 'Arrêt d’une VM qui libère le serveur physique : le calcul n’est plus facturé.' },
    { term: 'Pricing Calculator', def: 'Outil qui estime le coût d’une architecture avant déploiement.' },
    { term: 'TCO calculator', def: 'Outil qui compare le coût on-premises et le coût Azure.' }
  ],
  lab: {
    title: 'Budget, alerte et analyse des coûts',
    goal: 'Créer un budget avec alerte, analyser les coûts par tag et consulter Advisor.',
    cost: 'Gratuit (aucune ressource à créer)',
    steps: [
      'portal.azure.com → barre de recherche « Cost Management » → Cost analysis. Choisis ton abonnement. En haut, « Group by » → Resource group, puis « Tag ».',
      'Menu de gauche : Budgets → Add. Nom bud-lab, période Monthly, montant 20, Next. Alerte 1 : type Actual, 80 %. Alerte 2 : type Forecasted, 100 %. Dans Alert recipients, saisis ton e-mail.',
      'Pour l’action group : sur la même page, « Manage action group » → Create. Nom ag-cost, onglet Notifications : type Email/SMS/Push/Voice, saisis ton e-mail. Create, puis rattache-le à l’alerte.',
      'Barre de recherche « Advisor » → Cost : lis les recommandations ; filtre par abonnement.',
      'Ouvre la calculatrice de prix Azure (azure.microsoft.com/pricing/calculator) : ajoute 2 VM D2s v3 Windows (une taille courante de VM : 2 processeurs virtuels, 8 Go de mémoire), 730 h par mois. Compare pay-as-you-go, réservation 3 ans, puis active Azure Hybrid Benefit.'
    ],
    cli: "az group create -n rg-lab -l westeurope\naz consumption budget create --budget-name bud-lab --amount 20 --category cost --time-grain monthly --start-date 2026-12-01 --end-date 2027-12-01\naz monitor action-group create -g rg-lab -n ag-cost --action email admin you@contoso.com\naz advisor recommendation list --category Cost --output table\n# PowerShell\nGet-AzConsumptionUsageDetail -StartDate 2026-11-01 -EndDate 2026-11-28 | Select-Object -First 5",
    cleanup: 'az consumption budget delete --budget-name bud-lab ; az group delete -n rg-lab --yes --no-wait (supprime aussi l’action group ag-cost s’il est dans rg-lab).',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_02a_Manage_Subscriptions_and_RBAC_Entra.html'
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce que Microsoft Cost Management ?', u: 'https://learn.microsoft.com/fr-fr/azure/cost-management-billing/costs/overview-cost-management' },
    { t: 'Microsoft Learn — Créer et gérer des budgets', u: 'https://learn.microsoft.com/fr-fr/azure/cost-management-billing/costs/tutorial-acm-create-budgets' },
    { t: 'Microsoft Learn — Azure Hybrid Benefit', u: 'https://learn.microsoft.com/fr-fr/azure/azure-sql/azure-hybrid-benefit' }
  ],
  flashcards: [
    { q: 'Un budget Azure arrête-t-il les ressources ?', a: 'Non : il envoie seulement des alertes.' },
    { q: 'Comment automatiser une action à l’alerte d’un budget ?', a: 'Avec un action group (webhook, Logic App, runbook, e-mail, SMS).' },
    { q: 'Outil pour regrouper les coûts par tag ?', a: 'Cost analysis.' },
    { q: 'Rôle pour créer des budgets ?', a: 'Cost Management Contributor.' },
    { q: 'Rôle en lecture seule sur les coûts ?', a: 'Cost Management Reader.' },
    { q: 'Que fait Azure Advisor côté coûts ?', a: 'Il recommande (VM sous-utilisées, ressources inutilisées, réservations) ; il n’applique rien.' },
    { q: 'Durées des réservations ?', a: '1 ou 3 ans.' },
    { q: 'Réservation vs savings plan ?', a: 'Réservation = ressource précise ; savings plan = montant horaire flexible sur plusieurs services de calcul.' },
    { q: 'Qu’est-ce que Software Assurance ?', a: 'Contrat optionnel Microsoft sur une licence, qui donne notamment le droit de la réutiliser dans le cloud.' },
    { q: 'Que supprime l’Azure Hybrid Benefit ?', a: 'Le coût de licence Windows Server ou SQL Server dans le tarif de la VM.' },
    { q: 'Outil pour comparer on-premises et Azure ?', a: 'TCO calculator.' },
    { q: 'Une VM arrêtée mais non désallouée est-elle facturée ?', a: 'Oui, le calcul : il faut la désallouer (Stopped (deallocated)).' }
  ],
  quiz: [
    { id: 'id-06-q1', type: 'single', q: 'Tu crées un budget mensuel de 3 000 € avec une alerte à 100 %. Que se passe-t-il quand le budget est dépassé ?', choices: ['Les VM sont arrêtées', 'Une alerte est envoyée, les ressources continuent de tourner', 'L’abonnement est désactivé', 'Les ressources sont supprimées'], answer: 1, explain: 'Un budget alerte sans agir. Il ne coupe, n’arrête ni ne supprime rien ; seule une automatisation branchée via un action group peut agir.' },
    { id: 'id-06-q2', type: 'single', q: 'Cotonou Fret veut arrêter automatiquement les VM de développement quand le budget atteint 100 %. Que combines-tu ?', choices: ['Un budget et un verrou', 'Un budget avec un action group qui déclenche un runbook Automation', 'Azure Policy en Deny', 'Cost analysis'], answer: 1, explain: 'Le budget prévient ; l’action group lance le runbook qui désalloue les VM. Un verrou ne désalloue rien, Policy Deny ne s’occupe pas des coûts, Cost analysis ne fait que lire.' },
    { id: 'id-06-q3', type: 'single', q: 'Des VM Windows Server tournent 24 h sur 24 pendant 3 ans ; l’entreprise possède des licences Windows Server avec Software Assurance. Quelle solution est la MOINS coûteuse ?', choices: ['Pay-as-you-go', 'Réservation 3 ans + Azure Hybrid Benefit', 'Réservation 1 an sans Hybrid Benefit', 'Spot VMs'], answer: 1, explain: 'Charge stable et longue : la réservation 3 ans donne la plus forte remise, et l’Hybrid Benefit retire le coût de licence déjà possédée. Pay-as-you-go est le plus cher ; la réservation 1 an remise moins et paie la licence ; Spot peut être repris par Azure, donc inadapté à la production.' },
    { id: 'id-06-q4', type: 'single', q: 'Tu veux identifier les VM sous-utilisées et obtenir des recommandations pour réduire les coûts. Quel service ?', choices: ['Cost analysis', 'Azure Advisor', 'Azure Policy', 'Un verrou ReadOnly'], answer: 1, explain: 'Advisor analyse la configuration et recommande, notamment sur le coût (VM sous-utilisées, disques inutilisés). Cost analysis lit les coûts sans recommander ; Policy contraint des configurations ; un verrou protège sans rien recommander.' },
    { id: 'id-06-q5', type: 'single', q: 'Cotonou Fret veut refacturer les coûts par département. Quelle combinaison ?', choices: ['Tags CostCenter et Cost analysis regroupé par tag', 'Verrous', 'Administrative units', 'Azure Advisor'], answer: 0, explain: 'Les tags étiquettent les ressources par département et Cost analysis regroupe les coûts par tag. Les verrous protègent, les administrative units délèguent l’administration de l’annuaire, Advisor recommande.' },
    { id: 'id-06-q6', type: 'single', q: 'Tu veux estimer le coût mensuel d’une architecture avant de la déployer. Quel outil ?', choices: ['TCO calculator', 'Pricing Calculator', 'Cost analysis', 'Advisor'], answer: 1, explain: 'Le Pricing Calculator estime le prix d’une architecture Azure avant déploiement. Le TCO calculator compare on-premises et Azure ; Cost analysis lit les coûts existants ; Advisor recommande.' },
    { id: 'id-06-q7', type: 'single', q: 'La charge de calcul de Cotonou Fret est répartie sur des VM et d’autres services de calcul, avec un besoin d’engagement 3 ans mais de la flexibilité sur le type de service. Que choisis-tu ?', choices: ['Reserved Instance VM', 'Savings plan for compute', 'Spot', 'Pay-as-you-go'], answer: 1, explain: 'Le savings plan s’engage sur un montant horaire appliqué à plusieurs services de calcul : c’est la flexibilité demandée. Une réservation est liée à une ressource précise ; Spot est interruptible ; pay-as-you-go n’a pas d’engagement ni de remise.' },
    { id: 'id-06-q8', type: 'multi', q: 'Quelles actions réduisent la facture sans changer l’architecture ? (Choisis 2 réponses)', choices: ['Désallouer les VM inutilisées', 'Supprimer les disques non attachés', 'Poser un verrou CanNotDelete', 'Ajouter des tags'], answer: [0, 1], explain: 'Une VM désallouée n’est plus facturée en calcul et un disque inutilisé coûte du stockage. Un verrou et des tags ne réduisent pas la facture.' },
    { id: 'id-06-q9', type: 'multi', q: 'Quels éléments font partie de Cost Management ? (Choisis 2 réponses)', choices: ['Cost analysis', 'Budgets', 'Azure Resource Mover', 'Les verrous (locks)'], answer: [0, 1], explain: 'Cost analysis et les budgets sont des fonctions de Cost Management. Azure Resource Mover change la région d’une ressource ; les verrous protègent contre la suppression ou la modification.' },
    { id: 'id-06-q10', type: 'yesno', q: 'Cotonou Fret suit ses dépenses Azure. Pour chaque énoncé, indique s’il est vrai.', statements: ['Azure Advisor applique automatiquement ses recommandations.', 'Un savings plan est plus flexible qu’une réservation.', 'Une VM arrêtée depuis son système d’exploitation (non désallouée) est encore facturée en calcul.'], answer: [false, true, true], explain: 'Advisor ne fait que recommander. Le savings plan couvre plusieurs services de calcul, la réservation une ressource précise. Pour cesser la facturation du calcul, il faut désallouer la VM.' }
  ]
};

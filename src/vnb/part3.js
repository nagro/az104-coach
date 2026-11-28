const { R, T, L, A, svg, B, S, M, Y, O, sec, fig, co, fc } = require('./lib');

// ---------- mo-01 ----------
const mo01svg1 = svg(700, 340, 'Plateforme de données Azure Monitor : sources, stockage, usages',
  B(10, 20, 150, 300, ['Sources'], 'box2') +
  T(85, 70, 'VMs (AMA)', 'ts tc') + T(85, 100, 'Ressources Azure', 'ts tc') + T(85, 130, 'Abonnement', 'ts tc') +
  T(85, 160, 'Applications', 'ts tc') + T(85, 190, 'Entra ID', 'ts tc') + T(85, 220, 'Hybride / on-prem', 'ts tc') +
  B(230, 40, 190, 110, ['Métriques', 'valeurs numériques, série', 'temporelle, quasi temps réel', 'rétention 93 jours'], 'mon') +
  B(230, 190, 190, 130, ['Journaux (logs)', 'Log Analytics workspace', 'requêtes KQL', 'rétention configurable'], 'mon') +
  B(500, 40, 190, 50, ['Alertes + action groups'], 'warn') +
  B(500, 110, 190, 50, ['Workbooks / dashboards'], 'box2') +
  B(500, 180, 190, 50, ['Insights : VM, Network'], 'box2') +
  B(500, 250, 190, 50, ['Export : Storage, Event Hub'], 'box2') +
  A(160, 100, 230, 95) + A(160, 200, 230, 250) +
  A(420, 95, 500, 65) + A(420, 95, 500, 135) + A(420, 250, 500, 65) + A(420, 250, 500, 205) + A(420, 260, 500, 275));

const mo01svg2 = svg(700, 260, 'Chaîne d’alerte : règle, alerte, règle de traitement, groupe d’actions',
  B(10, 90, 110, 70, ['Signal', 'métrique, log,', 'activity log'], 'mon') +
  A(120, 125, 150, 125) +
  B(150, 90, 120, 70, ['Alert rule', 'condition +', 'sévérité 0-4'], 'warn') +
  A(270, 125, 300, 125) +
  B(300, 90, 120, 70, ['Alert', 'Fired puis', 'Resolved'], 'ko') +
  A(420, 125, 450, 125) +
  B(450, 90, 120, 70, ['Alert processing', 'rule : suspendre', 'ou ajouter'], 'box2') +
  A(570, 125, 600, 125) +
  B(600, 90, 90, 70, ['Action', 'group'], 'ok') +
  T(645, 190, 'email, SMS, push, voix', 'ts tc') + T(645, 210, 'webhook, Logic App,', 'ts tc') + T(645, 230, 'Function, runbook, ITSM', 'ts tc') +
  T(300, 30, 'Règle de traitement : fenêtre de maintenance sans modifier la règle', 'ts tc') +
  A(510, 40, 510, 88));

const kql = [
  'Heartbeat\n| summarize LastSeen = max(TimeGenerated) by Computer\n| where LastSeen < ago(10m)',
  'Perf\n| where ObjectName == "Processor" and CounterName == "% Processor Time"\n| summarize avg(CounterValue) by bin(TimeGenerated, 5m), Computer\n| render timechart',
  'AzureActivity\n| where TimeGenerated > ago(24h) and OperationNameValue endswith "DELETE"\n| project TimeGenerated, Caller, ResourceGroup, OperationNameValue',
  'Event\n| where EventLevelName == "Error"\n| summarize Erreurs = count() by Source\n| top 5 by Erreurs desc',
  'AzureDiagnostics\n| where ResourceType == "NETWORKSECURITYGROUPS"\n| take 10'
];

const mo01 = {
  id: 'mo-01', title: 'Azure Monitor : métriques, logs et alertes', minutes: 35, domain: 'monitor',
  hook: 'Le tableau de bord d’une voiture affiche la vitesse et la température en direct (les métriques), tandis que le carnet d’entretien note chaque évènement avec date et détails (les logs). Azure Monitor réunit les deux, et ajoute le voyant rouge qui t’appelle quand ça chauffe (les alertes) avant que le moteur ne casse.',
  objectives: [
    'Distinguer métriques et logs, et savoir où ils sont stockés',
    'Configurer diagnostic settings, Log Analytics workspace, Azure Monitor Agent et data collection rules',
    'Écrire des requêtes KQL de base',
    'Créer des alertes (métrique, log, activity log), action groups et alert processing rules',
    'Situer VM Insights, Network Insights et workbooks'
  ],
  sections: [
    sec('Les deux données : métriques et logs',
      '<p><strong>Azure Monitor</strong> est la plateforme de collecte, d’analyse et d’action sur la télémétrie. Deux familles de données :</p><table><thead><tr><th></th><th>Métriques (metrics)</th><th>Journaux (logs)</th></tr></thead><tbody><tr><td>Nature</td><td>Valeurs numériques (CPU %, octets…)</td><td>Évènements textuels ou structurés</td></tr><tr><td>Stockage</td><td>Base de séries temporelles (Metrics Explorer)</td><td>Log Analytics workspace (tables)</td></tr><tr><td>Latence</td><td>Quasi temps réel, ~1 min</td><td>Quelques minutes</td></tr><tr><td>Rétention</td><td>93 jours</td><td>Configurable (30 jours par défaut)</td></tr><tr><td>Requête</td><td>Metrics Explorer</td><td>KQL</td></tr></tbody></table><p>Les <strong>métriques de plateforme</strong> des ressources Azure sont collectées automatiquement et gratuitement ; les logs demandent un <strong>diagnostic setting</strong> ou un agent.</p>'),
    sec('Activity log et diagnostic settings',
      '<ul><li><strong>Activity log</strong> : journal du <em>plan de contrôle</em> au niveau de l’abonnement (qui a créé/supprimé quoi, quand ; Service Health). Collecté automatiquement, conservé <strong>90 jours</strong>, gratuit à consulter.</li><li><strong>Resource logs</strong> (journaux de ressource) : activité interne d’une ressource (ex. lectures de blobs, règles NSG évaluées). <strong>Non collectés par défaut</strong>.</li><li><strong>Diagnostic settings</strong> : l’objet qui envoie métriques, resource logs et activity log vers <strong>Log Analytics</strong> (requêtes, alertes), <strong>Storage account</strong> (archivage pas cher) ou <strong>Event Hub</strong> (SIEM/outil tiers). Plusieurs destinations à la fois, jusqu’à 5 settings par ressource.</li></ul>'),
    co('trap', 'Piège d’examen : conserver l’activity log plus de 90 jours → <strong>diagnostic setting</strong> vers un Storage account ou un workspace. Archiver à moindre coût → Storage ; requêter / alerter → Log Analytics ; envoyer à un outil tiers → Event Hub.'),
    sec('Log Analytics workspace, Azure Monitor Agent, DCR',
      '<p>Un <strong>Log Analytics workspace</strong> est le référentiel de logs (région, rétention, contrôle d’accès). Pour récupérer des données <em>à l’intérieur</em> d’une VM (compteurs de performance, Syslog, journaux d’évènements Windows), on installe l’<strong>Azure Monitor Agent (AMA)</strong> ; l’ancien agent MMA/Log Analytics est retiré (août 2024). L’AMA ne collecte rien tout seul : une <strong>data collection rule (DCR)</strong> indique <em>quoi</em> collecter et <em>où</em> envoyer. Une DCR s’associe à plusieurs VMs ; une VM peut avoir plusieurs DCR. L’AMA utilise l’identité managée de la VM.</p>'),
    fig('Schéma : plateforme de données', mo01svg1, 'Sources, deux magasins (métriques et logs), puis alertes, workbooks, insights et exports.'),
    sec('KQL : les bases en 5 exemples',
      '<p>Le <strong>Kusto Query Language</strong> enchaîne des opérateurs avec le tube <code>|</code>. Opérateurs de base : <code>where</code> (filtrer), <code>project</code> (choisir des colonnes), <code>summarize</code> (agréger), <code>take</code>/<code>top</code>, <code>render</code> (graphique), <code>ago()</code> et <code>bin()</code> pour le temps.</p><h4>1. VMs qui ne répondent plus</h4><pre>' + kql[0] + '</pre><h4>2. CPU moyen par 5 minutes</h4><pre>' + kql[1] + '</pre><h4>3. Qui a supprimé des ressources en 24 h</h4><pre>' + kql[2] + '</pre><h4>4. Top 5 des sources d’erreurs Windows</h4><pre>' + kql[3] + '</pre><h4>5. Aperçu d’une table de diagnostic</h4><pre>' + kql[4] + '</pre>'),
    co('tip', 'KQL ne diffère pas de SQL de façon exotique : « table | where … | summarize … by … ». Au besoin, <code>take 10</code> pour découvrir une table.'),
    sec('Alertes : règle, action group, processing rule',
      '<ul><li><strong>Metric alert</strong> : seuil sur une métrique (CPU &gt; 80 % pendant 5 min), évaluation fréquente, la moins chère et la plus rapide.</li><li><strong>Log search alert</strong> : requête KQL sur un workspace (ex. plus de 5 erreurs en 10 min).</li><li><strong>Activity log alert</strong> : évènement du plan de contrôle (suppression d’une VM, Service Health).</li><li><strong>Action group</strong> : le « que faire » réutilisable : email, SMS, voix, notification push, webhook, Logic App, Azure Function, runbook Automation, connecteur ITSM.</li><li><strong>Alert processing rule</strong> (ex-action rules) : agit <em>après</em> le déclenchement : supprimer les notifications (fenêtre de maintenance), ajouter un action group sans modifier chaque règle.</li><li>Sévérité de 0 (Critical) à 4 (Verbose) ; état <em>Fired</em> puis <em>Resolved</em>.</li></ul>'),
    fig('Schéma : chaîne d’alerte', mo01svg2, 'Le signal déclenche une alerte, que la processing rule peut filtrer, puis l’action group notifie.'),
    co('trap', 'Piège d’examen : « ne pas être alerté pendant le week-end de maintenance, sans modifier les règles » → <strong>alert processing rule</strong> (suppression). Une alert rule définit la condition, un action group définit les actions ; l’action group ne contient pas de condition.'),
    sec('VM Insights, Network Insights, workbooks',
      '<ul><li><strong>VM Insights</strong> : performance (CPU, mémoire, disque, réseau) et carte des dépendances ; basé sur AMA (et agent de dépendances pour la carte).</li><li><strong>Network Insights</strong> : vue d’ensemble de la santé et des métriques de tes ressources réseau (Load Balancer, Application Gateway, VPN, etc.).</li><li><strong>Workbooks</strong> : rapports interactifs combinant requêtes et métriques ; <strong>dashboards</strong> du portail : vignettes épinglées.</li></ul>'),
    co('aws', 'Côté AWS : Azure Monitor Metrics ≈ <strong>CloudWatch Metrics</strong> ; Log Analytics ≈ <strong>CloudWatch Logs + Logs Insights</strong> ; alertes ≈ <strong>CloudWatch Alarms + SNS</strong> ; Activity log ≈ <strong>CloudTrail</strong> (management events).')
  ],
  awsBridge: 'CloudWatch Metrics ≈ Azure Monitor Metrics (Metrics Explorer) ; CloudWatch Logs + Logs Insights ≈ Log Analytics + KQL ; CloudWatch Alarms + SNS ≈ alert rules + action groups ; CloudTrail (évènements de gestion) ≈ Activity log ; CloudWatch Agent ≈ Azure Monitor Agent + DCR ; CloudWatch Dashboards ≈ dashboards / workbooks. Différences : sur Azure les logs de ressource ne sont pas collectés tant que tu n’as pas créé un diagnostic setting, et l’activity log est limité à 90 jours sans export.',
  keyPoints: [
    'Métriques : numériques, quasi temps réel, 93 jours ; logs : Log Analytics, KQL, rétention configurable.',
    'Activity log : plan de contrôle de l’abonnement, 90 jours ; resource logs : non collectés sans diagnostic setting.',
    'Diagnostic setting : destinations Log Analytics, Storage (archive), Event Hub (tiers).',
    'Azure Monitor Agent + data collection rule remplacent MMA ; la DCR dit quoi collecter et où envoyer.',
    'Alertes : metric, log search, activity log ; action group = actions ; alert processing rule = suppression ou ajout d’actions.',
    'KQL : table | where | summarize | project | render ; ago() et bin() pour le temps.',
    'VM Insights (performance + dépendances), Network Insights (santé réseau), workbooks (rapports).'
  ],
  glossary: [
    { term: 'Log Analytics workspace', def: 'Référentiel de logs Azure Monitor interrogeable en KQL, avec rétention et accès propres.' },
    { term: 'Diagnostic setting', def: 'Configuration qui envoie les métriques et logs d’une ressource vers workspace, storage ou Event Hub.' },
    { term: 'Azure Monitor Agent (AMA)', def: 'Agent unifié qui collecte des données d’une VM selon des DCR ; remplace MMA.' },
    { term: 'Data collection rule (DCR)', def: 'Règle qui définit les sources de données à collecter et les destinations.' },
    { term: 'KQL', def: 'Kusto Query Language : langage de requête en pipeline pour Log Analytics.' },
    { term: 'Action group', def: 'Ensemble réutilisable d’actions et de notifications déclenchées par une alerte.' },
    { term: 'Alert processing rule', def: 'Règle appliquée aux alertes déclenchées : suppression ou ajout d’actions.' }
  ],
  lab: {
    title: 'Superviser une VM : workspace, DCR, alerte et KQL',
    goal: 'Collecter des données d’une VM, interroger en KQL et déclencher une alerte (inspiré de LAB_11 Implement Monitoring).',
    cost: '~0,20 € si supprimé dans l’heure (VM + ingestion Log Analytics)',
    steps: [
      'Portail : créer une VM Windows ou Linux B-series.',
      'Créer un Log Analytics workspace (law-lab).',
      'VM > Insights > Enable avec le workspace : installe l’Azure Monitor Agent et crée la DCR.',
      'Activity log de l’abonnement : diagnostic setting vers law-lab.',
      'Logs du workspace : exécuter les requêtes Heartbeat et Perf de la leçon.',
      'Créer une action group (email), puis une metric alert « Percentage CPU > 80 % » sur la VM.',
      'Provoquer la charge (stress / boucle CPU) et observer l’alerte, puis créer une alert processing rule qui la supprime.'
    ],
    cli: 'az group create -n rg-vnb-mo01 -l westeurope\naz monitor log-analytics workspace create -g rg-vnb-mo01 -n law-lab\naz vm create -g rg-vnb-mo01 -n vm-mon --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz monitor action-group create -g rg-vnb-mo01 -n ag-mail --short-name agmail --action email admin admin@example.com\nVMID=$(az vm show -g rg-vnb-mo01 -n vm-mon --query id -o tsv)\naz monitor metrics alert create -g rg-vnb-mo01 -n cpu-high --scopes $VMID --condition "avg Percentage CPU > 80" --window-size 5m --evaluation-frequency 1m --action ag-mail\nWSID=$(az monitor log-analytics workspace show -g rg-vnb-mo01 -n law-lab --query id -o tsv)\naz monitor diagnostic-settings subscription create -n ds-act --workspace $WSID --logs \'[{"category":"Administrative","enabled":true}]\'',
    cleanup: 'az group delete -n rg-vnb-mo01 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_11-Implement_Monitoring.html'
  },
  links: [
    { t: 'Microsoft Learn — Vue d’ensemble d’Azure Monitor', u: 'https://learn.microsoft.com/fr-fr/azure/azure-monitor/fundamentals/overview' },
    { t: 'Microsoft Learn — Paramètres de diagnostic', u: 'https://learn.microsoft.com/fr-fr/azure/azure-monitor/data-collection/diagnostic-settings' },
    { t: 'Microsoft Learn — Alertes Azure Monitor', u: 'https://learn.microsoft.com/fr-fr/azure/azure-monitor/alerts/alerts-overview' },
    { t: 'Microsoft Learn — Requêtes Log Analytics (KQL)', u: 'https://learn.microsoft.com/fr-fr/azure/azure-monitor/logs/get-started-queries' }
  ],
  flashcards: [
    fc('Métriques : nature et rétention ?', 'Valeurs numériques, quasi temps réel, conservées 93 jours.'),
    fc('Où vont les logs d’Azure Monitor ?', 'Dans un Log Analytics workspace, interrogeable en KQL.'),
    fc('Activity log : contenu et durée ?', 'Opérations du plan de contrôle de l’abonnement ; 90 jours.'),
    fc('Comment conserver l’activity log plus de 90 jours ?', 'Diagnostic setting vers Storage ou Log Analytics.'),
    fc('Trois destinations d’un diagnostic setting ?', 'Log Analytics workspace, Storage account, Event Hub (et partenaires).'),
    fc('Les resource logs sont-ils collectés par défaut ?', 'Non, il faut un diagnostic setting.'),
    fc('Agent actuel de collecte VM ?', 'Azure Monitor Agent (AMA), configuré via une DCR ; MMA est retiré.'),
    fc('Rôle d’une data collection rule ?', 'Définir quoi collecter et vers quelle destination envoyer.'),
    fc('Opérateur KQL pour agréger ?', 'summarize (avec by et bin pour le temps).'),
    fc('Opérateur KQL pour choisir des colonnes ?', 'project.'),
    fc('3 types d’alertes ?', 'Metric, log search, activity log.'),
    fc('Action group vs alert processing rule ?', 'Action group : les actions. Processing rule : supprime ou ajoute des actions aux alertes déclenchées.')
  ],
  quiz: [
    S('mo-01-q1', 'Your company needs to retain the Azure activity log of a subscription for one year at the lowest cost, without querying it often. What should you do?',
      ['Create a diagnostic setting that sends the activity log to a storage account', 'Create a Log Analytics workspace with 365-day retention', 'Create an alert rule', 'Use Azure Advisor'], 0,
      'Le Storage account est l’archive la moins chère. Le workspace fonctionne mais coûte plus pour de l’archivage rarement consulté.'),
    S('mo-01-q2', 'You need to receive an email when the CPU of VM1 exceeds 80 percent for 5 minutes. The solution must be near real time and cost-efficient. Which alert type should you create?',
      ['Activity log alert', 'Log search alert', 'Metric alert', 'Service Health alert'], 2,
      'La metric alert est dédiée aux seuils sur métriques, rapide et économique. Les autres ciblent des logs ou des évènements.'),
    S('mo-01-q3', 'You must run a query on Syslog and Windows performance data collected from VMs. Which agent and configuration should you use?',
      ['Log Analytics agent (MMA) with a workspace key', 'Azure Monitor Agent with a data collection rule', 'Network Watcher extension', 'Azure Backup extension'], 1,
      'AMA + DCR est la solution actuelle ; MMA est retiré. Les autres extensions ne collectent pas ces données.'),
    S('mo-01-q4', 'You must suppress notifications for all alerts in a resource group during a Saturday maintenance window, without editing each alert rule. What should you create?',
      ['A new action group per rule', 'An alert processing rule', 'A diagnostic setting', 'A budget'], 1,
      'Une alert processing rule peut supprimer les notifications pour un périmètre et une plage horaire.'),
    S('mo-01-q5', 'Which KQL operator selects specific columns from a result set?',
      ['summarize', 'project', 'render', 'take'], 1,
      'project choisit les colonnes. summarize agrège, render trace un graphique, take limite le nombre de lignes.'),
    S('mo-01-q6', 'You want to see the performance and the dependency map of processes running on your VMs. Which feature should you use?',
      ['Network Insights', 'VM Insights', 'Azure Policy', 'Cost Management'], 1,
      'VM Insights fournit performance et carte des dépendances. Network Insights est pour les ressources réseau.'),
    M('mo-01-q7', 'Which TWO destinations can a diagnostic setting send resource logs to? (Choisis 2 réponses)',
      ['Log Analytics workspace', 'Azure Event Hubs', 'Azure Key Vault', 'Microsoft Entra ID', 'Azure DNS zone'], [0, 1],
      'Les destinations sont le workspace, le Storage et Event Hubs (et partenaires). Key Vault, Entra ID et DNS ne sont pas des destinations.'),
    M('mo-01-q8', 'Which TWO actions can an action group perform when an alert fires? (Choisis 2 réponses)',
      ['Send an email or SMS', 'Run an Azure Function or Logic App', 'Change the alert threshold', 'Resize the VM automatically without any configured action', 'Delete the workspace'], [0, 1],
      'Email/SMS et Function/Logic App sont des types d’actions. Un action group ne modifie pas la règle et ne fait rien sans action configurée.'),
    Y('mo-01-q9', 'Your company uses Azure Monitor. Statements:',
      ['Platform metrics are retained for 93 days.', 'Resource logs are collected to Log Analytics by default.', 'The activity log records control-plane operations on the subscription.'],
      [true, false, true],
      'Les métriques sont gardées 93 jours ; les resource logs demandent un diagnostic setting ; l’activity log trace le plan de contrôle.')
  ]
};

// ---------- mo-02 ----------
const mo02svg1 = svg(700, 300, 'Recovery Services vault et Backup vault : quels workloads',
  B(10, 10, 330, 40, ['Recovery Services vault'], 'mon') +
  T(175, 78, 'Azure VMs', 't tc') + T(175, 104, 'Azure Files (partages)', 't tc') + T(175, 130, 'SQL Server / SAP HANA dans une VM', 't tc') +
  T(175, 156, 'MARS agent (fichiers on-prem)', 't tc') + T(175, 182, 'DPM / Azure Backup Server', 't tc') +
  T(175, 215, 'Aussi : Site Recovery (réplication)', 'ts tc') +
  R(10, 60, 330, 170, 'dash') +
  B(360, 10, 330, 40, ['Backup vault'], 'mon') +
  T(525, 78, 'Azure Disks', 't tc') + T(525, 104, 'Azure Blobs', 't tc') + T(525, 130, 'PostgreSQL (flexible server)', 't tc') +
  T(525, 156, 'AKS', 't tc') +
  R(360, 60, 330, 170, 'dash') +
  T(350, 262, 'Même région que la ressource à protéger ; redondance choisie avant la 1re sauvegarde', 'ts tc') +
  T(350, 284, 'Blobs et disques : modèle de sauvegarde différent (Backup vault)', 'ts tc'));

const mo02svg2 = svg(700, 300, 'Sauvegarde de VM : snapshot, transfert vers le coffre, restauration',
  B(10, 110, 110, 80, ['VM Azure', 'disques'], 'cp') +
  A(120, 150, 170, 150) +
  B(170, 100, 130, 100, ['Policy', 'fréquence', 'rétention', 'heure'], 'warn') +
  A(300, 150, 350, 150) +
  B(350, 70, 140, 70, ['1. Snapshot', 'instant restore', '(1 à 5 jours)'], 'box2') +
  B(350, 160, 140, 70, ['2. Transfert', 'vers le coffre', '(point de récup.)'], 'mon') +
  A(420, 140, 420, 160) +
  A(490, 195, 530, 195) +
  R(530, 20, 160, 260, 'box') + T(610, 42, 'Restaurer', 't tb tc') +
  B(545, 55, 130, 44, ['VM complète'], 'ok') +
  B(545, 108, 130, 44, ['Disques seuls'], 'ok') +
  B(545, 161, 130, 44, ['Fichiers (script)'], 'ok') +
  B(545, 214, 130, 52, ['Autre région', '(cross-region)'], 'ok'));

const mo02 = {
  id: 'mo-02', title: 'Sauvegarde et restauration', minutes: 32, domain: 'monitor',
  hook: 'Sauvegarder, c’est photographier tes documents importants et ranger les photos dans un coffre dans une autre ville. La corbeille (soft delete), c’est le tiroir où tes photos restent 14 jours si quelqu’un les jette par erreur ou par malveillance. Le coffre doit être choisi avant la première photo : après, impossible de changer sa nature.',
  objectives: [
    'Choisir entre Recovery Services vault et Backup vault selon le workload',
    'Définir une backup policy (fréquence, rétention) et comprendre le cycle snapshot → coffre',
    'Restaurer une VM (complète, disques, fichiers) et sauvegarder un partage Azure Files',
    'Expliquer soft delete, redondance du coffre et cross-region restore',
    'Situer reports, alertes et agent MARS'
  ],
  sections: [
    sec('Deux types de coffres',
      '<p>Azure Backup stocke les sauvegardes dans un <strong>coffre</strong>. Deux types existent selon le workload :</p><ul><li><strong>Recovery Services vault</strong> : <strong>Azure VMs</strong>, <strong>Azure Files</strong>, SQL Server et SAP HANA dans des VMs, agent <strong>MARS</strong> (fichiers/dossiers on-prem), DPM / Azure Backup Server. Sert aussi à Azure Site Recovery.</li><li><strong>Backup vault</strong> : workloads plus récents : <strong>Azure Disks</strong>, <strong>Azure Blobs</strong>, <strong>PostgreSQL</strong>, <strong>AKS</strong>…</li></ul><p>Le coffre doit être dans la <strong>même région</strong> que la ressource à protéger. Une VM ne peut être protégée que par un seul coffre.</p>'),
    fig('Schéma : quel coffre pour quel workload', mo02svg1, 'Recovery Services vault pour VMs et Files ; Backup vault pour disques, blobs et PostgreSQL.'),
    co('trap', 'Piège d’examen : « sauvegarder une VM ou un partage Azure Files » → <strong>Recovery Services vault</strong> (pas Backup vault). Le coffre doit être dans la région de la VM.'),
    sec('Backup policy et sauvegarde de VM',
      '<p>Une <strong>backup policy</strong> décrit la <strong>fréquence</strong> (quotidienne, hebdomadaire ; la politique <em>Enhanced</em> permet plusieurs sauvegardes par jour) et la <strong>rétention</strong> (jours, semaines, mois, années). Mécanisme pour une VM :</p><ol><li>L’extension de sauvegarde est installée sur la VM à la première sauvegarde.</li><li>Un <strong>snapshot</strong> des disques est pris (restauration instantanée, conservé de 1 à 5 jours).</li><li>Les données sont <strong>transférées vers le coffre</strong> (la 1re sauvegarde est complète, les suivantes incrémentielles) : un <strong>point de récupération</strong> existe.</li></ol><p><strong>Restauration</strong> :</p><ul><li><strong>Créer une nouvelle VM</strong> (non destructif, recommandé pour tester).</li><li><strong>Restaurer les disques</strong> (puis recréer ou attacher à la VM).</li><li><strong>Remplacer les disques existants</strong> de la VM.</li><li><strong>Restauration de fichiers</strong> : un script monte le point de récupération comme lecteur sur la machine d’où tu lances, pour copier des fichiers.</li></ul>'),
    fig('Schéma : cycle de sauvegarde', mo02svg2, 'Policy → snapshot → coffre → options de restauration.'),
    co('tip', 'Un simple fichier supprimé ? Utilise la <strong>restauration de fichiers</strong>, pas la restauration d’une VM complète : moins d’effort et sans interruption.'),
    sec('Azure Files, soft delete, redondance',
      '<ul><li><strong>Azure Files</strong> : sauvegarde d’un partage (comme file share) dans un Recovery Services vault, basée sur des <strong>snapshots de partage</strong>, avec restauration complète du partage ou d’éléments précis.</li><li><strong>Soft delete</strong> : activé par défaut. Les données de sauvegarde supprimées restent récupérables <strong>14 jours</strong> par défaut sans coût (rétention configurable de 14 à 180 jours ; au-delà de 14 jours, les jours supplémentaires sont facturés). Dans les régions publiques Azure, le soft delete est imposé (« secure by default ») et ne peut plus être désactivé ; il s’applique aussi aux Backup vaults. Protège contre la suppression accidentelle ou malveillante.</li><li><strong>Redondance du coffre</strong> : LRS, ZRS ou GRS (défaut GRS), à choisir <strong>avant la première sauvegarde</strong> : impossible à changer ensuite une fois qu’un élément est protégé.</li><li><strong>Cross-region restore (CRR)</strong> : restaurer dans la région jumelée ; nécessite un coffre <strong>GRS</strong> avec CRR activé.</li></ul>'),
    co('trap', 'Piège d’examen : la redondance du coffre ne peut pas être modifiée après la première sauvegarde. Pour restaurer dans une autre région, il faut un coffre GRS avec cross-region restore.'),
    sec('Rapports, alertes et agent MARS',
      '<ul><li><strong>Alertes</strong> : alertes intégrées (échec de sauvegarde ou de restauration, etc.) basées sur Azure Monitor avec action groups.</li><li><strong>Backup reports</strong> : tableaux de bord sur Log Analytics (diagnostic settings du coffre) pour suivre tâches, usage et conformité ; la vue centralisée est le Business Continuity Center.</li><li><strong>Agent MARS</strong> (Microsoft Azure Recovery Services) : installé sur un serveur Windows pour sauvegarder fichiers, dossiers et état du système vers le coffre, en particulier hors Azure.</li><li>Arrêter la sauvegarde : conserver les données ou les supprimer (soumis au soft delete).</li></ul>'),
    co('aws', 'Côté AWS : Recovery Services vault ≈ <strong>AWS Backup vault</strong> ; backup policy ≈ <strong>backup plan</strong> ; soft delete ≈ <strong>Vault Lock / delete protection</strong> (approximation) ; restauration inter-régions ≈ <strong>cross-region copy</strong>.')
  ],
  awsBridge: 'AWS Backup (backup vault + backup plan + backup selection) ≈ Azure Backup (Recovery Services ou Backup vault + backup policy). Différences : sur Azure le type de coffre dépend du workload ; un snapshot EBS correspond au snapshot instantané de la VM suivi d’un transfert vers le coffre ; la copie inter-régions AWS ≈ cross-region restore (coffre GRS). Le soft delete d’Azure Backup est actif par défaut pendant 14 jours, alors que Vault Lock AWS est une option.',
  keyPoints: [
    'Recovery Services vault : VMs, Azure Files, SQL/SAP HANA dans VM, MARS, DPM/MABS ; Backup vault : disques, blobs, PostgreSQL, AKS.',
    'Le coffre est dans la même région que la ressource ; une VM = un coffre.',
    'Backup policy = fréquence + rétention ; VM : snapshot (instant restore 1-5 j) puis transfert vers le coffre.',
    'Restauration de VM : nouvelle VM, disques, remplacement ; fichiers via script ; Azure Files par snapshots de partage.',
    'Soft delete activé par défaut, 14 jours ; redondance LRS/ZRS/GRS à choisir avant la 1re sauvegarde.',
    'Cross-region restore : coffre GRS + CRR activé ; alertes et rapports via Azure Monitor / Log Analytics.',
    'Agent MARS : fichiers et dossiers de serveurs Windows (surtout on-prem) vers le coffre.'
  ],
  glossary: [
    { term: 'Recovery Services vault', def: 'Coffre Azure pour sauvegardes de VM, Files, SQL/SAP HANA, MARS, DPM et pour Site Recovery.' },
    { term: 'Backup vault', def: 'Coffre pour workloads récents : disques, blobs, PostgreSQL, AKS.' },
    { term: 'Backup policy', def: 'Définition de la fréquence et de la rétention des sauvegardes.' },
    { term: 'Recovery point', def: 'Instantané restaurable d’une ressource sauvegardée.' },
    { term: 'Soft delete', def: 'Conservation des sauvegardes supprimées pendant 14 jours (au moins) pour récupération.' },
    { term: 'Cross-region restore', def: 'Restauration dans la région jumelée à partir d’un coffre GRS.' },
    { term: 'MARS agent', def: 'Agent Windows pour sauvegarder fichiers, dossiers et état système vers Azure.' }
  ],
  lab: {
    title: 'Sauvegarder et restaurer une VM et un partage Azure Files',
    goal: 'Créer un coffre, protéger une VM et un partage, déclencher une sauvegarde et restaurer des fichiers (inspiré de LAB_10 Implement Data Protection).',
    cost: '~0,30 € si supprimé dans la journée (VM + stockage de sauvegarde)',
    steps: [
      'Portail : créer un Recovery Services vault (rsv-lab) dans la région de la VM ; vérifier Properties > Backup configuration (redondance) AVANT de protéger.',
      'Créer une VM Windows ou Linux et activer la sauvegarde avec la policy par défaut.',
      'Lancer « Back up now » (sauvegarde à la demande) et attendre le point de récupération.',
      'Restaurer : File Recovery (télécharger le script, monter le disque) ; puis « Create new VM » en option.',
      'Créer un Storage account avec un partage Azure Files, activer la sauvegarde du partage dans le même coffre.',
      'Supprimer un fichier du partage et le restaurer depuis le snapshot.',
      'Avant le nettoyage : arrêter la protection et supprimer les données de sauvegarde, car le soft delete retient le coffre.'
    ],
    cli: 'az group create -n rg-vnb-mo02 -l westeurope\naz backup vault create -g rg-vnb-mo02 -n rsv-lab -l westeurope\naz backup vault backup-properties set -g rg-vnb-mo02 -n rsv-lab --backup-storage-redundancy LocallyRedundant\naz vm create -g rg-vnb-mo02 -n vm-bkp --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz backup protection enable-for-vm -g rg-vnb-mo02 --vault-name rsv-lab --vm vm-bkp --policy-name DefaultPolicy\naz backup protection backup-now -g rg-vnb-mo02 --vault-name rsv-lab --container-name vm-bkp --item-name vm-bkp --backup-management-type AzureIaasVM --retain-until 01-01-2030\naz backup recoverypoint list -g rg-vnb-mo02 --vault-name rsv-lab --container-name vm-bkp --item-name vm-bkp --backup-management-type AzureIaasVM -o table',
    cleanup: 'az backup protection disable -g rg-vnb-mo02 --vault-name rsv-lab --container-name vm-bkp --item-name vm-bkp --backup-management-type AzureIaasVM --delete-backup-data true --yes\naz backup vault backup-properties set -g rg-vnb-mo02 -n rsv-lab --soft-delete-feature-state Disable\naz group delete -n rg-vnb-mo02 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_10-Implement_Data_Protection.html'
  },
  links: [
    { t: 'Microsoft Learn — Vue d’ensemble des coffres Recovery Services', u: 'https://learn.microsoft.com/fr-fr/azure/backup/backup-azure-recovery-services-vault-overview' },
    { t: 'Microsoft Learn — Architecture de la sauvegarde de VM Azure', u: 'https://learn.microsoft.com/fr-fr/azure/backup/backup-azure-vms-introduction' },
    { t: 'Microsoft Learn — Soft delete pour Azure Backup', u: 'https://learn.microsoft.com/fr-fr/azure/backup/secure-by-default' }
  ],
  flashcards: [
    fc('Quel coffre pour une VM Azure ?', 'Recovery Services vault.'),
    fc('Quel coffre pour Azure Disks et Blobs ?', 'Backup vault.'),
    fc('Quel coffre pour Azure Files ?', 'Recovery Services vault.'),
    fc('Où doit être le coffre par rapport à la VM ?', 'Dans la même région.'),
    fc('Que contient une backup policy ?', 'Fréquence (planning) et rétention des points de récupération.'),
    fc('Étapes d’une sauvegarde de VM ?', 'Snapshot (instant restore), puis transfert vers le coffre.'),
    fc('Durée de l’instant restore ?', 'Snapshot conservé de 1 à 5 jours.'),
    fc('Options de restauration d’une VM ?', 'Nouvelle VM, restaurer les disques, remplacer les disques, restauration de fichiers.'),
    fc('Durée du soft delete par défaut ?', '14 jours, activé par défaut, sans coût.'),
    fc('Quand choisir la redondance du coffre ?', 'Avant la première sauvegarde ; ensuite elle est verrouillée.'),
    fc('Pré-requis du cross-region restore ?', 'Coffre GRS avec cross-region restore activé.'),
    fc('À quoi sert l’agent MARS ?', 'Sauvegarder fichiers, dossiers et état système de serveurs Windows vers Azure.')
  ],
  quiz: [
    S('mo-02-q1', 'Your company needs to back up an Azure VM and an Azure Files share. Which resource should you create?',
      ['A Backup vault', 'A Recovery Services vault', 'A storage account with a lifecycle policy', 'An Azure Site Recovery plan'], 1,
      'VMs et Azure Files sont protégés par un Recovery Services vault. Backup vault cible disques/blobs/PostgreSQL ; lifecycle et recovery plan ne sont pas des sauvegardes.'),
    S('mo-02-q2', 'You back up VM1 in West Europe. You need to create the vault. In which region must it be created?',
      ['Any region', 'The region paired with West Europe', 'West Europe', 'The region closest to your users'], 2,
      'Le coffre doit se trouver dans la même région que la VM.'),
    S('mo-02-q3', 'A user deleted a single file on VM1. You must recover it with minimal effort and without disrupting VM1. What should you use?',
      ['Create a new VM from the recovery point', 'Replace the existing disks', 'File recovery from the recovery point', 'Failover with Azure Site Recovery'], 2,
      'La restauration de fichiers monte le point de récupération pour copier le fichier. Les autres options sont lourdes ou perturbent la VM.'),
    S('mo-02-q4', 'You must be able to restore backups in the paired region when the primary region is unavailable. What should you configure on the Recovery Services vault?',
      ['LRS redundancy', 'GRS redundancy and cross-region restore', 'ZRS redundancy only', 'Soft delete'], 1,
      'CRR exige GRS. LRS et ZRS restent dans une région ; soft delete ne protège pas d’une panne régionale.'),
    S('mo-02-q5', 'You created a vault and protected VM1. You now need to change the vault from GRS to LRS. What is the outcome?',
      ['You can change it at any time', 'It is blocked once an item is protected', 'It requires a support ticket and a new vault', 'It requires disabling soft delete'], 1,
      'La redondance ne peut plus changer après la première sauvegarde. Il faut un nouveau coffre.'),
    S('mo-02-q6', 'An administrator deleted backup data by mistake. Soft delete is enabled with default settings. What is the retention for recovering it?',
      ['1 day', '14 days', '90 days', 'No recovery is possible'], 1,
      'Le soft delete par défaut conserve 14 jours.'),
    M('mo-02-q7', 'Which TWO workloads are protected by a Recovery Services vault? (Choisis 2 réponses)',
      ['Azure VMs', 'Azure Files shares', 'Azure Blobs', 'Azure Disks', 'AKS clusters'], [0, 1],
      'VMs et Azure Files : Recovery Services vault. Blobs, disques et AKS : Backup vault.'),
    Y('mo-02-q8', 'You have a Recovery Services vault named rsv1 protecting VM1. Statements:',
      ['A backup of VM1 first takes a snapshot, then transfers data to the vault.', 'You can restore VM1 data to a new VM.', 'The Azure Backup agent MARS is required to back up an Azure VM.'],
      [true, true, false],
      'La sauvegarde VM = snapshot puis transfert ; une restauration en nouvelle VM est possible ; MARS est pour fichiers/dossiers, pas pour la VM Azure.'),
    O('mo-02-q9', 'Dans quel ordre mets-tu en place la sauvegarde d’une VM ?',
      ['Créer le Recovery Services vault dans la région de la VM', 'Vérifier ou choisir la redondance du coffre', 'Choisir ou créer la backup policy et activer la sauvegarde de la VM', 'Lancer la sauvegarde à la demande et vérifier le point de récupération'],
      'On crée le coffre, on choisit sa redondance avant toute protection, on associe la policy à la VM puis on contrôle le premier point de récupération.')
  ]
};

module.exports = [mo01, mo02];

const { R, T, L, A, svg, B, S, M, Y, O, sec, fig, co, fc } = require('./lib');

// ---------- mo-03 ----------
const mo03svg1 = svg(700, 320, 'Azure Site Recovery : réplication de VM entre deux régions',
  R(10, 40, 290, 250, 'net') + T(155, 62, 'Région source : West Europe', 't tb tc') +
  B(30, 80, 120, 60, ['VM1', 'disques en prod'], 'cp') +
  B(160, 80, 120, 60, ['VM2', 'disques en prod'], 'cp') +
  B(30, 170, 250, 50, ['Storage cache (source)', 'mobility service sur la VM'], 'box2') +
  B(30, 235, 250, 40, ['Recovery Services vault (région cible)'], 'mon') +
  R(400, 40, 290, 250, 'net') + T(545, 62, 'Région cible : North Europe', 't tb tc') +
  B(420, 80, 120, 60, ['VM1 (arrêtée)', 'créée au failover'], 'dash') +
  B(550, 80, 120, 60, ['VM2 (arrêtée)', 'créée au failover'], 'dash') +
  B(420, 170, 250, 50, ['Disques répliqués', 'points de récupération'], 'st') +
  B(420, 235, 250, 40, ['VNet cible + groupe de ressources'], 'box2') +
  A(280, 195, 420, 195) +
  T(350, 185, 'réplication continue', 'ts tc') +
  T(350, 30, 'RPO : perte de données tolérée   |   RTO : temps de reprise', 'ts tc'));

const mo03svg2 = svg(700, 280, 'Cycle de vie d’un failover : test, failover, commit, re-protect, failback',
  B(10, 20, 150, 50, ['Réplication', 'activée'], 'box2') +
  A(160, 45, 195, 45) +
  B(195, 20, 150, 50, ['Test failover', 'réseau isolé'], 'ok') +
  A(345, 45, 380, 45) +
  B(380, 20, 150, 50, ['Failover', 'vers la cible'], 'ko') +
  A(530, 45, 565, 45) +
  B(565, 20, 125, 50, ['Commit', '(valider)'], 'warn') +
  A(627, 70, 627, 110) +
  B(565, 110, 125, 50, ['Re-protect', '(sens inversé)'], 'mon') +
  A(565, 135, 530, 135) +
  B(380, 110, 150, 50, ['Failback', 'retour région source'], 'box2') +
  A(455, 160, 455, 200) +
  B(300, 200, 310, 50, ['Re-protect à nouveau', 'puis protection d’origine rétablie'], 'mon') +
  T(100, 160, 'Recovery plan : ordre,', 'ts tc') + T(100, 178, 'scripts, pauses manuelles', 'ts tc'));

const mo03 = {
  id: 'mo-03', title: 'Azure Site Recovery', minutes: 28, domain: 'monitor',
  hook: 'Le bureau principal prend feu. Le plan de sauvegarde (Backup), c’est les archives dans un coffre : tu pourras tout reconstruire, mais ça prend du temps. Le plan de reprise (Site Recovery), c’est un deuxième bureau équipé dans une autre ville, avec les dossiers à jour toutes les 5 minutes : tu changes d’adresse et tu continues à travailler. On répète l’évacuation avec un exercice d’incendie qui ne dérange personne : le test failover.',
  objectives: [
    'Expliquer la réplication de VM Azure vers une autre région',
    'Définir RPO et RTO',
    'Décrire recovery plans, test failover, failover, commit, re-protect et failback',
    'Différencier Azure Backup et Azure Site Recovery'
  ],
  sections: [
    sec('Pourquoi Site Recovery (BCDR)',
      '<p><strong>Azure Site Recovery (ASR)</strong> est le service de <strong>reprise après sinistre</strong> (DR) d’Azure Backup & Site Recovery (BCDR). Il réplique en continu des VMs vers un autre emplacement pour que tu puisses <strong>basculer</strong> (failover) si la région source tombe. Scénarios : <strong>VM Azure → autre région Azure</strong> (le sujet de l’examen), VMware / physique / Hyper-V → Azure.</p><ul><li><strong>RPO</strong> (Recovery Point Objective) : quantité de données qu’on accepte de perdre, mesurée en temps (ex. 5 minutes). Il dépend de la fréquence des points de récupération.</li><li><strong>RTO</strong> (Recovery Time Objective) : durée maximale acceptable entre la panne et la reprise.</li></ul>'),
    sec('Comment ça marche : VM Azure vers autre région',
      '<ol><li>Tu crées (ou utilises) un <strong>Recovery Services vault</strong> dans la <strong>région cible</strong>.</li><li>Tu actives la réplication pour la VM : région cible, groupe de ressources, <strong>VNet cible</strong>, compte de stockage cache, <strong>replication policy</strong> (rétention des points de récupération, fréquence des instantanés cohérents applicatifs).</li><li>L’extension <strong>Mobility service</strong> est installée sur la VM et envoie les écritures vers le stockage cache, puis vers les disques répliqués de la région cible. Les VMs cibles <strong>n’existent pas</strong> (pas de coût de calcul) tant que tu ne fais pas de failover.</li><li>Des <strong>points de récupération</strong> crash-consistent (environ toutes les 5 minutes) et app-consistent (planifiés) sont créés.</li></ol>'),
    fig('Schéma : réplication région à région', mo03svg1, 'Le vault est dans la région cible ; les VMs cibles sont créées seulement au failover.'),
    sec('Cycle de vie : test, failover, commit, re-protect, failback',
      '<ul><li><strong>Test failover</strong> : crée des VMs dans la région cible, dans un <strong>réseau isolé</strong>, pour valider le plan de reprise. <strong>Aucun impact</strong> sur la production ni sur la réplication ; à nettoyer ensuite (cleanup test failover).</li><li><strong>Failover</strong> : bascule réelle : choisis un point de récupération (le plus récent, traité, ou personnalisé) ; les VMs cibles démarrent.</li><li><strong>Commit</strong> : valide le failover ; les autres points de récupération sont supprimés.</li><li><strong>Re-protect</strong> : réplication <strong>inversée</strong> (cible → source) pour protéger la VM dans sa nouvelle région.</li><li><strong>Failback</strong> : failover dans l’autre sens vers la région d’origine quand elle est rétablie, puis re-protect pour restaurer la protection initiale.</li></ul><h4>Recovery plan</h4><p>Un <strong>recovery plan</strong> regroupe plusieurs VMs en <strong>groupes ordonnés</strong> (base de données d’abord, puis application, puis web), avec <strong>scripts</strong> (runbooks Azure Automation) et <strong>actions manuelles</strong>. Test failover et failover se lancent sur le plan entier.</p>'),
    fig('Schéma : cycle de vie', mo03svg2, 'Test (sans impact), failover, commit, puis re-protect et failback.'),
    co('trap', 'Piège d’examen : la répétition du plan de reprise sans impact sur la production = <strong>test failover</strong>. Après un vrai failover, pour rétablir la réplication dans l’autre sens il faut <strong>re-protect</strong>, et pour revenir sur la région d’origine on fait un <strong>failback</strong>. Le vault ASR se place dans la <strong>région cible</strong>.'),
    sec('Backup vs Site Recovery',
      '<table><thead><tr><th></th><th>Azure Backup</th><th>Azure Site Recovery</th></tr></thead><tbody><tr><td>But</td><td>Récupérer des données (erreur, ransomware, suppression)</td><td>Continuité d’activité : relancer les VMs dans une autre région</td></tr><tr><td>Mécanisme</td><td>Points de récupération périodiques dans un coffre</td><td>Réplication continue des disques</td></tr><tr><td>Reprise</td><td>Restauration : heures</td><td>Failover : minutes</td></tr><tr><td>Perte de données</td><td>RPO de plusieurs heures (planning)</td><td>RPO de quelques minutes</td></tr><tr><td>Rétention</td><td>Jours à années</td><td>Courte (24 h par défaut)</td></tr></tbody></table><p>Ils sont <strong>complémentaires</strong> : une VM est souvent protégée par les deux.</p>'),
    co('tip', 'Question type : « une application critique doit redémarrer dans une autre région en cas de panne régionale » → Site Recovery. « Récupérer un fichier d’il y a 3 semaines » → Backup.'),
    co('aws', 'Côté AWS : Azure Site Recovery ≈ <strong>AWS Elastic Disaster Recovery (DRS)</strong> ; recovery plan ≈ plan de reprise orchestré (Step Functions / DRS launch settings) ; test failover ≈ drill de DRS.')
  ],
  awsBridge: 'Azure Site Recovery ≈ AWS Elastic Disaster Recovery (réplication continue au niveau bloc, serveurs de réplication, lancement d’instances de reprise). Un test failover correspond à un drill DRS. Azure Backup ≈ AWS Backup : sauvegarde périodique pour récupérer des données, pas pour la reprise rapide. Différence : ASR s’active par VM dans le portail et gère le re-protect/failback ; le recovery plan sert à ordonner l’allumage.',
  keyPoints: [
    'ASR réplique des VMs Azure vers une autre région ; le vault est dans la région cible ; les VMs cibles n’existent qu’après un failover.',
    'RPO : données perdues acceptables ; RTO : temps de reprise acceptable.',
    'Test failover : réseau isolé, aucun impact sur la prod ; à nettoyer ensuite.',
    'Failover → commit → re-protect → failback (puis re-protect).',
    'Recovery plan : groupes ordonnés, scripts d’automation, actions manuelles.',
    'Backup récupère des données dans le temps ; Site Recovery relance les services ailleurs : complémentaires.'
  ],
  glossary: [
    { term: 'RPO', def: 'Recovery Point Objective : perte de données maximale acceptable, exprimée en temps.' },
    { term: 'RTO', def: 'Recovery Time Objective : durée maximale acceptable pour restaurer le service.' },
    { term: 'Failover', def: 'Bascule des VMs répliquées vers la région cible.' },
    { term: 'Re-protect', def: 'Inversion du sens de la réplication après un failover.' },
    { term: 'Failback', def: 'Retour vers la région d’origine après rétablissement de la source.' },
    { term: 'Recovery plan', def: 'Séquence ordonnée de groupes de VMs avec scripts et actions manuelles pour un failover.' }
  ],
  lab: {
    title: 'Répliquer une VM et faire un test failover',
    goal: 'Activer la réplication d’une VM vers une autre région et exécuter un test failover (inspiré de LAB_10 Implement Data Protection, volet Site Recovery).',
    cost: '~1 à 2 € si nettoyé dans la journée (réplication et stockage ; tarif par instance protégée)',
    steps: [
      'Portail : créer une VM (West Europe).',
      'Portail : VM > Operations > Disaster recovery. Choisir la région cible (North Europe) ; accepter ou ajuster les valeurs par défaut (vault, VNet cible).',
      'Surveiller l’état de la réplication (Replicated items) jusqu’à « Protected ».',
      'Lancer un Test failover (point de récupération le plus récent), choisir un VNet de test isolé.',
      'Vérifier que la VM de test existe dans la région cible, puis « Cleanup test failover ».',
      'Optionnel : créer un recovery plan avec un groupe contenant la VM.',
      'Désactiver la réplication pour nettoyer.'
    ],
    cli: '# Le parcours détaillé se fait surtout au portail (ASR a peu de commandes az).\naz group create -n rg-vnb-mo03 -l westeurope\naz vm create -g rg-vnb-mo03 -n vm-dr --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz group create -n rg-vnb-mo03-dr -l northeurope\naz backup vault create -g rg-vnb-mo03-dr -n rsv-asr -l northeurope\naz vm show -g rg-vnb-mo03 -n vm-dr --query "{id:id, location:location}"\n# Puis portail : VM > Disaster recovery > cible North Europe > vault rsv-asr',
    cleanup: 'Portail : Replicated items > Disable replication, puis\naz group delete -n rg-vnb-mo03 --yes --no-wait\naz group delete -n rg-vnb-mo03-dr --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_10-Implement_Data_Protection.html'
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce qu’Azure Site Recovery ?', u: 'https://learn.microsoft.com/fr-fr/azure/site-recovery/site-recovery-overview' },
    { t: 'Microsoft Learn — Architecture Azure à Azure', u: 'https://learn.microsoft.com/fr-fr/azure/site-recovery/azure-to-azure-architecture' },
    { t: 'Microsoft Learn — Plans de récupération', u: 'https://learn.microsoft.com/fr-fr/azure/site-recovery/recovery-plan-overview' }
  ],
  flashcards: [
    fc('Que fait Azure Site Recovery ?', 'Réplique des VMs vers une autre région pour pouvoir y basculer en cas de panne.'),
    fc('RPO ?', 'Perte de données maximale acceptable, en temps.'),
    fc('RTO ?', 'Durée maximale acceptable pour rétablir le service.'),
    fc('Où placer le Recovery Services vault pour ASR VM Azure ?', 'Dans la région cible.'),
    fc('Les VMs de la région cible existent-elles pendant la réplication ?', 'Non, elles sont créées au failover ; seuls les disques répliqués existent.'),
    fc('Qu’est-ce qu’un test failover ?', 'Exercice dans un réseau isolé, sans impact sur la prod ni la réplication.'),
    fc('Rôle du commit ?', 'Valider le failover ; les autres points de récupération sont supprimés.'),
    fc('Re-protect ?', 'Inverser la réplication (cible → source) après un failover.'),
    fc('Failback ?', 'Retour vers la région d’origine, suivi d’un re-protect.'),
    fc('Recovery plan ?', 'Groupes ordonnés de VMs avec scripts et actions manuelles.'),
    fc('Backup vs ASR : lequel pour une panne régionale ?', 'Site Recovery ; Backup sert à récupérer des données.'),
    fc('Équivalent AWS d’ASR ?', 'AWS Elastic Disaster Recovery.')
  ],
  quiz: [
    S('mo-03-q1', 'Your company runs a critical application on Azure VMs in West Europe. You need to be able to start the VMs in North Europe within minutes during a regional outage, with minimal data loss. What should you use?',
      ['Azure Backup with GRS', 'Azure Site Recovery', 'Availability sets', 'VM snapshots'], 1,
      'ASR réplique en continu et permet un failover rapide. Backup restaure plus lentement ; availability set protège dans un datacenter, pas la région.'),
    S('mo-03-q2', 'You enable Azure Site Recovery for VMs from West Europe to North Europe. In which region should you create the Recovery Services vault?',
      ['West Europe', 'North Europe', 'Any region', 'Both regions'], 1,
      'Le vault ASR est dans la région cible.'),
    S('mo-03-q3', 'You need to validate your disaster recovery plan without affecting production workloads or ongoing replication. What should you run?',
      ['Failover', 'Commit', 'Test failover', 'Failback'], 2,
      'Le test failover utilise un réseau isolé et ne perturbe rien. Les autres sont des opérations réelles.'),
    S('mo-03-q4', 'After a failover to the secondary region, you want the VMs to be protected by replication back to the primary region. What should you do?',
      ['Re-protect', 'Test failover', 'Delete the vault', 'Create a new replication policy'], 0,
      'Re-protect inverse le sens de la réplication. Le test failover et une nouvelle policy ne rétablissent pas la réplication.'),
    S('mo-03-q5', 'You need to ensure database VMs start before application VMs during a failover, and run a script after boot. What should you create?',
      ['A recovery plan', 'An availability set', 'A scale set', 'An alert processing rule'], 0,
      'Un recovery plan définit des groupes ordonnés et des scripts. Les autres objets ne gèrent pas l’ordre de reprise.'),
    S('mo-03-q6', 'What does the RPO of 15 minutes mean for a disaster recovery design?',
      ['The service must be running again within 15 minutes', 'Up to 15 minutes of data may be lost', 'Replication starts after 15 minutes', 'The recovery plan has 15 groups'], 1,
      'RPO = perte de données tolérée. Le temps de reprise est le RTO.'),
    M('mo-03-q7', 'Which TWO statements describe Azure Backup compared with Azure Site Recovery? (Choisis 2 réponses)',
      ['Backup protects against accidental deletion and ransomware by restoring from recovery points', 'Backup provides continuous replication and failover in minutes', 'They can be used together on the same VM', 'Site Recovery stores recovery points for years', 'Backup can only protect on-premises servers'], [0, 2],
      'Backup restaure des données ; ASR gère la reprise ; ils sont complémentaires. B décrit ASR ; ASR a une rétention courte ; Backup protège aussi les VMs Azure.'),
    Y('mo-03-q8', 'Your company replicates VM1 to a secondary region with Azure Site Recovery. Statements:',
      ['VM1 in the target region is running and billed for compute during replication.', 'A test failover can be run without impact on production.', 'The vault can be a Backup vault.'],
      [false, true, false],
      'Les VMs cibles n’existent pas avant failover ; le test failover est sans impact ; ASR utilise un Recovery Services vault.'),
    O('mo-03-q9', 'Dans quel ordre exécutes-tu un failover et le retour à la région d’origine ?',
      ['Failover vers la région cible', 'Commit du failover', 'Re-protect (réplication inversée)', 'Failback vers la région d’origine'],
      'Failover, commit, re-protect pour répliquer vers la source, puis failback ; ensuite un nouveau re-protect rétablit la protection d’origine.')
  ]
};

// ---------- exam-01 ----------
const examsvg1 = svg(700, 300, 'Plan de gestion du temps pendant l’examen',
  R(30, 60, 640, 40, 'box') +
  R(30, 60, 120, 40, 'ok') + T(90, 85, 'Passe 1 : faciles', 't tc') +
  R(150, 60, 300, 40, 'cp') + T(300, 85, 'Passe 2 : moyennes et marquées', 't tc') +
  R(450, 60, 120, 40, 'warn') + T(510, 85, 'Passe 3 : dures', 't tc') +
  R(570, 60, 100, 40, 'mon') + T(620, 85, 'Relecture', 't tc') +
  T(30, 125, 'Début', 'ts') + T(640, 125, 'Fin (~100 min)', 'ts') +
  T(340, 30, 'Découpe ton temps : environ 1 min 30 par question en moyenne', 't tb tc') +
  B(30, 160, 200, 110, ['Études de cas', 'lis la question d’abord,', 'puis cherche la donnée', 'dans le scénario'], 'net') +
  B(250, 160, 200, 110, ['Séries Yes/No', 'pas de retour arrière :', 'décide avant de valider', 'chaque énoncé'], 'ko') +
  B(470, 160, 200, 110, ['Questions simples', 'marque et avance', 'si tu bloques > 2 min'], 'ok'));

const examsvg2 = svg(700, 320, 'Méthode de lecture d’une question d’examen',
  B(230, 10, 240, 40, ['1. Lis la QUESTION (dernière phrase)'], 'warn') +
  A(350, 50, 350, 70) +
  B(230, 70, 240, 40, ['2. Lis le scénario avec cet objectif'], 'box2') +
  A(350, 110, 350, 130) +
  B(230, 130, 240, 40, ['3. Souligne les contraintes'], 'net') +
  A(350, 170, 350, 190) +
  B(230, 190, 240, 40, ['4. Élimine les réponses fausses'], 'ko') +
  A(350, 230, 350, 250) +
  B(230, 250, 240, 50, ['5. Choisis ; si doute :', 'marque et avance'], 'ok') +
  T(520, 150, 'moins coûteux', 'ts') + T(520, 170, 'effort minimal', 'ts') + T(520, 190, 'sans interruption', 'ts') +
  T(520, 210, 'région / SKU / rôle', 'ts') + T(520, 130, 'Contraintes :', 'ts tb') +
  L(470, 150, 510, 150, 'dash'));

const exam01 = {
  id: 'exam-01', title: 'L’examen AZ-104 : format et stratégie', minutes: 20, domain: 'prereq',
  hook: 'Le jour de l’examen, tu ne passes pas un test de culture générale : tu passes un permis de conduire dont la route est connue. Tu connais le terrain ; ce qui fait gagner ou perdre des points, c’est la conduite (gestion du temps, lecture attentive) et ton niveau de fatigue. Cette leçon est ton briefing avant le départ, suivie d’un échauffement de 8 questions couvrant les 5 domaines.',
  objectives: [
    'Connaître le format, la durée, les types de questions et le score de réussite',
    'Appliquer une stratégie de temps et de lecture (question d’abord, contraintes, élimination)',
    'Utiliser « hard start, jump to easy » à bon escient',
    'Préparer J-1 et J-0, choisir entre examen en ligne et centre Pearson VUE'
  ],
  sections: [
    sec('Format de l’examen',
      '<ul><li><strong>Durée</strong> : environ <strong>100 minutes</strong> pour répondre (environ 120 minutes de « seat time » avec instructions et commentaires ; 5 minutes de pause sont intégrées mais l’horloge continue pendant une pause).</li><li><strong>Nombre de questions</strong> : en général 40 à 60 pour les examens Microsoft, non communiqué précisément pour l’AZ-104.</li><li><strong>Score</strong> : échelle de 1 à 1000, <strong>700 pour réussir</strong>. Ce n’est pas 70 % de bonnes réponses : le score est pondéré selon la difficulté.</li><li><strong>Types</strong> : choix unique, choix multiple, <strong>glisser-déposer / mise en ordre</strong>, <strong>études de cas</strong> (un scénario, plusieurs questions), <strong>séries « Yes/No »</strong> (même scénario, même solution, plusieurs questions où tu réponds Oui ou Non), listes de zones à cliquer.</li><li><strong>Séries Yes/No et sections verrouillées</strong> : une fois la série validée, <strong>tu ne peux plus revenir en arrière</strong>. Les autres questions peuvent être marquées pour relecture.</li><li>Pas de lab pratique dans l’AZ-104 actuel (vérifie dans le guide d’étude : il peut évoluer).</li></ul>'),
    sec('Domaines et poids (study guide)',
      '<table><thead><tr><th>Domaine</th><th>Poids approximatif</th></tr></thead><tbody><tr><td>Gérer les identités et la gouvernance Azure</td><td>20-25 %</td></tr><tr><td>Implémenter et gérer le stockage</td><td>15-20 %</td></tr><tr><td>Déployer et gérer les ressources de calcul</td><td>20-25 %</td></tr><tr><td>Implémenter et gérer la mise en réseau virtuelle</td><td>15-20 %</td></tr><tr><td>Superviser et maintenir les ressources Azure</td><td>10-15 %</td></tr></tbody></table><p>Compute et identités représentent près de la moitié des points.</p>'),
    sec('Accès à Microsoft Learn pendant l’examen',
      '<p>Microsoft ne parle pas d’examen « open book » : l’examen reste surveillé. En revanche, sur les examens associate et expert (dont l’AZ-104), un bouton ouvre <strong>Microsoft Learn</strong> en écran partagé à côté de la question. Conditions officielles : accès à tout le domaine learn.microsoft.com <em>sauf</em> Q&amp;R, évaluations de pratique et profil ; <strong>aucun temps supplémentaire</strong>, le chronomètre continue ; navigation limitée à ce domaine ; absent des examens Fundamentals. Les règles peuvent évoluer : vérifie la page « Exam duration and exam experience ».</p><p><strong>Conseil prudent</strong> : ne compte pas dessus. Chercher coûte 1 à 3 minutes par question, tu n’as pas le temps de relire la documentation, et les questions testent un raisonnement, pas un mot-clé. Utilise-la <em>au plus</em> pour vérifier un détail précis (syntaxe, nom exact), en fin de passe.</p>'),
    sec('Gérer le temps et lire les questions',
      '<ol><li>Fais le point à intervalles réguliers : ~1 min 30 par question en moyenne, les études de cas demandent plus.</li><li><strong>Lis d’abord la question</strong> (la dernière phrase : « Which solution… », « What should you do? »), <em>puis</em> le scénario avec cet objectif en tête.</li><li><strong>Repère les contraintes</strong> : « moins coûteux » (cost), « effort administratif minimal », « sans interruption », « région », « SKU », rôle de moindre privilège. Le mot qui change la réponse est souvent là.</li><li><strong>Élimine</strong> les réponses fausses ; souvent deux sont absurdes et deux se départagent par une contrainte.</li><li><strong>Ne reste pas bloqué</strong> : marque et avance.</li></ol>'),
    fig('Schéma : répartition du temps', examsvg1, 'Trois passes puis relecture ; attention aux séries Yes/No sans retour arrière.'),
    fig('Schéma : lecture d’une question', examsvg2, 'Question, scénario, contraintes, élimination, choix.'),
    co('trap', 'Piège d’examen : plusieurs réponses sont techniquement valables ; l’examen attend celle qui respecte la contrainte (« moins coûteuse », « moindre effort », « sans stockage supplémentaire »). Relis le mot-clé avant de valider.'),
    sec('« Hard start, jump to easy » (Learning How to Learn)',
      '<p>Barbara Oakley (cours <em>Learning How to Learn</em>) décrit deux modes de pensée : <strong>focalisé</strong> et <strong>diffus</strong>. Quand tu butes sur un problème difficile, change de question : ton cerveau continue à travailler en arrière-plan en mode diffus. Technique : <strong>« hard start, jump to easy »</strong> : commence par lire la question difficile, donne-lui un court essai, puis passe à une facile ; reviens-y ensuite. Elle ne s’applique que là où tu <strong>peux revenir</strong> (pas dans les séries Yes/No verrouillées). Dans l’examen : marque (flag) et avance.</p>'),
    sec('Veille d’examen, en ligne ou en centre',
      '<ul><li><strong>Sommeil d’abord</strong> : la consolidation se fait la nuit. Arrête de réviser le soir, dors 7 à 8 heures. Un dernier relevé de tes flashcards difficiles, pas de nouvelle notion.</li><li><strong>En ligne</strong> (OnVUE / Pearson VUE) : webcam, pièce vide, bureau dégagé, pièce d’identité, test système fait la veille, surveillance en direct. Pratique mais strict (pas de sortie, pas de lecture à voix haute).</li><li><strong>Centre Pearson VUE</strong> : environnement contrôlé, pas de risque de panne de connexion, déplacement à prévoir.</li><li><strong>Échec</strong> : 24 h d’attente avant de repasser après le premier échec, puis 14 jours entre les tentatives suivantes ; maximum 5 tentatives sur 12 mois à partir de la première.</li><li><strong>Renouvellement</strong> : la certification est valable 1 an ; le renouvellement est <strong>gratuit</strong>, via une évaluation en ligne sur Microsoft Learn, ouverte les 6 mois précédant l’expiration.</li></ul>'),
    co('tip', 'Rituel J-0 : eau, repas léger, arrivée ou connexion 30 minutes à l’avance, 3 respirations avant la 1re question. Ton cerveau fonctionne mieux détendu.'),
    co('aws', 'Côté AWS : même logique que SAA ou SysOps : questions situationnelles, contrainte « le moins coûteux » à chaque fois, et on ne peut pas toujours revenir en arrière. Ici le Microsoft Learn open book n’a pas d’équivalent AWS.')
  ],
  awsBridge: 'Si tu as déjà passé une certification AWS Associate, le format est proche : scénarios, « le plus rentable », « le moins d’effort opérationnel ». Différences : séries Yes/No verrouillées et études de cas propres aux examens Microsoft, glisser-déposer, accès possible à Microsoft Learn, renouvellement gratuit annuel par évaluation en ligne (AWS exige une recertification payante tous les 3 ans).',
  keyPoints: [
    'Environ 100 minutes de questions ; score 700 sur 1000 ; types : unique, multiple, ordre, études de cas, séries Yes/No.',
    'Séries Yes/No : pas de retour arrière une fois validées.',
    'Accès à Microsoft Learn (open book) possible selon l’examen : ne compte pas dessus.',
    'Lis la question d’abord, puis le scénario ; souligne les contraintes (moins coûteux, effort minimal).',
    'Élimine, marque et avance ; hard start, jump to easy pour utiliser le mode diffus.',
    'Veille d’examen : sommeil. En ligne : test système, pièce dégagée, ID ; ou centre Pearson VUE.',
    'Renouvellement annuel gratuit en ligne sur Microsoft Learn (6 mois avant expiration).'
  ],
  glossary: [
    { term: 'Score de réussite', def: '700 sur une échelle de 1 à 1000 ; pondéré, ce n’est pas un pourcentage de bonnes réponses.' },
    { term: 'Étude de cas', def: 'Scénario unique (onglets d’infos) suivi de plusieurs questions.' },
    { term: 'Série Yes/No', def: 'Même scénario, solution proposée à chaque question, réponse Oui ou Non ; sans retour arrière.' },
    { term: 'Open book', def: 'Accès à Microsoft Learn dans l’interface d’examen pour certains examens role-based.' },
    { term: 'Mode diffus', def: 'Mode de pensée détendue qui travaille en arrière-plan sur un problème difficile.' },
    { term: 'OnVUE', def: 'Passage d’examen Pearson VUE à distance, avec surveillance par webcam.' }
  ],
  lab: {
    title: 'Checklist J-1 / J-0 et simulation de passage',
    goal: 'Préparer la logistique et ta stratégie : un exercice papier, sans coût.',
    cost: 'Papier',
    steps: [
      'J-7 : réserve ton créneau (en ligne ou Pearson VUE) ; fais le test système OnVUE si en ligne ; vérifie la pièce d’identité (même nom qu’à l’inscription).',
      'J-3 : une simulation chronométrée de 40 questions en 60 minutes ; entraîne la routine « question d’abord, contraintes, élimination ».',
      'J-1 matin : relis seulement tes flashcards « difficiles » et la liste des pièges ; pas de nouvelle notion.',
      'J-1 soir : prépare ID, confirmation, eau ; rangement du bureau ; coucher tôt (7 à 8 h de sommeil).',
      'J-0 : repas léger, connexion ou arrivée 30 minutes avant, téléphone éteint.',
      'J-0 pendant : 3 passes (faciles, moyennes, difficiles), marquer et avancer ; réserver 10 minutes pour la relecture ; séries Yes/No : décider avant de valider.',
      'Après : note les domaines faibles dans le rapport de score, même en cas de réussite, et planifie le renouvellement dans 11 mois.'
    ],
    cleanup: 'Aucun nettoyage : exercice papier.',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/'
  },
  links: [
    { t: 'Microsoft Learn — Certification Azure Administrator', u: 'https://learn.microsoft.com/fr-fr/credentials/certifications/azure-administrator/' },
    { t: 'Microsoft Learn — Guide d’étude AZ-104', u: 'https://learn.microsoft.com/fr-fr/credentials/certifications/resources/study-guides/az-104' },
    { t: 'Microsoft Learn — Examen AZ-104', u: 'https://learn.microsoft.com/fr-fr/credentials/certifications/exams/az-104/' }
  ],
  flashcards: [
    fc('Score de réussite AZ-104 ?', '700 sur 1000 (pondéré, pas 70 %).'),
    fc('Durée des questions ?', 'Environ 100 minutes (temps total plus long).'),
    fc('Types de questions ?', 'Unique, multiple, glisser-déposer/ordre, études de cas, séries Yes/No.'),
    fc('Série Yes/No : particularité ?', 'Impossible de revenir en arrière une fois validée.'),
    fc('Microsoft Learn pendant l’examen ?', 'Possible pour certains examens role-based (open book) ; ne pas compter dessus.'),
    fc('Que lire en premier dans une étude de cas ?', 'La question, puis le scénario avec cet objectif.'),
    fc('Contraintes classiques à repérer ?', 'Moins coûteux, effort minimal, sans interruption, région, SKU, moindre privilège.'),
    fc('« Hard start, jump to easy » ?', 'Essayer brièvement le difficile puis passer au facile pour laisser le mode diffus travailler.'),
    fc('Que faire quand tu bloques plus de 2 minutes ?', 'Marquer la question et avancer.'),
    fc('Veille d’examen : priorité ?', 'Dormir 7-8 h ; pas de nouvelle notion.'),
    fc('Examen en ligne : exigences ?', 'Test système, webcam, pièce dégagée, pièce d’identité.'),
    fc('Renouvellement de la certification ?', 'Gratuit, évaluation en ligne Microsoft Learn dans les 6 mois avant l’expiration ; validité 1 an.')
  ],
  quiz: [
    S('exam-01-q1', 'Identité. Your company has a resource group named RG1. You need to allow a user to restart virtual machines in RG1 but not to create or delete them, following the principle of least privilege. What should you do?',
      ['Assign the Owner role at the subscription scope', 'Create a custom role that only allows the VM restart action and assign it at RG1', 'Assign the Reader role at RG1', 'Assign the Virtual Machine Contributor role at RG1'], 1,
      'Un rôle personnalisé limité au redémarrage et à RG1 respecte le moindre privilège. Owner est excessif ; Reader ne permet aucune action ; Virtual Machine Contributor permet aussi de créer et supprimer des VMs.'),
    S('exam-01-q2', 'Stockage. You need to give an external partner read access to a single blob container for 24 hours, without sharing the storage account key. What should you use?',
      ['A service SAS with a stored access policy or a short expiry', 'The account access key', 'An Azure Backup policy', 'A virtual network service endpoint'], 0,
      'Une SAP limitée dans la portée et le temps convient. La clé de compte donne un accès total ; Backup et service endpoint ne partagent pas un conteneur.'),
    S('exam-01-q3', 'Compute. You deploy a web app on a virtual machine scale set. You need to automatically add instances when the average CPU exceeds 70 percent and remove them when it falls. What should you configure?',
      ['An availability set', 'Autoscale rules on the scale set', 'Azure Site Recovery', 'A load balancer health probe'], 1,
      'Les règles d’autoscale du scale set ajustent le nombre d’instances. Availability set et ASR ne scalent pas ; la sonde ne crée pas d’instances.'),
    S('exam-01-q4', 'Réseau. VM1 in VNet1 cannot reach VM2 in VNet2. The networks are peered. You must find out whether an NSG rule blocks the traffic. What should you use?',
      ['Azure Advisor', 'IP flow verify in Network Watcher', 'Azure Cost Management', 'Azure Policy compliance'], 1,
      'IP flow verify indique si le NSG autorise ou refuse et la règle responsable. Les autres outils ne testent pas un flux.'),
    S('exam-01-q5', 'Monitor. You need to be notified by email when the CPU of a VM exceeds 90 percent. Which components are required?',
      ['A metric alert rule and an action group', 'A diagnostic setting and a storage account', 'A backup policy and a vault', 'A DCR and an Event Hub'], 0,
      'La condition est portée par la règle d’alerte métrique, l’email par l’action group. Les autres éléments ne génèrent pas de notification.'),
    M('exam-01-q6', 'Compute et réseau. Which TWO statements are true? (Choisis 2 réponses)',
      ['A service endpoint is enabled on a subnet', 'Azure Bastion requires a public IP address on the target VM', 'A private endpoint creates a NIC with a private IP in your subnet', 'A Standard load balancer can inspect URL paths', 'The Basic load balancer SKU is recommended for new deployments'], [0, 2],
      'Service endpoint par subnet ; private endpoint = NIC privée. Bastion n’exige pas d’IP publique sur la VM ; le LB est L4 ; Basic est retiré.'),
    Y('exam-01-q7', 'Your company has an Azure VM named VM1 in West Europe and a Recovery Services vault in the same region. Statements:',
      ['You can back up VM1 to the vault with a backup policy.', 'Azure Site Recovery replicates VM1 to another region and the vault must be in the target region.', 'The backup storage redundancy can be changed freely after the first backup.'],
      [true, true, false],
      'Backup via le vault ; le vault ASR est dans la région cible ; la redondance est verrouillée après la première sauvegarde.'),
    O('exam-01-q8', 'Dans quel ordre appliques-tu la méthode de lecture d’une question d’examen ?',
      ['Lire la dernière phrase (la question)', 'Lire le scénario avec cet objectif en tête', 'Repérer les contraintes (coût, effort, région…)', 'Éliminer les réponses fausses puis choisir'],
      'On lit la question d’abord pour savoir quoi chercher, on lit le scénario, on souligne les contraintes puis on élimine.')
  ]
};

module.exports = [mo03, exam01];

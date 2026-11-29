const { T, A, L, svg, BX, B, S, M, Y, O, sec, fig, co, fc, tr } = require('./lib');

const f1 = svg(700, 230, 'RPO et RTO sur une ligne du temps',
  L(30, 90, 670, 90, 'line') +
  L(120, 78, 120, 102, 'line') + L(300, 78, 300, 102, 'line') + L(580, 78, 580, 102, 'line') +
  T(120, 40, '13:55', 't tb tc') + T(120, 60, 'dernière copie', 'ts tc') +
  T(300, 40, '14:00', 't tb tc') + T(300, 60, 'la panne', 'ts tc') +
  T(580, 40, '14:40', 't tb tc') + T(580, 60, 'service rétabli', 'ts tc') +
  BX(120, 125, 180, 80, 'RPO = 5 min', ['données perdues', '(13:55 à 14:00)'], 'warn') +
  BX(300, 125, 280, 80, 'RTO = 40 min', ['service coupé', '(14:00 à 14:40)'], 'ko'));

const f2 = svg(700, 250, 'Site Recovery : réplication continue vers la région cible',
  BX(10, 15, 300, 220, 'West Europe (région source)', [], 'net') +
  B(30, 70, 260, 50, ['vm-web1 en fonctionnement', 'avec l’extension Mobility'], 'box2') +
  B(30, 140, 260, 50, ['disques de vm-web1', '(les écritures sont copiées)'], 'box2') +
  A(310, 125, 390, 125) + T(350, 110, 'réplication', 'ts tc') + T(350, 142, 'continue', 'ts tc') +
  BX(390, 15, 300, 220, 'North Europe (région cible)', [], 'st') +
  B(410, 60, 260, 40, ['Recovery Services vault'], 'box2') +
  B(410, 110, 260, 50, ['disques répliqués', 'PAS de VM allumée (pas de coût)'], 'box2') +
  B(410, 170, 260, 40, ['VNet cible prêt à recevoir'], 'box2'));

const f3 = svg(700, 240, 'Le cycle de vie : réplication, test, failover, commit, re-protect, failback',
  BX(10, 20, 200, 80, '1. Réplication', ['continue, état Protected'], 'box2') +
  A(210, 60, 250, 60) +
  BX(250, 20, 200, 80, '2. Test failover', ['VM de test, réseau isolé'], 'ok') +
  A(450, 60, 490, 60) +
  BX(490, 20, 200, 80, '3. Failover', ['bascule réelle, panne'], 'ko') +
  A(590, 100, 590, 140) +
  BX(490, 140, 200, 80, '4. Commit', ['on valide la bascule'], 'warn') +
  A(490, 180, 450, 180) +
  BX(250, 140, 200, 80, '5. Re-protect', ['réplication inversée'], 'warn') +
  A(250, 180, 210, 180) +
  BX(10, 140, 200, 80, '6. Failback', ['retour à la région d’origine'], 'ok'));

module.exports = {
  id: 'mo-03', title: 'Azure Site Recovery : RPO, RTO et reprise après sinistre', minutes: 40, domain: 'monitor',
  hook: 'Une sauvegarde, c’est un album photo rangé dans un coffre : après un incendie, tu retrouves tes photos, mais tu n’as plus de maison. Une reprise après sinistre, c’est une seconde maison meublée dans une autre ville, tenue à jour en permanence : si la première brûle, tu déménages en quelques minutes. Azure Site Recovery est cette seconde maison.',
  objectives: [
    'Expliquer RPO et RTO avec un exemple chiffré, et les relier au coût',
    'Dire ce que fait Azure Site Recovery et en quoi il diffère d’Azure Backup',
    'Dérouler la mise en place : région cible, vault, réseau cible, réplication',
    'Distinguer test failover, failover, commit, re-protect et failback',
    'Décrire un recovery plan'
  ],
  sections: [
    co('recap', '<p><strong>Rappels avant de commencer.</strong> Fil rouge : <strong>Atlantic Négoce</strong> héberge dans Azure, en West Europe, son application de commandes sur <code>vm-web1</code>.</p><ul><li><strong>Région</strong> : une zone géographique Azure ; chaque région a une <strong>région jumelée</strong>, sa partenaire (West Europe est jumelée à North Europe).</li><li><strong>Sauvegarde</strong> (leçon précédente) : des photos datées d’une VM rangées dans un <strong>Recovery Services vault</strong> (le coffre), avec des <strong>points de récupération</strong>.</li><li><strong>RPO en une phrase</strong> (déjà vu) : la quantité de données que tu acceptes de perdre, en temps.</li><li><strong>VNet</strong> : ton réseau privé dans Azure ; une VM redémarrée dans une autre région a besoin d’un VNet dans cette région.</li></ul>'),
    sec('Le problème : la panne d’une région entière',
      '<p>Rarement, une <strong>région entière</strong> d’Azure devient inaccessible (panne électrique de grande ampleur, incident majeur). Toutes les VM de la région tombent, y compris celles d’Atlantic Négoce. Avec seulement une sauvegarde, il faudrait créer une nouvelle VM dans une autre région à partir d’un point de récupération : plusieurs heures. Pour une application de commandes, c’est trop long. Il faut une copie <strong>déjà prête</strong>, tenue à jour en continu, dans une autre région.</p>'),
    sec('RPO et RTO avec un exemple chiffré',
      '<p>Deux mesures décrivent ce que tu acceptes en cas de sinistre. Commençons par les définir.</p><p><strong>RPO (Recovery Point Objective) : la perte de données maximale acceptée, mesurée en temps.</strong> <strong>RTO (Recovery Time Objective) : la durée maximale acceptée entre la panne et le retour du service.</strong> Ce sont des <em>objectifs</em> fixés à l’avance, que l’on compare aux valeurs réelles constatées après une panne. Pour retenir : RPO = <em>perte</em> de données, RTO = <em>temps</em> d’arrêt.</p><h4>L’exemple chiffré, étape par étape</h4><ol><li>La région tombe à <strong>14:00</strong>.</li><li>La dernière copie des données avait été prise à <strong>13:55</strong> : les 5 minutes entre 13:55 et 14:00 sont <strong>perdues</strong>. Ce délai est le <strong>RPO réel</strong> : 5 minutes.</li><li>L’application est de nouveau en ligne à <strong>14:40</strong> : elle a été coupée pendant 40 minutes (14:40 moins 14:00). Cette durée est le <strong>RTO réel</strong> : 40 minutes.</li></ol><p>Si l’objectif était « RPO 5 minutes, RTO 1 heure », l’objectif est tenu : 5 minutes ≤ 5 minutes et 40 minutes ≤ 1 heure.</p>'),
    fig('Schéma : RPO et RTO', f1, 'De gauche à droite sur la ligne du temps : à 13:55 la dernière copie, à 14:00 la panne, à 14:40 le service rétabli. Le RPO est la durée entre la dernière copie et la panne (5 minutes de données perdues) ; le RTO est la durée entre la panne et le retour (40 minutes d’arrêt).'),
    sec('Des objectifs différents selon l’application',
      '<p><strong>Lis le tableau ainsi</strong> : « pour l’application de la colonne 1, on accepte de perdre au plus la durée de la colonne 2 (RPO) et d’attendre au plus la durée de la colonne 3 (RTO) ; la colonne 4 dit la technique qui convient ».</p><table><thead><tr><th>Application Atlantic Négoce</th><th>RPO</th><th>RTO</th><th>Technique</th></tr></thead><tbody><tr><td>Archives de la comptabilité</td><td>24 heures</td><td>8 heures</td><td>Sauvegarde nocturne (Azure Backup)</td></tr><tr><td>Application de commandes</td><td>5 minutes</td><td>1 heure</td><td>Réplication continue (Site Recovery)</td></tr></tbody></table><p>Plus le RPO et le RTO sont courts, plus la solution est <strong>chère</strong> : une sauvegarde nocturne coûte peu, une seconde copie vivante et prête à démarrer coûte davantage. On adapte donc la protection à la valeur de chaque application.</p>'),
    tr('Panne à 11:20. Dernier point de récupération à 11:10. Le service est rétabli à 12:05. Quel est le RPO réel et quel est le RTO réel ?', 'RPO réel : <strong>10 minutes</strong> (de 11:10 à 11:20, données perdues). RTO réel : <strong>45 minutes</strong> (de 11:20 à 12:05, service coupé).'),
    sec('Azure Site Recovery (ASR)',
      '<p><strong>Azure Site Recovery est le service Azure de reprise après sinistre : il réplique en continu des machines vers un autre emplacement pour pouvoir les redémarrer là-bas si la source tombe.</strong></p><p>Scénarios : VM Azure vers une autre région Azure (le sujet de l’AZ-104) ; mais aussi VM VMware ou Hyper-V (deux logiciels de virtualisation) ou serveurs physiques du siège vers Azure.</p><p>Il fait partie de la famille « Azure Backup and Site Recovery » : la sauvegarde pour récupérer des <em>données</em> ; Site Recovery pour relancer des <em>services</em>.</p>'),
    sec('Comment ça se met en place, pour vm-web1',
      '<ol><li>Tu choisis la <strong>région cible</strong> : North Europe (la région jumelée de West Europe).</li><li>Tu as besoin d’un <strong>Recovery Services vault</strong> dans la <strong>région cible</strong>, donc dans une région <strong>différente</strong> de la VM source. Attention : la règle de la leçon précédente (« le coffre est dans la même région que la ressource ») vaut pour <strong>Azure Backup</strong>. Pour <strong>Site Recovery</strong>, c’est l’inverse : le vault ne doit pas tomber avec la région source.</li><li>Tu actives la réplication de <code>vm-web1</code> (portail : VM > Disaster recovery). Tu choisis : le groupe de ressources cible, le <strong>VNet cible</strong>, un <strong>compte de stockage cache</strong> (un tampon qui reçoit d’abord les écritures), et la <strong>politique de réplication</strong> (durée de conservation des points de récupération, fréquence des points cohérents applicatifs).</li><li>Azure installe sur la VM l’extension <strong>Mobility service</strong> : elle envoie chaque écriture vers le cache, puis vers les <strong>disques répliqués</strong> de la région cible.</li><li>Des <strong>points de récupération</strong> sont créés en continu : <em>crash-consistent</em> (environ toutes les 5 minutes) et <em>app-consistent</em> (planifiés).</li></ol><p><strong>Crash-consistent</strong> : la photo des disques ressemble à l’état d’une machine dont on aurait arraché le câble d’alimentation ; des écritures en cours peuvent être incomplètes, une base de données devra se réparer au redémarrage. <strong>App-consistent</strong> : avant la photo, le système demande aux applications de terminer leurs écritures ; l’état est propre, sans réparation.</p><p><strong>Important :</strong> en régime normal, la VM cible <strong>n’existe pas</strong> : seuls les disques répliqués sont stockés. Pas de coût de calcul tant que tu ne fais pas de failover.</p>'),
    fig('Schéma : la réplication', f2, 'De gauche à droite : à gauche la région source avec vm-web1 et ses disques ; une flèche de réplication continue ; à droite la région cible qui contient le vault, les disques répliqués (sans VM allumée) et un VNet prêt.'),
    sec('Le cycle de vie, étape par étape',
      '<p>Voici les six étapes, sur <code>vm-web1</code>.</p><ol><li><strong>Réplication.</strong> La réplication est active, l’état est <em>Protected</em>. Rien d’autre à faire : les disques de la région cible suivent.</li><li><strong>Test failover.</strong> Tu vérifies que ton plan de reprise marche, <strong>sans risque</strong> : Azure crée une VM de test dans la région cible, dans un <strong>réseau isolé</strong>. La production et la réplication ne sont pas touchées. Quand tu as fini, tu lances <em>Cleanup test failover</em> qui supprime la VM de test. Il est conseillé de le faire régulièrement.</li><li><strong>Failover.</strong> La panne est réelle. Tu bascules : tu choisis un point de récupération (le plus récent, ou un autre) et Azure démarre la VM dans North Europe. Le service redémarre là-bas.</li><li><strong>Commit.</strong> Tu valides le failover. Les autres points de récupération sont supprimés : tu t’engages sur celui-ci.</li><li><strong>Re-protect.</strong> La VM tourne maintenant en North Europe, sans protection. Re-protect inverse la réplication : désormais de North Europe vers West Europe, pour protéger la VM à nouveau.</li><li><strong>Failback.</strong> Quand West Europe est rétablie, tu fais un failover dans l’autre sens pour ramener la VM à son emplacement d’origine ; puis un nouveau re-protect rétablit le sens initial (West Europe vers North Europe).</li></ol>'),
    fig('Schéma : le cycle de vie', f3, 'Lis la première ligne de gauche à droite (1, 2, 3), descends au 4, puis lis la deuxième ligne de droite à gauche (4, 5, 6). Les étapes en vert sont sans risque (test) ou le retour à la normale ; la bascule réelle est en rouge.'),
    co('trap', 'Piège d’examen : répéter le plan de reprise sans impact sur la production = test failover. Après un vrai failover : commit, puis re-protect pour rétablir la réplication dans l’autre sens, puis failback pour revenir à la région d’origine. Le vault Site Recovery se place dans la région <strong>cible</strong>.'),
    tr('Après un failover réel de vm-web1 vers North Europe, que faut-il faire pour que vm-web1 soit à nouveau protégée ?', '<strong>Valider (commit)</strong> le failover, puis lancer <strong>re-protect</strong> : il inverse la réplication (North Europe vers West Europe), donc la VM en production dans North Europe est de nouveau répliquée.'),
    tr('Pourquoi lancer un test failover avant d’en avoir besoin ?', 'Pour vérifier que la VM démarre et que l’application fonctionne dans la région cible, sans toucher à la production : on découvre les problèmes un jour calme plutôt que pendant la panne. Il se fait dans un réseau isolé et se nettoie ensuite (cleanup).'),
    sec('Le recovery plan',
      '<p><strong>Un recovery plan est un scénario de reprise qui regroupe plusieurs VM en groupes ordonnés, avec des scripts et des étapes manuelles.</strong> Pour Atlantic Négoce : groupe 1 la base de données ; groupe 2 les serveurs d’application ; groupe 3 les serveurs web. Chaque groupe démarre quand le précédent est prêt. On peut y ajouter des scripts d’automatisation (des <em>runbooks</em>) et des <strong>actions manuelles</strong> (« vérifie la base avant de continuer »). Test failover et failover se lancent sur le plan entier.</p>'),
    sec('Backup contre Site Recovery',
      '<p><strong>Lis le tableau ainsi</strong> : « pour le critère de la colonne 1, Azure Backup fait ceci (colonne 2) et Site Recovery cela (colonne 3) ».</p><table><thead><tr><th>Critère</th><th>Azure Backup</th><th>Site Recovery</th></tr></thead><tbody><tr><td>But</td><td>Récupérer des données (suppression, ransomware)</td><td>Relancer le service dans une autre région</td></tr><tr><td>Mécanisme</td><td>Points de récupération périodiques dans un coffre</td><td>Réplication continue des disques</td></tr><tr><td>Reprise</td><td>Restauration : heures</td><td>Failover : minutes</td></tr><tr><td>Perte de données (RPO)</td><td>Selon la politique (heures)</td><td>Quelques minutes</td></tr><tr><td>Remonter dans le temps</td><td>Oui, jours à années</td><td>Peu : points de récupération gardés peu de temps (24 h par défaut)</td></tr></tbody></table><p>Ils sont complémentaires : une VM critique est souvent protégée par les deux.</p>'),
    co('tip', 'Question type : « une application critique doit redémarrer dans une autre région en cas de panne régionale » = Site Recovery. « Récupérer un fichier d’il y a 3 semaines » = Backup.'),
    co('aws', 'Côté AWS : Azure Site Recovery ≈ AWS Elastic Disaster Recovery (réplication continue au niveau bloc et lancement d’instances de reprise). Un test failover ≈ un drill. Azure Backup ≈ AWS Backup. Le recovery plan sert à ordonner l’allumage.'),
    co('retain', '<ul><li>RPO : perte de données maximale acceptée (en temps) ; RTO : durée maximale avant le retour du service. Plus ils sont courts, plus c’est cher.</li><li>Exemple : dernière copie 13:55, panne 14:00, service rétabli 14:40 : RPO réel 5 minutes, RTO réel 40 minutes.</li><li>Site Recovery réplique en continu des VM vers une autre région ; la VM cible n’existe qu’après un failover.</li><li>Le vault est dans la région cible ; il faut un VNet cible.</li><li>Cycle : réplication, test failover (réseau isolé), failover, commit, re-protect, failback (puis re-protect).</li><li>Un recovery plan ordonne les VM en groupes, avec scripts et actions manuelles. Backup = récupérer des données ; Site Recovery = relancer le service.</li></ul>')
  ],
  awsBridge: 'Azure Site Recovery ≈ AWS Elastic Disaster Recovery (réplication continue, lancement d’instances de reprise). Un test failover correspond à un drill. Azure Backup ≈ AWS Backup : sauvegarde périodique pour récupérer des données, pas pour la reprise rapide. ASR s’active par VM dans le portail et gère le re-protect et le failback ; le recovery plan ordonne l’allumage.',
  keyPoints: [
    'RPO = perte de données acceptable (en temps) ; RTO = durée d’arrêt acceptable. Plus ils sont courts, plus c’est cher.',
    'ASR réplique des VM Azure vers une autre région ; le vault est dans la région cible ; les VM cibles n’existent qu’après un failover.',
    'Test failover : réseau isolé, aucun impact sur la production ; à nettoyer ensuite (cleanup).',
    'Failover, puis commit, puis re-protect (réplication inversée), puis failback vers la région d’origine (suivi d’un re-protect).',
    'Recovery plan : groupes ordonnés, scripts d’automation, actions manuelles.',
    'Backup récupère des données dans le temps ; Site Recovery relance les services ailleurs : complémentaires.'
  ],
  glossary: [
    { term: 'Reprise après sinistre (DR)', def: 'Capacité à relancer un service dans un autre endroit quand le premier est détruit ou inaccessible.' },
    { term: 'Azure Site Recovery (ASR)', def: 'Service Azure qui réplique des VM en continu pour pouvoir les redémarrer dans une autre région.' },
    { term: 'RPO', def: 'Recovery Point Objective : perte de données maximale acceptée, en temps.' },
    { term: 'RTO', def: 'Recovery Time Objective : durée maximale acceptée entre la panne et le retour du service.' },
    { term: 'Région cible', def: 'La région où l’on réplique ; le vault y est placé.' },
    { term: 'Mobility service', def: 'Extension installée sur la VM qui envoie les écritures vers le cache puis la région cible.' },
    { term: 'Compte de stockage cache', def: 'Tampon qui reçoit les écritures avant leur envoi vers les disques répliqués.' },
    { term: 'Crash-consistent / app-consistent', def: 'Point de récupération comme si la VM avait été débranchée / point où les applications ont fini leurs écritures.' },
    { term: 'Test failover', def: 'Bascule d’essai vers un réseau isolé, sans impact sur la production ; à nettoyer.' },
    { term: 'Failover', def: 'Bascule réelle : la VM démarre dans la région cible.' },
    { term: 'Commit', def: 'Validation du failover ; les autres points de récupération sont supprimés.' },
    { term: 'Re-protect', def: 'Inversion de la réplication : de la nouvelle région vers l’ancienne.' },
    { term: 'Failback', def: 'Retour vers la région d’origine après un failover.' },
    { term: 'Recovery plan', def: 'Scénario de reprise : VM en groupes ordonnés, avec scripts et actions manuelles.' },
    { term: 'Runbook', def: 'Script d’automatisation exécuté par Azure Automation.' }
  ],
  lab: {
    title: 'Répliquer une VM vers une autre région et faire un test failover',
    goal: 'Activer la réplication d’une VM, exécuter un test failover dans un réseau isolé et nettoyer.',
    cost: '~1 à 2 € si nettoyé dans la journée (réplication et stockage ; tarif par instance protégée)',
    steps: [
      'Portail : crée un groupe rg-vnb-mo03 (West Europe) et une VM Ubuntu vm-dr (Standard_B1s) dans ce groupe.',
      'Ouvre vm-dr > menu Operations > Disaster recovery. Région cible : North Europe. Ouvre « Advanced settings » et regarde les valeurs : groupe de ressources cible (choisis rg-vnb-mo03-dr), VNet cible, compte de stockage cache, politique. Pour le vault, choisis rsv-asr, déjà créé en CLI dans la région cible (ne laisse pas le portail en créer un second). Clique « Review + Start replication ».',
      'Surveille la réplication : rsv-asr > Replicated items. L’état passe de « Enabling protection » à « Protected » ; attends que le pourcentage de synchronisation atteigne 100 %.',
      'Dans Replicated items > vm-dr > Test failover : choisis le point de récupération « Latest processed » et un VNet de test (crée-en un isolé). Lance. Suis le travail dans Site Recovery jobs.',
      'Vérifie qu’une VM de test existe dans la région cible. Retourne sur l’élément répliqué et clique « Cleanup test failover » (ajoute une note) : la VM de test est supprimée.',
      'Optionnel : Recovery Plans > Create : ajoute vm-dr dans le groupe 1. Observe les options « Add pre-action / post-action » (script ou action manuelle).',
      'Nettoyage : Replicated items > vm-dr > Disable replication, puis supprime les groupes de ressources.'
    ],
    cli: '# Le parcours détaillé se fait surtout au portail (ASR a peu de commandes az).\n# VM source dans la région d’origine\naz group create -n rg-vnb-mo03 -l westeurope\naz vm create -g rg-vnb-mo03 -n vm-dr --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\n# Groupe et vault dans la région cible (ce vault sera choisi au portail)\naz group create -n rg-vnb-mo03-dr -l northeurope\naz backup vault create -g rg-vnb-mo03-dr -n rsv-asr -l northeurope\naz vm show -g rg-vnb-mo03 -n vm-dr --query "{id:id, location:location}"\n# Puis au portail : VM > Disaster recovery > cible North Europe > vault rsv-asr',
    cleanup: '# Portail : Replicated items > Disable replication, puis :\naz group delete -n rg-vnb-mo03 --yes --no-wait\naz group delete -n rg-vnb-mo03-dr --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_10-Implement_Data_Protection.html'
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce qu’Azure Site Recovery ?', u: 'https://learn.microsoft.com/fr-fr/azure/site-recovery/site-recovery-overview' },
    { t: 'Microsoft Learn — Architecture Azure à Azure', u: 'https://learn.microsoft.com/fr-fr/azure/site-recovery/azure-to-azure-architecture' },
    { t: 'Microsoft Learn — Plans de récupération', u: 'https://learn.microsoft.com/fr-fr/azure/site-recovery/recovery-plan-overview' }
  ],
  flashcards: [
    fc('RPO en une phrase ?', 'La perte de données maximale acceptée, mesurée en temps.'),
    fc('RTO en une phrase ?', 'La durée maximale acceptée entre la panne et le retour du service.'),
    fc('Panne 14:00, dernière copie 13:55, retour 14:40 : RPO et RTO ?', 'RPO 5 minutes, RTO 40 minutes.'),
    fc('Plus le RPO et le RTO sont courts, que devient le coût ?', 'Il augmente.'),
    fc('Que fait Azure Site Recovery ?', 'Il réplique en continu des VM vers une autre région pour les redémarrer en cas de panne de la source.'),
    fc('Où se place le vault de Site Recovery ?', 'Dans la région cible.'),
    fc('Les VM cibles existent-elles pendant la réplication ?', 'Non : seuls les disques répliqués existent ; elles apparaissent au failover.'),
    fc('Qu’est-ce qu’un test failover ?', 'Une bascule d’essai dans un réseau isolé, sans impact sur la production ; à nettoyer ensuite.'),
    fc('Que fait le commit ?', 'Il valide le failover et supprime les autres points de récupération.'),
    fc('Que fait re-protect ?', 'Il inverse la réplication : de la nouvelle région vers l’ancienne.'),
    fc('Qu’est-ce que le failback ?', 'Le retour vers la région d’origine quand elle est rétablie (suivi d’un re-protect).'),
    fc('Qu’est-ce qu’un recovery plan ?', 'Un scénario qui démarre les VM en groupes ordonnés, avec scripts et actions manuelles.')
  ],
  quiz: [
    S('mo-03-q1', 'A critical application must restart in another Azure region within minutes if its region fails. Which service should you use?', ['Azure Backup', 'Azure Site Recovery', 'Azure Bastion', 'Azure Traffic Manager seul'], 1, 'Site Recovery réplique en continu les disques vers une autre région, et un failover redémarre les VM en quelques minutes. Azure Backup restaure en heures à partir de photos datées ; Bastion sert à l’administration ; Traffic Manager répartit le trafic mais ne copie pas les machines.'),
    S('mo-03-q2', 'The last recovery point was taken at 13:50. The region failed at 14:00. The service was restored at 14:30. What are the actual RPO and RTO?', ['RPO 10 min, RTO 30 min', 'RPO 30 min, RTO 10 min', 'RPO 40 min, RTO 30 min', 'RPO 10 min, RTO 40 min'], 0, 'RPO réel : de la dernière copie (13:50) à la panne (14:00) = 10 minutes de données perdues. RTO réel : de la panne (14:00) au retour (14:30) = 30 minutes d’arrêt. Les autres propositions confondent ces deux durées ou additionnent mal.'),
    S('mo-03-q3', 'You enable Site Recovery for a VM in West Europe, targeting North Europe. In which region must the Recovery Services vault be created?', ['West Europe', 'North Europe', 'Peu importe', 'Dans les deux'], 1, 'Pour Site Recovery, le vault se place dans la région cible (ici North Europe). Un vault dans la région source tomberait avec elle lors d’une panne régionale.'),
    S('mo-03-q4', 'You want to rehearse the recovery plan without impacting production or replication. What should you run?', ['Un failover', 'Un test failover', 'Un commit', 'Un re-protect'], 1, 'Le test failover crée des VM de test dans un réseau isolé de la région cible, sans impact sur la production ni sur la réplication ; on nettoie ensuite. Un failover réel bascule la production ; commit et re-protect sont des étapes qui suivent un vrai failover.'),
    M('mo-03-q5', 'After a real failover to the target region, which TWO actions follow? (Choisis 2 réponses)', ['Valider le failover (commit)', 'Lancer re-protect pour répliquer dans l’autre sens', 'Supprimer le vault', 'Désactiver Azure Backup'], [0, 1], 'On valide d’abord le failover (commit), puis re-protect inverse la réplication pour que la VM, maintenant dans la région cible, soit à nouveau protégée. Supprimer le vault détruirait la protection ; désactiver Backup n’est pas une étape de la reprise.'),
    Y('mo-03-q6', 'Scénario : vm-web1 est protégée par Site Recovery (West Europe vers North Europe).', ['La VM cible tourne en permanence dans North Europe pendant la réplication.', 'Un test failover perturbe la production.', 'Re-protect inverse le sens de la réplication.'], [false, false, true], 'Faux : seuls les disques répliqués existent ; la VM n’est créée qu’au failover. Faux : le test failover se fait dans un réseau isolé, sans impact sur la production. Vrai : re-protect réplique de la nouvelle région vers l’ancienne.'),
    S('mo-03-q7', 'You must recover a file that was deleted three weeks ago. Which service fits?', ['Azure Site Recovery', 'Azure Backup', 'Azure Load Balancer', 'Azure Bastion'], 1, 'Azure Backup garde des points de récupération pendant des jours à des années : on peut remonter dans le passé. Site Recovery ne conserve les points que peu de temps (24 h par défaut) et sert à relancer le service ailleurs.'),
    S('mo-03-q8', 'You must start the database VM first, then the application VMs, then the web VMs during a failover. What do you configure?', ['Un recovery plan avec trois groupes', 'Trois vaults', 'Un NSG', 'Un action group'], 0, 'Un recovery plan regroupe les VM en groupes ordonnés (base, application, web) avec scripts et actions manuelles. Trois vaults ne donnent aucun ordre ; un NSG filtre le trafic ; un action group envoie des notifications.'),
    O('mo-03-q9', 'Dans quel ordre se déroule le cycle d’une reprise après sinistre avec Site Recovery ?', ['Activer la réplication', 'Test failover puis cleanup', 'Failover puis commit', 'Re-protect puis failback'], 'On active d’abord la réplication. On répète avec un test failover (nettoyé ensuite). Lors d’une vraie panne, on fait le failover puis le commit. Plus tard, re-protect rétablit la protection dans la nouvelle région, puis failback ramène la VM à son emplacement d’origine.')
  ]
};

const { T, A, L, svg, BX, B, S, M, Y, O, sec, fig, co, fc, tr } = require('./lib');

const f1 = svg(700, 240, 'Réplication contre sauvegarde',
  BX(10, 20, 330, 200, 'Réplication (copie miroir)', ['Lundi : fichier et copies : OK', 'Mardi : tu supprimes le fichier', 'Les copies sont supprimées aussi', 'Vendredi : plus rien à récupérer'], 'ko') +
  BX(360, 20, 330, 200, 'Sauvegarde (photos datées)', ['Lundi 22:00 : photo n°1 (avec le fichier)', 'Mardi 22:00 : photo n°2 (sans le fichier)', 'Vendredi : tu restaures la photo n°1', 'Le fichier est de retour'], 'ok'));

const f2 = svg(700, 250, 'Sauvegarde d’une VM : snapshot, transfert, points de récupération',
  BX(10, 20, 150, 90, 'VM vm-web', ['ses disques'], 'net') +
  A(160, 65, 200, 65) +
  BX(200, 20, 160, 90, '1. Snapshot', ['photo instantanée', 'gardée 1 à 5 jours'], 'box2') +
  A(360, 65, 400, 65) +
  BX(400, 20, 290, 90, '2. Coffre (Recovery Services)', ['1re sauvegarde : complète', 'les suivantes : incrémentielles'], 'st') +
  BX(10, 140, 680, 80, 'Politique de sauvegarde', ['quand : chaque jour à 22:00', 'combien de temps : 30 jours, plus une par semaine gardée 12 semaines'], 'warn'));

const f3 = svg(700, 250, 'Soft delete : une suppression reste récupérable 14 jours',
  L(40, 120, 660, 120, 'line') +
  L(40, 108, 40, 132, 'line') + L(180, 108, 180, 132, 'line') + L(432, 108, 432, 132, 'line') +
  T(40, 30, 'J0 : un admin (ou un pirate)', 'ts') + T(40, 46, 'supprime la sauvegarde', 'ts') +
  T(180, 66, 'J5 : tu annules la suppression', 'ts') + T(180, 82, '-> les données sont récupérées', 'ts') +
  T(432, 30, 'J14 : purge', 'ts') + T(432, 46, 'définitive', 'ts') +
  BX(40, 150, 392, 70, 'Jours 0 à 14 : supprimé mais récupérable', ['les données sont conservées (soft delete)'], 'ok') +
  BX(432, 150, 228, 70, 'Après le jour 14', ['purge définitive : perdu'], 'ko'));

module.exports = {
  id: 'mo-02', title: 'Sauvegarde et restauration avec Azure Backup', minutes: 38, domain: 'monitor',
  hook: 'Un mardi, une comptable de Contoso supprime par erreur le fichier de paie. Elle s’en aperçoit vendredi. Azure garde pourtant trois copies de ses données. Ça ne sert à rien : les trois copies ont été supprimées en même temps. Une sauvegarde, ce sont des photos prises à des dates précises et rangées dans un coffre : on revient à celle du lundi.',
  objectives: [
    'Expliquer pourquoi la réplication ne remplace pas une sauvegarde',
    'Décrire le coffre, la politique de sauvegarde et le point de récupération',
    'Dérouler une sauvegarde de VM puis choisir un type de restauration',
    'Expliquer le soft delete et ses 14 jours',
    'Choisir le bon type de coffre et sa redondance, avant la première sauvegarde'
  ],
  sections: [
    co('recap', '<p><strong>Rappels avant de commencer.</strong> Fil rouge : <strong>Contoso</strong> a une VM web <code>vm-web</code>, un partage de fichiers de la comptabilité dans Azure Files, et un serveur de fichiers au siège de Cotonou.</p><ul><li><strong>Redondance du stockage</strong> : <strong>LRS</strong> garde 3 copies dans un même datacenter ; <strong>ZRS</strong> les répartit dans plusieurs zones de disponibilité (bâtiments séparés d’une région) ; <strong>GRS</strong> ajoute une copie dans une autre région.</li><li><strong>Azure Files</strong> : un partage de fichiers hébergé dans un compte de stockage.</li><li><strong>Région</strong> : une zone géographique Azure.</li><li><strong>Groupe de ressources</strong> : le dossier qui range des ressources.</li><li><strong>Azure Monitor</strong> (leçon précédente) : la plateforme d’alertes ; les alertes de sauvegarde l’utilisent.</li></ul>'),
    sec('Le problème : réplication n’est pas sauvegarde',
      '<p>La redondance (LRS, GRS…) protège contre la <strong>panne matérielle</strong> : si un disque ou un datacenter brûle, une autre copie existe. Mais cette copie est un <strong>miroir</strong> : si tu supprimes un fichier, la suppression est copiée aussitôt. Elle ne protège pas contre :</p><ul><li>une <strong>suppression</strong> accidentelle (la comptable) ;</li><li>une <strong>modification</strong> par erreur ;</li><li>un <strong>ransomware</strong> (un logiciel malveillant qui chiffre tes fichiers et demande une rançon : les copies sont chiffrées elles aussi).</li></ul><p>Une <strong>sauvegarde</strong> prend des <strong>photos datées</strong> et les range à part. On remonte dans le temps.</p>'),
    fig('Schéma : miroir contre photos datées', f1, 'À gauche, la réplication : la suppression du mardi est copiée partout, plus rien n’est récupérable vendredi. À droite, la sauvegarde : les photos du lundi et du mardi existent, on restaure celle du lundi.'),
    tr('Ton compte de stockage est en GRS (3 copies dans une région, plus 3 dans une autre). Un utilisateur supprime un fichier. Peux-tu le récupérer grâce à GRS ?', 'Non. GRS copie aussi la suppression, c’est un miroir. Pour récupérer un fichier supprimé, il faut une <strong>sauvegarde</strong> (ou une fonction de protection contre la suppression).'),
    sec('Le coffre (vault)',
      '<h4>L’image</h4><p>Le <strong>coffre-fort</strong> d’une banque, séparé de tes bureaux. L’analogie s’arrête ici : un coffre Azure est un service qui range des points de récupération, avec ses propres règles d’accès et de redondance.</p><h4>La définition</h4><p><strong>Un coffre (vault) est l’espace Azure où sont rangées les sauvegardes.</strong> Il existe deux types, selon ce que tu sauvegardes.</p><p><strong>Lis le tableau ainsi</strong> : « pour sauvegarder ce qui est écrit colonne 1, utilise le coffre de la colonne 2 ».</p><table><thead><tr><th>À sauvegarder</th><th>Type de coffre</th></tr></thead><tbody><tr><td>VM Azure, partage Azure Files, SQL Server et SAP HANA dans une VM, serveur Windows (agent MARS), DPM / Azure Backup Server</td><td><strong>Recovery Services vault</strong></td></tr><tr><td>Disques Azure, blobs, PostgreSQL, AKS (conteneurs)</td><td><strong>Backup vault</strong> (workloads plus récents)</td></tr></tbody></table><p>Le Recovery Services vault sert aussi à Azure Site Recovery (leçon suivante). Règles : le coffre doit être dans la <strong>même région</strong> que la ressource à protéger ; une VM n’est protégée que par <strong>un seul</strong> coffre.</p>'),
    sec('La politique de sauvegarde (backup policy)',
      '<p><strong>Une politique de sauvegarde indique à quelle fréquence prendre une sauvegarde et combien de temps la garder.</strong></p><p><strong>Exemple Contoso :</strong> sauvegarde tous les jours à 22:00, conservée 30 jours ; la sauvegarde du dimanche conservée 12 semaines. Chaque sauvegarde réussie crée un <strong>point de récupération</strong> : une photo datée, à laquelle tu pourras revenir. Avec 30 sauvegardes quotidiennes, tu as 30 points de récupération (plus quelques hebdomadaires).</p><p>La politique <em>Enhanced</em> permet plusieurs sauvegardes par jour.</p><p><strong>Le RPO, en une phrase</strong> : c’est la quantité maximale de données que tu acceptes de perdre, exprimée en temps. Avec une seule sauvegarde par jour à 22:00, tu peux perdre jusqu’à 24 heures de travail (une panne à 21:59 te ramène à la sauvegarde de la veille à 22:00). On y reviendra dans la dernière leçon de supervision.</p>'),
    tr('Une politique fait une sauvegarde par jour à 22:00. Une panne survient à 15:00. Combien d’heures de données peux-tu perdre au maximum, en revenant à la dernière sauvegarde ?', '17 heures : de 22:00 la veille jusqu’à 15:00. Dans le pire cas (panne juste avant 22:00), 24 heures. Pour perdre moins, il faut sauvegarder plus souvent.'),
    sec('Sauvegarder une VM, étape par étape',
      '<ol><li>Tu actives la sauvegarde de <code>vm-web</code> dans le coffre avec la politique choisie. À la première sauvegarde, Azure installe une <strong>extension de sauvegarde</strong> sur la VM (un petit programme ajouté à la machine).</li><li><strong>Snapshot</strong> : Azure prend une photo instantanée des disques. Elle est conservée de 1 à 5 jours : c’est la <strong>restauration instantanée</strong> (rapide, sans attendre le coffre).</li><li><strong>Transfert vers le coffre</strong> : les données sont copiées dans le coffre. La première sauvegarde est <strong>complète</strong>. Les suivantes sont <strong>incrémentielles</strong> : elles ne copient que ce qui a changé depuis la précédente, ce qui est plus rapide et moins cher.</li><li>Un <strong>point de récupération</strong> existe alors dans le coffre.</li></ol>'),
    fig('Schéma : la sauvegarde d’une VM', f2, 'De gauche à droite : la VM, le snapshot instantané (gardé 1 à 5 jours), puis le transfert vers le coffre où se forment les points de récupération. En dessous, la politique décide quand et combien de temps.'),
    sec('Restaurer : trois cas Contoso',
      '<p>Restaurer, c’est choisir un point de récupération et le ramener dans Azure. Selon le besoin :</p><ul><li><strong>Restauration de fichiers (file recovery)</strong> : Azure fournit un script qui monte le point de récupération comme un lecteur sur la machine d’où tu lances le script ; tu copies les fichiers voulus. <em>Cas : la comptable a supprimé le fichier de paie.</em> Le moins d’effort, sans interruption.</li><li><strong>Créer une nouvelle VM</strong> : une VM neuve est créée depuis le point de récupération. Non destructif : idéal pour tester. <em>Cas : tu veux vérifier que la sauvegarde de vm-web est exploitable.</em></li><li><strong>Restaurer les disques</strong> : seuls les disques sont recréés ; tu recrées ou rattaches ensuite la VM. <em>Cas : tu as une configuration réseau particulière à garder.</em></li><li><strong>Remplacer les disques existants</strong> : les disques de la VM sont remplacés par ceux du point de récupération. <em>Cas : vm-web est corrompue et tu veux revenir à lundi.</em> Destructif pour l’état actuel.</li></ul>'),
    co('tip', 'Un simple fichier supprimé ? Utilise la restauration de fichiers, pas la restauration de la VM complète : moins d’effort et aucune interruption.'),
    tr('vm-web est corrompue depuis ce matin. Tu veux la ramener à l’état de lundi, sans créer de nouvelle VM. Quelle option choisis-tu ?', '<strong>Remplacer les disques existants</strong> : les disques de la VM sont remplacés par ceux du point de récupération de lundi. Une nouvelle VM serait un autre choix mais créerait une machine supplémentaire.'),
    sec('Azure Files et le serveur du siège',
      '<ul><li><strong>Azure Files</strong> : le partage de la comptabilité est protégé par des <strong>snapshots de partage</strong> (des photos du partage), dans un Recovery Services vault. Tu peux restaurer le partage entier ou un seul fichier.</li><li><strong>Le serveur de fichiers du siège</strong> n’est pas dans Azure : on installe l’<strong>agent MARS</strong> (<em>Microsoft Azure Recovery Services</em>) sur ce serveur Windows. Il envoie fichiers, dossiers et état du système vers le coffre. DPM / Azure Backup Server sont des outils du même type pour des serveurs d’applications sur site.</li></ul>'),
    sec('Le soft delete : la corbeille du coffre',
      '<h4>Le problème</h4><p>Un attaquant (ou un administrateur pressé) qui obtient l’accès peut supprimer les sauvegardes elles-mêmes. Il ne resterait plus rien.</p><h4>La définition</h4><p><strong>Le soft delete garde les données de sauvegarde supprimées, récupérables, pendant une durée déterminée.</strong> Une corbeille que personne ne peut vider avant l’échéance.</p><h4>Les faits</h4><ul><li>Actif par défaut ; dans les régions publiques d’Azure il est même imposé (« secure by default ») et ne peut plus être désactivé.</li><li>Durée : <strong>14 jours</strong> par défaut, sans coût. Réglable de 14 à 180 jours ; les jours au-delà de 14 sont facturés.</li><li>Il s’applique aussi aux Backup vaults.</li></ul><h4>Exemple déroulé</h4><ol><li>Jour 0 : un pirate supprime la sauvegarde de <code>vm-web</code>.</li><li>Jours 0 à 14 : les données sont conservées. Au jour 5, tu t’en aperçois et tu <strong>annules la suppression</strong> : tout est récupéré.</li><li>Jour 14 : si personne n’a réagi, la purge est définitive.</li></ol>'),
    fig('Schéma : la fenêtre de 14 jours', f3, 'De gauche à droite sur la ligne du temps : au jour 0 la suppression, puis 14 jours pendant lesquels les données sont récupérables (au jour 5 on annule la suppression), puis la purge définitive.'),
    co('trap', 'Piège d’examen : sauvegarder une VM ou un partage Azure Files = Recovery Services vault (pas Backup vault, réservé aux disques, blobs, PostgreSQL, AKS). Le coffre doit être dans la région de la VM. Soft delete : 14 jours par défaut.'),
    sec('Redondance du coffre et restauration dans une autre région',
      '<p>Le coffre lui-même a une redondance : <strong>LRS</strong>, <strong>ZRS</strong> ou <strong>GRS</strong> (GRS par défaut). Elle se choisit <strong>avant la première sauvegarde</strong> : une fois qu’un élément est protégé, on ne peut plus la changer.</p><p>Pour pouvoir <strong>restaurer dans une autre région</strong> (si la région de la VM est en panne), il faut un coffre <strong>GRS</strong> avec l’option <strong>Cross-Region Restore</strong> activée : les points de récupération sont lisibles dans la région jumelée (la région partenaire d’Azure, choisie par Microsoft).</p>'),
    co('trap', 'Piège d’examen : la redondance du coffre ne peut pas être modifiée après la première sauvegarde. Restaurer dans une autre région = coffre GRS avec Cross-Region Restore.'),
    sec('Alertes, rapports, arrêt de la protection',
      '<ul><li><strong>Alertes</strong> : des alertes intégrées préviennent des échecs de sauvegarde ou de restauration ; elles s’appuient sur Azure Monitor et ses action groups (leçon précédente).</li><li><strong>Rapports</strong> : les <em>backup reports</em> se construisent dans Log Analytics (paramètres de diagnostic du coffre) ; la vue centralisée est le <strong>Business Continuity Center</strong>.</li><li><strong>Arrêter la sauvegarde</strong> : tu choisis de conserver les données (elles restent jusqu’à leur expiration) ou de les supprimer (soumises au soft delete).</li></ul>'),
    co('aws', 'Côté AWS : AWS Backup (vault + plan + sélection) ≈ Azure Backup (coffre + politique). Le soft delete d’Azure Backup est actif par défaut (14 jours) ; chez AWS, Vault Lock est une option. La copie inter-régions ≈ Cross-Region Restore (coffre GRS).'),
    co('retain', '<ul><li>La réplication copie aussi les erreurs : elle ne remplace pas une sauvegarde, qui garde des photos datées.</li><li>Un coffre range les sauvegardes : Recovery Services vault pour VM, Azure Files, serveurs ; Backup vault pour disques, blobs, PostgreSQL, AKS. Même région que la ressource.</li><li>Une politique = fréquence + rétention ; chaque sauvegarde crée un point de récupération.</li><li>VM : snapshot instantané (1 à 5 jours) puis transfert vers le coffre ; 1re sauvegarde complète, ensuite incrémentielles.</li><li>Restauration : fichiers (script), nouvelle VM, disques, remplacement des disques.</li><li>Soft delete : suppression récupérable 14 jours par défaut. Redondance du coffre à choisir avant la première sauvegarde ; Cross-Region Restore demande un coffre GRS.</li></ul>')
  ],
  awsBridge: 'AWS Backup (backup vault + backup plan + backup selection) ≈ Azure Backup (Recovery Services ou Backup vault + backup policy). Un snapshot EBS correspond au snapshot instantané de la VM suivi d’un transfert vers le coffre ; la copie inter-régions AWS ≈ Cross-Region Restore (coffre GRS). Le soft delete d’Azure Backup est actif par défaut pendant 14 jours, alors que Vault Lock AWS est une option.',
  keyPoints: [
    'Réplication ≠ sauvegarde : le miroir copie aussi les suppressions ; la sauvegarde garde des photos datées.',
    'Recovery Services vault : VM, Azure Files, SQL/SAP HANA dans VM, MARS, DPM/MABS ; Backup vault : disques, blobs, PostgreSQL, AKS.',
    'Le coffre est dans la même région que la ressource ; une VM = un coffre.',
    'Backup policy = fréquence + rétention ; VM : snapshot (restauration instantanée 1 à 5 jours) puis transfert vers le coffre.',
    'Restauration de VM : nouvelle VM, disques, remplacement ; fichiers via script ; Azure Files par snapshots de partage.',
    'Soft delete : actif par défaut, 14 jours ; redondance LRS/ZRS/GRS à choisir avant la 1re sauvegarde ; Cross-Region Restore : coffre GRS.'
  ],
  glossary: [
    { term: 'Sauvegarde (backup)', def: 'Copie datée de tes données, rangée à part, qui permet de revenir dans le passé.' },
    { term: 'Réplication', def: 'Copie miroir des données (LRS, GRS) : protège d’une panne matérielle, pas d’une suppression.' },
    { term: 'Ransomware', def: 'Logiciel malveillant qui chiffre tes fichiers et réclame une rançon.' },
    { term: 'Recovery Services vault', def: 'Coffre pour sauvegarder VM, Azure Files, SQL/SAP HANA, serveurs (MARS) ; sert aussi à Site Recovery.' },
    { term: 'Backup vault', def: 'Coffre pour des workloads plus récents : disques, blobs, PostgreSQL, AKS.' },
    { term: 'Politique de sauvegarde', def: 'Fréquence des sauvegardes et durée de rétention.' },
    { term: 'Point de récupération', def: 'Une photo datée dans le coffre, à laquelle on peut revenir.' },
    { term: 'RPO', def: 'Quantité maximale de données que tu acceptes de perdre, exprimée en temps.' },
    { term: 'Snapshot', def: 'Photo instantanée d’un disque, gardée 1 à 5 jours pour une restauration rapide.' },
    { term: 'Sauvegarde incrémentielle', def: 'Ne copie que ce qui a changé depuis la sauvegarde précédente.' },
    { term: 'Restauration de fichiers', def: 'Montage d’un point de récupération par script pour copier des fichiers précis.' },
    { term: 'Snapshot de partage', def: 'Photo d’un partage Azure Files, base de sa sauvegarde.' },
    { term: 'Agent MARS', def: 'Microsoft Azure Recovery Services : agent installé sur un serveur Windows pour envoyer fichiers et dossiers vers le coffre.' },
    { term: 'Soft delete', def: 'Les données de sauvegarde supprimées restent récupérables 14 jours par défaut (14 à 180 j configurables).' },
    { term: 'Cross-Region Restore', def: 'Restauration dans la région jumelée ; exige un coffre GRS.' },
    { term: 'Région jumelée', def: 'La région partenaire d’une région Azure, choisie par Microsoft.' },
    { term: 'Business Continuity Center', def: 'Vue centralisée de la protection et de la sauvegarde dans Azure.' }
  ],
  lab: {
    title: 'Sauvegarder et restaurer une VM et un partage Azure Files',
    goal: 'Créer un coffre, protéger une VM et un partage, lancer une sauvegarde et restaurer des fichiers.',
    cost: '~0,30 € si nettoyé dans la journée (VM + stockage de sauvegarde)',
    steps: [
      'Portail > « Recovery Services vaults » > Create : groupe rg-vnb-mo02, nom rsv-lab, région West Europe. Create. Une fois créé : Properties > Backup Configuration > Update : choisis Locally-redundant AVANT toute sauvegarde (changer ensuite est impossible).',
      'Crée une VM Ubuntu vm-bkp (Standard_B1s) dans le même groupe et la même région.',
      'Ouvre vm-bkp > menu Backup (Operations) : choisis le coffre rsv-lab, la politique DefaultPolicy, puis Enable backup.',
      'Ouvre rsv-lab > Backup items > Azure Virtual Machine > vm-bkp > Backup now. Attends la fin du travail (menu Backup jobs) : un point de récupération apparaît.',
      'Restaure : dans vm-bkp (Backup items) > File Recovery > choisis le point > « Download Script » ; exécute-le pour monter le point comme lecteur, copie un fichier, puis Unmount. Essaie ensuite Restore VM > Create new, en lisant les options (nouvelle VM, disques, remplacement) sans valider si tu veux limiter les coûts.',
      'Crée un compte de stockage avec un partage Azure Files « compta ». Dans rsv-lab > Backup : Workload Azure Files > active la sauvegarde du partage.',
      'Supprime un fichier du partage puis restaure-le depuis le snapshot (Backup items > Azure Storage (Azure Files) > compta > File Recovery).',
      'Nettoyage : dans rsv-lab > Backup items, sur chaque élément : Stop backup > Delete Backup Data. Les données supprimées restent 14 jours à cause du soft delete : c’est normal.'
    ],
    cli: '# Coffre, redondance locale AVANT la première sauvegarde\naz group create -n rg-vnb-mo02 -l westeurope\naz backup vault create -g rg-vnb-mo02 -n rsv-lab -l westeurope\naz backup vault backup-properties set -g rg-vnb-mo02 -n rsv-lab --backup-storage-redundancy LocallyRedundant\n# VM, puis activation de la sauvegarde avec la politique par défaut\naz vm create -g rg-vnb-mo02 -n vm-bkp --image Ubuntu2204 --size Standard_B1s --admin-username azureuser --generate-ssh-keys\naz backup protection enable-for-vm -g rg-vnb-mo02 --vault-name rsv-lab --vm vm-bkp --policy-name DefaultPolicy\n# Sauvegarde à la demande, puis liste des points de récupération\naz backup protection backup-now -g rg-vnb-mo02 --vault-name rsv-lab --container-name vm-bkp --item-name vm-bkp --backup-management-type AzureIaasVM --retain-until 01-01-2030\naz backup recoverypoint list -g rg-vnb-mo02 --vault-name rsv-lab --container-name vm-bkp --item-name vm-bkp --backup-management-type AzureIaasVM -o table',
    cleanup: '# Arrêter la protection et supprimer les données de sauvegarde\naz backup protection disable -g rg-vnb-mo02 --vault-name rsv-lab --container-name vm-bkp --item-name vm-bkp --backup-management-type AzureIaasVM --delete-backup-data true --yes\n# Le soft delete garde ces données 14 jours : si la suppression du groupe est refusée, réessaie plus tard\naz group delete -n rg-vnb-mo02 --yes --no-wait',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_10-Implement_Data_Protection.html'
  },
  links: [
    { t: 'Microsoft Learn — Vue d’ensemble des coffres Recovery Services', u: 'https://learn.microsoft.com/fr-fr/azure/backup/backup-azure-recovery-services-vault-overview' },
    { t: 'Microsoft Learn — Architecture de la sauvegarde de VM Azure', u: 'https://learn.microsoft.com/fr-fr/azure/backup/backup-azure-vms-introduction' },
    { t: 'Microsoft Learn — Soft delete pour Azure Backup', u: 'https://learn.microsoft.com/fr-fr/azure/backup/secure-by-default' }
  ],
  flashcards: [
    fc('Pourquoi GRS ne remplace-t-il pas une sauvegarde ?', 'C’est un miroir : une suppression ou un chiffrement par ransomware est copié aussi.'),
    fc('Qu’est-ce qu’un coffre (vault) ?', 'L’espace Azure où les sauvegardes sont rangées.'),
    fc('Quel coffre pour une VM ou un partage Azure Files ?', 'Recovery Services vault.'),
    fc('Quel coffre pour disques, blobs, PostgreSQL, AKS ?', 'Backup vault.'),
    fc('Dans quelle région doit être le coffre ?', 'La même que la ressource à protéger.'),
    fc('Que contient une politique de sauvegarde ?', 'La fréquence et la durée de rétention.'),
    fc('Qu’est-ce qu’un point de récupération ?', 'Une photo datée dans le coffre, à laquelle on peut revenir.'),
    fc('RPO en une phrase ?', 'Quantité maximale de données qu’on accepte de perdre, exprimée en temps.'),
    fc('Les deux étapes d’une sauvegarde de VM ?', 'Snapshot instantané (1 à 5 jours), puis transfert vers le coffre.'),
    fc('Un seul fichier supprimé : quelle restauration ?', 'Restauration de fichiers (script) : le moins d’effort, sans interruption.'),
    fc('Soft delete : durée par défaut ?', '14 jours, sans coût (réglable de 14 à 180 j).'),
    fc('Quand choisir la redondance du coffre, et comment restaurer dans une autre région ?', 'Avant la première sauvegarde ; coffre GRS avec Cross-Region Restore.')
  ],
  quiz: [
    S('mo-02-q1', 'You need to back up an Azure VM and an Azure Files share. Which vault type should you create?', ['Backup vault', 'Recovery Services vault', 'Key Vault', 'Event Hub'], 1, 'Les VM et Azure Files se sauvegardent dans un Recovery Services vault. Le Backup vault est réservé aux workloads plus récents (disques, blobs, PostgreSQL, AKS). Key Vault stocke des secrets, pas des sauvegardes ; Event Hub diffuse des évènements.'),
    S('mo-02-q2', 'A user accidentally deleted one file on a protected VM. You need to restore only that file with the least administrative effort and no interruption. What should you do?', ['Restaurer la VM complète en remplaçant ses disques', 'Utiliser la restauration de fichiers depuis un point de récupération', 'Recréer la VM', 'Activer le soft delete'], 1, 'La restauration de fichiers monte le point de récupération par script, et tu copies le fichier voulu : aucune interruption. Remplacer les disques ou recréer la VM est lourd et interrompt le service ; le soft delete protège les sauvegardes, pas les fichiers de la VM.'),
    M('mo-02-q3', 'Which TWO situations are NOT covered by GRS replication but can be covered by a backup? (Choisis 2 réponses)', ['Un utilisateur supprime un fichier par erreur', 'Un ransomware chiffre les fichiers', 'Un disque tombe en panne', 'Un datacenter est détruit'], [0, 1], 'Un miroir copie la suppression et le chiffrement : seule une sauvegarde datée permet de revenir en arrière. En revanche, la panne d’un disque ou la perte d’un datacenter sont justement couvertes par la redondance.'),
    S('mo-02-q4', 'An administrator deletes the backup data of a VM by mistake. Soft delete is configured with the default setting. Within how long can the data be recovered?', ['24 heures', '14 jours', '30 jours', 'Il est perdu immédiatement'], 1, 'Le soft delete conserve les données supprimées 14 jours par défaut, sans coût (réglable de 14 à 180 jours). Il n’y a donc pas de perte immédiate, et la durée n’est ni 24 heures ni 30 jours par défaut.'),
    Y('mo-02-q5', 'Scénario : Contoso crée un Recovery Services vault.', ['La redondance du coffre peut être modifiée librement après la première sauvegarde.', 'Le coffre est en GRS par défaut.', 'Cross-Region Restore exige un coffre GRS.'], [false, true, true], 'Faux : la redondance se choisit avant la première sauvegarde et ne se change plus une fois un élément protégé. Vrai : GRS est la valeur par défaut. Vrai : Cross-Region Restore lit les points dans la région jumelée, ce qui suppose GRS.'),
    S('mo-02-q6', 'A VM is in West Europe. In which region must its Recovery Services vault be?', ['West Europe', 'Toute région', 'North Europe obligatoirement', 'Une région hors Azure'], 0, 'Le coffre doit se trouver dans la même région que la ressource à protéger. Il n’est pas libre de région, et la région jumelée n’est utilisée que pour restaurer ailleurs, avec un coffre GRS.'),
    O('mo-02-q7', 'Dans quel ordre mets-tu en place la sauvegarde d’une VM ?', ['Créer le coffre dans la région de la VM et vérifier sa redondance', 'Choisir ou créer une politique de sauvegarde', 'Activer la sauvegarde de la VM (snapshot puis transfert vers le coffre)', 'Restaurer depuis un point de récupération'], 'Le coffre et sa redondance viennent d’abord, car la redondance ne se change plus après la première sauvegarde. La politique dit quand et combien de temps ; la sauvegarde crée des points de récupération ; la restauration utilise un de ces points.'),
    S('mo-02-q8', 'You need to protect Azure managed disks and blobs. Which vault type fits?', ['Backup vault', 'Recovery Services vault', 'Un Log Analytics workspace', 'Un compte GRS'], 0, 'Les disques Azure et les blobs relèvent du Backup vault. Le Recovery Services vault concerne VM, Azure Files, SQL/SAP HANA dans VM et serveurs. Un workspace stocke des journaux et la redondance GRS d’un compte ne remplace pas une sauvegarde.'),
    S('mo-02-q9', 'If the region of a VM fails, you want to restore its backup in the paired region. What do you need?', ['Un coffre LRS', 'Un coffre GRS avec Cross-Region Restore activé', 'Un second Recovery Services vault vide', 'Un action group'], 1, 'Cross-Region Restore permet de restaurer dans la région jumelée à partir d’un coffre GRS, car les données y sont répliquées. Un coffre LRS reste dans une seule région ; un coffre vide ne contient aucun point ; un action group envoie des notifications.')
  ]
};

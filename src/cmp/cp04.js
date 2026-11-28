module.exports = {
  id: "cp-04", title: "Exploiter ses VM", minutes: 30,
  hook: "Gérer une flotte de VM, c’est l’entretien d’une voiture de location : tu changes le moteur (redimensionner), tu la déménages dans un autre garage (déplacer), tu verrouilles le coffre (chiffrement), tu fais des photos de l’état à un instant donné (snapshots) et tu gardes un modèle d’origine pour en fabriquer d’autres (image).",
  objectives: [
    "Redimensionner une VM et prévoir désallocation et perte du disque temporaire",
    "Déplacer une VM vers un autre RG, abonnement ou région (Resource Mover)",
    "Comparer SSE, Azure Disk Encryption, encryption at host et CMK avec disk encryption set",
    "Créer snapshots et images, utiliser Azure Compute Gallery",
    "Utiliser redeploy, boot diagnostics, run command"
  ],
  sections: [
    { h: "Redimensionner une VM", html: "<p>Changer de taille (<code>az vm resize</code>) redémarre la VM. Deux cas :</p><ul><li>La nouvelle taille est disponible sur le <strong>cluster matériel</strong> actuel : redimensionnement direct (redémarrage).</li><li>Elle n’est pas disponible sur ce cluster : il faut <strong>désallouer</strong> la VM (ce qui la déplace vers un autre cluster), redimensionner, puis redémarrer. Les IP publiques dynamiques peuvent changer.</li></ul><p>Si la VM est dans un availability set, il peut falloir désallouer <em>toutes</em> les VM du set. Le <strong>disque temporaire est perdu</strong>. Le quota de vCPU de la région doit couvrir la nouvelle taille.</p><pre>az vm list-vm-resize-options -g rg-lab -n vm1\naz vm deallocate -g rg-lab -n vm1\naz vm resize -g rg-lab -n vm1 --size Standard_D4s_v5\naz vm start -g rg-lab -n vm1</pre>" },
    { callout: "trap", html: "Piège d’examen : on te demande l’<strong>ordre</strong> « arrêter / désallouer, redimensionner, démarrer ». Et le piège classique : « les données sur D: après redimensionnement » → perdues." },
    { h: "Déplacer une VM", html: "<ul><li><strong>Autre RG ou autre abonnement</strong> : Move resources (portail, <code>az resource move</code>). Les ressources liées (NIC, disques, IP, NSG, VNet…) doivent être déplacées ensemble ; l’ID change ; la région ne change pas. Il faut les droits sur source et cible (et le provider enregistré).</li><li><strong>Autre région ou zone</strong> : <strong>Azure Resource Mover</strong> prépare, valide et déplace les ressources d’une région à l’autre (VM, disques, NIC, VNet…). À défaut, on recrée la VM à partir d’un snapshot/image copié ou avec Azure Site Recovery.</li></ul>" },
    { h: "Chiffrement des disques", html: "<table><thead><tr><th>Option</th><th>Ce qu’elle chiffre</th><th>Clés</th></tr></thead><tbody><tr><td><strong>SSE</strong> (server-side encryption)</td><td>Données au repos sur les disques managés ; <strong>activé par défaut</strong>, AES-256</td><td>Platform-managed (défaut) ou customer-managed (CMK)</td></tr><tr><td><strong>Encryption at host</strong></td><td>Disques temporaire et caches, et flux vers le stockage : de bout en bout, dès l’hôte</td><td>PMK ou CMK</td></tr><tr><td><strong>Azure Disk Encryption (ADE)</strong></td><td>Volumes OS et données <em>dans la VM</em> (BitLocker Windows, DM-Crypt Linux)</td><td>Secret/clé dans <strong>Azure Key Vault</strong></td></tr><tr><td><strong>CMK avec Disk Encryption Set</strong></td><td>SSE avec ta clé, sur plusieurs disques</td><td>Clé dans Key Vault ou Managed HSM</td></tr></tbody></table><p>ADE exige un Key Vault <strong>dans la même région et le même abonnement</strong> que la VM, avec l’accès au chiffrement de disque (<em>enabled for disk encryption</em>). Le <strong>Disk Encryption Set (DES)</strong> référence la clé du Key Vault et s’associe aux disques, snapshots et images.</p>" },
    { h: "Schéma : les couches de chiffrement", svg: "<svg viewBox='0 0 680 280' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Couches de chiffrement : dans la VM Azure Disk Encryption, sur l’hôte encryption at host, sur le stockage SSE ; Key Vault fournit les clés'><rect class='box2' x='20' y='20' width='420' height='240' rx='10'/><text class='t tb' x='36' y='44'>Chemin des données</text><rect class='box cp' x='40' y='60' width='380' height='46' rx='8'/><text class='t tc' x='230' y='88'>Dans la VM : ADE (BitLocker / DM-Crypt)</text><rect class='box cp' x='40' y='120' width='380' height='46' rx='8'/><text class='t tc' x='230' y='148'>Sur l’hôte : encryption at host (+ temp, caches)</text><rect class='box cp' x='40' y='180' width='380' height='46' rx='8'/><text class='t tc' x='230' y='208'>Stockage : SSE (AES-256, défaut)</text><rect class='box warn' x='500' y='90' width='150' height='90' rx='8'/><text class='t tb tc' x='575' y='125'>Key Vault</text><text class='ts tc' x='575' y='148'>clés / secrets</text><text class='ts tc' x='575' y='165'>même région (ADE)</text><line class='arrow' x1='500' y1='110' x2='420' y2='83' marker-end='url(#arr)'/><line class='arrow' x1='500' y1='135' x2='420' y2='143' marker-end='url(#arr)'/><line class='arrow' x1='500' y1='160' x2='420' y2='203' marker-end='url(#arr)'/><text class='ts tc' x='575' y='215'>via Disk Encryption Set (CMK)</text></svg>", caption: "SSE est toujours là. On ajoute ADE (chiffrement à l’intérieur de l’OS) et/ou encryption at host selon le besoin." },
    { callout: "tip", html: "Quel chiffrement ? « Rien à faire » → SSE par défaut. « Contrôler sa propre clé » → CMK + Disk Encryption Set. « Chiffrer aussi le disque temporaire et les caches » → encryption at host. « Chiffrement dans l’OS avec BitLocker + Key Vault » → ADE." },
    { callout: "aws", html: "Côté AWS : EBS chiffré avec KMS ≈ SSE + CMK ; Key Vault ≈ KMS (mais aussi secrets/certificats). Encryption at host n’a pas d’équivalent direct, EBS encryption couvrant déjà instance store sur Nitro. ADE (BitLocker dans l’OS) n’a pas d’équivalent AWS." },
    { h: "Snapshots et images", html: "<ul><li><strong>Snapshot</strong> : copie en lecture seule d’un disque à un instant donné (crash-consistent). Sert à sauvegarder avant un changement, ou à créer un nouveau disque (<code>az snapshot create</code>, puis <code>az disk create --source</code>). Peut être copié dans une autre région.</li><li><strong>Image</strong> : modèle de VM pour en créer d’autres. Pour la généraliser : Windows <code>sysprep</code>, Linux <code>waagent -deprovision</code>, puis Capture. Une VM <em>spécialisée</em> garde ses identités.</li><li><strong>Azure Compute Gallery</strong> : dépôt d’images versionnées, répliquées dans plusieurs régions, partageables entre abonnements/tenants avec RBAC. Une <em>image definition</em> contient des <em>image versions</em>.</li></ul>" },
    { h: "Redeploy, diagnostics, run command", html: "<ul><li><strong>Redeploy</strong> : migre la VM vers un nouvel hôte (maintenance, problème RDP/SSH inexpliqué). Le disque temporaire est <strong>perdu</strong>, l’IP dynamique peut changer.</li><li><strong>Boot diagnostics</strong> : capture d’écran et journal série pour comprendre un échec de démarrage (stockage managé par défaut).</li><li><strong>Run command</strong> : exécute un script (PowerShell, shell) dans la VM via l’agent, sans connexion réseau directe ; utile quand RDP/SSH est cassé (<code>az vm run-command invoke</code>).</li><li><strong>Gérer la configuration</strong> (Azure Automanage Machine Configuration, en aperçu selon les fonctions) : audit et application d’une configuration souhaitée (DSC) sur les VM.</li></ul>" },
    { callout: "trap", html: "Piège d’examen : « Tu ne peux plus te connecter en RDP à la VM et le NSG est correct » → <strong>Redeploy</strong> (ou reset password). « La VM ne démarre pas, tu veux voir l’écran » → <strong>Boot diagnostics</strong>. « Exécuter un script sans connexion RDP » → <strong>Run command</strong>." }
  ],
  awsBridge: "EC2 → changer de type d’instance (stop/modify/start) ≈ resize (Azure demande parfois la désallocation selon le cluster). AMI ≈ image / Compute Gallery ; snapshot EBS ≈ snapshot de disque managé ; copie inter-région ≈ réplication de gallery ; Resource Mover ≈ migrations manuelles ou AWS Application Migration (approximatif) ; SSM Run Command ≈ Run command ; console de sortie système ≈ boot diagnostics ; KMS ≈ Key Vault/CMK. Le chiffrement au repos est automatique des deux côtés.",
  keyPoints: [
    "Redimensionner redémarre la VM ; si la taille manque sur le cluster : désallouer, redimensionner, démarrer",
    "Le disque temporaire est perdu au redimensionnement et au redeploy",
    "RG/abonnement : Move resources ; région : Azure Resource Mover",
    "SSE est actif par défaut ; ADE (BitLocker/DM-Crypt + Key Vault) et encryption at host sont optionnels",
    "CMK : Disk Encryption Set pointant une clé Key Vault ; ADE exige un Key Vault dans la même région",
    "Snapshot = copie d’un disque ; image = modèle de VM ; Compute Gallery = images versionnées et répliquées",
    "Redeploy (nouvel hôte), boot diagnostics (écran/série), run command (script sans réseau)"
  ],
  glossary: [
    { term: "SSE", def: "Server-side encryption : chiffrement des disques managés au repos, par défaut." },
    { term: "ADE", def: "Azure Disk Encryption : BitLocker/DM-Crypt dans la VM avec Key Vault." },
    { term: "Disk Encryption Set", def: "Ressource liant des disques à une clé CMK de Key Vault." },
    { term: "Encryption at host", def: "Chiffrement de bout en bout dès l’hôte, y compris disque temporaire." },
    { term: "Snapshot", def: "Copie en lecture seule d’un disque à un instant donné." },
    { term: "Azure Compute Gallery", def: "Dépôt d’images versionnées et répliquées." },
    { term: "Azure Resource Mover", def: "Service de déplacement de ressources entre régions." }
  ],
  lab: {
    title: "Redimensionner, snapshot et run command (inspiré LAB_08)",
    goal: "Pratiquer resize, snapshot, run command et boot diagnostics sur la VM de la leçon précédente.",
    cost: "~0,10 € si supprimé dans l’heure",
    steps: [
      "Portail : VM → Size : lis la liste des tailles disponibles, redimensionne vers B2ms (redémarrage).",
      "Écris un fichier sur le disque temporaire, redimensionne vers une autre taille, vérifie qu’il a disparu.",
      "Crée un snapshot du disque OS puis un disque à partir de ce snapshot.",
      "Exécute un script via Run command, ouvre Boot diagnostics.",
      "Active encryption at host (si fonctionnalité activée sur l’abonnement) ou consulte l’onglet Disks → Encryption."
    ],
    cli: "az vm list-vm-resize-options -g rg-lab08 -n vm1 -o table\naz vm resize -g rg-lab08 -n vm1 --size Standard_B2ms\nOSDISK=$(az vm show -g rg-lab08 -n vm1 --query storageProfile.osDisk.managedDisk.id -o tsv)\naz snapshot create -g rg-lab08 -n snap1 --source $OSDISK\naz vm run-command invoke -g rg-lab08 -n vm1 --command-id RunShellScript --scripts 'hostname; df -h'\n# PowerShell\nUpdate-AzVM -ResourceGroupName rg-lab08 -VM $vm",
    cleanup: "az group delete -n rg-lab08 --yes --no-wait",
    ref: "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_08-Manage_Virtual_Machines.html"
  },
  links: [
    { t: "Microsoft Learn — Chiffrement des disques managés", u: "https://learn.microsoft.com/fr-fr/azure/virtual-machines/disk-encryption-overview" },
    { t: "Microsoft Learn — Azure Disk Encryption", u: "https://learn.microsoft.com/fr-fr/azure/virtual-machines/disk-encryption" },
    { t: "Microsoft Learn — Azure Compute Gallery", u: "https://learn.microsoft.com/fr-fr/azure/virtual-machines/azure-compute-gallery" },
    { t: "Microsoft Learn — Azure Resource Mover", u: "https://learn.microsoft.com/fr-fr/azure/resource-mover/overview" }
  ],
  flashcards: [
    { q: "Si la taille voulue n’est pas dispo sur le cluster, que faire ?", a: "Désallouer la VM, redimensionner, redémarrer." },
    { q: "Que perd-on lors d’un resize ou redeploy ?", a: "Le contenu du disque temporaire." },
    { q: "Outil pour déplacer une VM vers une autre région ?", a: "Azure Resource Mover." },
    { q: "Outil pour déplacer vers un autre RG ou abonnement ?", a: "Move resources (az resource move)." },
    { q: "Chiffrement activé par défaut sur les disques managés ?", a: "SSE avec clés gérées par la plateforme." },
    { q: "ADE s’appuie sur quoi ?", a: "BitLocker (Windows) / DM-Crypt (Linux) et Azure Key Vault." },
    { q: "Quelle ressource permet une CMK sur des disques ?", a: "Disk Encryption Set." },
    { q: "Encryption at host chiffre en plus de SSE quoi ?", a: "Le disque temporaire et les caches, de bout en bout." },
    { q: "Snapshot vs image ?", a: "Snapshot = copie d’un disque ; image = modèle pour créer des VM." },
    { q: "Rôle d’Azure Compute Gallery ?", a: "Stocker, versionner et répliquer des images, avec partage RBAC." },
    { q: "RDP cassé, NSG correct : action ?", a: "Redeploy la VM (ou reset password)." },
    { q: "Exécuter un script dans la VM sans RDP/SSH ?", a: "Run command." }
  ],
  quiz: [
    { id: "cp-04-q1", type: "single", q: "Tu veux redimensionner une VM vers une taille indisponible sur son cluster actuel. Que dois-tu faire ?", choices: ["Redimensionner à chaud directement", "Désallouer la VM, redimensionner, puis démarrer", "Supprimer la VM", "Passer par Resource Mover"], answer: 1, explain: "La désallocation libère le cluster et permet de choisir une taille d’un autre cluster. Le redimensionnement à chaud échoue ; supprimer est excessif ; Resource Mover sert aux changements de région." },
    { id: "cp-04-q2", type: "single", q: "Your company needs to move a VM and its resources to a different Azure region. Which service should you use?", choices: ["Move resources between resource groups", "Azure Resource Mover", "Azure Backup", "Azure Policy"], answer: 1, explain: "Resource Mover déplace des ressources entre régions. Move resources garde la même région ; Backup et Policy n’ont pas ce rôle." },
    { id: "cp-04-q3", type: "single", q: "Les disques managés doivent être chiffrés avec une clé que tu contrôles dans Key Vault, sur plusieurs disques. Que crées-tu ?", choices: ["Un Disk Encryption Set", "Un snapshot", "Une Compute Gallery", "Une règle NSG"], answer: 0, explain: "Le Disk Encryption Set référence la clé Key Vault et s’associe aux disques (CMK). Les autres ressources ne gèrent pas de clés." },
    { id: "cp-04-q4", type: "single", q: "Tu veux un chiffrement BitLocker dans l’OS Windows avec des clés dans Key Vault. Quelle fonction ?", choices: ["SSE par défaut", "Azure Disk Encryption", "Encryption at host", "Resource lock"], answer: 1, explain: "ADE utilise BitLocker/DM-Crypt avec Key Vault. SSE et encryption at host chiffrent hors de l’OS ; un lock n’est pas du chiffrement." },
    { id: "cp-04-q5", type: "single", q: "Tu ne peux plus te connecter en RDP à une VM, les règles NSG sont correctes et un redémarrage n’aide pas. Quelle action ?", choices: ["Redeploy la VM", "Agrandir le disque OS", "Changer la région", "Créer un snapshot"], answer: 0, explain: "Redeploy migre la VM vers un nouvel hôte et règle souvent les problèmes de connexion. Le disque, la région et le snapshot n’adressent pas la cause." },
    { id: "cp-04-q6", type: "multi", q: "Que perd-on ou que peut-il se passer lors d’un redeploy ? (Choisis 2 réponses)", choices: ["Le contenu du disque temporaire", "Une IP publique dynamique peut changer", "Le disque OS", "Les disques de données"], answer: [0, 1], explain: "Le disque temporaire est vidé et l’IP dynamique peut changer. Disques OS et de données persistent." },
    { id: "cp-04-q7", type: "multi", q: "Quelles propositions sont vraies pour Azure Disk Encryption ? (Choisis 2 réponses)", choices: ["Il utilise un Key Vault", "Le Key Vault doit être dans la même région que la VM", "Il est activé par défaut sur toutes les VM", "Il remplace SSE"], answer: [0, 1], explain: "ADE exige un Key Vault dans la même région. Il n’est pas activé par défaut, et SSE reste actif en plus." },
    { id: "cp-04-q8", type: "yesno", q: "Tu gères des images de VM pour plusieurs régions. Indique si chaque énoncé est vrai.", statements: ["Azure Compute Gallery peut répliquer des images dans plusieurs régions", "Un snapshot est un modèle pour créer des VM généralisées", "Une image doit être généralisée (sysprep/deprovision) pour être réutilisable comme modèle"], answer: [true, false, true], explain: "La Gallery réplique les versions d’images. Un snapshot est une copie de disque, pas un modèle généralisé. La généralisation est nécessaire pour un modèle générique." },
    { id: "cp-04-q9", type: "order", q: "Dans quel ordre redimensionner une VM vers une taille d’un autre cluster ?", items: ["Désallouer la VM", "Redimensionner la VM", "Démarrer la VM", "Vérifier le contenu du disque temporaire"], explain: "On désalloue, on redimensionne, on démarre, puis on constate que le disque temporaire est vidé." }
  ]
};

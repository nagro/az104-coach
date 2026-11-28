module.exports = {
  id: "cp-05", title: "Conteneurs : ACR, ACI, Container Apps", minutes: 30,
  hook: "Une image de conteneur, c’est la recette plus tous les ingrédients pré-pesés dans une boîte scellée ; un conteneur, c’est le plat en train d’être cuisiné à partir de cette boîte. Le registre (ACR) est l’entrepôt des boîtes ; ACI te prête une cuisinière à la minute ; Container Apps est un restaurant entier qui ouvre plus de cuisines quand la salle se remplit, et ferme quand il n’y a personne.",
  objectives: [
    "Expliquer image vs conteneur en quelques phrases",
    "Choisir un SKU d’Azure Container Registry et connaître l’authentification",
    "Déployer un container group ACI (CPU, mémoire, restart policy)",
    "Comprendre environnement, révisions et scaling (HTTP, KEDA, scale to zero) dans Container Apps",
    "Choisir entre ACI, Container Apps et App Service ; situer AKS"
  ],
  sections: [
    { h: "Image et conteneur en 3 phrases", html: "<p>Une <strong>image</strong> est un paquet figé et versionné contenant ton application et ses dépendances (système minimal compris). Un <strong>conteneur</strong> est une instance en cours d’exécution de cette image, isolée mais partageant le noyau de l’hôte (donc bien plus léger qu’une VM). Une image se construit une fois (<code>docker build</code>) et se déploie partout, de manière identique.</p>" },
    { h: "Azure Container Registry (ACR)", html: "<p>ACR est un registre Docker/OCI privé et managé pour stocker tes images (<code>monregistre.azurecr.io/app:1.0</code>). Le nom est <strong>unique globalement</strong> (5-50 caractères alphanumériques).</p><table><thead><tr><th>SKU</th><th>À retenir</th></tr></thead><tbody><tr><td><strong>Basic</strong></td><td>Dev/test, stockage et débit limités</td></tr><tr><td><strong>Standard</strong></td><td>Production courante, plus de stockage et débit</td></tr><tr><td><strong>Premium</strong></td><td>Le plus de débit/stockage ; <strong>géo-réplication</strong>, private link/endpoints, zone redundancy, content trust, clés CMK</td></tr></tbody></table><p><strong>Authentification</strong> : <em>admin user</em> (login/mot de passe partagé, désactivé par défaut, à éviter), <strong>identité Entra ID</strong> (utilisateur, service principal ou <strong>managed identity</strong> avec les rôles <code>AcrPull</code> / <code>AcrPush</code>), tokens limités à un dépôt.</p><pre>az acr create -g rg-lab -n coachacr$RANDOM --sku Basic\naz acr build -r &lt;registre&gt; -t app:1.0 .   # build dans le cloud\naz acr login -n &lt;registre&gt;</pre>" },
    { callout: "trap", html: "Piège d’examen : géo-réplication = <strong>Premium</strong> uniquement. Pour qu’un service (ACI, Container Apps, App Service) tire une image sans mot de passe : <strong>managed identity + rôle AcrPull</strong>, pas l’admin user." },
    { h: "Azure Container Instances (ACI)", html: "<p><strong>ACI</strong> exécute un ou plusieurs conteneurs <em>sans gérer de serveur ni d’orchestrateur</em>, facturé à la seconde (CPU/mémoire). Démarrage en secondes.</p><ul><li><strong>Container group</strong> : unité de déploiement ; ses conteneurs partagent hôte, réseau (même IP, ports) et volumes (comme un pod).</li><li><strong>Ressources</strong> : tu demandes CPU et mémoire par conteneur ; la somme est celle du groupe, limitée par la région.</li><li><strong>Restart policy</strong> : <code>Always</code> (défaut, service permanent), <code>OnFailure</code>, <code>Never</code> (tâche ponctuelle : le groupe s’arrête et la facturation aussi).</li><li><strong>OS</strong> : Linux ou Windows (un groupe = un seul OS).</li><li>IP publique avec label DNS, ou VNet (subnet délégué). Volumes : Azure Files, emptyDir, secret.</li></ul><pre>az container create -g rg-lab -n aci1 --image mcr.microsoft.com/azuredocs/aci-helloworld --dns-name-label coach$RANDOM --ports 80 --cpu 1 --memory 1.5 --restart-policy Always</pre>" },
    { h: "Azure Container Apps", html: "<p><strong>Container Apps</strong> exécute des conteneurs sans gérer Kubernetes (il tourne dessus mais tu ne le vois pas). Concepts :</p><ul><li><strong>Environnement</strong> : frontière commune (réseau, journaux) d’une ou plusieurs apps ; peut être intégré à un VNet.</li><li><strong>Révisions</strong> : un snapshot immuable de la configuration de l’app. Un changement de template crée une nouvelle révision ; le trafic peut être réparti entre révisions (blue/green, tests A/B).</li><li><strong>Scaling</strong> : règles <strong>HTTP</strong> (requêtes concurrentes), TCP ou <strong>KEDA</strong> (files Service Bus, Event Hubs, Storage Queue, CPU/mémoire, cron…). Minimum de réplicas <strong>0 = scale to zero</strong> (aucun coût de calcul actif, démarrage à froid). Maximum configurable.</li><li><strong>Ingress</strong> : externe (Internet) ou interne (environnement) ; HTTPS automatique. Plans Consumption (par usage) et Dedicated (workload profiles).</li><li>Intégrations : Dapr, jobs, identités managées, secrets.</li></ul><pre>az containerapp env create -g rg-lab -n env1 -l westeurope\naz containerapp create -g rg-lab -n app1 --environment env1 --image mcr.microsoft.com/k8se/quickstart:latest --target-port 80 --ingress external --min-replicas 0 --max-replicas 5</pre>" },
    { h: "Schéma : ACR et les trois cibles", svg: "<svg viewBox='0 0 680 300' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Un registre ACR alimente ACI, Container Apps, App Service et AKS ; arbre de choix selon le besoin'><rect class='box2 cp' x='20' y='110' width='150' height='80' rx='8'/><text class='t tb tc' x='95' y='145'>ACR</text><text class='ts tc' x='95' y='168'>images privées</text><rect class='box' x='260' y='20' width='200' height='60' rx='8'/><text class='t tb tc' x='360' y='46'>ACI</text><text class='ts tc' x='360' y='66'>tâche simple, à la seconde</text><rect class='box ok' x='260' y='110' width='200' height='80' rx='8'/><text class='t tb tc' x='360' y='138'>Container Apps</text><text class='ts tc' x='360' y='158'>microservices, scale to zero</text><text class='ts tc' x='360' y='176'>révisions, HTTP/KEDA</text><rect class='box' x='260' y='220' width='200' height='60' rx='8'/><text class='t tb tc' x='360' y='246'>AKS</text><text class='ts tc' x='360' y='266'>Kubernetes complet</text><line class='arrow' x1='170' y1='135' x2='258' y2='55' marker-end='url(#arr)'/><line class='arrow' x1='170' y1='150' x2='258' y2='150' marker-end='url(#arr)'/><line class='arrow' x1='170' y1='165' x2='258' y2='245' marker-end='url(#arr)'/><text class='ts' x='490' y='55'>Pas d’orchestration, burst</text><text class='ts' x='490' y='150'>Mise à l’échelle auto sans K8s</text><text class='ts' x='490' y='250'>Contrôle total du cluster</text></svg>", caption: "Du plus simple (ACI) au plus puissant (AKS) ; Container Apps est le bon milieu pour la plupart des apps web/API en conteneurs." },
    { h: "Quand choisir quoi", html: "<table><thead><tr><th>Besoin</th><th>Choix</th></tr></thead><tbody><tr><td>Stocker des images privées</td><td>ACR</td></tr><tr><td>Lancer vite un conteneur isolé, tâche batch, test</td><td>ACI</td></tr><tr><td>API / microservices avec autoscale, scale to zero, révisions</td><td>Container Apps</td></tr><tr><td>Site web classique, PaaS, slots, domaine personnalisé</td><td>App Service (cp-06), éventuellement en conteneur</td></tr><tr><td>Contrôle complet de Kubernetes</td><td>AKS (hors périmètre détaillé AZ-104)</td></tr></tbody></table>" },
    { callout: "trap", html: "Piège d’examen : ACI n’a <strong>pas d’autoscale natif</strong> ni de révisions ; « scale to zero + règles KEDA » = <strong>Container Apps</strong>. Un container group ACI n’a qu’un seul OS et une seule IP partagée par tous ses conteneurs." },
    { callout: "aws", html: "Côté AWS : ACR ≈ ECR ; ACI ≈ Fargate (tâche seule, sans cluster) ; Container Apps ≈ ECS sur Fargate + autoscaling, ou App Runner (plus proche) ; AKS ≈ EKS ; App Service conteneur ≈ Elastic Beanstalk Docker. Un container group ≈ une task ECS avec plusieurs conteneurs." }
  ],
  awsBridge: "ECR → ACR (SKU Basic/Standard/Premium ; réplication inter-régions = Premium) ; Fargate → ACI (à la tâche) ou Container Apps (service avec autoscale) ; App Runner → Container Apps ; ECS/EKS → AKS. Rôle IAM pour ECR pull → managed identity + AcrPull. Scale to zero natif dans Container Apps, absent d’ECS standard.",
  keyPoints: [
    "Image = paquet figé ; conteneur = instance en exécution de cette image",
    "ACR : Basic, Standard, Premium ; géo-réplication, private endpoints = Premium ; préférer identités (AcrPull) à l’admin user",
    "ACI : container group (réseau/volumes partagés), CPU/mémoire, restart policy Always/OnFailure/Never, Linux ou Windows",
    "Container Apps : environnement, révisions immuables, scaling HTTP/TCP/KEDA, scale to zero",
    "ACI = tâche simple ; Container Apps = apps/microservices avec autoscale ; AKS = Kubernetes complet",
    "Facturation ACI à la seconde ; Container Apps selon plan Consumption ou Dedicated"
  ],
  glossary: [
    { term: "Image", def: "Paquet figé et versionné contenant application et dépendances." },
    { term: "ACR", def: "Azure Container Registry : registre privé d’images." },
    { term: "Container group", def: "Ensemble de conteneurs ACI partageant hôte et réseau." },
    { term: "Restart policy", def: "Comportement de redémarrage d’un container group : Always, OnFailure, Never." },
    { term: "Révision", def: "Version immuable de la configuration d’une container app." },
    { term: "KEDA", def: "Kubernetes Event-Driven Autoscaling : mise à l’échelle selon événements." },
    { term: "Scale to zero", def: "Réduire à 0 réplica quand il n’y a pas de trafic." }
  ],
  lab: {
    title: "ACI et Container Apps (inspiré LAB_09b et LAB_09c)",
    goal: "Déployer un conteneur ACI, puis une Container App avec scaling HTTP, tester une nouvelle révision.",
    cost: "~0,10 € si supprimé dans l’heure ; Container Apps Consumption a un quota gratuit mensuel",
    steps: [
      "Portail : Container instances → Create, image mcr.microsoft.com/azuredocs/aci-helloworld, DNS label, port 80 ; ouvre le FQDN.",
      "Observe CPU/mémoire demandés et la restart policy ; consulte Logs.",
      "Crée un environnement Container Apps et une app avec l’image quickstart, ingress externe.",
      "Règles de scale : min 0, max 5, HTTP concurrent requests 10. Observe le passage à zéro puis le démarrage à froid.",
      "Modifie une variable d’environnement : une nouvelle révision est créée, répartis le trafic 50/50."
    ],
    cli: "az group create -n rg-lab09 -l westeurope\naz container create -g rg-lab09 -n aci1 --image mcr.microsoft.com/azuredocs/aci-helloworld --dns-name-label coachaci$RANDOM --ports 80 --cpu 1 --memory 1.5\naz containerapp env create -g rg-lab09 -n env1 -l westeurope\naz containerapp create -g rg-lab09 -n app1 --environment env1 --image mcr.microsoft.com/k8se/quickstart:latest --target-port 80 --ingress external --min-replicas 0 --max-replicas 5\naz containerapp revision list -g rg-lab09 -n app1 -o table",
    cleanup: "az group delete -n rg-lab09 --yes --no-wait",
    ref: "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_09c-Implement-Azure-Container-Apps.html"
  },
  links: [
    { t: "Microsoft Learn — Azure Container Registry", u: "https://learn.microsoft.com/fr-fr/azure/container-registry/container-registry-intro" },
    { t: "Microsoft Learn — Azure Container Instances", u: "https://learn.microsoft.com/fr-fr/azure/container-instances/container-instances-overview" },
    { t: "Microsoft Learn — Azure Container Apps", u: "https://learn.microsoft.com/fr-fr/azure/container-apps/overview" },
    { t: "Microsoft Learn — Mise à l’échelle dans Container Apps", u: "https://learn.microsoft.com/fr-fr/azure/container-apps/scale-app" }
  ],
  flashcards: [
    { q: "Image vs conteneur ?", a: "Image = paquet figé ; conteneur = instance en exécution." },
    { q: "SKU d’ACR ?", a: "Basic, Standard, Premium." },
    { q: "SKU requis pour la géo-réplication ACR ?", a: "Premium." },
    { q: "Rôles ACR pour tirer / pousser une image ?", a: "AcrPull / AcrPush." },
    { q: "Pourquoi éviter l’admin user d’ACR ?", a: "Identifiant partagé et mot de passe : préférer les identités Entra ID." },
    { q: "Qu’est-ce qu’un container group ACI ?", a: "Ensemble de conteneurs partageant hôte, réseau et volumes." },
    { q: "Restart policies ACI ?", a: "Always, OnFailure, Never." },
    { q: "OS supportés par ACI ?", a: "Linux et Windows (un seul OS par groupe)." },
    { q: "Qu’est-ce qu’une révision Container Apps ?", a: "Un snapshot immuable de la configuration de l’app." },
    { q: "Types de règles de scale Container Apps ?", a: "HTTP, TCP, et personnalisées (KEDA)." },
    { q: "Scale to zero : comment ?", a: "Régler le nombre minimal de réplicas à 0." },
    { q: "Équivalent AWS d’ACI ?", a: "AWS Fargate (tâche sans cluster)." }
  ],
  quiz: [
    { id: "cp-05-q1", type: "single", q: "Your company needs a private container registry with geo-replication to several regions. Which ACR SKU is the minimum?", choices: ["Basic", "Standard", "Premium", "Free"], answer: 2, explain: "La géo-réplication est réservée au SKU Premium. Basic et Standard ne l’offrent pas ; il n’y a pas de SKU Free." },
    { id: "cp-05-q2", type: "single", q: "Tu veux exécuter une tâche batch dans un conteneur, sans serveur ni orchestrateur, avec arrêt de la facturation à la fin. Quelle solution ?", choices: ["AKS", "Azure Container Instances avec restart policy Never", "App Service Premium", "Une VM F-series"], answer: 1, explain: "ACI avec restart policy Never exécute une tâche puis s’arrête (facturation à la seconde). AKS et la VM demandent de la gestion ; App Service est facturé en continu." },
    { id: "cp-05-q3", type: "single", q: "Une API en conteneur doit passer à 0 réplica sans trafic et monter selon les requêtes HTTP. Quel service ?", choices: ["Azure Container Instances", "Azure Container Apps", "Azure Container Registry", "Availability set"], answer: 1, explain: "Container Apps supporte le scale to zero et les règles HTTP/KEDA. ACI n’a pas d’autoscale ; ACR stocke seulement des images." },
    { id: "cp-05-q4", type: "single", q: "Une Container App doit tirer ses images d’ACR sans stocker de mot de passe. Que fais-tu ?", choices: ["Activer l’admin user et copier le mot de passe", "Donner à la managed identity de l’app le rôle AcrPull sur le registre", "Rendre le registre public", "Utiliser le rôle Owner"], answer: 1, explain: "Managed identity + AcrPull est la méthode sans secret, au moindre privilège. L’admin user est un secret partagé, un registre public expose les images, Owner donne trop de droits." },
    { id: "cp-05-q5", type: "single", q: "Dans un container group ACI, comment les conteneurs communiquent-ils entre eux ?", choices: ["Via une IP différente par conteneur", "Via localhost : ils partagent le même réseau", "Via Azure Firewall", "Ils ne peuvent pas communiquer"], answer: 1, explain: "Les conteneurs d’un groupe partagent IP et ports, donc localhost. Pas d’IP par conteneur ; pas besoin de pare-feu." },
    { id: "cp-05-q6", type: "multi", q: "Quelles affirmations sur Azure Container Apps sont vraies ? (Choisis 2 réponses)", choices: ["Une nouvelle révision est créée à chaque changement de template", "Le trafic peut être réparti entre plusieurs révisions", "Elle exige que tu administres les nœuds Kubernetes", "Elle ne supporte pas de scale par événements"], answer: [0, 1], explain: "Révisions et répartition du trafic sont natifs. Les nœuds Kubernetes sont gérés par Azure ; KEDA permet le scale par événements." },
    { id: "cp-05-q7", type: "multi", q: "Quelles fonctions ne sont disponibles qu’avec ACR Premium ? (Choisis 2 réponses)", choices: ["Géo-réplication", "Private endpoints", "Push d’images", "Authentification Entra ID"], answer: [0, 1], explain: "Géo-réplication et private link sont Premium. Push et Entra ID existent dans tous les SKU." },
    { id: "cp-05-q8", type: "yesno", q: "Tu hésites entre services de conteneurs. Indique si chaque énoncé est vrai.", statements: ["ACI facture à la seconde le CPU et la mémoire", "ACI propose l’autoscale par règles KEDA", "Un container group ACI peut mélanger conteneurs Linux et Windows"], answer: [true, false, false], explain: "La facturation ACI est à la seconde. Pas d’autoscale KEDA dans ACI (c’est Container Apps). Un groupe n’a qu’un OS." },
    { id: "cp-05-q9", type: "order", q: "Dans quel ordre déployer une application conteneurisée depuis un registre privé ?", items: ["Créer l’ACR", "Construire et pousser l’image", "Donner AcrPull à l’identité du service", "Créer la Container App avec l’image"], explain: "Le registre d’abord, puis l’image, puis le droit de lecture, puis le service qui la consomme." }
  ]
};

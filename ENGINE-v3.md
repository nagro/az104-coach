# AZ-104 Coach — évolutions v3 (décision PO + expert cognitif, 2026-12-04)

Retour de l'apprenant après la semaine 1 :
- Il a pris du retard (travail tard, fatigue, leçons réseau difficiles). Les messages « En retard » / « Rattrapage » le STRESSENT.
- Les leçons de 40-45 min sont trop longues d'une traite : il décroche au-delà de ~30 min (il a quitté l'école depuis longtemps). Il demande des méthodes de timeboxing.
- Il veut utiliser d'autres clés que Anthropic pour le tuteur (OpenAI, etc.).

Code : src/parts/ (p1.html, j1.js…j5.js, tokens) → `node src/build.js` → index.html + artifact.html. Tests : `node src/check.js`, `node src/smoke.js`. Ne pas modifier content/*.json ni les autres fichiers de src/. Incrémenter CACHE dans sw.js. Ne PAS faire de commit git.
Contrat de page et design : voir ENGINE.md (tokens clair/sombre, mobile d'abord, accessibilité). Ton des textes : bienveillant, factuel, jamais culpabilisant. Aucun mot « retard », « en retard », « rattrapage », « échec » dans l'interface.

## 1. Plan glissant (remplace le plan au calendrier)
- L'écran Aujourd'hui ne calcule plus « Jour N » à partir de la date. Il affiche **« Ta prochaine étape »** : la première partie de leçon non terminée dans l'ordre du plan (plan.json.days → lessons), avec un gros bouton « Commencer (≈ 15 min) » / « Reprendre ».
- Remplacer les blocs « Rattrapage » / statut « En retard » par :
  - « Où tu en es » : leçons terminées / total, parties terminées, barre de progression neutre (couleur accent, pas rouge).
  - « Projection » : avec le rythme réel des 7 derniers jours (minutes d'étude ou parties terminées par jour, au moins 3 jours de données sinon utiliser l'objectif quotidien), date estimée de fin du programme ; comparée à la date d'examen. Message neutre, ex. « À ce rythme, tu termines le 29 déc. Ton examen est le 24 déc. » + 2 options : « Ajuster mon rythme » (va à #prefs, section rythme) et « Voir des pistes » (texte : alléger les révisions du jour, reporter l'examen — Microsoft permet de reprogrammer gratuitement jusqu'à 24 h avant —, ajouter une micro-séance le week-end). Si en avance ou dans les temps : message encourageant court.
- Plan (#plan) : garder la grille des jours, mais statuts uniquement « Fait », « En cours », « À venir ». Le « jour courant » = celui qui contient la prochaine étape, pas la date.
- Préférences : section « Mon rythme » : date d'examen, minutes par jour (20, 30, 45, 60), jours d'étude par semaine (3 à 7), durée d'un bloc focus (15, 20, 25 min). Bouton « Recalculer » qui met à jour la projection.
- Garder la migration douce des dates (ne rien casser dans l'état existant). Les champs startDate/examDate restent ; startDate ne sert plus qu'à l'historique.

## 2. Leçons découpées en parties (chunking)
- Découper chaque leçon à l'affichage en **parties de ~10-15 min** : regrouper les sections consécutives en partant des sections qui ont un titre `h` (début de partie candidat), en cumulant une estimation de durée : mots du html / 160 mots par min + 2 min par SVG + 2 min par `try` + 3 min par widget ; couper au premier `h` qui ferait dépasser 15 min. Le `recap` va toujours dans la partie 1 ; le `retain`, le rappel actif, le lab et le quiz forment la **dernière partie** (« Bilan : rappel actif + quiz »), le lab étant marqué « optionnel, à faire quand tu as 30 min ». Fonction pure `splitLesson(lesson) → [{title, sections, minutes}]` testée dans smoke.js (toutes les leçons du contenu réel : aucune partie de lecture > 20 min, aucune vide).
- Vue leçon : en-tête « Partie k / n · ≈ m min », sommaire cliquable des parties (on peut revenir en arrière librement), boutons « Partie précédente » / « J'ai fini cette partie → suivante ». À la fin d'une partie de lecture : petit écran de pause « Bien joué. Pause de 5 min ? » avec 1 question de rappel tirée des flashcards de la leçon (recto → bouton « Voir »), et deux boutons « Continuer » / « Je m'arrête là » (retour à Aujourd'hui).
- État : `lessons[id].parts = [indices terminés]`, `lessons[id].lastPart`. La leçon est « done » quand toutes les parties sont terminées (dernière partie = quiz soumis). Fusion multi-appareils : union des parties. Rester compatible avec les leçons déjà marquées done.
- Route : `#l-<id>` ouvre la dernière partie non terminée ; `#l-<id>-p<k>` ouvre la partie k (k à partir de 1).

## 3. Timeboxing et focus
- Remplacer le Pomodoro par un **« Bloc focus »** visible sur Aujourd'hui : durée = préférence (défaut 20 min), puis pause 5 min ; après 3 blocs, pause longue 15 min. Démarrer un bloc ouvre la prochaine partie. Pendant le bloc : compte à rebours en en-tête (sticky, discret), écran d'intention avant de démarrer : « Pendant ce bloc, je vais : … » (pré-rempli avec le titre de la partie) et une case « Téléphone en mode silencieux / notifications coupées ».
- Fin de bloc : son doux optionnel (Web Audio, seulement après interaction, réglable), message « Stop. Note en une phrase ce que tu as compris. » (champ ajouté au journal du jour), puis pause.
- Compteur du jour : « blocs focus : 2 · 40 min » (activity[date].min et .blocks).
- Ajouter dans la page Méthode une section **« Tenir sa concentration (timeboxing) »** : blocs courts de 20 min (Pomodoro adapté), commencer petit (règle des 2 minutes : « juste ouvrir la partie 1 »), intention écrite avant le bloc, environnement (téléphone dans une autre pièce, un seul onglet), pause vraiment hors écran (marcher, boire) = mode diffus, ne pas étudier fatigué après 22 h : mieux vaut 1 bloc frais le matin que 3 blocs épuisés, se concentrer sur le processus (« faire 2 blocs ») et non le produit (« finir le module »), garder une trace visible des blocs faits (chaîne), une micro-révision le matin (5 cartes) au réveil ou dans les transports. Chaque technique : 2-3 phrases + « Dans l'app : … ».

## 4. Tuteur multi-fournisseurs
Préférences « Tuteur IA » : choisir un fournisseur :
- **Anthropic** (existant : clé, modèle, en-tête anthropic-dangerous-direct-browser-access).
- **Compatible OpenAI** avec préréglages d'URL de base : OpenAI `https://api.openai.com/v1`, Google Gemini `https://generativelanguage.googleapis.com/v1beta/openai`, Mistral `https://api.mistral.ai/v1`, OpenRouter `https://openrouter.ai/api/v1`, Groq `https://api.groq.com/openai/v1`, DeepSeek `https://api.deepseek.com/v1`, Personnalisé (champ URL libre, ex. Ollama local `http://localhost:11434/v1`).
  - Clé API (password), champ modèle en texte libre + bouton « Lister les modèles » (`GET {base}/models` avec `Authorization: Bearer`, remplit une liste de suggestions `datalist` ; si échec, message clair).
  - Appel : `POST {base}/chat/completions` `{model, stream:true, messages:[{role:'system',content:...},{role:'user',content:prompt}], max_tokens:1024}` avec `Authorization: Bearer <clé>` (OpenRouter : ajouter `HTTP-Referer: location.origin` et `X-Title: AZ-104 Coach`). Lire le flux SSE : lignes `data: {...}` → `choices[0].delta.content` ; fin `data: [DONE]`. Si `stream` échoue, retomber sur une requête sans stream (`choices[0].message.content`).
  - Bouton « Tester » : envoie « Réponds juste OK » et affiche le résultat ou l'erreur. Erreur réseau / CORS → message : « Ce fournisseur refuse peut-être les appels directs depuis un navigateur. Essaie OpenRouter ou Google Gemini. »
- Stockage : localStorage uniquement, une entrée par fournisseur (`az104coach.tutor` = {provider, base, model} et `az104coach.key.<provider>` pour la clé). Migrer l'ancienne clé Anthropic (LS_API/LS_MODEL).
- Note en clair dans Préférences : la clé reste sur l'appareil, l'appel part directement du navigateur vers le fournisseur ; mettre une limite de dépense ; certains fournisseurs ont une offre gratuite limitée (Google AI Studio, modèles gratuits d'OpenRouter) — formuler sans promettre de chiffres.
- L'ordre de priorité reste : `sample` (claude.ai) > fournisseur configuré > tuteur masqué avec lien « Activer le tuteur ».
- Le libellé du tuteur indique le fournisseur et le modèle utilisés.

## 5. Tests
- smoke.js : splitLesson sur tout le contenu réel (aucune partie de lecture > 20 min, aucune vide, recap en partie 1, quiz en dernière partie) ; projection de fin (fonction pure, cas en avance / en retard / sans données) ; parseur SSE OpenAI sur un exemple ; fusion des parties de deux états.
- Vérifie qu'aucune chaîne « retard » / « Rattrapage » ne subsiste dans src/parts (grep).
- `node src/build.js`, `node src/check.js`, `node src/smoke.js` doivent passer.
Compte rendu : fichiers modifiés, résultats, points non faits.

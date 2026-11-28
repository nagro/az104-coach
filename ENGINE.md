# AZ-104 Coach — spécification de l'application (ING logiciel)

Lire d'abord `SPEC.md` (format du contenu) et `content/plan.json` (plan 25 jours). Le contenu JSON est produit en parallèle par d'autres agents : NE PAS l'attendre. Pour développer, créer un petit jeu d'essai `content/_sample.json` (2 leçons complètes conformes à SPEC.md, avec SVG, widget, 4 types de questions) et le référencer temporairement ; l'app doit tolérer un module manquant (fetch 404 → ignoré, message discret).

## Livrable
UN fichier `C:\Users\guynk\az104-coach\index.html` autonome (CSS + JS inline, aucun framework, aucune lib externe sauf Google Fonts). Taille visée < 250 Ko. Il sera publié comme Artifact claude.ai avec les fichiers `content/*.json` à côté (chargés par `fetch('content/plan.json')` puis chaque module en URL relative).

### Contrat de page Artifact (OBLIGATOIRE)
- Pas de `<!doctype>`, `<html>`, `<head>`, `<body>` : le fichier commence par `<title>AZ-104 Coach</title>`, puis `<meta name="claude:viewport-fit-sides" content="cover">`, le `<link>` Google Fonts, `<style>`, le markup, `<script>`.
- Gouttière latérale : `padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px))` sur le wrapper principal ; `padding-block` pour le vertical. Aucun scroll horizontal à 360px. Tables, SVG larges, `pre` dans des conteneurs `overflow-x:auto`. `min-width:0` sur les enfants flex/grid contenant du texte.
- Thème : tous les tokens de couleur sur `:root` (clair), redéfinis dans `@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){...; color-scheme:dark} }` ET `:root[data-theme="dark"]{...; color-scheme:dark}`. `body{background:var(--bg);color:var(--fg)}`. Aucune couleur littérale hors des blocs de tokens.
- Interdits / inopérants : `alert/confirm/prompt` (faire des confirmations dans la page), `window.print`, liens `download`, iframes. Liens externes en `<a href target="_blank" rel="noopener">`.
- Routage par hash simple : `#today` (défaut), `#plan`, `#library`, `#review`, `#quiz`, `#exam`, `#stats`, `#tools`, `#method`, `#prefs`, et `#l-<lessonId>` (ex. `#l-net-01`). Seulement lettres/chiffres/tirets. Ne pas utiliser `settings`, `sidebar`, `customize`, `upgrade`, `downloads`.
- `prefers-reduced-motion` respecté, focus visible, contrôles accessibles au clavier, cibles tactiles ≥ 44px.

### Direction visuelle
« Carnet de terrain d'un admin cloud » : fond papier légèrement bleuté en clair (pas crème), ardoise profonde en sombre ; accent bleu Azure profond ; couleurs sémantiques par domaine (identity violet-bleu, storage ambre, compute vert, network cyan/bleu, monitor rouge-corail, prereq gris-ardoise). Titres en "Space Grotesk", texte "Inter", code/chiffres "JetBrains Mono" (Google Fonts, avec fallbacks système). Pas d'emoji comme icônes de section, pas de dégradé violet, pas de cartes arrondies partout : cartes seulement pour les éléments interactifs. `font-variant-numeric: tabular-nums` pour les chiffres.
Mobile d'abord : barre de navigation basse fixe sur mobile (5 entrées : Aujourd'hui, Plan, Révisions, Quiz, Plus), barre latérale ou haute sur desktop (≥ 900px). Respecter `env(safe-area-inset-bottom)` sur la barre basse.

### Classes SVG à fournir (utilisées par le contenu)
Définir en CSS (via tokens, valables clair/sombre) : `.box, .box2, .line, .dash, .arrow, .net, .id, .st, .cp, .mon, .ok, .ko, .warn, .t, .ts, .tb, .tm, .tc` — voir SPEC.md (formes: fill+stroke ; texte: fill=fg, font-size 14/11px, `.tc{text-anchor:middle}`). Injecter une fois dans la page un `<svg width=0 height=0>` caché contenant `<defs><marker id="arr" ...>` (flèche dont la couleur suit `currentColor`/token). Les SVG de contenu sont insérés tels quels (contenu de confiance) dans un conteneur `overflow-x:auto` avec `max-width:100%` et hauteur auto. Classes HTML : `.mono .hl .bin .ok .ko`.

## Données et synchronisation (capabilities `db`, `user`, `sample`)
Lire les définitions de types :
`C:\Users\guynk\AppData\Local\Temp\claude\bundled-skills\2.1.332\7fcea620236c2d6ef64cdc5fff9b5b94\artifact-capabilities\0.2.99\claude.d.ts`, `db.d.ts`, `user.d.ts`, `sample.d.ts` (Read tool).
- `const db = await window.claude?.use?.("db")` — peut être `null` (ou `window.claude` absent en local) : l'app doit fonctionner entièrement avec `localStorage` seul (try/catch sur chaque accès).
- `const user = await claude.use("user")`, `const uid = await user.id()`.
- Document d'état unique : `db.doc("data/users/" + uid + "/coach/state")` (chemin pair = document ; vérifier la grammaire dans db.d.ts). Taille < 256 KiB : garder l'historique compact (limiter tableaux, ex. 400 dernières réponses).
- Stratégie : état en mémoire → miroir `localStorage` immédiat → écriture db « debounce » 2 s, une écriture à la fois, seulement si changé. Chaque état porte `updatedAt` (ms) et `deviceId`. Au démarrage : charger local, puis `get()` distant ; prendre le plus récent ; ensuite `onSnapshot` (un seul abonnement) : si le distant est plus récent et vient d'un autre deviceId → fusionner (fusion simple : union des leçons terminées, pour chaque carte SRS garder celle avec `lastReview` le plus récent, concat+dédoublonnage de l'historique par id, journal par date). Timer 10 s sur le premier chargement distant. Pastille d'état dans l'en-tête : « Synchronisé », « Synchronisation… », « Hors ligne — local uniquement ».
- Sauvegarde manuelle de secours dans #prefs : bouton « Copier ma progression » (clipboard + fallback sélection d'un textarea) et zone « Coller pour restaurer ».

### Modèle d'état
```js
{ v:1, updatedAt, deviceId,
  startDate:"2026-11-28", examDate:"2026-12-23", dailyGoalMin:90, onboarded:false,
  lessons: { "net-01": { done:true, doneAt, quizScore:0.8, recallDone:true, visits:3 } },
  cards: { "<cardKey>": { box:0..6, due:"YYYY-MM-DD", lastReview:ms, lapses:0, reps:0 } },   // cardKey = lessonId+"#f"+index (flashcards) ou questionId (questions ratées)
  answers: [ { qid, ok:true, conf:"sure|unsure|guess", at:ms, mode:"lesson|daily|exam|review" } ],  // max 600
  exams: [ { at, n, score1000, byDomain:{identity:0.7,...}, durationS } ],
  activity: { "2026-11-28": { min: 42, cards: 20, q: 10 } },
  journal: { "2026-11-28": "ce qui était difficile…" } }
```

## Écrans / fonctionnalités
1. **Onboarding** (1er lancement) : 3 écrans courts : (a) dates début/examen (défauts ci-dessus), objectif minutes/jour ; (b) « Comment cette app te fait apprendre » (5 principes en une ligne chacun) ; (c) démarrer.
2. **Aujourd'hui (#today)** : « Jour N / 25 » (N = jours depuis startDate + 1, borné), J-x avant examen, thème du jour, leçons du jour (statut), retard éventuel (leçons des jours passés non faites, listées en premier : « Rattrapage »), compteur de révisions SRS dues, bouton « Défi du jour » (quiz), série (streak) de jours actifs, jauge « Préparation à l'examen » (0-100 % : moyenne pondérée par poids d'examen de la maîtrise par domaine × couverture), minuteur Pomodoro 25/5 intégré (mode focus/diffus, temps ajouté à activity), un « conseil de méthode » du jour tiré de la liste Méthode. Un champ journal « Une chose qui m'a résisté aujourd'hui ». Si `day.mock` → carte « Examen blanc ». Si `day.review` → carte « Révision interleavée <domaine> ».
3. **Plan (#plan)** : les 25 jours en frise/grille avec statut (fait / partiel / à venir / en retard), clic → détail des leçons. Permet de revenir sur n'importe quel jour.
4. **Bibliothèque (#library)** : modules → leçons (statut, score), recherche plein texte (titres, keyPoints, flashcards, glossaire), onglet Glossaire (agrégation de tous les `glossary`, trié, filtrable).
5. **Leçon (#l-id)** : en-tête (module, domaine, minutes, objectifs), `hook` mis en valeur, sections dans l'ordre (html, svg+caption, callouts typés : trap « Piège d'examen », tip « Astuce », aws « Pont AWS », widgets), bloc `awsBridge`, **Rappel actif** (textarea « Sans regarder, écris les idées clés » → bouton « Comparer » révèle keyPoints, auto-évaluation 3 niveaux), **Lab** (objectif, coût, étapes cochables, `cli` dans `pre` avec bouton Copier, nettoyage, lien ref), liens Microsoft Learn, **Quiz de la leçon** (moteur de quiz ci-dessous, avec feedback immédiat), bouton « Terminer la leçon » → done, ajoute les flashcards de la leçon au paquet SRS (due = demain). Navigation leçon précédente/suivante dans l'ordre du plan. **Tuteur** (si `sample` dispo) : boutons « Explique autrement », « Analogie AWS », « Teste mon explication (Feynman) » (textarea → Claude évalue l'explication de l'apprenant en 5 lignes : juste / manquant / faux), et question libre ; contexte envoyé = titre + keyPoints + texte brut des sections (tronqué ~6000 caractères) ; réponse streamée via `onText` ; réponse rendue en texte (textContent, paragraphes), jamais en innerHTML. Masquer si `use("sample")` est null.
6. **Révisions (#review)** : répétition espacée type Leitner : boîtes 0..6, intervalles [0,1,2,4,7,12,20] jours. Cartes dues mélangées entre domaines (interleaving), recto → « Retourner » → verso → 4 boutons Raté (box=0, due demain) / Difficile (box inchangée, due +1) / Bien (box+1) / Facile (box+2). Les questions ratées en quiz deviennent des cartes « question » (affiche la question puis la bonne réponse + explication). Limite 40 cartes/session, compteur restant. Fin : résumé.
7. **Moteur de quiz** (partagé) : types single (radio), multi (cases, « Choisis N »), yesno (chaque énoncé Oui/Non), order (liste mélangée réordonnable par boutons ↑ ↓ — pas de drag obligatoire). Avant de valider : choix de confiance « Sûr / Hésitant / Au hasard » (calibration, illusion de compétence). Mode feedback immédiat (leçon, défi) ou différé (examen). Mélanger l'ordre des choix en gardant la correspondance. Enregistrer chaque réponse dans `answers`.
8. **Défi du jour (#quiz)** : 10 questions : jusqu'à 4 des leçons du jour, le reste interleavé depuis les leçons déjà terminées, pondéré vers les domaines les plus faibles et les questions ratées ; si rien de terminé, prendre les leçons du jour. Score + temps + « questions à revoir ».
9. **Examen blanc (#exam)** : choix 50 questions / 100 min ou court 20 q / 40 min. Tirage pondéré par poids des domaines (plan.examDomains, hors prereq), chronomètre, marquer pour revue, navigation libre, pas de feedback avant la fin. Score sur 1000 (seuil 700), détail par domaine, revue complète des réponses avec explications. Historique des examens.
10. **Statistiques (#stats)** : maîtrise par domaine (barres, avec poids d'examen), courbe des scores d'examens blancs, heatmap d'activité sur les jours du plan, calibration (taux de bonnes réponses quand « Sûr » vs « Hésitant » vs « Au hasard » — message si « Sûr » < 80 %), 10 leçons les plus faibles avec lien « Revoir ». SVG fait main, couleurs via tokens, échelles correctes.
11. **Outils (#tools)** : les 4 widgets en pleine page : `cidr`, `subnet-trainer`, `scope`, `binary` (spécifiés dans SPEC.md). Implémenter avec soin :
   - cidr : entrée « 10.1.0.0/22 » → réseau, masque décimal et binaire (octets colorés partie réseau/hôte), broadcast, première/dernière adresse, total, utilisables classique (−2) et Azure (−5, avec liste des 5 réservées : .0 réseau, .1 passerelle, .2 et .3 DNS Azure, dernière broadcast). Bouton « Découper en /n » listant les sous-réseaux.
   - subnet-trainer : question aléatoire (ex. « Combien d'adresses utilisables Azure dans un /27 ? », « À quel réseau appartient 10.0.5.130/25 ? », « Plus petit préfixe pour 60 VM dans Azure ? », « Ces deux plages se chevauchent-elles ? »), saisie, correction expliquée pas à pas, score de session.
   - scope : schéma cliquable Management group racine → MG → Subscription → Resource Group → Ressource ; choisir un scope d'attribution de rôle et une Policy → met en évidence ce qui hérite ; textes explicatifs.
   - binary : 8 interrupteurs (128…1) ↔ nombre décimal, dans les deux sens, défi aléatoire.
   Les widgets sont des fonctions `mountWidget(name, el)` réutilisées dans les leçons.
12. **Méthode (#method)** : page « Apprendre à apprendre » : mode concentré / diffus, chunking, Pomodoro, rappel actif, répétition espacée, interleaving, illusions de compétence, technique Feynman, palais de mémoire (exemple : les 6 redondances de stockage LRS→RA-GZRS), sommeil & sport, procrastination (focus sur le processus), technique d'examen « commencer par le difficile, basculer vers le facile » + gestion du temps AZ-104. Chaque principe : 2-4 phrases + « Dans cette app : <fonction> ». Rédiger ce contenu en français (tu peux le coder en dur dans le JS).
13. **Préférences (#prefs)** : dates, objectif, thème (système/clair/sombre via `data-theme` sur `document.documentElement`, mémorisé en localStorage), export/import, réinitialisation avec confirmation dans la page.

## Robustesse
- Tout le rendu de valeurs venant de `sample` ou de l'utilisateur via `textContent`. Le contenu des JSON (html/svg) est de confiance → innerHTML.
- Aucun appel réseau autre que `fetch` relatif des JSON et les capabilities.
- `window.claude?.hot` : ignorer.
- Test local : `node serve.js` (écrire `serve.js` : serveur statique minimal sur http://localhost:8104 servant le dossier) — l'app doit tourner en local sans `window.claude` (mode local).
- Code organisé en sections commentées : state, sync, content, router, views, quiz engine, srs, widgets, tutor.
- À la fin : `node --check` sur le JS extrait (écrire un petit script qui extrait le contenu du `<script>` dans un fichier temporaire et le vérifie), et rapport : fonctionnalités faites / non faites.

# AZ-104 Coach

Application web (un seul fichier `index.html`, sans dépendance) pour préparer l'examen Microsoft AZ-104 en 25 jours : leçons, rappel actif, répétition espacée, quiz, examen blanc, statistiques, outils réseau.

## Lancer en local

```
node serve.js
```

Puis ouvre http://localhost:8104. Sans compte, la progression est enregistrée dans le navigateur (localStorage).

Vérifier la syntaxe du JavaScript : `node src/check.js`.
Régénérer `index.html` après modification des sources : `node src/build.js`.

## Publier sur GitHub Pages

1. Crée un dépôt **public** nommé `az104-coach` sur GitHub.
2. Dans ce dossier : `git init`, `git add .`, `git commit -m "AZ-104 Coach"`, `git branch -M main`, `git remote add origin https://github.com/<ton-compte>/az104-coach.git`, `git push -u origin main`.
3. Sur GitHub : Settings → Pages → Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Après une minute, l'app est disponible sur `https://<ton-compte>.github.io/az104-coach/`.

Le dépôt public ne contient que l'application et le contenu des cours, jamais ta progression.

## Synchroniser ta progression entre appareils

Dans l'app : Préférences → Synchronisation. Le guide pas à pas y est affiché. En résumé :

1. Crée un dépôt **privé** `az104-progress`.
2. Crée un jeton fine-grained (https://github.com/settings/personal-access-tokens/new), limité à ce seul dépôt, permission Contents = Read and write.
3. Saisis ton nom d'utilisateur et le jeton, clique « Tester la connexion » puis « Enregistrer ». Répète sur chaque appareil.

Le jeton reste dans le navigateur de l'appareil, jamais dans la progression synchronisée. Hébergée comme Artifact claude.ai, l'app se synchronise automatiquement avec le compte Claude.

## Tuteur IA (optionnel)

Hors claude.ai : Préférences → Tuteur IA, saisis une clé API Anthropic (stockée uniquement sur l'appareil) et choisis le modèle.

## Installer comme application

L'app est une PWA : sur Android/desktop, bouton « Installer l'app » dans Préférences ; sur iPhone, Safari → Partager → Sur l'écran d'accueil. Elle fonctionne hors ligne une fois visitée.

## Mettre à jour le contenu

Les leçons sont dans `content/*.json` (format décrit dans `SPEC.md`), listées dans `content/plan.json`. Modifie les fichiers, puis `git commit` et `git push` : le service worker récupère le nouveau contenu en ligne (réseau d'abord). Si tu modifies `index.html` ou `sw.js`, incrémente `CACHE` dans `sw.js` pour forcer le rafraîchissement.

# Charte pédagogique v2 — « Je ne dois jamais avoir à deviner »

Retour de l'apprenant sur la v1 (leçon net-01) : « trop hermétique », « bâclé », « j'ai dû poser plein de questions pour comprendre les exemples et je n'y arrive toujours pas », « tu as supposé que je maîtrise des choses que je n'ai pas encore lues ».
Exemple de faute de la v1 : la section « Adresses privées et publiques » de net-01 utilise /8, /12, CIDR, « routée », NAT, RFC 1918, multicast, loopback, link-local, APIPA, CGNAT alors que rien de cela n'a été expliqué. Le tableau des plages est donné sans dire comment le lire.

Cette charte PRIME sur SPEC.md pour tout ce qui concerne la rédaction (SPEC.md reste la référence du format JSON).

## Le lecteur
- Sait se servir d'un ordinateur et d'un navigateur ; a cliqué dans la console AWS « sur le tas » sans théorie.
- Ne connaît PAS : le binaire, les réseaux (adresse, masque, routeur, passerelle, DNS, port, pare-feu), le monde Microsoft (Windows Server, Active Directory, domaine, Entra), le vocabulaire cloud théorique (région, zone, SLA, redondance, haute disponibilité…).
- Il lit les leçons DANS L'ORDRE du plan (content/plan.json). Il ne connaît que ce que les leçons précédentes ont expliqué.

## Règle d'or
**Aucun mot technique, sigle, notation ou chiffre « magique » n'apparaît avant d'avoir été expliqué en français courant.**
- S'il a été expliqué dans une leçon PRÉCÉDENTE : on peut l'utiliser, avec un rappel d'une phrase la première fois dans la leçon (« Rappel : le masque est… »).
- S'il appartient à une leçon SUIVANTE : soit on ne le mentionne pas, soit on l'explique ici en une phrase simple et complète (pas « vu en leçon 4 » tout seul).
- Les détails non nécessaires pour comprendre ou pour l'examen sont SUPPRIMÉS (ex. APIPA, CGNAT dans net-01). Une liste d'exceptions n'est gardée que si chaque élément est expliqué et utile.
- Les noms Microsoft/Azure en anglais sont traduits et expliqués à leur première apparition.

## Structure obligatoire de chaque leçon (sections, dans l'ordre)
1. `{ "callout": "recap", "html": ... }` — **Avant de commencer** : ce que tu dois savoir des leçons précédentes (2-5 puces, chacune réexpliquée en une phrase). Pour la toute première leçon : « Rien. On part de zéro. »
2. Le **hook** existant (champ `hook`) : le problème concret que la leçon résout, dans la vie réelle d'un admin.
3. Pour CHAQUE notion nouvelle, une section (ou un groupe de sections) qui suit ce chemin :
   a. **Le problème** : pourquoi cette notion existe (une situation concrète).
   b. **L'image** : une analogie du quotidien (adresse postale, immeuble, badge, courrier…) — puis où l'analogie s'arrête.
   c. **La définition** : simple, une phrase, en gras.
   d. **Un exemple entièrement déroulé** : chaque étape écrite, chaque nombre justifié, aucun « on voit que ». Si un tableau apparaît, une phrase dit comment le lire (« Lis la première ligne ainsi : … »).
   e. **L'erreur fréquente** ou le piège.
   f. Une **vérification** : section `{ "try": { "q": "...", "a": "..." } }` — une question courte et sa réponse détaillée (l'app cache la réponse derrière un bouton).
4. Les schémas SVG : la légende (`caption`) dit **comment lire le schéma** (« De gauche à droite : … »). Pas de schéma qui utilise un terme non encore expliqué.
5. `{ "callout": "retain", "html": ... }` — **À retenir** en fin de leçon (avant le quiz) : 4-7 phrases simples (en plus de `keyPoints`).
6. Les callouts `trap` (piège d'examen), `tip`, `aws` restent, mais un callout ne doit jamais introduire de notion nouvelle non expliquée.

## Style
- Phrases courtes. Une idée par paragraphe. Tutoiement. Pas de jargon pour faire sérieux.
- Exemples concrets et locaux quand c'est possible (une PME à Cotonou, la box Internet de la maison, un bureau de 20 personnes).
- Les nombres d'un exemple sont cohérents d'un bout à l'autre de la leçon (on suit le même réseau, la même entreprise).
- Pas de « simplement », « évidemment », « il suffit de » : si c'était évident, l'apprenant n'aurait pas de questions.
- Une leçon peut durer 35-45 min (champ `minutes`) : mieux vaut plus long et clair que court et hermétique.

## Quiz, flashcards, keyPoints, glossaire
- Une question ne porte QUE sur ce qui a été expliqué dans cette leçon ou les précédentes. Pas de question piège sur un détail non enseigné.
- Chaque `explain` est autonome : il redonne le raisonnement complet, pas seulement « la bonne réponse est B ».
- Les flashcards : une idée, des mots déjà expliqués.
- Le glossaire contient TOUS les termes techniques utilisés dans la leçon, avec une définition en français courant.

## Ce qui ne change pas
- Les ids des leçons, l'ordre du plan, le format JSON (SPEC.md), les règles SVG (classes, pas de couleurs littérales), les faits déjà vérifiés contre Microsoft Learn (ne pas modifier un chiffre sans source).
- Les ids de questions existants peuvent être conservés ou remplacés (format `<lessonId>-qN`, uniques).

## Auto-contrôle obligatoire avant de rendre
Pour chaque leçon, établis la **liste des termes techniques dans l'ordre de première apparition** et, pour chacun, où il est expliqué (leçon précédente X / section Y de cette leçon). Tout terme utilisé avant son explication est une faute à corriger. Mets cette liste dans ton compte rendu (forme compacte).

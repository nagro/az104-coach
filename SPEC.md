# AZ-104 Coach — cahier des charges commun (PO + expert cognitif + expert éducatif)

Apprenant : profil ops/dev, a pratiqué AWS « sur le tas », JAMAIS Microsoft (ne connaît ni AD DS, ni Entra ID, ni domaine Windows, ni GPO, ni Kerberos). Lacunes en réseau : binaire, adressage IPv4, masques, CIDR, sous-réseaux, routage, NAT, DNS. Francophone (Bénin). Examen AZ-104 dans 25 jours (début 2026-11-28, examen ~2026-12-23).

Langue de tout le contenu : FRANÇAIS, ton direct et concret, tutoiement. Termes techniques Azure gardés en anglais quand c'est le nom officiel (Resource Group, Storage account, Network Security Group…) avec traduction la 1re fois. L'examen est souvent passé en anglais : donner le terme anglais exact.

## Principes pédagogiques (Learning How to Learn + Microsoft Learn/Labs)
- Chunking : une leçon = un « chunk » de 20-30 min, une idée maîtresse.
- Partir du concret : chaque leçon commence par un `hook` (analogie de la vie réelle, ex. « un VNet c'est un immeuble, les subnets ce sont les étages, le NSG c'est le vigile »).
- Pont AWS : `awsBridge` = équivalent AWS et différences pièges (ex. Security Group AWS ≈ NSG mais NSG a des règles DENY et des priorités).
- Illustré : au moins 1 schéma SVG par leçon (2-3 pour les leçons denses). Voir règles SVG plus bas.
- Rappel actif : `keyPoints` (4-7 points) que l'app cache derrière « écris ce que tu retiens ».
- Répétition espacée : `flashcards` (8-12 par leçon), question courte / réponse courte, une seule idée par carte.
- Pièges d'examen : callouts `trap` (ce que Microsoft teste vraiment : limites, SKU, ordre des opérations, « quelle est la solution la MOINS coûteuse / avec le MOINS d'effort administratif »).
- Pratique : `lab` inspiré des labs officiels MicrosoftLearning AZ-104 (https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/) et des sandbox Microsoft Learn, avec étapes portail + commandes `az` CLI ET/OU PowerShell, coût, nettoyage.
- Quiz style examen : `quiz` 6-10 questions par leçon, formulées comme à l'examen (scénario « Your company has… You need to… What should you do? »), mélange de types, chaque question avec explication de la bonne réponse ET pourquoi les autres sont fausses.

## Format de fichier (STRICT — l'app le parse)
Chaque agent de contenu écrit UN fichier JSON valide dans `C:\Users\guynk\az104-coach\content\<fichier>.json` :

```json
{
  "module": "net",
  "title": "Fondamentaux réseau",
  "domain": "prereq",
  "lessons": [ LESSON, ... ]
}
```
`domain` ∈ `prereq | identity | storage | compute | network | monitor`.

LESSON :
```json
{
  "id": "net-01",
  "title": "Le binaire et l'adresse IPv4",
  "minutes": 25,
  "hook": "Analogie concrète (2-4 phrases).",
  "objectives": ["Convertir un octet en binaire", "..."],
  "sections": [
    { "h": "Titre de section", "html": "<p>HTML simple</p>" },
    { "h": "Schéma : ...", "svg": "<svg viewBox='0 0 640 300' ...>...</svg>", "caption": "Légende" },
    { "callout": "trap", "html": "Piège d'examen : ..." },
    { "callout": "tip", "html": "..." },
    { "callout": "aws", "html": "Côté AWS : ..." },
    { "widget": "cidr" }
  ],
  "awsBridge": "Paragraphe AWS → Azure.",
  "keyPoints": ["...", "..."],
  "glossary": [ { "term": "CIDR", "def": "..." } ],
  "lab": {
    "title": "...",
    "goal": "...",
    "cost": "Gratuit | ~0,10 € si supprimé dans l'heure",
    "steps": ["Portail : ...", "..."],
    "cli": "az group create -n rg-lab -l westeurope\n...",
    "cleanup": "az group delete -n rg-lab --yes --no-wait",
    "ref": "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_04-Implement_Virtual_Networking.html"
  },
  "links": [ { "t": "Microsoft Learn — ...", "u": "https://learn.microsoft.com/fr-fr/..." } ],
  "flashcards": [ { "q": "...", "a": "..." } ],
  "quiz": [ QUESTION, ... ]
}
```
Le `lab` est optionnel pour les leçons purement théoriques (mettre alors un exercice papier dans `lab` avec `cost: "Papier"` et pas de `cli`).

QUESTION — 4 types :
```json
{ "id": "net-01-q1", "type": "single", "q": "...", "choices": ["A","B","C","D"], "answer": 2, "explain": "..." }
{ "id": "net-01-q2", "type": "multi",  "q": "... (Choisis 2 réponses)", "choices": [...], "answer": [0,3], "explain": "..." }
{ "id": "net-01-q3", "type": "yesno",  "q": "Scénario commun ...", "statements": ["Énoncé 1", "Énoncé 2", "Énoncé 3"], "answer": [true,false,true], "explain": "..." }
{ "id": "net-01-q4", "type": "order",  "q": "Dans quel ordre ...?", "items": ["étape 1 correcte", "étape 2", "étape 3", "étape 4"], "explain": "..." }
```
(`order` : `items` sont donnés DANS LE BON ORDRE, l'app les mélange.) Viser par leçon : ~60 % single, 20 % multi, 10-20 % yesno, 0-10 % order. Ids uniques `<lessonId>-qN`.

### Règles HTML (champ `html`, `caption`, `callout`)
- Sous-ensemble : `p, ul, ol, li, strong, em, code, pre, table, thead, tbody, tr, th, td, br, h4, span, kbd`.
- ATTRIBUTS EN APOSTROPHES SIMPLES (`class='x'`), jamais de guillemets doubles → pas d'échappement JSON. Pas de style inline, pas de script. Apostrophes françaises : utiliser le caractère typographique ’ dans le texte pour éviter les conflits (ou simplement aucune contrainte : dans une chaîne JSON l'apostrophe droite ' est légale).
- Classes autorisées dans le HTML : `mono`, `hl` (surlignage), `bin` (bloc binaire monospace), `ok`, `ko`.

### Règles SVG (thème clair/sombre automatique)
- `<svg viewBox='0 0 W H' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='...'>`, largeur logique 560-720, pas de width/height fixes.
- Attributs en apostrophes simples. AUCUNE couleur littérale (#xxx, rgb, named) : uniquement des classes que l'app définit :
  - formes : `box` (fond neutre + trait), `box2` (fond légèrement teinté), `line` (trait sans fond), `dash` (trait pointillé), `arrow` (trait + utiliser `marker-end='url(#arr)'` — l'app injecte le marker `#arr` globalement, ne PAS le redéfinir)
  - accents par domaine (fond teinté + trait coloré) : `net`, `id`, `st`, `cp`, `mon`, `ok`, `ko`, `warn`
  - texte : `t` (texte normal 14px), `ts` (petit 11px), `tb` (gras), `tm` (monospace), `tc` (centré : text-anchor middle) — combinables : `class='t tc'`
- Textes courts dans les schémas, police ≥ 11px, laisser de la marge dans le viewBox. Pas de `<style>` dans le SVG, pas de `<script>`, pas d'images externes.
- Préférer des schémas qui MONTRENT le mécanisme (paquets qui traversent un NSG, héritage de rôles du management group au RG, octets en binaire découpés par le masque…), pas des décorations.

### Widgets disponibles (sections `{ "widget": "<nom>" }`)
- `cidr` : calculatrice CIDR (adresse/masque → réseau, broadcast, plage, nb hôtes, nb utilisables Azure = total − 5, masque en binaire).
- `subnet-trainer` : générateur infini d'exercices de sous-réseautage.
- `scope` : explorateur de hiérarchie Azure (management group → subscription → RG → ressource) montrant l'héritage RBAC/Policy.
- `binary` : convertisseur octet ↔ binaire interactif (8 interrupteurs 128..1).

## Qualité attendue
- Exactitude Azure 2025-2026 (Microsoft Entra ID et non « Azure AD », Azure Monitor Agent et non MMA, Basic Load Balancer et IP publique Basic retirés le 30/09/2025, accès par défaut sortant des VM retiré pour les nouveaux VNets, etc.). Si une valeur chiffrée est incertaine, ne pas l'inventer.
- Le contenu suit le Study Guide officiel AZ-104 (https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104). Vérifie rapidement ta partie si tu as un outil web, sans y passer plus de quelques minutes.
- JSON VALIDE : à la fin, valide avec `node -e "JSON.parse(require('fs').readFileSync('<chemin>','utf8'))"` et corrige jusqu'à succès. Vérifie aussi que chaque `answer` est un index valide et que les ids sont uniques.
- Écrire le fichier en plusieurs passes si besoin (par ex. écrire un script Node `build-<module>.js` dans `C:\Users\guynk\az104-coach\src\` qui construit l'objet en JS — plus sûr pour l'échappement — puis l'exécuter pour produire le JSON). Recommandé.

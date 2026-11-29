const { T, A, R, svg, BX, B, S, M, Y, O, sec, fig, co, fc, tr } = require('./lib');

const col = (x, lines) => lines.map((s, i) => T(x + 62, 175 + i * 16, s, 'ts tc')).join('');
const f1 = svg(700, 290, 'La méthode de lecture d’une question en cinq étapes, appliquée à un exemple',
  BX(10, 15, 124, 100, '1. Question', ['la dernière', 'phrase'], 'net') +
  BX(149, 15, 124, 100, '2. Scénario', ['les faits utiles', 'seulement'], 'net') +
  BX(288, 15, 124, 100, '3. Mots-clés', ['les contraintes', 'qui tranchent'], 'warn') +
  BX(427, 15, 124, 100, '4. Éliminer', ['barre les', 'réponses fausses'], 'net') +
  BX(566, 15, 124, 100, '5. Choisir', ['relis la', 'contrainte'], 'ok') +
  A(134, 65, 149, 65) + A(273, 65, 288, 65) + A(412, 65, 427, 65) + A(551, 65, 566, 65) +
  T(10, 145, 'Exemple : VM1 sans IP publique, RDP depuis un navigateur, effort minimal.', 'ts') +
  R(10, 155, 124, 100, 'box2') + col(10, ['Quel service', 'faut-il déployer ?']) +
  R(149, 155, 124, 100, 'box2') + col(149, ['VM1 sans IP', 'publique, RDP', 'depuis Internet']) +
  R(288, 155, 124, 100, 'box2') + col(288, ['« navigateur »', '« effort minimal »']) +
  R(427, 155, 124, 100, 'box2') + col(427, ['B : client VPN', 'C : site entier', 'D : pas admin']) +
  R(566, 155, 124, 100, 'ok') + col(566, ['A : Azure', 'Bastion']));

const bar = (i, label, w, txt, c) =>
  T(10, 40 + i * 50, label, 't') + R(230, 20 + i * 50, w, 30, c) + T(230 + w + 10, 40 + i * 50, txt, 't tb');
const f2 = svg(700, 270, 'Poids des cinq domaines de l’examen',
  bar(0, 'Identités et gouvernance', 315, '20-25 %', 'id') +
  bar(1, 'Calcul (compute)', 315, '20-25 %', 'cp') +
  bar(2, 'Stockage', 245, '15-20 %', 'st') +
  bar(3, 'Réseau virtuel', 245, '15-20 %', 'net') +
  bar(4, 'Supervision et maintenance', 175, '10-15 %', 'mon'));

module.exports = {
  id: 'exam-01', title: 'L’examen AZ-104 : format, stratégie et lecture d’une question', minutes: 30, domain: 'monitor',
  hook: 'Tu as passé des semaines à apprendre. Le jour J, deux candidats qui savent la même chose n’obtiennent pas le même score : l’un a lu la question trop vite et a répondu à côté, l’autre a repéré le mot « moins coûteux » qui tranchait entre deux réponses valables. L’examen se prépare comme une épreuve : on connaît le terrain, le règlement et sa méthode.',
  objectives: [
    'Connaître le format de l’examen (durée, score, types de questions, règles)',
    'Savoir ce que permet et ne permet pas l’accès à Microsoft Learn pendant l’examen',
    'Appliquer une méthode de lecture en cinq étapes sur une question d’examen',
    'Gérer son temps et utiliser « hard start, jump to easy »',
    'Connaître les règles de repassage et de renouvellement'
  ],
  sections: [
    co('recap', '<p><strong>Rappels avant de commencer.</strong> Il n’y a rien de nouveau à apprendre ici : on s’appuie sur tout le cours.</p><ul><li>Les <strong>cinq domaines</strong> de l’examen : identités et gouvernance, stockage, calcul, réseau virtuel, supervision et maintenance. Tes leçons ont été rangées dans ces domaines.</li><li>Le <strong>fil rouge Atlantic Négoce</strong> : un siège sur site, un VNet hub, des VNets d’application. L’examen utilise le même genre de scénarios (« Your company has… »).</li><li>Les quiz de chaque leçon utilisaient déjà quatre formats de l’examen : choix unique, choix multiple, Oui/Non (proche des séries Yes/No) et ordre.</li></ul>'),
    sec('Le format, fait par fait',
      '<p>Données de Microsoft au moment de l’écriture. Elles peuvent changer : vérifie la page « Exam duration and exam experience » avant ton examen.</p><ul><li><strong>Durée</strong> : <strong>100 minutes</strong> pour répondre. Compte environ 120 minutes en tout avec les instructions et le questionnaire de commentaires. Une pause est possible, mais le chronomètre continue.</li><li><strong>Nombre de questions</strong> : non communiqué précisément ; en général entre 40 et 60 pour les examens Microsoft.</li><li><strong>Langue</strong> : l’examen est souvent passé en anglais : retiens les termes anglais exacts (c’est pourquoi ce cours les donne).</li><li><strong>Lab pratique</strong> : pas de laboratoire en ligne dans l’AZ-104 actuel (vérifie le guide d’étude).</li></ul>'),
    sec('Le score : 700 sur 1000',
      '<p>Le score va de 1 à 1000. <strong>Il faut 700 pour réussir.</strong> Ce n’est <strong>pas</strong> 70 % de bonnes réponses : le score est <strong>pondéré</strong> (calibré) : toutes les questions ne valent pas le même nombre de points, selon leur difficulté. Conséquence pratique : ne cherche pas à calculer ton score pendant l’examen. Réponds au mieux à chaque question.</p>'),
    sec('Les types de questions',
      '<p>Dans les quiz de ce cours, tu as déjà vu quatre types : choix unique, choix multiple, Oui/Non (affirmations vrai/faux) et mise en ordre. Le glisser-déposer (qui associe des éléments) et l’étude de cas existent à l’examen mais pas dans nos quiz ; ils sont décrits ci-dessous.</p><ul><li><strong>Choix unique</strong> : une bonne réponse parmi quatre.</li><li><strong>Choix multiple</strong> : le nombre de réponses à cocher est indiqué (« Choisis 2 réponses »).</li><li><strong>Série Yes/No</strong> : un même scénario, une même solution proposée, puis plusieurs questions de suite où tu réponds Oui ou Non (la solution atteint-elle l’objectif ?). Comme dans ce cours : un énoncé commun, des affirmations vrai/faux.</li><li><strong>Glisser-déposer / mise en ordre</strong> : à la souris, tu ranges des étapes dans le bon ordre (comme nos questions d’ordre) ou tu fais glisser chaque élément d’une colonne vers son équivalent dans l’autre colonne (par exemple chaque outil vers la question à laquelle il répond).</li><li><strong>Étude de cas</strong> : un long texte (une entreprise, son réseau, ses besoins) qui reste affiché à l’écran, suivi de plusieurs questions qui s’y rapportent ; tu fais des allers-retours entre le texte et les questions.</li></ul><p><strong>Règle à connaître :</strong> pour les séries Yes/No et certaines sections verrouillées, <strong>une fois la série validée, tu ne peux plus revenir en arrière</strong>. Les autres questions peuvent être marquées pour relecture.</p>'),
    tr('Tu viens de valider une série Yes/No. Tu te rappelles ensuite d’un détail qui change ta réponse à la deuxième question. Peux-tu corriger ?', 'Non. Une fois la série validée, tu ne peux plus revenir en arrière. C’est pourquoi, dans une série Yes/No, tu dois décider de toutes tes réponses <strong>avant</strong> de valider. Les questions ordinaires, elles, peuvent être marquées pour relecture.'),
    sec('Les cinq domaines et leurs poids',
      '<p><strong>Lis le schéma ainsi</strong> : chaque barre est un domaine ; plus elle est longue, plus ce domaine pèse dans l’examen. Les fourchettes sont celles du guide d’étude officiel.</p>'),
    fig('Schéma : le poids des domaines', f2, 'De haut en bas, du plus lourd au plus léger : identités et calcul (20 à 25 %), stockage et réseau (15 à 20 %), supervision (10 à 15 %). Identités et calcul pèsent à eux deux près de la moitié des points.'),
    sec('Microsoft Learn pendant l’examen',
      '<p>Microsoft ne parle pas d’examen « open book » : il reste surveillé. En revanche, sur les examens de niveau associate et expert, dont l’AZ-104, un <strong>bouton</strong> ouvre Microsoft Learn dans un volet à côté de la question.</p><ul><li>Accès à tout le domaine <code>learn.microsoft.com</code>, sauf les questions-réponses, les évaluations de pratique et ton profil.</li><li><strong>Aucun temps supplémentaire</strong> : le chronomètre continue.</li><li>Navigation limitée à ce domaine.</li><li>Absent des examens Fundamentals.</li></ul><p><strong>Conseil prudent</strong> : ne compte pas dessus. Chercher coûte 1 à 3 minutes par question, tu n’as pas le temps de relire de la documentation, et les questions testent un raisonnement, pas un mot-clé. Utilise-le seulement pour vérifier un détail précis (syntaxe, nom exact), en fin de passe.</p>'),
    sec('La méthode de lecture en cinq étapes',
      '<p>Une question d’examen est une petite histoire avec une consigne. Lis-la toujours dans le même ordre.</p><ol><li><strong>La question d’abord.</strong> Lis la <strong>dernière phrase</strong> (« What should you do? », « Which service should you use? ») : elle te dit ce qu’on attend.</li><li><strong>Le scénario ensuite</strong>, avec cet objectif en tête. Note seulement les faits utiles.</li><li><strong>Les mots-clés qui tranchent</strong> : « moins coûteux » (<em>least expensive</em>), « effort administratif minimal » (<em>least administrative effort</em>), « sans interruption », « depuis le siège », « sans IP publique »…</li><li><strong>Éliminer</strong> : barre les réponses fausses en te disant pourquoi. Souvent deux réponses sont absurdes et deux se départagent par un mot-clé.</li><li><strong>Choisir et relire</strong> la contrainte : la réponse respecte-t-elle chaque mot-clé ?</li></ol>'),
    sec('Un exemple entièrement déroulé',
      '<p><strong>La question (traduite en français pour la lecture).</strong> « Ta société a une machine virtuelle <code>VM1</code> dans <code>VNet1</code>. <code>VM1</code> n’a pas d’adresse IP publique. Les administrateurs doivent se connecter à <code>VM1</code> en RDP depuis Internet, avec un navigateur web. Tu dois réduire l’effort d’administration. Que dois-tu déployer ? »</p><p>Réponses : A. Azure Bastion. B. Un VPN point à site. C. Un VPN site à site. D. Un Azure Load Balancer.</p><ol><li><strong>La question</strong> : « que dois-tu déployer ? » On cherche un <em>service</em>.</li><li><strong>Le scénario</strong> : VM1 sans IP publique ; connexion RDP ; depuis Internet ; par un navigateur.</li><li><strong>Les mots-clés</strong> : « navigateur web », « sans IP publique », « effort minimal ».</li><li><strong>Éliminer</strong>. B : un VPN point à site demande de <em>installer un client VPN</em> sur chaque poste : pas un navigateur, plus d’effort. C : un VPN site à site relie un <em>réseau entier</em>, pas des administrateurs individuels sur Internet. D : un Load Balancer répartit du trafic, ce n’est pas un outil d’administration.</li><li><strong>Choisir</strong> : A, Azure Bastion : connexion RDP par le navigateur (HTTPS), sans IP publique sur la VM, service géré donc effort minimal. Chaque mot-clé est respecté.</li></ol>'),
    fig('Schéma : la méthode sur l’exemple', f1, 'De gauche à droite, les cinq étapes ; sous chaque étape, ce que tu écris dans l’exemple de VM1 : on cherche un service, on retient « navigateur » et « effort minimal », on barre B, C et D, on choisit A.'),
    tr('Applique la méthode. Question : « Ta société veut que les VM d’un VNet accèdent à un compte de stockage via le réseau de Microsoft, sans passer par Internet. Il n’y a pas d’accès depuis le siège à prévoir. Tu dois minimiser le coût. Que choisis-tu : service endpoint ou private endpoint ? »', '1) La question : choisir entre deux solutions. 2) Faits : VM d’un VNet, pas de siège. 3) Mots-clés : « sans passer par Internet » (les deux conviennent) et « minimiser le coût » (tranche). 4) Le private endpoint est facturé ; le service endpoint est gratuit. 5) Réponse : <strong>service endpoint</strong>. Les deux répondent à la première contrainte, seul le service endpoint respecte la contrainte de coût.'),
    co('trap', 'Piège d’examen : plusieurs réponses sont techniquement valables ; l’examen attend celle qui respecte la contrainte (« moins coûteuse », « moindre effort », « sans interruption », « depuis le siège »). Relis le mot-clé avant de valider.'),
    sec('Gérer son temps',
      '<p>Exemple chiffré : si l’examen comptait 50 questions (le nombre exact n’est pas communiqué), 100 minutes donneraient 2 minutes par question en moyenne. Les questions simples demandent moins (vise environ 1 minute 30), les études de cas plus. Fais le point à intervalles réguliers : par exemple, à la moitié du temps, tu devrais être à la moitié des questions.</p><ul><li>Si tu bloques plus de 2 minutes, <strong>marque la question et avance</strong>.</li><li>Garde environ 10 minutes pour revoir les questions marquées.</li><li>Ne laisse aucune question sans réponse : une réponse hasardeuse vaut mieux qu’une case vide.</li></ul>'),
    sec('« Hard start, jump to easy »',
      '<p>Dans le cours <em>Learning How to Learn</em>, Barbara Oakley décrit deux modes de pensée : le <strong>mode focalisé</strong> (tu te concentres sur un problème) et le <strong>mode diffus</strong> (ton cerveau travaille en arrière-plan, quand tu penses à autre chose). Quand tu butes sur une question difficile, change de question : le mode diffus continue à chercher. La technique : <strong>lis la question difficile, donne-lui un court essai, puis passe à une facile, et reviens plus tard</strong>.</p><p>Elle ne marche que là où tu peux revenir en arrière. Dans une série Yes/No verrouillée, ce n’est pas possible : décide avant de valider.</p>'),
    sec('La veille et le jour J',
      '<ul><li><strong>Sommeil d’abord</strong> : la mémoire se consolide la nuit. Arrête de réviser le soir, dors 7 à 8 heures. Relis seulement tes flashcards difficiles (les fiches question/réponse de chaque leçon, que l’application te propose de réviser), aucune nouvelle notion.</li><li><strong>En ligne (OnVUE, le système de surveillance à distance de Pearson VUE, la société qui organise l’examen)</strong> : webcam, pièce vide, bureau dégagé, pièce d’identité, test système fait la veille, surveillance en direct ; pas de sortie, pas de lecture à voix haute.</li><li><strong>En centre Pearson VUE</strong> : environnement contrôlé, pas de risque de panne de connexion, déplacement à prévoir.</li></ul>'),
    sec('Si ça ne passe pas, et après',
      '<ul><li><strong>Repassage</strong> : après un premier échec, tu dois attendre <strong>24 heures</strong>. Pour les tentatives suivantes, <strong>14 jours</strong> d’attente. Maximum 5 tentatives sur 12 mois à partir de la première.</li><li><strong>Renouvellement</strong> : la certification est valable 1 an. Le renouvellement est <strong>gratuit</strong>, par une évaluation en ligne sur Microsoft Learn, ouverte dans les 6 mois avant l’expiration.</li></ul>'),
    co('tip', 'Rituel du jour J : de l’eau, un repas léger, arrive ou connecte-toi 30 minutes à l’avance, trois respirations profondes avant la première question. Un cerveau détendu raisonne mieux.'),
    co('aws', 'Côté AWS : si tu as passé une certification AWS Associate, le format est proche : scénarios, « le plus rentable », « le moins d’effort opérationnel ». Différences : séries Yes/No verrouillées et études de cas propres à Microsoft, accès possible à Microsoft Learn, renouvellement gratuit annuel par évaluation en ligne (AWS demande une recertification tous les 3 ans).'),
    co('retain', '<ul><li>100 minutes pour répondre ; score de 700 sur 1000 (pondéré, ce n’est pas 70 % de bonnes réponses).</li><li>Types : choix unique, choix multiple, séries Yes/No (verrouillées après validation), mise en ordre, études de cas.</li><li>Un bouton ouvre Microsoft Learn, sans temps ajouté : ne compte pas dessus.</li><li>Méthode : question, scénario, mots-clés qui tranchent, éliminer, choisir et relire la contrainte.</li><li>Marque et avance ; « hard start, jump to easy » là où tu peux revenir.</li><li>Repassage : 24 heures après le premier échec, puis 14 jours ; renouvellement annuel gratuit en ligne.</li></ul>')
  ],
  awsBridge: 'Si tu as passé une certification AWS Associate, le format est proche : scénarios, « le plus rentable », « le moins d’effort opérationnel ». Différences : séries Yes/No verrouillées et études de cas propres aux examens Microsoft, glisser-déposer, accès possible à Microsoft Learn, renouvellement gratuit annuel par évaluation en ligne (AWS exige une recertification payante tous les 3 ans).',
  keyPoints: [
    '100 minutes pour répondre ; score 700 sur 1000 (pondéré, pas 70 %).',
    'Types : choix unique, choix multiple, mise en ordre, études de cas, séries Yes/No (verrouillées après validation).',
    'Un bouton ouvre Microsoft Learn, sans temps ajouté, mais ne compte pas dessus.',
    'Méthode : la question d’abord, le scénario, les mots-clés (moins coûteux, effort minimal…), éliminer, relire la contrainte.',
    'Marque et avance ; hard start, jump to easy (sauf séries Yes/No verrouillées).',
    'Repassage : 24 heures après le premier échec puis 14 jours ; renouvellement annuel gratuit en ligne.'
  ],
  glossary: [
    { term: 'Score de réussite', def: '700 sur 1000 ; score pondéré, ce n’est pas 70 % de bonnes réponses.' },
    { term: 'Série Yes/No', def: 'Un même scénario et une même solution, avec plusieurs questions à réponse Oui/Non ; verrouillée après validation.' },
    { term: 'Étude de cas', def: 'Un long scénario d’entreprise avec plusieurs questions qui s’y rapportent.' },
    { term: 'Mise en ordre / glisser-déposer', def: 'Question où l’on range des étapes dans le bon ordre ou associe des éléments.' },
    { term: 'Bouton Microsoft Learn', def: 'Accès, pendant l’examen, à learn.microsoft.com dans un volet ; sans temps supplémentaire.' },
    { term: 'Mot-clé qui tranche', def: 'Contrainte de l’énoncé (moins coûteux, effort minimal…) qui départage deux réponses valables.' },
    { term: 'Mode focalisé / mode diffus', def: 'Deux modes de pensée : concentration sur un problème / travail d’arrière-plan du cerveau.' },
    { term: 'Hard start, jump to easy', def: 'Lire la question difficile, la quitter pour une facile, y revenir ensuite.' },
    { term: 'OnVUE', def: 'Surveillance en ligne de Pearson VUE pour passer l’examen à domicile.' },
    { term: 'Pearson VUE', def: 'Société qui organise l’examen, en ligne ou en centre.' }
  ],
  lab: {
    title: 'Checklist J-7 à J-0 et simulation de passage',
    goal: 'Préparer la logistique et ta stratégie : un exercice papier, sans coût.',
    cost: 'Papier',
    steps: [
      'J-7 : réserve ton créneau (en ligne ou en centre Pearson VUE) ; fais le test système OnVUE si tu passes en ligne ; vérifie que ta pièce d’identité porte le même nom que l’inscription.',
      'J-5 à J-3 : fais une simulation chronométrée de 40 questions en 60 minutes (par exemple les quiz mélangés de l’application). Entraîne la routine : question, scénario, mots-clés, éliminer, choisir.',
      'Entraînement papier : prends 3 questions de quiz, écris pour chacune la dernière phrase, les mots-clés, et pourquoi chaque mauvaise réponse est fausse.',
      'J-1 matin : relis seulement tes flashcards difficiles et ta liste de pièges ; aucune nouvelle notion.',
      'J-1 soir : prépare ta pièce d’identité, la confirmation, de l’eau ; range le bureau ; couche-toi tôt (7 à 8 heures de sommeil).',
      'J-0 : repas léger, connexion ou arrivée 30 minutes avant, téléphone éteint.',
      'J-0 pendant l’examen : trois passes (faciles, moyennes, difficiles), marque et avance ; réserve 10 minutes pour la relecture ; dans une série Yes/No, décide avant de valider.'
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
    fc('Durée de l’examen AZ-104 pour répondre ?', '100 minutes.'),
    fc('Score de réussite ?', '700 sur 1000, score pondéré (pas 70 % de bonnes réponses).'),
    fc('Qu’est-ce qu’une série Yes/No ?', 'Un même scénario et une même solution, plusieurs questions Oui/Non ; verrouillée après validation.'),
    fc('Peut-on revenir en arrière après une série Yes/No ?', 'Non, une fois la série validée.'),
    fc('Que permet le bouton Microsoft Learn ?', 'Ouvrir learn.microsoft.com dans un volet ; sans temps supplémentaire.'),
    fc('L’examen est-il « open book » ?', 'Non : il est surveillé ; seul le bouton Microsoft Learn est possible.'),
    fc('Les cinq étapes de lecture d’une question ?', 'Question, scénario, mots-clés, éliminer, choisir et relire la contrainte.'),
    fc('Deux réponses valables : comment trancher ?', 'Par le mot-clé de l’énoncé (moins coûteux, effort minimal, sans interruption…).'),
    fc('Que faire quand on bloque plus de 2 minutes ?', 'Marquer la question et avancer.'),
    fc('Hard start, jump to easy : principe ?', 'Lire la question difficile, passer à une facile, y revenir ensuite (mode diffus).'),
    fc('Délai de repassage après un premier échec, puis ensuite ?', '24 heures, puis 14 jours.'),
    fc('Renouvellement de la certification ?', 'Gratuit, en ligne sur Microsoft Learn, dans les 6 mois avant l’expiration (valable 1 an).')
  ],
  quiz: [
    S('exam-01-q1', 'What score do you need to pass an AZ-104 exam?', ['700 sur 1000', '70 % de bonnes réponses', '500 sur 1000', '800 sur 1000'], 0, 'Le score de réussite est 700 sur une échelle de 1 à 1000. Ce n’est pas 70 % de bonnes réponses : le score est pondéré selon la difficulté des questions.'),
    S('exam-01-q2', 'Which statement about Microsoft Learn during the AZ-104 exam is correct?', ['Un bouton l’ouvre, sans temps supplémentaire', 'L’examen est open book : tu peux consulter n’importe quel site', 'Il donne 30 minutes de plus', 'Il est interdit'], 0, 'Un bouton ouvre Microsoft Learn dans un volet, mais le chronomètre continue : aucun temps ajouté. L’accès est limité au domaine Learn et ce n’est pas un examen « open book » libre.'),
    S('exam-01-q3', 'You fail the exam on your first attempt. How long must you wait before the second attempt?', ['24 heures', '14 jours', '30 jours', '6 mois'], 0, 'Après un premier échec, le délai est de 24 heures ; pour les tentatives suivantes, il est de 14 jours. 30 jours et 6 mois ne sont pas les règles.'),
    Y('exam-01-q4', 'Scénario : tu prépares ton passage de l’examen.', ['Le score de 700 correspond à 70 % de bonnes réponses.', 'Une fois une série Yes/No validée, tu ne peux plus revenir en arrière.', 'Utiliser le bouton Microsoft Learn ajoute du temps au chronomètre.'], [false, true, false], 'Faux : le score est pondéré. Vrai : les séries Yes/No sont verrouillées après validation, donc décide avant de valider. Faux : le chronomètre continue pendant la consultation de Microsoft Learn.'),
    M('exam-01-q5', 'Which TWO actions belong to the reading method of the lesson? (Choisis 2 réponses)', ['Lire d’abord la dernière phrase pour savoir ce qu’on demande', 'Repérer les mots-clés comme « moins coûteux » ou « effort minimal »', 'Choisir la première réponse qui semble techniquement valable', 'Ignorer le scénario'], [0, 1], 'La méthode commence par la question (dernière phrase) puis repère les mots-clés qui tranchent. Choisir la première réponse valable est piégeux car plusieurs sont valables ; le scénario contient les faits utiles, on ne l’ignore pas.'),
    S('exam-01-q6', 'Your company needs a VM subnet to reach a storage account without Internet. No on-premises access is needed. You must minimize cost. Which solution do you choose?', ['Private endpoint', 'Service endpoint', 'ExpressRoute', 'Application Gateway'], 1, 'Les deux premières solutions évitent Internet, mais le mot-clé « minimiser le coût » tranche : le service endpoint est gratuit, le private endpoint est facturé. ExpressRoute et Application Gateway ne répondent pas au besoin.'),
    O('exam-01-q7', 'Dans quel ordre appliques-tu la méthode de lecture d’une question ?', ['Lire la dernière phrase (la question)', 'Lire le scénario avec cet objectif en tête', 'Repérer les mots-clés qui tranchent', 'Éliminer puis choisir en relisant la contrainte'], 'On lit d’abord la question pour savoir ce qu’on cherche, puis le scénario pour les faits, puis on souligne les contraintes. On élimine ensuite les réponses fausses et on choisit en vérifiant que la réponse respecte chaque mot-clé.'),
    S('exam-01-q8', 'Which exam domain has the lowest weight?', ['Supervision et maintenance (10 à 15 %)', 'Identités et gouvernance (20 à 25 %)', 'Calcul (20 à 25 %)', 'Stockage (15 à 20 %)'], 0, 'Supervision et maintenance pèse 10 à 15 %, le plus léger ; identités et calcul pèsent 20 à 25 % chacun, stockage et réseau 15 à 20 %.'),
    S('exam-01-q9', 'When can you NOT apply "hard start, jump to easy"?', ['Quand tu peux marquer la question et revenir', 'Dans une série Yes/No verrouillée après validation', 'Pour une question à choix unique', 'Pour une étude de cas'], 1, 'La technique suppose que tu puisses revenir en arrière. Dans une série Yes/No, une fois la série validée, c’est impossible ; il faut décider avant de valider. Les autres cas permettent de marquer et revenir.')
  ]
};

const { svg, T, R, L, A } = require('./h');

// Schéma 1 : connexion web à une appli
const svgFlow = svg(360, 'Connexion à une application web avec un compte Microsoft d’entreprise : redirection, mot de passe chez Microsoft, jeton',
  R(20, 12, 120, 44, 'cp') + T(80, 39, 'Navigateur d’Awa', 't tb tc')
  + R(250, 12, 140, 44, 'box2') + T(320, 33, 'Site RH', 't tb tc') + T(320, 48, 'appli web de Contoso', 'ts tc')
  + R(480, 12, 150, 44, 'id') + T(555, 33, 'Entra ID', 't tb tc') + T(555, 48, 'page de connexion', 'ts tc')
  + L(80, 56, 80, 346, 'dash') + L(320, 56, 320, 346, 'dash') + L(555, 56, 555, 346, 'dash')
  + A(80, 100, 320, 100) + T(200, 92, '1. J’ouvre le site RH', 'ts tc')
  + A(320, 150, 80, 150) + T(200, 142, '2. Va te connecter chez Microsoft', 'ts tc')
  + A(80, 205, 555, 205) + T(300, 197, '3. Identifiant + mot de passe (chez Microsoft seulement)', 'ts tc')
  + A(555, 255, 80, 255) + T(300, 247, '4. Jeton (justificatif temporaire)', 'ts tc')
  + A(80, 310, 320, 310) + T(200, 302, '5. Je montre le jeton : accès', 'ts tc'));

// Schéma 2 : deux mondes
const svgProto = svg(270, 'Deux mondes : AD DS dans le réseau de l’entreprise, Entra ID sur Internet',
  R(10, 10, 300, 250, 'box2') + T(160, 34, 'AD DS (réseau de l’entreprise)', 't tb tc')
  + R(30, 54, 120, 40, 'box') + T(90, 78, 'PC Windows', 'ts tc')
  + R(170, 54, 120, 40, 'id') + T(230, 78, 'Contrôleur (DC)', 'ts tc')
  + A(150, 74, 170, 74)
  + T(160, 120, 'Kerberos (88) · LDAP (389/636)', 'ts tc')
  + T(160, 150, 'Conçu pour le réseau interne', 'ts tc')
  + T(160, 180, 'Objets : OU, GPO, ordinateurs', 'ts tc') + T(160, 210, 'Ces ports ne sortent pas', 'ts tc') + T(160, 230, 'sur Internet', 'ts tc')
  + R(330, 10, 300, 250, 'box2') + T(480, 34, 'Entra ID (Internet)', 't tb tc')
  + R(350, 54, 120, 40, 'box') + T(410, 78, 'Navigateur / appli', 'ts tc')
  + R(490, 54, 120, 40, 'id') + T(550, 78, 'Entra ID', 'ts tc')
  + A(470, 74, 490, 74)
  + T(480, 120, 'OpenID Connect · OAuth 2.0 · SAML', 'ts tc')
  + T(480, 150, 'Marche depuis n’importe où', 'ts tc')
  + T(480, 180, 'Objets : utilisateurs, groupes, applis', 'ts tc') + T(480, 210, 'Pas de GPO : on configure', 'ts tc') + T(480, 230, 'les appareils avec Intune', 'ts tc'));

// Schéma 3 : hybride
const svgHybrid = svg(330, 'Identité hybride : les comptes d’AD DS sont copiés vers Entra ID par Entra Connect',
  R(8, 8, 290, 314, 'dash', 14) + T(22, 28, 'Sur site (chez Contoso)', 't tb')
  + R(30, 48, 240, 70, 'box2') + T(150, 72, 'AD DS : corp.contoso.com', 't tb tc') + T(150, 90, '50 comptes, groupes, OU, GPO', 'ts tc')
  + R(30, 150, 240, 60, 'id') + T(150, 174, 'Entra Connect Sync', 't tb tc') + T(150, 192, 'programme sur un serveur Windows', 'ts tc')
  + A(150, 118, 150, 150, 'line')
  + R(30, 242, 240, 64, 'box') + T(150, 264, 'PC joints au domaine', 't tc') + T(150, 284, 'connexion Kerberos / LDAP', 'ts tc')
  + L(150, 210, 150, 242, 'dash')
  + R(342, 8, 290, 314, 'dash', 14) + T(356, 28, 'Cloud Microsoft', 't tb')
  + R(364, 48, 246, 100, 'id') + T(487, 72, 'Entra ID (tenant contoso)', 't tb tc') + T(487, 90, 'contoso.onmicrosoft.com', 'ts tc') + T(487, 106, 'domaine perso : contoso.com', 'ts tc') + T(487, 124, 'mêmes 50 comptes (copie)', 'ts tc')
  + R(364, 190, 246, 52, 'cp') + T(487, 212, 'Microsoft 365, Azure, applis web', 't tc') + T(487, 230, 'connexion unique (SSO)', 'ts tc')
  + R(364, 262, 246, 44, 'warn') + T(487, 281, 'La copie va du site vers le cloud', 'ts tc') + T(487, 297, 'environ toutes les 30 min', 'ts tc')
  + A(270, 180, 364, 110) + T(310, 166, 'copie', 'ts tc')
  + A(487, 148, 487, 190, 'arrow'));

// Schéma 4 : Entra Domain Services
const svgDs = svg(290, 'Microsoft Entra Domain Services : un domaine géré par Microsoft dans un réseau virtuel, alimenté par Entra ID',
  R(10, 100, 170, 80, 'id') + T(95, 128, 'Entra ID', 't tb tc') + T(95, 146, 'utilisateurs, groupes', 'ts tc') + T(95, 162, 'empreintes de mots de passe', 'ts tc')
  + A(180, 140, 250, 140) + T(215, 128, 'copie', 'ts tc') + T(215, 164, 'à sens unique', 'ts tc')
  + R(250, 10, 380, 270, 'dash', 14) + T(264, 30, 'Réseau virtuel Azure (VNet)', 't tb')
  + R(270, 50, 340, 80, 'cp') + T(440, 72, 'Domaine géré : aaddscontoso.com', 't tb tc') + T(440, 92, '2 contrôleurs gérés par Microsoft', 'ts tc') + T(440, 108, 'LDAP, Kerberos, NTLM, GPO, jonction', 'ts tc')
  + R(270, 170, 150, 90, 'box') + T(345, 196, 'VM Windows', 't tb tc') + T(345, 214, 'jointe au domaine', 'ts tc') + T(345, 232, 'application ancienne', 'ts tc')
  + R(460, 170, 150, 90, 'warn') + T(535, 196, 'Tu ne peux pas', 't tb tc') + T(535, 214, 'te connecter aux DC', 'ts tc') + T(535, 232, 'ni être administrateur', 'ts tc') + T(535, 248, 'du domaine', 'ts tc')
  + A(345, 170, 400, 130, 'dash'));

module.exports = {
  id: 'idf-02',
  title: 'Microsoft Entra ID et l’identité hybride',
  minutes: 45,
  hook: 'Contoso Cotonou passe à la messagerie en ligne et aux outils en ligne de Microsoft (Microsoft 365). Awa travaille de plus en plus depuis chez elle, sur sa box Internet. Or Active Directory, tout ce qu’on vient de voir, a été conçu pour des PC qui sont dans les bureaux, derrière le pare-feu de l’entreprise. Comment Awa se connecte-t-elle aux outils en ligne avec le même compte que celui du bureau, sans retaper deux mots de passe, et sans que l’administrateur recrée les 50 comptes ? C’est le travail de Microsoft Entra ID et de la synchronisation hybride.',
  objectives: [
    'Dire ce qu’est Entra ID et en quoi il diffère d’AD DS',
    'Expliquer en mots simples ce qu’est un protocole d’authentification web (jeton, OpenID Connect, OAuth 2.0, SAML)',
    'Expliquer tenant, domaine .onmicrosoft.com et domaine personnalisé (vérification TXT)',
    'Dire ce qu’est une licence et ce que débloquent Free, P1 et P2',
    'Décrire la synchronisation hybride (Entra Connect Sync, Cloud Sync) et PHS, PTA, fédération',
    'Savoir quand utiliser Microsoft Entra Domain Services',
  ],
  sections: [
    { callout: 'recap', html: `<strong>Avant de commencer.</strong> Ce que tu dois savoir de la leçon précédente :<ul>
<li><strong>AD DS</strong> : l’annuaire (la base de fiches : utilisateurs, ordinateurs, groupes) des PC Windows d’une entreprise, servi par des <strong>contrôleurs de domaine</strong>. Chez Contoso : le domaine <code>corp.contoso.com</code>.</li>
<li><strong>OU et GPO</strong> : l’OU est un dossier de l’annuaire ; la GPO est un paquet de réglages appliqué à tous les PC d’une OU.</li>
<li><strong>Kerberos et LDAP</strong> : les systèmes de connexion et d’interrogation d’AD DS, sur les ports 88, 389 et 636, conçus pour le réseau interne de l’entreprise.</li>
<li><strong>UPN</strong> : le nom de connexion qui ressemble à une adresse e-mail (<code>awa@corp.contoso.com</code>).</li>
<li><strong>DNS</strong> et <strong>zone DNS</strong> : l’annuaire des noms ; une zone est la liste des lignes (enregistrements) d’un nom de domaine.</li></ul>` },
    { h: 'Entra ID : un annuaire fait pour Internet', html: `<p><strong>Le problème :</strong> les outils en ligne (la messagerie, le portail Azure, un outil RH hébergé sur Internet) ne sont pas dans les bureaux de Contoso. Ils ne peuvent pas interroger DC01 : les ports 88 et 389 ne sortent pas sur Internet, et on ne veut pas les y exposer.</p>
<p>Un mot sur <strong>Microsoft 365</strong> : c’est un ensemble d’applications en ligne que l’entreprise <em>loue</em> à Microsoft (messagerie, Word et Excel dans le navigateur, Teams pour les visioconférences). Une application en ligne louée de cette façon s’appelle une <strong>SaaS</strong> (<em>Software as a Service</em>, « logiciel en tant que service »). Tu la connais côté AWS : tu t’y connectes avec un compte, tu n’installes rien.</p>
<p><strong>L’image :</strong> AD DS est le registre de l’accueil de <em>ton</em> immeuble. Entra ID est un registre accessible depuis Internet, auquel un grand nombre d’applications font confiance. L’analogie s’arrête là : Entra ID n’est pas « AD DS déplacé dans le cloud », c’est un autre système, avec d’autres langages.</p>
<p><strong>Définition : <span class='hl'>Microsoft Entra ID</span> (anciennement <em>Azure Active Directory</em> ou <em>Azure AD</em>, rebaptisé en 2023) est l’annuaire d’identités du cloud Microsoft. Il stocke utilisateurs, groupes, applications et appareils, et vérifie l’identité de ceux qui se connectent à Microsoft 365, au portail Azure et à de nombreuses applications.</strong></p>
<p>Le <strong>compte Microsoft d’entreprise</strong> (on dit aussi compte professionnel ou compte scolaire) est le compte qui vit dans Entra ID, par exemple <code>awa@contoso.com</code>. Ne le confonds pas avec un compte Microsoft personnel (Outlook, Xbox…) : le compte d’entreprise appartient à l’organisation, qui peut le désactiver ou le supprimer.</p>
<p>Pour que l’utilisateur n’ait pas à se reconnecter dans chaque application, Entra ID offre aussi le <strong>SSO</strong> (rappel : connexion unique). Et il peut demander la <strong>MFA</strong> (<em>Multi-Factor Authentication</em>, « authentification à plusieurs facteurs ») : en plus du mot de passe, un second élément, par exemple un code affiché dans l’application Authenticator du téléphone.</p>` },
    { h: 'Se connecter à une appli web : le protocole d’authentification web', html: `<p><strong>Le problème :</strong> Contoso utilise un outil RH hébergé sur Internet. Awa doit s’y connecter. Mais on ne veut pas que l’outil RH connaisse son mot de passe : si le site est piraté, le mot de passe est volé.</p>
<p><strong>L’image :</strong> le bouton « Se connecter avec Google » ou « Se connecter avec Facebook » qu’on voit sur beaucoup de sites. Le site ne te demande pas ton mot de passe : il t’envoie vers Google, qui te reconnaît, puis il accepte la preuve que Google lui renvoie. Avec un compte Microsoft d’entreprise, c’est la même chose, avec « Se connecter avec Microsoft ». L’analogie s’arrête là : ici l’organisation, pas l’individu, décide qui peut se connecter.</p>
<p><strong>Définition : un <span class='hl'>protocole d’authentification web</span> est un ensemble de règles qui décrit comment un site web et un service d’identité échangent des messages, pour que le site sache <em>qui</em> est l’utilisateur, sans jamais connaître son mot de passe.</strong> Le justificatif que le service d’identité renvoie s’appelle un <strong>jeton</strong> (<em>token</em>) : un petit morceau de texte, valable un temps limité, signé par le service d’identité (comme un ticket de cinéma tamponné).</p>
<p><strong>Exemple déroulé (suis le schéma) :</strong></p>
<ol><li>Awa ouvre le site RH dans son navigateur.</li>
<li>Le site ne la connaît pas. Il la redirige vers la page de connexion de Microsoft (Entra ID).</li>
<li>Awa tape son identifiant et son mot de passe <strong>sur la page de Microsoft</strong>, pas sur le site RH.</li>
<li>Entra ID la reconnaît et lui renvoie un <strong>jeton</strong>.</li>
<li>Son navigateur montre le jeton au site RH. Le site vérifie la signature du jeton et la laisse entrer. Le site n’a jamais vu le mot de passe.</li></ol>
<p>Il existe trois « dialectes » de ce protocole. Tu dois reconnaître leurs noms :</p>
<table><thead><tr><th>Nom</th><th>Ce qu’il fait</th></tr></thead><tbody>
<tr><td><strong>OpenID Connect</strong> (OIDC)</td><td><strong>Authentification</strong> moderne : répond à la question « qui est cette personne ? »</td></tr>
<tr><td><strong>OAuth 2.0</strong></td><td><strong>Autorisation</strong> : répond à la question « qu’a-t-elle le droit de faire ? » ; permet à une application de recevoir un jeton pour agir en son nom</td></tr>
<tr><td><strong>SAML</strong></td><td>Dialecte plus ancien, très répandu dans les applications d’entreprise (SaaS) : même idée, avec un format de message différent</td></tr></tbody></table>
<p>Lis ce tableau ainsi : à gauche le nom, à droite le rôle. Retiens l’opposition <strong>authentification</strong> (prouver qui tu es) contre <strong>autorisation</strong> (savoir ce que tu peux faire).</p>
<p><strong>Erreur fréquente :</strong> confondre authentification et autorisation. Se connecter à un immeuble (authentification) ne dit pas dans quels bureaux tu peux entrer (autorisation).</p>` },
    { h: 'Schéma : se connecter à une appli web', svg: svgFlow, caption: 'Lis de haut en bas, une flèche par étape. À gauche le navigateur d’Awa, au milieu le site RH, à droite Entra ID. Le mot de passe (étape 3) ne va que vers Entra ID ; le site RH ne reçoit qu’un jeton.' },
    { try: { q: `<p>Un site web te propose « Se connecter avec ton compte Microsoft ». Sur quelle page tapes-tu ton mot de passe : celle du site ou celle de Microsoft ? Que reçoit le site à la place du mot de passe ?</p>`, a: `<p>Sur la page de <strong>Microsoft</strong> (Entra ID). Le site reçoit un <strong>jeton</strong>, un justificatif temporaire signé par Entra ID. Il vérifie la signature, mais ne connaît jamais le mot de passe.</p>` } },
    { h: 'Deux mondes, deux familles de protocoles', svg: svgProto, caption: 'À gauche, AD DS : réseau de l’entreprise, Kerberos et LDAP, objets OU et GPO. À droite, Entra ID : Internet, jetons web, pas de GPO. Ce ne sont pas deux versions du même produit.' },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> Entra ID n’a <strong>ni OU, ni GPO</strong>, et n’utilise ni Kerberos ni LDAP « classiques ». À la place : les <strong>administrative units</strong> (« unités administratives » : un regroupement qui permet de déléguer la gestion d’une partie des utilisateurs à quelqu’un), <strong>Microsoft Intune</strong> (service Microsoft qui configure et contrôle PC et téléphones depuis le cloud), et les <strong>groupes dynamiques</strong> (expliqués plus bas). Si une question parle de LDAP, de GPO ou de jonction de domaine sans serveur DC à gérer, pense à <strong>Microsoft Entra Domain Services</strong> (section plus bas).` },
    { try: { q: `<p>Parmi ces éléments, lesquels existent dans AD DS mais pas dans Entra ID : OU, GPO, compte utilisateur, groupe de sécurité ?</p>`, a: `<p><strong>OU et GPO</strong>. Les comptes utilisateurs et les groupes de sécurité existent dans les deux. Pour la configuration des appareils, Entra ID s’appuie sur Intune, pas sur des GPO.</p>` } },
    { h: 'Le tenant : ton espace privé chez Microsoft', html: `<p><strong>Le problème :</strong> Microsoft héberge Entra ID pour des millions d’organisations. Comment Contoso est-il certain que les comptes et les règles de Contoso ne se mélangent pas avec ceux d’une autre société ?</p>
<p><strong>L’image :</strong> un grand immeuble appartenant à Microsoft, dans lequel chaque entreprise a son propre appartement, fermé à clé. L’analogie s’arrête là : un tenant n’a pas d’adresse physique.</p>
<p><strong>Définition : un <span class='hl'>tenant</span> (« locataire ») est ton instance personnelle et isolée d’Entra ID : l’annuaire dédié à une organisation.</strong> Il a un <strong>ID de tenant</strong>, un long identifiant unique (une suite de chiffres et de lettres) qui le désigne sans ambiguïté.</p>
<p><strong>Le domaine par défaut : <code>onmicrosoft.com</code>.</strong> Quand Contoso crée son tenant, il n’a pas encore prouvé qu’il possède le nom <code>contoso.com</code>. Microsoft lui donne donc un nom de domaine provisoire, sous le nom de domaine de Microsoft : <code>contoso.onmicrosoft.com</code>. Il est créé automatiquement et on ne peut pas le supprimer. Les premiers comptes ont donc un UPN comme <code>awa@contoso.onmicrosoft.com</code>.</p>
<p><strong>Le domaine personnalisé :</strong> Contoso préfère <code>awa@contoso.com</code>. Mais n’importe qui pourrait prétendre posséder <code>contoso.com</code>. Microsoft demande donc une <strong>preuve de propriété</strong>.</p>
<p><strong>Exemple déroulé : ajouter contoso.com :</strong></p>
<ol><li>Dans le portail, l’administrateur ajoute le domaine <code>contoso.com</code> dans « Custom domain names ».</li>
<li>Le portail affiche un enregistrement à créer, de type <strong>TXT</strong> (un type de ligne du DNS qui contient simplement du texte, rappel : une zone DNS est une liste de lignes), avec une valeur unique, par exemple <code>MS=ms12345678</code>.</li>
<li>L’administrateur se connecte chez l’entreprise qui gère le DNS de <code>contoso.com</code> (son <strong>registrar</strong>, le fournisseur chez qui il a acheté le nom) et ajoute cette ligne dans la zone DNS.</li>
<li>De retour dans le portail, il clique <strong>Verify</strong>. Microsoft interroge le DNS public, trouve la ligne : seul le propriétaire du nom a pu l’écrire. Le domaine est vérifié.</li>
<li>L’administrateur peut ensuite le définir comme domaine principal : les nouveaux comptes auront <code>@contoso.com</code>.</li></ol>
<p>Un nom de domaine personnalisé ne peut être vérifié que dans <strong>un seul tenant</strong> à la fois.</p>` },
    { try: { q: `<p>Pourquoi Microsoft demande-t-il de créer une ligne TXT dans le DNS avant d’accepter contoso.com ?</p>`, a: `<p>Parce que seul le propriétaire du nom de domaine peut modifier sa zone DNS. Voir apparaître la valeur secrète donnée par le portail dans le DNS public <strong>prouve</strong> que l’administrateur contrôle bien <code>contoso.com</code>.</p>` } },
    { h: 'Éditions et licences : Free, P1, P2', html: `<p><strong>Le problème :</strong> toutes les entreprises n’ont pas besoin des mêmes fonctions de sécurité, et Microsoft ne veut pas les offrir toutes gratuitement.</p>
<p><strong>L’image :</strong> un forfait de téléphone : même réseau pour tout le monde, mais selon le forfait tu as ou non les appels illimités, l’international… Une <strong>licence</strong> est l’autorisation d’utiliser certaines fonctions d’un service, achetée <strong>par utilisateur et par mois</strong>. L’analogie s’arrête là : une licence Entra ID est attribuée à un compte précis.</p>
<p>Entra ID existe en trois éditions : <strong>Free</strong> (incluse), <strong>P1</strong> et <strong>P2</strong> (<em>Premium</em>, payantes). Voici les fonctions à reconnaître, chacune expliquée :</p>
<ul><li><strong>Security defaults</strong> : réglages de sécurité de base, activés d’un clic (ils demandent notamment la MFA).</li>
<li><strong>Accès conditionnel</strong> (<em>Conditional Access</em>) : une règle « si… alors… ». Exemple : <em>si</em> Awa se connecte depuis un pays inhabituel, <em>alors</em> demande la MFA.</li>
<li><strong>Groupe dynamique</strong> : groupe dont la liste de membres se remplit toute seule selon une règle. Exemple : « tous les utilisateurs dont le service est Ventes ». Awa arrive aux Ventes : elle est ajoutée sans intervention.</li>
<li><strong>PIM</strong> (<em>Privileged Identity Management</em>) : les droits d’administrateur ne sont pas permanents. L’administrateur les <em>active</em> pour quelques heures, quand il en a besoin, éventuellement avec l’accord d’un tiers (on dit « juste à temps »).</li>
<li><strong>Identity Protection</strong> : repère les connexions suspectes (un mot de passe volé, une connexion depuis un lieu improbable) et note le « risque ».</li></ul>
<p>Lis le tableau ligne par ligne : à gauche l’édition, à droite ce qu’elle apporte <em>en plus</em> de l’édition précédente.</p>
<table><thead><tr><th>Édition</th><th>Ce qu’elle apporte</th></tr></thead><tbody>
<tr><td><strong>Free</strong></td><td>Utilisateurs, groupes, SSO vers les applications, copie des comptes depuis AD DS, security defaults</td></tr>
<tr><td><strong>P1</strong></td><td>+ accès conditionnel, groupes dynamiques</td></tr>
<tr><td><strong>P2</strong></td><td>+ PIM, Identity Protection (et tout P1)</td></tr></tbody></table>
<p>Les gros forfaits Microsoft 365 incluent ces licences : « E3 » inclut P1, « E5 » inclut P2 (E3 et E5 sont deux forfaits Microsoft 365 complets pour entreprises, le E5 étant le plus complet).</p>
<p><strong>Exemple déroulé :</strong> Contoso veut « demander la MFA seulement quand on se connecte hors du bureau ». C’est une règle « si… alors » : accès conditionnel, donc <strong>P1</strong> minimum. Free ne suffit pas.</p>` },
    { try: { q: `<p>Quelle licence minimale faut-il pour chacun de ces besoins : (a) créer des utilisateurs et des groupes ; (b) un groupe qui se remplit automatiquement selon le service ; (c) donner des droits d’administrateur seulement pendant 2 heures, sur demande ?</p>`, a: `<p>(a) <strong>Free</strong> : la gestion de base est incluse. (b) <strong>P1</strong> : les groupes dynamiques. (c) <strong>P2</strong> : PIM (droits « juste à temps »). Quand une question demande la solution la moins chère, choisis l’édition la plus basse qui couvre le besoin.</p>` } },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> « accès conditionnel » ou « groupes dynamiques » → <strong>P1</strong>. « PIM » ou « Identity Protection » → <strong>P2</strong>. Si le besoin se règle avec Free, la bonne réponse est Free.` },
    { h: 'Identité hybride : relier le site et le cloud', html: `<p><strong>Le problème :</strong> Contoso a déjà 50 comptes dans AD DS. Recréer les 50 dans Entra ID prendrait du temps, et surtout Awa aurait deux comptes et deux mots de passe.</p>
<p><strong>L’image :</strong> une secrétaire qui recopie, chaque jour, les nouvelles fiches du registre de l’immeuble dans le registre en ligne. L’analogie s’arrête là : la recopie est automatique, et ce sont les comptes d’AD DS qui font foi.</p>
<p><strong>Définition : une <span class='hl'>identité hybride</span> est une identité qui existe à la fois dans AD DS (sur site) et dans Entra ID (cloud), les deux étant tenus à jour par une <em>synchronisation</em>.</strong> Synchroniser, c’est copier automatiquement et régulièrement les comptes d’un annuaire vers l’autre.</p>
<p>Deux outils font cette copie :</p>
<ul><li><strong>Microsoft Entra Connect Sync</strong> : un programme installé sur un serveur Windows chez Contoso. Riche en options. Il synchronise environ toutes les <strong>30 minutes</strong>.</li>
<li><strong>Microsoft Entra Cloud Sync</strong> : un petit <strong>agent</strong> (un petit programme installé chez Contoso) géré depuis le cloud. On peut en installer plusieurs : si l’un tombe, l’autre continue. Adapté quand l’entreprise a plusieurs annuaires, par exemple après un rachat.</li></ul>
<p><strong>Exemple déroulé :</strong></p>
<ol><li>À 9 h 00, l’administrateur crée le compte de Mariam dans AD DS (OU Ventes).</li>
<li>Entra Connect Sync lit les changements d’AD DS à son prochain passage (au plus 30 minutes plus tard).</li>
<li>Il crée le même compte dans Entra ID. Mariam apparaît dans le tenant.</li>
<li>Mariam, au bureau, se connecte avec son compte du domaine. Elle ouvre ensuite la messagerie Microsoft 365 sans retaper de mot de passe (SSO).</li></ol>
<p><strong>Piège :</strong> la copie va <strong>d’AD DS vers Entra ID</strong>. Les comptes se gèrent dans AD DS ; modifier un compte synchronisé directement dans Entra ID n’est pas la bonne méthode.</p>` },
    { h: 'Schéma : on-prem ↔ cloud', svg: svgHybrid, caption: 'À gauche, chez Contoso : AD DS et les PC. À droite, le cloud Microsoft : Entra ID. La flèche du milieu est la copie faite par Entra Connect : elle va du site vers le cloud.' },
    { try: { q: `<p>Un administrateur crée le compte de Mariam directement dans AD DS à 9 h 00. À quel moment, au plus tard, apparaît-il dans Entra ID avec Entra Connect Sync ? Dans quel sens va la copie ?</p>`, a: `<p>Environ <strong>30 minutes</strong> plus tard (le rythme habituel). La copie va <strong>d’AD DS vers Entra ID</strong>, pas l’inverse.</p>` } },
    { h: 'Où vérifier le mot de passe ? PHS, PTA, fédération', html: `<p><strong>Le problème :</strong> les comptes sont copiés, mais Awa tape son mot de passe sur la page de connexion de Microsoft. Qui vérifie qu’il est bon ? Il y a trois méthodes.</p>
<p>Un mot d’explication : on ne stocke pas un mot de passe tel quel, on en stocke une <strong>empreinte</strong> (<em>hash</em>) : le résultat d’un calcul à sens unique, impossible à inverser pour retrouver le mot de passe, mais qui donne toujours le même résultat pour le même mot de passe.</p>
<table><thead><tr><th>Méthode</th><th>Qui vérifie le mot de passe ?</th></tr></thead><tbody>
<tr><td><strong>PHS</strong> (<em>Password Hash Synchronization</em>)</td><td>Entra ID, dans le cloud. Le mot de passe lui-même n’est jamais copié : AD DS en garde une empreinte, et c’est une version encore transformée de cette empreinte qui est envoyée à Entra ID. Le plus simple, et ça marche même si le site est éteint</td></tr>
<tr><td><strong>PTA</strong> (<em>Pass-through Authentication</em>)</td><td>AD DS, sur site : Entra ID relaie le mot de passe à des agents sur site (rappel : de petits programmes installés chez Contoso) qui le font valider par le contrôleur de domaine. Aucune empreinte dans le cloud</td></tr>
<tr><td><strong>Fédération</strong> (AD FS)</td><td>Un serveur sur site (<em>Active Directory Federation Services</em>, « services de fédération ») : Entra ID renvoie l’utilisateur vers lui pour se connecter. Le plus lourd à maintenir</td></tr></tbody></table>
<p>Lis chaque ligne ainsi : « avec cette méthode, c’est tel système qui juge si le mot de passe est bon ».</p>
<p><strong>Exemple :</strong> la politique de Contoso interdit de stocker toute empreinte de mot de passe dans le cloud. Awa doit se connecter à Microsoft 365 avec son mot de passe du bureau. On choisit <strong>PTA</strong> : le mot de passe est jugé par le DC sur site.</p>` },
    { try: { q: `<p>Contoso veut la méthode la plus simple à mettre en place, sans aucun serveur de fédération à maintenir, et accepte de copier une empreinte du mot de passe vers le cloud. Laquelle choisir ?</p>`, a: `<p><strong>PHS</strong> (Password Hash Synchronization). La fédération AD FS est la plus lourde, PTA oblige à garder des agents sur site joignables. PHS est la plus simple et la plus résistante aux pannes du site.</p>` } },
    { h: 'Microsoft Entra Domain Services : un AD DS géré par Microsoft', html: `<p><strong>Le problème :</strong> Contoso a une vieille application de gestion de stock, qui a besoin de LDAP, de Kerberos et d’un serveur « joint au domaine ». Contoso veut la déménager dans Azure, mais ne veut pas installer et mettre à jour lui-même des serveurs contrôleurs de domaine dans le cloud.</p>
<p>Deux mots à savoir : une <strong>VM</strong> (machine virtuelle) est un ordinateur virtuel que tu loues dans Azure (elle est détaillée plus loin dans la formation) ; un <strong>VNet</strong> (<em>virtual network</em>) est ton réseau privé dans Azure (idem).</p>
<p><strong>L’image :</strong> au lieu de construire ta propre salle d’accueil avec ses agents, tu loues un service d’accueil géré par l’immeuble. L’analogie s’arrête là : tu n’as pas les clés de la salle des machines.</p>
<p><strong>Définition : <span class='hl'>Microsoft Entra Domain Services</span> est un domaine de type AD DS géré par Microsoft dans ton VNet : Microsoft installe et maintient deux contrôleurs de domaine pour toi.</strong> LDAP, Kerberos, NTLM, jonction de domaine et GPO fonctionnent, et tes VM Windows s’y joignent.</p>
<p><strong>Limites :</strong> la copie va d’Entra ID <strong>vers</strong> le domaine géré (sens unique). Tu ne te connectes pas aux contrôleurs et tu n’es pas administrateur du domaine. Les comptes qui n’existent que dans le cloud doivent changer leur mot de passe une fois pour que les empreintes nécessaires soient générées. La raison : Kerberos et NTLM exigent des empreintes dans un format précis, qu’Entra ID ne fabrique qu’au moment où le mot de passe est changé, car il ne garde jamais le mot de passe lui-même.</p>
<p><strong>Exemple :</strong> l’application de stock est déplacée sur une VM Windows, jointe au domaine géré. Elle utilise Kerberos et LDAP comme avant. Contoso n’administre aucun contrôleur.</p>` },
    { h: 'Schéma : Entra Domain Services', svg: svgDs, caption: 'De gauche à droite : Entra ID copie ses comptes vers le domaine géré (dans le réseau virtuel). La VM Windows se joint à ce domaine. Tu n’administres pas les contrôleurs.' },
    { try: { q: `<p>Une application ancienne exige LDAP et Kerberos. Tu ne veux pas gérer de contrôleur de domaine dans Azure. Que déploies-tu : Entra ID P2, Entra Cloud Sync ou Entra Domain Services ?</p>`, a: `<p><strong>Entra Domain Services</strong> : il fournit un domaine géré avec LDAP, Kerberos et jonction de domaine. Entra ID, même en P2, ne parle ni LDAP ni Kerberos « classiques ». Cloud Sync ne fait que copier des comptes.</p>` } },
    { h: 'Tableau comparatif', html: `<p>Lis chaque ligne de gauche à droite : à gauche la question, puis la réponse pour chaque système.</p>
<table><thead><tr><th></th><th>AD DS</th><th>Entra ID</th><th>Entra Domain Services</th></tr></thead><tbody>
<tr><td>Où ?</td><td>Sur tes serveurs (DC)</td><td>Cloud Microsoft</td><td>Cloud, dans ton VNet</td></tr>
<tr><td>Langages</td><td>Kerberos, NTLM, LDAP</td><td>OpenID Connect, OAuth 2.0, SAML</td><td>Kerberos, NTLM, LDAP</td></tr>
<tr><td>Structure</td><td>Domaine, forêt, OU</td><td>Tenant, administrative units</td><td>Domaine géré, OU prédéfinies</td></tr>
<tr><td>Configurer les postes</td><td>GPO</td><td>Intune</td><td>GPO (limité)</td></tr>
<tr><td>Qui l’administre ?</td><td>Toi (mises à jour, copie entre DC)</td><td>Microsoft</td><td>Microsoft (DC gérés)</td></tr>
<tr><td>Cas typique</td><td>Parc Windows d’entreprise</td><td>Microsoft 365, Azure, SaaS</td><td>Déménager une application ancienne</td></tr></tbody></table>` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> Entra ID ressemble à <strong>IAM Identity Center</strong> (le service AWS de connexion unique pour les utilisateurs) ; Entra Domain Services à <strong>AWS Managed Microsoft AD</strong> (un vrai Active Directory hébergé par AWS) ; Entra Connect à <strong>AD Connector</strong> (qui relie un Active Directory existant à AWS). Mais Entra ID est aussi le point de connexion du portail Azure lui-même, comme IAM l’est pour la console AWS.` },
    { callout: 'retain', html: `<ul><li><strong>Entra ID</strong> (ex-Azure AD) est l’annuaire d’identités du cloud Microsoft. Ce n’est pas AD DS dans le cloud : autres langages, pas d’OU ni de GPO.</li>
<li>Un <strong>protocole d’authentification web</strong> permet de se connecter à une appli avec son compte Microsoft d’entreprise : le mot de passe reste chez Microsoft, l’appli reçoit un <strong>jeton</strong>.</li>
<li>Un <strong>tenant</strong> est ton instance d’Entra ID. Son domaine par défaut est en <code>.onmicrosoft.com</code> ; un domaine personnalisé se prouve avec un enregistrement TXT.</li>
<li>Une <strong>licence</strong> débloque des fonctions : Free (base), P1 (accès conditionnel, groupes dynamiques), P2 (PIM, Identity Protection).</li>
<li><strong>Entra Connect Sync</strong> ou <strong>Cloud Sync</strong> copie les comptes d’AD DS vers Entra ID (environ 30 minutes).</li>
<li>Mot de passe : <strong>PHS</strong> (le plus simple), <strong>PTA</strong> (jugé sur site), <strong>fédération</strong> (le plus lourd).</li>
<li><strong>Entra Domain Services</strong> : domaine géré par Microsoft pour des applications anciennes.</li></ul>` },
  ],
  awsBridge: 'Dans AWS, l’identité est liée au compte (IAM par compte) et IAM Identity Center (le service AWS de connexion unique pour les utilisateurs) sert de façade. Dans Azure, l’identité est une couche commune : un seul tenant Entra ID authentifie les utilisateurs pour Azure, Microsoft 365 et les applications. Les abonnements Azure (≈ comptes AWS) font confiance à ce tenant. Pour les environnements Windows traditionnels, AWS propose AWS Managed Microsoft AD (un vrai Active Directory hébergé par AWS) ; Azure propose Entra Domain Services, ou tu installes toi-même des VM contrôleurs de domaine.',
  keyPoints: [
    'Entra ID = annuaire cloud (ex-Azure AD) avec OpenID Connect, OAuth 2.0 et SAML ; ce n’est pas AD DS dans le cloud.',
    'Pas d’OU ni de GPO dans Entra ID : administrative units, groupes dynamiques et Intune les remplacent.',
    'Un tenant a un domaine par défaut *.onmicrosoft.com ; un domaine personnalisé se vérifie avec un enregistrement TXT.',
    'Free : base et SSO ; P1 : accès conditionnel et groupes dynamiques ; P2 : PIM et Identity Protection.',
    'Entra Connect Sync (serveur riche) ou Cloud Sync (agent léger) copient AD DS vers Entra ID.',
    'Authentification hybride : PHS (le plus simple), PTA (validation sur site), fédération AD FS (le plus lourd).',
    'Entra Domain Services = AD DS géré (LDAP, Kerberos, GPO) pour des applis anciennes, sans gérer de DC.',
  ],
  glossary: [
    { term: 'Microsoft 365', def: 'Ensemble d’applications en ligne louées à Microsoft : messagerie, Word et Excel dans le navigateur, Teams.' },
    { term: 'SaaS', def: 'Software as a Service : application en ligne louée, utilisée avec un compte, sans rien installer.' },
    { term: 'Entra ID', def: 'Microsoft Entra ID (ex-Azure AD) : annuaire d’identités du cloud Microsoft.' },
    { term: 'Compte Microsoft d’entreprise', def: 'Compte professionnel (awa@contoso.com) qui vit dans Entra ID et appartient à l’organisation.' },
    { term: 'SSO', def: 'Single Sign-On : une connexion donne accès à plusieurs applications.' },
    { term: 'MFA', def: 'Multi-Factor Authentication : un second élément de vérification en plus du mot de passe, comme un code sur le téléphone.' },
    { term: 'Protocole d’authentification web', def: 'Règles d’échange entre un site et un service d’identité pour que le site sache qui est l’utilisateur sans connaître son mot de passe.' },
    { term: 'Jeton (token)', def: 'Justificatif temporaire signé, remis par le service d’identité et présenté à l’application.' },
    { term: 'OpenID Connect / OAuth 2.0 / SAML', def: 'OpenID Connect : authentification (qui ?). OAuth 2.0 : autorisation (quels droits ?). SAML : dialecte plus ancien, courant dans les applis d’entreprise.' },
    { term: 'Authentification / autorisation', def: 'Authentification : prouver qui tu es. Autorisation : savoir ce que tu as le droit de faire.' },
    { term: 'Administrative unit', def: 'Regroupement dans Entra ID pour déléguer la gestion d’une partie des utilisateurs à quelqu’un.' },
    { term: 'Intune', def: 'Service Microsoft qui configure et contrôle PC et téléphones depuis le cloud.' },
    { term: 'Tenant', def: 'Instance personnelle et isolée d’Entra ID pour une organisation, identifiée par un ID de tenant.' },
    { term: 'ID de tenant', def: 'Long identifiant unique (chiffres et lettres) d’un tenant.' },
    { term: 'onmicrosoft.com', def: 'Domaine provisoire donné à chaque tenant à sa création (contoso.onmicrosoft.com) ; impossible à supprimer.' },
    { term: 'Domaine personnalisé', def: 'Ton propre nom de domaine (contoso.com) ajouté au tenant après preuve de propriété.' },
    { term: 'Enregistrement TXT / registrar', def: 'TXT : ligne de texte dans une zone DNS, utilisée pour prouver la propriété. Registrar : fournisseur chez qui on achète le nom de domaine.' },
    { term: 'Licence', def: 'Autorisation d’utiliser certaines fonctions d’un service, payée par utilisateur et par mois.' },
    { term: 'Free / P1 / P2', def: 'Éditions d’Entra ID : Free (base), P1 (accès conditionnel, groupes dynamiques), P2 (PIM, Identity Protection).' },
    { term: 'Accès conditionnel', def: 'Règle « si… alors… » pour une connexion, par exemple demander la MFA si la connexion est inhabituelle (P1).' },
    { term: 'Groupe dynamique', def: 'Groupe dont la liste de membres se remplit automatiquement selon une règle (P1).' },
    { term: 'PIM', def: 'Privileged Identity Management : droits d’administrateur activés seulement le temps nécessaire (P2).' },
    { term: 'Identity Protection', def: 'Détection des connexions suspectes et notation du risque (P2).' },
    { term: 'Security defaults', def: 'Réglages de sécurité de base activables d’un clic dans la version Free.' },
    { term: 'Identité hybride / synchronisation', def: 'Comptes présents à la fois dans AD DS et Entra ID, copiés automatiquement d’AD DS vers Entra ID.' },
    { term: 'Entra Connect Sync / Cloud Sync', def: 'Connect Sync : programme riche sur un serveur Windows, copie toutes les ~30 min. Cloud Sync : agent léger géré depuis le cloud.' },
    { term: 'Agent', def: 'Petit programme installé chez toi et piloté à distance.' },
    { term: 'Empreinte (hash)', def: 'Résultat d’un calcul à sens unique sur un mot de passe, impossible à inverser.' },
    { term: 'PHS', def: 'Password Hash Synchronization : une version transformée de l’empreinte du mot de passe (jamais le mot de passe) est copiée dans Entra ID, qui vérifie dans le cloud.' },
    { term: 'PTA', def: 'Pass-through Authentication : Entra ID relaie le mot de passe à un agent sur site qui le fait valider par le DC.' },
    { term: 'AD FS / fédération', def: 'Serveurs sur site vers lesquels Entra ID renvoie l’utilisateur pour se connecter ; méthode la plus lourde.' },
    { term: 'VM / VNet', def: 'VM : ordinateur virtuel loué dans Azure. VNet : réseau privé virtuel dans Azure (détaillés plus tard dans la formation).' },
    { term: 'Entra Domain Services', def: 'Domaine de type AD DS géré par Microsoft dans ton VNet : LDAP, Kerberos, NTLM, GPO sans gérer de DC.' },
  ],
  lab: {
    title: 'Explorer ton tenant Entra ID',
    goal: 'Repérer le tenant, le domaine par défaut et les licences dans le portail.',
    cost: 'Gratuit',
    steps: [
      'Ouvre le portail Azure (portal.azure.com) et recherche « Microsoft Entra ID ».',
      'Dans Overview, note le Tenant ID et le Primary domain (xxx.onmicrosoft.com).',
      'Va dans Custom domain names : repère le domaine par défaut ; regarde le bouton « Add custom domain » sans l’utiliser.',
      'Va dans Licenses puis All products : lis ton édition (Free, P1, P2).',
      'Dans Users, crée l’utilisateur test awa.test avec l’UPN awa.test@&lt;ton-domaine&gt;.onmicrosoft.com.',
      'Dans Groups, crée un groupe de sécurité G-Test ; note si « Dynamic user » est proposé (nécessite P1).',
    ],
    cli: 'az account show --query tenantId -o tsv\naz ad user list --query "[].userPrincipalName" -o tsv',
    cleanup: 'Supprime l’utilisateur awa.test et le groupe G-Test dans le portail.',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/',
  },
  links: [
    { t: 'Microsoft Learn — Qu’est-ce que Microsoft Entra ID ?', u: 'https://learn.microsoft.com/fr-fr/entra/fundamentals/whatis' },
    { t: 'Microsoft Learn — Qu’est-ce que Microsoft Entra Connect ?', u: 'https://learn.microsoft.com/fr-fr/entra/identity/hybrid/connect/whatis-azure-ad-connect' },
    { t: 'Microsoft Learn — Vue d’ensemble de Microsoft Entra Domain Services', u: 'https://learn.microsoft.com/fr-fr/entra/identity/domain-services/overview' },
    { t: 'Microsoft Learn — Ajouter un nom de domaine personnalisé', u: 'https://learn.microsoft.com/fr-fr/entra/fundamentals/add-custom-domain' },
  ],
  flashcards: [
    { q: 'Entra ID est le nouveau nom de… ?', a: 'Azure Active Directory (Azure AD), rebaptisé Microsoft Entra ID en 2023.' },
    { q: 'À quoi sert un protocole d’authentification web ?', a: 'À laisser un site savoir qui est l’utilisateur via un jeton, sans connaître son mot de passe.' },
    { q: 'Authentification ou autorisation ?', a: 'Authentification : prouver qui tu es. Autorisation : ce que tu as le droit de faire.' },
    { q: 'Qu’est-ce qu’un tenant ?', a: 'Une instance personnelle et isolée d’Entra ID pour une organisation, avec son ID et son domaine .onmicrosoft.com.' },
    { q: 'Comment vérifier un domaine personnalisé ?', a: 'Créer chez le registrar l’enregistrement TXT donné par le portail, puis cliquer sur Verify.' },
    { q: 'Qu’est-ce qu’une licence ?', a: 'L’autorisation d’utiliser certaines fonctions d’un service, payée par utilisateur et par mois.' },
    { q: 'Quelle licence pour l’accès conditionnel et les groupes dynamiques ?', a: 'Entra ID P1.' },
    { q: 'Quelle licence pour PIM et Identity Protection ?', a: 'Entra ID P2.' },
    { q: 'Quels équivalents d’OU et de GPO dans Entra ID ?', a: 'Aucun natif : administrative units pour déléguer, Intune pour configurer les appareils.' },
    { q: 'Entra Connect Sync ou Cloud Sync ?', a: 'Connect Sync : programme riche sur un serveur. Cloud Sync : agent léger piloté depuis le cloud.' },
    { q: 'PHS, PTA, fédération : lequel est le plus simple ?', a: 'PHS. PTA fait valider sur site ; la fédération AD FS est la plus lourde.' },
    { q: 'Quand choisir Entra Domain Services ?', a: 'Pour des applications anciennes qui exigent LDAP, Kerberos ou une jonction de domaine, sans gérer de DC.' },
  ],
  quiz: [
    { id: 'idf-02-q1', type: 'single', q: 'You create a new Microsoft Entra tenant for Contoso. What is the default domain name of the tenant?', choices: ['contoso.com', 'contoso.onmicrosoft.com', 'contoso.microsoft.net', 'contoso.azure.com'], answer: 1, explain: 'Chaque tenant reçoit un domaine provisoire en .onmicrosoft.com à sa création. contoso.com devrait être ajouté comme domaine personnalisé puis vérifié.' },
    { id: 'idf-02-q2', type: 'single', q: 'You add the custom domain contoso.com to your Microsoft Entra tenant. What should you do to verify the domain?', choices: ['Create a TXT record in the public DNS zone of contoso.com', 'Create a user named admin@contoso.com', 'Install Microsoft Entra Connect', 'Deploy a domain controller'], answer: 0, explain: 'La preuve de propriété se fait par un enregistrement TXT dans la zone DNS publique : seul le propriétaire du nom peut l’écrire. Les autres actions ne prouvent rien.' },
    { id: 'idf-02-q3', type: 'single', q: 'You need to require MFA only when users sign in from outside the corporate network. Which feature and minimum license should you use?', choices: ['Conditional Access with Entra ID P1', 'Conditional Access with Entra ID Free', 'PIM with Entra ID P1', 'Identity Protection with Entra ID P1'], answer: 0, explain: 'L’accès conditionnel est la règle « si… alors… » qui convient, et il demande au minimum P1. PIM et Identity Protection demandent P2.' },
    { id: 'idf-02-q4', type: 'single', q: 'You need administrators to activate privileged roles just-in-time and require approval. Which license is required?', choices: ['Microsoft Entra ID Free', 'Microsoft Entra ID P1', 'Microsoft Entra ID P2', 'Microsoft Entra Domain Services'], answer: 2, explain: 'Les droits activés « juste à temps » sont la fonction PIM, qui demande P2. P1 n’inclut pas PIM ; Free non plus ; Domain Services est un autre service.' },
    { id: 'idf-02-q5', type: 'single', q: 'You move a legacy application to Azure VMs. It requires LDAP, Kerberos and domain-joined servers. You do not want to manage domain controller VMs. What should you deploy?', choices: ['Microsoft Entra Domain Services', 'An Entra ID P2 license', 'Microsoft Entra Cloud Sync', 'A Conditional Access policy'], answer: 0, explain: 'Entra Domain Services fournit un domaine géré avec LDAP, Kerberos et jonction de domaine. Entra ID seul ne les offre pas, Cloud Sync ne fait que copier des comptes, l’accès conditionnel est une règle de connexion.' },
    { id: 'idf-02-q6', type: 'single', q: 'Company policy forbids storing any password hash in the cloud. Users must sign in to Microsoft 365 with their on-premises passwords. Which authentication method should you use?', choices: ['Password hash synchronization', 'Pass-through authentication', 'Cloud-only accounts', 'Security defaults'], answer: 1, explain: 'PTA fait valider le mot de passe par un agent sur site, sans empreinte dans le cloud. PHS copie une empreinte dérivée dans le cloud, les comptes cloud n’utilisent pas les mots de passe du site, les security defaults ne gèrent pas l’authentification hybride.' },
    { id: 'idf-02-q7', type: 'multi', q: 'Which two features exist in Active Directory Domain Services but not natively in Microsoft Entra ID? (Choisis 2 réponses)', choices: ['Organizational units', 'Group Policy objects', 'Security groups', 'Multi-factor authentication'], answer: [0, 1], explain: 'Les OU et les GPO sont propres à AD DS. Entra ID propose des groupes de sécurité et la MFA.' },
    { id: 'idf-02-q8', type: 'yesno', q: 'Your company has an on-premises AD DS domain synchronized to Microsoft Entra ID by using Microsoft Entra Connect. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['Entra Connect Sync copies identities from AD DS to Entra ID.', 'Entra ID can apply on-premises Group Policy objects to cloud users.', 'A web application can accept a sign-in without ever seeing the user’s password.'], answer: [true, false, true], explain: 'La copie va d’AD DS vers Entra ID. Les GPO sont une fonction d’AD DS (Intune pour les appareils cloud). Avec un protocole d’authentification web, le mot de passe est tapé chez Microsoft et l’application ne reçoit qu’un jeton.' },
    { id: 'idf-02-q9', type: 'order', q: 'Dans quel ordre ajoute-t-on un domaine personnalisé à un tenant ?', items: ['Ajouter le nom de domaine dans Custom domain names', 'Copier l’enregistrement TXT fourni par le portail', 'Créer l’enregistrement TXT chez le registrar DNS', 'Cliquer sur Verify dans le portail'], explain: 'On déclare le domaine, le portail génère un TXT, on le publie dans la zone DNS publique, puis on lance la vérification. Le domaine peut ensuite être défini comme principal.' },
  ],
};

const { svg, T, R, L, A } = require('./h');

// Schéma 1 : hybride
const svgHybrid = svg(330, 'Identité hybride : AD DS sur site synchronisé vers Entra ID dans le cloud',
  R(8, 8, 290, 314, 'dash', 14) + T(22, 28, 'Sur site (on-premises)', 't tb')
  + R(30, 48, 240, 70, 'box2') + T(150, 72, 'AD DS : corp.contoso.com', 't tb tc') + T(150, 90, 'users, groupes, OU, GPO', 'ts tc') + T(150, 106, 'Kerberos, NTLM, LDAP', 'ts tc')
  + R(30, 150, 240, 60, 'id') + T(150, 174, 'Microsoft Entra Connect Sync', 't tb tc') + T(150, 192, 'serveur Windows (ou agent Cloud Sync)', 'ts tc')
  + A(150, 118, 150, 150, 'line')
  + R(30, 242, 240, 64, 'box') + T(150, 264, 'PC joints au domaine', 't tc') + T(150, 284, 'applis internes (LDAP, Kerberos)', 'ts tc')
  + L(150, 118, 150, 242, 'dash')
  + R(342, 8, 290, 314, 'dash', 14) + T(356, 28, 'Cloud Microsoft', 't tb')
  + R(364, 48, 246, 100, 'id') + T(487, 72, 'Entra ID (tenant contoso)', 't tb tc') + T(487, 90, 'contoso.onmicrosoft.com', 'ts tc') + T(487, 106, 'domaine perso : contoso.com', 'ts tc') + T(487, 124, 'OAuth 2.0, OIDC, SAML', 'ts tc') + T(487, 139, 'MFA, accès conditionnel (P1)', 'ts tc')
  + R(364, 190, 246, 52, 'cp') + T(487, 212, 'Microsoft 365, Azure, applis SaaS', 't tc') + T(487, 230, 'connexion unique (SSO)', 'ts tc')
  + R(364, 262, 246, 44, 'warn') + T(487, 281, 'Auth : PHS, PTA ou fédération', 'ts tc') + T(487, 297, 'choix à faire à l’installation', 'ts tc')
  + A(270, 180, 364, 110) + T(310, 166, 'synchro', 'ts tc') + T(310, 180, '~30 min', 'ts tc')
  + A(487, 148, 487, 190, 'arrow'));

// Schéma 2 : protocoles
const svgProto = svg(260, 'Deux mondes : Kerberos et LDAP avec AD DS, protocoles web avec Entra ID',
  R(10, 10, 300, 240, 'box2') + T(160, 34, 'Monde AD DS (réseau interne)', 't tb tc')
  + R(30, 54, 120, 40, 'box') + T(90, 78, 'PC Windows', 'ts tc')
  + R(170, 54, 120, 40, 'id') + T(230, 78, 'DC (AD DS)', 'ts tc')
  + A(150, 74, 170, 74)
  + T(160, 120, 'Kerberos (88) · LDAP (389/636)', 'ts tc') + T(160, 140, 'NTLM en repli', 'ts tc')
  + T(160, 170, 'Réseau d’entreprise, VPN, pare-feu', 'ts tc')
  + T(160, 200, 'Objets : OU, GPO, ordinateurs', 'ts tc') + T(160, 224, 'Port 88/389 : jamais sur Internet', 'ts tc')
  + R(330, 10, 300, 240, 'box2') + T(480, 34, 'Monde Entra ID (Internet)', 't tb tc')
  + R(350, 54, 120, 40, 'box') + T(410, 78, 'Navigateur / app', 'ts tc')
  + R(490, 54, 120, 40, 'id') + T(550, 78, 'Entra ID', 'ts tc')
  + A(470, 74, 490, 74)
  + T(480, 120, 'OAuth 2.0 · OpenID Connect · SAML', 'ts tc') + T(480, 140, 'HTTPS (443), jetons (tokens)', 'ts tc')
  + T(480, 170, 'Marche partout, sans VPN', 'ts tc')
  + T(480, 200, 'Objets : users, groupes, apps, appareils', 'ts tc') + T(480, 224, 'Pas de GPO : Intune', 'ts tc'));

// Schéma 3 : Entra Domain Services
const svgDs = svg(290, 'Microsoft Entra Domain Services : domaine managé dans un VNet synchronisé depuis Entra ID',
  R(10, 100, 170, 80, 'id') + T(95, 128, 'Entra ID', 't tb tc') + T(95, 146, 'users, groupes', 'ts tc') + T(95, 162, 'hashs de mots de passe', 'ts tc')
  + A(180, 140, 250, 140) + T(215, 128, 'synchro', 'ts tc') + T(215, 164, 'à sens unique', 'ts tc')
  + R(250, 10, 380, 270, 'dash', 14) + T(264, 30, 'VNet Azure (subnet dédié)', 't tb')
  + R(270, 50, 340, 80, 'cp') + T(440, 72, 'Domaine managé : aaddscontoso.com', 't tb tc') + T(440, 92, '2 contrôleurs de domaine gérés par Microsoft', 'ts tc') + T(440, 108, 'LDAP, Kerberos, NTLM, GPO, jonction de domaine', 'ts tc')
  + R(270, 170, 150, 90, 'box') + T(345, 196, 'VM Windows', 't tb tc') + T(345, 214, 'jointe au domaine', 'ts tc') + T(345, 232, 'applis anciennes', 'ts tc')
  + R(460, 170, 150, 90, 'warn') + T(535, 196, 'Tu ne peux pas', 't tb tc') + T(535, 214, 'te connecter aux DC', 'ts tc') + T(535, 232, 'ni être Domain Admin', 'ts tc')
  + A(345, 170, 400, 130, 'dash'));

module.exports = {
  id: 'idf-02',
  title: 'Microsoft Entra ID et l’identité hybride',
  minutes: 30,
  hook: 'Si AD DS est l’annuaire et le service de badges d’UN immeuble, Microsoft Entra ID est un grand portail d’identité accessible depuis Internet : au lieu d’un badge qui ouvre les portes de ton immeuble, tu as un passeport numérique accepté par Microsoft 365, Azure et des milliers d’applications web. Et comme beaucoup d’entreprises ont encore leur immeuble (AD DS) ET le cloud, il faut un pont entre les deux : l’identité hybride.',
  objectives: [
    'Décrire Entra ID (ex-Azure AD) et le distinguer d’AD DS',
    'Expliquer tenant, domaine par défaut .onmicrosoft.com et domaines personnalisés (vérification TXT)',
    'Situer les licences Free, P1 et P2 et ce qu’elles débloquent',
    'Comparer Entra Connect Sync et Cloud Sync, puis PHS, PTA et fédération',
    'Savoir quand utiliser Microsoft Entra Domain Services',
  ],
  sections: [
    { h: 'Entra ID : un annuaire pensé pour le cloud', html: `<p><strong>Microsoft Entra ID</strong> (anciennement <em>Azure Active Directory</em> ou <em>Azure AD</em>, renommé en 2023) est le service d’identité cloud de Microsoft. Il stocke des utilisateurs, groupes, applications et appareils, et vérifie leur identité pour Microsoft 365, le portail Azure et des applications SaaS.</p>
<p><strong>Ce n’est pas « AD DS hébergé dans le cloud ».</strong> Il parle d’autres langues : au lieu de Kerberos et LDAP, il utilise des protocoles web fonctionnant en HTTPS.</p>
<table><thead><tr><th>Protocole</th><th>Usage</th></tr></thead><tbody>
<tr><td><strong>OAuth 2.0</strong></td><td>Autorisation : une appli reçoit un jeton pour appeler une API en ton nom</td></tr>
<tr><td><strong>OpenID Connect (OIDC)</strong></td><td>Authentification moderne, construite sur OAuth 2.0 (« connecte-toi avec ton compte pro »)</td></tr>
<tr><td><strong>SAML</strong></td><td>Authentification fédérée en XML, très répandue pour les applications SaaS d’entreprise</td></tr></tbody></table>` },
    { h: 'Schéma : deux mondes, deux familles de protocoles', svg: svgProto, caption: 'AD DS vit dans le réseau interne avec Kerberos/LDAP ; Entra ID vit sur Internet avec des jetons web.' },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> Entra ID n’a <strong>ni OU, ni GPO</strong>, ni Kerberos/LDAP « classiques ». Équivalents : les <strong>administrative units</strong> (déléguer l’administration d’une partie du tenant), <strong>Microsoft Intune</strong> pour configurer les appareils, et les groupes (dont les <strong>groupes dynamiques</strong>, licence P1). Si une question mentionne LDAP, GPO ou jonction de domaine classique sans serveur DC, pense <strong>Microsoft Entra Domain Services</strong>.` },
    { h: 'Tenant et domaines', html: `<p>Un <strong>tenant</strong> est ton instance d’Entra ID : un annuaire dédié à ton organisation (c’est « ta » zone chez Microsoft). Il a un <strong>ID de tenant</strong> (GUID) et un <strong>domaine par défaut</strong> en <code>*.onmicrosoft.com</code>, par exemple <code>contoso.onmicrosoft.com</code>, créé automatiquement et impossible à supprimer. Tes premiers utilisateurs ont donc un UPN du type <code>awa@contoso.onmicrosoft.com</code>.</p>
<p>Pour avoir <code>awa@contoso.com</code>, tu ajoutes un <strong>domaine personnalisé</strong> et tu <strong>prouves que tu en es propriétaire</strong> en créant chez ton registrar DNS un enregistrement <strong>TXT</strong> (ou MX) que le portail te donne, puis en cliquant sur « Verify ». Ensuite tu peux le définir comme domaine principal.</p>` },
    { callout: 'tip', html: `<strong>À retenir :</strong> un tenant = un annuaire Entra ID. Un nom de domaine personnalisé ne peut être vérifié que dans <strong>un seul tenant</strong> à la fois. Les abonnements Azure (leçon cld-01) font confiance à un tenant.` },
    { h: 'Éditions et licences', html: `<table><thead><tr><th>Édition</th><th>Ce qu’elle débloque (exemples)</th></tr></thead><tbody>
<tr><td><strong>Free</strong></td><td>Gestion des utilisateurs et groupes, SSO vers les applications, synchro avec AD DS, MFA de base via les <em>security defaults</em></td></tr>
<tr><td><strong>P1</strong> (Premium P1)</td><td>Accès conditionnel (Conditional Access), groupes dynamiques, réinitialisation de mot de passe en libre-service avec écriture vers le site, proxy d’application</td></tr>
<tr><td><strong>P2</strong> (Premium P2)</td><td>Tout P1 + <strong>Privileged Identity Management (PIM)</strong> et Identity Protection (risque utilisateur/connexion)</td></tr></tbody></table>
<p>Retiens la progression : Free → P1 (accès conditionnel, groupes dynamiques) → P2 (PIM, Identity Protection). Microsoft 365 E3 inclut P1, E5 inclut P2.</p>` },
    { callout: 'trap', html: `<strong>Piège d’examen :</strong> « Which license is required to create dynamic groups / use Conditional Access ? » → <strong>P1</strong>. « Just-in-time admin access / PIM ? » → <strong>P2</strong>. Si c’est possible avec Free, la bonne réponse est Free (la question demande souvent « the least expensive »).` },
    { h: 'Identité hybride : relier le site et le cloud', html: `<p>Beaucoup d’entreprises ont déjà un AD DS. Plutôt que de recréer 5 000 comptes dans Entra ID, on les <strong>synchronise</strong> :</p>
<ul><li><strong>Microsoft Entra Connect Sync</strong> : serveur Windows installé sur site, riche en options (filtrage, transformations, write-back), synchronisation toutes les ~30 minutes par défaut.</li>
<li><strong>Microsoft Entra Cloud Sync</strong> : <em>agent léger</em> géré depuis le cloud, plusieurs agents pour la haute dispo, adapté aux forêts multiples ou aux fusions.</li></ul>
<p>Il faut aussi choisir <strong>comment l’utilisateur prouve son mot de passe</strong> :</p>
<table><thead><tr><th>Méthode</th><th>Principe</th></tr></thead><tbody>
<tr><td><strong>PHS</strong> (Password Hash Synchronization)</td><td>Un hash du hash du mot de passe est copié dans Entra ID ; la vérification se fait dans le cloud. Le plus simple et le plus résilient</td></tr>
<tr><td><strong>PTA</strong> (Pass-through Authentication)</td><td>Entra ID relaie le mot de passe à des agents sur site qui le valident auprès d’AD DS. Aucun hash dans le cloud</td></tr>
<tr><td><strong>Fédération</strong> (AD FS)</td><td>Entra ID redirige l’utilisateur vers un serveur AD FS (Active Directory Federation Services) sur site. Le plus lourd à maintenir</td></tr></tbody></table>` },
    { h: 'Schéma : on-prem ↔ cloud', svg: svgHybrid, caption: 'Entra Connect copie les comptes d’AD DS vers Entra ID ; l’utilisateur s’authentifie ensuite pour Microsoft 365 et Azure.' },
    { callout: 'tip', html: `<strong>SSO et MFA :</strong> <strong>SSO</strong> (Single Sign-On) = tu te connectes une fois et accèdes à plusieurs applications. <strong>MFA</strong> (Multi-Factor Authentication) = on demande un second facteur (application Authenticator, SMS, clé FIDO2…). Entra ID gère les deux ; avec PHS ou PTA tu peux ajouter le <strong>Seamless SSO</strong> pour les PC du domaine.` },
    { h: 'Microsoft Entra Domain Services : un AD DS géré par Microsoft', html: `<p>Une vieille application a besoin de <strong>LDAP, Kerberos/NTLM ou d’une jonction de domaine</strong>, mais tu n’as pas envie d’installer et patcher des VM contrôleurs de domaine dans Azure ? <strong>Microsoft Entra Domain Services</strong> (Entra DS) crée un <strong>domaine managé</strong> : Microsoft déploie et maintient deux DC dans un subnet de ton VNet. Les VM s’y joignent, les GPO fonctionnent (sur des OU prédéfinies), LDAP/Kerberos/NTLM sont disponibles.</p>
<p>Limites : la synchro va d’Entra ID <strong>vers</strong> le domaine managé (à sens unique) ; tu n’es pas Domain Admin et tu ne te connectes pas aux DC ; les utilisateurs cloud-only doivent réinitialiser leur mot de passe pour générer les hashs nécessaires.</p>` },
    { h: 'Schéma : Entra Domain Services', svg: svgDs, caption: 'Le domaine managé vit dans ton VNet ; tes VM Windows s’y joignent sans que tu administres de DC.' },
    { h: 'Tableau comparatif', html: `<table><thead><tr><th></th><th>AD DS</th><th>Entra ID</th><th>Entra Domain Services</th></tr></thead><tbody>
<tr><td>Où ?</td><td>Sur tes serveurs (DC)</td><td>Cloud Microsoft</td><td>Cloud, dans ton VNet</td></tr>
<tr><td>Protocoles</td><td>Kerberos, NTLM, LDAP</td><td>OAuth 2.0, OIDC, SAML</td><td>Kerberos, NTLM, LDAP</td></tr>
<tr><td>Structure</td><td>Domaine, forêt, OU</td><td>Tenant, administrative units</td><td>Domaine managé, OU plates</td></tr>
<tr><td>Configuration des postes</td><td>GPO</td><td>Intune</td><td>GPO (limité)</td></tr>
<tr><td>Administration</td><td>Toi (patchs, réplication)</td><td>Microsoft</td><td>Microsoft (DC managés)</td></tr>
<tr><td>Cas typique</td><td>Parc Windows d’entreprise</td><td>M365, Azure, SaaS</td><td>Lift-and-shift d’applis anciennes</td></tr></tbody></table>` },
    { callout: 'aws', html: `<strong>Côté AWS :</strong> Entra ID ≈ <strong>IAM Identity Center</strong> (ex-AWS SSO) côté utilisateurs ; Entra Domain Services ≈ <strong>AWS Managed Microsoft AD</strong> ; Entra Connect ≈ <strong>AD Connector</strong>. Mais Entra ID sert aussi de point d’authentification pour le plan de contrôle Azure (portail, ARM), ce que IAM fait déjà dans AWS.` },
  ],
  awsBridge: 'Dans AWS, l’identité est liée au compte (IAM par compte) et IAM Identity Center sert de façade SSO. Dans Azure, l’identité est une couche commune : un seul tenant Entra ID authentifie les utilisateurs pour Azure, Microsoft 365 et les applications. Les abonnements Azure (≈ comptes AWS) font confiance à ce tenant. Pour les environnements Windows traditionnels, AWS propose AWS Managed Microsoft AD ; Azure propose Entra Domain Services, ou tu déploies toi-même des VM DC.',
  keyPoints: [
    'Entra ID = annuaire cloud (ex-Azure AD) avec OAuth 2.0, OpenID Connect et SAML ; ce n’est pas AD DS dans le cloud.',
    'Pas d’OU ni de GPO dans Entra ID : administrative units, groupes dynamiques et Intune les remplacent.',
    'Un tenant a un domaine par défaut *.onmicrosoft.com ; un domaine personnalisé se vérifie avec un enregistrement TXT (ou MX).',
    'Free : base et SSO ; P1 : accès conditionnel et groupes dynamiques ; P2 : PIM et Identity Protection.',
    'Entra Connect Sync (serveur riche) ou Cloud Sync (agent léger) synchronisent AD DS vers Entra ID.',
    'Méthodes d’authentification hybride : PHS (le plus simple), PTA (validation sur site), fédération AD FS (le plus lourd).',
    'Entra Domain Services = AD DS managé (LDAP, Kerberos, GPO) pour des applis anciennes, sans gérer de DC.',
  ],
  glossary: [
    { term: 'Entra ID', def: 'Microsoft Entra ID (ex-Azure AD) : service d’identité cloud de Microsoft, annuaire du tenant.' },
    { term: 'Tenant', def: 'Instance dédiée d’Entra ID pour une organisation, identifiée par un ID de tenant et un domaine .onmicrosoft.com.' },
    { term: 'UPN', def: 'User Principal Name : identifiant de connexion de forme utilisateur@domaine (awa@contoso.com).' },
    { term: 'SSO', def: 'Single Sign-On : une seule connexion donne accès à plusieurs applications.' },
    { term: 'MFA', def: 'Multi-Factor Authentication : second facteur de vérification en plus du mot de passe.' },
    { term: 'Entra Connect', def: 'Outil de synchronisation d’identités entre AD DS sur site et Entra ID (Connect Sync, Cloud Sync).' },
    { term: 'PHS', def: 'Password Hash Synchronization : copie d’un hash dérivé du mot de passe vers Entra ID pour l’authentifier dans le cloud.' },
    { term: 'PTA', def: 'Pass-through Authentication : Entra ID fait valider le mot de passe par un agent sur site auprès d’AD DS.' },
    { term: 'AD FS', def: 'Active Directory Federation Services : serveurs de fédération sur site qui émettent des jetons (SAML) pour la connexion.' },
    { term: 'Entra Domain Services', def: 'AD DS managé par Microsoft dans Azure : LDAP, Kerberos, NTLM, GPO sans gérer de DC.' },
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
    { q: 'Entra ID est le nouveau nom de… ?', a: 'Azure Active Directory (Azure AD), renommé Microsoft Entra ID en 2023.' },
    { q: 'Protocoles d’authentification d’Entra ID ?', a: 'OAuth 2.0, OpenID Connect et SAML (web, HTTPS), pas Kerberos/LDAP classiques.' },
    { q: 'Qu’est-ce qu’un tenant ?', a: 'Une instance dédiée d’Entra ID pour une organisation, avec son ID et son domaine .onmicrosoft.com.' },
    { q: 'Comment vérifier un domaine personnalisé ?', a: 'Créer l’enregistrement TXT (ou MX) fourni par Entra ID chez ton registrar DNS, puis cliquer sur Verify.' },
    { q: 'Quel équivalent d’OU et de GPO dans Entra ID ?', a: 'Administrative units (délégation) et Intune (configuration des appareils). Pas d’OU/GPO natifs.' },
    { q: 'Licence pour l’accès conditionnel et les groupes dynamiques ?', a: 'Microsoft Entra ID P1.' },
    { q: 'Licence pour PIM et Identity Protection ?', a: 'Microsoft Entra ID P2.' },
    { q: 'Entra Connect Sync vs Cloud Sync ?', a: 'Connect Sync : serveur riche sur site. Cloud Sync : agent léger géré depuis le cloud, multi-forêts.' },
    { q: 'PHS, PTA, fédération : lequel est le plus simple ?', a: 'PHS (Password Hash Synchronization). PTA valide sur site ; la fédération AD FS est la plus lourde.' },
    { q: 'Qu’est-ce qu’Entra Domain Services ?', a: 'Un AD DS managé par Microsoft dans ton VNet (LDAP, Kerberos, NTLM, GPO) sans gérer de DC.' },
    { q: 'Quand choisir Entra Domain Services ?', a: 'Pour des applications anciennes nécessitant LDAP/Kerberos/jonction de domaine, sans déployer de VM DC.' },
    { q: 'SSO vs MFA ?', a: 'SSO : une connexion pour plusieurs applis. MFA : un second facteur en plus du mot de passe.' },
  ],
  quiz: [
    { id: 'idf-02-q1', type: 'single', q: 'You create a new Microsoft Entra tenant for Contoso. What is the default domain name of the tenant?', choices: ['contoso.com', 'contoso.onmicrosoft.com', 'contoso.microsoft.net', 'contoso.azure.com'], answer: 1, explain: 'Chaque tenant reçoit un domaine initial en .onmicrosoft.com. contoso.com devrait être ajouté comme domaine personnalisé et vérifié.' },
    { id: 'idf-02-q2', type: 'single', q: 'You add the custom domain contoso.com to your Microsoft Entra tenant. What should you do to verify the domain?', choices: ['Create a TXT record in the public DNS zone of contoso.com', 'Create a user named admin@contoso.com', 'Install Microsoft Entra Connect', 'Deploy a domain controller'], answer: 0, explain: 'La preuve de propriété se fait par un enregistrement TXT (ou MX) dans la zone DNS publique. Les autres actions ne prouvent rien.' },
    { id: 'idf-02-q3', type: 'single', q: 'You need to require MFA only when users sign in from outside the corporate network. Which Microsoft Entra feature should you use, and which license is the minimum?', choices: ['Conditional Access with Entra ID P1', 'Conditional Access with Entra ID Free', 'PIM with Entra ID P1', 'Identity Protection with Entra ID P1'], answer: 0, explain: 'L’accès conditionnel nécessite au minimum P1. PIM et Identity Protection nécessitent P2.' },
    { id: 'idf-02-q4', type: 'single', q: 'You need administrators to activate privileged roles just-in-time and require approval. Which license is required?', choices: ['Microsoft Entra ID Free', 'Microsoft Entra ID P1', 'Microsoft Entra ID P2', 'Microsoft Entra Domain Services'], answer: 2, explain: 'Privileged Identity Management est une fonction P2. P1 n’inclut pas PIM.' },
    { id: 'idf-02-q5', type: 'single', q: 'You migrate a legacy application to Azure VMs. The application requires LDAP and Kerberos and domain-joined servers. You do not want to manage domain controller VMs. What should you deploy?', choices: ['Microsoft Entra Domain Services', 'An Entra ID P2 license', 'Microsoft Entra Cloud Sync', 'A Conditional Access policy'], answer: 0, explain: 'Entra Domain Services fournit un domaine managé avec LDAP, Kerberos et jonction de domaine. Entra ID seul n’offre pas ces protocoles ; Cloud Sync ne fait que synchroniser.' },
    { id: 'idf-02-q6', type: 'single', q: 'Your company policy forbids storing any password hash in the cloud. Users must sign in to Microsoft 365 with their on-premises passwords. Which authentication method should you use?', choices: ['Password hash synchronization', 'Pass-through authentication', 'Cloud-only accounts', 'Seamless SSO only'], answer: 1, explain: 'PTA fait valider le mot de passe par un agent sur site. PHS copie un hash dérivé dans le cloud. La fédération AD FS serait aussi possible mais est plus lourde.' },
    { id: 'idf-02-q7', type: 'multi', q: 'Which two features exist in Active Directory Domain Services but not natively in Microsoft Entra ID? (Choisis 2 réponses)', choices: ['Organizational units', 'Group Policy objects', 'Security groups', 'Multi-factor authentication'], answer: [0, 1], explain: 'OU et GPO sont propres à AD DS. Entra ID propose groupes de sécurité et MFA.' },
    { id: 'idf-02-q8', type: 'yesno', q: 'Your company has an on-premises AD DS domain synchronized to Microsoft Entra ID by using Microsoft Entra Connect. Pour chaque énoncé, réponds Oui (vrai) ou Non (faux).', statements: ['Entra Connect Sync copies identities from AD DS to Entra ID.', 'Entra ID can apply on-premises Group Policy objects to cloud users.', 'Microsoft 365 users can sign in without connecting to the corporate network.'], answer: [true, false, true], explain: 'La synchro va de AD DS vers Entra ID. Les GPO sont une fonction d’AD DS (Intune pour les appareils cloud). L’authentification Entra ID se fait via Internet, sans VPN.' },
    { id: 'idf-02-q9', type: 'order', q: 'Dans quel ordre ajoute-t-on un domaine personnalisé à un tenant ?', items: ['Ajouter le nom de domaine dans Custom domain names', 'Copier l’enregistrement TXT fourni par le portail', 'Créer l’enregistrement TXT chez le registrar DNS', 'Cliquer sur Verify dans le portail'], explain: 'On déclare le domaine, le portail génère un TXT, on le publie dans le DNS public, puis on lance la vérification. Le domaine peut ensuite être défini comme principal.' },
  ],
};

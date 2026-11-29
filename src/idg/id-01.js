module.exports = {
  id: 'id-01',
  title: 'Utilisateurs et groupes Microsoft Entra',
  minutes: 40,
  hook: `Tu es l’administrateur d’une petite entreprise de transport, Cotonou Fret. Lundi, trois choses arrivent : une comptable est embauchée, un cabinet d’audit externe doit consulter des documents, et la direction veut que « tous les gens de la Finance » aient les mêmes accès sans que tu ajoutes les personnes une par une. Dans ce module tu vas suivre cette entreprise du début à la fin. Dans cette leçon : créer les comptes, inviter les externes, former les groupes.`,
  objectives: [
    'Expliquer ce qu’est un utilisateur Entra et ses attributs',
    'Distinguer membre et invité (B2B), compte cloud et compte synchronisé',
    'Créer des utilisateurs à l’unité et en masse (CSV)',
    'Choisir entre groupe de sécurité et groupe Microsoft 365, appartenance assignée ou dynamique',
    'Attribuer des licences (usage location, licence par groupe) et restaurer un compte supprimé'
  ],
  sections: [
    { callout: 'recap', html: `<ul>
<li><strong>Tenant</strong> : ton « espace » Microsoft Entra ID, l’annuaire de ton organisation dans le cloud (il a un nom comme <code>cotonoufret.onmicrosoft.com</code>).</li>
<li><strong>UPN</strong> (User Principal Name) : l’identifiant de connexion d’un compte, en forme d’adresse e-mail, par exemple <code>aicha@cotonoufret.com</code>.</li>
<li><strong>Licences Free / P1 / P2</strong> : trois niveaux d’Entra ID. Free est inclus ; P1 et P2 sont payants et ajoutent des fonctions.</li>
<li><strong>Synchronisation hybride</strong> : un outil, Entra Connect, copie les comptes de l’Active Directory de l’entreprise (dans ses locaux) vers Entra ID dans le cloud.</li>
<li><strong>Groupe (AD DS)</strong> : une liste de comptes à laquelle on donne des droits une seule fois, au lieu de les donner compte par compte.</li>
</ul>` },
    { h: 'Notre fil rouge : Cotonou Fret', html: `<p>Pour toutes les leçons de ce module, on suit la même entreprise fictive.</p>
<p><strong>Cotonou Fret</strong> est une PME de transport avec un siège à Cotonou et une filiale à Parakou. Son domaine est <code>cotonoufret.com</code>. Elle a un tenant Entra et un abonnement Azure pour héberger son application de suivi de colis.</p>
<table><thead><tr><th>Qui</th><th>Rôle dans l’entreprise</th><th>Service</th></tr></thead><tbody>
<tr><td>Aïcha</td><td>Comptable</td><td>Finance (Cotonou)</td></tr>
<tr><td>Brice</td><td>Technicien support</td><td>Support (Parakou)</td></tr>
<tr><td>Carine</td><td>Administratrice systèmes</td><td>IT (Cotonou)</td></tr>
<tr><td>Ibrahim</td><td>Chef du support</td><td>Support (Parakou)</td></tr>
<tr><td>Dossou</td><td>Responsable de l’infrastructure Azure</td><td>IT (Cotonou)</td></tr>
<tr><td>Marie</td><td>Auditrice du Cabinet Gbèdo (externe)</td><td>Hors entreprise</td></tr>
<tr><td>Paul</td><td>Développeur indépendant (externe)</td><td>Hors entreprise</td></tr>
</tbody></table>
<p>Lis ce tableau ligne par ligne : « Aïcha est comptable, elle travaille au service Finance à Cotonou ». Marie et Paul ne sont pas des employés : ils viendront dans la partie « invités ».</p>` },

    { h: 'Notion 1 : un utilisateur et ses attributs', html: `<p><strong>Le problème.</strong> Quand Aïcha arrive, il faut une façon de dire à Azure : « cette personne existe, voici qui elle est ». Sans cela, aucune ressource ne peut décider si elle a le droit d’entrer.</p>
<p><strong>L’image.</strong> Dans un hôtel, la réception crée une fiche pour chaque client : nom, chambre, date de départ. L’annuaire Entra fait pareil pour chaque personne : une fiche. L’analogie s’arrête là : la fiche d’Entra sert aussi à ouvrir des portes dans plusieurs bâtiments (Microsoft 365, Azure, des applications).</p>
<p><strong>Définition.</strong> <strong>Un utilisateur Entra est un objet de l’annuaire qui représente une personne ; ses informations s’appellent des attributs.</strong> Un <strong>attribut</strong> est une information rangée dans un champ de la fiche : nom, service, ville, titre du poste…</p>
<p><strong>Exemple déroulé : la fiche d’Aïcha.</strong></p>
<table><thead><tr><th>Attribut</th><th>Valeur</th><th>À quoi ça sert</th></tr></thead><tbody>
<tr><td>User principal name (UPN)</td><td><code>aicha@cotonoufret.com</code></td><td>Son identifiant de connexion</td></tr>
<tr><td>Display name</td><td>Aïcha Hounsou</td><td>Le nom affiché partout</td></tr>
<tr><td>Department</td><td>Finance</td><td>Son service (on s’en servira pour les groupes)</td></tr>
<tr><td>Job title</td><td>Comptable</td><td>Son poste</td></tr>
<tr><td>Usage location</td><td>Bénin</td><td>Son pays d’utilisation (on verra pourquoi plus bas)</td></tr>
</tbody></table>
<p>Lis une ligne ainsi : « l’attribut <em>Department</em> d’Aïcha vaut <em>Finance</em> ». Retiens bien l’attribut <em>Department</em> : toute la partie sur les groupes dynamiques repose dessus.</p>
<p><strong>Erreur fréquente.</strong> Croire que l’UPN est l’adresse e-mail. Il ressemble à une adresse mais c’est l’identifiant de connexion ; les deux sont souvent identiques, pas toujours.</p>` },
    { try: { h: 'Vérifie : attribut', q: 'Dans la fiche d’Aïcha, quel attribut vaut « Finance » et pourquoi est-il important pour la suite ?', a: `<p>C’est l’attribut <strong>Department</strong>. Il est important parce qu’on pourra écrire une règle « tous ceux dont Department vaut Finance » pour remplir automatiquement un groupe, sans ajouter les personnes à la main.</p>` } },

    { h: 'Notion 2 : membre ou invité ?', html: `<p><strong>Le problème.</strong> Aïcha est une employée de Cotonou Fret. Marie travaille pour un cabinet d’audit : elle doit lire un rapport financier, mais elle n’est pas employée de l’entreprise. Tu ne veux pas lui créer un compte complet avec un mot de passe que tu devrais gérer.</p>
<p><strong>L’image.</strong> Un employé a un badge permanent. Un visiteur reçoit un badge « visiteur » à l’accueil, limité à certaines pièces, et il garde sa propre carte d’identité dans sa poche. L’analogie s’arrête là : le visiteur numérique prouve son identité auprès de <em>son</em> organisation, pas auprès de la tienne.</p>
<p>Dans la fiche d’un utilisateur, un champ appelé <strong>User type</strong> indique cette distinction : il vaut <code>Member</code> ou <code>Guest</code>.</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Membre (Member)</strong> : <strong>un compte qui appartient à ton organisation</strong> (employé, administrateur). Son mot de passe est géré chez toi.</li>
<li><strong>Invité (Guest)</strong> : <strong>un compte externe que tu as invité et qui garde son identité ailleurs.</strong> Il apparaît dans ton annuaire comme un objet « Guest », avec des droits limités par défaut.</li>
<li><strong>B2B collaboration</strong> (business to business : « entreprise à entreprise ») : <strong>le mécanisme d’invitation qui permet de travailler avec des personnes d’autres organisations.</strong> Le B2B, c’est la façon de créer des invités.</li>
</ul>
<p><strong>Exemple déroulé : on invite Marie.</strong></p>
<ol>
<li>Carine envoie une invitation à <code>marie@gbedo-audit.com</code>.</li>
<li>Marie reçoit un e-mail avec un lien. Son statut dans l’annuaire est <em>Pending acceptance</em> (« invitation en attente »).</li>
<li>Marie clique, s’identifie avec <em>son</em> compte (celui de son cabinet), et accepte.</li>
<li>Un objet Guest « Marie » existe maintenant dans le tenant de Cotonou Fret. Son nom interne ressemble à <code>marie_gbedo-audit.com#EXT#@cotonoufret.onmicrosoft.com</code> (<code>#EXT#</code> signifie « externe »).</li>
<li>Marie se connecte avec son mot de passe du cabinet, pas avec un mot de passe Cotonou Fret.</li>
</ol>
<p>L’invité n’a pas besoin d’être employé d’une organisation Microsoft : il peut aussi utiliser un compte Gmail, ou recevoir un code à usage unique par e-mail (<em>one-time passcode</em>). C’est le cas de Paul, le développeur indépendant.</p>
<p><strong>Erreur fréquente.</strong> Penser qu’un invité est un compte moins important. Il est tout à fait un objet de ton annuaire : tu peux le mettre dans des groupes et lui attribuer des droits.</p>` },
    { h: 'Notion 3 : cloud ou synchronisé ?', html: `<p>Il y a un <strong>deuxième axe</strong>, indépendant du premier : d’où vient le compte ?</p>
<ul>
<li><strong>Cloud</strong> : <strong>créé directement dans Entra.</strong> Tu le modifies dans le portail Entra.</li>
<li><strong>Synchronisé</strong> (source « Windows Server AD ») : <strong>créé dans l’Active Directory de l’entreprise, dans ses locaux, puis copié dans Entra par Entra Connect.</strong> Rappel : l’AD DS est l’annuaire Windows classique ; Entra Connect est l’outil qui le copie vers le cloud.</li>
</ul>
<p><strong>Exemple.</strong> Le siège de Cotonou a un AD DS ancien. Aïcha y a un compte, copié dans Entra : source = Windows Server AD. Les nouveaux comptes créés directement dans le portail Entra (par exemple ceux de la filiale de Parakou) ont la source Cloud.</p>
<p><strong>La règle à retenir.</strong> Pour un compte synchronisé, la <strong>source de vérité</strong> (l’endroit où se trouve l’information « officielle ») est l’AD DS. Si le Department d’Aïcha est faux, tu le corriges dans l’AD DS, pas dans le portail Entra : sinon la prochaine synchronisation écrase ta correction.</p>` },
    { h: 'Schéma : trois origines pour un utilisateur', svg: "<svg viewBox='0 0 680 300' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Un tenant Entra contient des membres cloud, des membres synchronisés et des invités'><rect class='box2 id' x='250' y='20' width='410' height='260' rx='10'/><text class='tb' x='268' y='46'>Tenant de Cotonou Fret</text><rect class='box' x='268' y='62' width='180' height='60' rx='6'/><text class='tb' x='280' y='84'>Membre cloud</text><text class='ts' x='280' y='104'>ex. comptes de Parakou</text><rect class='box' x='462' y='62' width='186' height='60' rx='6'/><text class='tb' x='474' y='84'>Membre synchronisé</text><text class='ts' x='474' y='104'>ex. Aïcha (venue de l’AD DS)</text><rect class='box' x='268' y='150' width='380' height='60' rx='6'/><text class='tb' x='280' y='172'>Invité (Guest, B2B)</text><text class='ts' x='280' y='192'>Marie (cabinet Gbèdo), Paul (Gmail)</text><text class='ts' x='268' y='240'>Pour un compte synchronisé, on corrige l’information</text><text class='ts' x='268' y='256'>dans l’AD DS, pas dans le portail Entra.</text><rect class='box' x='20' y='62' width='170' height='60' rx='6'/><text class='tb tc' x='105' y='86'>AD DS du siège</text><text class='ts tc' x='105' y='106'>dans les locaux</text><path class='arrow' d='M190 92 L462 92' marker-end='url(#arr)'/><text class='ts' x='215' y='84'>copie par Entra Connect</text><rect class='box' x='20' y='150' width='170' height='60' rx='6'/><text class='tb tc' x='105' y='174'>Autres organisations</text><text class='ts tc' x='105' y='194'>ou Gmail</text><path class='arrow' d='M190 180 L268 180' marker-end='url(#arr)'/><text class='ts' x='20' y='236'>invitation par e-mail</text></svg>", caption: 'Lis de gauche à droite : à gauche, d’où vient la personne ; au centre, la flèche (copie ou invitation) ; à droite, l’objet qui apparaît dans le tenant. Le membre cloud n’a pas de flèche : il est créé directement dans Entra.' },
    { try: { h: 'Vérifie : membre ou invité', q: 'Paul, développeur indépendant, doit utiliser l’application de suivi avec son compte Gmail. Quel type de compte crées-tu et qui gère son mot de passe ?', a: `<p>Tu l’invites par B2B : c’est un <strong>invité (Guest)</strong>. Il garde son identité chez Google, donc <strong>c’est Google qui gère son mot de passe</strong>, pas Cotonou Fret. Créer un membre te forcerait à gérer un mot de passe de plus.</p>` } },
    { callout: 'trap', html: `Piège d’examen : membre/invité (User type) et cloud/synchronisé (Source) sont deux axes séparés. Un invité n’est jamais « synchronisé » depuis ton AD DS, et on ne modifie pas dans le portail Entra les attributs d’un compte synchronisé.` },

    { h: 'Créer des utilisateurs : à l’unité et en masse', html: `<p><strong>À l’unité, dans le portail.</strong> Pour créer le compte de la nouvelle comptable :</p>
<ol>
<li>Ouvre le <strong>centre d’administration Microsoft Entra</strong> (<code>entra.microsoft.com</code>) et connecte-toi.</li>
<li>Dans le menu de gauche, clique sur <strong>Identity</strong>, puis <strong>Users</strong>, puis <strong>All users</strong>.</li>
<li>En haut, clique sur <strong>New user</strong> puis <strong>Create new user</strong>.</li>
<li>Onglet <strong>Basics</strong> : renseigne le <em>User principal name</em> (<code>aicha</code> puis choisis le domaine <code>cotonoufret.com</code>), le <em>Display name</em> et un mot de passe initial.</li>
<li>Onglet <strong>Properties</strong> : renseigne <em>Job title</em>, <em>Department</em> (Finance) et <em>Usage location</em> (Bénin).</li>
<li>Clique sur <strong>Review + create</strong>, puis <strong>Create</strong>.</li>
</ol>
<p><strong>En masse.</strong> L’entreprise embauche 20 chauffeurs ? Faire 20 formulaires est long. Dans <strong>Users</strong>, ouvre <strong>Bulk operations</strong> puis <strong>Bulk create</strong> : tu télécharges un modèle <strong>CSV</strong> (un fichier tableau où chaque ligne est un compte, colonnes séparées par des virgules), tu le remplis, tu le téléverses. Colonnes du modèle : nom, UPN, mot de passe initial, « Block sign in » (Yes/No). Le résultat se lit dans <em>Bulk operation results</em>.</p>
<p>Il existe aussi <em>Bulk invite</em> (inviter beaucoup d’externes), <em>Bulk delete</em> et <em>Download users</em> (exporter la liste).</p>
<pre>az ad user create --display-name 'Aïcha Hounsou' --user-principal-name aicha@cotonoufret.com --password '&lt;MotDePasse&gt;'\nNew-MgUser -DisplayName 'Aïcha Hounsou' -UserPrincipalName aicha@cotonoufret.com -MailNickname aicha -AccountEnabled -PasswordProfile @{Password='&lt;MotDePasse&gt;'}</pre>
<p><strong>Erreur fréquente.</strong> Utiliser un domaine non vérifié dans l’UPN. Le domaine doit être un domaine ajouté et vérifié dans le tenant, ou le <code>.onmicrosoft.com</code> fourni par défaut.</p>` },
    { try: { h: 'Vérifie : création en masse', q: 'L’entreprise embauche 200 chauffeurs. Quelle opération utilises-tu et que prépares-tu ?', a: `<p>Users → Bulk operations → <strong>Bulk create</strong>. Tu télécharges le modèle CSV, tu y mets une ligne par chauffeur (nom, UPN, mot de passe initial, Block sign in), tu le téléverses, puis tu lis <em>Bulk operation results</em>. Bulk invite ne conviendrait pas : il crée des invités, pas des membres.</p>` } },

    { h: 'Notion 4 : les groupes, de sécurité ou Microsoft 365', html: `<p><strong>Le problème.</strong> Donner un accès à Aïcha, puis à ses 8 collègues de la Finance, un par un, est long, et il faut tout retirer quand quelqu’un part. Il vaut mieux donner l’accès <strong>une fois à un groupe</strong>.</p>
<p><strong>Rappel</strong> : dans l’AD DS, un groupe est une liste de comptes à laquelle on donne des droits en une fois. Entra a la même idée, avec deux types.</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Groupe de sécurité (Security)</strong> : <strong>un groupe fait pour donner des accès</strong> (à des ressources Azure, des applications). Il peut contenir des utilisateurs, des appareils, d’autres groupes et des identités d’applications.</li>
<li><strong>Groupe Microsoft 365</strong> : <strong>un groupe fait pour collaborer</strong> : il crée une boîte mail partagée, un espace Teams, un site SharePoint (des outils de bureau de Microsoft). Il contient surtout des personnes et ne peut pas être placé dans un autre groupe.</li>
</ul>
<p>Lis le tableau : une ligne = une caractéristique, deux colonnes = les deux types.</p>
<table><thead><tr><th></th><th>Security</th><th>Microsoft 365</th></tr></thead><tbody>
<tr><td>Sert à</td><td>Donner des accès</td><td>Collaborer (mail, Teams…)</td></tr>
<tr><td>Peut contenir</td><td>Utilisateurs, appareils, groupes, identités d’applications</td><td>Utilisateurs et invités</td></tr>
<tr><td>Peut être imbriqué dans un autre groupe</td><td>Oui</td><td>Non</td></tr>
</tbody></table>
<p><strong>Exemple.</strong> « Finance » reçoit un accès à l’application de comptabilité : on crée <code>grp-finance</code>, de type <strong>Security</strong>. L’équipe veut une boîte mail commune et un espace Teams : on crée aussi un groupe Microsoft 365.</p>` },
    { h: 'Notion 5 : appartenance assignée ou dynamique', html: `<p><strong>Le problème.</strong> Quand Aïcha passe de la Finance aux Ventes, quelqu’un doit penser à la retirer du groupe. Dans une entreprise de 300 personnes, on oublie.</p>
<p><strong>L’image.</strong> Une liste de présence de classe : soit le professeur coche les élèves à la main (assigné), soit la liste se remplit toute seule d’après un critère « tous les élèves de 6e A » (dynamique). L’analogie s’arrête là : le critère est une règle écrite dans Entra et recalculée à chaque changement de fiche.</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Appartenance assignée (Assigned)</strong> : <strong>tu ajoutes et retires les membres à la main.</strong></li>
<li><strong>Appartenance dynamique (Dynamic User)</strong> : <strong>une règle calcule les membres d’après les attributs des fiches.</strong> Tu ne peux pas ajouter un membre manuellement. Il faut une licence <strong>Entra ID P1</strong> (rappel : P1 est un niveau payant d’Entra ID).</li>
</ul>
<p><strong>Exemple déroulé.</strong> On veut que <code>grp-finance</code> contienne tous les gens du service Finance.</p>
<ol>
<li>On crée un groupe Security avec <em>Membership type</em> = <strong>Dynamic User</strong>.</li>
<li>On écrit la règle : <code>(user.department -eq "Finance")</code>. Lis-la : « l’attribut department de l’utilisateur est égal à Finance ». <code>-eq</code> veut dire « égal à ». Dans l’éditeur de règles du portail, tu choisis l’opérateur <em>Equals</em> : c’est la même chose, que le portail écrit ensuite <code>-eq</code> dans la syntaxe des règles.</li>
<li>Entra parcourt les fiches : celle d’Aïcha a Department = Finance, elle entre dans le groupe.</li>
<li>Six mois plus tard, un administrateur change son Department en Ventes. Entra recalcule : la règle n’est plus vraie, Aïcha sort du groupe, automatiquement.</li>
</ol>
<p><strong>Erreur fréquente.</strong> Essayer d’ajouter un membre à la main dans un groupe dynamique : c’est impossible. Si la règle ne convient pas, il faut changer la règle ou l’attribut.</p>` },
    { h: 'Schéma : une règle dynamique en action', svg: "<svg viewBox='0 0 680 250' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Une règle dynamique ajoute puis retire un membre selon son attribut Department'><rect class='box' x='20' y='20' width='180' height='70' rx='8'/><text class='tb' x='32' y='44'>Fiche d’Aïcha</text><text class='ts' x='32' y='66'>Department = Finance</text><rect class='box2 id' x='260' y='20' width='180' height='70' rx='8'/><text class='tb' x='272' y='44'>Règle du groupe</text><text class='ts' x='272' y='66'>department = Finance ?</text><rect class='box2 ok' x='500' y='20' width='160' height='70' rx='8'/><text class='tb' x='512' y='44'>grp-finance</text><text class='ts' x='512' y='66'>Aïcha : ajoutée</text><path class='arrow' d='M200 55 L260 55' marker-end='url(#arr)'/><path class='arrow' d='M440 55 L500 55' marker-end='url(#arr)'/><rect class='box' x='20' y='150' width='180' height='70' rx='8'/><text class='tb' x='32' y='174'>Fiche d’Aïcha</text><text class='ts' x='32' y='196'>Department = Ventes</text><rect class='box2 id' x='260' y='150' width='180' height='70' rx='8'/><text class='tb' x='272' y='174'>Règle du groupe</text><text class='ts' x='272' y='196'>department = Finance ?</text><rect class='box2 ko' x='500' y='150' width='160' height='70' rx='8'/><text class='tb' x='512' y='174'>grp-finance</text><text class='ts' x='512' y='196'>Aïcha : retirée</text><path class='arrow' d='M200 185 L260 185' marker-end='url(#arr)'/><path class='arrow' d='M440 185 L500 185' marker-end='url(#arr)'/></svg>", caption: 'Lis les deux rangées séparément. Rangée du haut : la fiche correspond à la règle, Aïcha entre dans le groupe. Rangée du bas, plus tard : la fiche a changé, la règle n’est plus vraie, Aïcha sort. Personne n’a touché au groupe.' },
    { try: { h: 'Vérifie : assigné ou dynamique', q: 'Les 40 chauffeurs de Cotonou Fret ont tous Department = Transport. Tu veux qu’un groupe se tienne à jour tout seul. Quel type d’appartenance et quelle licence ?', a: `<p><strong>Dynamic User</strong>, avec une règle du genre <code>(user.department -eq "Transport")</code>. Il faut une licence <strong>Entra ID P1</strong>. En assigné, il faudrait ajouter et retirer chaque chauffeur à la main.</p>` } },
    { callout: 'trap', html: `Piège d’examen : « les membres sont ajoutés automatiquement selon un attribut » = groupe <strong>Dynamic</strong> = licence <strong>P1</strong>. Dans un groupe dynamique, l’ajout manuel est impossible.` },

    { h: 'Inviter des externes : pas à pas et réglages', html: `<p>Pour inviter Marie dans le portail :</p>
<ol>
<li>Centre d’administration Entra → <strong>Identity</strong> → <strong>Users</strong> → <strong>All users</strong>.</li>
<li><strong>New user</strong> → <strong>Invite external user</strong>.</li>
<li>Saisis l’adresse e-mail <code>marie@gbedo-audit.com</code> et un message d’accueil, puis <strong>Review + invite</strong> → <strong>Invite</strong>.</li>
<li>Dans la liste des utilisateurs, son statut est <em>Pending acceptance</em> jusqu’à ce qu’elle accepte.</li>
</ol>
<p><strong>Qui peut inviter ?</strong> Un réglage de l’organisation, <strong>External collaboration settings</strong> (menu <em>External Identities</em>), décide qui a le droit d’inviter : tout le monde y compris les invités ; les membres et les administrateurs ayant le rôle <em>Guest Inviter</em> (un petit rôle dédié) ; seulement les administrateurs. On peut aussi limiter les domaines (liste d’autorisation ou de refus).</p>
<p><strong>Droits d’un invité.</strong> Par défaut, un invité a peu de droits dans l’annuaire : il ne peut pas lister les autres utilisateurs, par exemple. C’est un réglage, « Guest user access restrictions ».</p>
<pre>New-MgInvitation -InvitedUserEmailAddress marie@gbedo-audit.com -InviteRedirectUrl https://myapps.microsoft.com</pre>` },
    { callout: 'aws', html: `Côté AWS : un invité B2B ressemble à un accès « d’un autre compte » (un compte AWS qui autorise des identités d’un autre compte AWS à utiliser l’un de ses rôles), mais ici l’invité est une vraie fiche dans ton annuaire : tu peux la mettre dans des groupes et lui attribuer des droits comme à un employé.` },

    { h: 'Notion 6 : licences et « usage location »', html: `<p><strong>Le problème.</strong> Aïcha existe dans l’annuaire, mais elle n’a ni boîte mail ni Word en ligne. Ces services s’obtiennent avec une <strong>licence</strong>.</p>
<p><strong>L’image.</strong> La fiche du client à l’hôtel ne suffit pas pour avoir le petit-déjeuner : il faut le ticket « petit-déjeuner inclus ». La licence est ce ticket.</p>
<p><strong>Définitions.</strong></p>
<ul>
<li><strong>Licence</strong> : <strong>un droit d’utiliser un produit Microsoft, attribué à un utilisateur</strong> (Microsoft 365 pour la messagerie et les outils de bureau ; Entra ID P1 ou P2 pour les fonctions avancées de l’annuaire).</li>
<li><strong>Usage location</strong> : <strong>le pays où la personne utilisera les services</strong>, une propriété de la fiche. Microsoft doit connaître le pays car la disponibilité des services et les règles légales changent selon les pays. <strong>Sans usage location, l’attribution de licence échoue.</strong></li>
<li><strong>Licence par groupe (group-based licensing)</strong> : <strong>tu attribues la licence à un groupe et tous ses membres la reçoivent.</strong> Elle exige P1. Avec un groupe dynamique, le tout devient automatique.</li>
</ul>
<p><strong>Exemple déroulé.</strong> Aïcha rejoint <code>grp-finance</code> (dynamique), qui porte la licence Microsoft 365. Étapes : (1) Aïcha est créée avec Department = Finance ; (2) la règle l’ajoute au groupe ; (3) Entra veut lui donner la licence du groupe ; (4) <strong>si sa fiche n’a pas d’usage location</strong>, la licence n’est pas attribuée et le groupe affiche une erreur ; (5) tu renseignes « Bénin » dans la fiche, la licence est attribuée. Quand Aïcha quittera le service, elle sortira du groupe et perdra la licence.</p>
<p><strong>Erreur fréquente.</strong> Chercher la cause d’un échec de licence ailleurs : vérifie d’abord l’usage location, puis le nombre de licences disponibles.</p>` },
    { h: 'Schéma : de la fiche à la licence', svg: "<svg viewBox='0 0 700 220' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Chaîne : attribut Department, groupe dynamique, licence du groupe, utilisateur licencié si usage location renseigné'><rect class='box' x='10' y='50' width='140' height='70' rx='8'/><text class='tb tc' x='80' y='78'>Fiche</text><text class='ts tc' x='80' y='98'>Department = Finance</text><rect class='box2 id' x='185' y='50' width='140' height='70' rx='8'/><text class='tb tc' x='255' y='78'>Groupe dynamique</text><text class='ts tc' x='255' y='98'>grp-finance</text><rect class='box2 warn' x='360' y='50' width='140' height='70' rx='8'/><text class='tb tc' x='430' y='78'>Licence du groupe</text><text class='ts tc' x='430' y='98'>Microsoft 365</text><rect class='box2 ok' x='535' y='50' width='150' height='70' rx='8'/><text class='tb tc' x='610' y='78'>Aïcha licenciée</text><text class='ts tc' x='610' y='98'>messagerie, Office</text><path class='arrow' d='M150 85 L185 85' marker-end='url(#arr)'/><path class='arrow' d='M325 85 L360 85' marker-end='url(#arr)'/><path class='arrow' d='M500 85 L535 85' marker-end='url(#arr)'/><rect class='box2 ko' x='360' y='150' width='325' height='50' rx='8'/><text class='ts' x='372' y='172'>Condition : usage location renseignée.</text><text class='ts' x='372' y='190'>Sinon : erreur de licence sur le groupe.</text><path class='dash' d='M610 120 L610 150'/></svg>", caption: 'Lis de gauche à droite : l’attribut met Aïcha dans le groupe, le groupe porte la licence, la licence arrive à Aïcha. Le bloc rouge rappelle la condition : sans usage location, le dernier maillon casse.' },
    { try: { h: 'Vérifie : licence', q: 'Tu attribues une licence Microsoft 365 à un nouvel employé et l’opération échoue. Quelle propriété de sa fiche vérifies-tu en premier et pourquoi ?', a: `<p>L’<strong>usage location</strong>. Microsoft a besoin de connaître le pays d’utilisation pour proposer la licence ; sans cette propriété, l’attribution échoue. Les autres propriétés (poste, manager…) sont facultatives.</p>` } },

    { h: 'Supprimer et restaurer', html: `<p><strong>Le problème.</strong> Par erreur, tu supprimes le compte de Brice un lundi matin.</p>
<p><strong>Ce qui se passe.</strong> Un utilisateur supprimé n’est pas effacé tout de suite : il va dans <strong>Deleted users</strong> (menu Users) et reste <strong>restaurable pendant 30 jours</strong>. Après 30 jours, la suppression est définitive. Restauré, il retrouve ses attributs et ses appartenances aux groupes. Les groupes Microsoft 365 supprimés bénéficient aussi de 30 jours.</p>
<p><strong>Étapes.</strong> Users → <strong>Deleted users</strong> → coche Brice → <strong>Restore user</strong>.</p>
<p><strong>Erreur fréquente.</strong> Recréer un compte « Brice » au lieu de restaurer : c’est un nouvel objet, avec un nouvel identifiant interne, et il perd ses accès. Pour un compte synchronisé, la suppression et la restauration se font côté AD DS.</p>` },

    { h: 'Un scénario d’examen, étape par étape', html: `<p><strong>Énoncé</strong> : « Cotonou Fret veut que tous les utilisateurs dont le département est Finance rejoignent automatiquement le groupe grp-finance, et le quittent s’ils changent de département. Que faut-il configurer ? »</p>
<p><strong>1. On lit la contrainte.</strong> Deux mots-clés : « automatiquement » et « selon le département » (un attribut).</p>
<p><strong>2. On associe.</strong> Attribut + automatique = appartenance dynamique, donc licence P1.</p>
<p><strong>3. On élimine.</strong></p>
<ul>
<li>Groupe assigné : les membres sont ajoutés à la main, donc pas automatique. Éliminé.</li>
<li>Groupe Microsoft 365 assigné avec un script : trop d’effort pour un besoin déjà couvert. Éliminé.</li>
<li>Unité administrative (on la verra à la leçon suivante) : elle sert à déléguer un rôle d’administration sur un sous-ensemble de l’annuaire ; ce n’est pas elle qui remplit un groupe d’après une règle. Éliminé.</li>
</ul>
<p><strong>4. Réponse</strong> : groupe de sécurité, Membership type Dynamic User, règle sur <code>user.department</code>.</p>` },

    { callout: 'retain', html: `<ul>
<li>Un utilisateur est une fiche d’annuaire ; ses informations sont des attributs (Department, Usage location…).</li>
<li>Membre = compte de ton organisation ; invité (B2B) = personne externe qui garde son identité chez elle.</li>
<li>Cloud = créé dans Entra ; synchronisé = copié de l’AD DS, qu’on corrige à la source.</li>
<li>Groupe de sécurité = donner des accès ; groupe Microsoft 365 = collaborer.</li>
<li>Appartenance dynamique = règle sur les attributs, licence P1, aucun ajout manuel.</li>
<li>Licence : usage location obligatoire ; on peut l’attribuer à un groupe (P1).</li>
<li>Utilisateur supprimé : restaurable 30 jours dans Deleted users.</li>
</ul>` }
  ],
  awsBridge: 'AWS IAM gère des accès AWS. Entra ID est un annuaire d’entreprise complet (Microsoft 365, Azure, applications). Un groupe de sécurité Entra ressemble à un groupe IAM, mais il sert aussi pour Microsoft 365 et les applications. Les groupes dynamiques n’ont pas d’équivalent IAM natif. Les invités B2B ressemblent à des identités fédérées ou à un accès depuis un autre compte, mais ils sont matérialisés dans ton annuaire.',
  keyPoints: [
    'Un utilisateur est une fiche d’annuaire décrite par des attributs.',
    'Membre vs invité (B2B) et cloud vs synchronisé sont deux axes indépendants.',
    'Bulk create / bulk invite / bulk delete par CSV : Users → Bulk operations.',
    'Security = donner des accès ; Microsoft 365 = collaborer ; seul Security accepte appareils et imbrication.',
    'Appartenance dynamique (règle sur attribut) = licence Entra ID P1, aucun ajout manuel.',
    'Invitation B2B : l’invité doit accepter ; External collaboration settings règlent qui peut inviter.',
    'Licence : usage location obligatoire ; utilisateur supprimé restaurable 30 jours.'
  ],
  glossary: [
    { term: 'Utilisateur', def: 'Objet de l’annuaire qui représente une personne.' },
    { term: 'Attribut', def: 'Information rangée dans un champ de la fiche (Department, Job title, Usage location…).' },
    { term: 'UPN', def: 'User Principal Name : identifiant de connexion de la forme nom@domaine.' },
    { term: 'Member (membre)', def: 'Compte qui appartient à ton organisation.' },
    { term: 'Guest (invité)', def: 'Compte externe invité, qui garde son identité chez son organisation.' },
    { term: 'B2B collaboration', def: 'Mécanisme d’invitation de personnes d’autres organisations.' },
    { term: 'Compte synchronisé', def: 'Compte créé dans l’AD DS puis copié dans Entra par Entra Connect.' },
    { term: 'Source de vérité', def: 'Endroit où l’information officielle est modifiée (l’AD DS pour un compte synchronisé).' },
    { term: 'Groupe Security', def: 'Groupe fait pour donner des accès.' },
    { term: 'Groupe Microsoft 365', def: 'Groupe fait pour collaborer (mail partagé, Teams, SharePoint).' },
    { term: 'Appartenance dynamique', def: 'Membres calculés par une règle sur les attributs ; licence P1.' },
    { term: 'Licence', def: 'Droit d’utiliser un produit Microsoft, attribué à un utilisateur.' },
    { term: 'Usage location', def: 'Pays d’utilisation de l’utilisateur ; obligatoire avant d’attribuer une licence.' },
    { term: 'CSV', def: 'Fichier tableau en texte, une ligne par enregistrement, colonnes séparées par des virgules.' },
    { term: 'Pending acceptance', def: 'Statut d’un invité qui n’a pas encore accepté l’invitation.' }
  ],
  lab: {
    title: 'Gérer des identités Entra ID (inspiré de LAB_01)',
    goal: 'Créer un utilisateur, inviter un externe, créer un groupe dynamique et attribuer une licence par groupe.',
    cost: 'Gratuit (tenant de test ; groupes dynamiques et licences par groupe demandent P1, essai gratuit possible)',
    steps: [
      'Va sur entra.microsoft.com et connecte-toi. Menu de gauche : Identity → Users → All users.',
      'Clique New user → Create new user. Basics : UPN aicha, domaine proposé, nom Aïcha Hounsou, mot de passe initial. Properties : Department = Finance, Usage location = Bénin. Review + create → Create.',
      'Clique New user → Invite external user : saisis une adresse e-mail de test. Review + invite → Invite. Observe le statut Pending acceptance.',
      'Users → Bulk operations → Bulk create : télécharge le modèle CSV, ajoute 2 lignes, téléverse, ouvre Bulk operation results.',
      'Identity → Groups → All groups → New group : type Security, nom grp-finance, Membership type Dynamic User. Clique Add dynamic query, règle Department Equals Finance, Save, Create.',
      'Ouvre grp-finance → Members et vérifie qu’Aïcha apparaît (patiente quelques minutes). Change son Department en Ventes et vérifie qu’elle sort.',
      'Supprime Aïcha (Users → coche → Delete), puis Users → Deleted users → coche → Restore user.'
    ],
    cli: "az ad user create --display-name 'Aïcha Hounsou' --user-principal-name aicha@<tonDomaine> --password '<MotDePasse>'\naz ad group create --display-name grp-it --mail-nickname grp-it\naz ad group member add --group grp-it --member-id $(az ad user show --id aicha@<tonDomaine> --query id -o tsv)\naz ad user delete --id aicha@<tonDomaine>\n# PowerShell (module Microsoft.Graph)\nConnect-MgGraph -Scopes User.ReadWrite.All,Group.ReadWrite.All\nNew-MgGroup -DisplayName grp-it -MailEnabled:$false -SecurityEnabled -MailNickname grp-it",
    cleanup: 'Supprime les utilisateurs et groupes de test (Users → Delete, puis Deleted users → Delete permanently si besoin).',
    ref: 'https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_01-Manage_Entra_ID_Identities.html'
  },
  links: [
    { t: 'Microsoft Learn — Gérer les utilisateurs Microsoft Entra', u: 'https://learn.microsoft.com/fr-fr/entra/fundamentals/how-to-create-delete-users' },
    { t: 'Microsoft Learn — Règles d’appartenance dynamique', u: 'https://learn.microsoft.com/fr-fr/entra/identity/users/groups-dynamic-membership' },
    { t: 'Microsoft Learn — Collaboration B2B', u: 'https://learn.microsoft.com/fr-fr/entra/external-id/what-is-b2b' }
  ],
  flashcards: [
    { q: 'Qu’est-ce qu’un attribut d’utilisateur ?', a: 'Une information de la fiche : Department, Job title, Usage location…' },
    { q: 'Deux valeurs de User type ?', a: 'Member (compte de ton organisation) et Guest (invité externe).' },
    { q: 'Que signifie B2B collaboration ?', a: 'Inviter des personnes d’autres organisations, qui gardent leur identité.' },
    { q: 'Où corriger l’attribut d’un compte synchronisé ?', a: 'Dans l’AD DS (source de vérité), pas dans le portail Entra.' },
    { q: 'Différence Security vs Microsoft 365 ?', a: 'Security = donner des accès ; Microsoft 365 = collaborer (mail, Teams, SharePoint).' },
    { q: 'Licence requise pour une appartenance dynamique ?', a: 'Microsoft Entra ID P1.' },
    { q: 'Peut-on ajouter à la main un membre à un groupe dynamique ?', a: 'Non.' },
    { q: 'Propriété obligatoire avant d’attribuer une licence ?', a: 'Usage location.' },
    { q: 'Quelle opération crée des comptes depuis un CSV ?', a: 'Users → Bulk operations → Bulk create.' },
    { q: 'Statut d’un invité qui n’a pas cliqué sur le lien ?', a: 'Pending acceptance.' },
    { q: 'Durée de restauration d’un utilisateur supprimé ?', a: '30 jours (menu Deleted users).' },
    { q: 'Où règle-t-on qui peut inviter des externes ?', a: 'External collaboration settings (External Identities).' }
  ],
  quiz: [
    { id: 'id-01-q1', type: 'single', q: 'Cotonou Fret veut que tous les utilisateurs dont le département est Ventes rejoignent automatiquement le groupe grp-ventes, et le quittent s’ils changent de département. Que configures-tu ?', choices: ['Un groupe Security avec appartenance Assigned', 'Un groupe Security avec appartenance Dynamic User (Entra ID P1)', 'Un groupe Microsoft 365 avec appartenance Assigned et un script', 'Une unité administrative'], answer: 1, explain: 'Le besoin est « automatique selon un attribut » : c’est une appartenance dynamique, avec une règle sur l’attribut department et une licence P1. Assigned oblige à ajouter les membres à la main. Le script est un effort inutile. Une unité administrative délègue un rôle d’administration sur un sous-ensemble de l’annuaire : ce n’est pas le mécanisme qui remplit automatiquement un groupe d’après une règle.' },
    { id: 'id-01-q2', type: 'single', q: 'Tu attribues une licence Microsoft 365 à un nouvel utilisateur et l’opération échoue. Quelle propriété est probablement manquante ?', choices: ['Manager', 'Usage location', 'Job title', 'Alternate email'], answer: 1, explain: 'Microsoft doit connaître le pays d’utilisation avant d’attribuer une licence ; c’est l’usage location. Manager, Job title et Alternate email sont facultatifs.' },
    { id: 'id-01-q3', type: 'single', q: 'Un utilisateur a été supprimé par erreur il y a 12 jours. Que fais-tu ?', choices: ['Le recréer, il retrouvera ses groupes', 'Le restaurer depuis Deleted users', 'Ouvrir un ticket Microsoft', 'Rien : il est supprimé définitivement'], answer: 1, explain: 'Un utilisateur supprimé reste restaurable 30 jours dans Deleted users, avec ses attributs et ses groupes. 12 jours est dans le délai. Recréer produit un nouvel objet qui ne retrouve pas ses accès.' },
    { id: 'id-01-q4', type: 'single', q: 'Tu dois créer 200 comptes utilisateurs à partir d’une liste fournie par les ressources humaines, avec le MINIMUM d’effort. Que choisis-tu ?', choices: ['Créer chaque utilisateur dans le portail', 'Bulk create avec un fichier CSV', 'Bulk invite', 'Installer Entra Connect'], answer: 1, explain: 'Bulk create crée des comptes membres à partir d’un fichier CSV. Bulk invite crée des invités externes. Entra Connect copie un AD DS existant, ce qui n’est pas le cas ici.' },
    { id: 'id-01-q5', type: 'single', q: 'Dans le portail Entra, le département d’un compte synchronisé depuis l’AD DS du siège est faux. Où le corriges-tu ?', choices: ['Dans le portail Entra, propriété Department', 'Dans l’AD DS, puis attendre la synchronisation', 'Dans un groupe dynamique', 'Dans la licence'], answer: 1, explain: 'La source de vérité d’un compte synchronisé est l’AD DS : on y modifie l’attribut et la synchronisation le copie. Une correction faite dans le cloud serait écrasée ou refusée.' },
    { id: 'id-01-q6', type: 'single', q: 'Un partenaire externe doit accéder à une application de l’entreprise avec son propre compte professionnel, sans que tu gères son mot de passe. Quelle fonction utilises-tu ?', choices: ['Créer un compte Member avec mot de passe', 'Inviter un utilisateur B2B (Guest)', 'Créer un groupe Microsoft 365', 'Créer un groupe dynamique'], answer: 1, explain: 'L’invitation B2B crée un invité qui garde son identité et son mot de passe chez lui. Créer un membre t’obligerait à gérer son mot de passe. Les groupes ne créent pas de compte.' },
    { id: 'id-01-q7', type: 'multi', q: 'Quels éléments peuvent être membres d’un groupe de type Security ? (Choisis 2 réponses)', choices: ['Utilisateurs', 'Appareils', 'Abonnements Azure', 'Resource groups'], answer: [0, 1], explain: 'Un groupe Security peut contenir des utilisateurs, des appareils, d’autres groupes et des identités d’applications. Les abonnements et resource groups sont des niveaux d’organisation Azure, pas des objets de l’annuaire.' },
    { id: 'id-01-q8', type: 'multi', q: 'Quelles affirmations sur les groupes dynamiques sont exactes ? (Choisis 2 réponses)', choices: ['Ils exigent des licences Entra ID P1', 'On peut y ajouter manuellement des membres', 'L’appartenance est calculée à partir des attributs', 'Ils sont réservés aux groupes Microsoft 365'], answer: [0, 2], explain: 'Un groupe dynamique calcule ses membres par une règle sur les attributs et exige P1. L’ajout manuel est impossible. Les groupes dynamiques existent pour les groupes Security comme Microsoft 365.' },
    { id: 'id-01-q9', type: 'yesno', q: 'Cotonou Fret a un tenant Entra. Pour chaque énoncé, indique s’il est vrai.', statements: ['Un utilisateur supprimé peut être restauré pendant 30 jours.', 'Une licence peut être attribuée à un groupe pour licencier tous ses membres.', 'Un invité B2B gère son mot de passe dans le tenant de Cotonou Fret.'], answer: [true, true, false], explain: 'La restauration est possible 30 jours. La licence par groupe existe (avec P1) et licencie tous les membres. L’invité garde son identité et son mot de passe chez son propre fournisseur.' },
    { id: 'id-01-q10', type: 'order', q: 'Dans quel ordre inviter Marie, auditrice externe, et lui donner un accès par groupe ?', items: ['Envoyer l’invitation B2B', 'L’invité accepte l’invitation', 'Ajouter l’invité à un groupe Security', 'Donner au groupe les accès voulus'], explain: 'On invite d’abord, l’invité accepte (sinon son statut reste Pending acceptance), on l’ajoute au groupe, puis on donne les accès au groupe : c’est la bonne pratique de donner les accès aux groupes plutôt qu’aux personnes.' }
  ]
};

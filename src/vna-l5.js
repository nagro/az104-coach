const { svg, R, T, L, S, M, Y, O, lesson, ref, rec, retain, tr, sec } = require('./vna-lib');

// S1 : délégation
const s1 = svg(680, 310, 'Délégation : le registrar renvoie vers les serveurs de noms d’Azure DNS',
  R('box2', 20, 24, 210, 110) + T('tb tc', 125, 48, 'Registrar') + T('ts tc', 125, 68, '(où tu as acheté le nom)') + T('ts tc', 125, 92, 'atlanticnegoce.com') + T('ts tc', 125, 112, 'NS → ns1-01.azure-dns.com …') +
  R('net', 450, 24, 210, 110) + T('tb tc', 555, 48, 'Azure DNS') + T('ts tc', 555, 68, 'zone atlanticnegoce.com') + T('ts tc', 555, 92, 'www  A  203.0.113.20') + T('ts tc', 555, 112, 'les 4 NS de ta zone') +
  L('dash', 230, 79, 450, 79, true) + T('ts tc', 340, 68, 'délégation (NS copiés)') +
  R('box', 20, 210, 130, 56) + T('tb tc', 85, 244, 'Client') +
  R('box', 250, 210, 170, 56) + T('tb tc', 335, 232, 'Résolveur') + T('ts tc', 335, 252, '(cache du FAI)') +
  L('arrow', 150, 238, 250, 238, true) + T('ts tc', 200, 228, 'A') +
  L('arrow', 290, 210, 160, 134, true) + T('ts tc', 205, 176, 'B') +
  L('arrow', 380, 210, 510, 134, true) + T('ts tc', 460, 176, 'C') +
  T('ts', 450, 218, 'A : www.atlanticnegoce.com ?') + T('ts', 450, 238, 'B : qui gère ce domaine ? Azure.') + T('ts', 450, 258, 'C : www ? 203.0.113.20') +
  T('ts', 20, 298, 'Sans la délégation (étape B), les clients n’arrivent jamais jusqu’à ta zone Azure DNS.'));

// S2 : zone privée + liens
const s2 = svg(680, 320, 'Une zone privée atlantic.internal liée à deux VNets',
  R('box2', 190, 20, 300, 90) + T('tb tc', 340, 44, 'Zone privée atlantic.internal') + T('ts tc', 340, 66, 'vm-web1  A  10.1.1.4') + T('ts tc', 340, 84, 'vm-sql   A  10.1.2.10') + T('ts tc', 340, 102, '(enregistrements créés automatiquement)') +
  R('net', 20, 170, 290, 110) + T('tb', 34, 194, 'vnet-boutique') + T('ts', 34, 214, 'Lien : resolution + auto-registration') + T('ts', 34, 236, 'vm-web1, vm-sql s’inscrivent') + T('ts', 34, 256, 'et résolvent les noms de la zone') +
  R('net', 370, 170, 290, 110) + T('tb', 384, 194, 'vnet-compta') + T('ts', 384, 214, 'Lien : resolution seule') + T('ts', 384, 236, 'vm-compta résout vm-sql.atlantic.internal') + T('ts', 384, 256, 'mais ne s’inscrit pas dans la zone') +
  L('arrow', 150, 170, 220, 110, true) + T('ts', 40, 146, 'inscrit les VM') +
  L('arrow', 460, 110, 520, 170, true) + T('ts', 500, 146, 'lecture') +
  T('ts', 20, 308, 'Un VNet n’a qu’une zone en auto-registration, mais peut résoudre plusieurs zones.'));

// S3 : chemin de résolution
const s3 = svg(680, 320, 'Chemin d’une requête DNS depuis une VM : DNS Azure par défaut, DNS personnalisé si défini',
  R('box', 20, 100, 130, 60) + T('tb tc', 85, 126, 'vm-web1') + T('ts tc', 85, 146, 'demande un nom') +
  R('ok', 230, 100, 200, 60) + T('tb tc', 330, 126, '168.63.129.16') + T('ts tc', 330, 146, 'DNS fourni par Azure') +
  R('net', 500, 20, 160, 56) + T('tb tc', 580, 44, 'Zones privées') + T('ts tc', 580, 62, 'liées au VNet') +
  R('box2', 500, 108, 160, 56) + T('tb tc', 580, 132, 'Noms Internet') + T('ts tc', 580, 150, 'résolus via Internet') +
  R('box2', 500, 196, 160, 56) + T('tb tc', 580, 220, 'Noms VM du VNet') + T('ts tc', 580, 238, 'vm.internal.cloudapp.net') +
  L('arrow', 150, 130, 230, 130, true) +
  L('arrow', 430, 112, 500, 56, true) + L('arrow', 430, 130, 500, 136, true) + L('arrow', 430, 148, 500, 214, true) +
  R('warn', 230, 240, 200, 56) + T('tb tc', 330, 264, 'DNS personnalisé') + T('ts tc', 330, 282, '(si défini sur le VNet)') +
  `<line class='dash' x1='85' y1='160' x2='85' y2='268' />` + `<line class='dash' x1='85' y1='268' x2='230' y2='268' marker-end='url(#arr)'/>` +
  `<line class='dash' x1='330' y1='240' x2='330' y2='160' marker-end='url(#arr)'/>` + T('ts', 340, 202, 'relaie vers 168.63.129.16') +
  T('ts', 20, 314, 'Trait plein : cas par défaut. Pointillés : si tu définis ton propre DNS sur le VNet.'));

const base = {
  title: 'Azure DNS public et privé', minutes: 40,
  hook: 'Tes clients tapent « atlanticnegoce.com » : il faut que ce nom aboutisse à la boutique. Et vm-web1 doit pouvoir joindre la base par un nom lisible (« vm-sql.atlantic.internal ») plutôt que par une adresse qui peut changer. Dans les deux cas, c’est un annuaire qui traduit un nom en adresse : un annuaire public, visible par tout Internet, et un annuaire privé, visible seulement de tes VNets. Tu vas apprendre à mettre en place les deux.',
  objectives: [
    'Héberger une zone DNS publique et la déléguer depuis le registrar, pas à pas',
    'Créer des enregistrements, dont un alias record à l’apex',
    'Créer une zone privée, la lier à un VNet (résolution et auto-registration)',
    'Expliquer 168.63.129.16 et le DNS personnalisé',
    'Faire résoudre un private endpoint vers son IP privée grâce à une zone privatelink'
  ],
  sections: [
    rec([
      'Le <strong>DNS</strong> (Domain Name System) est l’annuaire qui traduit un nom (<code>www.contoso.com</code>) en adresse IP. Un <strong>résolveur</strong> pose la question pour toi et garde la réponse en <strong>cache</strong>.',
      'Une <strong>zone DNS</strong> est l’ensemble des enregistrements d’un domaine. Types d’enregistrements : <strong>A</strong> (nom → adresse IPv4), <strong>CNAME</strong> (nom → autre nom), <strong>NS</strong> (quels serveurs font autorité sur la zone), <strong>TXT</strong> (texte libre), <strong>MX</strong> (courrier). Le <strong>TTL</strong> est la durée de mise en cache d’une réponse.',
      'L’<strong>apex</strong> est le nom nu du domaine (<code>contoso.com</code>, sans <code>www</code>) : un CNAME y est interdit.',
      'Le <strong>registrar</strong> est l’entreprise où tu as acheté un nom de domaine.',
      'Un <strong>VNet</strong> est ton réseau privé dans Azure ; une VM a une <strong>NIC</strong> qui porte une IP privée (ex. <code>vm-web1</code> = <code>10.1.1.4</code>, <code>vm-sql</code> = <code>10.1.2.10</code>, <code>vm-compta</code> = <code>10.2.1.4</code>). Un <strong>private endpoint</strong> (vu avec le stockage) est une IP privée dans ton subnet qui représente un service Azure.'
    ]),
    sec('Le problème : deux annuaires', `<p>Atlantic doit résoudre deux types de noms :</p>
<ul>
<li>un nom <strong>public</strong> : <code>www.atlanticnegoce.com</code> → <code>203.0.113.20</code> (l’IP publique de la boutique, adresse fictive d’exemple), pour que n’importe quel client le trouve ;</li>
<li>des noms <strong>privés</strong> : <code>vm-sql.atlantic.internal</code> → <code>10.1.2.10</code>, que seuls les serveurs d’Atlantic doivent voir.</li>
</ul>
<p><strong>L’image.</strong> L’annuaire de la ville (public, n’importe qui le consulte) et le standard téléphonique interne de l’entreprise (privé, les numéros de poste ne sont pas dans l’annuaire de la ville). Azure DNS propose les deux.</p>`),
    sec('Zone publique : héberger un domaine dans Azure DNS', `<p><strong>La confusion à éviter.</strong> <strong>Azure DNS n’achète pas de nom de domaine : il l’héberge.</strong> Tu achètes <code>atlanticnegoce.com</code> chez un registrar (le « bureau d’état civil » du nom). Azure DNS est ensuite l’endroit où tu tiens les enregistrements (« le carnet de l’annuaire »). Pour que le monde sache de lire <em>ton</em> carnet, le registrar doit être informé : c’est la <strong>délégation</strong>.</p>
<p><strong>Définition.</strong> <strong>Une zone DNS publique Azure héberge les enregistrements d’un domaine sur les serveurs de noms d’Azure ; la délégation consiste à dire au registrar « pour ce domaine, interroge ces serveurs-là ».</strong></p>
<p><strong>Pas à pas.</strong></p>
<ul>
<li><strong>Étape 1 : acheter</strong> <code>atlanticnegoce.com</code> chez un registrar. Pour l’instant, les enregistrements NS du registrar pointent vers <em>ses</em> serveurs de noms.</li>
<li><strong>Étape 2.</strong> Dans Azure : <strong>créer la zone DNS</strong> <code>atlanticnegoce.com</code>. Azure lui attribue <strong>quatre</strong> serveurs de noms (enregistrements NS), par exemple <code>ns1-01.azure-dns.com</code>, <code>ns2-01.azure-dns.net</code>, <code>ns3-01.azure-dns.org</code>, <code>ns4-01.azure-dns.info</code> (les noms exacts s’affichent dans la zone). Quatre pour la redondance : si l’un tombe, les autres répondent.</li>
<li><strong>Étape 3.</strong> Dans la zone, <strong>créer les enregistrements</strong> : <code>www</code> de type <code>A</code> → <code>203.0.113.20</code>, TTL 3600 (1 heure).</li>
<li><strong>Étape 4.</strong> Chez le registrar : <strong>remplacer ses serveurs de noms</strong> par les quatre d’Azure. C’est la délégation.</li>
<li><strong>Étape 5 : attendre</strong> la propagation : les caches gardent l’ancienne réponse jusqu’à l’expiration de leur TTL (de quelques minutes à quelques heures, parfois plus).</li>
<li><strong>Étape 6 : tester</strong> avec <code>nslookup www.atlanticnegoce.com</code> (nslookup est la commande qui interroge le DNS ; sa forme <code>nslookup nom serveur</code> pose la question à ce serveur précis, sinon à ton DNS par défaut). Elle doit renvoyer <code>203.0.113.20</code>.</li>
</ul>
<p><strong>Qui demande quoi, quand un client tape l’adresse ?</strong> (A) Le client demande à son résolveur. (B) Le résolveur demande « qui gère <code>atlanticnegoce.com</code> ? » et obtient la réponse du registrar : « les serveurs d’Azure ». (C) Le résolveur demande à Azure DNS : « <code>www</code> ? », qui répond <code>203.0.113.20</code>.</p>
<p><strong>Le piège.</strong> Tu as créé la zone et les enregistrements mais le nom ne répond pas ? Tu as oublié l’étape 4 de la liste : <strong>mets à jour les NS chez le registrar</strong>.</p>`),
    { h: 'Schéma : la délégation', svg: s1, caption: 'Lecture : en haut, le registrar (à gauche) et la zone Azure DNS (à droite) ; la flèche pointillée est la délégation. En bas, un client interroge un résolveur (A), qui apprend du registrar qu’Azure gère le domaine (B) puis lui demande l’adresse (C).' },
    { callout: 'trap', html: 'Piège d’examen : « La zone <code>contoso.com</code> existe dans Azure DNS mais les clients ne résolvent pas les enregistrements. Que faire ? » Réponse : <strong>mettre à jour les serveurs de noms (NS) chez le registrar</strong> avec ceux d’Azure. Azure DNS ne vend pas de domaine.' },
    tr('Tu as créé la zone <code>atlanticnegoce.com</code> et l’enregistrement <code>www</code> dans Azure DNS, mais <code>nslookup</code> renvoie « domaine inexistant ». Quelle étape manque ?', `<p>La <strong>délégation</strong> : les serveurs de noms du registrar pointent encore vers <em>ses</em> serveurs. Il faut remplacer les NS chez le registrar par les quatre serveurs d’Azure, puis attendre l’expiration des caches (TTL).</p>`),
    sec('Alias record : suivre une ressource Azure, même à l’apex', `<p><strong>Le problème.</strong> Atlantic veut que <code>atlanticnegoce.com</code> (l’apex, sans <code>www</code>) mène à la boutique. Deux solutions qui échouent : un CNAME (interdit à l’apex, rappel) ; un A avec <code>203.0.113.20</code> écrit à la main (s’il faut changer l’IP publique, l’enregistrement est faux).</p>
<p><strong>Définition.</strong> <strong>Un alias record est un enregistrement A, AAAA (nom vers une adresse IPv6, la version plus longue des adresses) ou CNAME qui pointe vers une ressource Azure (une IP publique, ou un service Azure de répartition de trafic web comme Traffic Manager, qui répartit les visiteurs entre plusieurs sites, ou Front Door, une porte d’entrée web mondiale) plutôt que vers une valeur écrite à la main.</strong> Pour cette leçon, retiens simplement : « une ressource Azure qui a une adresse ».</p>
<ul>
<li>Il suit les <strong>changements d’adresse</strong> de la ressource.</li>
<li>Il fonctionne à l’<strong>apex</strong>.</li>
<li>Il disparaît avec la ressource : pas d’enregistrement « orphelin » qui pointerait vers une adresse devenue celle de quelqu’un d’autre.</li>
</ul>
<p><strong>Exemple.</strong> L’enregistrement <code>@</code> (l’apex) de type A, en alias vers <code>pip-boutique</code>. Si <code>pip-boutique</code> change d’adresse, l’enregistrement suit tout seul.</p>`),
    sec('Zone privée : l’annuaire interne', `<p><strong>Le problème.</strong> <code>vm-web1</code> contacte la base par <code>10.1.2.10</code> : si l’adresse change, tout casse ; et personne ne retient une adresse. On veut <code>vm-sql.atlantic.internal</code>. Mais cet annuaire ne doit être lisible que depuis les VNets d’Atlantic.</p>
<p><strong>Définition.</strong> <strong>Une zone DNS privée (Azure Private DNS) est une zone DNS que seuls les VNets <em>liés</em> peuvent interroger. Elle n’est jamais visible depuis Internet.</strong></p>
<p><strong>Le lien de VNet.</strong> Créer la zone ne suffit pas : aucun VNet ne la voit encore. Un <strong>virtual network link</strong> est l’abonnement d’un VNet à la zone. Chaque lien a une option :</p>
<ul>
<li><strong>Resolution</strong> : les VM du VNet peuvent lire la zone (résoudre ses noms).</li>
<li><strong>Auto-registration</strong> : les VM du VNet <strong>inscrivent automatiquement</strong> leur nom dans la zone à leur création (et le retirent à leur suppression).</li>
</ul>
<p><strong>Exemple déroulé.</strong></p>
<ul>
<li><strong>Étape 1.</strong> On crée la zone privée <code>atlantic.internal</code>.</li>
<li><strong>Étape 2.</strong> On lie <code>vnet-boutique</code> avec <strong>auto-registration</strong> activée.</li>
<li><strong>Étape 3.</strong> Les VM déjà dans <code>vnet-boutique</code> et celles qu’on crée ensuite apparaissent dans la zone : <code>vm-web1</code> → <code>10.1.1.4</code>, <code>vm-sql</code> → <code>10.1.2.10</code>.</li>
<li><strong>Étape 4.</strong> On lie <code>vnet-compta</code> en <strong>resolution seule</strong>. <code>vm-compta</code> (<code>10.2.1.4</code>) peut résoudre <code>vm-sql.atlantic.internal</code> et obtenir <code>10.1.2.10</code>, mais ne s’inscrit pas dans la zone.</li>
<li><strong>Étape 5.</strong> Si l’adresse de <code>vm-sql</code> change, l’enregistrement est mis à jour tout seul : les clients ne voient rien.</li>
</ul>
<p><strong>Règle d’examen.</strong> <span class='hl'>Un VNet ne peut avoir l’auto-registration qu’avec une seule zone privée</span>, mais il peut être lié en résolution à plusieurs zones, et une zone peut accepter plusieurs VNets.</p>
<p><strong>Le piège.</strong> Le <strong>peering ne donne pas la résolution de noms</strong> : relier deux VNets les laisse se joindre par adresse, pas par nom.</p>`),
    { h: 'Schéma : zone privée et liens', svg: s2, caption: 'Lecture : en haut, la zone privée et ses enregistrements. En bas, deux VNets liés : celui de gauche inscrit ses VM (auto-registration), celui de droite lit seulement.' },
    tr('<code>vm-compta</code> (dans <code>vnet-compta</code>, relié en résolution seule) doit joindre <code>vm-sql.atlantic.internal</code>. Que se passe-t-il, et pourquoi le peering ne suffirait-il pas ?', `<p>La VM interroge le DNS d’Azure, qui lit la zone liée au VNet : le nom est résolu en <code>10.1.2.10</code> (grâce au lien de résolution). Un peering seul rendrait l’adresse joignable mais <strong>ne résoudrait pas le nom</strong> : la résolution de noms vient des zones liées ou d’un DNS commun.</p>`),
    sec('168.63.129.16 : le DNS par défaut de toute VM', `<p><strong>Le problème.</strong> Comment une VM sait-elle à qui poser sa question DNS ? Au démarrage, elle reçoit sa configuration réseau par DHCP (le service qui donne les adresses), dont l’adresse d’un serveur DNS.</p>
<p><strong>Définition.</strong> <strong><code>168.63.129.16</code> est une adresse virtuelle spéciale, la même dans tous les VNets : c’est l’adresse du DNS fourni par Azure et de quelques autres services de la plateforme (comme les sondes de santé du Load Balancer). Ce n’est pas une machine que tu vois ni que tu gères.</strong> Par défaut, c’est le DNS de chaque VM.</p>
<p>Ce DNS résout :</p>
<ul>
<li>les noms publics sur Internet ;</li>
<li>les noms internes des VM d’un même VNet (<code>vm-web1.internal.cloudapp.net</code>) ;</li>
<li>les zones privées liées au VNet.</li>
</ul>
<p><strong>DNS personnalisé.</strong> Si Atlantic a ses propres serveurs DNS (par exemple l’annuaire Active Directory du bureau), tu définis leurs adresses dans les <strong>paramètres du VNet</strong> (DNS servers : Custom). Les VM les adoptent au renouvellement de leur bail DHCP (un redémarrage suffit). <em>Attention</em> : ton serveur DNS doit alors relayer vers <code>168.63.129.16</code> les noms qu’il ne connaît pas, sinon les zones privées ne sont plus résolues.</p>
<p><strong>DNS Private Resolver.</strong> Service managé qui évite de gérer des VM DNS : trois éléments. L’<em>inbound endpoint</em> est une adresse privée dans un subnet du VNet : les serveurs du bureau lui envoient leurs questions sur les zones privées d’Azure. L’<em>outbound endpoint</em> est le point de sortie par lequel Azure envoie des questions vers l’extérieur. Les <em>forwarding rules</em> sont les règles « pour tel domaine, envoie la question à tel serveur » (par exemple le DNS du bureau).</p>`),
    { h: 'Schéma : le chemin d’une requête', svg: s3, caption: 'Lecture : à gauche, la VM. Trait plein : elle interroge 168.63.129.16, qui consulte les zones privées liées, Internet ou les noms internes. En pointillés : si un DNS personnalisé est défini, c’est lui qui est interrogé en premier et qui relaie vers 168.63.129.16.' },
    tr('<code>vm-web1</code> n’a aucun réglage DNS particulier. À quelle adresse envoie-t-elle sa question, et que fait cette adresse pour <code>vm-sql.atlantic.internal</code> ?', `<p>Elle interroge <code>168.63.129.16</code>, le DNS fourni par Azure. Si <code>vnet-boutique</code> est lié à la zone privée <code>atlantic.internal</code>, ce DNS lit la zone et renvoie <code>10.1.2.10</code>.</p>`),
    sec('Private endpoint et zone privatelink', `<p><strong>Le problème.</strong> Atlantic range ses factures dans un compte de stockage <code>stboutique</code>. Avec un <strong>private endpoint</strong> (rappel : une IP privée dans ton subnet qui représente le service), le stockage a une adresse privée, par exemple <code>10.1.2.20</code>. Mais le nom <code>stboutique.blob.core.windows.net</code> est public : il résout vers une adresse <em>publique</em>. Il faut que, depuis le VNet, ce nom résolve vers <code>10.1.2.20</code>.</p>
<p><strong>La solution.</strong> Une zone DNS privée nommée <code>privatelink.blob.core.windows.net</code>, liée au VNet, qui contient <code>stboutique</code> → <code>10.1.2.20</code>.</p>
<p><strong>Déroulé.</strong></p>
<ul>
<li><strong>Étape 1.</strong> <code>vm-web1</code> demande <code>stboutique.blob.core.windows.net</code> à <code>168.63.129.16</code>.</li>
<li><strong>Étape 2.</strong> Pour un compte avec private endpoint, le nom public est en réalité un alias (CNAME) vers <code>stboutique.privatelink.blob.core.windows.net</code>.</li>
<li><strong>Étape 3.</strong> Comme le VNet est lié à la zone privée <code>privatelink.blob.core.windows.net</code>, le DNS y trouve <code>stboutique</code> → <code>10.1.2.20</code>.</li>
<li><strong>Étape 4.</strong> La VM se connecte à <code>10.1.2.20</code> : le trafic reste dans le VNet.</li>
</ul>
<p>Sans cette zone liée, l’étape 3 n’existe pas : la VM reçoit l’adresse publique.</p>
<table><thead><tr><th>Service</th><th>Zone privée à lier</th></tr></thead><tbody>
<tr><td>Blob Storage</td><td><code>privatelink.blob.core.windows.net</code></td></tr>
<tr><td>Azure Files</td><td><code>privatelink.file.core.windows.net</code></td></tr>
<tr><td>Azure SQL</td><td><code>privatelink.database.windows.net</code></td></tr>
<tr><td>Key Vault</td><td><code>privatelink.vaultcore.azure.net</code></td></tr>
</tbody></table>`),
    { callout: 'tip', html: 'Test rapide depuis une VM : <code>nslookup stboutique.blob.core.windows.net</code>. Une réponse en <code>10.x</code> = le private endpoint est bien résolu. Une adresse publique = la zone privée est absente ou non liée au VNet.' },
    tr('Un compte de stockage a un private endpoint (<code>10.1.2.20</code>), mais depuis le VNet <code>nslookup</code> renvoie une adresse publique. Quelle ressource manque ou est mal configurée ?', `<p>La zone DNS privée <code>privatelink.blob.core.windows.net</code> : soit elle n’existe pas, soit elle n’est pas <strong>liée au VNet</strong> de la VM, soit elle ne contient pas l’enregistrement. Sans elle, le nom public résout vers l’adresse publique.</p>`),
    { callout: 'aws', html: 'Côté AWS : Route 53 fait zones publiques <strong>et</strong> privées, et vend aussi des noms de domaine. Azure DNS n’en vend pas. Le « alias record » de Route 53 ressemble à l’alias record Azure. Une zone privée Route 53, associée à des VPC, ressemble à une zone privée Azure liée à des VNets ; Route 53 Resolver ressemble à DNS Private Resolver. Le DNS d’un VPC est à <code>.2</code> du CIDR, celui d’Azure est <code>168.63.129.16</code>.' },
    retain([
      'Azure DNS héberge des zones, il ne vend pas de domaines : pour une zone publique, il faut déléguer en remplaçant les NS chez le registrar par ceux d’Azure.',
      'Un alias record pointe vers une ressource Azure : il suit ses changements, marche à l’apex et ne reste pas orphelin.',
      'Une zone privée n’est lisible que des VNets liés. Le lien a deux options : resolution et auto-registration.',
      'Un VNet n’a qu’une seule zone en auto-registration, mais peut en résoudre plusieurs. Le peering ne résout pas les noms.',
      '<code>168.63.129.16</code> est le DNS fourni par Azure, par défaut pour toute VM. Un DNS personnalisé se définit dans le VNet et doit relayer vers <code>168.63.129.16</code>.',
      'Un private endpoint a besoin d’une zone privée <code>privatelink.*</code> liée au VNet pour que le nom résolve vers l’IP privée.'
    ])
  ],
  awsBridge: 'Route 53 → Azure DNS (zones publiques) + Azure Private DNS (zones privées liées à des VNets, comme les private hosted zones associées à des VPC). Route 53 Resolver ≈ DNS Private Resolver. PrivateLink ≈ Private Link / private endpoint, avec en plus les zones privatelink.* à gérer. Azure DNS ne gère pas l’achat de domaine.',
  keyPoints: [
    'Azure DNS héberge un domaine, il ne le vend pas ; délégation = remplacer les NS chez le registrar par ceux d’Azure.',
    'Alias record : pointe vers une ressource Azure, suit ses changements, fonctionne à l’apex.',
    'Zone privée : visible seulement des VNets liés ; lien avec resolution et/ou auto-registration.',
    'Un VNet ne peut avoir l’auto-registration que sur une seule zone privée ; plusieurs zones en résolution possibles.',
    'Le peering n’apporte pas la résolution de noms.',
    '168.63.129.16 : DNS par défaut fourni par Azure ; DNS personnalisé défini sur le VNet.',
    'Private endpoint : zone privée privatelink.* liée au VNet (ex. privatelink.blob.core.windows.net).'
  ],
  glossary: [
    { term: 'Azure DNS', def: 'Service Azure qui héberge des zones DNS publiques ; il ne vend pas de noms de domaine.' },
    { term: 'Registrar', def: 'Entreprise où tu achètes un nom de domaine.' },
    { term: 'Délégation', def: 'Indiquer au registrar quels serveurs de noms (NS) gèrent ton domaine.' },
    { term: 'NS (name server)', def: 'Enregistrement qui désigne les serveurs de noms faisant autorité pour une zone.' },
    { term: 'Alias record', def: 'Enregistrement A/AAAA/CNAME qui pointe vers une ressource Azure ; suit ses changements et marche à l’apex.' },
    { term: 'Apex de zone', def: 'Le nom nu du domaine (contoso.com), où un CNAME est interdit.' },
    { term: 'Zone DNS privée (Azure Private DNS)', def: 'Zone DNS lisible seulement depuis les VNets liés.' },
    { term: 'Virtual network link', def: 'Lien d’un VNet à une zone privée, avec les options resolution et/ou auto-registration.' },
    { term: 'Auto-registration', def: 'Les VM du VNet lié inscrivent et retirent automatiquement leur enregistrement A dans la zone privée.' },
    { term: '168.63.129.16', def: 'Adresse virtuelle du DNS fourni par Azure (et de services de plateforme), identique dans tous les VNets.' },
    { term: 'DNS personnalisé', def: 'Serveurs DNS que tu définis dans les paramètres du VNet à la place du DNS Azure.' },
    { term: 'DNS Private Resolver', def: 'Service managé qui relaie les requêtes DNS entre Azure et le bureau (inbound et outbound endpoints).' },
    { term: 'Private endpoint', def: 'IP privée dans ton subnet qui représente un service Azure.' },
    { term: 'Zone privatelink', def: 'Zone privée dédiée à un service (privatelink.blob.core.windows.net…) pour résoudre un private endpoint.' },
    { term: 'DHCP', def: 'Service qui donne automatiquement à une machine son adresse et ses serveurs DNS.' }
  ],
  lab: {
    title: 'Une zone publique et une zone privée avec auto-registration',
    goal: 'Créer une zone publique avec un enregistrement, puis une zone privée liée à un VNet avec auto-registration, et constater l’inscription d’une VM.',
    cost: 'Quelques centimes (zones facturées au mois, supprimées dans l’heure) ; une VM B1s pour la zone privée',
    steps: [
      'Portail : crée rg-lab-dns (West Europe).',
      'DNS zones > Create : Name = un nom à toi (par exemple atlanticnegoce-lab.com), Resource group = rg-lab-dns. Aucun achat de domaine n’est nécessaire pour ce test.',
      'Dans la zone > + Record set : Name = www, Type = A, TTL = 1 heure, IP address = 203.0.113.20. Add.',
      'Note les quatre noms de la ligne NS (ex. ns1-xx.azure-dns.com). Teste : nslookup www.atlanticnegoce-lab.com ns1-xx.azure-dns.com (en remplaçant par ton nom et ton serveur) : la réponse montre 203.0.113.20. (Sans achat du domaine, seule cette interrogation directe fonctionne : la délégation n’est pas faite.)',
      'Private DNS zones > Create : Name = atlantic.internal, Resource group = rg-lab-dns.',
      'atlantic.internal > Virtual network links > Add : Link name = lien-boutique, Virtual network = vnet-boutique (crée-le avant : 10.1.0.0/16, subnet 10.1.1.0/24), coche « Enable auto registration ». OK.',
      'Crée une VM vm-web1 dans vnet-boutique. Quand elle est démarrée, ouvre atlantic.internal > Overview : un enregistrement A vm-web1 apparaît avec son IP privée.',
      'Depuis vm-web1 (Run command), lance nslookup vm-web1.atlantic.internal : la réponse est son IP privée, fournie par 168.63.129.16.'
    ],
    cli: `# 1) Zone publique et un enregistrement A
az group create -n rg-lab-dns -l westeurope
az network dns zone create -g rg-lab-dns -n atlanticnegoce-lab.com
az network dns record-set a add-record -g rg-lab-dns -z atlanticnegoce-lab.com -n www -a 203.0.113.20
# 2) Voir les 4 serveurs de noms attribués (à copier chez le registrar pour une vraie délégation)
az network dns zone show -g rg-lab-dns -n atlanticnegoce-lab.com --query nameServers
# 3) Zone privée
az network private-dns zone create -g rg-lab-dns -n atlantic.internal
# 4) Lien vers vnet-boutique avec auto-registration (-e true)
az network private-dns link vnet create -g rg-lab-dns -z atlantic.internal -n lien-boutique -v vnet-boutique -e true
# 5) Lire les enregistrements créés automatiquement
az network private-dns record-set a list -g rg-lab-dns -z atlantic.internal -o table`,
    cleanup: 'az group delete -n rg-lab-dns --yes --no-wait',
    ref: ref.lab4
  },
  links: [
    { t: 'Microsoft Learn — Azure DNS', u: 'https://learn.microsoft.com/fr-fr/azure/dns/dns-overview' },
    { t: 'Microsoft Learn — Déléguer un domaine à Azure DNS', u: 'https://learn.microsoft.com/fr-fr/azure/dns/dns-delegate-domain-azure-dns' },
    { t: 'Microsoft Learn — Zones DNS privées', u: 'https://learn.microsoft.com/fr-fr/azure/dns/private-dns-overview' },
    { t: 'Microsoft Learn — Résolution de noms pour les ressources', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-name-resolution-for-vms-and-role-instances' },
    { t: 'Microsoft Learn — Zones DNS pour private endpoints', u: 'https://learn.microsoft.com/fr-fr/azure/private-link/private-endpoint-dns' }
  ],
  flashcards: [
    { q: 'Comment faire servir un domaine par Azure DNS ?', a: 'Créer la zone, puis remplacer les NS chez le registrar par les 4 serveurs d’Azure (délégation).' },
    { q: 'Azure DNS vend-il des noms de domaine ?', a: 'Non, il les héberge seulement.' },
    { q: 'Qu’est-ce qu’un alias record ?', a: 'Un enregistrement qui pointe vers une ressource Azure et suit ses changements.' },
    { q: 'Pourquoi un alias record plutôt qu’un CNAME à l’apex ?', a: 'Le CNAME est interdit à l’apex ; l’alias record y fonctionne.' },
    { q: 'Qui peut lire une zone DNS privée ?', a: 'Seulement les VNets qui y sont liés ; jamais Internet.' },
    { q: 'Qu’est-ce qu’un virtual network link ?', a: 'Le lien d’un VNet à une zone privée, avec resolution et/ou auto-registration.' },
    { q: 'Que fait l’auto-registration ?', a: 'Elle inscrit et retire automatiquement les VM du VNet dans la zone privée.' },
    { q: 'Limite de l’auto-registration ?', a: 'Un VNet ne peut l’avoir qu’avec une seule zone privée.' },
    { q: 'Le peering donne-t-il la résolution de noms entre VNets ?', a: 'Non : il faut une zone privée liée ou un DNS commun.' },
    { q: 'Quelle est l’adresse du DNS par défaut d’Azure ?', a: '168.63.129.16.' },
    { q: 'Comment utiliser ses propres serveurs DNS ?', a: 'Définir un DNS personnalisé dans les paramètres du VNet.' },
    { q: 'Quelle zone privée pour un private endpoint Blob ?', a: 'privatelink.blob.core.windows.net, liée au VNet.' }
  ]
};

module.exports = lesson('vn-05', base, [
  S('Tu héberges contoso.com dans Azure DNS, mais les utilisateurs d’Internet ne résolvent pas www.contoso.com. Que fais-tu ?', ['Créer une zone privée', 'Mettre à jour les serveurs de noms chez le registrar', 'Ajouter un lien de VNet', 'Activer l’auto-registration'], 1, 'Sans délégation, le registrar n’indique pas aux clients qu’Azure DNS gère le domaine : il faut remplacer ses NS par ceux d’Azure. Les zones privées, les liens de VNet et l’auto-registration ne concernent que les VNets, pas Internet.'),
  S('Les VM de deux VNets doivent résoudre automatiquement leurs noms mutuels, sans installer de serveur DNS. Quelle solution est la plus simple ?', ['Un serveur DNS dans chaque VNet', 'Une zone privée liée aux deux VNets avec auto-registration', 'Un peering seulement', 'Une zone publique'], 1, 'Une zone privée liée aux deux VNets (auto-registration) inscrit les VM et résout leurs noms sans VM DNS. Le peering ne résout pas les noms, et une zone publique n’inscrit pas les VM d’un VNet.'),
  S('Un VNet est déjà lié en auto-registration à la zone privée zone1.internal. Tu le lies aussi en auto-registration à zone2.internal. Que se passe-t-il ?', ['Réussi', 'Échec : un seul auto-registration par VNet', 'Réussi si les zones sont dans la même région', 'Réussi si les zones sont dans des Resource Groups différents'], 1, 'Un VNet ne peut avoir l’auto-registration qu’avec une zone privée. Il peut cependant être lié en résolution à plusieurs zones. La région et le Resource Group n’y changent rien.'),
  S('contoso.com (l’apex) doit pointer vers une IP publique Azure dont l’adresse peut changer. Quelle option choisis-tu ?', ['Un CNAME à l’apex', 'Un alias record de type A vers la ressource', 'Un enregistrement TXT', 'Un enregistrement A avec l’adresse écrite à la main'], 1, 'Le CNAME est interdit à l’apex, et un A écrit à la main devient faux quand l’adresse change. L’alias record pointe vers la ressource Azure et la suit. Un TXT ne sert pas à résoudre une adresse.'),
  M('Quelles deux affirmations sur les zones DNS privées sont vraies ? (Choisis 2 réponses)', ['Elles ne sont lisibles que depuis les VNets liés', 'Elles sont visibles depuis Internet', 'Un lien peut activer l’auto-registration', 'Elles exigent un serveur DNS dans le VNet'], [0, 2], 'Seuls les VNets liés peuvent lire la zone, et le lien peut activer l’auto-registration. Elles ne sont pas visibles depuis Internet et n’exigent aucune VM DNS : le DNS d’Azure les lit.'),
  S('Quelle adresse une VM Azure utilise-t-elle par défaut pour résoudre les noms ?', ['10.0.0.2', '168.63.129.16', '8.8.8.8', '192.168.10.1'], 1, '168.63.129.16 est l’adresse virtuelle du DNS fourni par Azure, la même dans tous les VNets. 8.8.8.8 est un DNS public de Google, 192.168.10.1 est une adresse du bureau, et 10.0.0.2 n’est pas le DNS d’un VNet.'),
  S('Un compte de stockage est joint par un private endpoint (10.1.2.20). Depuis le VNet, le nom blob résout toujours vers l’adresse publique. Que manque-t-il ?', ['Une zone privée privatelink.blob.core.windows.net liée au VNet', 'Un NAT Gateway', 'Une UDR', 'Une IP publique Standard'], 0, 'Sans zone privée privatelink liée au VNet, le DNS ne connaît que l’adresse publique du nom. Un NAT Gateway (sortie), une UDR (chemin des paquets) et une IP publique ne touchent pas à la résolution des noms.'),
  Y('Your company uses Azure DNS. Évalue chaque énoncé.', ['Azure DNS permet d’acheter un nom de domaine', 'Un VNet peut être lié en résolution à plusieurs zones privées', 'Un DNS personnalisé se configure dans les paramètres du VNet'], [false, true, true], 'Premier : faux, Azure DNS héberge les domaines, il ne les vend pas. Deuxième : vrai, c’est l’auto-registration qui est limitée à une zone. Troisième : vrai, les serveurs DNS se définissent sur le VNet.'),
  O('Place dans l’ordre les étapes pour servir un domaine acheté chez un registrar avec Azure DNS.', ['Créer la zone DNS dans Azure', 'Créer les enregistrements (A, CNAME…) dans la zone', 'Remplacer les NS chez le registrar par ceux d’Azure', 'Tester avec nslookup après la propagation'], 'On crée d’abord la zone (qui reçoit ses 4 NS), puis ses enregistrements. On délègue ensuite en copiant les NS chez le registrar. Enfin, après expiration des caches (TTL), nslookup confirme la résolution.')
]);

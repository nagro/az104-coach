const { svg, R, T, L, S, M, Y, O, lesson, ref, rec, retain, tr, sec } = require('./vna-lib');

// S1 : non-transitivité
const s1 = svg(680, 270, 'Le peering est non transitif : A-B et B-C, mais pas A-C',
  R('net', 20, 110, 180, 84) + T('tb tc', 110, 138, 'A : vnet-boutique') + T('tm tc', 110, 164, '10.1.0.0/16') +
  R('net', 250, 110, 180, 84) + T('tb tc', 340, 138, 'B : vnet-hub') + T('tm tc', 340, 164, '10.0.0.0/16') +
  R('net', 480, 110, 180, 84) + T('tb tc', 570, 138, 'C : vnet-compta') + T('tm tc', 570, 164, '10.2.0.0/16') +
  L('arrow', 200, 142, 250, 142, true) + L('arrow', 250, 162, 200, 162, true) +
  L('arrow', 430, 142, 480, 142, true) + L('arrow', 480, 162, 430, 162, true) +
  `<path class='dash' d='M110 110 C110 30 570 30 570 110' fill='none' marker-end='url(#arr)'/>` +
  R('ko', 270, 40, 140, 30) + T('ts tc', 340, 60, 'A vers C : impossible') +
  T('ts tc', 225, 100, 'peering') + T('ts tc', 455, 100, 'peering') +
  T('ts', 20, 226, 'Deux liens existent (A-B, B-C). Il n’y a pas de lien A-C, donc pas de chemin.') +
  T('ts', 20, 248, 'Chaque peering relie exactement deux VNets, rien de plus.'));

// S2 : hub-and-spoke avec gateway transit
const s2 = svg(680, 330, 'Hub-and-spoke : le hub partage sa passerelle VPN avec les spokes',
  R('net', 240, 100, 200, 130) + T('tb tc', 340, 128, 'vnet-hub') + T('tm tc', 340, 150, '10.0.0.0/16') + T('ts tc', 340, 176, 'Passerelle VPN') + T('ts tc', 340, 198, 'Allow gateway transit') +
  R('box2', 20, 20, 190, 80) + T('tb tc', 115, 46, 'spoke : vnet-boutique') + T('ts tc', 115, 66, '10.1.0.0/16') + T('ts tc', 115, 86, 'Use remote gateways') +
  R('box2', 20, 230, 190, 80) + T('tb tc', 115, 256, 'spoke : vnet-compta') + T('ts tc', 115, 276, '10.2.0.0/16') + T('ts tc', 115, 296, 'Use remote gateways') +
  R('warn', 500, 125, 160, 80) + T('tb tc', 580, 150, 'Bureau Cotonou') + T('tm tc', 580, 172, '192.168.10.0/24') +
  L('arrow', 210, 80, 255, 112, true) + L('arrow', 255, 112, 210, 80, true) +
  L('arrow', 210, 250, 255, 218, true) + L('arrow', 255, 218, 210, 250, true) +
  `<line class='dash' x1='440' y1='165' x2='500' y2='165' marker-end='url(#arr)'/>` + T('ts tc', 470, 155, 'VPN') +
  T('ts', 240, 256, 'Pas de lien direct boutique ↔ compta') + T('ts', 240, 276, 'Le hub partage sa passerelle, les spokes la louent.'));

// S3 : statuts, deux sens
const s3 = svg(680, 290, 'Un peering se crée dans les deux sens : Initiated puis Connected',
  T('tb', 20, 22, 'Étape 1 : un seul sens créé') +
  R('net', 20, 34, 150, 60) + T('tb tc', 95, 70, 'vnet-boutique') +
  R('net', 510, 34, 150, 60) + T('tb tc', 585, 70, 'vnet-compta') +
  L('arrow', 170, 52, 510, 52, true) + T('ts tc', 340, 46, 'boutique-vers-compta (créé)') +
  `<line class='dash' x1='510' y1='78' x2='170' y2='78' marker-end='url(#arr)'/>` + T('ts tc', 340, 96, 'compta-vers-boutique (absent)') +
  R('warn', 265, 104, 150, 26) + T('ts tc', 340, 122, 'Statut : Initiated') +
  T('tb', 20, 162, 'Étape 2 : les deux sens existent') +
  R('net', 20, 174, 150, 60) + T('tb tc', 95, 210, 'vnet-boutique') +
  R('net', 510, 174, 150, 60) + T('tb tc', 585, 210, 'vnet-compta') +
  L('arrow', 170, 192, 510, 192, true) + T('ts tc', 340, 186, 'boutique-vers-compta') +
  L('arrow', 510, 218, 170, 218, true) + T('ts tc', 340, 236, 'compta-vers-boutique') +
  R('ok', 265, 244, 150, 26) + T('ts tc', 340, 262, 'Statut : Connected'));

const base = {
  title: 'Peering de VNets', minutes: 40,
  hook: 'Atlantic Négoce a deux VNets isolés : la boutique et la comptabilité. La comptabilité doit lire les commandes de la boutique, mais deux VNets sont deux îlots : rien ne passe de l’un à l’autre, même en adresses privées. Tu vas construire la passerelle entre les deux (le peering), comprendre pourquoi elle ne relie jamais « le voisin du voisin », et organiser tout cela autour d’un VNet central.',
  objectives: [
    'Expliquer ce qu’est un peering et le créer dans les deux sens (Initiated puis Connected)',
    'Montrer, sur un exemple A-B-C, pourquoi le peering est non transitif et comment le contourner',
    'Décrire une architecture hub-and-spoke et le rôle du gateway transit',
    'Savoir quand choisir le peering plutôt qu’un VPN entre VNets'
  ],
  sections: [
    rec([
      'Un <strong>VNet</strong> est ton réseau privé dans Azure, avec son espace d’adresses (ex. <code>10.1.0.0/16</code>). Deux VNets ne doivent pas avoir de plages qui se chevauchent.',
      'Le plan d’adressage d’Atlantic : <code>vnet-hub</code> = <code>10.0.0.0/16</code>, <code>vnet-boutique</code> = <code>10.1.0.0/16</code>, <code>vnet-compta</code> = <code>10.2.0.0/16</code>, bureau = <code>192.168.10.0/24</code>.',
      'Une <strong>table de routage</strong> est la liste « pour aller vers tel préfixe, passe par tel prochain saut » (<em>next hop</em>) ; la route au préfixe le plus long l’emporte.',
      'Une <strong>passerelle VPN</strong> (VPN Gateway) crée un tunnel chiffré entre un VNet et un autre réseau, par exemple celui du bureau.',
      'Un <strong>hub-and-spoke</strong> est un schéma en étoile : un réseau central (hub) relié à des réseaux périphériques (spokes).'
    ]),
    sec('Le problème : deux îlots', `<p><code>vm-compta</code> (<code>10.2.1.4</code>) doit lire la base <code>vm-sql</code> (<code>10.1.2.10</code>). Elles sont dans deux VNets différents. Par défaut, <strong>un VNet est isolé</strong> : il ne connaît même pas l’existence des plages de l’autre. Le paquet part de <code>vm-compta</code> et n’a aucun chemin.</p>
<p>Solutions possibles : passer par Internet (adresses publiques, exposé et non nécessaire), installer deux passerelles VPN (cher et lent à monter), ou le <strong>peering</strong>.</p>`),
    sec('Le peering : une passerelle entre deux immeubles', `<p><strong>L’image.</strong> Deux immeubles voisins, chacun avec son vigile et ses règles. Les propriétaires construisent une <strong>passerelle couverte</strong> entre eux : on passe de l’un à l’autre sans sortir dans la rue. Chaque immeuble garde son vigile (les règles de sécurité restent actives). L’analogie s’arrête là : la passerelle n’est pas un tuyau physique, c’est une règle logicielle sur le réseau interne de Microsoft.</p>
<p><strong>Définition.</strong> <strong>Le VNet peering est un lien entre deux VNets qui permet à leurs ressources de communiquer par adresses IP privées, sur le réseau interne de Microsoft (le <em>backbone</em>, c’est-à-dire ses propres fibres entre datacenters), sans passer par Internet.</strong></p>
<p>Ce que ça donne : la latence est faible, aucun appareil à installer, et les VM se voient comme si elles étaient dans le même réseau.</p>
<ul>
<li><strong>Peering régional</strong> : les deux VNets sont dans la même région.</li>
<li><strong>Peering global</strong> : les VNets sont dans des régions différentes.</li>
<li>Possible entre <strong>abonnements différents</strong> et même entre <strong>tenants Entra différents</strong> (rappel : un tenant est l’annuaire d’une organisation), avec les permissions adéquates des deux côtés.</li>
<li>Le trafic est <strong>facturé</strong> par gigaoctet, en entrée et en sortie (plus cher en global).</li>
<li>Les espaces d’adresses <span class='hl'>ne doivent pas se chevaucher</span> : si deux VNets avaient <code>10.1.0.0/16</code>, une adresse comme <code>10.1.1.4</code> existerait des deux côtés ; Azure ne saurait pas où envoyer le paquet.</li>
</ul>`),
    sec('Exemple déroulé : relier la boutique et la compta', `<p><strong>Étape 1.</strong> On crée un lien <code>boutique-vers-compta</code> dans <code>vnet-boutique</code>, qui désigne <code>vnet-compta</code>. Chaque immeuble doit ouvrir <strong>sa propre porte</strong> : un peering est donc fait de <strong>deux liens</strong>, un par VNet.</p>
<p><strong>Étape 2.</strong> Tant que le second lien <code>compta-vers-boutique</code> n’existe pas, le statut est <strong>Initiated</strong> : une porte ouverte, l’autre fermée, rien ne passe.</p>
<p><strong>Étape 3.</strong> Quand les deux liens existent, le statut devient <strong>Connected</strong> et le trafic passe. (Le portail crée les deux liens d’un coup ; en ligne de commande, tu lances deux commandes.) Si l’on supprime l’un des deux liens, l’autre passe en <strong>Disconnected</strong> : il faut le supprimer et le recréer.</p>
<p><strong>Étape 4 : suivre un paquet.</strong> <code>vm-compta</code> (<code>10.2.1.4</code>) envoie un paquet à <code>10.1.2.10</code>. (a) Azure ajoute automatiquement à chaque VNet une <strong>route</strong> vers la plage de l’autre : dans <code>vnet-compta</code>, « pour <code>10.1.0.0/16</code>, prochain saut = VNet peering ». (b) <code>10.1.2.10</code> est dans <code>10.1.0.0/16</code> : cette route s’applique. (c) Le paquet traverse la passerelle et arrive dans <code>vnet-boutique</code>. (d) Les règles de sécurité (NSG, leçon 3) de <code>vm-sql</code> s’appliquent encore : le peering ouvre le chemin, il ne désactive aucun pare-feu.</p>`),
    { h: 'Schéma : un peering, deux liens', svg: s3, caption: 'Lecture : en haut, un seul sens est créé (flèche pleine, l’autre en pointillé) : statut Initiated. En bas, les deux flèches existent : statut Connected.' },
    tr('Tu as créé <code>boutique-vers-compta</code> uniquement. Que se passe-t-il quand <code>vm-compta</code> envoie un paquet à <code>vm-sql</code> ? Quel statut vois-tu ?', `<p>Le statut est <strong>Initiated</strong> : seule une porte est ouverte. Le paquet ne passe pas, parce que <code>vnet-compta</code> n’a pas de lien vers <code>vnet-boutique</code> et donc pas de route. Il faut créer <code>compta-vers-boutique</code> ; le statut devient <strong>Connected</strong>.</p>`),
    sec('Pourquoi le peering est non transitif', `<p><strong>Le problème.</strong> Atlantic relie la boutique au hub (peering 1), puis la compta au hub (peering 2). Un administrateur pense : « boutique → hub → compta, ça doit passer ». Est-ce vrai ?</p>
<p><strong>L’image.</strong> Trois immeubles A, B, C alignés. Une passerelle relie A à B, une autre relie B à C. Tu es dans A. Tu peux traverser jusqu’à B. Mais la porte vers C est <strong>celle de B</strong>, elle n’est ouverte qu’aux gens de B : personne ne l’a ouverte pour toi.</p>
<p><strong>Définition.</strong> <strong>Non transitif veut dire : si A est relié à B et B est relié à C, A n’est pas relié à C. Chaque peering ne relie que ses deux extrémités.</strong></p>
<p><strong>Exemple déroulé.</strong> A = <code>vnet-boutique</code>, B = <code>vnet-hub</code>, C = <code>vnet-compta</code>. <code>vm-web1</code> (<code>10.1.1.4</code>) envoie un paquet à <code>vm-compta</code> (<code>10.2.1.4</code>).</p>
<ol>
<li>Azure cherche la route dans <code>vnet-boutique</code>. Les routes présentes : <code>10.1.0.0/16</code> (le VNet lui-même), <code>10.0.0.0/16</code> (peering vers le hub) et les routes système de base (routes de base posées par Azure, expliquées en leçon 4 ; retiens seulement que le prochain saut « None » jette le paquet).</li>
<li><code>10.2.1.4</code> n’est ni dans <code>10.1.0.0/16</code> ni dans <code>10.0.0.0/16</code>. Il tombe dans <code>10.0.0.0/8</code> (le plus précis qui le contient) : prochain saut <strong>None</strong>.</li>
<li>Le paquet est <strong>jeté</strong>. Pourquoi ? Parce que <code>vnet-boutique</code> n’apprend que les plages de ses voisins <em>directs</em> : la plage <code>10.2.0.0/16</code> du voisin du voisin n’est jamais ajoutée.</li>
</ol>
<p><strong>Trois façons de le corriger.</strong> (1) Créer un peering <strong>direct</strong> boutique-compta : la solution la plus simple. (2) Faire passer le trafic par un pare-feu virtuel dans le hub, avec des routes que tu écris toi-même (leçon 4) et l’option <em>Allow forwarded traffic</em> (voir plus bas). (3) Utiliser une passerelle VPN, beaucoup plus lourde.</p>`),
    { h: 'Schéma : pas de chemin A vers C', svg: s1, caption: 'Lecture : de gauche à droite, trois VNets. Les deux doubles flèches sont les peerings existants. L’arc pointillé du dessus montre le chemin A vers C : il est barré, car aucun peering ne le porte.' },
    { callout: 'trap', html: 'Piège d’examen : « VNet1 est relié à VNet2, VNet2 est relié à VNet3. Une VM de VNet1 peut-elle joindre VNet3 ? » Réponse : <strong>non</strong>. Solution la plus simple : un peering direct VNet1-VNet3.' },
    tr('Atlantic a 10 spokes reliés à un hub. <code>vnet-compta</code> peut-il joindre <code>vnet-stock</code> (un autre spoke) sans autre configuration ? Pourquoi ?', `<p><strong>Non.</strong> Chaque spoke est relié au hub seulement. Le peering est non transitif : <code>vnet-compta</code> apprend la plage du hub mais jamais celle de <code>vnet-stock</code>. Il faudrait un peering direct, ou un pare-feu dans le hub avec des routes personnalisées.</p>`),
    sec('Hub-and-spoke : une étoile plutôt qu’un maillage', `<p><strong>Le problème.</strong> Si chaque VNet doit joindre tous les autres en direct, il faut un peering par paire. Avec 10 VNets : 10 × 9 ÷ 2 = <strong>45 peerings</strong>. Impossible à gérer.</p>
<p><strong>L’image.</strong> Une place de marché : un carrefour central (le hub) d’où partent des rues vers chaque quartier (les spokes). On passe par le centre pour les services communs.</p>
<p><strong>Définition.</strong> <strong>Un hub-and-spoke est une architecture où un VNet central (hub) héberge les services partagés (passerelle VPN, pare-feu virtuel, DNS…) et où chaque VNet d’application (spoke) est relié uniquement au hub.</strong> Avec 10 spokes : 10 peerings, pas 45.</p>
<p><strong>Dans le fil rouge.</strong> <code>vnet-hub</code> héberge la passerelle VPN vers le bureau de Cotonou et, plus tard, un pare-feu virtuel. <code>vnet-boutique</code> et <code>vnet-compta</code> sont des spokes. Par défaut, deux spokes <strong>ne se voient pas</strong> (non transitif) : c’est même un avantage pour l’isolation.</p>`),
    sec('Gateway transit : partager la passerelle VPN du hub', `<p><strong>Le problème.</strong> Le bureau de Cotonou (<code>192.168.10.0/24</code>) est relié au hub par un VPN site-à-site (rappel : un tunnel chiffré entre le réseau du bureau et un VNet). Les employés doivent atteindre la boutique et la compta aussi. Faut-il une passerelle VPN dans chaque spoke ? Une passerelle coûte cher chaque heure.</p>
<p><strong>La solution : le gateway transit.</strong> Le spoke « emprunte » la passerelle du hub. Deux cases à cocher, sur <strong>les deux côtés</strong> du peering :</p>
<ul>
<li>Sur le lien du <strong>hub</strong> vers le spoke : <strong>Allow gateway transit</strong> (« j’autorise mon voisin à utiliser ma passerelle »).</li>
<li>Sur le lien du <strong>spoke</strong> vers le hub : <strong>Use remote gateways</strong> (« j’utilise la passerelle de mon voisin »).</li>
</ul>
<p><strong>Exemple déroulé.</strong> <code>vm-web1</code> (<code>10.1.1.4</code>) veut joindre un PC du bureau, <code>192.168.10.5</code>. (1) Dans <code>vnet-boutique</code>, Use remote gateways ajoute la route « <code>192.168.10.0/24</code> → passerelle ». (2) Le paquet traverse le peering vers le hub. (3) La passerelle VPN du hub l’envoie dans le tunnel. (4) Il arrive au bureau. Le chemin retour fonctionne de même.</p>
<p><strong>Contraintes.</strong> La passerelle doit exister dans le hub. Un spoke qui possède déjà sa propre passerelle ne peut pas cocher Use remote gateways.</p>`),
    { h: 'Schéma : hub-and-spoke avec gateway transit', svg: s2, caption: 'Lecture : au centre, le hub et sa passerelle. À gauche, les deux spokes reliés au hub par des peerings. À droite, le bureau, relié au hub par un VPN (pointillés). Boutique et compta ne sont pas reliées entre elles.' },
    tr('Sur quel VNet coches-tu « Allow gateway transit » et sur lequel « Use remote gateways » ?', `<p><strong>Allow gateway transit</strong> sur le <strong>hub</strong> (celui qui possède la passerelle : il l’autorise). <strong>Use remote gateways</strong> sur le <strong>spoke</strong> (celui qui l’emprunte). Une façon de s’en souvenir : le propriétaire autorise, le locataire utilise.</p>`),
    sec('Les réglages d’un lien de peering', `<p>Chaque lien a quatre cases. Lis le tableau : « la première ligne dit ce que fait la case et dans quel cas on la coche ».</p>
<table><thead><tr><th>Réglage</th><th>Ce qu’il fait</th><th>Dans le fil rouge</th></tr></thead><tbody>
<tr><td>Allow virtual network access</td><td>Laisse les ressources des deux VNets se parler. Coché par défaut.</td><td>Coché : sinon le peering ne sert à rien.</td></tr>
<tr><td>Allow forwarded traffic</td><td>Accepte du trafic <em>relayé</em> : un paquet qui n’a pas été créé dans le VNet voisin mais qu’un pare-feu virtuel y a fait suivre. Se coche sur le lien du VNet qui reçoit ce trafic.</td><td>Nécessaire quand un pare-feu du hub relaie du trafic de la boutique vers la compta : on le coche sur le lien <code>compta-vers-hub</code>, côté compta, qui reçoit le trafic relayé (leçon 4).</td></tr>
<tr><td>Allow gateway transit</td><td>Le VNet autorise son voisin à utiliser sa passerelle VPN.</td><td>Sur le hub.</td></tr>
<tr><td>Use remote gateways</td><td>Le VNet utilise la passerelle de son voisin.</td><td>Sur chaque spoke.</td></tr>
</tbody></table>`),
    sec('Peering ou VPN entre deux VNets ?', `<p>Tu peux aussi relier deux VNets par une passerelle VPN à chaque bout (un « VPN VNet-to-VNet »). Quand choisir quoi ?</p>
<table><thead><tr><th>Critère</th><th>Peering</th><th>VPN VNet-to-VNet</th></tr></thead><tbody>
<tr><td>Chemin</td><td>Réseau interne de Microsoft</td><td>Tunnel chiffré (IPsec) via deux passerelles</td></tr>
<tr><td>Débit et latence</td><td>Élevés / faible</td><td>Limités par la taille des passerelles</td></tr>
<tr><td>Coût</td><td>Trafic facturé</td><td>Heures de passerelle + trafic</td></tr>
<tr><td>Mise en place</td><td>Simple, aucun appareil</td><td>Une passerelle de chaque côté</td></tr>
</tbody></table>
<p>IPsec est le protocole standard qui chiffre le trafic d’un tunnel VPN.</p>
<p>Règle d’examen : <strong>le plus simple et le moins cher = peering</strong> ; <strong>chiffrement IPsec exigé</strong> = VPN.</p>`),
    { callout: 'trap', html: 'Piège d’examen : si tu ajoutes un espace d’adresses à un VNet déjà relié, le voisin ne le sait pas automatiquement. Il faut <strong>synchroniser</strong> le peering (bouton <em>Sync</em>) pour qu’il apprenne la nouvelle plage.' },
    { callout: 'aws', html: 'Côté AWS : le VPC peering est aussi non transitif. Pour un hub, AWS utilise plutôt un <strong>Transit Gateway</strong>. Azure fait un hub avec peering + gateway transit, ou <strong>Virtual WAN</strong> pour la version managée. La notion de « use remote gateways » n’existe pas dans le VPC peering AWS.' },
    retain([
      'Un peering relie deux VNets par adresses privées, sur le réseau de Microsoft, sans Internet. Il est facturé au trafic.',
      'Il se compose de deux liens (un par VNet) : un seul = Initiated, les deux = Connected.',
      'Il est <strong>non transitif</strong> : A-B et B-C ne donnent pas A-C. Correction simple : un peering direct.',
      'Hub-and-spoke : un VNet central (services partagés) relié à des spokes ; 10 spokes = 10 peerings au lieu de 45.',
      'Gateway transit : Allow gateway transit sur le hub (il autorise), Use remote gateways sur le spoke (il utilise).',
      'Plages d’adresses sans chevauchement ; après ajout d’un espace d’adresses, synchroniser le peering.',
      'Le peering ne désactive pas les pare-feu (NSG) : il ouvre seulement le chemin.'
    ])
  ],
  awsBridge: 'VPC peering → VNet peering : mêmes limites (non transitif, pas de chevauchement). Transit Gateway AWS ≈ hub VNet avec gateway transit, ou Virtual WAN. Azure ajoute Allow forwarded traffic pour le trafic relayé par un pare-feu virtuel, qui n’a pas d’équivalent côté VPC peering.',
  keyPoints: [
    'Peering : lien privé entre deux VNets sur le réseau de Microsoft ; régional ou global ; possible entre abonnements et tenants.',
    'Deux liens à créer : Initiated (un sens) puis Connected (deux sens).',
    'Non transitif : A-B et B-C ne donnent pas A-C ; solution simple : peering direct.',
    'Hub-and-spoke : services partagés dans le hub ; les spokes sont reliés au hub seulement.',
    'Allow gateway transit sur le hub, Use remote gateways sur le spoke.',
    'Allow forwarded traffic : accepter du trafic relayé par un pare-feu virtuel.',
    'Pas de chevauchement d’adresses ; Sync après ajout d’un espace d’adresses ; peering moins cher et plus simple qu’un VPN VNet-to-VNet.'
  ],
  glossary: [
    { term: 'VNet peering', def: 'Lien privé entre deux VNets : leurs ressources communiquent par adresses IP privées sur le réseau interne de Microsoft.' },
    { term: 'Backbone Microsoft', def: 'Le réseau interne de fibres que Microsoft utilise entre ses datacenters, sans passer par Internet public.' },
    { term: 'Peering régional / global', def: 'Régional : deux VNets de la même région. Global : régions différentes.' },
    { term: 'Initiated / Connected / Disconnected', def: 'Statuts d’un lien : un seul sens créé / les deux sens existent / l’autre lien a été supprimé.' },
    { term: 'Non transitif', def: 'A-B et B-C ne donnent pas A-C : chaque peering relie seulement ses deux extrémités.' },
    { term: 'Hub-and-spoke', def: 'Étoile : un VNet central (hub) de services partagés relié à des VNets d’application (spokes).' },
    { term: 'Gateway transit', def: 'Le hub partage sa passerelle VPN avec les spokes (Allow gateway transit côté hub, Use remote gateways côté spoke).' },
    { term: 'Allow forwarded traffic', def: 'Accepte du trafic relayé par un pare-feu virtuel, qui n’a pas été créé dans le VNet voisin.' },
    { term: 'VPN VNet-to-VNet', def: 'Liaison de deux VNets par deux passerelles VPN et un tunnel chiffré IPsec.' },
    { term: 'Tenant', def: 'L’annuaire Entra d’une organisation.' }
  ],
  lab: {
    title: 'Relier vnet-boutique et vnet-compta, puis tester',
    goal: 'Créer deux VNets, les relier par peering, vérifier le statut Connected, tester la communication et constater l’échec d’un chevauchement.',
    cost: 'Environ 0,10 € pour deux petites VM supprimées dans l’heure ; peering négligeable pour un test',
    steps: [
      'Portail : crée le Resource Group rg-lab-peer (West Europe).',
      'Virtual networks > Create : vnet-boutique, 10.1.0.0/16, subnet snet-web 10.1.1.0/24. Crée de même vnet-compta, 10.2.0.0/16, subnet snet-app 10.2.1.0/24.',
      'Virtual machines > Create : vm-web1 dans vnet-boutique/snet-web et vm-compta dans vnet-compta/snet-app (Ubuntu, taille B1s, authentification par mot de passe, Public IP = None ; ports entrants : None).',
      'vnet-boutique > Peerings > Add. Local virtual network summary (côté vnet-boutique) : Peering link name = boutique-vers-compta. Remote virtual network summary (côté vnet-compta) : Peering link name = compta-vers-boutique ; choisis vnet-compta comme réseau distant. Laisse « Allow access » coché et Create (le portail crée les deux liens).',
      'Regarde la colonne Peering status : Initiated quelques secondes, puis Connected.',
      'Pour tester sans IP publique : vm-web1 > Run command > RunShellScript, et lance ping -c 3 10.2.1.4. La réponse prouve que le chemin existe. Le NSG par défaut laisse passer le ping entre VNets reliés (règle AllowVnetInBound, leçon 3) ; ce qui le bloque souvent est le pare-feu de l’OS de la VM (surtout Windows).',
      'Crée un troisième VNet vnet-conflit en 10.1.5.0/24 puis tente un peering avec vnet-boutique : le portail refuse (plages qui se chevauchent).'
    ],
    cli: `# 1) Deux VNets aux plages différentes
az group create -n rg-lab-peer -l westeurope
az network vnet create -g rg-lab-peer -n vnet-boutique --address-prefixes 10.1.0.0/16 --subnet-name snet-web --subnet-prefixes 10.1.1.0/24
az network vnet create -g rg-lab-peer -n vnet-compta --address-prefixes 10.2.0.0/16 --subnet-name snet-app --subnet-prefixes 10.2.1.0/24
# 2) Premier lien : de la boutique vers la compta (statut Initiated)
az network vnet peering create -g rg-lab-peer -n boutique-vers-compta --vnet-name vnet-boutique --remote-vnet vnet-compta --allow-vnet-access
# 3) Second lien : de la compta vers la boutique (statut Connected)
az network vnet peering create -g rg-lab-peer -n compta-vers-boutique --vnet-name vnet-compta --remote-vnet vnet-boutique --allow-vnet-access
# 4) Lire le statut des liens
az network vnet peering list -g rg-lab-peer --vnet-name vnet-boutique -o table`,
    cleanup: 'az group delete -n rg-lab-peer --yes --no-wait',
    ref: ref.lab5
  },
  links: [
    { t: 'Microsoft Learn — Peering de réseaux virtuels', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-peering-overview' },
    { t: 'Microsoft Learn — Créer, modifier ou supprimer un peering', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-network-manage-peering' },
    { t: 'Microsoft Learn — Architecture hub-and-spoke', u: 'https://learn.microsoft.com/fr-fr/azure/architecture/networking/architecture/hub-spoke' }
  ],
  flashcards: [
    { q: 'Que fait un VNet peering ?', a: 'Relie deux VNets par IP privées sur le réseau de Microsoft, sans Internet.' },
    { q: 'Combien de liens faut-il créer pour un peering ?', a: 'Deux : un dans chaque VNet.' },
    { q: 'Statut quand un seul sens est créé ?', a: 'Initiated.' },
    { q: 'Statut quand les deux sens existent ?', a: 'Connected.' },
    { q: 'Le peering est-il transitif ?', a: 'Non : A-B et B-C ne donnent pas A-C.' },
    { q: 'Solution la plus simple pour joindre le VNet du voisin du voisin ?', a: 'Un peering direct entre les deux.' },
    { q: 'Peering régional ou global ?', a: 'Régional : même région. Global : régions différentes.' },
    { q: 'Contrainte d’adressage entre VNets reliés ?', a: 'Aucun chevauchement des espaces d’adresses.' },
    { q: 'Où coche-t-on Allow gateway transit ?', a: 'Sur le hub, qui possède la passerelle.' },
    { q: 'Où coche-t-on Use remote gateways ?', a: 'Sur le spoke qui emprunte la passerelle du hub.' },
    { q: 'À quoi sert Allow forwarded traffic ?', a: 'Accepter du trafic relayé par un pare-feu virtuel, non créé dans le VNet voisin.' },
    { q: 'Peering ou VPN VNet-to-VNet : le plus simple et le moins cher ?', a: 'Le peering ; le VPN seulement si le chiffrement IPsec est exigé.' }
  ]
};

module.exports = lesson('vn-02', base, [
  S('VNet1 est relié à VNet2 par peering, et VNet2 est relié à VNet3 par peering. Une VM de VNet1 doit joindre une VM de VNet3. Que fais-tu de plus simple ?', ['Rien : le peering est transitif', 'Créer un peering direct VNet1-VNet3', 'Déployer une passerelle VPN dans VNet2', 'Changer les adresses de VNet3'], 1, 'Le peering est non transitif : VNet1 n’apprend jamais la plage de VNet3. La solution la plus simple est un peering direct VNet1-VNet3. Une passerelle VPN fonctionnerait mais coûte et complique inutilement ; les adresses ne sont pas en cause.'),
  S('Tu crées un peering de vnet-boutique vers vnet-compta, sans créer le lien inverse. Quel est le statut ?', ['Connected', 'Initiated', 'Disconnected', 'Failed'], 1, 'Un peering est fait de deux liens. Un seul créé = Initiated : le trafic ne passe pas. Connected demande les deux liens. Disconnected apparaît quand l’un des deux liens a été supprimé après coup.'),
  S('VNet1 a l’espace 10.0.0.0/16 (East US) et VNet2 a l’espace 10.0.0.0/24 (West Europe). Tu dois les relier. Que fais-tu ?', ['Un peering global', 'Un peering régional', 'Changer l’adressage de l’un des VNets, puis les relier', 'Ajouter un NSG'], 2, 'Les deux espaces se chevauchent : 10.0.0.0/24 est inclus dans 10.0.0.0/16. Aucun peering n’est possible, régional ou global. Il faut d’abord changer l’adressage d’un VNet. Un NSG filtre le trafic, il ne résout pas un chevauchement.'),
  S('Le hub possède une passerelle VPN vers le bureau. Tu veux que les spokes l’utilisent. Que configures-tu ?', ['Use remote gateways sur le hub', 'Allow gateway transit sur le hub et Use remote gateways sur les spokes', 'Allow forwarded traffic sur le hub seulement', 'Une passerelle VPN dans chaque spoke'], 1, 'Le propriétaire de la passerelle l’autorise (Allow gateway transit sur le hub), les emprunteurs l’utilisent (Use remote gateways sur chaque spoke). Inverser les deux ne fonctionne pas. Allow forwarded traffic concerne le trafic relayé par un pare-feu virtuel, pas le partage de passerelle. Une passerelle par spoke est inutilement coûteuse.'),
  M('Quelles deux affirmations sur le peering sont vraies ? (Choisis 2 réponses)', ['Il peut relier des VNets de tenants différents', 'Il est transitif', 'Le trafic entre pairs est facturé', 'Il chiffre le trafic en IPsec'], [0, 2], 'Le peering fonctionne entre tenants différents (avec les permissions des deux côtés) et le trafic est facturé au gigaoctet. Il n’est pas transitif, et il passe sur le réseau de Microsoft sans tunnel IPsec : c’est le VPN qui chiffre en IPsec.'),
  S('Des spokes doivent communiquer via un pare-feu virtuel placé dans le hub, qui relaie leur trafic. Quel réglage du peering est indispensable sur le lien du VNet qui reçoit le trafic relayé ?', ['Allow forwarded traffic', 'Allow gateway transit', 'Use remote gateways', 'Allow virtual network access désactivé'], 0, 'Le paquet relayé par le pare-feu n’a pas été créé dans le VNet voisin : il faut Allow forwarded traffic. Allow gateway transit et Use remote gateways concernent le partage d’une passerelle VPN. Désactiver l’accès au VNet couperait la communication.'),
  Y('Your company has vnet-boutique and vnet-compta, peered (statut Connected). Évalue chaque énoncé.', ['Le peering fonctionne entre deux abonnements différents', 'Une VM de vnet-boutique peut joindre vnet-stock, qui est relié seulement à vnet-compta', 'Un VPN VNet-to-VNet est moins cher qu’un peering'], [true, false, false], 'Premier énoncé : vrai, avec les permissions adéquates. Deuxième : faux, le peering est non transitif. Troisième : faux, le VPN ajoute des heures de passerelle ; le peering est la solution la moins chère.'),
  S('Tu dois relier deux VNets en exigeant un chiffrement IPsec. Que choisis-tu ?', ['Peering régional', 'Peering global', 'VPN VNet-to-VNet avec deux passerelles', 'Un seul lien de peering'], 2, 'Le chiffrement IPsec est la raison de choisir le VPN. Le peering n’ajoute pas de tunnel IPsec, qu’il soit régional ou global.'),
  O('Place dans l’ordre les étapes pour relier vnet-boutique et vnet-compta.', ['Vérifier que les deux plages ne se chevauchent pas', 'Créer le lien boutique-vers-compta (statut Initiated)', 'Créer le lien compta-vers-boutique', 'Constater le statut Connected et tester une communication'], 'On vérifie d’abord les plages (sinon le peering est refusé). Puis on crée un premier lien (Initiated), puis le second ; les deux liens existant, le statut passe à Connected et on peut tester.')
]);

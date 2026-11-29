const { svg, R, T, L, S, M, Y, O, lesson, ref, rec, retain, tr, sec } = require('./vna-lib');

// S1 : routes système + 5 paquets
const s1 = svg(680, 330, 'Les routes système d’un subnet de vnet-boutique et cinq paquets',
  T('tb', 20, 22, 'Routes du subnet snet-web') +
  R('ok', 20, 34, 330, 28) + T('ts', 30, 53, '10.1.0.0/16        → Virtual network') +
  R('box2', 20, 66, 330, 28) + T('ts', 30, 85, '10.0.0.0/16        → VNet peering (vers le hub)') +
  R('box2', 20, 98, 330, 28) + T('ts', 30, 117, '192.168.10.0/24    → Virtual network gateway') +
  R('box', 20, 130, 330, 28) + T('ts', 30, 149, '0.0.0.0/0          → Internet') +
  R('ko', 20, 162, 330, 28) + T('ts', 30, 181, '10.0.0.0/8         → None') +
  R('ko', 20, 194, 330, 28) + T('ts', 30, 213, '172.16.0.0/12      → None') +
  R('ko', 20, 226, 330, 28) + T('ts', 30, 245, '192.168.0.0/16     → None') +
  R('ko', 20, 258, 330, 28) + T('ts', 30, 277, '100.64.0.0/10      → None') +
  T('tb', 380, 22, 'Paquets envoyés par vm-web1') +
  R('box', 380, 34, 280, 40) + T('ts', 390, 52, 'vers 10.1.2.10 : le /16 est le plus long') + T('ts', 390, 66, '→ Virtual network (reste dans le VNet)') +
  R('box', 380, 80, 280, 40) + T('ts', 390, 98, 'vers 10.0.2.4 : le /16 du hub') + T('ts', 390, 112, '→ VNet peering') +
  R('box', 380, 126, 280, 40) + T('ts', 390, 144, 'vers 192.168.10.5 : le /24 du bureau') + T('ts', 390, 158, '→ Virtual network gateway') +
  R('box', 380, 172, 280, 40) + T('ts', 390, 190, 'vers 8.8.8.8 : seule la route /0 convient') + T('ts', 390, 204, '→ Internet') +
  R('ko', 380, 218, 280, 40) + T('ts', 390, 236, 'vers 10.7.7.7 : le /8 « None » est le plus long') + T('ts', 390, 250, '→ None : paquet abandonné') +
  T('ts', 20, 314, 'Pour chaque paquet, on garde parmi les routes qui le contiennent celle au préfixe le plus long.'));

// S2 : UDR via NVA
const s2 = svg(680, 340, 'Forcer la sortie de vm-web1 à passer par le pare-feu virtuel vm-nva',
  R('net', 20, 24, 220, 160) + T('tb', 34, 48, 'vnet-boutique 10.1.0.0/16') +
  R('box', 36, 70, 188, 52) + T('t tc', 130, 92, 'vm-web1') + T('tm tc', 130, 112, '10.1.1.4') +
  T('ts', 34, 146, 'rt-boutique (sur snet-web) :') + T('ts', 34, 166, '0.0.0.0/0 → 10.0.2.4') +
  R('net', 290, 24, 200, 160) + T('tb', 304, 48, 'vnet-hub 10.0.0.0/16') +
  R('ok', 306, 70, 168, 52) + T('t tc', 390, 92, 'vm-nva') + T('tm tc', 390, 112, '10.0.2.4') +
  T('ts', 304, 146, 'IP forwarding : activé') + T('ts', 304, 166, 'dans Azure ET dans l’OS') +
  R('box2', 540, 70, 120, 52) + T('tb tc', 600, 92, 'Internet') + T('tm tc', 600, 112, '8.8.8.8') +
  L('arrow', 224, 90, 306, 90, true) + T('ts tc', 265, 82, '1') +
  L('arrow', 474, 90, 540, 90, true) + T('ts tc', 507, 82, '2') +
  T('ts', 20, 216, '1 : la route 0.0.0.0/0 de l’UDR remplace la route système : prochain saut = vm-nva (10.0.2.4).') +
  T('ts', 20, 238, '    Le paquet traverse le peering (la route 10.0.0.0/16 couvre 10.0.2.4).') +
  T('ts', 20, 260, '2 : vm-nva reçoit un paquet dont la destination n’est pas elle : il faut l’IP forwarding.') +
  T('ts', 20, 282, '    Elle l’inspecte puis l’envoie sur Internet (en changeant la source par la sienne).') +
  T('ts', 20, 304, 'Le retour revient à vm-nva (c’est elle qui est vue comme expéditeur) puis à vm-web1.'));

// S3 : sélection de la route
const s3 = svg(680, 280, 'Comment Azure choisit la route : préfixe le plus long, puis UDR avant BGP avant système',
  R('box2', 20, 24, 190, 90) + T('tb tc', 115, 48, 'Étape 1') + T('ts tc', 115, 70, 'Quelles routes contiennent') + T('ts tc', 115, 88, 'l’adresse de destination ?') +
  R('net', 245, 24, 190, 90) + T('tb tc', 340, 48, 'Étape 2') + T('ts tc', 340, 70, 'On garde le préfixe') + T('ts tc', 340, 88, 'le plus long (/24 > /16 > /0)') +
  R('warn', 470, 24, 190, 90) + T('tb tc', 565, 48, 'Étape 3 (égalité)') + T('ts tc', 565, 70, 'UDR, puis BGP,') + T('ts tc', 565, 88, 'puis route système') +
  L('arrow', 210, 69, 245, 69, true) + L('arrow', 435, 69, 470, 69, true) +
  T('tb', 20, 150, 'Exemple : vm-web1 envoie un paquet à 10.1.2.10') +
  T('ts', 20, 174, 'Routes qui le contiennent : 10.1.0.0/16 (système), 10.0.0.0/8 (système, None), 0.0.0.0/0 (UDR → vm-nva).') +
  T('ts', 20, 196, 'Le plus long préfixe est le /16 : le paquet reste dans le VNet, il ne va pas chez vm-nva.') +
  T('ts', 20, 226, 'Autre exemple : une UDR 10.2.0.0/16 → None et la route de peering 10.2.0.0/16 coexistent.') +
  T('ts', 20, 248, 'Même préfixe : l’UDR gagne sur la route système, le trafic vers 10.2.0.0/16 est abandonné.'));

const base = {
  title: 'Routage dans Azure : routes système et UDR', minutes: 40,
  hook: 'Jusqu’ici, aucun paquet n’a eu besoin de ton aide pour trouver son chemin : Azure pose seul des routes pour que les machines d’un VNet se parlent et sortent. Mais Atlantic veut un contrôle : que tout ce qui sort de la boutique passe d’abord par un pare-feu virtuel qui inspecte le trafic. Pour cela, tu vas lire les routes qu’Azure a déjà posées, puis écrire les tiennes.',
  objectives: [
    'Lire les routes système d’un subnet une par une',
    'Prévoir la route retenue (préfixe le plus long, puis UDR avant BGP avant système)',
    'Créer une table de routage (UDR) et forcer le trafic vers un pare-feu virtuel, avec IP forwarding',
    'Choisir le bon type de prochain saut (next hop) selon le cas',
    'Diagnostiquer avec Effective routes et Next hop'
  ],
  sections: [
    rec([
      'Une <strong>table de routage</strong> est une liste de lignes « pour aller vers ce préfixe (une plage d’adresses), envoie le paquet à ce <strong>prochain saut</strong> (<em>next hop</em>) ». Le <strong>routeur</strong> est la machine qui lit la table.',
      'Le <strong>longest prefix match</strong> : parmi les lignes qui contiennent l’adresse de destination, on choisit la plus précise (le préfixe le plus long : un <code>/24</code> est plus précis qu’un <code>/16</code>, qui est plus précis qu’un <code>/0</code>).',
      'La <strong>route par défaut</strong> <code>0.0.0.0/0</code> signifie « toutes les adresses » : c’est la route de dernier recours.',
      'Un <strong>NVA</strong> (Network Virtual Appliance) est une VM qui joue le rôle d’un équipement réseau (pare-feu, routeur). Une <strong>UDR</strong> (User-Defined Route) est une route que tu écris toi-même.',
      'Le <strong>peering</strong> relie deux VNets (non transitif) ; un VNet peut aussi être relié au bureau par une <strong>passerelle VPN</strong> (<em>Virtual network gateway</em>).'
    ]),
    sec('Le problème : qui a écrit ces routes ?', `<p>Tu n’as jamais créé de route, et pourtant <code>vm-web1</code> joint <code>vm-sql</code> et sort sur Internet (avec un NAT Gateway). C’est Azure qui a ajouté des <strong>routes système</strong> à chaque subnet. Le jour où tu veux changer un chemin, il faut savoir ce que tu remplaces.</p>
<p><strong>L’image.</strong> Les panneaux indicateurs d’un immeuble : « étage voisin par ici », « sortie par là », « interdit au-delà ». Azure en pose déjà ; tu peux en ajouter. L’analogie s’arrête là : le panneau n’est pas lu par une personne mais par le réseau à chaque paquet.</p>
<p><strong>Définition.</strong> <strong>Une route Azure associe un préfixe d’adresses à un type de prochain saut. Elle est lue par chaque subnet à chaque paquet qui sort d’une VM.</strong></p>`),
    sec('Les routes système, une par une', `<p>Pour un subnet de <code>vnet-boutique</code> (<code>10.1.0.0/16</code>) relié au hub par peering et au bureau par la passerelle VPN du hub (leçon 2). <strong>Comment lire :</strong> « la première ligne dit que pour toute adresse de <code>10.1.0.0/16</code> le prochain saut est le VNet lui-même ».</p>
<table><thead><tr><th>Préfixe</th><th>Prochain saut</th><th>Pourquoi cette route existe</th></tr></thead><tbody>
<tr><td><code>10.1.0.0/16</code></td><td>Virtual network</td><td>Les machines du VNet se joignent directement.</td></tr>
<tr><td><code>10.0.0.0/16</code></td><td>VNet peering</td><td>Ajoutée par le peering avec le hub.</td></tr>
<tr><td><code>192.168.10.0/24</code></td><td>Virtual network gateway</td><td>Apprise de la passerelle VPN (voir BGP plus bas) : le bureau.</td></tr>
<tr><td><code>0.0.0.0/0</code></td><td>Internet</td><td>Tout le reste sort vers Internet.</td></tr>
<tr><td><code>10.0.0.0/8</code></td><td>None</td><td>Plage privée : ne doit jamais aller sur Internet, le paquet est abandonné.</td></tr>
<tr><td><code>172.16.0.0/12</code></td><td>None</td><td>Idem (autre plage privée).</td></tr>
<tr><td><code>192.168.0.0/16</code></td><td>None</td><td>Idem (troisième plage privée).</td></tr>
<tr><td><code>100.64.0.0/10</code></td><td>None</td><td>Plage réservée aux opérateurs télécom, jamais routée sur Internet.</td></tr>
</tbody></table>
<p>Quatre routes « None » existent donc pour empêcher des adresses privées inconnues de fuiter vers Internet. Mais attention : <code>10.1.0.0/16</code> est <em>plus précis</em> que <code>10.0.0.0/8</code>, donc le trafic du VNet n’est pas abandonné (longest prefix match).</p>
<p><strong>Exemple déroulé : quatre paquets de <code>vm-web1</code>.</strong></p>
<ol>
<li>Vers <code>10.1.2.10</code> (<code>vm-sql</code>) : les routes qui le contiennent sont <code>10.1.0.0/16</code>, <code>10.0.0.0/8</code> et <code>0.0.0.0/0</code>. Le <code>/16</code> est le plus long : <strong>Virtual network</strong>.</li>
<li>Vers <code>8.8.8.8</code> (Internet) : aucune route privée ne le contient, seule <code>0.0.0.0/0</code> convient : <strong>Internet</strong>.</li>
<li>Vers <code>10.7.7.7</code> (une adresse privée que personne n’utilise) : il est dans <code>10.0.0.0/8</code> et dans <code>0.0.0.0/0</code> ; le <code>/8</code> est plus long : <strong>None</strong>, le paquet est abandonné.</li>
<li>Vers <code>192.168.10.5</code> (le bureau) : <code>192.168.10.0/24</code> (<code>/24</code>) bat <code>192.168.0.0/16</code> (<code>/16</code>, None) : <strong>Virtual network gateway</strong>.</li>
</ol>`),
    { h: 'Schéma : routes système et paquets', svg: s1, caption: 'Lecture : à gauche, la table de routes du subnet (vert : le VNet ; rouge : None). À droite, cinq paquets et la route retenue pour chacun : le plus long préfixe gagne.' },
    tr('Pourquoi un paquet vers <code>10.1.3.9</code> (une adresse libre de <code>vnet-boutique</code>) n’est-il pas abandonné par la route <code>10.0.0.0/8 → None</code> ?', `<p>Parce que <code>10.1.3.9</code> est dans <code>10.1.0.0/16</code> (route Virtual network) <strong>et</strong> dans <code>10.0.0.0/8</code> (None). Le <code>/16</code> est plus long donc plus précis : il l’emporte. Le paquet reste dans le VNet (et s’il n’y a personne à cette adresse, il se perd, mais ce n’est pas une affaire de route).</p>`),
    sec('Routes apprises par BGP', `<p>La route du bureau (<code>192.168.10.0/24</code>) n’a pas été saisie à la main. La passerelle VPN la connaît par <strong>BGP</strong> : un protocole par lequel un routeur annonce à un autre « voici les réseaux que je sais atteindre ». Azure ajoute ces routes aux subnets. Tu retiens : <em>routes BGP = apprises automatiquement d’une passerelle</em>.</p>`),
    sec('Les UDR : écrire tes propres routes', `<p><strong>Le problème.</strong> Atlantic veut que tout ce qui sort de la boutique passe d’abord par un pare-feu pour inspection. La route système <code>0.0.0.0/0 → Internet</code> envoie le trafic directement dehors. On ne la supprime pas : on écrit une UDR de même préfixe, qui l’emporte.</p>
<p><strong>Définition.</strong> <strong>Une UDR (User-Defined Route) est une route que tu écris. Elle se range dans une <em>route table</em> (ressource Azure) que tu associes à un ou plusieurs subnets (pas à une NIC) ; un subnet n’a qu’une route table.</strong> Chaque ligne a : un nom, un préfixe, un <em>next hop type</em> et, selon le type, une adresse de prochain saut.</p>
<p><strong>Les types de prochain saut, chacun avec un cas :</strong></p>
<table><thead><tr><th>Next hop type</th><th>Ce que ça veut dire</th><th>Cas dans Atlantic</th></tr></thead><tbody>
<tr><td><strong>Virtual appliance</strong></td><td>Envoyer à une VM réseau (NVA) ou à Azure Firewall, par son IP privée.</td><td><code>0.0.0.0/0</code> → <code>10.0.2.4</code> : tout passe par le pare-feu virtuel.</td></tr>
<tr><td><strong>Virtual network gateway</strong></td><td>Envoyer à la passerelle VPN ou ExpressRoute (liaison privée dédiée vers Azure, sans passer par Internet).</td><td><code>0.0.0.0/0</code> → passerelle : tout le trafic Internet repasse par le bureau (<em>forced tunneling</em>, pour que l’inspection se fasse au bureau).</td></tr>
<tr><td><strong>Virtual network</strong></td><td>Garder le paquet dans le VNet.</td><td>Une UDR large envoie <code>10.1.0.0/16</code> au pare-feu, mais <code>10.1.1.0/24</code> → Virtual network laisse passer <code>snet-web</code> directement.</td></tr>
<tr><td><strong>Internet</strong></td><td>Sortir directement.</td><td>Même avec <code>0.0.0.0/0</code> → pare-feu, le service de visio <code>192.0.2.0/24</code> (adresse fictive d’exemple) sort direct pour ne pas être ralenti.</td></tr>
<tr><td><strong>None</strong></td><td>Jeter le paquet.</td><td><code>10.2.0.0/16</code> → None sur <code>snet-web</code> : le web ne peut pas joindre la compta.</td></tr>
</tbody></table>
<p>Quelle route est retenue en cas d’égalité de préfixe ? <span class='hl'>UDR, puis route BGP, puis route système.</span> Exemple : le peering ajoute une route système <code>10.2.0.0/16</code> ; ton UDR <code>10.2.0.0/16 → None</code> a le même préfixe : l’UDR gagne, le trafic est abandonné.</p>`),
    { h: 'Schéma : comment la route est choisie', svg: s3, caption: 'Lecture : de gauche à droite, les trois étapes du choix. En dessous, deux exemples : le premier se règle à l’étape 2 (préfixe), le second à l’étape 3 (égalité).' },
    tr('Une table contient <code>0.0.0.0/0 → pare-feu</code> (UDR). Où va un paquet vers <code>10.1.2.10</code>, dans le même VNet ? Et un paquet vers <code>8.8.8.8</code> ?', `<p>Vers <code>10.1.2.10</code> : la route système <code>10.1.0.0/16</code> est plus précise que le <code>/0</code> de l’UDR : le paquet <strong>reste dans le VNet</strong>, il ne passe pas par le pare-feu. Vers <code>8.8.8.8</code> : seules les deux routes <code>0.0.0.0/0</code> conviennent (système et UDR), même préfixe, l’UDR gagne : le paquet va au <strong>pare-feu</strong>.</p>`),
    sec('Exemple complet : forcer la sortie par un pare-feu virtuel', `<p><strong>Objectif.</strong> Tout le trafic de <code>snet-web</code> (<code>10.1.1.0/24</code>) vers Internet passe par <code>vm-nva</code> (<code>10.0.2.4</code>, dans <code>vnet-hub</code>).</p>
<p><strong>Mise en place.</strong></p>
<ol>
<li>Créer la route table <code>rt-boutique</code>.</li>
<li>Y ajouter la route <code>to-internet</code> : préfixe <code>0.0.0.0/0</code>, next hop type <strong>Virtual appliance</strong>, adresse <code>10.0.2.4</code>.</li>
<li>Associer <code>rt-boutique</code> au subnet <code>snet-web</code>.</li>
<li>Sur la NIC de <code>vm-nva</code>, activer <strong>IP forwarding</strong> (voir plus bas), et aussi dans le système d’exploitation (sous Linux, <code>net.ipv4.ip_forward=1</code>).</li>
<li>Pour cette sortie vers Internet, <em>Allow forwarded traffic</em> (leçon 2) n’est pas nécessaire : le paquet part de <code>vm-web1</code> elle-même. Il le devient si le pare-feu relaie vers un autre spoke : par exemple de la boutique vers la compta, on le coche sur le lien <code>compta-vers-hub</code> (côté compta, qui reçoit le trafic relayé).</li>
</ol>
<p><strong>Le chemin du paquet, étape par étape.</strong> <code>vm-web1</code> (<code>10.1.1.4</code>) envoie un paquet à <code>8.8.8.8</code>.</p>
<ol>
<li>Les routes qui contiennent <code>8.8.8.8</code> : la route système <code>0.0.0.0/0 → Internet</code> et ton UDR <code>0.0.0.0/0 → 10.0.2.4</code>. Même préfixe : <strong>l’UDR gagne</strong>.</li>
<li>Prochain saut : <code>10.0.2.4</code>. Pour l’atteindre, Azure consulte de nouveau la table : <code>10.0.2.4</code> est dans <code>10.0.0.0/16</code> (route de peering), le paquet part vers le hub.</li>
<li>Le paquet arrive à la NIC de <code>vm-nva</code>. Sa destination est <code>8.8.8.8</code>, pas <code>10.0.2.4</code>. C’est ici que l’<strong>IP forwarding</strong> intervient (ci-dessous).</li>
<li><code>vm-nva</code> inspecte le paquet, remplace la source par sa propre adresse (comme un NAT) et l’envoie sur Internet. Le retour arrive chez <code>vm-nva</code> puis repart vers <code>vm-web1</code>.</li>
</ol>
<p><strong>IP forwarding.</strong> Par défaut, Azure jette tout paquet qui arrive à une NIC si l’adresse de destination n’est pas la sienne : une VM ne doit recevoir que ce qui lui est adressé. Un pare-feu virtuel est justement un <em>relais</em> : il reçoit des paquets qui ne lui sont pas destinés. Analogie : un facteur qui livre ses propres lettres, ou un centre de tri qui fait suivre celles des autres. <strong>L’IP forwarding est l’option de la NIC qui dit « j’ai le droit de recevoir et d’émettre des paquets qui ne me sont pas destinés ».</strong> Il faut l’activer <strong>dans Azure (NIC)</strong> et <strong>dans l’OS</strong> de la VM.</p>
<p><strong>Azure Firewall</strong> (le pare-feu managé d’Azure, qui vit dans un subnet nommé <code>AzureFirewallSubnet</code>) évite ce réglage : tu n’as pas de VM à configurer. La route est la même, avec son IP privée comme prochain saut.</p>`),
    { h: 'Schéma : le chemin via le pare-feu virtuel', svg: s2, caption: 'Lecture : de gauche à droite, vm-web1, puis vm-nva dans le hub, puis Internet. Les chiffres 1 et 2 renvoient aux explications sous le schéma.' },
    { callout: 'trap', html: 'Piège d’examen : l’UDR et le NVA sont corrects mais le trafic n’arrive pas ? Cause classique : <strong>IP forwarding non activé</strong> sur la NIC du NVA (ou dans son OS), ou un NSG qui bloque. Autre piège : ne mets pas la même UDR <code>0.0.0.0/0 → vm-nva</code> sur le subnet du NVA lui-même : le paquet reviendrait à vm-nva en boucle.' },
    tr('Le trafic de <code>snet-web</code> n’arrive pas à Internet après la mise en place de l’UDR vers <code>10.0.2.4</code>. Cite trois points à vérifier.', `<p>(1) <strong>IP forwarding</strong> activé sur la NIC de <code>vm-nva</code> <em>et</em> dans son système d’exploitation ; sinon la NIC jette les paquets non destinés à elle. (2) La route table est bien <strong>associée au subnet</strong> <code>snet-web</code>. (3) Aucun <strong>NSG</strong> ne bloque le trafic vers ou depuis le NVA, et le peering accepte le trafic relayé (<em>Allow forwarded traffic</em>).</p>`),
    sec('Forced tunneling et propagation des routes', `<ul>
<li><strong>Forced tunneling</strong> : une UDR <code>0.0.0.0/0</code> avec le next hop <em>Virtual network gateway</em> renvoie tout le trafic Internet vers le bureau, qui l’inspecte avant de sortir. C’est le cas « Virtual network gateway » du tableau ci-dessus.</li>
<li><strong>Propagate gateway routes</strong> est une option de la route table. Si tu la désactives (<em>Disable BGP route propagation</em>), les routes apprises par BGP de la passerelle ne sont plus ajoutées au subnet.</li>
</ul>`),
    sec('Diagnostiquer : Effective routes et Next hop', `<ul>
<li><strong>Effective routes</strong> (sur une NIC) : la table finale vue par la VM, fusion des routes système, BGP et UDR. Portail : NIC &gt; Effective routes. CLI : <code>az network nic show-effective-route-table</code>. La colonne « Source » indique Default (système), User (UDR) ou Virtual network gateway (BGP).</li>
<li><strong>Next hop</strong> (Network Watcher) : tu donnes la VM, l’IP source et l’IP destination ; l’outil répond par le <strong>type de prochain saut</strong> et la table qui l’a décidé. CLI : <code>az network watcher show-next-hop</code>.</li>
</ul>
<p>Ordre de diagnostic réseau : <strong>NSG</strong> (IP flow verify, leçon 3) puis <strong>routes</strong> (next hop) puis <strong>DNS</strong> (leçon 5).</p>`),
    { callout: 'aws', html: 'Côté AWS : la route table est associée au subnet aussi, mais tu dois écrire la route vers l’Internet Gateway ou le NAT Gateway. Azure fournit les routes système, donc pas d’Internet Gateway. Pour un pare-feu virtuel, AWS demande de désactiver « Source/Destination check » ; Azure demande d’activer IP forwarding.' },
    retain([
      'Azure pose des routes système (VNet, peering, passerelle, <code>0.0.0.0/0 → Internet</code>, plages privées → None) : tu n’écris rien pour que ça marche.',
      'Choix de la route : d’abord le préfixe le plus long ; à préfixe égal, UDR puis BGP puis système.',
      'Une UDR se range dans une route table associée à un ou plusieurs subnets (jamais à une NIC).',
      'Next hop types : Virtual appliance (pare-feu), Virtual network gateway (forced tunneling), Virtual network, Internet, None (bloquer).',
      'Un NVA VM exige IP forwarding sur la NIC (dans Azure) et dans l’OS, sinon les paquets non destinés à elle sont jetés.',
      'Une UDR <code>0.0.0.0/0</code> n’affecte pas le trafic interne du VNet : le <code>/16</code> du VNet est plus précis.',
      'Diagnostic : Effective routes (la table finale) et Next hop (le prochain saut pour un flux).'
    ])
  ],
  awsBridge: 'Route table AWS → route table (UDR) Azure, associée au subnet. Mais Azure part avec des routes système déjà posées (pas d’Internet Gateway à déclarer). Le longest prefix match est commun. Pour un appliance de sécurité, AWS demande de désactiver Source/Dest check ; Azure demande d’activer IP forwarding sur la NIC.',
  keyPoints: [
    'Routes système : VNet, peering, passerelle (BGP), 0.0.0.0/0 vers Internet, plages privées vers None.',
    'Route retenue : préfixe le plus long, puis UDR > BGP > système à préfixe égal.',
    'Une route table s’associe à un ou plusieurs subnets (pas à une NIC) ; un subnet n’en a qu’une.',
    'Next hop types : Virtual appliance, Virtual network gateway, Virtual network, Internet, None.',
    'Forcer via un NVA : UDR 0.0.0.0/0 → Virtual appliance + IP forwarding (NIC et OS) ; Azure Firewall évite ce réglage.',
    'Forced tunneling : 0.0.0.0/0 → Virtual network gateway.',
    'Diagnostic : Effective routes (NIC) et Next hop (Network Watcher).'
  ],
  glossary: [
    { term: 'Route système', def: 'Route ajoutée automatiquement par Azure à chaque subnet (VNet, Internet, None, peering, passerelle).' },
    { term: 'UDR (User-Defined Route)', def: 'Route écrite par toi dans une route table associée à un subnet.' },
    { term: 'Route table', def: 'Ressource Azure qui contient des UDR et s’associe à un ou plusieurs subnets.' },
    { term: 'Next hop (prochain saut)', def: 'Là où Azure envoie le paquet : Virtual appliance, Virtual network gateway, Virtual network, Internet ou None.' },
    { term: 'Longest prefix match', def: 'Parmi les routes qui contiennent l’adresse, on choisit celle au préfixe le plus long (le plus précis).' },
    { term: 'BGP', def: 'Protocole par lequel un routeur annonce à un autre les réseaux qu’il sait atteindre ; la passerelle VPN l’utilise pour apprendre les routes du bureau.' },
    { term: 'NVA (Network Virtual Appliance)', def: 'VM qui joue le rôle d’un équipement réseau (pare-feu, routeur).' },
    { term: 'IP forwarding', def: 'Option de la NIC (et de l’OS) qui autorise la VM à relayer des paquets qui ne lui sont pas destinés.' },
    { term: 'Azure Firewall', def: 'Pare-feu managé d’Azure, placé dans le subnet AzureFirewallSubnet.' },
    { term: 'Forced tunneling', def: 'UDR 0.0.0.0/0 vers la passerelle VPN pour renvoyer tout le trafic Internet vers le bureau.' },
    { term: 'Propagate gateway routes', def: 'Option de la route table : ajouter ou non au subnet les routes apprises par BGP.' },
    { term: 'Effective routes', def: 'Table finale de routes (système, BGP, UDR) vue par une NIC.' },
    { term: 'Next hop (outil)', def: 'Outil de Network Watcher qui donne le prochain saut d’un flux.' }
  ],
  lab: {
    title: 'Forcer le trafic de vm-web1 à passer par vm-nva',
    goal: 'Créer trois subnets et trois VM, activer IP forwarding sur vm-nva, écrire une UDR, et vérifier le chemin avec traceroute, Next hop et Effective routes.',
    cost: 'Environ 0,15 € (trois VM B1s supprimées dans l’heure)',
    steps: [
      'Portail : crée rg-lab-route et un VNet vnet-lab (10.0.0.0/16) avec trois subnets : snet-a 10.0.1.0/24, snet-b 10.0.2.0/24 et snet-nva 10.0.3.0/24.',
      'Crée trois VM Ubuntu B1s sans IP publique : vm-a dans snet-a, vm-b dans snet-b et vm-nva dans snet-nva. Note leurs IP privées (ex. 10.0.1.4, 10.0.2.4, 10.0.3.4).',
      'vm-nva > Networking > clique le nom de la NIC > IP configurations > coche « Enable IP forwarding » > Save.',
      'Dans l’OS de vm-nva (Connect > Bastion, ou Run command) : sudo sysctl -w net.ipv4.ip_forward=1.',
      'Route tables > Create : rt-a (même région). rt-a > Routes > Add : nom a-vers-b, Destination = IP addresses, 10.0.2.0/24, Next hop type = Virtual appliance, Next hop address = IP de vm-nva (ex. 10.0.3.4).',
      'rt-a > Subnets > Associate : vnet-lab / snet-a.',
      'Network Watcher > Next hop : VM = vm-a, Source IP = 10.0.1.4, Destination IP = 10.0.2.4. Le résultat doit montrer Virtual appliance et l’IP de vm-nva.',
      'vm-a > Networking > NIC > Effective routes : retrouve la route User a-vers-b et les routes Default du VNet.'
    ],
    cli: `# 0) Le VNet et ses trois subnets
az group create -n rg-lab-route -l westeurope
az network vnet create -g rg-lab-route -n vnet-lab --address-prefixes 10.0.0.0/16 --subnet-name snet-a --subnet-prefixes 10.0.1.0/24
az network vnet subnet create -g rg-lab-route --vnet-name vnet-lab -n snet-b --address-prefixes 10.0.2.0/24
az network vnet subnet create -g rg-lab-route --vnet-name vnet-lab -n snet-nva --address-prefixes 10.0.3.0/24
# 1b) Prérequis : les trois VM sans IP publique (leurs NIC s'appelleront vm-aVMNic, vm-bVMNic, vm-nvaVMNic)
az vm create -g rg-lab-route -n vm-a --image Ubuntu2204 --size Standard_B1s --vnet-name vnet-lab --subnet snet-a --public-ip-address "" --nsg "" --admin-username azureuser --generate-ssh-keys
az vm create -g rg-lab-route -n vm-b --image Ubuntu2204 --size Standard_B1s --vnet-name vnet-lab --subnet snet-b --public-ip-address "" --nsg "" --admin-username azureuser --generate-ssh-keys
az vm create -g rg-lab-route -n vm-nva --image Ubuntu2204 --size Standard_B1s --vnet-name vnet-lab --subnet snet-nva --public-ip-address "" --nsg "" --admin-username azureuser --generate-ssh-keys
# 2) La route table et la route UDR : vers snet-b, passer par vm-nva (10.0.3.4)
az network route-table create -g rg-lab-route -n rt-a
az network route-table route create -g rg-lab-route --route-table-name rt-a -n a-vers-b --address-prefix 10.0.2.0/24 --next-hop-type VirtualAppliance --next-hop-ip-address 10.0.3.4
# 3) Associer la route table au subnet snet-a (pas à une NIC)
az network vnet subnet update -g rg-lab-route --vnet-name vnet-lab -n snet-a --route-table rt-a
# 4) IP forwarding sur la NIC du NVA (à faire aussi dans l'OS)
az network nic update -g rg-lab-route -n vm-nvaVMNic --ip-forwarding true
# 5) Diagnostic : prochain saut puis routes effectives
az network watcher show-next-hop -g rg-lab-route --vm vm-a --source-ip 10.0.1.4 --dest-ip 10.0.2.4
az network nic show-effective-route-table -g rg-lab-route -n vm-aVMNic -o table`,
    cleanup: 'az group delete -n rg-lab-route --yes --no-wait',
    ref: ref.lab5
  },
  links: [
    { t: 'Microsoft Learn — Routage du trafic de réseau virtuel', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-udr-overview' },
    { t: 'Microsoft Learn — Créer, modifier ou supprimer une table de routage', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/manage-route-table' },
    { t: 'Microsoft Learn — Next hop (Network Watcher)', u: 'https://learn.microsoft.com/fr-fr/azure/network-watcher/next-hop-overview' }
  ],
  flashcards: [
    { q: 'Quelle est la route système vers Internet ?', a: '0.0.0.0/0 avec le prochain saut Internet.' },
    { q: 'À quoi s’associe une route table ?', a: 'À un ou plusieurs subnets ; jamais à une NIC.' },
    { q: 'Première règle de choix entre deux routes ?', a: 'Le préfixe le plus long (le plus précis).' },
    { q: 'À préfixe égal, quel ordre ?', a: 'UDR, puis BGP, puis route système.' },
    { q: 'Que font les routes système 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10 ?', a: 'Next hop None : le trafic est abandonné (sauf s’il est dans le VNet).' },
    { q: 'Next hop type pour envoyer vers un pare-feu virtuel ?', a: 'Virtual appliance, avec son IP privée.' },
    { q: 'Next hop type pour bloquer un trafic ?', a: 'None.' },
    { q: 'Pourquoi activer IP forwarding sur un NVA ?', a: 'Sinon la NIC jette les paquets dont la destination n’est pas elle.' },
    { q: 'Où active-t-on IP forwarding ?', a: 'Sur la NIC dans Azure, et dans l’OS de la VM.' },
    { q: 'Forced tunneling : route et prochain saut ?', a: '0.0.0.0/0 vers Virtual network gateway.' },
    { q: 'Outil pour voir la table finale d’une VM ?', a: 'Effective routes de la NIC.' },
    { q: 'Outil pour connaître le prochain saut d’un flux ?', a: 'Next hop de Network Watcher.' }
  ]
};

module.exports = lesson('vn-04', base, [
  S('Un subnet de vnet-boutique (10.1.0.0/16) a une UDR 0.0.0.0/0 vers un NVA. vm-web1 envoie un paquet à 10.1.2.10 (même VNet). Où va le paquet ?', ['Vers le NVA', 'Directement vers la VM de destination', 'Vers Internet', 'Il est abandonné'], 1, 'Deux routes contiennent 10.1.2.10 : la route système 10.1.0.0/16 (Virtual network) et l’UDR 0.0.0.0/0. Le préfixe /16 est plus long donc plus précis : il l’emporte, le paquet reste dans le VNet. Pour forcer le passage par le NVA, il faudrait une UDR avec un préfixe au moins aussi précis.'),
  S('Une route système, une route apprise par BGP et une UDR ont toutes le préfixe 10.2.0.0/16. Laquelle est retenue ?', ['La route système', 'La route BGP', 'L’UDR', 'Elles se partagent le trafic'], 2, 'À préfixe identique, l’ordre est UDR, puis BGP, puis route système. Le trafic n’est pas réparti : une seule route est choisie.'),
  S('Your company must send all outbound traffic from a spoke subnet to a firewall NVA VM in the hub. The UDR is created and associated, but traffic does not reach the Internet. What is most likely missing?', ['Activer IP forwarding sur la NIC du NVA', 'Créer une IP publique pour vm-web1', 'Utiliser le next hop None', 'Désactiver le peering'], 0, 'Sans IP forwarding, Azure jette les paquets qui arrivent à la NIC du NVA mais ne lui sont pas destinés. Une IP publique sur vm-web1 n’aide pas, None abandonnerait le trafic, et désactiver le peering couperait le chemin vers le hub.'),
  S('Tu veux renvoyer tout le trafic Internet de tes VM vers le bureau via la passerelle VPN, pour qu’il y soit inspecté. Quel next hop type utilises-tu pour 0.0.0.0/0 ?', ['Internet', 'Virtual appliance', 'Virtual network gateway', 'None'], 2, 'C’est le forced tunneling : 0.0.0.0/0 avec le next hop Virtual network gateway. Virtual appliance vise un NVA ou Azure Firewall, Internet sortirait directement, et None abandonnerait le trafic.'),
  M('Quels deux éléments sont des next hop types valides pour une UDR ? (Choisis 2 réponses)', ['Virtual appliance', 'NSG', 'None', 'Load Balancer rule'], [0, 2], 'Virtual appliance (pare-feu virtuel) et None (abandonner) sont des types de prochain saut. Un NSG filtre le trafic, il ne route pas, et une règle de Load Balancer n’est pas un prochain saut.'),
  S('Quel outil affiche le prochain saut d’un flux entre une VM et une adresse de destination ?', ['IP flow verify', 'Next hop', 'Un service tag', 'Un ASG'], 1, 'Next hop (Network Watcher) donne le type de prochain saut et la table qui l’a décidé. IP flow verify teste le filtrage NSG, pas le routage. Un service tag et un ASG servent à écrire des règles NSG.'),
  S('À quoi peut-on associer une route table ?', ['À une VM', 'À une NIC', 'À un subnet', 'À un Resource Group'], 2, 'Une route table s’associe à un ou plusieurs subnets, et un subnet n’a qu’une route table. Elle ne s’associe ni à une VM, ni à une NIC, ni à un Resource Group.'),
  Y('Your company uses a route table with the UDR 0.0.0.0/0 vers 10.0.2.4 (Virtual appliance) sur snet-web. Évalue chaque énoncé.', ['Le trafic vers 8.8.8.8 passe par 10.0.2.4', 'Le trafic vers une VM du même VNet passe par 10.0.2.4', 'Si 10.0.2.4 est une VM, IP forwarding doit être activé'], [true, false, true], 'Premier : 8.8.8.8 ne correspond qu’aux routes 0.0.0.0/0, l’UDR gagne sur la route système, vrai. Deuxième : le /16 du VNet est plus précis que le /0, donc le trafic interne ne passe pas par le NVA, faux. Troisième : un NVA VM reçoit des paquets qui ne lui sont pas destinés, il faut IP forwarding, vrai.'),
  O('Place dans l’ordre les étapes pour forcer le trafic de snet-web vers un pare-feu virtuel vm-nva.', ['Activer IP forwarding sur la NIC de vm-nva et dans son OS', 'Créer la route table et la route 0.0.0.0/0 vers l’IP de vm-nva', 'Associer la route table au subnet snet-web', 'Vérifier avec Next hop et Effective routes'], 'On prépare d’abord le relais (IP forwarding) pour qu’il accepte le trafic. On crée ensuite la route, puis on l’associe au subnet : c’est l’association qui la met en vigueur. On finit par vérifier avec Next hop et Effective routes.')
]);

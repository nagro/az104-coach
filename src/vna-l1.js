const { svg, R, T, L, S, M, Y, O, lesson, ref, rec, retain, tr, sec } = require('./vna-lib');

// S1 : plan d'adressage du fil rouge
const s1 = svg(680, 340, 'Plan d’adressage d’Atlantic Négoce : trois VNets et le bureau',
  R('net', 230, 20, 220, 76) + T('tb tc', 340, 46, 'vnet-hub') + T('tm tc', 340, 70, '10.0.0.0/16') +
  R('warn', 500, 20, 150, 76) + T('tb tc', 575, 46, 'Bureau Cotonou') + T('tm tc', 575, 70, '192.168.10.0/24') +
  R('net', 30, 130, 300, 170) + T('tb', 46, 154, 'vnet-boutique  10.1.0.0/16') +
  R('box2', 46, 176, 128, 64) + T('tb tc', 110, 200, 'snet-web') + T('tm tc', 110, 222, '10.1.1.0/24') +
  R('box2', 186, 176, 128, 64) + T('tb tc', 250, 200, 'snet-data') + T('tm tc', 250, 222, '10.1.2.0/24') +
  T('ts', 46, 270, 'Les 2 premiers nombres (10.1) viennent du /16') +
  R('net', 370, 130, 280, 170) + T('tb', 386, 154, 'vnet-compta  10.2.0.0/16') +
  R('box2', 386, 176, 248, 64) + T('tb tc', 510, 200, 'snet-app') + T('tm tc', 510, 222, '10.2.1.0/24') +
  T('ts', 386, 270, 'Le 3e nombre (1) choisit la tranche') +
  T('ts', 30, 326, 'Aucune plage n’en recouvre une autre : c’est la règle d’or du plan.'));

// S2 : 5 adresses réservées
const s2 = svg(680, 200, 'Les 5 adresses réservées dans le subnet 10.1.1.0/24',
  T('tb', 20, 26, 'Subnet 10.1.1.0/24 : 256 adresses, moins 5 réservées = 251 pour tes machines') +
  R('ko', 20, 44, 100, 56) + T('tm tc', 70, 68, '10.1.1.0') + T('ts tc', 70, 88, 'le réseau') +
  R('ko', 126, 44, 100, 56) + T('tm tc', 176, 68, '10.1.1.1') + T('ts tc', 176, 88, 'passerelle') +
  R('ko', 232, 44, 100, 56) + T('tm tc', 282, 68, '10.1.1.2') + T('ts tc', 282, 88, 'DNS Azure') +
  R('ko', 338, 44, 100, 56) + T('tm tc', 388, 68, '10.1.1.3') + T('ts tc', 388, 88, 'DNS Azure') +
  R('ok', 444, 44, 100, 56) + T('tm tc', 494, 68, '10.1.1.4') + T('ts tc', 494, 88, '1re machine') +
  T('t', 552, 76, '...') + R('ko', 580, 44, 80, 56) + T('tm tc', 620, 68, '.255') + T('ts tc', 620, 88, 'broadcast') +
  T('t', 20, 140, 'Le plus petit subnet : /29 = 8 adresses, 8 – 5 = 3 utilisables.') +
  T('t', 20, 166, 'Formule : utilisables = 2^(32 – n) – 5, où n est le nombre après le /.'));

// S3 : NAT Gateway
const s3 = svg(680, 320, 'Une VM privée sort sur Internet grâce au NAT Gateway',
  R('net', 20, 30, 210, 150) + T('tb', 34, 54, 'snet-data 10.1.2.0/24') +
  R('box', 40, 76, 170, 56) + T('t tc', 125, 100, 'vm-sql') + T('tm tc', 125, 120, '10.1.2.10') +
  T('ts', 34, 158, 'Pas d’IP publique. NAT GW associé') +
  R('ok', 290, 70, 150, 90) + T('tb tc', 365, 96, 'NAT Gateway') + T('ts tc', 365, 118, 'pip-nat') + T('tm tc', 365, 140, '203.0.113.50') +
  R('box2', 500, 70, 160, 90) + T('tb tc', 580, 96, 'Serveur de mises') + T('tb tc', 580, 114, 'à jour') + T('tm tc', 580, 140, '198.51.100.10') +
  L('arrow', 210, 100, 290, 100, true) + T('ts tc', 250, 92, '1') +
  L('arrow', 440, 100, 500, 100, true) + T('ts tc', 470, 92, '2') +
  L('arrow', 500, 135, 440, 135, true) + T('ts tc', 470, 152, '3') +
  L('arrow', 290, 135, 210, 135, true) + T('ts tc', 250, 152, '4') +
  T('ts', 20, 210, '1 : vm-sql envoie un paquet, source 10.1.2.10.') +
  T('ts', 20, 230, '2 : le NAT Gateway remplace la source par son IP publique 203.0.113.50 et note la correspondance.') +
  T('ts', 20, 250, '3 : le serveur répond à 203.0.113.50 (il ne connaît pas 10.1.2.10).') +
  T('ts', 20, 270, '4 : le NAT Gateway retrouve la correspondance et renvoie la réponse à 10.1.2.10.') +
  T('ts', 20, 296, 'Seul le sens « je sors » est possible : Internet ne peut pas ouvrir une connexion vers vm-sql.'));

const base = {
  title: 'VNet, sous-réseaux et adresses IP', minutes: 45,
  hook: 'Atlantic Négoce, une PME de Cotonou, vend des produits en ligne. Au bureau, tout passe par une box Internet : un petit réseau privé, avec des adresses privées, et une adresse publique pour sortir. L’entreprise veut maintenant mettre sa boutique et sa comptabilité dans Azure. Il n’y a pas de câble ni de box : il faut donc construire un réseau privé « virtuel », décider qui reçoit quelle adresse, qui peut sortir sur Internet et comment. C’est ce que tu apprends ici.',
  objectives: [
    'Décrire un VNet (région, abonnement, address space) et créer un plan d’adressage sans chevauchement',
    'Découper un VNet en subnets et calculer les adresses utilisables (total moins 5)',
    'Choisir entre IP privée dynamique et statique, et expliquer ce que fait une IP publique Standard',
    'Expliquer ce qu’était l’accès sortant par défaut, pourquoi il disparaît, et le remplacer par un NAT Gateway'
  ],
  sections: [
    rec([
      'Une <strong>adresse privée</strong> est une adresse IP réservée aux réseaux internes : <code>10.x.x.x</code>, <code>172.16.x.x</code> à <code>172.31.x.x</code>, <code>192.168.x.x</code>. Elle n’est pas joignable directement depuis Internet.',
      'Le nombre après le <code>/</code> (le <strong>masque</strong>, ex. <code>/16</code> ou <code>/24</code>) dit combien de bits de l’adresse sont figés. Il reste <code>2^(32 – n)</code> adresses : un <code>/16</code> en contient 65 536, un <code>/24</code> en contient 256.',
      'Un <strong>sous-réseau</strong> (subnet) est une tranche d’un réseau plus grand. Deux plages se <strong>chevauchent</strong> quand l’une contient (en tout ou partie) des adresses de l’autre.',
      'La <strong>passerelle par défaut</strong> est le routeur vers lequel une machine envoie tout ce qui sort de son réseau. Le <strong>NAT</strong> remplace l’adresse privée d’un paquet par une adresse publique à la sortie (c’est ce que fait ta box).',
      'Le <strong>broadcast</strong> est la dernière adresse d’un sous-réseau : elle s’adresse à « tout le monde » dans ce sous-réseau.'
    ]),
    sec('Fil rouge du module : Atlantic Négoce', `<p>Pour tout le module, on suit la même entreprise et les <strong>mêmes plages d’adresses</strong>. Apprends-les une fois, elles reviennent dans les cinq leçons.</p>
<table><thead><tr><th>Réseau</th><th>Plage</th><th>Rôle</th></tr></thead><tbody>
<tr><td><code>vnet-hub</code></td><td><code>10.0.0.0/16</code></td><td>Services partagés (pare-feu virtuel, lien avec le bureau)</td></tr>
<tr><td><code>vnet-boutique</code></td><td><code>10.1.0.0/16</code></td><td>Le site de vente en ligne</td></tr>
<tr><td><code>vnet-compta</code></td><td><code>10.2.0.0/16</code></td><td>L’application de comptabilité</td></tr>
<tr><td>Bureau de Cotonou</td><td><code>192.168.10.0/24</code></td><td>Le réseau physique de l’entreprise (hors Azure)</td></tr>
</tbody></table>
<p>Lis une ligne ainsi : « le réseau <code>vnet-boutique</code> reçoit toutes les adresses de <code>10.1.0.0</code> à <code>10.1.255.255</code> ». Les mots <em>VNet</em> et <em>hub</em> sont expliqués dans cette leçon et la suivante ; pour l’instant, lis simplement « trois réseaux privés dans Azure, plus le bureau ».</p>`),
    sec('Le VNet : ton réseau privé dans Azure', `<p><strong>Le problème.</strong> Au bureau, tes ordinateurs sont reliés par une box et des câbles : ils forment un réseau privé que personne d’autre ne voit. Dans un datacenter Microsoft, des milliers de clients partagent les mêmes serveurs physiques. Comment avoir « ton » réseau, isolé des autres, sans câble ?</p>
<p><strong>L’image.</strong> Imagine que tu loues un étage entier dans un immeuble de bureaux : tu as ta propre numérotation de portes, et les autres locataires ne peuvent pas entrer. Le <em>VNet</em> est cet étage loué. L’analogie s’arrête là : un VNet n’a pas de murs physiques, il est fabriqué par logiciel.</p>
<p><strong>Définition.</strong> <strong>Un VNet (Virtual Network, « réseau virtuel ») est ton réseau privé dans Azure : une ressource qui reçoit une ou plusieurs plages d’adresses privées et dans laquelle tes machines virtuelles communiquent entre elles.</strong></p>
<p><strong>Exemple déroulé : créer vnet-boutique.</strong></p>
<ol>
<li>Tu choisis un <strong>nom</strong> : <code>vnet-boutique</code>.</li>
<li>Tu choisis une <strong>région</strong> (rappel : une région Azure est un groupe de datacenters proches dans une zone géographique ; il n’y en a pas au Bénin, Atlantic choisit <em>West Europe</em>). Le VNet existe dans cette seule région.</li>
<li>Tu choisis un <strong>abonnement</strong> et un <strong>Resource Group</strong> (rappel : l’abonnement est le contrat qui est facturé, le Resource Group est le dossier qui range les ressources).</li>
<li>Tu donnes son <strong>espace d’adresses</strong> (<em>address space</em>) : la plage entière que le VNet a le droit d’utiliser. Ici <code>10.1.0.0/16</code>. Pourquoi cette plage ? Elle commence par 10, donc elle est <strong>privée</strong> (rappel du début de leçon). Le <code>/16</code> fige les deux premiers nombres (<code>10.1</code>) : il reste 65 536 adresses, de <code>10.1.0.0</code> à <code>10.1.255.255</code>.</li>
<li>Pourquoi <code>10.1</code> et pas <code>10.0</code> ? Parce que <code>10.0.0.0/16</code> est déjà pris par <code>vnet-hub</code>. On donne à chaque VNet une plage <strong>différente</strong>.</li>
</ol>
<p>Le VNet lui-même ne coûte rien. Les ressources placées dedans (machines, adresses IP publiques…) sont facturées à part.</p>
<p><strong>Le piège.</strong> Les ressources d’un même VNet se parlent <strong>sans que tu configures quoi que ce soit</strong> : Azure fournit le routage nécessaire. Et un VNet est <strong>régional</strong> : il couvre toute sa région, pas un seul datacenter.</p>`),
    tr('Atlantic crée un quatrième VNet <code>vnet-stock</code> avec la plage <code>10.1.5.0/24</code>. Pourquoi est-ce un problème ?', `<p><code>10.1.5.0/24</code> va de <code>10.1.5.0</code> à <code>10.1.5.255</code>. Or <code>vnet-boutique</code> (<code>10.1.0.0/16</code>) contient toutes les adresses de <code>10.1.0.0</code> à <code>10.1.255.255</code>, donc celles-là aussi. Les deux plages <strong>se chevauchent</strong> : une même adresse existerait dans deux réseaux. On ne pourra pas les relier plus tard. Solution : prendre une plage libre, par exemple <code>10.3.0.0/16</code>.</p>`),
    { h: 'Schéma : le plan d’adressage', svg: s1, caption: 'Lecture : en haut, le hub et le bureau ; en bas, les deux VNets d’application avec leurs subnets (blocs clairs). Chaque rectangle porte sa plage. Aucune plage ne contient une autre.' },
    sec('Le subnet : découper le VNet en tranches', `<p><strong>Le problème.</strong> Dans <code>vnet-boutique</code>, il y a des serveurs web (visibles par les clients) et un serveur de base de données (qui doit rester caché). Tu veux appliquer des règles de sécurité différentes à chaque groupe (le pare-feu <em>NSG</em>, rappel : une liste de règles Allow/Deny, détaillée dans la leçon 3). Il faut donc ranger les machines dans des groupes séparés.</p>
<p><strong>L’image.</strong> Les étages d’un immeuble : l’étage « accueil » et l’étage « archives » ont chacun leur numérotation et leur porte. L’analogie s’arrête là : un subnet n’est pas lié à un étage physique du datacenter.</p>
<p><strong>Définition.</strong> <strong>Un subnet (sous-réseau) est une tranche de l’espace d’adresses du VNet, dans laquelle tu places tes machines.</strong> Il est toujours entièrement contenu dans l’espace du VNet.</p>
<p><strong>Exemple déroulé : deux subnets dans <code>vnet-boutique</code> (<code>10.1.0.0/16</code>).</strong></p>
<ol>
<li>Le <code>/16</code> a figé <code>10.1</code>. Il reste deux nombres libres : le 3e et le 4e.</li>
<li>On choisit des tranches <code>/24</code> : un <code>/24</code> fige trois nombres, donc ne laisse libre que le dernier (de 0 à 255, soit 256 adresses).</li>
<li><code>snet-web</code> = <code>10.1.1.0/24</code> (le 3e nombre vaut 1) : adresses <code>10.1.1.0</code> à <code>10.1.1.255</code>.</li>
<li><code>snet-data</code> = <code>10.1.2.0/24</code> (le 3e nombre vaut 2) : adresses <code>10.1.2.0</code> à <code>10.1.2.255</code>.</li>
<li>Les deux tranches ne se chevauchent pas (3e nombre différent) et restent dans <code>10.1.0.0/16</code>. Il reste de la place pour 254 autres subnets <code>/24</code>.</li>
</ol>
<p><strong>Le piège.</strong> Un subnet n’est pas lié à une « zone » d’un datacenter : comme le VNet, il couvre sa région.</p>`),
    tr('Dans <code>vnet-compta</code> (<code>10.2.0.0/16</code>), Atlantic veut un subnet <code>snet-app</code>. Donne une plage valide et dis combien d’adresses elle contient.', `<p>Par exemple <code>10.2.1.0/24</code>. Le <code>/16</code> fige <code>10.2</code>, on choisit 1 pour le 3e nombre, et le <code>/24</code> laisse libre le dernier nombre : 256 adresses (<code>10.2.1.0</code> à <code>10.2.1.255</code>). Une plage comme <code>10.1.1.0/24</code> serait fausse : elle n’est pas dans <code>10.2.0.0/16</code>.</p>`),
    sec('Les 5 adresses que tu ne peux pas utiliser', `<p><strong>Le problème.</strong> Tu crées <code>snet-web</code> en <code>10.1.1.0/24</code> : 256 adresses. Tu peux pourtant y mettre seulement 251 machines. Où sont passées 5 adresses ?</p>
<p><strong>La définition.</strong> <strong>Dans chaque subnet, Azure garde 5 adresses pour son propre fonctionnement : tes machines ne peuvent pas les prendre.</strong> Lis-les une par une pour <code>10.1.1.0/24</code> :</p>
<table><thead><tr><th>Adresse</th><th>Rôle</th><th>Pourquoi</th></tr></thead><tbody>
<tr><td><code>10.1.1.0</code></td><td>Adresse du réseau</td><td>Elle désigne le subnet lui-même, pas une machine.</td></tr>
<tr><td><code>10.1.1.1</code></td><td>Passerelle par défaut</td><td>Le routeur virtuel d’Azure vers lequel les machines envoient ce qui sort du subnet.</td></tr>
<tr><td><code>10.1.1.2</code></td><td>DNS Azure</td><td>Réservée à Azure pour son service de noms (le DNS, rappel : l’annuaire nom vers adresse).</td></tr>
<tr><td><code>10.1.1.3</code></td><td>DNS Azure</td><td>Idem (seconde réservation).</td></tr>
<tr><td><code>10.1.1.255</code></td><td>Broadcast</td><td>L’adresse « tout le monde » du subnet.</td></tr>
</tbody></table>
<p>Lis ce tableau ainsi : « la première ligne dit que <code>10.1.1.0</code> est réservée parce qu’elle sert d’identité au subnet ». La première machine reçoit donc <code>10.1.1.4</code>.</p>
<p><strong>Le calcul.</strong> Utilisables = total moins 5. Pour un <code>/24</code> : 256 – 5 = <strong>251</strong>. Pour un <code>/27</code> : <code>2^(32–27)</code> = 32 adresses, 32 – 5 = <strong>27</strong>. Pour un <code>/26</code> : 64 – 5 = <strong>59</strong>.</p>
<p><strong>Le plus petit subnet.</strong> Un <code>/29</code> contient 8 adresses, donc 8 – 5 = 3 utilisables. Un <code>/30</code> n’en contient que 4 : il serait plus petit que les 5 réservées, c’est pourquoi <strong>le minimum est /29</strong>.</p>`),
    { h: 'Schéma : les adresses réservées', svg: s2, caption: 'Lecture : de gauche à droite, les adresses du subnet. Les cases rouges sont réservées par Azure, la case verte est la première adresse que tu peux donner à une machine.' },
    { callout: 'trap', html: 'Piège d’examen : on te demande le nombre d’adresses <em>utilisables</em> d’un <code>/27</code>. Le réflexe « 32 – 2 = 30 » vient des réseaux classiques (réseau et broadcast). Dans Azure, on retire <strong>5</strong> : la réponse est <strong>27</strong>.' },
    tr('Combien d’adresses utilisables dans un subnet <code>/26</code> d’Azure ? Détaille.', `<p>Un <code>/26</code> fige 26 bits, il en reste 32 – 26 = 6 libres, donc 2^6 = 64 adresses. On retire les 5 réservées : 64 – 5 = <strong>59</strong>.</p>`),
    { widget: 'cidr' },
    { widget: 'subnet-trainer' },
    { callout: 'tip', html: 'Entraîne-toi avec la calculatrice puis avec le générateur d’exercices : le réflexe « total moins 5 » doit devenir automatique.' },
    sec('Noms de subnets imposés et subnets délégués', `<p>Certains services Azure ne se placent que dans un subnet à <strong>nom imposé</strong>, souvent sans autre machine à côté :</p>
<ul>
<li><code>GatewaySubnet</code> : héberge la passerelle VPN d’Azure (rappel : la VPN Gateway, qui crée le tunnel chiffré vers le bureau).</li>
<li><code>AzureFirewallSubnet</code> : héberge Azure Firewall, le pare-feu managé d’Azure.</li>
<li><code>AzureBastionSubnet</code> (au moins un <code>/26</code>) : héberge Azure Bastion, le service qui te laisse ouvrir une session sur une VM depuis le navigateur, sans IP publique sur la VM.</li>
</ul>
<p>Un <strong>subnet délégué</strong> est un subnet que tu confies à un service Azure précis (par exemple l’intégration d’App Service, type <code>Microsoft.Web/serverFarms</code>) : ce service y place et configure ses propres ressources. N’y mets pas tes machines.</p>`),
    sec('Ajouter un espace d’adresses', `<p>Un VNet peut avoir <strong>plusieurs espaces d’adresses</strong>. Exemple : <code>vnet-boutique</code> manque de place ; tu ajoutes un second espace (par exemple <code>10.11.0.0/16</code>, libre dans le plan) au lieu de tout recréer. Les subnets restent contenus dans l’un des espaces. Tu ne peux pas supprimer un espace qui contient encore des subnets utilisés.</p>`),
    sec('L’adresse IP privée d’une machine', `<p><strong>Le problème.</strong> Une VM a besoin d’une adresse pour être jointe. Qui la choisit, et peut-elle changer ?</p>
<p><strong>Rappel.</strong> Une VM se branche au réseau par une <strong>NIC</strong> (carte réseau virtuelle). C’est la NIC, pas la VM, qui porte l’adresse IP, prise dans la plage de son subnet.</p>
<p><strong>L’image.</strong> Un numéro de poste de téléphone dans l’entreprise : soit le standard t’en attribue un, soit tu demandes un numéro précis que tout le monde connaît.</p>
<p><strong>Deux modes.</strong></p>
<ul>
<li><strong>Dynamique</strong> (par défaut) : Azure choisit la première adresse libre du subnet et la donne à la VM par <strong>DHCP</strong> (le service qui distribue automatiquement une adresse à une machine qui démarre). Tu ne choisis pas, et Azure ne s’engage pas à garder la même pour toujours.</li>
<li><strong>Statique</strong> : tu choisis l’adresse, Azure la réserve pour cette NIC.</li>
</ul>
<p><strong>Exemple déroulé.</strong> <code>vm-web1</code> et <code>vm-web2</code> sont dans <code>snet-web</code> en mode dynamique : elles reçoivent <code>10.1.1.4</code> et <code>10.1.1.5</code> (les adresses <code>.0</code> à <code>.3</code> sont réservées, rappel plus haut). <code>vm-sql</code>, dans <code>snet-data</code>, est contactée par adresse dans les réglages du site : on la passe en <strong>statique</strong> avec <code>10.1.2.10</code>. Si son adresse changeait, le site web ne trouverait plus la base.</p>
<p><strong>Le piège.</strong> L’adresse statique se règle <strong>dans Azure</strong> (propriétés de la NIC), jamais en la tapant à la main dans Windows ou Linux : Azure ne le saurait pas et pourrait donner la même adresse à une autre machine.</p>`),
    tr('Une application contacte la base de données par son adresse IP. Dynamique ou statique pour la base ? Où le régler ?', `<p><strong>Statique</strong>, parce que l’application dépend de cette adresse : si elle changeait, la connexion casserait. Elle se règle dans <strong>Azure</strong>, sur la NIC de la VM (« Private IP address assignment : Static »), pas dans le système d’exploitation.</p>`),
    sec('L’adresse IP publique', `<p><strong>Le problème.</strong> Un client à Cotonou ouvre le site de la boutique. Son ordinateur ne peut pas atteindre <code>10.1.1.4</code> : une adresse privée n’est pas joignable depuis Internet (rappel). Il faut une adresse publique.</p>
<p><strong>L’image.</strong> Le numéro de téléphone « grand public » d’une entreprise, par opposition aux numéros de poste internes.</p>
<p><strong>Définition.</strong> <strong>Une IP publique (Public IP address) est une ressource Azure qui te réserve une adresse IP routable sur Internet, que tu associes à une NIC (ou à d’autres services).</strong></p>
<p><strong>Le SKU, c’est quoi ?</strong> SKU veut dire « gamme de produit » (comme « modèle d’entrée de gamme » et « modèle supérieur »). Pour les adresses IP publiques, il y avait deux gammes : <strong>Basic</strong> et <strong>Standard</strong>. <strong>Basic est retiré depuis le 30/09/2025 : il ne reste que Standard</strong>. Ce que Standard impose :</p>
<ul>
<li><strong>Statique</strong> : l’adresse ne change jamais tant que la ressource existe.</li>
<li><strong>Fermée par défaut</strong> (« secure by default ») : tout ce qui arrive depuis Internet est refusé tant qu’un NSG n’a pas une règle Allow explicite.</li>
<li><strong>Zones</strong> : une <em>zone de disponibilité</em> est un datacenter physique distinct à l’intérieur d’une région. Une IP <em>zone-redundant</em> reste joignable si une zone tombe ; <em>zonal</em> est liée à une seule zone.</li>
</ul>
<p>Un <strong>Public IP Prefix</strong> réserve un <em>bloc d’adresses publiques consécutives</em> (par exemple 4 adresses qui se suivent). Utile quand un partenaire n’accepte que ta plage d’adresses.</p>
<p><strong>Exemple déroulé.</strong> Atlantic crée <code>pip-boutique</code> et obtient <code>203.0.113.20</code> (adresse fictive d’exemple). Elle l’associe à la NIC de <code>vm-web1</code>. Un client envoie un paquet vers <code>203.0.113.20</code> : Azure le traduit vers l’adresse privée <code>10.1.1.4</code> (une traduction comme le NAT, rappel). La VM ne voit pas l’adresse publique dans son système : elle ne voit que <code>10.1.1.4</code>. Et tant qu’aucune règle Allow n’existe pour le port 443, le paquet est refusé (IP Standard fermée).</p>`),
    { callout: 'trap', html: 'Piège d’examen : si une réponse propose une IP publique « Basic » ou « dynamique » pour un nouveau déploiement, elle est périmée. Standard = statique + fermée par défaut + zones.' },
    tr('Pourquoi <code>vm-web1</code> ne répond-elle pas au port 443 alors que <code>pip-boutique</code> (Standard) est bien associée à sa NIC ?', `<p>Une IP publique Standard est <strong>fermée par défaut</strong> : elle bloque tout le trafic entrant tant qu’aucune règle NSG ne l’autorise. Il faut ajouter une règle Allow pour le port 443 (leçon 3).</p>`),
    sec('Accès sortant : ce qui change', `<p><strong>Le problème.</strong> <code>vm-sql</code> n’a pas d’IP publique (c’est voulu : une base de données ne doit pas être exposée). Mais elle doit télécharger des mises à jour : elle doit <strong>sortir</strong> sur Internet.</p>
<p><strong>Avant : l’accès sortant par défaut.</strong> Quand une VM n’avait aucun moyen de sortie, Azure lui donnait <strong>en cachette</strong> une adresse publique de sortie. Concrètement : (1) cette adresse ne figurait pas dans ton abonnement, (2) tu ne la contrôlais pas et elle pouvait changer, (3) elle était partagée, (4) tu ne pouvais pas la donner à un partenaire qui filtre par adresse. C’était pratique mais flou et peu sûr.</p>
<p><strong>Maintenant.</strong> Cet accès est en cours de retrait. Les VNets existants gardent leur comportement ; pour les nouveaux VNets créés via l’API après le 31/03/2026, les subnets sont <strong>privés par défaut</strong>. Une VM sans moyen de sortie <strong>explicite</strong> n’a plus d’Internet. Tu as quatre moyens :</p>
<ol>
<li><strong>NAT Gateway</strong> associé au subnet (recommandé : adresse de sortie fixe, partagée par tout le subnet).</li>
<li>Une <strong>IP publique sur la NIC</strong> de la VM.</li>
<li>Les <strong>règles de sortie d’un Load Balancer Standard</strong> (le Load Balancer est un répartiteur de charge : il distribue les visiteurs sur plusieurs VM).</li>
<li>Un <strong>pare-feu virtuel</strong> (NVA ou Azure Firewall) vers lequel tu routes la sortie (leçon 4).</li>
</ol>`),
    sec('Le NAT Gateway', `<p><strong>Le problème.</strong> Atlantic a 20 VM privées qui sortent. Donner une IP publique à chacune expose 20 machines et donne 20 adresses à gérer. Et un partenaire veut <strong>une seule</strong> adresse à autoriser.</p>
<p><strong>L’image.</strong> Dans un immeuble, tous les employés qui appellent à l’extérieur passent par le standard : le correspondant voit toujours le même numéro.</p>
<p><strong>Définition.</strong> <strong>Un NAT Gateway est une ressource qui fait du NAT pour le trafic sortant d’un subnet : toutes les VM du subnet sortent avec les adresses publiques du NAT Gateway.</strong> Il s’<strong>associe au subnet</strong> (pas à la VM) et il a besoin d’une IP publique Standard (ou d’un Public IP Prefix).</p>
<p><strong>Exemple déroulé.</strong> On associe <code>natgw-data</code> (IP publique <code>203.0.113.50</code>) à <code>snet-data</code>. <code>vm-sql</code> (<code>10.1.2.10</code>) contacte le serveur de mises à jour <code>198.51.100.10</code> sur le port 443 : (1) le paquet part avec la source <code>10.1.2.10</code> ; (2) le NAT Gateway remplace la source par <code>203.0.113.50</code> et note la correspondance ; (3) le serveur répond à <code>203.0.113.50</code> ; (4) le NAT Gateway lit sa note et renvoie la réponse à <code>10.1.2.10</code>.</p>
<p><strong>Le piège.</strong> Le NAT Gateway ne sert qu’aux connexions <em>sortantes</em> : il ne permet pas à Internet d’appeler <code>vm-sql</code>.</p>`),
    { h: 'Schéma : la sortie via NAT Gateway', svg: s3, caption: 'Lecture : de gauche à droite, le chemin aller (flèches du haut, 1 et 2) puis le chemin retour (flèches du bas, 3 et 4). Les étapes sont décrites sous le schéma.' },
    tr('<code>vm-sql</code> doit sortir mais ne doit jamais être joignable depuis Internet. Quelle solution est la plus adaptée, et pourquoi pas une IP publique sur la VM ?', `<p>Un <strong>NAT Gateway</strong> associé à <code>snet-data</code>. La VM sort avec l’IP publique du NAT Gateway, mais Internet ne peut pas ouvrir de connexion vers elle. Une IP publique sur la NIC rendrait la VM joignable (même fermée par défaut, c’est une surface d’attaque de plus) et il faudrait une adresse par machine.</p>`),
    { callout: 'aws', html: 'Côté AWS : le NAT Gateway AWS se place dans un subnet public et on écrit des routes pour que les subnets privés l’utilisent. Dans Azure, tu l’<strong>associes directement au subnet privé</strong> : aucune route à écrire. Autre différence : un subnet Azure couvre toute la région, un subnet AWS est dans une seule zone.' },
    { callout: 'trap', html: 'Piège d’examen : <code>10.0.0.0/16</code> et <code>10.0.5.0/24</code> se chevauchent (la seconde est dans la première) : on ne pourra pas relier ces deux VNets (leçon suivante). Corriger = changer l’adressage d’un des deux VNets, pas « forcer ».' },
    retain([
      'Un VNet est ton réseau privé dans Azure : régional, rattaché à un abonnement, avec un ou plusieurs espaces d’adresses privées.',
      'Les plages de tes VNets (et de ton bureau) ne doivent <strong>jamais se chevaucher</strong> : on fixe un plan d’adressage dès le début.',
      'Un subnet est une tranche du VNet. Azure y réserve 5 adresses : utilisables = total – 5. Le plus petit subnet est un /29 (3 utilisables).',
      'IP privée : dynamique par défaut, statique si une autre machine en dépend ; on la règle dans Azure, pas dans l’OS.',
      'IP publique : SKU Standard uniquement (Basic retiré le 30/09/2025), statique, fermée par défaut tant qu’un NSG ne l’autorise pas.',
      'L’accès sortant par défaut est retiré (subnets privés par défaut pour les nouveaux VNets via API après le 31/03/2026) : il faut un NAT Gateway, une IP publique, un Load Balancer Standard ou un pare-feu.'
    ])
  ],
  awsBridge: 'VPC → VNet. Les subnets AWS sont liés à une zone ; ceux d’Azure couvrent toute la région. Les deux réservent 5 adresses. Elastic IP ≈ IP publique Standard statique. Pas d’Internet Gateway dans Azure : les routes système sont déjà là. Le NAT Gateway Azure s’associe directement au subnet, sans route à écrire.',
  keyPoints: [
    'Un VNet est régional, lié à un abonnement, avec un ou plusieurs espaces d’adresses privées sans chevauchement.',
    'Chaque subnet perd 5 adresses (réseau, .1 passerelle, .2 et .3 DNS, broadcast) ; le plus petit est un /29.',
    'IP privée : dynamique par défaut ; statique se règle sur la NIC dans Azure, jamais dans l’OS.',
    'IP publique : Standard uniquement (Basic retiré le 30/09/2025), statique, fermée tant qu’un NSG ne l’ouvre pas.',
    'Subnets privés par défaut pour les nouveaux VNets créés via API après le 31/03/2026 : plus d’accès sortant par défaut.',
    'Pour sortir : NAT Gateway sur le subnet (recommandé), IP publique, Load Balancer Standard ou pare-feu.',
    'Un subnet délégué est confié à un service Azure précis ; certains services exigent un nom (GatewaySubnet…).'
  ],
  glossary: [
    { term: 'VNet (Virtual Network)', def: 'Ton réseau privé dans Azure : une ressource régionale avec une ou plusieurs plages d’adresses privées.' },
    { term: 'Espace d’adresses (address space)', def: 'La plage d’adresses (en notation /n) qu’un VNet a le droit d’utiliser, par exemple 10.1.0.0/16.' },
    { term: 'Subnet', def: 'Tranche de l’espace d’adresses d’un VNet où l’on place des machines.' },
    { term: 'Adresses réservées Azure', def: 'Les 5 adresses de chaque subnet que tu ne peux pas utiliser : réseau, .1, .2, .3 et broadcast.' },
    { term: 'NIC', def: 'Carte réseau virtuelle d’une VM ; c’est elle qui porte l’adresse IP.' },
    { term: 'DHCP', def: 'Service qui donne automatiquement une adresse à une machine qui démarre.' },
    { term: 'IP privée dynamique / statique', def: 'Dynamique : Azure choisit l’adresse. Statique : tu choisis l’adresse, Azure la réserve pour la NIC.' },
    { term: 'IP publique', def: 'Ressource Azure qui te réserve une adresse joignable depuis Internet.' },
    { term: 'SKU', def: 'Gamme de produit. Pour les IP publiques : Basic (retiré le 30/09/2025) et Standard.' },
    { term: 'Zone de disponibilité', def: 'Un datacenter physique distinct à l’intérieur d’une région Azure.' },
    { term: 'Zone-redundant / zonal', def: 'Une IP zone-redundant survit à la panne d’une zone ; une IP zonal est liée à une seule zone.' },
    { term: 'Public IP Prefix', def: 'Bloc d’adresses IP publiques consécutives réservées.' },
    { term: 'Accès sortant par défaut', def: 'Ancien comportement où Azure donnait en cachette une adresse de sortie à une VM sans moyen de sortie ; retiré pour les nouveaux VNets.' },
    { term: 'NAT Gateway', def: 'Ressource associée à un subnet qui fait sortir tout le subnet avec ses propres adresses publiques.' },
    { term: 'Load Balancer', def: 'Répartiteur de charge : distribue les visiteurs sur plusieurs VM.' },
    { term: 'GatewaySubnet / AzureFirewallSubnet / AzureBastionSubnet', def: 'Noms de subnets imposés pour la passerelle VPN, Azure Firewall et Azure Bastion.' },
    { term: 'Subnet délégué', def: 'Subnet confié à un service Azure précis qui y place ses propres ressources.' }
  ],
  lab: {
    title: 'Construire le VNet d’Atlantic Négoce et y ajouter un NAT Gateway',
    goal: 'Créer vnet-boutique avec deux subnets, observer les 5 adresses réservées, créer une IP publique Standard et un NAT Gateway.',
    cost: 'VNet et subnets gratuits ; IP publique Standard et NAT Gateway quelques centimes si supprimés dans l’heure',
    steps: [
      'Portail Azure (portal.azure.com) > barre de recherche en haut : « Virtual networks » > Create.',
      'Onglet Basics : Subscription = la tienne ; Resource group > Create new > rg-lab-vn ; Virtual network name = vnet-boutique ; Region = West Europe. Clique « Next ».',
      'Onglet Security : laisse les options par défaut (rien à activer). Clique « Next » jusqu’à IP addresses.',
      'Onglet IP addresses : IPv4 address space = 10.1.0.0/16. Supprime le subnet « default » (corbeille), puis « + Add a subnet » : Name = snet-web, Starting address = 10.1.1.0, Size = /24 (256 addresses). Clique Add.',
      'Ajoute un second subnet : snet-data, 10.1.2.0/24. Clique « Review + create » puis « Create ».',
      'Quand le déploiement est terminé : ouvre vnet-boutique > Subnets. Regarde la colonne « Available IPs » : 251 pour chaque subnet (256 – 5).',
      'Essaie d’ajouter un subnet 10.1.3.0/30 : le portail refuse (minimum /29). Ajoute 10.1.3.0/29 : 3 adresses disponibles.',
      'vnet-boutique > Address space > ajoute 10.11.0.0/16 > Save. Puis supprime-le (il ne contient aucun subnet).',
      'Public IP addresses > Create : Name = pip-nat, SKU = Standard, Assignment = Static (le seul choix), Tier = Regional, Zone = Zone-redundant. Create.',
      'NAT gateways > Create : Name = natgw-data, Region = West Europe ; onglet Outbound IP : choisis pip-nat ; onglet Subnet : coche vnet-boutique > snet-data. Create.',
      'Vérifie : vnet-boutique > Subnets > snet-data : la colonne « NAT gateway » affiche natgw-data.'
    ],
    cli: `# 1) Un Resource Group (le dossier qui range tout)
az group create -n rg-lab-vn -l westeurope
# 2) Le VNet avec son espace d'adresses (/16) et un premier subnet (/24)
az network vnet create -g rg-lab-vn -n vnet-boutique --address-prefixes 10.1.0.0/16 --subnet-name snet-web --subnet-prefixes 10.1.1.0/24
# 3) Un second subnet dans le même VNet
az network vnet subnet create -g rg-lab-vn --vnet-name vnet-boutique -n snet-data --address-prefixes 10.1.2.0/24
# 4) Une IP publique Standard statique, zone-redundant (zones 1 2 3)
az network public-ip create -g rg-lab-vn -n pip-nat --sku Standard --allocation-method Static --zone 1 2 3
# 5) Le NAT Gateway qui utilise cette IP publique
az network nat gateway create -g rg-lab-vn -n natgw-data --public-ip-addresses pip-nat
# 6) On associe le NAT Gateway au subnet (pas à une VM)
az network vnet subnet update -g rg-lab-vn --vnet-name vnet-boutique -n snet-data --nat-gateway natgw-data`,
    cleanup: 'az group delete -n rg-lab-vn --yes --no-wait',
    ref: ref.lab4
  },
  links: [
    { t: 'Microsoft Learn — Réseau virtuel Azure', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-overview' },
    { t: 'Microsoft Learn — Adresses IP publiques', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/ip-services/public-ip-addresses' },
    { t: 'Microsoft Learn — NAT Gateway', u: 'https://learn.microsoft.com/fr-fr/azure/nat-gateway/nat-overview' },
    { t: 'Microsoft Learn — Accès sortant par défaut', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/ip-services/default-outbound-access' }
  ],
  flashcards: [
    { q: 'Combien d’adresses Azure réserve-t-il dans chaque subnet ?', a: '5 : le réseau, .1 passerelle, .2 et .3 DNS, le broadcast.' },
    { q: 'Quel est le plus petit subnet possible ?', a: 'Un /29 : 8 adresses, 3 utilisables.' },
    { q: 'Adresses utilisables d’un /24 dans Azure ?', a: '256 – 5 = 251.' },
    { q: 'Qu’est-ce qu’un VNet ?', a: 'Ton réseau privé dans Azure : régional, lié à un abonnement, avec un ou plusieurs espaces d’adresses.' },
    { q: 'Pourquoi les plages de deux VNets ne doivent-elles pas se chevaucher ?', a: 'Une même adresse existerait des deux côtés : on ne pourra pas les relier entre eux ni à un autre réseau par VPN.' },
    { q: 'Quelle adresse reçoit la première VM d’un subnet 10.1.1.0/24 ?', a: '10.1.1.4 (de .0 à .3 sont réservées).' },
    { q: 'Où fixe-t-on une IP privée statique ?', a: 'Sur la NIC, dans Azure ; jamais en la tapant dans l’OS.' },
    { q: 'Que veut dire SKU pour une IP publique ?', a: 'La gamme de produit : Basic (retiré le 30/09/2025) ou Standard.' },
    { q: 'Une IP publique Standard accepte-t-elle du trafic entrant sans NSG ?', a: 'Non : elle est fermée par défaut tant qu’une règle Allow ne l’ouvre pas.' },
    { q: 'Qu’était l’accès sortant par défaut ?', a: 'Une adresse publique de sortie donnée en cachette par Azure à une VM sans autre moyen de sortie ; retirée pour les nouveaux VNets.' },
    { q: 'Quel est le moyen recommandé pour faire sortir tout un subnet privé ?', a: 'Un NAT Gateway associé au subnet.' },
    { q: 'Un NAT Gateway permet-il à Internet d’appeler une VM ?', a: 'Non, il ne gère que les connexions sortantes.' }
  ]
};

module.exports = lesson('vn-01', base, [
  S('Atlantic crée un subnet 10.1.3.0/27. Combien d’adresses peut-elle donner à des machines ?', ['32', '30', '27', '25'], 2, 'Un /27 contient 2^(32–27) = 32 adresses. Azure en réserve 5 (réseau, .1, .2, .3, broadcast) : 32 – 5 = 27. Le chiffre 30 vient des réseaux classiques qui ne retirent que 2 adresses ; ce n’est pas la règle Azure.'),
  S('Quelle est la plus petite taille de subnet autorisée dans un VNet ?', ['/30', '/29', '/28', '/24'], 1, 'Un /29 contient 8 adresses : 8 – 5 réservées = 3 utilisables. Un /30 n’en contient que 4, moins que les 5 réservées : il est refusé.'),
  S('Your company has a VM in a subnet created after the end of default outbound access. The VM has no public IP address and must download updates from the Internet. You need to keep the VM unreachable from the Internet. What should you do?', ['Rien : l’accès sortant par défaut fonctionne toujours', 'Associer un NAT Gateway au subnet', 'Créer une IP publique Basic et l’associer à la NIC', 'Ajouter une règle de filtrage autorisant Internet en sortie'], 1, 'Pour les nouveaux subnets (privés par défaut), il n’y a plus d’accès sortant implicite. Un NAT Gateway associé au subnet fait sortir la VM avec son IP publique sans que la VM soit joignable depuis Internet. L’IP Basic est retirée. Une règle de filtrage (le NSG, leçon 3) ne fait que filtrer : elle ne crée pas de chemin de sortie.'),
  S('Quel SKU d’adresse IP publique peux-tu choisir pour un nouveau déploiement ?', ['Basic dynamique', 'Basic statique', 'Standard statique', 'Standard dynamique'], 2, 'Le SKU Basic a été retiré le 30/09/2025. Il ne reste que Standard, dont l’allocation est statique : l’adresse ne change pas tant que la ressource existe.'),
  M('Quelles deux affirmations sur un VNet sont exactes ? (Choisis 2 réponses)', ['Il est rattaché à une région', 'Il peut avoir plusieurs espaces d’adresses', 'Chaque subnet est lié à une zone de disponibilité', 'Un VNet peut appartenir à deux abonnements à la fois'], [0, 1], 'Un VNet est régional et accepte plusieurs espaces d’adresses (on peut en ajouter). Un subnet n’est pas lié à une zone : il couvre toute la région. Et un VNet appartient à un seul abonnement.'),
  S('La base de données vm-sql doit toujours répondre à l’adresse 10.1.2.10, car le site web la contacte par cette adresse. Que fais-tu ?', ['Tapes 10.1.2.10 dans les paramètres réseau de l’OS', 'Passes l’allocation de la NIC en statique avec 10.1.2.10', 'Crées une IP publique statique', 'Crées un Public IP Prefix'], 1, 'L’adresse privée statique se règle sur la NIC dans Azure : Azure la réserve et ne la donne à personne d’autre. La saisir à la main dans l’OS, Azure ne le saurait pas. L’IP publique et le Public IP Prefix concernent les adresses publiques.'),
  S('vnet-boutique a l’espace 10.1.0.0/16. Atlantic veut un autre VNet en 10.1.5.0/24 et le relier ensuite à vnet-boutique. Quel est le problème ?', ['Aucun', 'Les deux plages se chevauchent', 'Un /24 est trop petit pour un VNet', 'Les deux VNets doivent être dans des régions différentes'], 1, '10.1.5.0/24 (de 10.1.5.0 à 10.1.5.255) est incluse dans 10.1.0.0/16 (de 10.1.0.0 à 10.1.255.255) : les plages se chevauchent, on ne pourra pas relier les VNets. Il faut changer l’adressage de l’un d’eux.'),
  Y('Your company has vnet-boutique 10.1.0.0/16 with the subnet snet-web 10.1.1.0/24. Évalue chaque énoncé.', ['Le subnet snet-web offre 251 adresses utilisables', 'La première VM créée dans snet-web reçoit 10.1.1.1', 'Une IP publique Standard accepte du trafic entrant sans règle NSG'], [true, false, false], 'Premier énoncé : 256 – 5 = 251, donc vrai. Deuxième : .1 est la passerelle, la première VM reçoit .4, donc faux. Troisième : une IP Standard est fermée par défaut, il faut une règle Allow, donc faux.'),
  O('Place dans l’ordre les étapes pour donner une sortie Internet à vm-sql (subnet privé).', ['Créer une IP publique Standard statique', 'Créer le NAT Gateway en lui donnant cette IP', 'Associer le NAT Gateway au subnet snet-data', 'Vérifier depuis vm-sql quelle adresse publique est vue sur Internet'], 'Le NAT Gateway a besoin d’une IP publique pour exister : on la crée d’abord. Ensuite on crée le NAT Gateway, puis on l’associe au subnet (sinon il ne sert à aucune VM). Enfin on teste la sortie.')
]);

const { svg, R, T, L, S, M, Y, O, lesson, ref } = require('./vna-lib');

const s1 = svg(680, 280, 'Délégation d’une zone DNS publique vers Azure DNS',
  R('box', 20, 30, 150, 70) + T('tb tc', 95, 58, 'Registrar') + T('ts tc', 95, 80, 'contoso.com acheté') +
  R('net', 260, 30, 160, 70) + T('tb tc', 340, 58, 'Azure DNS') + T('ts tc', 340, 80, 'Zone contoso.com') +
  R('box2', 510, 30, 150, 70) + T('tb tc', 585, 58, 'Client') + T('ts tc', 585, 80, 'www.contoso.com ?') +
  L('arrow', 170, 65, 260, 65, true) + T('ts', 172, 52, 'NS vers Azure') +
  L('arrow', 510, 65, 420, 65, true) +
  R('box2', 20, 130, 640, 130) + T('tb', 34, 154, 'Étapes') +
  T('t', 34, 178, '1. Crée la zone publique dans Azure : 4 serveurs de noms ns1-xx.azure-dns.*') +
  T('t', 34, 200, '2. Chez le registrar, remplace les NS par ceux d’Azure (délégation)') +
  T('t', 34, 222, '3. Ajoute les enregistrements dans Azure : A, AAAA, CNAME, MX, TXT...') +
  T('ts', 34, 246, 'Sans l’étape 2, Azure ne reçoit aucune requête : la zone « existe » mais personne n’y est envoyé.'));

const s2 = svg(680, 300, 'Zone DNS privée liée à des VNets',
  R('st', 240, 20, 200, 70) + T('tb tc', 340, 48, 'Zone privée') + T('ts tc', 340, 70, 'contoso.internal') +
  R('net', 20, 150, 250, 120) + T('tb', 34, 174, 'VNet-A : auto-registration') +
  R('box', 40, 190, 100, 50) + T('ts tc', 90, 220, 'vm1 10.0.1.4') + R('box', 150, 190, 100, 50) + T('ts tc', 200, 220, 'vm2 10.0.1.5') +
  R('net', 410, 150, 250, 120) + T('tb', 424, 174, 'VNet-B : résolution') +
  R('box', 430, 190, 100, 50) + T('ts tc', 480, 220, 'vm3 10.1.1.4') +
  L('arrow', 200, 150, 300, 90, true) + L('arrow', 410, 190, 380, 90, true) +
  T('ts', 100, 130, 'A vm1, vm2 créés auto') + T('ts', 420, 130, 'Résout vm1 et vm2') +
  T('ts', 20, 292, 'Un VNet : une seule zone en auto-registration ; plusieurs zones en résolution.'));

const s3 = svg(680, 320, 'Chemin de résolution DNS d’une VM Azure',
  R('box2', 20, 130, 110, 60) + T('tb tc', 75, 166, 'VM') +
  R('net', 190, 130, 150, 60) + T('tb tc', 265, 156, '168.63.129.16') + T('ts tc', 265, 176, 'DNS Azure (défaut)') +
  R('st', 400, 20, 170, 60) + T('tb tc', 485, 56, 'Zone privée liée') +
  R('warn', 400, 130, 170, 60) + T('tb tc', 485, 156, 'DNS personnalisé') + T('ts tc', 485, 176, 'VM/AD/Private Resolver') +
  R('box', 400, 240, 170, 60) + T('tb tc', 485, 276, 'Internet public') +
  L('arrow', 130, 160, 190, 160, true) + L('arrow', 340, 150, 400, 55, true) + L('arrow', 340, 170, 400, 160, true) + L('arrow', 340, 180, 400, 265, true) +
  T('ts', 20, 230, 'Si le VNet définit un DNS personnalisé,') + T('ts', 20, 248, 'la VM l’interroge directement') + T('ts', 20, 266, '(et peut lui-même relayer vers 168.63.129.16).'));

const base = {
  title: 'Azure DNS public et privé', minutes: 30,
  hook: 'Le DNS, c’est l’annuaire de l’immeuble : il traduit « Cabinet du docteur » en numéro de porte. Azure DNS public est l’annuaire de la ville, visible par tous. Le DNS privé est l’annuaire interne, que seuls tes étages (VNets) peuvent lire. Et il y a une règle : un VNet n’inscrit automatiquement ses VMs que dans un seul annuaire interne.',
  objectives: [
    'Héberger une zone publique et la déléguer depuis le registrar',
    'Créer des enregistrements, dont les alias records',
    'Lier une zone privée à un VNet (résolution vs auto-registration)',
    'Décrire la résolution par défaut (168.63.129.16) et le DNS personnalisé',
    'Relier private endpoints et zones privatelink'
  ],
  sections: [
    { h: 'Azure DNS public', html: "<p>Une <strong>zone DNS publique</strong> héberge les enregistrements d’un domaine (<code>contoso.com</code>) sur les serveurs de noms d’Azure (anycast, 4 NS). <strong>Azure DNS n’achète pas de domaine</strong> : il l’héberge. Tu dois donc <strong>déléguer</strong> la zone depuis le registrar en pointant ses enregistrements NS vers ceux d’Azure.</p><p>Types d’enregistrements : <code>A</code> (IPv4), <code>AAAA</code> (IPv6), <code>CNAME</code> (alias de nom), <code>MX</code> (mail), <code>NS</code>, <code>SOA</code>, <code>TXT</code>, <code>SRV</code>, <code>PTR</code>, <code>CAA</code>. Chaque jeu d’enregistrements (<em>record set</em>) a un TTL.</p>" },
    { h: 'Schéma : délégation', svg: s1, caption: 'Le registrar délègue le domaine à Azure DNS via les NS.' },
    { callout: 'trap', html: "Piège d’examen : « Tu as créé la zone <code>contoso.com</code> dans Azure DNS mais les clients n’obtiennent pas les enregistrements. Que faire ? » Réponse : <strong>mettre à jour les NS chez le registrar</strong> avec les serveurs de noms Azure." },
    { h: 'Alias records', html: "<p>Un <strong>alias record</strong> pointe un enregistrement A/AAAA/CNAME vers une <strong>ressource Azure</strong> (IP publique, Traffic Manager, Front Door/CDN, autre record set). Avantages :</p><ul><li>Suit automatiquement le changement d’IP de la ressource.</li><li>Fonctionne à l’<strong>apex de zone</strong> (<code>contoso.com</code>) où un CNAME est interdit.</li><li>Supprimé/mis à jour avec la ressource : pas d’enregistrement orphelin (« dangling »).</li></ul>" },
    { h: 'Zones DNS privées et liens de VNet', html: "<p>Une <strong>zone privée</strong> (<em>Azure Private DNS</em>) résout des noms uniquement au sein de VNets <strong>liés</strong> (<em>virtual network link</em>). Chaque lien a une option :</p><ul><li><strong>Resolution</strong> : les VMs du VNet résolvent les noms de la zone.</li><li><strong>Auto-registration</strong> : les VMs du VNet créent/suppriment automatiquement leur enregistrement A dans la zone.</li></ul><p><span class='hl'>Un VNet ne peut être lié en auto-registration qu’à une seule zone privée</span> ; il peut être lié en résolution à plusieurs zones. Une zone privée est une ressource globale, sans région de VNet requis.</p>" },
    { h: 'Schéma : zone privée', svg: s2, caption: 'VNet-A inscrit ses VMs dans la zone ; VNet-B les résout seulement.' },
    { callout: 'trap', html: "Piège d’examen : deux VNets doivent résoudre les noms l’un de l’autre sans enregistrer manuellement les VMs ? Crée <strong>une zone privée</strong> et lie les deux VNets <em>avec auto-registration</em> (un seul auto-registration par VNet, mais une zone accepte plusieurs VNets). Le peering n’apporte pas la résolution de noms." },
    { h: 'Résolution par défaut et DNS personnalisé', html: "<p>Par défaut, chaque VM interroge l’adresse virtuelle <code>168.63.129.16</code> (DNS fourni par Azure). Elle résout les noms Internet, les noms internes des VMs d’un même VNet (<code>vm1.internal.cloudapp.net</code>) et les zones privées liées au VNet.</p><p>Pour utiliser tes propres serveurs (AD DS, BIND), définis un <strong>DNS personnalisé</strong> dans les paramètres du VNet. Les VMs prennent le changement au renouvellement du bail DHCP (redémarrage).</p><p>L’<strong>Azure DNS Private Resolver</strong> évite d’installer des VMs DNS : un <em>inbound endpoint</em> reçoit les requêtes de l’on-premises, un <em>outbound endpoint</em> avec <em>forwarding rules</em> envoie des requêtes vers l’on-premises.</p>" },
    { h: 'Schéma : chemin de résolution', svg: s3, caption: 'DNS Azure par défaut ; DNS personnalisé si défini sur le VNet.' },
    { h: 'Private endpoints et privatelink', html: "<p>Un <strong>private endpoint</strong> donne à un service PaaS (ex. Blob Storage) une IP privée dans ton subnet. Pour que le nom public résolve vers cette IP privée, une <strong>zone DNS privée</strong> dédiée au service doit être liée au VNet.</p><table><thead><tr><th>Service</th><th>Zone privée</th></tr></thead><tbody><tr><td>Blob Storage</td><td><code>privatelink.blob.core.windows.net</code></td></tr><tr><td>Azure SQL</td><td><code>privatelink.database.windows.net</code></td></tr><tr><td>Key Vault</td><td><code>privatelink.vaultcore.azure.net</code></td></tr></tbody></table><p>Résolution : <code>stg.blob.core.windows.net</code> est un CNAME vers <code>stg.privatelink.blob.core.windows.net</code>, qui résout en <code>10.x.x.x</code> grâce à la zone privée.</p>" },
    { callout: 'aws', html: "Côté AWS : Route 53 fait zones publiques <strong>et</strong> privées, plus l’enregistrement de domaines. Azure DNS ne vend pas de domaine. Route 53 « alias record » ≈ alias record Azure. Une zone privée Route 53 est associée à des VPC comme une zone privée Azure l’est à des VNets ; Route 53 Resolver ≈ DNS Private Resolver. Le DNS VPC est en <code>.2</code> du CIDR ; celui d’Azure est <code>168.63.129.16</code>." },
    { callout: 'tip', html: "Test rapide depuis une VM : <code>nslookup stg.blob.core.windows.net</code>. Une IP <code>10.x</code> = private endpoint bien résolu ; une IP publique = zone privée absente ou non liée." }
  ],
  awsBridge: 'Route 53 → Azure DNS (zones publiques) + Azure Private DNS (zones privées liées à des VNets, comme Route 53 private hosted zones associées à des VPC). Route 53 Resolver ≈ DNS Private Resolver. PrivateLink ≈ Private Link / private endpoint, avec les zones privatelink.* en plus à gérer. Azure DNS ne gère pas l’achat de domaine.',
  keyPoints: [
    'Zone publique Azure DNS : déléguer en mettant les NS d’Azure chez le registrar.',
    'Alias record : pointe vers une ressource Azure, suit son IP, utilisable à l’apex.',
    'Zone privée : résolution seulement dans les VNets liés ; auto-registration pour les VMs.',
    'Un VNet : une seule zone privée en auto-registration (plusieurs en résolution).',
    'Résolution par défaut : 168.63.129.16 ; DNS personnalisé configurable sur le VNet.',
    'Private DNS Resolver évite les VMs DNS pour le hybride.',
    'Private endpoint : zone privatelink.* liée au VNet pour résoudre vers l’IP privée.'
  ],
  glossary: [
    { term: 'Zone DNS', def: 'Conteneur des enregistrements d’un domaine.' },
    { term: 'Délégation', def: 'Enregistrements NS qui confient un domaine à d’autres serveurs de noms.' },
    { term: 'Alias record', def: 'Enregistrement pointant vers une ressource Azure et suivant ses changements.' },
    { term: 'Virtual network link', def: 'Lien entre une zone privée et un VNet.' },
    { term: 'Auto-registration', def: 'Création automatique des enregistrements A des VMs dans la zone privée.' },
    { term: '168.63.129.16', def: 'Adresse virtuelle du DNS et d’autres services de plateforme Azure.' }
  ],
  lab: {
    title: 'Zones DNS publique et privée',
    goal: 'Créer une zone publique avec un enregistrement, puis une zone privée liée à un VNet avec auto-registration.',
    cost: 'Quelques centimes (zones facturées au mois, supprimées dans l’heure)',
    steps: [
      'Crée une zone DNS publique (nom de ton choix, ex. contoso-lab.com) et un enregistrement A www.',
      'Interroge-le : nslookup www.contoso-lab.com &lt;un NS d’Azure&gt; (nom du serveur affiché dans la zone).',
      'Crée une zone privée private.contoso.com et un lien vers vnet-lab avec auto-registration.',
      'Déploie une VM dans vnet-lab : son enregistrement A apparaît dans la zone.',
      'Depuis la VM, ping vm1.private.contoso.com depuis une 2e VM pour valider la résolution.'
    ],
    cli: "az group create -n rg-lab-dns -l westeurope\naz network dns zone create -g rg-lab-dns -n contoso-lab.com\naz network dns record-set a add-record -g rg-lab-dns -z contoso-lab.com -n www -a 203.0.113.10\naz network private-dns zone create -g rg-lab-dns -n private.contoso.com\naz network private-dns link vnet create -g rg-lab-dns -z private.contoso.com -n link-lab -v vnet-lab -e true\naz network private-dns record-set a list -g rg-lab-dns -z private.contoso.com -o table",
    cleanup: 'az group delete -n rg-lab-dns --yes --no-wait',
    ref: ref.lab4
  },
  links: [
    { t: 'Microsoft Learn — Azure DNS', u: 'https://learn.microsoft.com/fr-fr/azure/dns/dns-overview' },
    { t: 'Microsoft Learn — Zones DNS privées', u: 'https://learn.microsoft.com/fr-fr/azure/dns/private-dns-overview' },
    { t: 'Microsoft Learn — Résolution de noms pour les ressources', u: 'https://learn.microsoft.com/fr-fr/azure/virtual-network/virtual-networks-name-resolution-for-vms-and-role-instances' },
    { t: 'Microsoft Learn — Zones DNS pour private endpoints', u: 'https://learn.microsoft.com/fr-fr/azure/private-link/private-endpoint-dns' }
  ],
  flashcards: [
    { q: 'Comment faire servir un domaine par Azure DNS ?', a: 'Créer la zone puis remplacer les NS chez le registrar par ceux d’Azure.' },
    { q: 'Azure DNS vend-il des noms de domaine ?', a: 'Non, il les héberge seulement.' },
    { q: 'Avantage d’un alias record ?', a: 'Suit la ressource Azure, utilisable à l’apex, pas d’enregistrement orphelin.' },
    { q: 'Pourquoi pas un CNAME à l’apex ?', a: 'Interdit par le DNS : on utilise un alias record.' },
    { q: 'Qu’est-ce qu’un virtual network link ?', a: 'Lien entre une zone privée et un VNet (résolution et/ou auto-registration).' },
    { q: 'Limite d’auto-registration ?', a: 'Un VNet ne peut l’avoir qu’avec une seule zone privée.' },
    { q: 'Adresse du DNS par défaut d’Azure ?', a: '168.63.129.16.' },
    { q: 'Comment utiliser son propre serveur DNS ?', a: 'Définir un DNS personnalisé sur le VNet.' },
    { q: 'Service DNS hybride managé sans VM ?', a: 'Azure DNS Private Resolver (inbound/outbound endpoints).' },
    { q: 'Zone privée pour Blob avec private endpoint ?', a: 'privatelink.blob.core.windows.net.' },
    { q: 'La zone privée est-elle visible depuis Internet ?', a: 'Non, seulement depuis les VNets liés.' },
    { q: 'Le peering donne-t-il la résolution de noms entre VNets ?', a: 'Non : il faut une zone privée liée ou un DNS partagé.' }
  ]
};

module.exports = lesson('vn-05', base, [
  S('Tu héberges contoso.com dans Azure DNS, mais les utilisateurs ne résolvent pas www.contoso.com. Que dois-tu faire ?', ['Créer une zone privée', 'Mettre à jour les NS chez le registrar', 'Ajouter un lien de VNet', 'Activer l’auto-registration'], 1, 'Sans délégation NS chez le registrar, les requêtes n’arrivent pas à Azure. Les zones privées et liens VNet ne concernent pas Internet.'),
  S('Les VMs de deux VNets doivent résoudre automatiquement leurs noms mutuels. Quelle solution est la plus simple ?', ['Un serveur DNS dans chaque VNet', 'Une zone privée liée aux deux VNets avec auto-registration', 'Un peering seulement', 'Une zone publique'], 1, 'Une zone privée liée aux deux VNets avec auto-registration : sans VM DNS. Le peering ne résout pas les noms ; une zone publique n’inscrit pas les VMs.'),
  S('Un VNet est déjà lié en auto-registration à privatezone1.com. Tu le lies en auto-registration à privatezone2.com. Résultat ?', ['Réussi', 'Échec : une seule zone en auto-registration par VNet', 'Réussi si même région', 'Réussi si zones dans différents RG'], 1, 'Un VNet n’a qu’une zone privée en auto-registration. La région et le RG n’y changent rien.'),
  S('Tu veux que contoso.com (apex) pointe vers une IP publique Azure dont l’adresse peut changer. Quelle option ?', ['Un CNAME à l’apex', 'Un alias record A vers la ressource', 'Un enregistrement TXT', 'Un enregistrement A statique'], 1, 'Un CNAME à l’apex est interdit ; un A statique ne suit pas le changement. L’alias record pointe vers la ressource.'),
  M('Quelles deux affirmations sur les zones DNS privées sont vraies ? (Choisis 2 réponses)', ['Elles ne résolvent que pour les VNets liés', 'Elles sont visibles depuis Internet', 'Un lien peut activer l’auto-registration', 'Elles nécessitent un serveur DNS dans le VNet'], [0, 2], 'Seuls les VNets liés résolvent ; l’auto-registration est une option du lien. Elles ne sont pas publiques et n’exigent pas de VM DNS.'),
  S('Quelle adresse IP utilisent par défaut les VMs Azure pour la résolution de noms ?', ['10.0.0.2', '168.63.129.16', '8.8.8.8', '169.254.169.254'], 1, '168.63.129.16 est l’adresse virtuelle du DNS Azure. 169.254.169.254 sert aux métadonnées (IMDS).'),
  S('Un compte de stockage est accessible par private endpoint. Depuis le VNet, le nom blob résout toujours vers l’IP publique. Que manque-t-il ?', ['Une zone privée privatelink.blob.core.windows.net liée au VNet', 'Un NAT Gateway', 'Une UDR', 'Une IP publique Standard'], 0, 'Sans zone privatelink liée, le nom résout vers l’IP publique. Les autres éléments ne touchent pas à la résolution.'),
  Y('Your company uses Azure DNS. Évalue chaque énoncé.', ['Azure DNS permet d’acheter un domaine', 'Un VNet peut être lié en résolution à plusieurs zones privées', 'Un DNS personnalisé se configure sur le VNet'], [false, true, true], 'Azure DNS héberge, il ne vend pas de domaines. Plusieurs zones en résolution : oui. DNS personnalisé : paramètre du VNet.')
]);

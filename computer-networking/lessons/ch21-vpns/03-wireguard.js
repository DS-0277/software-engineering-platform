window.LESSONS.push({
  id: 'wireguard',
  title: 'WireGuard',
  summary: 'Two keys, one short file: the VPN that fits on one screen.',
  sections: [
    {
      heading: 'Everything in one page',
      html: `
<p>IPsec has existed since the 1990s, and it can do everything in ten ways. <b>WireGuard</b> came in 2016 with the opposite idea: one way, with good modern methods, and nothing to choose. It has been part of the Linux kernel since 2020 and runs on Windows, macOS, phones and many routers. The program is so small that one person can read it in an afternoon or two.</p>
<p>There is no server and no client, only <b>peers</b>. Every one has a pair of keys, like with SSH:</p>
<p>The <b>private</b> key never leaves the computer. The <b>public</b> key is the name by which the others know you. No users, no passwords, no certificates.</p>
`,
      examples: [
        { caption: 'Make a pair of keys', noRun: true, lang: 'bash', code: `umask 077
wg genkey | tee anna.key | wg pubkey > anna.pub` }
      ]
    },
    {
      heading: 'The file',
      html: `
<p><code>wg-quick up wg0</code> starts it, <code>wg-quick down wg0</code> stops it, and <code>wg</code> shows how it is doing. On the other side is almost the same file, with the roles swapped. Only one of the two needs an <code>Endpoint</code>: the one that calls first. The other one remembers where the call came from. If Anna changes from Wi-Fi to the phone network, it goes on without interruption.</p>
`,
      examples: [
        { caption: '/etc/wireguard/wg0.conf on Anna\'s laptop', noRun: true, lang: 'ini', code: `[Interface]
PrivateKey = (Anna's private key)
Address = 10.8.0.2/24

[Peer]
PublicKey = (the office's public key)
Endpoint = 198.51.100.2:51820
AllowedIPs = 10.8.0.0/24, 10.1.0.0/24
PersistentKeepalive = 25` }
      ]
    },
    {
      heading: 'The one line that everybody gets wrong',
      html: `
<p><code>AllowedIPs</code> has <b>two meanings at once</b>:</p>
<ul><li><b>On the way out</b>: packets to these addresses go to this peer. It is a routing table.</li><li><b>On the way in</b>: from this peer, only packets with these sender addresses are accepted. It is an access list.</li></ul>
<p>So in the office's file, behind Anna's key, there is only <code>10.8.0.2/32</code>: exactly her. And in Anna's file, behind the office's key, stands everything that she wants to reach there.</p>
`
    },
    {
      heading: 'It keeps quiet',
      html: `
<p>WireGuard doesn't answer strangers. Whoever sends a packet to port 51820 without a valid key gets <b>nothing</b> back, not even a refusal. That's good against scanners, and bad for your nerves: a typing mistake in a key looks exactly like a broken cable. The one line that counts is <code>latest handshake</code> in the output of <code>wg</code>. If it's missing, nobody has understood you.</p>
`,
      tip: 'Behind a home router, <code>PersistentKeepalive = 25</code> sends a tiny packet every 25 seconds. That way the router doesn\'t forget the connection, and the office can also reach the laptop.'
    }
  ],
  exercises: [
    {
      id: 'wireguard-1',
      title: 'Write both ends',
      instructions: `<p>Anna works from home and needs the price list on the file server, <code>10.1.0.20</code>. Tom has already made the keys. They lie in <code>/etc/wireguard/</code> on both computers. Fill in both files, start both ends and open <code>http://10.1.0.20/</code>.</p>
<ul><li>The office is <code>10.8.0.1</code>, port 51820, public address <code>198.51.100.2</code>.</li><li>Anna is <code>10.8.0.2</code>.</li></ul>`,
      kind: 'net',
      net: `laptop anna 9,18 ip=192.168.1.10/24 gw=192.168.1.1 dns=192.168.1.1 label="Anna, home"
router home 28,18 g0/0=192.168.1.1/24 g0/1=100.64.1.2/30 label="Home router"
laptop cleo 9,76 ip=172.16.5.20/24 gw=172.16.5.1 dns=172.16.5.1 label="Cleo, hotel"
router hotel 28,76 g0/0=172.16.5.1/24 g0/1=100.64.2.2/30 label="Hotel"
router isp 48,47 count=4 g0/0=100.64.1.1/30 g0/1=100.64.2.1/30 g0/2=198.51.100.1/30 g0/3=203.0.113.1/24 label=Internet
server web 48,86 ip=203.0.113.10/24 gw=203.0.113.1 label="www.example"
server gate 70,47 cards=wan,lan ip=198.51.100.2/30 gw=198.51.100.1 label="gate, office"
server files 91,47 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
anna -- home:g0/0
home:g0/1 -- isp:g0/0 ms=5
cleo -- hotel:g0/0
hotel:g0/1 -- isp:g0/1 ms=8
isp:g0/3 -- web
isp:g0/2 -- gate:wan ms=5
gate:lan -- files
config home
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.1.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end
config hotel
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.2.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end`,
      more: {gate:{forward:true,more:[{on:'lan',ip:'10.1.0.1/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'table ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n','/etc/wireguard/server.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/server.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = \nAddress = \nListenPort = \n\n[Peer]\n# Anna\nPublicKey = \nAllowedIPs = \n'}},
anna:{files:{'/etc/wireguard/anna.key':'aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\n','/etc/wireguard/anna.pub':'Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = \nAddress = \n\n[Peer]\n# the office\nPublicKey = \nEndpoint = \nAllowedIPs = \nPersistentKeepalive = 25\n'}},
cleo:{files:{'/etc/wireguard/cleo.key':'UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\n','/etc/wireguard/cleo.pub':'P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\n'}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}},echo:{port:445},dns:{zones:{'files.birch':'@ 300 A 10.1.0.20\n','www.example':'@ 300 A 203.0.113.10\n'}}}},
web:{serve:{http:{pages:{'/':'Hello from the internet\n'}}}}},
      open: 'anna',
      h: 290,
      cap: 'isp',
      goals: [
      { t: 'The two have shaken hands', f: function (n, h) { return (/latest handshake/.test(h.show('gate', 'sudo wg')) || (h.ping('anna', '10.8.0.1') && /latest handshake/.test(h.show('gate', 'sudo wg')))); } },
      { t: 'Anna opens the price list', f: function (n, h) { return (h.web('anna', 'http://10.1.0.20/').status === 200); } },
      { t: 'On the internet, one only sees WireGuard', f: function (n, h) { return (h.seen('wg', 'isp')); } },
      { t: 'The file server still isn\'t reachable from outside', f: function (n, h) { return (!h.open('web', '10.1.0.20', 80)); }, keep: true }
    ],
      ask: [
      { q: 'Whose private key is in Anna\'s file?', options: [['The office\'s', 'It never leaves the office. If it did, anybody could pretend to be the office.'], ['Her own', 'And in the office\'s file is the office\'s own. Only the public keys are exchanged.'], ['Both', 'One private key per computer, never more.']], answer: 1 }
    ],
      hint: '<code>sudo cat /etc/wireguard/anna.key</code> shows the key. In the editor, you can put it behind <code>PrivateKey = </code>.<br>At the office: <code>Address = 10.8.0.1/24</code>, <code>ListenPort = 51820</code>, and for Anna <code>AllowedIPs = 10.8.0.2/32</code>.<br>At Anna\'s: <code>Endpoint = 198.51.100.2:51820</code> and <code>AllowedIPs = 10.8.0.0/24, 10.1.0.0/24</code>. Then on both: <code>sudo wg-quick up wg0</code>.',
      solfiles: {
      'gate:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=
Address = 10.8.0.1/24
ListenPort = 51820

[Peer]
PublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=
AllowedIPs = 10.8.0.2/32
`,
      'anna:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=
Address = 10.8.0.2/24

[Peer]
PublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=
AllowedIPs = 10.8.0.0/24, 10.1.0.0/24
Endpoint = 198.51.100.2:51820
PersistentKeepalive = 25
`
    },
      solution: `@gate
sudo cat /etc/wireguard/server.pub
@anna
sudo cat /etc/wireguard/anna.pub
@write gate:/etc/wireguard/wg0.conf
@write anna:/etc/wireguard/wg0.conf
@gate
sudo wg-quick up wg0
@anna
sudo wg-quick up wg0
curl http://10.1.0.20/
sudo wg`
    },
    {
      id: 'wireguard-2',
      title: 'Cleo wants to come too',
      instructions: `<p>Cleo sits in a hotel and has made a pair of keys. Her file is finished and started: she is <code>10.8.0.3</code>. But she hears nothing from the office. Tell the office about her, without cutting Anna off, who is working at the moment.</p>`,
      kind: 'net',
      net: `laptop anna 9,18 ip=192.168.1.10/24 gw=192.168.1.1 dns=192.168.1.1 label="Anna, home"
router home 28,18 g0/0=192.168.1.1/24 g0/1=100.64.1.2/30 label="Home router"
laptop cleo 9,76 ip=172.16.5.20/24 gw=172.16.5.1 dns=172.16.5.1 label="Cleo, hotel"
router hotel 28,76 g0/0=172.16.5.1/24 g0/1=100.64.2.2/30 label="Hotel"
router isp 48,47 count=4 g0/0=100.64.1.1/30 g0/1=100.64.2.1/30 g0/2=198.51.100.1/30 g0/3=203.0.113.1/24 label=Internet
server web 48,86 ip=203.0.113.10/24 gw=203.0.113.1 label="www.example"
server gate 70,47 cards=wan,lan ip=198.51.100.2/30 gw=198.51.100.1 label="gate, office"
server files 91,47 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
anna -- home:g0/0
home:g0/1 -- isp:g0/0 ms=5
cleo -- hotel:g0/0
hotel:g0/1 -- isp:g0/1 ms=8
isp:g0/3 -- web
isp:g0/2 -- gate:wan ms=5
gate:lan -- files
config home
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.1.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end
config hotel
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.2.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end`,
      more: {gate:{forward:true,more:[{on:'lan',ip:'10.1.0.1/24'}],serve:{nft:true,wg:true},files:{'/etc/nftables.conf':'table ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n','/etc/wireguard/server.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/server.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\nAddress = 10.8.0.1/24\nListenPort = 51820\n\n[Peer]\nPublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\nAllowedIPs = 10.8.0.2/32\n'}},
anna:{files:{'/etc/wireguard/anna.key':'aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\n','/etc/wireguard/anna.pub':'Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
cleo:{files:{'/etc/wireguard/cleo.key':'UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\n','/etc/wireguard/cleo.pub':'P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\nAddress = 10.8.0.3/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}},echo:{port:445},dns:{zones:{'files.birch':'@ 300 A 10.1.0.20\n','www.example':'@ 300 A 203.0.113.10\n'}}}},
web:{serve:{http:{pages:{'/':'Hello from the internet\n'}}}}},
      open: 'gate',
      h: 280,
      cap: 'gate',
      goals: [
      { t: 'Cleo opens the price list', f: function (n, h) { return (h.web('cleo', 'http://10.1.0.20/').status === 200); } },
      { t: 'Anna still reaches it too', f: function (n, h) { return (h.web('anna', 'http://10.1.0.20/').status === 200); }, keep: true },
      { t: 'Behind Cleo\'s key, there is exactly one address', f: function (n, h) { return (/P9xqSsy528QpS2Wx\/j0cUfVslziGC0VxJvfNAOYZOSQ=[\s\S]*?allowed ips: 10\.8\.0\.3\/32/.test(h.show('gate', 'sudo wg'))); } }
    ],
      ask: [
      { q: 'What did the office do with Cleo\'s first calls?', options: [['It said nothing at all', 'You see the calls in the list of packets, every five seconds, and never an answer.'], ['It asked her for a password', 'WireGuard doesn\'t know passwords.'], ['It answered: "unknown key"', 'That would tell a stranger that something is there.']], answer: 0 }
    ],
      hint: '<code>sudo cat /etc/wireguard/cleo.pub</code> on Cleo\'s laptop.<br>Either add a <code>[Peer]</code> part to the file on <code>gate</code> and restart with <code>sudo systemctl restart wg-quick@wg0</code>, or while it\'s running: <code>sudo wg set wg0 peer KEY allowed-ips 10.8.0.3/32</code>.',
      solution: `@cleo
sudo wg
sudo cat /etc/wireguard/cleo.pub
@gate
sudo wg set wg0 peer P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ= allowed-ips 10.8.0.3/32
@wait 8
@gate
sudo wg
@cleo
curl http://10.1.0.20/`
    }
  ],
  quiz: [
    { q: 'What identifies a peer in WireGuard?', options: ['Its IP address', 'A user name and a password', 'Its public key', 'A certificate from an authority'], answer: 2, explain: 'The address may change as often as it likes.' },
    { q: 'On the server, you write <code>AllowedIPs = 10.8.0.0/24</code> behind the key of one laptop. What is wrong with that?', options: ['This laptop may now use the address of any colleague, and gets the answers meant for others', 'Nothing, that\'s how it should be', 'The laptop can\'t connect', 'It has to be an IPv6 address'], answer: 0, explain: 'On the server, each laptop gets exactly its own address, with /32.' },
    { q: '<code>wg</code> shows a peer, but no line "latest handshake". What do you check?', options: ['The web page behind it', 'The price of the licence', 'The DNS name of the web server', 'The keys on both sides, the endpoint, and whether UDP gets through'], answer: 3, explain: 'WireGuard never says what is wrong. Silence can mean any of the three.' },
    { q: 'What is PersistentKeepalive for?', options: ['It makes the encryption stronger', 'It keeps the entry in the NAT router alive, so that the other side can also begin', 'It renews the private key', 'It measures the speed'], answer: 1, explain: 'Every 25 seconds, a packet of 32 bytes.' }
  ],
  project:
  {
    id: 'wireguard-p',
    title: 'Two sites with two small computers',
    instructions: `<p>Not every shop needs a big router. In the office and in the shop, there is a small Linux computer each that serves as the gateway: <code>gate</code> and <code>till</code>. The shop's gateway sits behind its provider's box, so it can't be called from outside.</p>
<p>Join <code>10.1.0.0/24</code> and <code>10.2.0.0/24</code> with WireGuard, so that both sides can begin a conversation. The keys lie in <code>/etc/wireguard/</code>. The tunnel addresses are <code>10.9.0.1</code> (office) and <code>10.9.0.2</code> (shop).</p>`,
    kind: 'net',
    net: `laptop anna 8,46 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server gate 25,46 cards=wan,lan ip=198.51.100.2/30 gw=198.51.100.1 label="gate, office"
router isp 43,46 g0/0=198.51.100.1/30 g0/1=100.64.1.1/30 label=Internet
router box 60,46 g0/0=192.168.1.1/24 g0/1=100.64.1.2/30 label="Provider's box"
server till 77,46 cards=wan,lan ip=192.168.1.10/24 gw=192.168.1.1 label="till, shop"
server lena 92,46 ip=10.2.0.10/24 gw=10.2.0.1 label="Lena, shop"
anna -- gate:lan
gate:wan -- isp:g0/0 ms=5
isp:g0/1 -- box:g0/1 ms=5
box:g0/0 -- till:wan
till:lan -- lena
config box
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.1.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end`,
    more: {gate:{forward:true,more:[{on:'lan',ip:'10.1.0.1/24'}],files:{'/etc/wireguard/gate.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/gate.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n'}},
till:{forward:true,more:[{on:'lan',ip:'10.2.0.1/24'}],files:{'/etc/wireguard/till.key':'sGer+t/6RAFJe8en1zPY1Ia0j7wi+7bOUNznQZTk/mg=\n','/etc/wireguard/till.pub':'YNf+iRHH43ZCK09HMyxW4A08Cs/Ig9usQ5+qWFIo3HA=\n'}},
anna:{serve:{http:{pages:{'/':'Orders for the shop\n'}}}},
lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}}},
    open: 'gate',
    h: 270,
    cap: 'isp',
    newfile: true,
    goals: [
    { t: 'Lena opens the orders in the office', f: function (n, h) { return (h.web('lena', 'http://10.1.0.10/').status === 200); } },
    { t: 'Anna opens the stock list, although the shop can\'t be called from outside', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
    { t: 'Both files name exactly the networks behind the other end', f: function (n, h) { return (/allowed ips:.*10\.2\.0\.0\/24/.test(h.show('gate', 'sudo wg')) && /allowed ips:.*10\.1\.0\.0\/24/.test(h.show('till', 'sudo wg'))); } },
    { t: 'No private address is seen on the internet', f: function (n, h) { return (!h.seen('ip.src == 10.1.0.10 && !wg', 'isp')); }, keep: true }
  ],
    hint: 'On <code>gate</code>, behind the shop\'s key: <code>AllowedIPs = 10.9.0.2/32, 10.2.0.0/24</code>. No <code>Endpoint</code>, since nobody can call the shop.<br>On <code>till</code>: <code>Endpoint = 198.51.100.2:51820</code>, <code>AllowedIPs = 10.9.0.1/32, 10.1.0.0/24</code> and <code>PersistentKeepalive = 25</code>, so that the way stays open.',
    solfiles: {
    'gate:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=
Address = 10.9.0.1/24
ListenPort = 51820

[Peer]
PublicKey = YNf+iRHH43ZCK09HMyxW4A08Cs/Ig9usQ5+qWFIo3HA=
AllowedIPs = 10.9.0.2/32, 10.2.0.0/24
`,
    'till:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = sGer+t/6RAFJe8en1zPY1Ia0j7wi+7bOUNznQZTk/mg=
Address = 10.9.0.2/24

[Peer]
PublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=
AllowedIPs = 10.9.0.1/32, 10.1.0.0/24
Endpoint = 198.51.100.2:51820
PersistentKeepalive = 25
`
  },
    solution: `@write gate:/etc/wireguard/wg0.conf
@write till:/etc/wireguard/wg0.conf
@gate
sudo wg-quick up wg0
@till
sudo wg-quick up wg0
@anna
curl http://10.2.0.10/
@lena
curl http://10.1.0.10/
@gate
sudo wg`
  }
});

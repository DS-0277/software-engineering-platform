window.LESSONS.push({
  id: 'fix-vpn',
  title: 'Break-fix: tunnels',
  summary: 'Five tunnels that never come up, or are up and carry nothing.',
  sections: [
    {
      heading: 'Two different illnesses',
      html: `
<p>Every VPN ticket belongs to one of two kinds, and the first question separates them: <b>has there been a handshake?</b></p>
<ul><li><b>No handshake</b>: the two haven't come to an understanding. Look at the address of the other end, UDP on the way, keys, names and methods. Routes don't matter yet.</li><li><b>A handshake, but nothing gets through</b>: keys and methods are fine, leave them alone! Now it's about routes, allowed addresses, forwarding, firewall rules and size.</li></ul>
`
    },
    {
      heading: 'Where to look',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>IPsec on Cisco</th><th>WireGuard</th></tr><tr><td>Was there a handshake?</td><td><code>show crypto ikev2 sa</code>: READY</td><td><code>sudo wg</code>: latest handshake</td></tr><tr><td>Why not?</td><td><code>show logging</code></td><td>It never says. Look at the packets</td></tr><tr><td>Does it carry in both directions?</td><td><code>show crypto ipsec sa</code>: encaps, decaps</td><td><code>sudo wg</code>: transfer</td></tr><tr><td>Does the route lead inside?</td><td><code>show ip route</code></td><td><code>ip route get 10.1.0.20</code></td></tr><tr><td>Does the size fit?</td><td><code>ping</code> with <code>-M do -s 1400</code></td><td>The same</td></tr></table></div>
<p>The two counters are worth gold. If <b>only the outgoing one</b> counts, the other side, or the way back, is to blame. If <b>not even that one</b> counts, your packets never get into the tunnel: a route is missing.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-vpn-1',
      title: 'Ticket 1: "no proposal chosen"',
      instructions: `<p>"We bought a new router for the shop. Same key, same addresses, copied from the manual. The tunnel doesn't come up." It is about <code>r2</code>. The office is not to be changed, five other sites depend on it.</p>`,
      kind: 'net',
      net: `laptop anna 9,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 9,74 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
switch sw1 23,48 label=" "
router r1 38,48 g0/0=10.1.0.1/24 g0/1=203.0.113.2/30 label="r1, office"
router isp 56,48 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 label="Provider"
router r2 74,48 g0/0=10.2.0.1/24 g0/1=198.51.100.2/30 label="r2, shop"
server lena 92,48 ip=10.2.0.10/24 gw=10.2.0.1 label="Lena, shop"
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- r2:g0/1 ms=5
r2:g0/0 -- lena
config r1
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 crypto ikev2 keyring KEYS
  peer SHOP
   address 198.51.100.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
 crypto ikev2 profile SHOP
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile SHOP
 interface Tunnel0
  ip address 10.255.0.1 255.255.255.252
  tunnel source g0/1
  tunnel destination 198.51.100.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 10.2.0.0 255.255.255.0 10.255.0.2
end
config r2
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal MANUAL
  encryption aes-cbc-128
  integrity sha1
  group 2
 crypto ikev2 policy SITES
  proposal MANUAL
 crypto ikev2 profile OFFICE
  match identity remote address 203.0.113.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile OFFICE
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 10.1.0.0 255.255.255.0 10.255.0.1
end`,
      more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}}}}},
      open: 'r2',
      h: 270,
      cap: 'isp',
      goals: [
      { t: 'You have found the reason in a log', f: function (n, h) { return (h.saw('r2', /NEG_ABORT.*proposal/) || h.saw('r1', /NEG_ABORT.*proposal/)); } },
      { t: 'The routers have agreed on keys', f: function (n, h) { return (/READY/.test(h.show('r2', 'show crypto ikev2 sa'))); } },
      { t: 'With the strong methods', f: function (n, h) { return (/AES-GCM, keysize: 256.*DH Grp:20/.test(h.show('r2', 'show crypto ikev2 sa'))); } },
      { t: 'Anna opens the stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
      { t: 'The office is unchanged', f: function (n, h) { return (/encryption aes-gcm-256\n +prf sha384\n +group 20/.test(h.config('r1')) && !/aes-cbc/.test(h.config('r1'))); }, keep: true }
    ],
      ask: [
      { q: 'What does this message rule out from the start?', options: [['A wrong key and a missing route', 'The key is only checked in the second step, the route doesn\'t matter until there is a tunnel.'], ['A mistake on the shop\'s router', 'That\'s where it was.'], ['A different set of methods', 'That\'s exactly what it says.']], answer: 0 }
    ],
      hint: 'Compare: <code>show running-config | section proposal</code> on both routers.<br>On r2: a proposal <code>GOOD</code> with <code>encryption aes-gcm-256</code>, <code>prf sha384</code>, <code>group 20</code>. Then in <code>crypto ikev2 policy SITES</code>: <code>no proposal MANUAL</code> and <code>proposal GOOD</code>.',
      solution: `@r2
enable
show logging
show running-config | section proposal
@r1
enable
show running-config | section proposal
@r2
configure terminal
crypto ikev2 proposal GOOD
encryption aes-gcm-256
prf sha384
group 20
exit
crypto ikev2 policy SITES
no proposal MANUAL
proposal GOOD
end
@wait 30
@r2
show crypto ikev2 sa
@anna
curl http://10.2.0.10/`
    },
    {
      id: 'fix-vpn-2',
      title: 'Ticket 2: READY, but nothing comes back',
      instructions: `<p>"The tunnel is up, I can see READY on both sides! But Anna can't open the stock list." Yesterday, somebody put an access list on the office's outer interface, "only what is needed".</p>`,
      kind: 'net',
      net: `laptop anna 9,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 9,74 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
switch sw1 23,48 label=" "
router r1 38,48 g0/0=10.1.0.1/24 g0/1=203.0.113.2/30 label="r1, office"
router isp 56,48 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 label="Provider"
router r2 74,48 g0/0=10.2.0.1/24 g0/1=198.51.100.2/30 label="r2, shop"
server lena 92,48 ip=10.2.0.10/24 gw=10.2.0.1 label="Lena, shop"
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- r2:g0/1 ms=5
r2:g0/0 -- lena
config r1
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 ip access-list extended OUTSIDE
  permit udp host 198.51.100.2 host 203.0.113.2 eq isakmp
  permit icmp any any
  deny ip any any
 crypto ikev2 keyring KEYS
  peer SHOP
   address 198.51.100.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 profile SHOP
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile SHOP
 interface Tunnel0
  ip address 10.255.0.1 255.255.255.252
  tunnel source g0/1
  tunnel destination 198.51.100.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 10.2.0.0 255.255.255.0 10.255.0.2
 interface g0/1
  ip access-group OUTSIDE in
end
config r2
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 profile OFFICE
  match identity remote address 203.0.113.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile OFFICE
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 10.1.0.0 255.255.255.0 10.255.0.1
end`,
      more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}}}}},
      open: 'r1',
      h: 270,
      cap: 'r1',
      goals: [
      { t: 'You have compared the two counters', f: function (n, h) { return (h.saw('r1', /pkts encaps: [1-9][\s\S]*pkts decaps: 0/)); } },
      { t: 'Anna opens the stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
      { t: 'The list is still in place, and not open for everything', f: function (n, h) { return (/ip access-group OUTSIDE in/.test(h.config('r1')) && !/permit ip any any/.test(h.config('r1')) && !/permit esp any any/.test(h.config('r1'))); }, keep: true }
    ],
      ask: [
      { q: 'Why was the handshake fine, although the access list was wrong?', options: [['The handshake goes over TCP', 'It is UDP too.'], ['The handshake uses UDP 500, the data ESP, which is a different protocol', 'One of them was permitted, the other was forgotten. The numbers <code>encaps</code> and <code>decaps</code> show it at once.'], ['Access lists don\'t apply to routers', 'They apply to everything that comes in there.']], answer: 1 }
    ],
      hint: '<code>show access-lists</code>: which rule counts up when Anna tries it?<br><code>ip access-list extended OUTSIDE</code>, then <code>5 permit esp host 198.51.100.2 host 203.0.113.2</code>',
      solution: `@anna
ping -c 3 10.2.0.10
@r1
enable
show crypto ikev2 sa
show crypto ipsec sa
show access-lists
configure terminal
ip access-list extended OUTSIDE
5 permit esp host 198.51.100.2 host 203.0.113.2
end
@anna
curl http://10.2.0.10/`
    },
    {
      id: 'fix-vpn-3',
      title: 'Ticket 3: since Cleo got in, Anna is out',
      instructions: `<p>"I set up the VPN for Cleo yesterday. It runs perfectly for her! But since then, Anna can't get in any more. I didn't touch her at all, I only copied her part and changed the key."</p>`,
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
      more: {gate:{forward:true,more:[{on:'lan',ip:'10.1.0.1/24'}],serve:{nft:true,wg:true},files:{'/etc/nftables.conf':'table ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n','/etc/wireguard/server.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/server.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\nAddress = 10.8.0.1/24\nListenPort = 51820\n\n[Peer]\nPublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\nAllowedIPs = 10.8.0.2/32\n\n[Peer]\nPublicKey = P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\nAllowedIPs = 10.8.0.2/32\n'}},
anna:{files:{'/etc/wireguard/anna.key':'aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\n','/etc/wireguard/anna.pub':'Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
cleo:{files:{'/etc/wireguard/cleo.key':'UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\n','/etc/wireguard/cleo.pub':'P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}},echo:{port:445},dns:{zones:{'files.birch':'@ 300 A 10.1.0.20\n','www.example':'@ 300 A 203.0.113.10\n'}}}},
web:{serve:{http:{pages:{'/':'Hello from the internet\n'}}}}},
      open: 'gate',
      h: 280,
      cap: 'gate',
      goals: [
      { t: 'Anna opens the price list', f: function (n, h) { return (h.web('anna', 'http://10.1.0.20/').status === 200); } },
      { t: 'Cleo opens it too, with an address of her own', f: function (n, h) { return (h.web('cleo', 'http://10.1.0.20/').status === 200 && !/10\.8\.0\.2\//.test(h.show('cleo', 'ip addr show wg0'))); } },
      { t: 'Each key has exactly one address', f: function (n, h) { return ((h.show('gate', 'sudo wg').match(/allowed ips: 10\.8\.0\.\d+\/32\n/g) || []).length === 2); } }
    ],
      ask: [
      { q: 'What does <code>wg</code> show at Anna\'s key, as long as it is broken?', options: [['A wrong endpoint', 'The office learns it from her packets.'], ['No handshake', 'The handshake works, the key is right.'], ['A handshake, but <code>allowed ips: (none)</code>', 'An address can only belong to one peer. The last one in the file took it away from the first.']], answer: 2 }
    ],
      hint: '<code>sudo wg</code> on <code>gate</code>. Look at the line <code>allowed ips</code> for each peer.<br>Cleo needs a new address, for example <code>10.8.0.3</code>, in two places: in her own file and on <code>gate</code>.',
      solfiles: {
      'gate:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=
Address = 10.8.0.1/24
ListenPort = 51820

[Peer]
PublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=
AllowedIPs = 10.8.0.2/32

[Peer]
PublicKey = P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=
AllowedIPs = 10.8.0.3/32
`,
      'cleo:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=
Address = 10.8.0.3/24

[Peer]
PublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=
AllowedIPs = 10.8.0.0/24, 10.1.0.0/24
Endpoint = 198.51.100.2:51820
PersistentKeepalive = 25
`
    },
      solution: `@gate
sudo wg
@write gate:/etc/wireguard/wg0.conf
@write cleo:/etc/wireguard/wg0.conf
@gate
sudo systemctl restart wg-quick@wg0
@cleo
sudo wg-quick down wg0
sudo wg-quick up wg0
curl http://10.1.0.20/
@anna
curl http://10.1.0.20/
@gate
sudo wg`
    },
    {
      id: 'fix-vpn-4',
      title: 'Ticket 4: only as far as the front door',
      instructions: `<p>"The new gateway is running. I can ping it through the tunnel, <code>10.8.0.1</code> answers. But behind it, everything is dead: no file server, no price list." Two things are wrong, one at Anna's and one on <code>gate</code>.</p>`,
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
      more: {gate:{more:[{on:'lan',ip:'10.1.0.1/24'}],serve:{nft:true,wg:true},files:{'/etc/nftables.conf':'table ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n','/etc/wireguard/server.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/server.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\nAddress = 10.8.0.1/24\nListenPort = 51820\n\n[Peer]\nPublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\nAllowedIPs = 10.8.0.2/32\n'}},
anna:{files:{'/etc/wireguard/anna.key':'aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\n','/etc/wireguard/anna.pub':'Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
cleo:{files:{'/etc/wireguard/cleo.key':'UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\n','/etc/wireguard/cleo.pub':'P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\n'}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}},echo:{port:445},dns:{zones:{'files.birch':'@ 300 A 10.1.0.20\n','www.example':'@ 300 A 203.0.113.10\n'}}}},
web:{serve:{http:{pages:{'/':'Hello from the internet\n'}}}}},
      open: 'anna',
      h: 280,
      cap: 'gate',
      goals: [
      { t: 'The gateway answers through the tunnel', f: function (n, h) { return (h.ping('anna', '10.8.0.1')); }, keep: true },
      { t: 'On Anna\'s laptop, the office\'s network leads into the tunnel', f: function (n, h) { return (/dev wg0/.test(h.show('anna', 'ip route get 10.1.0.20'))); } },
      { t: 'The gateway passes packets on', f: function (n, h) { return (/= 1/.test(h.show('gate', 'sysctl net.ipv4.ip_forward'))); } },
      { t: 'Anna opens the price list', f: function (n, h) { return (h.web('anna', 'http://10.1.0.20/').status === 200); } }
    ],
      ask: [
      { q: 'Anna\'s <code>transfer</code> counter didn\'t move while she tried. What did that tell you?', options: [['The office\'s key is wrong', 'The gateway answered through the tunnel.'], ['The file server is switched off', 'You can\'t know that yet, nothing arrived there.'], ['Her packets never went into the tunnel, so begin with the route on her laptop', '<code>AllowedIPs</code> lacked the network behind the office.']], answer: 2 }
    ],
      hint: '<code>ip route get 10.1.0.20</code> on Anna\'s laptop: which interface?<br>In her file: <code>AllowedIPs = 10.8.0.0/24, 10.1.0.0/24</code>, then down and up again.<br>On <code>gate</code>: <code>sysctl net.ipv4.ip_forward</code>. A Linux computer only passes packets on when it is told to: <code>sudo sysctl -w net.ipv4.ip_forward=1</code>',
      solfiles: {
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
      solution: `@anna
ping -c 1 10.8.0.1
ip route get 10.1.0.20
@write anna:/etc/wireguard/wg0.conf
@anna
sudo wg-quick down wg0
sudo wg-quick up wg0
ping -c 2 -W 1 10.1.0.20
@gate
sysctl net.ipv4.ip_forward
sudo sysctl -w net.ipv4.ip_forward=1
@anna
curl http://10.1.0.20/`
    }
  ],
  quiz: [
    { q: 'A tunnel has a handshake, but carries nothing. What do you leave alone?', options: ['The routes', 'The firewall rules', 'The keys and methods', 'The allowed addresses'], answer: 2, explain: 'The handshake has proved that they fit.' },
    { q: '<code>encaps</code> is 0, although Anna sends. Where is the mistake?', options: ['On our own router: the packets don\'t get into the tunnel, for example because a route is missing', 'On the provider\'s line', 'At the other end', 'In the pre-shared key'], answer: 0, explain: 'What isn\'t locked can\'t be lost on the way.' },
    { q: 'Two peers have the same address in AllowedIPs. What happens in WireGuard?', options: ['Both share the traffic', 'The program refuses to start', 'The first one keeps it', 'The last one gets it, the other loses it without a message'], answer: 3, explain: 'An address belongs to exactly one key.' },
    { q: 'Ping works through the VPN, web pages hang after the first few lines. Which test do you run?', options: ['<code>wg genkey</code>', '<code>ping</code> with "don\'t fragment" and growing sizes', '<code>nslookup</code>', '<code>arp -a</code>'], answer: 1, explain: 'Then set <code>ip tcp adjust-mss</code>, or a smaller <code>MTU =</code> in the WireGuard file.' }
  ],
  project:
  {
    id: 'fix-vpn-p',
    title: 'Opening day at the harbour',
    instructions: `<p>The shop opens in an hour, and the tunnel was set up "by phone". Three mistakes are hidden on <code>r2</code>, one behind the other: you only see the next one when you have repaired the one before. The office's side is right. The agreed key is <code>Harbour-oak-7431</code>.</p>`,
    kind: 'net',
    net: `laptop anna 9,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 9,74 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
switch sw1 23,48 label=" "
router r1 38,48 g0/0=10.1.0.1/24 g0/1=203.0.113.2/30 label="r1, office"
router isp 56,48 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 label="Provider"
router r2 74,48 g0/0=10.2.0.1/24 g0/1=198.51.100.2/30 label="r2, shop"
server lena 92,48 ip=10.2.0.10/24 gw=10.2.0.1 label="Lena, shop"
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- r2:g0/1 ms=5
r2:g0/0 -- lena
config r1
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 crypto ikev2 keyring KEYS
  peer SHOP
   address 198.51.100.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 profile SHOP
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile SHOP
 interface Tunnel0
  ip address 10.255.0.1 255.255.255.252
  tunnel source g0/1
  tunnel destination 198.51.100.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 10.2.0.0 255.255.255.0 10.255.0.2
end
config r2
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7413
 crypto ikev2 profile OFFICE
  match identity remote address 203.0.113.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-aes 256 esp-sha256-hmac
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile OFFICE
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 10.1.0.0 255.255.255.0 198.51.100.1
end`,
    more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}}}}},
    open: 'r2',
    h: 280,
    cap: 'isp',
    goals: [
    { t: 'The keys are agreed on', f: function (n, h) { return (/READY/.test(h.show('r2', 'show crypto ikev2 sa'))); } },
    { t: 'Packets are locked with AES-GCM', f: function (n, h) { return (/esp-gcm-256/.test(h.show('r2', 'show crypto ipsec sa'))); } },
    { t: 'Anna opens the stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
    { t: 'Lena opens the price list', f: function (n, h) { return (h.web('lena', 'http://10.1.0.20/').status === 200); } },
    { t: 'The office\'s side is unchanged', f: function (n, h) { return (/pre-shared-key Harbour-oak-7431/.test(h.config('r1')) && /esp-gcm 256/.test(h.config('r1'))); }, keep: true }
  ],
    hint: 'First: <code>show logging</code>. "Auth exchange failed" means: compare the key letter by letter.<br>Then the log talks about an IPsec proposal: compare <code>crypto ipsec transform-set</code> on both sides.<br>Now it\'s READY, but nothing gets through. Where does <code>show ip route 10.1.0.0</code> lead on r2?',
    solution: `@r2
enable
show logging
configure terminal
crypto ikev2 keyring KEYS
peer OFFICE
pre-shared-key Harbour-oak-7431
end
@wait 25
@r2
show logging
configure terminal
crypto ipsec transform-set STRONG esp-gcm 256
end
@wait 25
@r2
show crypto ikev2 sa
show ip route
configure terminal
no ip route 10.1.0.0 255.255.255.0 198.51.100.1
ip route 10.1.0.0 255.255.255.0 10.255.0.1
end
@anna
curl http://10.2.0.10/
@lena
curl http://10.1.0.20/`
  }
});

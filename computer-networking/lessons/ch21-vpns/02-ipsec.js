window.LESSONS.push({
  id: 'ipsec',
  title: 'IPsec: two sites, one lock',
  summary: 'How two routers prove who they are, agree on keys, and lock every packet between them.',
  sections: [
    {
      heading: 'The old standard that everybody speaks',
      html: `
<p>GRE carries, but it doesn't protect. <b>IPsec</b> does. It is a family of standards, and firewalls and routers of every maker speak it, as do Windows, macOS, phones and every cloud. When two companies join their networks, it is almost always IPsec.</p>
<p>It has two parts with two jobs:</p>
<div class="tbl"><table><tr><th>Part</th><th>What for</th><th>On the wire</th></tr><tr><td><b>IKEv2</b></td><td>Getting to know each other: prove who you are, agree on methods, make keys</td><td>UDP port 500, or 4500</td></tr><tr><td><b>ESP</b></td><td>The real work: lock and carry every packet</td><td>IP protocol 50, no ports</td></tr></table></div>
<p>What both have agreed on is called a <b>security association</b>, SA for short. There is one for IKE itself, and one for each direction of the data.</p>
`
    },
    {
      heading: 'The handshake',
      html: `
<ol><li><b>IKE_SA_INIT</b>: "I can do AES-GCM with group 19. Here is my half of a key." The other side answers with its choice and its own half. From now on, both have a shared secret, and everything that follows is encrypted.</li><li><b>IKE_AUTH</b>: "I am 203.0.113.2, and here is the proof." The proof is made with a <b>pre-shared key</b> or, better for many sites, with a <b>certificate</b>. In the same breath, they agree on the first SA for data.</li></ol>
<p>After an hour or so, the data keys are changed, without anybody noticing. With <b>PFS</b> (perfect forward secrecy), a new key exchange is done for that. Then a stolen key opens only a small part of the past.</p>
`
    },
    {
      heading: 'What ESP does to a packet',
      html: `
<ul><li><b>Tunnel mode</b> packs the whole packet, including its addresses. This is what one uses between sites.</li><li><b>Transport mode</b> leaves the old IP header and locks only what is behind it. It is used when something else already does the packing, for example GRE.</li></ul>
<p>ESP has no ports. A home router that translates addresses by port doesn't know what to do with it. So the two ends test during the first message whether somebody changes addresses on the way. If so, they put everything into <b>UDP port 4500</b>. This is called NAT traversal, and it happens on its own.</p>
`
    },
    {
      heading: 'Which methods today?',
      html: `
<div class="tbl"><table><tr><th>Take</th><th>Leave alone</th></tr><tr><td>IKEv2</td><td>IKEv1. It has been officially outdated since 2023</td></tr><tr><td>AES-GCM with 128 or 256 bits</td><td>DES, 3DES, MD5, SHA-1</td></tr><tr><td>Group 19, 20 or 21, or 14 at the least</td><td>Group 1, 2, 5</td></tr><tr><td>Certificates, or a long random key</td><td><code>cisco123</code>, or the same key for all sites</td></tr></table></div>
<p>Against future quantum computers, IKEv2 can do a second key exchange on top of the first one (RFC 9370), for example with <b>ML-KEM</b>. The first products can do that; at the time of writing, the last details are being standardised.</p>
`
    },
    {
      heading: 'On a Cisco router',
      html: `
<p>It looks like a lot, but it's a chain. Each part names the one before it:</p>
<p>Without a proposal of your own, both routers use a good set of defaults for IKE. In older networks you will still meet <code>crypto map</code> with an access list that says which traffic is locked. It is called <b>policy-based</b>; the way above is <b>route-based</b>. A route is easier to understand, and OSPF works over it.</p>
`,
      examples: [
        { caption: 'From the secret to the interface', noRun: true, lang: 'console', code: `crypto ikev2 keyring KEYS              ! 1. the secret for one partner
 peer SHOP
  address 198.51.100.2
  pre-shared-key long-random-words
crypto ikev2 profile SHOP              ! 2. who the partner is, how to check
 match identity remote address 198.51.100.2 255.255.255.255
 authentication remote pre-share
 authentication local pre-share
 keyring local KEYS
crypto ipsec transform-set STRONG esp-gcm 256   ! 3. how packets are locked
crypto ipsec profile LOCK              ! 4. 2 and 3 together
 set transform-set STRONG
 set ikev2-profile SHOP
interface Tunnel0                      ! 5. and onto the tunnel
 tunnel mode ipsec ipv4
 tunnel protection ipsec profile LOCK` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ipsec-1',
      title: 'Lock the tunnel',
      instructions: `<p>The tunnel to the shop is still plain GRE. The other end, <code>r2</code>, has already been changed to IPsec, so nothing works at the moment. Look at how <code>r2</code> is set up, and build the matching part on <code>r1</code>. The shared key is <code>Harbour-oak-7431</code>.</p>`,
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
 interface Tunnel0
  ip address 10.255.0.1 255.255.255.252
  tunnel source g0/1
  tunnel destination 198.51.100.2
 ip route 10.2.0.0 255.255.255.0 10.255.0.2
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
      h: 280,
      cap: 'isp',
      goals: [
      { t: 'The two routers have agreed on keys', f: function (n, h) { return (/READY/.test(h.show('r1', 'show crypto ikev2 sa'))); } },
      { t: 'Anna opens Lena\'s stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
      { t: 'The provider only sees ESP', f: function (n, h) { return (h.seen('esp', 'isp')); } },
      { t: 'You have looked at the counters of the lock', f: function (n, h) { return (h.ran('r1', /sh\w* cry\w* ip\w* sa/)); } },
      { t: 'The private addresses stay out of the provider\'s sight', f: function (n, h) { return (!h.open('isp', '10.2.0.10', 80)); }, keep: true }
    ],
      ask: [
      { q: 'What does the provider still know?', options: [['Nothing at all', 'It carries the packets, so it knows from where to where.'], ['That Anna reads a stock list', 'Addresses, ports and contents are inside.'], ['That 203.0.113.2 and 198.51.100.2 are talking, when and how much', 'The outer addresses can\'t be hidden, the packets need them.']], answer: 2 }
    ],
      hint: '<code>r2</code> shows you the pattern: <code>show running-config | section crypto</code>. On r1, the partner is <code>198.51.100.2</code>.<br>In the end on the interface: <code>tunnel mode ipsec ipv4</code> and <code>tunnel protection ipsec profile LOCK</code>.<br>If it doesn\'t come up: <code>show logging</code> names the reason.',
      solution: `@r2
enable
show running-config | section crypto
@r1
enable
configure terminal
crypto ikev2 keyring KEYS
peer SHOP
address 198.51.100.2
pre-shared-key Harbour-oak-7431
exit
exit
crypto ikev2 profile SHOP
match identity remote address 198.51.100.2 255.255.255.255
authentication remote pre-share
authentication local pre-share
keyring local KEYS
exit
crypto ipsec transform-set STRONG esp-gcm 256
mode tunnel
exit
crypto ipsec profile LOCK
set transform-set STRONG
set ikev2-profile SHOP
exit
interface Tunnel0
tunnel mode ipsec ipv4
tunnel protection ipsec profile LOCK
end
@wait 20
@r1
show crypto ikev2 sa
@anna
curl http://10.2.0.10/
@r1
show crypto ipsec sa`
    },
    {
      id: 'ipsec-2',
      title: 'Read the four signs',
      instructions: `<p>The tunnel is up. Before something breaks, get to know its healthy state: the commands that you will need later, when it doesn't work any more. Then throw the keys away once, and watch both routers make new ones.</p>`,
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
      h: 260,
      cap: 'isp',
      goals: [
      { t: 'You have seen that the partner is known', f: function (n, h) { return (h.ran('r1', /sh\w* cry\w* ikev2 sa/)); } },
      { t: 'You have seen packets counted in both directions', f: function (n, h) { return (h.saw('r1', /pkts encaps: [1-9][\s\S]*pkts decaps: [1-9]/)); } },
      { t: 'You have thrown the keys away', f: function (n, h) { return (h.ran('r1', /clear cry/)); } },
      { t: 'You have caught the new handshake at the provider', f: function (n, h) { return (h.seen('isakmp', 'isp')); } }
    ],
      ask: [
      { q: '<code>encaps</code> counts up, <code>decaps</code> stays at 0. What does that mean?', options: [['The key is wrong', 'Then there would be no tunnel at all, and <code>encaps</code> would stay at 0.'], ['Everything is fine', 'A conversation needs both directions.'], ['We lock and send, but nothing comes back', 'The mistake is on the way, or at the other end: ESP is blocked, or the other side has no route back.']], answer: 2 }
    ],
      hint: 'First send something through: <code>ping -c 4 10.2.0.10</code> on Anna\'s laptop. Then <code>show crypto ipsec sa</code>.<br><code>clear crypto session</code>, and look into the list of packets.',
      solution: `@anna
ping -c 4 10.2.0.10
@r1
enable
show crypto ikev2 sa
show crypto ipsec sa
show crypto session
clear crypto session
@wait 5
@r1
show logging
@anna
ping -c 2 10.2.0.10`
    }
  ],
  quiz: [
    { q: 'Which two jobs do IKEv2 and ESP share out?', options: ['IKEv2 encrypts the data, ESP compresses it', 'IKEv2 is for IPv4, ESP for IPv6', 'IKEv2 checks the partner and makes keys, ESP locks and carries the packets', 'They do the same thing, one of them is older'], answer: 2, explain: 'First you get to know each other, then you work.' },
    { q: 'What has to be allowed on a firewall between two IPsec routers?', options: ['TCP port 443', 'UDP 500 and 4500, and IP protocol 50 (ESP)', 'Only UDP 500', 'TCP 500 and 22'], answer: 1, explain: 'If only UDP 500 is open, the tunnel comes up and carries nothing.' },
    { q: 'Why do the ends sometimes put ESP into UDP port 4500?', options: ['It is faster', 'Because ESP is only allowed at night', 'To hide from the provider', 'Because a NAT router on the way needs port numbers'], answer: 3, explain: 'ESP has none. The ends notice the NAT during the first message.' },
    { q: 'In the log of r1: "Auth exchange failed". What do you compare first?', options: ['The pre-shared key on both sides', 'The MTU', 'The routes', 'The VLAN numbers'], answer: 0, explain: 'The methods already fit, otherwise it would never have got as far as the proof.' }
  ],
  project:
  {
    id: 'ipsec-p',
    title: 'A shop behind somebody else\'s router',
    instructions: `<p>At the market hall, the shop doesn't get a public address of its own. Its router <code>r2</code> sits behind the hall's router, which translates addresses. From outside, everybody in the hall is <code>198.51.100.2</code>.</p>
<p><code>r2</code> is ready and tries again and again. But <code>r1</code> turns it away: look at the log. Which name does <code>r2</code> give, and which one does <code>r1</code> expect? Change <code>r1</code>, and check that the packets travel in UDP.</p>`,
    kind: 'net',
    net: `laptop anna 8,24 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
router r1 25,48 g0/0=10.1.0.1/24 g0/1=203.0.113.2/30 label="r1, office"
router isp 43,48 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 label=Provider
router hall 60,48 g0/0=192.168.50.1/24 g0/1=198.51.100.2/30 label="Hall router, NAT"
router r2 77,48 g0/0=10.2.0.1/24 g0/1=192.168.50.20/24 label="r2, shop"
server lena 92,24 ip=10.2.0.10/24 gw=10.2.0.1 label="Lena, shop"
anna -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- hall:g0/1 ms=5
hall:g0/0 -- r2:g0/1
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
config hall
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end
config r2
 ip route 0.0.0.0 0.0.0.0 192.168.50.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 profile OFFICE
  match identity remote address 203.0.113.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
  identity local fqdn shop.birch.example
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
    more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}}},
    open: 'r1',
    h: 260,
    cap: 'isp',
    goals: [
    { t: 'You have found the name in the log', f: function (n, h) { return (h.saw('r1', /database for identity shop\.birch\.example/)); } },
    { t: 'The routers have agreed on keys', f: function (n, h) { return (/READY/.test(h.show('r1', 'show crypto ikev2 sa'))); } },
    { t: 'Anna opens Lena\'s stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
    { t: 'The locked packets travel in UDP 4500', f: function (n, h) { return (h.seen('udp.port == 4500 && esp', 'isp')); } },
    { t: 'r1 doesn\'t let just anybody in', f: function (n, h) { return (!/match identity remote any/.test(h.config('r1'))); }, keep: true }
  ],
    hint: '<code>show logging</code> on r1: "Failed to locate an item in the database for identity ...". That is the name that r2 gives.<br><code>crypto ikev2 profile SHOP</code>, then <code>match identity remote fqdn shop.birch.example</code>',
    solution: `@r1
enable
show logging
configure terminal
crypto ikev2 profile SHOP
match identity remote fqdn shop.birch.example
end
@wait 40
@r1
show crypto ikev2 sa
@anna
curl http://10.2.0.10/`
  }
});

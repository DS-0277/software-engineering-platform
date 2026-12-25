window.LESSONS.push({
  id: 'tunnels',
  title: 'A packet inside a packet',
  summary: 'What a tunnel is, what it costs, and what a VPN hides and doesn\'t hide.',
  sections: [
    {
      heading: 'Two offices, one provider between them',
      html: `
<p>Birch & Co. has opened a shop at the harbour. Lena works there, in the network <code>10.2.0.0/24</code>. The office uses <code>10.1.0.0/24</code>. Both have internet, but Anna can't reach Lena's stock list: addresses that begin with <code>10.</code> are private, and <b>no provider in the world carries them</b>.</p>
<p>The trick is old, and simple. The router in the office takes Anna's whole packet and puts it into a <b>second packet</b>. That one is addressed to the router in the shop, with public addresses. The router there takes the outer packet off, and what comes out is Anna's packet, untouched. This is called a <b>tunnel</b>.</p>
`
    },
    {
      heading: 'Three words',
      html: `
<ul><li><b>Encapsulate</b>: put a packet into another one. At the other end it is <b>decapsulated</b>.</li><li><b>Underlay</b>: the real network with the public addresses. It only sees two routers talking to each other.</li><li><b>Overlay</b>: the network that you have imagined on top. For Anna, the shop is one hop away, however many routers lie between.</li></ul>
<p>The simplest tunnel is called <b>GRE</b> (Generic Routing Encapsulation). On a Cisco router, it is an interface that isn't made of metal:</p>
<p>The first address belongs to the overlay, the last two lines name the underlay. After that, the tunnel is an interface like any other: routes lead into it, OSPF can run over it.</p>
`,
      examples: [
        { caption: 'A tunnel interface on the office router', noRun: true, lang: 'console', code: `interface Tunnel0
 ip address 10.255.0.1 255.255.255.252
 tunnel source GigabitEthernet0/1
 tunnel destination 198.51.100.2
ip route 10.2.0.0 255.255.255.0 10.255.0.2` }
      ]
    },
    {
      heading: 'What it costs',
      html: `
<p>The second set of headers takes up room. With GRE, 24 bytes are gone, with encryption more. An Ethernet cable carries 1500 bytes, so the packet inside has to be <b>smaller</b>. That is the cause of most strange tunnel problems: small packets get through, large ones don't.</p>
<p>Routers have two remedies. <code>ip mtu</code> tells the tunnel interface its size, so that it can report "too big" to the sender. And <code>ip tcp adjust-mss 1360</code> changes the size that two computers agree on when a TCP connection begins, so that no packet gets too big in the first place.</p>
`,
      tip: 'A tunnel isn\'t a lock. GRE, VXLAN and IP-in-IP pack, but they don\'t encrypt. Whoever stands on the way can read everything.'
    },
    {
      heading: 'What a VPN hides, and what it doesn\'t',
      html: `
<p>A <b>VPN</b> (virtual private network) is a tunnel that is also <b>encrypted</b> and where both ends have <b>proved who they are</b>.</p>
<div class="tbl"><table><tr><th></th><th>Somebody on the way sees</th><th>Somebody on the way doesn't see</th></tr><tr><td>Plain GRE</td><td>Everything, also the inner addresses</td><td></td></tr><tr><td>Encrypted tunnel</td><td>That two routers are talking, how much and when</td><td>Inner addresses, ports, contents</td></tr></table></div>
<p>And at the end of the tunnel, protection is over. Behind the other router, the packets travel as they always do. A VPN is no substitute for TLS, and it doesn't make a dangerous page harmless.</p>
`
    }
  ],
  exercises: [
    {
      id: 'tunnels-1',
      title: 'Build a tunnel to the shop',
      instructions: `<p>The office router <code>r1</code> has no way into the shop yet. The other end, <code>r2</code>, is ready: its tunnel address is <code>10.255.0.2/30</code>, and it expects you to come from <code>203.0.113.2</code>.</p>
<p>Build <code>Tunnel0</code> on <code>r1</code>, add the route to <code>10.2.0.0/24</code>, and open Lena's stock list from Anna's laptop. Then look at what the provider sees.</p>`,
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
end
config r2
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
 ip route 10.1.0.0 255.255.255.0 10.255.0.1
end`,
      more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}}}}},
      open: 'r1',
      h: 250,
      cap: 'isp',
      goals: [
      { t: 'Tunnel0 on r1 is up', f: function (n, h) { return (/Tunnel0 +10\.255\.0\.1 .*up +up/.test(h.show('r1', 'show ip interface brief'))); } },
      { t: 'Anna opens Lena\'s stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
      { t: 'The provider has carried it inside GRE', f: function (n, h) { return (h.seen('gre && http', 'isp')); } }
    ],
      ask: [
      { q: 'What could the provider read in this packet?', options: [['Everything: Anna\'s address, Lena\'s address and the stock list', 'GRE only packs. Click on the packet in the list and open the last layers.'], ['Nothing at all', 'The outer addresses are needed for the way, so they can always be read.'], ['Only the two routers\' addresses', 'That would be so with an encrypted tunnel.']], answer: 0 }
    ],
      hint: '<code>interface Tunnel0</code>, then <code>ip address 10.255.0.1 255.255.255.252</code>, <code>tunnel source g0/1</code>, <code>tunnel destination 198.51.100.2</code>.<br>The route: <code>ip route 10.2.0.0 255.255.255.0 10.255.0.2</code>',
      solution: `@anna
ping -c 1 10.2.0.10
@r1
enable
configure terminal
interface Tunnel0
ip address 10.255.0.1 255.255.255.252
tunnel source g0/1
tunnel destination 198.51.100.2
exit
ip route 10.2.0.0 255.255.255.0 10.255.0.2
end
show interfaces tunnel 0
@anna
curl http://10.2.0.10/
traceroute -n 10.2.0.10`
    },
    {
      id: 'tunnels-2',
      title: 'Find the size that still fits',
      instructions: `<p>How large may a packet be that goes through the tunnel in one piece? Send pings with <code>-M do</code> ("don't fragment") from Anna to <code>10.2.0.10</code>, and find the largest <code>-s</code> that gets an answer. Remember: ping counts only the payload, 28 bytes of headers come on top.</p>`,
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
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
 ip route 10.1.0.0 255.255.255.0 10.255.0.1
end`,
      more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}}}}},
      open: 'anna',
      h: 230,
      cap: 'isp',
      goals: [
      { t: 'A ping was too big, and the router said so', f: function (n, h) { return (h.saw('anna', /Frag needed.*mtu = 1476/)); } },
      { t: 'You have sent the largest one that fits', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /-s ?1448\b/.test(l.line) && /-M ?do/.test(l.line) && / 0% packet loss/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Where do the 24 bytes go?', options: [['Into the Ethernet header', 'It isn\'t part of the 1500 bytes.'], ['Into the encryption', 'GRE doesn\'t encrypt anything.'], ['20 bytes for the new IP header, 4 bytes for GRE', '1500 - 24 = 1476. Of those, 20 bytes are Anna\'s own IP header and 8 are ICMP: 1448 bytes are left.']], answer: 2 }
    ],
      hint: 'The answer of the router contains the number: <code>mtu = 1476</code>. Take off 28.',
      solution: `@anna
ping -c 1 -M do -s 1472 10.2.0.10
ping -c 1 -M do -s 1448 10.2.0.10
ping -c 1 -M do -s 1449 10.2.0.10`
    }
  ],
  quiz: [
    { q: 'Why can\'t Anna simply send a packet to 10.2.0.10 over the internet?', options: ['The provider blocks port 80', 'Private addresses have no route on the internet', 'Lena\'s computer has no gateway', '10.2.0.10 is an IPv6 address'], answer: 1, explain: 'Every company may use these addresses, so nobody on the internet knows where they are.' },
    { q: 'What does a router in the middle of the internet see of a GRE tunnel?', options: ['A packet from one public address to another, with a readable packet inside', 'Nothing, it is encrypted', 'Two packets, one after the other', 'Only an Ethernet frame'], answer: 0, explain: 'GRE packs, but it doesn\'t lock.' },
    { q: 'Small pings pass through the tunnel, large downloads hang. What do you suspect first?', options: ['The wrong password', 'A missing DNS entry', 'The size: with the extra headers, the packets are too large, and the message about it doesn\'t arrive', 'A duplicate address'], answer: 2, explain: 'Remedies: allow ICMP "packet too big", and set <code>ip tcp adjust-mss</code>.' },
    { q: 'A tunnel goes up and down every few seconds, and the log says "recursive routing". What happened?', options: ['The keys have expired', 'Two tunnels have the same number', 'The cable is loose', 'The router has learned a way to the tunnel\'s other end that leads through the tunnel'], answer: 3, explain: 'The outer packets have to take the real way. Keep the public addresses out of the overlay\'s routing.' }
  ],
  project:
  {
    id: 'tunnels-p',
    title: 'Let the routers learn the way',
    instructions: `<p>With two networks, two static routes are enough. With twenty, nobody wants to type them. Let <b>OSPF</b> run through the tunnel: remove nothing from the underlay, but let both routers learn the office and shop networks from each other.</p>
<p>One trap: don't announce the public network <code>203.0.113.0/30</code> in OSPF. Otherwise the shop learns that the way to the other tunnel end leads <b>through the tunnel itself</b>. The router notices this, switches the tunnel off and writes <code>recursive routing</code> into its log.</p>`,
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
end
config r2
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
end`,
    more: {lena:{serve:{http:{pages:{'/':'Stock in the shop: 12 oak chairs, 3 tables\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}}}}},
    open: 'r1',
    h: 260,
    cap: 'r1',
    goals: [
    { t: 'r1 and r2 are neighbours over the tunnel', f: function (n, h) { return (/FULL.*Tunnel0/.test(h.show('r1', 'show ip ospf neighbor'))); } },
    { t: 'r1 has learned the way into the shop', f: function (n, h) { return (/O +10\.2\.0\.0/.test(h.show('r1', 'show ip route'))); } },
    { t: 'r2 has learned the way into the office', f: function (n, h) { return (/O +10\.1\.0\.0/.test(h.show('r2', 'show ip route'))); } },
    { t: 'Anna opens Lena\'s stock list', f: function (n, h) { return (h.web('anna', 'http://10.2.0.10/').status === 200); } },
    { t: 'No OSPF towards the provider', f: function (n, h) { return (!/GigabitEthernet0\/1/.test(h.show('r1', 'show ip ospf interface brief')) && !/Gi0\/1/.test(h.show('r1', 'show ip ospf interface brief'))); }, keep: true }
  ],
    hint: 'On r1: <code>router ospf 1</code>, <code>network 10.1.0.0 0.0.0.255 area 0</code>, <code>network 10.255.0.0 0.0.0.3 area 0</code>.<br>On r2 the same with 10.2.0.0. Then wait about half a minute.',
    solution: `@r1
enable
configure terminal
router ospf 1
network 10.1.0.0 0.0.0.255 area 0
network 10.255.0.0 0.0.0.3 area 0
end
@r2
enable
configure terminal
router ospf 1
network 10.2.0.0 0.0.0.255 area 0
network 10.255.0.0 0.0.0.3 area 0
end
@wait 50
@r1
show ip ospf neighbor
show ip route
@anna
curl http://10.2.0.10/`
  }
});

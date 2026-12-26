window.LESSONS.push({
  id: 'capstone-sites',
  title: 'Three sites, one company',
  summary: 'Office, workshop, harbour: two protocols, one backup line, and a test with the pliers.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>Two years later. Birch & Co. has three sites. There are two lines of its own: a fibre from the office to the workshop, and a radio link from the workshop to the harbour. The office and the harbour also have a normal internet line each.</p>
<p>What the company wants:</p>
<ul><li>Everybody reaches everybody, over IPv4 <b>and</b> IPv6.</li><li>If one of its own lines fails, traffic goes over the internet, encrypted, by itself.</li><li>The way to the internet leads through the office for all, with one set of rules.</li></ul>
`
    },
    {
      heading: 'The order of the work',
      html: `
<ol><li><b>First the inner routing</b>, with OSPF for IPv4 and OSPFv3 for IPv6. It is finished when all neighbours are in the state FULL.</li><li><b>Then the backup line</b>: a tunnel with IPsec between office and harbour. It gets a high cost, so that it is only used in an emergency.</li><li><b>Then the internet</b>, and at the end the test: cut a line, measure, connect it again.</li></ol>
`
    },
    {
      heading: 'Three decisions, and why',
      html: `
<ul><li><b>OSPF instead of static routes.</b> With static routes, somebody would have to change them at night when the fibre breaks.</li><li><b>Passive interfaces towards the computers.</b> Nobody in the office needs to hear OSPF, and nobody should be able to take part.</li><li><b>Cost 100 for the tunnel.</b> The direct way costs 2, so it always wins as long as it lives.</li></ul>
`,
      tip: 'A backup that has never been tested isn\'t one. Plan the test right away: day, hour, who watches, how long the interruption may be. Then do it again every year.'
    }
  ],
  exercises: [
    {
      id: 'capstone-sites-1',
      title: 'Stage 1: everybody finds everybody',
      instructions: `<p>The addresses are already on all interfaces, for IPv4 and IPv6. Set up the routing on all three routers:</p>
<ol><li><code>router ospf 1</code>: a router ID (<code>1.1.1.1</code>, <code>2.2.2.2</code>, <code>3.3.3.3</code>), <code>network 10.0.0.0 0.255.255.255 area 0</code>, and the interface towards the computers <code>passive-interface g0/0</code>.</li><li><code>ipv6 router ospf 1</code>: the same ID, the same passive interface.</li><li>On each interface of your own network: <code>ipv6 ospf 1 area 0</code>. <b>Not</b> on g0/2 of r1 and r3: the internet begins there.</li></ol>`,
      kind: 'net',
      net: `laptop anna 6,20 ip=10.1.0.100/24 ip6=2001:db8:1::100/64 gw=10.1.0.1 gw6=2001:db8:1::1 os=linux label="Anna, office"
router r1 28,20 count=3 g0/0=10.1.0.1/24,2001:db8:1::1/64 g0/1=10.9.12.1/30,2001:db8:12::1/64 g0/2=203.0.113.2/30 label="r1"
router r2 50,74 count=3 g0/0=10.2.0.1/24,2001:db8:2::1/64 g0/1=10.9.12.2/30,2001:db8:12::2/64 g0/2=10.9.23.1/30,2001:db8:23::1/64 label="r2"
laptop ben 28,78 ip=10.2.0.100/24 ip6=2001:db8:2::100/64 gw=10.2.0.1 gw6=2001:db8:2::1 os=linux label="Ben, workshop"
router r3 72,20 count=3 g0/0=10.3.0.1/24,2001:db8:3::1/64 g0/1=10.9.23.2/30,2001:db8:23::2/64 g0/2=198.51.100.2/30 label="r3"
laptop lena 88,20 ip=10.3.0.100/24 ip6=2001:db8:3::100/64 gw=10.3.0.1 gw6=2001:db8:3::1 os=linux label="Lena, harbour"
router isp 50,14 count=3 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 g0/2=192.0.2.1/24 label="Internet"
server web 86,74 ip=192.0.2.80/24 gw=192.0.2.1 label="www.example"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=2 kind=fibre
ben -- r2:g0/0
r2:g0/2 -- r3:g0/1 ms=3
r3:g0/0 -- lena
r1:g0/2 -- isp:g0/0 ms=6
isp:g0/1 -- r3:g0/2 ms=8
isp:g0/2 -- web ms=2
config r1
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 crypto ikev2 keyring KEYS
  peer HARBOUR
   address 198.51.100.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
 crypto ikev2 profile HARBOUR
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile HARBOUR
end
config r2
end
config r3
 ip route 198.51.100.0 255.255.255.0 198.51.100.1
 ip route 203.0.113.0 255.255.255.0 198.51.100.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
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
end`,
      open: 'r1',
      h: 300,
      cap: false,
      keep: true,
      goals: [
      { t: 'IPv4: Anna reaches Ben and Lena', f: function (n, h) { return (h.ping('anna', '10.2.0.100') && h.ping('anna', '10.3.0.100')); } },
      { t: 'IPv6: Anna reaches Ben and Lena', f: function (n, h) { return (h.ping('anna', '2001:db8:2::100') && h.ping('anna', '2001:db8:3::100')); } },
      { t: 'The interfaces towards the computers are passive', f: function (n, h) { return (['r1', 'r2', 'r3'].every(function (r) { return (h.config(r).match(/passive-interface GigabitEthernet0\/0/g) || []).length >= 2; })); } },
      { t: 'The provider hears no OSPF', f: function (n, h) { return (['r1', 'r3'].every(function (r) { return !/Gi0\/2/.test(h.show(r, 'show ip ospf interface brief')) && !/Gi0\/2/.test(h.show(r, 'show ipv6 ospf interface brief')); }) && /Gi0\/1/.test(h.show('r1', 'show ip ospf interface brief'))); } }
    ],
      hint: '<code>show ip ospf neighbor</code> and <code>show ipv6 ospf neighbor</code>: r2 must see two neighbours in each. That takes up to 40 seconds (<code>+30 s</code>).',
      solution: `@r1
enable
configure terminal
router ospf 1
router-id 1.1.1.1
network 10.0.0.0 0.255.255.255 area 0
passive-interface g0/0
ipv6 router ospf 1
router-id 1.1.1.1
passive-interface g0/0
interface g0/0
ipv6 ospf 1 area 0
interface g0/1
ipv6 ospf 1 area 0
end
write
@r2
enable
configure terminal
router ospf 1
router-id 2.2.2.2
network 10.0.0.0 0.255.255.255 area 0
passive-interface g0/0
ipv6 router ospf 1
router-id 2.2.2.2
passive-interface g0/0
interface g0/0
ipv6 ospf 1 area 0
interface g0/1
ipv6 ospf 1 area 0
interface g0/2
ipv6 ospf 1 area 0
end
write
@r3
enable
configure terminal
router ospf 1
router-id 3.3.3.3
network 10.0.0.0 0.255.255.255 area 0
passive-interface g0/0
ipv6 router ospf 1
router-id 3.3.3.3
passive-interface g0/0
interface g0/0
ipv6 ospf 1 area 0
interface g0/1
ipv6 ospf 1 area 0
end
write
@wait 60
@anna
ping -c 1 10.3.0.100
ping -c 1 2001:db8:3::100`
    },
    {
      id: 'capstone-sites-2',
      title: 'Stage 2: the tunnel as a reserve',
      instructions: `<p>The inner routing works. Now the reserve: a tunnel between r1 and r3, over the internet. Keys and methods are already there (<code>crypto ipsec profile LOCK</code>). On both routers, add <code>interface Tunnel0</code>:</p>
<ul><li>r1: address <code>10.9.13.1/30</code>, r3: <code>10.9.13.2/30</code></li><li><code>tunnel source g0/2</code>, <code>tunnel destination</code> the public address of the other one (r1 <code>203.0.113.2</code>, r3 <code>198.51.100.2</code>)</li><li><code>tunnel mode ipsec ipv4</code>, <code>tunnel protection ipsec profile LOCK</code></li><li><code>ip mtu 1400</code> and <code>ip ospf cost 100</code></li></ul>
<p>The <code>network</code> line of OSPF covers the tunnel as well, so it becomes a neighbour by itself.</p>`,
      kind: 'net',
      net: `laptop anna 6,20 ip=10.1.0.100/24 ip6=2001:db8:1::100/64 gw=10.1.0.1 gw6=2001:db8:1::1 os=linux label="Anna, office"
router r1 28,20 count=3 g0/0=10.1.0.1/24,2001:db8:1::1/64 g0/1=10.9.12.1/30,2001:db8:12::1/64 g0/2=203.0.113.2/30 label="r1"
router r2 50,74 count=3 g0/0=10.2.0.1/24,2001:db8:2::1/64 g0/1=10.9.12.2/30,2001:db8:12::2/64 g0/2=10.9.23.1/30,2001:db8:23::1/64 label="r2"
laptop ben 28,78 ip=10.2.0.100/24 ip6=2001:db8:2::100/64 gw=10.2.0.1 gw6=2001:db8:2::1 os=linux label="Ben, workshop"
router r3 72,20 count=3 g0/0=10.3.0.1/24,2001:db8:3::1/64 g0/1=10.9.23.2/30,2001:db8:23::2/64 g0/2=198.51.100.2/30 label="r3"
laptop lena 88,20 ip=10.3.0.100/24 ip6=2001:db8:3::100/64 gw=10.3.0.1 gw6=2001:db8:3::1 os=linux label="Lena, harbour"
router isp 50,14 count=3 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 g0/2=192.0.2.1/24 label="Internet"
server web 86,74 ip=192.0.2.80/24 gw=192.0.2.1 label="www.example"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=2 kind=fibre
ben -- r2:g0/0
r2:g0/2 -- r3:g0/1 ms=3
r3:g0/0 -- lena
r1:g0/2 -- isp:g0/0 ms=6
isp:g0/1 -- r3:g0/2 ms=8
isp:g0/2 -- web ms=2
config r1
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 crypto ikev2 keyring KEYS
  peer HARBOUR
   address 198.51.100.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
 crypto ikev2 profile HARBOUR
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile HARBOUR
 router ospf 1
  router-id 1.1.1.1
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ipv6 router ospf 1
  router-id 1.1.1.1
  passive-interface g0/0
 interface g0/0
  ipv6 ospf 1 area 0
 interface g0/1
  ipv6 ospf 1 area 0
end
config r2
 router ospf 1
  router-id 2.2.2.2
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ipv6 router ospf 1
  router-id 2.2.2.2
  passive-interface g0/0
 interface g0/0
  ipv6 ospf 1 area 0
 interface g0/1
  ipv6 ospf 1 area 0
 interface g0/2
  ipv6 ospf 1 area 0
end
config r3
 ip route 198.51.100.0 255.255.255.0 198.51.100.1
 ip route 203.0.113.0 255.255.255.0 198.51.100.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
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
 router ospf 1
  router-id 3.3.3.3
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ipv6 router ospf 1
  router-id 3.3.3.3
  passive-interface g0/0
 interface g0/0
  ipv6 ospf 1 area 0
 interface g0/1
  ipv6 ospf 1 area 0
end`,
      open: 'r1',
      h: 300,
      cap: 'isp',
      warm: 70000,
      keep: true,
      goals: [
      { t: 'The tunnel is up, and r1 and r3 are neighbours through it', f: function (n, h) { return (/10\.9\.13\.2/.test(h.show('r1', 'show ip ospf neighbor')) && /FULL/.test(h.show('r1', 'show ip ospf neighbor').split('\n').filter(function (l) { return /10\.9\.13\.2/.test(l); }).join())); } },
      { t: 'On a normal day, the way leads through the workshop', f: function (n, h) { return (h.path('anna', '10.3.0.100').includes('10.9.12.2') && /Tunnel0/.test(h.config('r1'))); } },
      { t: 'If the fibre breaks, Anna reaches Lena through the tunnel', f: function (n, h) { return (h.without('@unwire r1:g0/1\n@wait 60', 'anna', '10.3.0.100')); } },
      { t: 'The provider only sees ESP', f: function (n, h) { return (h.seen('esp', 'isp') > 0); } }
    ],
      hint: '<code>show crypto ikev2 sa</code> must say READY. If not: do source and destination fit together on both sides?',
      solution: `@r1
enable
configure terminal
interface Tunnel0
ip address 10.9.13.1 255.255.255.252
tunnel source g0/2
tunnel destination 198.51.100.2
tunnel mode ipsec ipv4
tunnel protection ipsec profile LOCK
ip mtu 1400
ip ospf cost 100
end
write
@r3
enable
configure terminal
interface Tunnel0
ip address 10.9.13.2 255.255.255.252
tunnel source g0/2
tunnel destination 203.0.113.2
tunnel mode ipsec ipv4
tunnel protection ipsec profile LOCK
ip mtu 1400
ip ospf cost 100
end
write
@wait 60
@r1
show crypto ikev2 sa
show ip ospf neighbor`
    }
  ],
  quiz: [
    { q: 'The fibre is alive, and the tunnel has a cost of 100. Which way do packets from the office to the harbour take?', options: ['Through the workshop, because it is cheaper', 'Through the tunnel, because it has fewer stations', 'Half and half', 'Whichever was set up first'], answer: 0, explain: 'OSPF adds up costs, it doesn\'t count stations. 1 + 1 is less than 100.' },
    { q: 'Why is <code>passive-interface</code> set towards the computers?', options: ['So that computers can\'t reach the router', 'So that no OSPF is sent there, and nobody there can pretend to be a router', 'To save electricity', 'Because otherwise DHCP fails'], answer: 1, explain: 'The network itself is still announced. Only the hellos are missing.' },
    { q: 'Workshop and harbour go to the internet through the office. What is a disadvantage of that?', options: ['Their addresses have to be public', 'IPv6 stops working', 'If the office fails, their internet is gone as well', 'OSPF gets slower'], answer: 2, explain: 'One place for all rules is convenient. A second way out, for example at the harbour, would be the next step.' }
  ],
  project:
  {
    id: 'capstone-sites-p',
    title: 'Stage 3: the internet for all, and the pliers',
    instructions: `<p>All of it stands. Two things are left.</p>
<p><b>The internet.</b> r1 tells the others about its way out: <code>default-information originate</code> under <code>router ospf 1</code>. Address translation for all three sites on r1: from <code>10.0.0.0/8</code>, outwards on g0/2. Don't forget: the packets of the workshop and the harbour come in at g0/1, those from the tunnel at Tunnel0.</p>
<p><b>The pliers.</b> Then do the test. Let <code>ping -i 1 -c 60 10.3.0.100</code> run on Anna's laptop, unplug the fibre between r1 and r2 (tap on it), and count how many pings are lost. The company allows 45 seconds. Connect it again afterwards.</p>`,
    kind: 'net',
    net: `laptop anna 6,20 ip=10.1.0.100/24 ip6=2001:db8:1::100/64 gw=10.1.0.1 gw6=2001:db8:1::1 os=linux label="Anna, office"
router r1 28,20 count=3 g0/0=10.1.0.1/24,2001:db8:1::1/64 g0/1=10.9.12.1/30,2001:db8:12::1/64 g0/2=203.0.113.2/30 label="r1"
router r2 50,74 count=3 g0/0=10.2.0.1/24,2001:db8:2::1/64 g0/1=10.9.12.2/30,2001:db8:12::2/64 g0/2=10.9.23.1/30,2001:db8:23::1/64 label="r2"
laptop ben 28,78 ip=10.2.0.100/24 ip6=2001:db8:2::100/64 gw=10.2.0.1 gw6=2001:db8:2::1 os=linux label="Ben, workshop"
router r3 72,20 count=3 g0/0=10.3.0.1/24,2001:db8:3::1/64 g0/1=10.9.23.2/30,2001:db8:23::2/64 g0/2=198.51.100.2/30 label="r3"
laptop lena 88,20 ip=10.3.0.100/24 ip6=2001:db8:3::100/64 gw=10.3.0.1 gw6=2001:db8:3::1 os=linux label="Lena, harbour"
router isp 50,14 count=3 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 g0/2=192.0.2.1/24 label="Internet"
server web 86,74 ip=192.0.2.80/24 gw=192.0.2.1 label="www.example"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=2 kind=fibre
ben -- r2:g0/0
r2:g0/2 -- r3:g0/1 ms=3
r3:g0/0 -- lena
r1:g0/2 -- isp:g0/0 ms=6
isp:g0/1 -- r3:g0/2 ms=8
isp:g0/2 -- web ms=2
config r1
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 crypto ikev2 keyring KEYS
  peer HARBOUR
   address 198.51.100.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
 crypto ikev2 profile HARBOUR
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile HARBOUR
 router ospf 1
  router-id 1.1.1.1
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ipv6 router ospf 1
  router-id 1.1.1.1
  passive-interface g0/0
 interface g0/0
  ipv6 ospf 1 area 0
 interface g0/1
  ipv6 ospf 1 area 0
 interface Tunnel0
  ip address 10.9.13.1 255.255.255.252
  tunnel source g0/2
  tunnel destination 198.51.100.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
  ip mtu 1400
  ip ospf cost 100
end
config r2
 router ospf 1
  router-id 2.2.2.2
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ipv6 router ospf 1
  router-id 2.2.2.2
  passive-interface g0/0
 interface g0/0
  ipv6 ospf 1 area 0
 interface g0/1
  ipv6 ospf 1 area 0
 interface g0/2
  ipv6 ospf 1 area 0
end
config r3
 ip route 198.51.100.0 255.255.255.0 198.51.100.1
 ip route 203.0.113.0 255.255.255.0 198.51.100.1
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Harbour-oak-7431
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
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
 router ospf 1
  router-id 3.3.3.3
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ipv6 router ospf 1
  router-id 3.3.3.3
  passive-interface g0/0
 interface g0/0
  ipv6 ospf 1 area 0
 interface g0/1
  ipv6 ospf 1 area 0
 interface Tunnel0
  ip address 10.9.13.2 255.255.255.252
  tunnel source g0/2
  tunnel destination 203.0.113.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
  ip mtu 1400
  ip ospf cost 100
end`,
    more: {web:{serve:{http:{'/':'<h1>Hello from outside</h1>\n'}}}},
    open: 'r1',
    h: 300,
    cap: false,
    warm: 70000,
    tools: {"cable":true},
    keep: true,
    goals: [
    { t: 'Anna, Ben and Lena open http://192.0.2.80/', f: function (n, h) { return (['anna', 'ben', 'lena'].every(function (d) { return h.web(d, 'http://192.0.2.80/').status === 200; })); } },
    { t: 'r2 has learned its way to the internet', f: function (n, h) { return (/O\* ?E2 +0\.0\.0\.0\/0/.test(h.show('r2', 'show ip route'))); } },
    { t: 'You have done the test: a long ping with a gap of at most 45', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /(\d+) packets transmitted, (\d+) received/.exec(l.out); return !l.before && l.dev === 'anna' && /ping/.test(l.line) && m && +m[1] >= 40 && +m[1] > +m[2] && +m[1] - +m[2] <= 45; })); } },
    { t: 'The fibre is connected again, and is used', f: function (n, h) { return (h.linked('r1', 'r2') && h.path('anna', '10.3.0.100').includes('10.9.12.2') && (n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /ping/.test(l.line); })); } }
  ],
    hint: '<code>ip nat inside</code> belongs on g0/0, g0/1 and Tunnel0, <code>ip nat outside</code> on g0/2.',
    solution: `@r1
enable
configure terminal
access-list 1 permit 10.0.0.0 0.255.255.255
ip nat inside source list 1 interface g0/2 overload
interface g0/0
ip nat inside
interface g0/1
ip nat inside
interface Tunnel0
ip nat inside
interface g0/2
ip nat outside
router ospf 1
default-information originate
end
write
@wait 10
@lena
curl http://192.0.2.80/
@anna
ping -i 1 -c 60 10.3.0.100 &
@wait 10
@unwire r1:g0/1
@wait 60
@wire r1:g0/1 r2:g0/1
@wait 60
@anna
ping -c 2 10.3.0.100`
  }
});

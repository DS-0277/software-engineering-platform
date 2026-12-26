window.LESSONS.push({
  id: 'v6-both',
  title: 'Living with both',
  summary: 'Dual stack, Happy Eyeballs, and networks that only have IPv6.',
  sections: [
    {
      heading: 'Two versions that don\'t understand each other',
      html: `
<p>An IPv4 device can't talk to an IPv6 device directly. So for a long time, the world will need both. There are three ways to live with that:</p>
<ul><li><b>Dual stack</b>: every device has both kinds of address. Simple, but everything has to be looked after twice.</li><li><b>Tunnel</b>: IPv6 packets travel inside IPv4 packets, or the other way round.</li><li><b>Translation</b>: a device at the border rewrites the packets. This is what mobile networks do.</li></ul>
`
    },
    {
      heading: 'Who decides which version is used?',
      html: `
<p>A name can have two entries in the DNS: <b>A</b> for IPv4 and <b>AAAA</b> for IPv6. Your browser asks for both. Then it starts with IPv6, and if there is no answer after about a quarter of a second, it also tries IPv4. Whoever answers first wins. This is called <b>Happy Eyeballs</b>: the eyes of the user shouldn't have to wait.</p>
<p>This is very pleasant, and it hides problems. If IPv6 is broken, everything still works, but every new connection is a little slower.</p>
`
    },
    {
      heading: 'Networks without IPv4',
      html: `
<p>Many mobile providers give your phone only IPv6. How does it reach an old web server that has only IPv4?</p>
<ol><li><b>DNS64</b>: the name server finds only an A record, for example 203.0.113.80. It makes an IPv6 address out of it by putting it behind the prefix <code>64:ff9b::</code>. This gives <code>64:ff9b::cb00:7150</code>.</li><li><b>NAT64</b>: the router sees the prefix, takes the IPv4 address out again and translates the packet.</li><li>For apps that only know IPv4 addresses, the phone itself adds a small translator (<b>464XLAT</b>).</li></ol>
`,
      tip: 'Apple only accepts apps in its store that work in a network with nothing but IPv6. So never write an IPv4 address into a program. Use names.'
    }
  ],
  exercises: [
    {
      id: 'v6-both-1',
      title: 'The slow start',
      instructions: `<p>"The shop works, but it is always a little slow at the beginning." (Lena)</p>
<p>Open it on her laptop with <code>curl -v http://shop.birch.example/</code> and read which address is tried first. Then find out what is missing on the web server and add it, so that the first try succeeds. The name server says: <code>shop</code> has <code>10.0.0.80</code> and <code>2001:db8:20::80</code>.</p>`,
      kind: 'net',
      net: `laptop lena 12,50 auto6=yes ip=192.168.10.30/24 gw=192.168.10.1 dns=10.0.0.53 label=Lena
router r1 42,50 g0/0=192.168.10.1/24,2001:db8:10::1/64 g0/1=10.0.0.1/24,2001:db8:20::1/64 label=R1
plain sw 64,50 label=Switch
server web 90,20 ip=10.0.0.80/24 gw=10.0.0.1 label="Web server"
server dns 90,80 ip=10.0.0.53/24 gw=10.0.0.1 label=DNS
lena -- r1:g0/0
r1:g0/1 -- sw
web -- sw
dns -- sw`,
      more: {web: { serve: { http: { '/': '<h1>Birch & Co. shop</h1>' } } },
dns: { serve: { dns: { zones: { 'birch.example': 'shop 300 A 10.0.0.80\nshop 300 AAAA 2001:db8:20::80' } } } }},
      open: 'lena',
      h: 280,
      cap: 'lena',
      goals: [
      { t: 'You have watched the slow start', f: function (n, h) { return (h.ran('lena', /curl .*-v|curl -\w*v/)); } },
      { t: 'The web server has the address 2001:db8:20::80 with a way out', f: function (n, h) { return (h.dev('web').set.ip6 === '2001:db8:20::80/64' && h.ping('lena', '2001:db8:20::80')); } },
      { t: 'Lena reaches the shop over IPv6', f: function (n, h) { return (h.web('lena', 'http://[2001:db8:20::80]/').ok); } }
    ],
      hint: 'The gateway for the server is 2001:db8:20::1. You set both in the Settings tab of the web server.',
      solution: `@lena
curl -v http://shop.birch.example/
@set web ip6=2001:db8:20::80/64 gw6=2001:db8:20::1
@wait 10
@lena
curl -v http://shop.birch.example/`
    },
    {
      id: 'v6-both-2',
      title: 'Old server, new network',
      instructions: `<p>Cleo's phone is in a network that has only IPv6. The old web server <code>old.example.net</code> has only IPv4. DNS64 already runs. On R1, the translation is almost ready: the prefix, the address pool and the access list <code>V6</code> exist. What is missing:</p>
<ol><li>The rule that connects list and pool: <code>nat64 v6v4 list V6 pool OUT overload</code></li><li><code>nat64 enable</code> on both interfaces, <code>g0/0</code> and <code>g0/1</code></li></ol>
<p>Then open <code>http://old.example.net/</code> on the phone and look at the table with <code>show nat64 translations</code>.</p>`,
      kind: 'net',
      net: `phone cleo 10,50 auto6=yes label="Cleo, only IPv6"
router r1 42,50 host=R1
server dns 42,90 ip6=2001:db8:20::53/64 gw6=2001:db8:20::1 label=DNS64
router r2 68,50 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label=Provider
server old 92,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Only IPv4"
cleo -- r1:g0/0
r1:g0/2 -- dns
r1:g0/1 -- r2:g0/0
r2:g0/1 -- old
config r1
ipv6 unicast-routing
nat64 prefix stateful 64:ff9b::/96
nat64 v4 pool OUT 198.51.100.9 198.51.100.9
ip route 0.0.0.0 0.0.0.0 198.51.100.1
ipv6 access-list V6
 permit ipv6 2001:db8:10::/64 any
interface g0/0
 ipv6 address 2001:db8:10::1/64
 ipv6 nd ra dns server 2001:db8:20::53
 no shutdown
interface g0/1
 ip address 198.51.100.2 255.255.255.0
 no shutdown
interface g0/2
 ipv6 address 2001:db8:20::1/64
 no shutdown
end`,
      more: {old: { serve: { http: { '/': 'I am 20 years old and speak only IPv4.' } } },
dns: { serve: { dns: { dns64: '64:ff9b::', zones: { 'example.net': 'old 300 A 203.0.113.80' } } } }},
      open: 'r1',
      h: 300,
      cap: 'r1',
      goals: [
      { t: 'Both interfaces translate', f: function (n, h) { return ((h.show('r1', 'show running-config').match(/nat64 enable/g) || []).length === 2); } },
      { t: 'Cleo can open the old page', f: function (n, h) { return (h.web('cleo', 'http://old.example.net/').ok); } },
      { t: 'The table shows a translation', f: function (n, h) { return (h.ran('r1', /sh\w* nat64/) && h.saw('r1', /203\.0\.113\.80/)); } }
    ],
      hint: '<code>nat64 enable</code> belongs in the interface: <code>interface g0/0</code>, then the command, then the same for <code>g0/1</code>.',
      solution: `@r1
configure terminal
nat64 v6v4 list V6 pool OUT overload
interface g0/0
nat64 enable
interface g0/1
nat64 enable
end
@cleo
curl http://old.example.net/
@r1
show nat64 translations`
    }
  ],
  quiz: [
    { q: 'What does dual stack mean?', options: ['Two network cables for each device', 'Devices use IPv4 and IPv6 side by side', 'Two routers that replace each other', 'IPv6 packets inside IPv4 packets'], answer: 1, explain: 'That last one is a tunnel.' },
    { q: 'A website has a broken IPv6 address in the DNS, but IPv4 works. What do visitors notice?', options: ['The page doesn\'t open at all', 'Nothing at all, ever', 'It opens, but each new connection starts a little later', 'They see an error message about IPv6'], answer: 2, explain: 'Happy Eyeballs jumps in after about a quarter of a second.' },
    { q: 'What does DNS64 do?', options: ['It encrypts DNS questions', 'It gives out IPv6 addresses to devices', 'It translates packets', 'It makes an IPv6 address out of an IPv4 address, so that devices without IPv4 have a target'], answer: 3, explain: 'The packets themselves are translated by NAT64.' }
  ],
  project:
  {
    id: 'v6-both-p',
    title: 'IPv6 for Birch & Co.',
    instructions: `<p>The office has worked with IPv4 for years. Now add IPv6 to everything, without disturbing IPv4:</p>
<ul><li>R1 <code>g0/0</code>: <code>2001:db8:b1c:10::1/64</code>, R1 <code>g0/1</code>: <code>2001:db8:b1c:80::1/64</code>, routing on</li><li>Web server: <code>2001:db8:b1c:80::80/64</code> with the right gateway</li><li>Anna and Ben build their addresses themselves (switch on automatic IPv6 in their settings)</li><li>Everything that worked over IPv4 still works</li></ul>`,
    kind: 'net',
    net: `laptop anna 10,20 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
pc ben 10,80 ip=192.168.10.20/24 gw=192.168.10.1 label=Ben
plain sw 34,50 label=Switch
router r1 60,50 g0/0=192.168.10.1/24 g0/1=192.168.80.1/24 host=R1
server web 88,50 ip=192.168.80.80/24 gw=192.168.80.1 label="Web server"
anna -- sw
ben -- sw
sw -- r1:g0/0
r1:g0/1 -- web`,
    more: {web: { serve: { http: { '/': '<h1>Birch & Co.</h1>' } } }},
    open: 'r1',
    h: 280,
    capture: false,
    goals: [
    { t: 'IPv4 still works', f: function (n, h) { return (h.web('anna', 'http://192.168.80.80/').ok && h.web('ben', 'http://192.168.80.80/').ok); }, keep: true },
    { t: 'The router has both IPv6 addresses', f: function (n, h) { return (/2001:DB8:B1C:10::1/i.test(h.show('r1', 'show ipv6 interface brief')) && /2001:DB8:B1C:80::1/i.test(h.show('r1', 'show ipv6 interface brief'))); } },
    { t: 'Anna and Ben have built their addresses', f: function (n, h) { return (/2001:db8:b1c:10:/.test(h.show('anna', 'ip addr')) && /2001:db8:b1c:10:/.test(h.show('ben', 'ip addr'))); } },
    { t: 'Both reach the web server over IPv6', f: function (n, h) { return (h.web('anna', 'http://[2001:db8:b1c:80::80]/').ok && h.web('ben', 'http://[2001:db8:b1c:80::80]/').ok); } }
  ],
    hint: 'First the router, then the devices. In the settings of a computer, there is a switch for automatic IPv6.',
    solution: `@r1
configure terminal
ipv6 unicast-routing
interface g0/0
ipv6 address 2001:db8:b1c:10::1/64
interface g0/1
ipv6 address 2001:db8:b1c:80::1/64
end
@set anna auto6=yes
@set ben auto6=yes
@set web ip6=2001:db8:b1c:80::80/64 gw6=2001:db8:b1c:80::1
@wait 15
@anna
curl http://[2001:db8:b1c:80::80]/`
  }
});

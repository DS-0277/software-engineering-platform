window.LESSONS.push({
  id: 'v6-getting',
  title: 'Getting an address',
  summary: 'SLAAC, DHCPv6 and privacy addresses.',
  sections: [
    {
      heading: 'Build it yourself',
      html: `
<p>With IPv4, a DHCP server hands out finished addresses. With IPv6, a router usually announces only the <b>prefix</b>, and every device builds the rest itself. This is called <b>SLAAC</b>, stateless address autoconfiguration:</p>
<ol><li>The device asks: is there a router here? (RS)</li><li>The router answers: the prefix is <code>2001:db8:10::/64</code>, and I am the way out. (RA)</li><li>The device puts 64 bits of its own behind it, and checks that nobody else has the address.</li></ol>
`
    },
    {
      heading: 'Where the second half comes from',
      html: `
<ul><li><b>From the MAC address</b> (EUI-64): <code>ff:fe</code> is put into the middle, and one bit is flipped. So everybody could see on the internet which device it is, wherever it goes. Today, this is only common for routers and simple devices.</li><li><b>Random</b> (privacy addresses): laptops and phones make up a new number about every day and use it for outgoing connections. The old one stays valid for some time, so that nothing breaks off.</li><li><b>Typed in</b>: servers get a fixed address such as <code>::80</code>, so that a name can point to it.</li></ul>
`
    },
    {
      heading: 'And DHCPv6?',
      html: `
<p>Two small flags in the router advertisement say what else is on offer:</p>
<div class="tbl"><table><tr><th>M flag</th><th>O flag</th><th>Meaning</th></tr><tr><td>off</td><td>off</td><td>Build your own address, name servers are in the RA</td></tr><tr><td>off</td><td>on</td><td>Build your own address, ask DHCPv6 for the rest</td></tr><tr><td>on</td><td></td><td>Ask DHCPv6 for an address</td></tr></table></div>
<p>DHCPv6 is found mostly in companies that want to know who had which address. One surprise: <b>Android doesn't get an address from DHCPv6</b> in the ordinary way. If you only offer DHCPv6, such phones stay without IPv6. And the default gateway always comes from the router advertisement, never from DHCPv6.</p>
`
    }
  ],
  exercises: [
    {
      id: 'v6-getting-1',
      title: 'Prefix and name server',
      instructions: `<p>Set up the office network. On R1, interface <code>g0/0</code>:</p>
<ul><li>IPv6 address <code>2001:db8:10::1/64</code>, and routing switched on with <code>ipv6 unicast-routing</code></li><li>Name server for everybody who listens: <code>ipv6 nd ra dns server 2001:db8:20::53</code></li></ul>
<p>After that, Lena should be able to open the page <code>http://shop.birch.example/</code> without any setting on her laptop.</p>`,
      kind: 'net',
      net: `laptop lena 12,24 auto6=yes label=Lena
phone cleo 12,78 auto6=yes label=Cleo
plain sw 36,50 label=Switch
router r1 60,50 host=R1
server srv 88,50 ip6=2001:db8:20::53/64 gw6=2001:db8:20::1 label="Web and DNS"
lena -- sw
cleo -- sw
sw -- r1:g0/0
r1:g0/1 -- srv
config r1
interface g0/0
 no shutdown
interface g0/1
 ipv6 address 2001:db8:20::1/64
 no shutdown
end`,
      more: {srv: { serve: { http: { '/': '<h1>Birch & Co. shop</h1>' }, dns: { zones: { 'birch.example': 'shop 300 AAAA 2001:db8:20::53' } } } }},
      open: 'r1',
      h: 280,
      cap: 'lena',
      goals: [
      { t: 'Lena has built an address from the prefix', f: function (n, h) { return (/2001:db8:10:/.test(h.show('lena', 'ip addr'))); } },
      { t: 'Lena knows the name server', f: function (n, h) { return (/2001:db8:20::53/.test(h.show('lena', 'resolvectl status'))); } },
      { t: 'Lena can open the shop', f: function (n, h) { return (h.web('lena', 'http://shop.birch.example/').ok); } }
    ],
      hint: 'Three commands: one in the global configuration, two on the interface. Then wait a moment for the next router advertisement.',
      solution: `@r1
configure terminal
ipv6 unicast-routing
interface g0/0
ipv6 address 2001:db8:10::1/64
ipv6 nd ra dns server 2001:db8:20::53
end
@wait 10
@lena
curl http://shop.birch.example/`
    },
    {
      id: 'v6-getting-2',
      title: 'Build the second half',
      instructions: `<p>A simple sensor has the MAC address <code>00:1b:44:11:3a:b7</code> and uses EUI-64. What does the second half of its address look like?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '001b:44ff:fe11:3ab7', why: 'Almost. One bit in the first byte is flipped: 00 becomes 02.' },
      { text: '021b:44ff:fe11:3ab7', why: 'Cut in the middle, ff:fe put in, and the second-lowest bit of the first byte flipped.' },
      { text: 'Random', why: 'Not with EUI-64. That is what privacy addresses do.' },
      { text: '001b:4411:3ab7:0000', why: 'Nothing is filled up with zeros. ff:fe goes into the middle.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a device receive from a router with SLAAC?', options: ['A finished address', 'The prefix, from which it builds its own address', 'Only the MAC address of the router', 'A certificate'], answer: 1, explain: 'The second half comes from the device itself.' },
    { q: 'Why do laptops change their IPv6 address again and again?', options: ['Because the addresses run out', 'Because the router demands it', 'So that they can\'t be recognised by their address on the internet', 'Because of an error in the driver'], answer: 2, explain: 'These are privacy addresses.' },
    { q: 'In an IPv6 network, where does the default gateway come from?', options: ['From DHCPv6', 'From the router advertisement', 'From the name server', 'From the provider by post'], answer: 1, explain: 'Even if DHCPv6 hands out the addresses.' }
  ],
  project:
  {
    id: 'v6-getting-p',
    title: 'Fixed for the server, free for the rest',
    instructions: `<p>The new file server gets its address by SLAAC like all the others. After the last restart it had a different one, and all shortcuts were broken. Do this:</p>
<ul><li>Give the server the fixed address <code>2001:db8:10::80/64</code> with the gateway <code>fe80::1</code>, and keep Lena on automatic.</li><li>So that the gateway is easy to remember, set the link-local address of the router on <code>g0/0</code> to <code>fe80::1</code>.</li><li>Check from the second network that Tom reaches the server at its new address.</li></ul>`,
    kind: 'net',
    net: `laptop lena 12,18 auto6=yes label=Lena
server nas 12,82 auto6=yes label="File server"
plain sw 36,50 label=Switch
router r1 62,50 g0/0=2001:db8:10::1/64 g0/1=2001:db8:20::1/64 host=R1
laptop tom 88,50 auto6=yes label=Tom
lena -- sw
nas -- sw
sw -- r1:g0/0
r1:g0/1 -- tom`,
    open: 'r1',
    h: 290,
    capture: false,
    goals: [
    { t: 'The router has the link-local address fe80::1 on g0/0', f: function (n, h) { return (/FE80::1\s*$/im.test(h.show('r1', 'show ipv6 interface g0/0').split('\n')[1] || '')); } },
    { t: 'The server has the fixed address and the gateway fe80::1', f: function (n, h) { return (h.dev('nas').set.ip6 === '2001:db8:10::80/64' && h.dev('nas').set.gw6 === 'fe80::1'); } },
    { t: 'Tom reaches the server', f: function (n, h) { return (h.ping('tom', '2001:db8:10::80')); } },
    { t: 'Lena still has an address that she built herself', f: function (n, h) { return (/2001:db8:10:.*dynamic/.test(h.show('lena', 'ip addr'))); }, keep: true }
  ],
    hint: '<code>ipv6 address fe80::1 link-local</code> on the interface. The server\'s values are in its Settings tab.',
    solution: `@r1
configure terminal
interface g0/0
ipv6 address fe80::1 link-local
end
@set nas ip6=2001:db8:10::80/64 gw6=fe80::1
@wait 15
@tom
ping -c 2 2001:db8:10::80`
  }
});

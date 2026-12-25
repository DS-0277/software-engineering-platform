window.LESSONS.push({
  id: 'ospf-setup',
  title: 'Setting up one area',
  summary: 'OSPFv2 and OSPFv3, router IDs, passive interfaces.',
  sections: [
    {
      heading: 'Three lines are enough',
      html: `
<p>You need a process, a router ID, and the interfaces that take part. There are two ways to say which interfaces:</p>
<p>In the second way, the number after the address is a <b>wildcard</b>: 0 means "must match", 255 means "doesn't matter". The line doesn't announce this range. It only says: every interface whose address lies in it takes part.</p>
<ul><li>The <b>1</b> is the process number. It only counts on this router, and the neighbour may have another one.</li><li><b>Area 0</b> has to be the same on both sides.</li></ul>
`,
      examples: [
        { caption: 'Way 1: on the interface (clear and easy to check)', noRun: true, lang: 'text', code: `R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config)# interface g0/1
R1(config-if)# ip ospf 1 area 0` },
        { caption: 'Way 2: with a network line (older, still often seen)', noRun: true, lang: 'text', code: `R1(config)# router ospf 1
R1(config-router)# network 10.0.0.0 0.0.255.255 area 0` }
      ]
    },
    {
      heading: 'Quiet towards the computers',
      html: `
<p>On interfaces with only computers behind them, hellos make no sense. Worse: somebody could plug in a router of their own and tell you wrong ways. With <code>passive-interface</code>, the network is still announced, but no hellos go out and no neighbours are accepted.</p>
`
    },
    {
      heading: 'The same for IPv6',
      html: `
<p><b>OSPFv3</b> does the same for IPv6. The commands are almost the same: <code>ipv6 router ospf 1</code>, and on the interface <code>ipv6 ospf 1 area 0</code>. The neighbours talk to each other with their link-local addresses.</p>
<p>Important: OSPFv3 also needs a router ID that looks like an IPv4 address. If the router has no IPv4 address at all, you have to set it yourself.</p>
`,
      tip: '<code>show ip protocols</code> shows on one page: the process, the router ID, the networks, and the passive interfaces.'
    }
  ],
  exercises: [
    {
      id: 'ospf-setup-1',
      title: 'Three sites online',
      instructions: `<p>Birch & Co. has three sites, connected in a triangle. Make all of them reach each other with OSPF, process 1, area 0:</p>
<ol><li>On each router: <code>router-id</code> (<code>1.1.1.1</code>, <code>2.2.2.2</code>, <code>3.3.3.3</code>)</li><li>All interfaces take part.</li><li><code>g0/0</code> leads to the computers and has to be <b>passive</b> everywhere.</li></ol>`,
      kind: 'net',
      net: `laptop anna 6,20 ip=192.168.1.10/24 gw=192.168.1.1 label="Anna, office"
router r1 30,34 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 g0/2=10.0.13.1/30 host=R1
router r2 72,34 g0/0=192.168.2.1/24 g0/1=10.0.12.2/30 g0/2=10.0.23.1/30 host=R2
router r3 50,78 g0/0=192.168.3.1/24 g0/1=10.0.13.2/30 g0/2=10.0.23.2/30 host=R3
pc ben 95,20 ip=192.168.2.10/24 gw=192.168.2.1 label="Ben, workshop"
laptop lena 84,84 ip=192.168.3.10/24 gw=192.168.3.1 label="Lena, shop"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r1:g0/2 -- r3:g0/1
r2:g0/2 -- r3:g0/2
r2:g0/0 -- ben
r3:g0/0 -- lena`,
      open: 'r1',
      h: 330,
      cap: false,
      goals: [
      { t: 'Anna reaches Ben and Lena', f: function (n, h) { return (h.ping('anna', '192.168.2.10') && h.ping('anna', '192.168.3.10')); } },
      { t: 'Every router has two full neighbours', f: function (n, h) { return (['r1', 'r2', 'r3'].every((r) => (h.show(r, 'show ip ospf neighbor').match(/FULL/g) || []).length === 2)); } },
      { t: 'The router IDs are set', f: function (n, h) { return (['1', '2', '3'].every((k) => new RegExp('router-id ' + [k, k, k, k].join('\\.')).test(h.show('r' + k, 'show running-config')))); } },
      { t: 'No hellos go to the computers', f: function (n, h) { return (['r1', 'r2', 'r3'].every((r) => /passive-interface GigabitEthernet0\/0|passive-interface default/.test(h.show(r, 'show running-config')))); } }
    ],
      hint: '<code>network 0.0.0.0 255.255.255.255 area 0</code> takes in all interfaces at once.',
      solution: `@r1
configure terminal
router ospf 1
router-id 1.1.1.1
network 0.0.0.0 255.255.255.255 area 0
passive-interface g0/0
end
@r2
configure terminal
router ospf 1
router-id 2.2.2.2
network 0.0.0.0 255.255.255.255 area 0
passive-interface g0/0
end
@r3
configure terminal
router ospf 1
router-id 3.3.3.3
network 0.0.0.0 255.255.255.255 area 0
passive-interface g0/0
end
@wait 60
@r1
show ip ospf neighbor
show ip route ospf`
    },
    {
      id: 'ospf-setup-2',
      title: 'What does this line do?',
      instructions: `<p><code>network 10.0.0.0 0.0.255.255 area 0</code>. The router has three interfaces: 10.0.12.1, 10.1.5.1 and 192.168.1.1. Which ones take part?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'None, because no interface has the address 10.0.0.0', why: 'The line describes a range, not one address.' },
      { text: 'Only 10.0.12.1', why: 'The first two numbers have to match: 10.0.' },
      { text: '10.0.12.1 and 10.1.5.1', why: 'For that, the wildcard would have to be 0.255.255.255.' },
      { text: 'All three', why: 'That would need 0.0.0.0 255.255.255.255.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which of these has to be the same on two OSPF neighbours?', options: ['The process number', 'The router ID', 'The area on the shared link', 'The hostname'], answer: 2, explain: 'The router ID even has to be different.' },
    { q: 'What does passive-interface do?', options: ['It switches the interface off', 'It hides the network from the others', 'The network is announced, but there are no hellos and no neighbours on this interface', 'It encrypts the hellos'], answer: 2, explain: 'Right for all interfaces with only computers behind them.' },
    { q: 'An IPv6-only router doesn\'t start OSPFv3. What is probably missing?', options: ['A default route', 'A DNS server', 'A router ID, because there is no IPv4 address from which it could be taken', 'NAT'], answer: 2, explain: 'Set it with router-id 1.1.1.1.' }
  ],
  project:
  {
    id: 'ospf-setup-p',
    title: 'IPv6 joins in',
    instructions: `<p>IPv4 with OSPF is already running between the two sites. Now add IPv6. All addresses are set.</p>
<ul><li>OSPFv3, process 1, area 0 on all interfaces of both routers</li><li>Router IDs: the same as for IPv4 (<code>1.1.1.1</code> and <code>2.2.2.2</code>)</li><li><code>g0/0</code> is passive for IPv6 as well</li><li><b>The internet:</b> R2 has an IPv4 default route to the provider. R1 should learn it over OSPF (<code>default-information originate</code>).</li></ul>`,
    kind: 'net',
    net: `laptop anna 7,50 ip=192.168.1.10/24 gw=192.168.1.1 ip6=2001:db8:1::10/64 gw6=2001:db8:1::1 label=Anna
router r1 30,50 g0/0=192.168.1.1/24,2001:db8:1::1/64 g0/1=10.0.12.1/30,2001:db8:12::1/64 host=R1
router r2 56,50 g0/0=192.168.2.1/24,2001:db8:2::1/64 g0/1=10.0.12.2/30,2001:db8:12::2/64 g0/2=203.0.113.2/30 host=R2
pc ben 56,88 ip=192.168.2.10/24 gw=192.168.2.1 ip6=2001:db8:2::10/64 gw6=2001:db8:2::1 label=Ben
router isp 84,50 g0/0=203.0.113.1/30 lo0=198.51.100.80/32 label=Provider
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- ben
r2:g0/2 -- isp:g0/0
config r1
router ospf 1
 router-id 1.1.1.1
 passive-interface g0/0
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 passive-interface g0/0
 network 192.168.2.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end
config isp
ip route 192.168.0.0 255.255.0.0 203.0.113.2
end`,
    open: 'r1',
    h: 290,
    cap: false,
    goals: [
    { t: 'Anna reaches Ben over IPv6', f: function (n, h) { return (h.ping('anna', '2001:db8:2::10')); } },
    { t: 'The OSPFv3 router IDs are right', f: function (n, h) { return (/with ID (\(1\.1\.1\.1\)|1\.1\.1\.1)|1\.1\.1\.1/.test(h.show('r1', 'show ipv6 ospf database')) && /2\.2\.2\.2/.test(h.show('r1', 'show ipv6 ospf neighbor'))); } },
    { t: 'g0/0 is passive for IPv6 too', f: function (n, h) { return (['r1', 'r2'].every((r) => (h.show(r, 'show running-config').match(/passive-interface GigabitEthernet0\/0/g) || []).length === 2)); } },
    { t: 'Anna reaches the internet, and R1 has learned the default route', f: function (n, h) { return (h.ping('anna', '198.51.100.80') && /^O\S*\s+E2\s+0\.0\.0\.0\/0|^O\*?E2\s+0\.0\.0\.0/m.test(h.show('r1', 'show ip route'))); } }
  ],
    hint: 'First <code>ipv6 router ospf 1</code> with the router ID and the passive interface, then <code>ipv6 ospf 1 area 0</code> on each interface.',
    solution: `@r1
configure terminal
ipv6 router ospf 1
router-id 1.1.1.1
passive-interface g0/0
interface g0/0
ipv6 ospf 1 area 0
interface g0/1
ipv6 ospf 1 area 0
end
@r2
configure terminal
ipv6 router ospf 1
router-id 2.2.2.2
passive-interface g0/0
interface g0/0
ipv6 ospf 1 area 0
interface g0/1
ipv6 ospf 1 area 0
router ospf 1
default-information originate
end
@wait 60
@r1
show ip route
show ipv6 ospf neighbor`
  }
});

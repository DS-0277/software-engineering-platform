window.LESSONS.push({
  id: 'data-centres',
  title: 'Data centre networks',
  summary: 'Spine and leaf: a hall in which every rack is equally far from every other.',
  sections: [
    {
      heading: 'A different kind of traffic',
      html: `
<p>In an office, almost everything goes <b>up</b>: from the desk to the internet. In a data centre, a single click in Lena's shop starts dozens of conversations between servers: web to stock, stock to database, database to its copy. More than three quarters of the traffic stays inside. People say <b>east-west</b> for that, and <b>north-south</b> for what goes in and out.</p>
<p>The office tree isn't made for that. Its upper boxes become a bottleneck, and spanning tree even switches half of the cables off.</p>
`
    },
    {
      heading: 'Spine and leaf',
      html: `
<p>The answer is a very simple pattern:</p>
<ul><li>Every rack has a <b>leaf</b> switch, and the servers are plugged into it.</li><li>Every leaf is connected to <b>every spine</b>.</li><li>Leaves aren't connected to each other, and neither are spines.</li></ul>
<p>So the way from any server to any other in another rack is always <b>leaf, spine, leaf</b>. It is always the same length, whichever racks you choose.</p>
`
    },
    {
      heading: 'Many equal ways at once',
      html: `
<p>Between two leaves there are as many ways as there are spines, and all are used <b>at the same time</b>. For that, there is no spanning tree here. Every cable is a routed link, and OSPF or, more often, <b>BGP</b> finds several equally good routes. This is <b>ECMP</b>: equal-cost multipath.</p>
<p>The switch doesn't deal packets out like cards, because then they would overtake each other. It calculates a number from addresses and ports, and that number decides the way. <b>All packets of one connection take the same way</b>, another connection takes another.</p>
<p>This has one weakness: two very large connections, two <b>elephants</b>, can happen to land on the same cable while the next one is idle.</p>
`,
      examples: [
        { caption: 'One destination, two ways', noRun: true, lang: 'console', code: `leaf1# show ip route 10.0.0.3
O  10.0.0.3/32 [110/3] via 10.101.1.1, GigabitEthernet0/1
               [110/3] via 10.102.1.1, GigabitEthernet0/2` }
      ]
    },
    {
      heading: 'Growing, and the arithmetic',
      html: `
<p>More servers? Another leaf. Too little capacity between the racks? Another spine. Nothing needs to be rebuilt, and that is the real reason for the success of this pattern. It comes from Charles Clos, who drew it for telephone exchanges in the 1950s.</p>
<p>The figure to watch is <b>oversubscription</b>: how much the servers of a leaf could send, divided by what goes up. 48 servers with 25 Gbit/s are 1200 Gbit/s. Six uplinks with 100 Gbit/s are 600. That is 2 to 1, and good for ordinary servers. For storage and AI, one builds 1 to 1.</p>
`
    }
  ],
  exercises: [
    {
      id: 'data-centres-1',
      title: 'Plug in a new rack',
      instructions: `<p>Rack 3 has been delivered. <code>leaf3</code> is bare: cables are in, but there is no configuration. Connect it to the fabric, so that <code>db1</code> is reachable from everywhere, <b>over both spines</b>.</p>
<div class="tbl"><table><tr><th>Port</th><th>Address</th><th>Other end</th></tr><tr><td>g0/1</td><td>10.101.3.2/30</td><td>spine1, 10.101.3.1</td></tr><tr><td>g0/2</td><td>10.102.3.2/30</td><td>spine2, 10.102.3.1</td></tr><tr><td>g0/3</td><td>10.30.0.1/24</td><td>db1</td></tr><tr><td>loopback0</td><td>10.0.0.3/32</td><td></td></tr></table></div>
<p>All ports are routed ports, and everything belongs to OSPF 1, area 0. The spines use <code>ip ospf network point-to-point</code> and <code>mtu 9216</code>, and both have to match.</p>`,
      kind: 'net',
      net: `switch spine1 32,14
switch spine2 68,14
switch leaf1 18,47
switch leaf2 50,47
switch leaf3 82,47
server web1 18,84 ip=10.10.0.10/24 gw=10.10.0.1
server web2 50,84 ip=10.20.0.10/24 gw=10.20.0.1
server db1 82,84 ip=10.30.0.10/24 gw=10.30.0.1
web1 -- leaf1:g0/3
leaf1:g0/1 -- spine1:g0/1
leaf1:g0/2 -- spine2:g0/1
web2 -- leaf2:g0/3
leaf2:g0/1 -- spine1:g0/2
leaf2:g0/2 -- spine2:g0/2
db1 -- leaf3:g0/3
leaf3:g0/1 -- spine1:g0/3
leaf3:g0/2 -- spine2:g0/3
config spine1
 hostname spine1
 ip routing
 interface loopback0
  ip address 10.0.0.101 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.101.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.101.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.101
end
config spine2
 hostname spine2
 ip routing
 interface loopback0
  ip address 10.0.0.102 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.102.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.102.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.102
end
config leaf1
 hostname leaf1
 ip routing
 interface loopback0
  ip address 10.0.0.1 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  ip address 10.10.0.1 255.255.255.0
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.1
end
config leaf2
 hostname leaf2
 ip routing
 interface loopback0
  ip address 10.0.0.2 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  ip address 10.20.0.1 255.255.255.0
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.2
end
config leaf3
 hostname leaf3
end`,
      open: 'leaf3',
      h: 300,
      cap: 'leaf1',
      goals: [
      { t: 'leaf3 is a neighbour of both spines', f: function (n, h) { return ((h.show('leaf3', 'show ip ospf neighbor').match(/FULL/g) || []).length === 2); } },
      { t: 'web1 reaches db1', f: function (n, h) { return (h.ping('web1', '10.30.0.10')); } },
      { t: 'leaf1 knows two ways to it', f: function (n, h) { return (/10\.30\.0\.0.*via[^\n]*\n +\[110\/\d+\] via/.test(h.show('leaf1', 'show ip route'))); } },
      { t: 'If spine1 fails, it still works', f: function (n, h) { return (h.without('@power spine1 off', 'web1', '10.30.0.10')); } }
    ],
      hint: 'Start with <code>ip routing</code>. A switch port becomes a routed port with <code>no switchport</code>.<br>On each of the interfaces: <code>ip ospf 1 area 0</code>. On the two uplinks also <code>ip ospf network point-to-point</code> and <code>mtu 9216</code>.',
      solution: `@leaf3
enable
configure terminal
ip routing
interface loopback0
ip address 10.0.0.3 255.255.255.255
ip ospf 1 area 0
interface g0/1
no switchport
mtu 9216
ip address 10.101.3.2 255.255.255.252
ip ospf network point-to-point
ip ospf 1 area 0
interface g0/2
no switchport
mtu 9216
ip address 10.102.3.2 255.255.255.252
ip ospf network point-to-point
ip ospf 1 area 0
interface g0/3
no switchport
ip address 10.30.0.1 255.255.255.0
ip ospf 1 area 0
end
@wait 45
@leaf1
show ip route ospf
@web1
traceroute -n 10.30.0.10`
    }
  ],
  quiz: [
    { q: 'How many switches does a packet cross between two servers in different racks of a spine-leaf network?', options: ['It depends on the racks', 'Two', 'Three: leaf, spine, leaf', 'As many as there are spines'], answer: 2, explain: 'That it is always the same is the point.' },
    { q: 'Why isn\'t there a spanning tree between spine and leaf?', options: ['The links are routed, and several equal routes are used at the same time', 'Because the cables are too short', 'Because loops don\'t matter at high speed', 'Because every leaf has only one cable'], answer: 0, explain: 'Spanning tree would switch all cables off but one.' },
    { q: 'A backup of 2 TB runs over a single connection. There are four spines. How many of them does it use?', options: ['All four, a quarter each', 'One, because all packets of a connection take the same way', 'None, it goes from leaf to leaf', 'Two'], answer: 1, explain: 'That keeps the packets in order. The price is that a few elephants can block one cable.' },
    { q: 'A leaf has 48 servers with 25 Gbit/s and four uplinks with 100 Gbit/s. What is the oversubscription?', options: ['1 to 1', '2 to 1', '3 to 1', '12 to 1'], answer: 2, explain: '1200 divided by 400.' }
  ],
  project:
  {
    id: 'data-centres-p',
    title: 'Take a spine out, quietly',
    instructions: `<p><code>spine2</code> needs a new version of its software and will restart. Simply switching it off would lose packets until OSPF notices. Professionals first take the traffic away: they make the way over <code>spine2</code> <b>so expensive that nobody uses it</b>, wait, and only then switch it off.</p>
<p>Do it without removing a neighbour: raise the OSPF cost on the ports of <code>spine2</code> <b>and</b> on the leaves' ports that lead there. A route is only as dear as the outgoing ports on its way.</p>`,
    kind: 'net',
    net: `switch spine1 32,14
switch spine2 68,14
switch leaf1 18,47
switch leaf2 50,47
switch leaf3 82,47
server web1 18,84 ip=10.10.0.10/24 gw=10.10.0.1
server web2 50,84 ip=10.20.0.10/24 gw=10.20.0.1
server db1 82,84 ip=10.30.0.10/24 gw=10.30.0.1
web1 -- leaf1:g0/3
leaf1:g0/1 -- spine1:g0/1
leaf1:g0/2 -- spine2:g0/1
web2 -- leaf2:g0/3
leaf2:g0/1 -- spine1:g0/2
leaf2:g0/2 -- spine2:g0/2
db1 -- leaf3:g0/3
leaf3:g0/1 -- spine1:g0/3
leaf3:g0/2 -- spine2:g0/3
config spine1
 hostname spine1
 ip routing
 interface loopback0
  ip address 10.0.0.101 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.101.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.101.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.101
end
config spine2
 hostname spine2
 ip routing
 interface loopback0
  ip address 10.0.0.102 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.102.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.102.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.102
end
config leaf1
 hostname leaf1
 ip routing
 interface loopback0
  ip address 10.0.0.1 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  ip address 10.10.0.1 255.255.255.0
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.1
end
config leaf2
 hostname leaf2
 ip routing
 interface loopback0
  ip address 10.0.0.2 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  ip address 10.20.0.1 255.255.255.0
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.2
end
config leaf3
 hostname leaf3
 ip routing
 interface loopback0
  ip address 10.0.0.3 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  ip address 10.30.0.1 255.255.255.0
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.3
end`,
    open: 'spine2',
    h: 300,
    cap: 'spine2',
    goals: [
    { t: 'The leaves only use spine1', f: function (n, h) { return (['leaf1', 'leaf2', 'leaf3'].every(function (l) { return !h.dev(l) || h.copy().dev(l).stack.table().filter(function (r) { return r.src === 'O' && /^10\.\d0\./.test(r.net); }).every(function (r) { return /^10\.101\./.test(r.via); }); })); } },
    { t: 'spine2 is still there, ready to come back', f: function (n, h) { return (h.ran('spine2', /ip ospf cost/) && (h.show('spine2', 'show ip ospf neighbor').match(/FULL/g) || []).length === 3); } },
    { t: 'The way from spine2 is dear as well', f: function (n, h) { return (['g0/1', 'g0/2', 'g0/3'].every(function (p) { return ((h.port('spine2', p).ospf4 || {}).cost || 0) >= 100; })); } },
    { t: 'web1 and db1 still talk', f: function (n, h) { return (h.ping('web1', '10.30.0.10')); }, keep: true }
  ],
    ask: [
    { q: 'Why isn\'t it enough to change only the ports of spine2?', options: [['Because OSPF ignores costs above 100', 'Up to 65535 is allowed.'], ['Because spine2 has no routing table', 'It has one like everybody.'], ['Because each router adds the cost of its own outgoing port: leaf1 adds the cost of its port towards spine2', 'For the way leaf1, spine2, leaf3, one port of leaf1 and one of spine2 count.']], answer: 2 }
  ],
    hint: '<code>interface range g0/1 - 3</code>, then <code>ip ospf cost 1000</code> on spine2. That already makes every way over it expensive.<br>On each leaf: <code>interface g0/2</code>, <code>ip ospf cost 1000</code>.',
    solution: `@spine2
enable
configure terminal
interface range g0/1 - 3
ip ospf cost 1000
end
@leaf1
enable
configure terminal
interface g0/2
ip ospf cost 1000
end
@leaf2
enable
configure terminal
interface g0/2
ip ospf cost 1000
end
@leaf3
enable
configure terminal
interface g0/2
ip ospf cost 1000
end
@wait 20
@leaf1
show ip route ospf`
  }
});

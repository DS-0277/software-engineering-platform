window.LESSONS.push({
  id: 'ospf-costs',
  title: 'Costs, failover and areas',
  summary: 'Steering traffic, link failures, when to split into areas.',
  sections: [
    {
      heading: 'What does a line cost?',
      html: `
<p>OSPF adds up the <b>costs</b> of all outgoing interfaces on the way. The cost comes from the speed:</p>
<p><code>cost = reference bandwidth / bandwidth of the interface</code></p>
<p>The reference is traditionally 100 Mbit/s. So 100 Mbit/s costs 1, and 1 Gbit/s costs 1 as well, because it can't get smaller. A line with 100 Gbit/s looks just as good as one with 100 Mbit/s! So set the reference higher, on <b>all</b> routers: <code>auto-cost reference-bandwidth 100000</code> (100 Gbit/s).</p>
`
    },
    {
      heading: 'Steering on purpose',
      html: `
<p>You can also set the cost of an interface yourself: <code>ip ospf cost 50</code>. This is how you decide which line is used normally and which one is the spare. The cost counts in the direction in which the packet <b>leaves</b>. So for the way there and the way back to be the same, you set it on both sides.</p>
`
    },
    {
      heading: 'When areas make sense',
      html: `
<p>With several hundred routers, the map becomes large, and every small change makes everybody work it out again. Then you divide the network into <b>areas</b>. Each area has its own map. To the outside, only summaries go: "Behind me lies 10.1.0.0/16."</p>
<ul><li><b>Area 0</b> is the backbone. All other areas have to touch it.</li><li>A router that lies in two areas is called <b>ABR</b> (area border router).</li><li>In the routing table, ways from other areas are marked <code>O IA</code>.</li></ul>
<p>In a small network, one single area 0 is the best choice. More areas only make it harder to understand.</p>
`,
      tip: 'After changes, always look at <code>show ip ospf interface brief</code>: there you see the area, the cost and the number of neighbours for each interface on one page.'
    }
  ],
  exercises: [
    {
      id: 'ospf-costs-1',
      title: 'Cut a link',
      instructions: `<p>Between the office (R1) and the workshop (R4), there are two ways. The upper one over R2 is a rented radio link that costs money for every byte. It should only be a spare. But at the moment, OSPF uses both, because the costs are the same.</p>
<ol><li>Set the cost on the way over R2 to <code>100</code>, on R1 <code>g0/1</code> and on R4 <code>g0/0</code>.</li><li>Check with <code>traceroute</code> that Anna's packets go over R3.</li><li>Cut the line between R3 and R4, and check whether Anna still reaches Ben.</li></ol>`,
      kind: 'net',
      net: `laptop anna 5,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 25,50 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 g0/2=10.0.13.1/30 host=R1
router r2 50,16 g0/0=10.0.12.2/30 g0/1=10.0.24.1/30 host=R2
router r3 50,84 g0/0=10.0.13.2/30 g0/1=10.0.34.1/30 host=R3
router r4 75,50 g0/0=10.0.24.2/30 g0/1=10.0.34.2/30 g0/2=192.168.4.1/24 host=R4
pc ben 95,50 ip=192.168.4.10/24 gw=192.168.4.1 label=Ben
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0 ms=8
r1:g0/2 -- r3:g0/0
r2:g0/1 -- r4:g0/0 ms=8
r3:g0/1 -- r4:g0/1
r4:g0/2 -- ben
config r1
router ospf 1
 router-id 1.1.1.1
 passive-interface g0/0
 network 0.0.0.0 255.255.255.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 0.0.0.0 255.255.255.255 area 0
end
config r3
router ospf 1
 router-id 3.3.3.3
 network 0.0.0.0 255.255.255.255 area 0
end
config r4
router ospf 1
 router-id 4.4.4.4
 passive-interface g0/2
 network 0.0.0.0 255.255.255.255 area 0
end`,
      open: 'r1',
      h: 290,
      cap: 'r2',
      warm: 90000,
      goals: [
      { t: 'The way over R2 is more expensive on both sides', f: function (n, h) { return (/ip ospf cost 100/.test(h.show('r1', 'show running-config interface g0/1')) && /ip ospf cost 100/.test(h.show('r4', 'show running-config interface g0/0'))); } },
      { t: 'You have checked the way with traceroute', f: function (n, h) { return (h.ran('anna', /trace/) && h.saw('anna', /10\.0\.13\.2/)); } },
      { t: 'You have cut the line between R3 and R4', f: function (n, h) { return (!h.linked('r3', 'r4')); } },
      { t: 'Anna reaches Ben over the radio link', f: function (n, h) { return (!h.linked('r3', 'r4') && h.path('anna', '192.168.4.10').includes('10.0.12.2')); } }
    ],
      solution: `@r1
configure terminal
interface g0/1
ip ospf cost 100
end
@r4
configure terminal
interface g0/0
ip ospf cost 100
end
@wait 5
@anna
traceroute 192.168.4.10
@unwire r3:g0/1
@wait 5
@anna
ping -c 2 192.168.4.10
@r1
show ip route ospf`
    },
    {
      id: 'ospf-costs-2',
      title: 'Three ways to the workshop',
      instructions: `<p>Way A: one line with the cost 20. Way B: two lines with 5 and 10. Way C: four lines with 4 each. Which one does OSPF take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'C, because each single line is the cheapest', why: 'Only the sum counts: 16.' },
      { text: 'All three in turn', why: 'Only if the sums were the same.' },
      { text: 'A, because it is the shortest with only one line', why: 'OSPF doesn\'t count the lines. 20 is the most expensive sum.' },
      { text: 'B, because 15 is the smallest sum', why: 'A costs 20, C costs 16.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'With the standard settings, a line with 100 Mbit/s and one with 10 Gbit/s have the same cost. Why?', options: ['OSPF doesn\'t know the speed', 'The reference is 100 Mbit/s, and the cost can\'t be smaller than 1', 'Fast lines are always cheaper', 'The routers are too old'], answer: 1, explain: 'Raise the reference bandwidth on all routers.' },
    { q: 'You make a line more expensive on one side only. What may happen?', options: ['The line goes down', 'The neighbours lose each other', 'The way there and the way back take different lines', 'Nothing at all'], answer: 2, explain: 'The cost counts on the outgoing interface. Asymmetric ways aren\'t wrong, but they make troubleshooting harder.' },
    { q: 'What is an ABR?', options: ['A backup of the designated router', 'A router with interfaces in area 0 and in another area', 'A router without a neighbour', 'The fastest router'], answer: 1, explain: 'It passes on summaries between the areas.' }
  ],
  project:
  {
    id: 'ospf-costs-p',
    title: 'A second area',
    instructions: `<p>The company has bought a workshop with ten machine halls. For a start, the hall router <code>R3</code> gets its own <b>area 1</b>.</p>
<ul><li>The link between R2 and R3 and the network behind R3 belong to area 1.</li><li>R2 is the border router: one foot in area 0, one in area 1.</li><li>Anna reaches the machine, and on R1 the hall network is marked <code>O IA</code>.</li><li>The radio link between R1 and R2 is slow. Tell all three routers the reference bandwidth <code>10000</code>, so that 1 Gbit/s costs 10.</li></ul>`,
    kind: 'net',
    net: `laptop anna 6,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 28,50 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 host=R1
router r2 52,50 g0/0=10.0.12.2/30 g0/1=10.1.23.1/30 host=R2
router r3 74,50 g0/0=10.1.23.2/30 g0/1=10.1.3.1/24 host=R3
machine mill 95,50 ip=10.1.3.10/24 gw=10.1.3.1 label=Machine
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- r3:g0/0
r3:g0/1 -- mill
config r1
router ospf 1
 router-id 1.1.1.1
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 10.0.12.0 0.0.0.3 area 0
end`,
    open: 'r3',
    h: 230,
    cap: false,
    goals: [
    { t: 'Anna reaches the machine', f: function (n, h) { return (h.ping('anna', '10.1.3.10')); } },
    { t: 'On R1, the hall network comes from another area', f: function (n, h) { return (/^O +IA\s+10\.1\.3\.0\/24/m.test(h.show('r1', 'show ip route'))); } },
    { t: 'All three use the same reference bandwidth', f: function (n, h) { return (['r1', 'r2', 'r3'].every((r) => /reference-bandwidth 10000$/m.test(h.show(r, 'show running-config')))); } }
  ],
    solution: `@r1
configure terminal
router ospf 1
auto-cost reference-bandwidth 10000
end
@r2
configure terminal
router ospf 1
auto-cost reference-bandwidth 10000
network 10.1.23.0 0.0.0.3 area 1
end
@r3
configure terminal
router ospf 1
router-id 3.3.3.3
auto-cost reference-bandwidth 10000
network 10.1.0.0 0.0.255.255 area 1
end
@wait 60
@r1
show ip route`
  }
});

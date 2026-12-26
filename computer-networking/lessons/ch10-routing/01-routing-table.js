window.LESSONS.push({
  id: 'routing-table',
  title: 'The routing table',
  summary: 'Longest match wins, next hops, where routes come from.',
  sections: [
    {
      heading: 'A list of ways',
      html: `
<p>A router has one job: a packet comes in, and it has to decide through which door it goes out. For this it has the <b>routing table</b>. Every line says: "For this network, go this way."</p>
<ul><li><b>C</b> (connected): networks in which the router itself has an address. They appear by themselves.</li><li><b>L</b> (local): the router's own address, always /32.</li><li><b>S</b> (static): you have typed it in.</li><li><b>R, O, B</b>: learned from other routers by RIP, OSPF or BGP.</li><li><code>via 192.168.10.2</code> is the <b>next hop</b>: the next router on the way. The router only knows this next step, never the whole way.</li></ul>
`,
      examples: [
        { caption: 'Four lines from an office router', noRun: true, lang: 'text', code: `S*    0.0.0.0/0 [1/0] via 203.0.113.1
C     192.168.10.0/24 is directly connected, GigabitEthernet0/0
S     10.0.0.0/8 [1/0] via 192.168.10.2
S     10.20.0.0/16 [1/0] via 192.168.10.3` }
      ]
    },
    {
      heading: 'The most precise line wins',
      html: `
<p>The packet to <code>10.20.5.9</code> fits to three of the four lines: to <code>0.0.0.0/0</code>, to <code>10.0.0.0/8</code> and to <code>10.20.0.0/16</code>. Which one counts? Always the one with the <b>longest prefix</b>, because it describes the target most precisely. So here it is /16.</p>
<p>The order in the table doesn't matter. And <code>0.0.0.0/0</code> fits to every address, but it is the least precise line of all. That is why it is the <b>default route</b>: it only gets what nobody else wants.</p>
`
    },
    {
      heading: 'If two are equally precise',
      html: `
<p>Sometimes two sources know the same network with the same length. Then the <b>administrative distance</b> decides. It says how much the router trusts the source. The smaller number wins.</p>
<div class="tbl"><table><tr><th>Source</th><th>Distance</th></tr><tr><td>Connected</td><td>0</td></tr><tr><td>Static</td><td>1</td></tr><tr><td>BGP from outside</td><td>20</td></tr><tr><td>OSPF</td><td>110</td></tr><tr><td>RIP</td><td>120</td></tr></table></div>
<p>Only if this is the same too, the <b>metric</b> counts: the cost of the way within one protocol. In the table you see both in brackets: <code>[110/2]</code> is distance 110, metric 2.</p>
`,
      tip: 'First the length, then the distance, then the metric. Many people check the distance first. That is wrong: a /24 from RIP beats a static /16.'
    }
  ],
  exercises: [
    {
      id: 'routing-table-1',
      title: 'Read before you answer',
      instructions: `<p>Look at the routing table of R1 with <code>show ip route</code>. You can also ask for one address: <code>show ip route 10.20.5.9</code>. Then answer.</p>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
plain sw 30,50 label=Switch
router r1 54,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router r2 30,14 g0/0=192.168.10.2/24 lo0=10.99.0.1/32 label=R2
router r3 30,88 g0/0=192.168.10.3/24 lo0=10.20.5.9/32 label=R3
router isp 86,50 g0/0=203.0.113.1/30 lo0=198.51.100.80/32 label=Provider
anna -- sw
sw -- r1:g0/0
r2:g0/0 -- sw
r3:g0/0 -- sw
r1:g0/1 -- isp:g0/0
config r1
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 10.0.0.0 255.0.0.0 192.168.10.2
ip route 10.20.0.0 255.255.0.0 192.168.10.3
ip route 10.20.5.0 255.255.255.128 192.168.10.3
ip route 10.20.5.128 255.255.255.128 192.168.10.2
end
config r2
ip route 0.0.0.0 0.0.0.0 192.168.10.1
end
config r3
ip route 0.0.0.0 0.0.0.0 192.168.10.1
end
config isp
ip route 192.168.10.0 255.255.255.0 203.0.113.2
end`,
      open: 'r1',
      h: 320,
      cap: false,
      goals: [
      { t: 'You have looked at the table', f: function (n, h) { return (h.ran('r1', /sh\w* ip ro\w*$/)); } },
      { t: 'You have asked for a single address', f: function (n, h) { return (h.ran('r1', /sh\w* ip ro\w* \d/)); } }
    ],
      ask: [
      { q: 'Where does R1 send a packet to 10.20.5.200?', options: [['To R3, because 10.20.5.0/25 comes first in the table', 'This range ends at .127. And the order never counts.'], ['To R3, because 10.20.0.0/16 fits', 'It fits, but there is a more precise line.'], ['To R2, because 10.20.5.128/25 is the most precise line', 'The range goes from .128 to .255, so 200 is in it. /25 beats /16 and /8.'], ['To the provider', 'The default route only counts if nothing else fits.']], answer: 2 }
    ],
      solution: `@r1
show ip route
show ip route 10.20.5.200`
    },
    {
      id: 'routing-table-2',
      title: 'Two sources, one network',
      instructions: `<p>The router knows 10.5.0.0/16 from OSPF, with the metric 20, and 10.5.0.0/16 from RIP, with the metric 2. Which way does it take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'OSPF, because its distance 110 is smaller than 120', why: 'With the same length, the trust in the source decides.' },
      { text: 'Both, half and half', why: 'Only if everything is the same, within one protocol.' },
      { text: 'None, because they contradict each other', why: 'The router always decides.' },
      { text: 'RIP, because 2 is smaller than 20', why: 'Metrics of different protocols can\'t be compared. RIP counts routers, OSPF adds up costs.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'The table has 0.0.0.0/0, 172.16.0.0/12 and 172.16.8.0/24. Which line counts for 172.16.9.4?', options: ['0.0.0.0/0', '172.16.0.0/12', '172.16.8.0/24', 'None'], answer: 1, explain: '172.16.9.4 isn\'t in 172.16.8.0/24. Of the two that fit, /12 is longer.' },
    { q: 'What does "next hop" mean?', options: ['The last router before the target', 'The next router on the way', 'The number of routers on the way', 'The fastest interface'], answer: 1, explain: 'A router only knows the next step.' },
    { q: 'What happens if no line fits and there is no default route?', options: ['The router asks its neighbours', 'The router sends the packet out of all doors', 'The packet waits', 'The router throws the packet away and reports "network unreachable"'], answer: 3, explain: 'That is a typical first fault with new routers.' }
  ],
  project:
  {
    id: 'routing-table-p',
    title: 'One exception',
    instructions: `<p>All of <code>10.0.0.0/8</code> goes over R2, and this works well. But the machine <code>10.7.7.7</code> has moved behind R3. Everything else in <code>10.0.0.0/8</code> should stay as it is. One line on R1 is enough.</p>`,
    kind: 'net',
    net: `laptop anna 8,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
plain sw 32,50 label=Switch
router r1 62,50 g0/0=192.168.10.1/24 host=R1
router r2 40,14 g0/0=192.168.10.2/24 lo0=10.99.0.1/32 lo1=10.7.7.8/32 label=R2
router r3 40,88 g0/0=192.168.10.3/24 lo0=10.7.7.7/32 label=R3
anna -- sw
sw -- r1:g0/0
r2:g0/0 -- sw
r3:g0/0 -- sw
config r1
ip route 10.0.0.0 255.0.0.0 192.168.10.2
end`,
    open: 'r1',
    h: 300,
    cap: false,
    goals: [
    { t: 'Anna reaches the machine 10.7.7.7', f: function (n, h) { return (h.ping('anna', '10.7.7.7')); } },
    { t: 'Its neighbour 10.7.7.8 is still reached over R2', f: function (n, h) { return (h.ping('anna', '10.7.7.8')); }, keep: true },
    { t: 'The old route is still there', f: function (n, h) { return (/10\.0\.0\.0\/8/.test(h.show('r1', 'show ip route'))); }, keep: true }
  ],
    hint: 'A single address is a network with the mask 255.255.255.255.',
    solution: `@r1
configure terminal
ip route 10.7.7.7 255.255.255.255 192.168.10.3
end`
  }
});

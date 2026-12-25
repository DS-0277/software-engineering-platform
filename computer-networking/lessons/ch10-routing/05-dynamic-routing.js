window.LESSONS.push({
  id: 'dynamic-routing',
  title: 'Routers that talk',
  summary: 'Distance vector and link state, metrics, convergence.',
  sections: [
    {
      heading: 'Why let them talk?',
      html: `
<p>With three routers, static routes are enough. With thirty, you would need hundreds of lines, and with every broken cable, somebody would have to change some of them, also at night. With a <b>routing protocol</b>, the routers tell each other what they know, and find new ways on their own.</p>
`
    },
    {
      heading: 'Two ways of thinking',
      html: `
<p><b>Distance vector</b> is like hearsay. My neighbour says: "I can reach the workshop, two routers away." So I know: over them, it is three. How the way looks further on, I don't know. Example: <b>RIP</b>.</p>
<p><b>Link state</b> is like a map. Every router tells everybody only about its own links. Out of this, each one draws the same complete map and works out the shortest ways itself. Example: <b>OSPF</b>, the next chapter.</p>
`
    },
    {
      heading: 'What is a good way?',
      html: `
<p>Each protocol has its own measure, the <b>metric</b>:</p>
<ul><li><b>RIP</b> counts the routers. 16 means "unreachable". Whether a line is fast or slow doesn't matter to it.</li><li><b>OSPF</b> adds up costs. Fast lines have low costs.</li></ul>
`
    },
    {
      heading: 'Until everybody knows',
      html: `
<p>After a change, it takes a while until all routers have the same picture again. This is called <b>convergence</b>. During this time, packets can run in circles or get lost. RIP can need minutes, OSPF usually a second or less after noticing the fault.</p>
<p>RIP has some tricks against running in circles: it never tells a neighbour what it has learned from it (<b>split horizon</b>), and it announces a lost network at once with the metric 16 (<b>poisoning</b>).</p>
`,
      tip: 'RIP hardly plays a role in practice any more, and the CCNA doesn\'t ask for its commands. But it is the quickest way to see how routers learn from each other.'
    }
  ],
  exercises: [
    {
      id: 'dynamic-routing-1',
      title: 'Let them talk',
      instructions: `<p>Four routers in a ring. RIP is running on R2, R3 and R4. Only R1 doesn't take part yet, so Anna can't get out.</p>
<ol><li>Switch on RIP on R1: <code>router rip</code>, <code>version 2</code>, <code>network 10.0.0.0</code>, <code>network 192.168.1.0</code>.</li><li>Look at the table. For <code>192.168.4.0</code>, there are two ways of the same length.</li><li>Cut the link between R2 and R4 and watch what happens with <code>show ip route</code>.</li></ol>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 26,50 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 g0/2=10.0.13.1/30 host=R1
router r2 50,16 g0/0=10.0.12.2/30 g0/1=10.0.24.1/30 host=R2
router r3 50,84 g0/0=10.0.13.2/30 g0/1=10.0.34.1/30 host=R3
router r4 74,50 g0/0=10.0.24.2/30 g0/1=10.0.34.2/30 g0/2=192.168.4.1/24 host=R4
laptop ben 95,50 ip=192.168.4.10/24 gw=192.168.4.1 label=Ben
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r1:g0/2 -- r3:g0/0
r2:g0/1 -- r4:g0/0
r3:g0/1 -- r4:g0/1
r4:g0/2 -- ben
config r2
router rip
 network 10.0.0.0
end
config r3
router rip
 network 10.0.0.0
end
config r4
router rip
 network 10.0.0.0
 network 192.168.4.0
end`,
      open: 'r1',
      h: 300,
      cap: 'r1',
      goals: [
      { t: 'You have seen both ways', f: function (n, h) { return (h.saw('r1', /192\.168\.4\.0\/24 \[120\/2\] via 10\.0\.1[23]\.2.*\n\s+\[120\/2\] via/)); } },
      { t: 'The link between R2 and R4 is cut', f: function (n, h) { return (!h.linked('r2', 'r4')); } },
      { t: 'R1 has only one way left, over R3', f: function (n, h) { return (!h.linked('r2', 'r4') && /192\.168\.4\.0\/24 \[120\/2\] via 10\.0\.13\.2/.test(h.show('r1', 'show ip route'))); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.4.10')); } }
    ],
      solution: `@r1
configure terminal
router rip
version 2
network 10.0.0.0
network 192.168.1.0
end
@wait 5
@r1
show ip route
@unwire r2:g0/1
@wait 5
@r1
show ip route
@anna
ping -c 2 192.168.4.10`
    },
    {
      id: 'dynamic-routing-2',
      title: 'Hearsay or map?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Distance vector', 'Link state'],
      items: [
      { text: 'Tells its neighbours its whole table', bucket: 'Distance vector', why: 'That is how RIP works.' },
      { text: 'Counts the routers up to 15', bucket: 'Distance vector', why: '16 means unreachable.' },
      { text: 'Only knows what the neighbour says', bucket: 'Distance vector', why: 'It doesn\'t know the way further on.' },
      { text: 'Every router knows the whole map', bucket: 'Link state', why: 'All have the same database.' },
      { text: 'Works out the shortest ways itself', bucket: 'Link state', why: 'With Dijkstra\'s method.' },
      { text: 'Tells everybody only about its own links', bucket: 'Link state', why: 'And only when something changes.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a router with distance vector know about a far network?', options: ['The whole way there', 'The next router and how far it says it is', 'Only the name of the network', 'All lines and their speeds'], answer: 1, explain: 'It has to believe its neighbour.' },
    { q: 'What does convergence mean?', options: ['Two lines are joined together', 'After a change, all routers have the same picture again', 'All routers have the same address', 'The packets take two ways'], answer: 1, explain: 'The shorter this takes, the better.' },
    { q: 'RIP can choose between a direct 2 Mbit/s line and a way over two fast 10 Gbit/s lines. Which one does it take?', options: ['The direct one, because it only counts routers', 'The fast one, because it measures the speed', 'Both, half and half', 'Neither'], answer: 0, explain: 'OSPF would look at the costs and take the fast one.' }
  ],
  project:
  {
    id: 'dynamic-routing-p',
    title: 'The wrong favourite',
    instructions: `<p>Between R1 and R3, there is a direct line, but it is a slow radio link (2 Mbit/s). Over R2, both lines are fast. RIP only counts the routers and takes the radio link.</p>
<p>Make sure that the traffic goes over R2 as long as this way works. If one of the fast lines fails, the radio link should take over. RIP has a trick for that: you make the routes that come in over the radio link look longer than they are.</p>
<p><code>offset-list 0 in 5 g0/2</code> in <code>router rip</code> means: add 5 to everything that comes in on g0/2. The 0 stands for "all networks". Both ends need it, each on its own interface. Then check with <code>show ip route</code> and <code>traceroute</code>.</p>`,
    kind: 'net',
    net: `laptop anna 6,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 28,70 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 g0/2=10.0.13.1/30 host=R1
router r2 50,16 g0/0=10.0.12.2/30 g0/1=10.0.23.1/30 host=R2
router r3 72,70 g0/0=10.0.13.2/30 g0/1=10.0.23.2/30 g0/2=192.168.3.1/24 host=R3
laptop ben 95,50 ip=192.168.3.10/24 gw=192.168.3.1 label=Ben
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- r3:g0/1
r1:g0/2 -- r3:g0/0 rate=2 ms=15
r3:g0/2 -- ben
config r1
router rip
 network 10.0.0.0
 network 192.168.1.0
end
config r2
router rip
 network 10.0.0.0
end
config r3
router rip
 network 10.0.0.0
 network 192.168.3.0
end`,
    open: 'r1',
    h: 290,
    cap: 'r2',
    goals: [
    { t: 'Anna\'s packets go over R2', f: function (n, h) { return (h.path('anna', '192.168.3.10').includes('10.0.12.2')); } },
    { t: 'Ben\'s packets go over R2 as well', f: function (n, h) { return (h.path('ben', '192.168.1.10').includes('10.0.23.1')); } },
    { t: 'If the line between R1 and R2 fails, the radio link takes over', f: function (n, h) { return (h.without('@unwire r1:g0/1', 'anna', '192.168.3.10')); }, keep: true }
  ],
    solution: `@r1
configure terminal
router rip
offset-list 0 in 5 g0/2
end
@r3
configure terminal
router rip
offset-list 0 in 5 g0/0
end
@wait 40
@r1
show ip route
@anna
traceroute 192.168.3.10`
  }
});

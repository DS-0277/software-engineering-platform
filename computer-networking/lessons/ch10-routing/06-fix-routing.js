window.LESSONS.push({
  id: 'fix-routing',
  title: 'Break-fix: the wrong way',
  summary: 'Five networks with missing, wrong or one-way routes.',
  sections: [
    {
      heading: 'Follow the packet',
      html: `
<p>With routing faults, don't guess. Follow the packet from router to router and ask the same questions each time:</p>
<ol><li><code>traceroute</code> from the sender: who is the last one to answer?</li><li>On this router: <code>show ip route TARGET</code>. Is there a line? Does it lead the right way?</li><li>On the next router: the same.</li><li>If the packet arrives: the same for the <b>way back</b>, from the target to the sender.</li></ol>
<p>A one-way route looks like a dead target. A capture at the target shows it clearly: the question comes in, the answer goes out, but never arrives.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-routing-1',
      title: 'Ticket 1: the new branch',
      instructions: `<p>"The branch in the harbour is connected, but nobody can reach the server there." Only one line is missing somewhere.</p>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 28,50 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 host=R1
router r2 50,50 g0/0=10.0.12.2/30 g0/1=10.0.23.1/30 host=R2
router r3 72,50 g0/0=10.0.23.2/30 g0/1=192.168.3.1/24 host=R3
server srv 94,50 ip=192.168.3.80/24 gw=192.168.3.1 label="Harbour server"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- r3:g0/0
r3:g0/1 -- srv
config r1
ip route 0.0.0.0 0.0.0.0 10.0.12.2
end
config r2
ip route 192.168.1.0 255.255.255.0 10.0.12.1
end
config r3
ip route 0.0.0.0 0.0.0.0 10.0.23.1
end`,
      open: 'anna',
      h: 220,
      cap: 'r2',
      goals: [
      { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '192.168.3.80')); } }
    ],
      solution: `@anna
traceroute -m 5 192.168.3.80
@r2
show ip route 192.168.3.80
configure terminal
ip route 192.168.3.0 255.255.255.0 10.0.23.2
end`
    },
    {
      id: 'fix-routing-2',
      title: 'Ticket 2: it arrives, but nothing comes back',
      instructions: `<p>"The new archive server doesn't answer. But the people in the workshop can use it." Anna is in the office, <code>192.168.1.0/24</code>. Look at the capture at the server.</p>`,
      kind: 'net',
      net: `laptop anna 6,24 ip=192.168.1.10/24 gw=192.168.1.1 label="Anna, office"
pc ben 6,80 ip=192.168.2.10/24 gw=192.168.2.1 label="Ben, workshop"
router r1 34,50 g0/0=192.168.1.1/24 g0/2=192.168.2.1/24 g0/1=10.0.12.1/30 host=R1
router r2 66,50 g0/0=10.0.12.2/30 g0/1=192.168.3.1/24 host=R2
server srv 94,50 ip=192.168.3.80/24 gw=192.168.3.1 label=Archive
anna -- r1:g0/0
ben -- r1:g0/2
r1:g0/1 -- r2:g0/0
r2:g0/1 -- srv
config r1
ip route 192.168.3.0 255.255.255.0 10.0.12.2
end
config r2
ip route 192.168.2.0 255.255.255.0 10.0.12.1
end`,
      open: 'anna',
      h: 260,
      cap: 'srv',
      goals: [
      { t: 'Ben reaches the archive', f: function (n, h) { return (h.ping('ben', '192.168.3.80')); }, keep: true },
      { t: 'Anna reaches the archive', f: function (n, h) { return (h.ping('anna', '192.168.3.80')); } }
    ],
      solution: `@anna
ping -c 2 192.168.3.80
@r2
show ip route
configure terminal
ip route 192.168.1.0 255.255.255.0 10.0.12.1
end`
    },
    {
      id: 'fix-routing-3',
      title: 'Ticket 3: half of the workshop',
      instructions: `<p>"The machines from .10 to .99 work. The new ones from .130 upwards can't be reached from the office." The workshop has the network <code>192.168.20.0/24</code>.</p>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 30,50 g0/0=192.168.10.1/24 g0/1=10.0.12.1/30 host=R1
router r2 56,50 g0/0=10.0.12.2/30 g0/1=192.168.20.1/24 host=R2
plain sw 76,50 label=Switch
machine saw 94,18 ip=192.168.20.10/24 gw=192.168.20.1 label="Saw .10"
machine mill 94,82 ip=192.168.20.130/24 gw=192.168.20.1 label="Mill .130"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- sw
sw -- saw
sw -- mill
config r1
ip route 192.168.20.0 255.255.255.128 10.0.12.2
end
config r2
ip route 192.168.10.0 255.255.255.0 10.0.12.1
end`,
      open: 'r1',
      h: 260,
      cap: false,
      goals: [
      { t: 'Anna reaches the saw', f: function (n, h) { return (h.ping('anna', '192.168.20.10')); }, keep: true },
      { t: 'Anna reaches the mill', f: function (n, h) { return (h.ping('anna', '192.168.20.130')); } },
      { t: 'One line is enough for the workshop', f: function (n, h) { return ((h.show('r1', 'show running-config').match(/^ip route /gm) || []).length === 1); }, keep: true }
    ],
      hint: 'Which addresses does 255.255.255.128 cover? A <code>no</code> in front of the whole old line removes it.',
      solution: `@r1
show ip route
configure terminal
no ip route 192.168.20.0 255.255.255.128 10.0.12.2
ip route 192.168.20.0 255.255.255.0 10.0.12.2
end`
    },
    {
      id: 'fix-routing-4',
      title: 'Ticket 4: too precise',
      instructions: `<p>"The accounting server <code>10.5.5.50</code> can't be reached any more, but its neighbour <code>10.5.5.60</code> can." Last week, somebody tested something on R1 and forgot to tidy up.</p>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 30,50 g0/0=192.168.10.1/24 g0/1=10.0.12.1/30 g0/2=10.0.99.1/30 host=R1
router r2 56,30 g0/0=10.0.12.2/30 g0/1=10.5.5.1/24 host=R2
router test 56,86 g0/0=10.0.99.2/30 label="Test router"
plain sw 76,30 label=Switch
server acc 94,12 ip=10.5.5.50/24 gw=10.5.5.1 label=Accounting
server nei 94,60 ip=10.5.5.60/24 gw=10.5.5.1 label=Neighbour
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r1:g0/2 -- test:g0/0
r2:g0/1 -- sw
sw -- acc
sw -- nei
config r1
ip route 10.5.5.0 255.255.255.0 10.0.12.2
ip route 10.5.5.48 255.255.255.252 10.0.99.2
end
config r2
ip route 192.168.10.0 255.255.255.0 10.0.12.1
end`,
      open: 'anna',
      h: 280,
      cap: 'r1',
      goals: [
      { t: 'Anna reaches the neighbour', f: function (n, h) { return (h.ping('anna', '10.5.5.60')); }, keep: true },
      { t: 'Anna reaches the accounting server', f: function (n, h) { return (h.ping('anna', '10.5.5.50')); } },
      { t: 'The leftover route is gone', f: function (n, h) { return (!/10\.5\.5\.48/.test(h.show('r1', 'show running-config'))); } }
    ],
      solution: `@anna
traceroute -m 4 10.5.5.50
@r1
show ip route 10.5.5.50
configure terminal
no ip route 10.5.5.48 255.255.255.252 10.0.99.2
end`
    }
  ],
  quiz: [
    { q: 'In a traceroute, two addresses alternate until the end. What is that?', options: ['A slow line', 'A routing loop: two routers send the packets to each other', 'A firewall', 'A missing gateway'], answer: 1, explain: 'Compare the routes for this target on both routers.' },
    { q: 'In the capture at the server, you see questions from Anna and the answers to them. Anna still doesn\'t get anything. Where do you look?', options: ['On the way from Anna to the server', 'On the way from the server back to Anna', 'At the DNS server', 'At Anna\'s cable'], answer: 1, explain: 'The way there is proven by the questions arriving.' },
    { q: 'Which command shows which line a router uses for one certain target?', options: ['show ip route 10.5.5.50', 'show ip interface brief', 'show running-config', 'show arp'], answer: 0, explain: 'With an address behind it, only the line that counts appears.' }
  ],
  project:
  {
    id: 'fix-routing-p',
    title: 'Ticket 5: three faults at once',
    instructions: `<p>"After the move, nothing works any more between the head office and the branch." In the plan, it looks simple. But several things have gone wrong at the same time: work from the left to the right, and test after each step.</p>
<ul><li>Anna (<code>192.168.1.10</code>) reaches the server <code>192.168.4.80</code>.</li><li>And the other way round, the server reaches Anna.</li></ul>`,
    kind: 'net',
    net: `laptop anna 5,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 24,50 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 host=R1
router r2 44,50 g0/0=10.0.12.2/30 g0/1=10.0.23.1/30 host=R2
router r3 64,50 g0/0=10.0.23.2/30 g0/1=10.0.34.1/30 host=R3
router r4 82,50 g0/0=10.0.34.2/30 g0/1=192.168.4.1/24 host=R4
server srv 97,50 ip=192.168.4.80/24 gw=192.168.4.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- r3:g0/0
r3:g0/1 -- r4:g0/0
r4:g0/1 -- srv
config r1
ip route 192.168.4.0 255.255.255.0 10.0.21.2
end
config r2
ip route 192.168.1.0 255.255.255.0 10.0.12.1
ip route 192.168.4.0 255.255.255.0 10.0.23.2
end
config r3
ip route 192.168.4.0 255.255.255.0 10.0.23.1
ip route 192.168.1.0 255.255.255.0 10.0.23.1
end
config r4
ip route 192.168.10.0 255.255.255.0 10.0.34.1
end`,
    open: 'anna',
    h: 220,
    cap: 'r3',
    goals: [
    { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '192.168.4.80')); } },
    { t: 'The server reaches Anna', f: function (n, h) { return (h.ping('srv', '192.168.1.10')); } },
    { t: 'The wrong lines are gone', f: function (n, h) { return (!/10\.0\.21\.2/.test(h.show('r1', 'show running-config')) && !/192\.168\.4\.0 255\.255\.255\.0 10\.0\.23\.1/.test(h.show('r3', 'show running-config')) && !/192\.168\.10\.0/.test(h.show('r4', 'show running-config'))); } }
  ],
    hint: 'R1: is the next hop in a connected network? R3: does it send the packets back where they come from? R4: does it know the way back to Anna\'s network?',
    solution: `@r1
show ip route
configure terminal
no ip route 192.168.4.0 255.255.255.0 10.0.21.2
ip route 192.168.4.0 255.255.255.0 10.0.12.2
end
@anna
traceroute -m 6 192.168.4.80
@r3
configure terminal
no ip route 192.168.4.0 255.255.255.0 10.0.23.1
ip route 192.168.4.0 255.255.255.0 10.0.34.2
end
@r4
configure terminal
no ip route 192.168.10.0 255.255.255.0 10.0.34.1
ip route 192.168.1.0 255.255.255.0 10.0.34.1
end
@anna
ping -c 2 192.168.4.80`
  }
});

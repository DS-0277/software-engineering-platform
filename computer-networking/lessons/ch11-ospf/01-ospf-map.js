window.LESSONS.push({
  id: 'ospf-map',
  title: 'How OSPF builds a map',
  summary: 'Hellos, link-state adverts, the shortest path from each router.',
  sections: [
    {
      heading: 'Four steps to a full table',
      html: `
<p><b>OSPF</b> (Open Shortest Path First) is a link-state protocol: every router knows the whole map. It gets there in four steps:</p>
<ol><li><b>Say hello.</b> Every 10 seconds, each router sends a small packet to <code>224.0.0.5</code>. Whoever answers with matching settings becomes a neighbour.</li><li><b>Compare notes.</b> The two new neighbours tell each other which notes they have, and send each other the missing ones.</li><li><b>Draw the map.</b> All notes together are the <b>link-state database</b> (LSDB). It is the same on every router.</li><li><b>Work out the ways.</b> Each router puts itself in the middle and looks for the cheapest way to every network. The method was invented by Edsger Dijkstra and is called <b>SPF</b>, shortest path first.</li></ol>
<p>The notes are called <b>LSA</b>, link-state advertisement. Each one says: "I am R3. I'm connected to R1 for cost 1, to R4 for cost 10, and to the network 192.168.3.0/24."</p>
`
    },
    {
      heading: 'What if something changes?',
      html: `
<p>If a line breaks, both routers at its ends write a new note. It goes to everybody within milliseconds (<b>flooding</b>). Then each one works out its ways again. If nothing changes, there is silence, apart from the small hellos. Only every 30 minutes, the notes are renewed.</p>
<p>If a router fails without a word, its neighbours notice after 40 seconds: four hellos are missing. This is the <b>dead interval</b>.</p>
`
    },
    {
      heading: 'The name of a router',
      html: `
<p>In the map, every router needs a name of its own, the <b>router ID</b>. It looks like an IPv4 address, but it is only a name. OSPF chooses it like this:</p>
<ol><li>What you have typed in with <code>router-id</code></li><li>Otherwise, the highest address of a loopback interface</li><li>Otherwise, the highest address of any other interface</li></ol>
`,
      tip: 'Always set the router ID yourself, for example 1.1.1.1 for R1. Then you recognise the routers at once in every output, and the name never changes by chance.'
    }
  ],
  exercises: [
    {
      id: 'ospf-map-1',
      title: 'Look at the map',
      instructions: `<p>OSPF is already running on four routers. Look at it from R1:</p>
<ul><li><code>show ip ospf neighbor</code>: who is next door?</li><li><code>show ip ospf database</code>: which notes are there?</li><li><code>show ip route ospf</code>: which ways has R1 worked out?</li></ul>`,
      kind: 'net',
      net: `router r1 16,50 g0/0=10.0.12.1/30 g0/1=10.0.13.1/30 lo0=192.168.1.1/24 host=R1
router r2 44,16 g0/0=10.0.12.2/30 g0/1=10.0.24.1/30 lo0=192.168.2.1/24 host=R2
router r3 44,84 g0/0=10.0.13.2/30 g0/1=10.0.34.1/30 lo0=192.168.3.1/24 host=R3
router r4 74,50 g0/0=10.0.24.2/30 g0/1=10.0.34.2/30 lo0=192.168.4.1/24 host=R4
r1:g0/0 -- r2:g0/0
r1:g0/1 -- r3:g0/0
r2:g0/1 -- r4:g0/0
r3:g0/1 -- r4:g0/1
config r1
router ospf 1
 router-id 1.1.1.1
 network 0.0.0.0 255.255.255.255 area 0
interface lo0
 ip ospf network point-to-point
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 0.0.0.0 255.255.255.255 area 0
interface lo0
 ip ospf network point-to-point
end
config r3
router ospf 1
 router-id 3.3.3.3
 network 0.0.0.0 255.255.255.255 area 0
interface lo0
 ip ospf network point-to-point
interface g0/1
 ip ospf cost 10
end
config r4
router ospf 1
 router-id 4.4.4.4
 network 0.0.0.0 255.255.255.255 area 0
interface lo0
 ip ospf network point-to-point
interface g0/1
 ip ospf cost 10
end`,
      open: 'r1',
      h: 260,
      cap: false,
      warm: 90000,
      goals: [
      { t: 'You have seen the neighbours', f: function (n, h) { return (h.ran('r1', /sh\w* ip ospf ne/) && h.saw('r1', /FULL/)); } },
      { t: 'You have looked at the notes', f: function (n, h) { return (h.ran('r1', /sh\w* ip ospf da/)); } },
      { t: 'You have looked at the routes', f: function (n, h) { return (h.ran('r1', /sh\w* ip ro/)); } }
    ],
      ask: [
      { q: 'Over whom does R1 reach the network 192.168.4.0/24, and why?', options: [['Over R3, because it has the higher router ID', 'The router ID is only a name. It says nothing about the way.'], ['Over R2, because the line between R3 and R4 has a higher cost', 'The sum of the costs over R2 is smaller.'], ['Over both, half and half', 'Only if both sums were the same.'], ['R1 has a direct line to R4', 'Look at the map: it doesn\'t.']], answer: 1 }
    ],
      solution: `@r1
show ip ospf neighbor
show ip ospf database
show ip route ospf`
    },
    {
      id: 'ospf-map-2',
      title: 'From silence to a finished table',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The routers send hellos', 'Two neighbours recognise each other', 'They compare their notes and send the missing ones', 'Both have the same database', 'Each works out the shortest ways', 'The ways go into the routing table']
    }
  ],
  quiz: [
    { q: 'What is an LSA?', options: ['The complete routing table of a router', 'A note in which a router describes its own links', 'An encrypted hello', 'An address for all routers'], answer: 1, explain: 'All notes together are the map.' },
    { q: 'Which address does a router ID have to be?', options: ['One that can be reached by ping', 'The address of the gateway', 'None at all: it is a name that only looks like an address', 'The address of the DNS server'], answer: 2, explain: 'It only has to be unique.' },
    { q: 'A router loses its power. After what time do the neighbours notice this with the standard settings, if their own interface stays up?', options: ['After 10 seconds', 'After 40 seconds', 'After 180 seconds', 'After 30 minutes'], answer: 1, explain: 'Four hellos of 10 seconds each. If the interface goes down too, they notice at once.' }
  ],
  project:
  {
    id: 'ospf-map-p',
    title: 'Who is who?',
    instructions: `<p>On the four routers, nobody has set a router ID. So the names have been chosen by chance, and the outputs are hard to read. Set them properly: <code>1.1.1.1</code> on R1, up to <code>4.4.4.4</code> on R4.</p>
<p>OSPF already runs, so the new name only counts after <code>clear ip ospf process</code> (answer with <code>yes</code>). Then check on R1 that all of them appear in the database.</p>`,
    kind: 'net',
    net: `router r1 14,50 g0/0=10.0.12.1/30 host=R1
router r2 38,50 g0/0=10.0.12.2/30 g0/1=10.0.23.1/30 host=R2
router r3 62,50 g0/0=10.0.23.2/30 g0/1=10.0.34.1/30 host=R3
router r4 86,50 g0/0=10.0.34.2/30 host=R4
r1:g0/0 -- r2:g0/0
r2:g0/1 -- r3:g0/0
r3:g0/1 -- r4:g0/0
config r1
router ospf 1
 network 10.0.0.0 0.255.255.255 area 0
end
config r2
router ospf 1
 network 10.0.0.0 0.255.255.255 area 0
end
config r3
router ospf 1
 network 10.0.0.0 0.255.255.255 area 0
end
config r4
router ospf 1
 network 10.0.0.0 0.255.255.255 area 0
end`,
    open: 'r1',
    h: 220,
    cap: false,
    goals: [
    { t: 'All four have their own ID', f: function (n, h) { return (['1', '2', '3', '4'].every((k) => new RegExp('router-id ' + [k, k, k, k].join('\\.')).test(h.show('r' + k, 'show running-config')))); } },
    { t: 'In the database of R1, all four new names appear', f: function (n, h) { return (['1.1.1.1', '2.2.2.2', '3.3.3.3', '4.4.4.4'].every((k) => h.show('r1', 'show ip ospf database').includes(k))); } },
    { t: 'R1 reaches R4', f: function (n, h) { return (h.ping('r1', '10.0.34.2') && /1\.1\.1\.1/.test(h.show('r1', 'show ip ospf database'))); } }
  ],
    solution: `@r1
configure terminal
router ospf 1
router-id 1.1.1.1
end
clear ip ospf process
yes
@r2
configure terminal
router ospf 1
router-id 2.2.2.2
end
clear ip ospf process
yes
@r3
configure terminal
router ospf 1
router-id 3.3.3.3
end
clear ip ospf process
yes
@r4
configure terminal
router ospf 1
router-id 4.4.4.4
end
clear ip ospf process
yes
@wait 60
@r1
show ip ospf database`
  }
});

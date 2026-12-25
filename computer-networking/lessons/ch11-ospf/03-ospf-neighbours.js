window.LESSONS.push({
  id: 'ospf-neighbours',
  title: 'Neighbours and designated routers',
  summary: 'States, point-to-point and broadcast links, elections.',
  sections: [
    {
      heading: 'From the first hello to full',
      html: `
<p>Two routers go through several states until they trust each other completely:</p>
<div class="tbl"><table><tr><th>State</th><th>What happens</th></tr><tr><td>Down</td><td>Nothing heard yet</td></tr><tr><td>Init</td><td>I have heard a hello, but I'm not mentioned in it</td></tr><tr><td>2-Way</td><td>The other one mentions me in its hello: we hear each other</td></tr><tr><td>ExStart</td><td>Who begins with comparing?</td></tr><tr><td>Exchange</td><td>We tell each other which notes we have</td></tr><tr><td>Loading</td><td>We ask for the missing ones</td></tr><tr><td><b>Full</b></td><td>Same map on both sides</td></tr></table></div>
<p>If two routers get stuck in one state, this already tells you a lot. <code>Init</code> for ever: the other side doesn't hear me. <code>ExStart</code> for ever: usually a different MTU.</p>
`
    },
    {
      heading: 'Many routers on one switch',
      html: `
<p>If five routers are connected to the same switch, each would have to compare notes with every other one: ten pairs. So they elect one router as the <b>designated router</b> (DR) and one as its <b>backup</b> (BDR). Everybody compares only with these two. All others stay at <code>2-Way</code> with each other. This is normal and not a fault.</p>
<p>The election:</p>
<ol><li>The highest <b>priority</b> wins (standard: 1, and 0 means "never").</li><li>With the same priority, the highest router ID wins.</li><li><b>Nobody is voted out.</b> Whoever has the job keeps it, even if a better one comes later.</li></ol>
`
    },
    {
      heading: 'Only two routers on a link',
      html: `
<p>Between two routers with a direct cable, an election is a waste of time. With <code>ip ospf network point-to-point</code> on both sides, it is left out, and the link is ready faster.</p>
`,
      tip: 'Both sides have to use the same network type. Otherwise, the neighbours do reach Full, but the routes are missing. A nasty fault.'
    }
  ],
  exercises: [
    {
      id: 'ospf-neighbours-1',
      title: 'Watch the states change',
      instructions: `<p>Three routers on one switch. OSPF is only missing on R3. Switch it on, and follow the messages on its console:</p>
<p><code>router ospf 1</code>, <code>router-id 3.3.3.3</code>, <code>network 10.0.0.0 0.0.0.255 area 0</code></p>
<p>After that, look at <code>show ip ospf neighbor</code> on R3. The election is long over, so R3 doesn't become the DR, even though it has the highest router ID.</p>`,
      kind: 'net',
      net: `router r1 16,24 g0/0=10.0.0.1/24 host=R1
router r2 16,76 g0/0=10.0.0.2/24 host=R2
switch sw 48,50 label=Switch
router r3 82,50 g0/0=10.0.0.3/24 host=R3
r1:g0/0 -- sw:g0/1
r2:g0/0 -- sw:g0/2
r3:g0/0 -- sw:g0/3
config r1
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 10.0.0.0 0.0.0.255 area 0
end`,
      open: 'r3',
      h: 260,
      cap: 'r3',
      warm: 90000,
      goals: [
      { t: 'R3 has two full neighbours', f: function (n, h) { return ((h.show('r3', 'show ip ospf neighbor').match(/FULL/g) || []).length === 2); } },
      { t: 'You have looked at the neighbours of R3', f: function (n, h) { return (h.ran('r3', /sh\w* ip ospf ne/) && h.saw('r3', /FULL\/(DR|BDR)/)); } }
    ],
      ask: [
      { q: 'Why is R2 the designated router and not R1?', options: [['R1 has priority 0', 'Then it wouldn\'t even be the backup.'], ['R2 was switched on first', 'Both were there at the same time.'], ['With the same priority, the higher router ID wins: 2.2.2.2', 'That is the second rule.'], ['R2 has the higher IP address on the switch', 'Only the router ID counts, not the address.']], answer: 2 }
    ],
      solution: `@r3
configure terminal
router ospf 1
router-id 3.3.3.3
network 10.0.0.0 0.0.0.255 area 0
end
@wait 60
@r3
show ip ospf neighbor`
    },
    {
      id: 'ospf-neighbours-2',
      title: 'Normal or a fault?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Normal', 'Fault'],
      items: [
      { text: 'Two routers on a switch with five routers stay at 2-Way', bucket: 'Normal', why: 'Both are neither DR nor BDR.' },
      { text: 'A newly connected router with the highest ID doesn\'t become DR', bucket: 'Normal', why: 'The one who has the job keeps it.' },
      { text: 'On a point-to-point link, there is no DR', bucket: 'Normal', why: 'The election is left out.' },
      { text: 'Two routers with a direct cable stay at Init', bucket: 'Fault', why: 'One doesn\'t hear the other.' },
      { text: 'A neighbour stays at ExStart for minutes', bucket: 'Fault', why: 'Usually a different MTU.' },
      { text: 'A neighbour changes between Full and Down all the time', bucket: 'Fault', why: 'Hellos get lost. Check the cable, the load, and the timers.' }
    ]
    }
  ],
  quiz: [
    { q: 'Two routers stay at ExStart. What do you check first?', options: ['The hostname', 'The MTU on both sides', 'The time', 'The router IDs of the others'], answer: 1, explain: 'The large packets with the lists don\'t get through, or are refused.' },
    { q: 'What is the designated router good for?', options: ['It encrypts the traffic', 'All packets go through it', 'Everybody compares notes only with it and its backup, not with everybody else', 'It gives out addresses'], answer: 2, explain: 'The data still goes directly from router to router.' },
    { q: 'What does the priority 0 mean?', options: ['The router is the most important', 'The router never becomes DR or BDR', 'OSPF is switched off', 'The router only becomes the backup'], answer: 1, explain: 'Good for small or remote devices.' }
  ],
  project:
  {
    id: 'ospf-neighbours-p',
    title: 'The right one gets the job',
    instructions: `<p>Four routers on one switch. <code>R4</code> is a small old one and should <b>never</b> get the job. <code>R1</code> is the strongest and should become the DR. <code>R2</code> should be its backup.</p>
<ul><li>Set the priorities on <code>g0/0</code>: R1 <code>100</code>, R2 <code>50</code>, R4 <code>0</code>. R3 stays as it is.</li><li>The election is already over. So restart OSPF on all of them: <code>clear ip ospf process</code>. The easiest way is to do it on R1 and R2 last.</li><li>Check the result on R3.</li></ul>`,
    kind: 'net',
    net: `router r1 14,20 g0/0=10.0.0.1/24 host=R1
router r2 14,80 g0/0=10.0.0.2/24 host=R2
switch sw 48,50 label=Switch
router r3 82,20 g0/0=10.0.0.3/24 host=R3
router r4 82,80 g0/0=10.0.0.4/24 host=R4
r1:g0/0 -- sw:g0/1
r2:g0/0 -- sw:g0/2
r3:g0/0 -- sw:g0/3
r4:g0/0 -- sw:g0/4
config r1
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 10.0.0.0 0.0.0.255 area 0
end
config r3
router ospf 1
 router-id 3.3.3.3
 network 10.0.0.0 0.0.0.255 area 0
end
config r4
router ospf 1
 router-id 4.4.4.4
 network 10.0.0.0 0.0.0.255 area 0
end`,
    open: 'r3',
    h: 260,
    cap: false,
    warm: 90000,
    goals: [
    { t: 'The priorities are set', f: function (n, h) { return (/priority 100/.test(h.show('r1', 'show running-config')) && /priority 50/.test(h.show('r2', 'show running-config')) && /priority 0/.test(h.show('r4', 'show running-config'))); } },
    { t: 'R3 sees R1 as DR and R2 as BDR', f: function (n, h) { return (/1\.1\.1\.1\s+100\s+FULL\/DR/.test(h.show('r3', 'show ip ospf neighbor')) && /2\.2\.2\.2\s+50\s+FULL\/BDR/.test(h.show('r3', 'show ip ospf neighbor'))); } },
    { t: 'R4 is neither of the two', f: function (n, h) { return (/4\.4\.4\.4\s+0\s+2WAY\/DROTHER/.test(h.show('r3', 'show ip ospf neighbor'))); } }
  ],
    solution: `@r1
configure terminal
interface g0/0
ip ospf priority 100
end
@r2
configure terminal
interface g0/0
ip ospf priority 50
end
@r4
configure terminal
interface g0/0
ip ospf priority 0
end
clear ip ospf process
yes
@r3
clear ip ospf process
yes
@wait 10
@r2
clear ip ospf process
yes
@r1
clear ip ospf process
yes
@wait 90
@r3
show ip ospf neighbor`
  }
});

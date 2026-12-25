window.LESSONS.push({
  id: 'loops',
  title: 'Loops and spanning tree',
  summary: 'Broadcast storms, the root bridge, and why a port is blocked on purpose.',
  sections: [
    {
      heading: 'A good idea with a trap',
      html: `
<p>Two switches, connected with <b>two</b> cables: if one breaks, the other takes over. Sounds clever. But look at what happens to a broadcast: switch A sends it over both cables to B. B sends each copy back over the other cable. A floods them again. A frame has no time to live, so it never dies, and with every round there are more copies.</p>
<p>After less than a second, the lines are full. This is a <b>broadcast storm</b>, and it stops the whole network. The most common cause in real life is a cable that somebody plugs into two sockets of the same wall by accident.</p>
`
    },
    {
      heading: 'The cure: one tree without circles',
      html: `
<p>Switches solve this with the <b>Spanning Tree Protocol</b> (STP). They talk to each other and switch off just enough ports to leave exactly <b>one</b> way between any two points. If a link breaks, the blocked port opens.</p>
<ol><li>The switches elect a <b>root bridge</b>. The lowest <b>bridge ID</b> wins: first the priority (32768 by default), then the lowest MAC address.</li><li>Every other switch finds its cheapest way to the root. That port is its <b>root port</b>. The cost depends on the speed: 1 Gbit/s costs 4, 10 Gbit/s costs 2.</li><li>On every link, one side is responsible, the <b>designated port</b>.</li><li>All others are <b>blocked</b>. They listen, but they don't pass on any frames.</li></ol>
`
    },
    {
      heading: 'Choose the root yourself',
      html: `
<p>Without settings, the switch with the lowest MAC address wins. That is often the <b>oldest</b> switch in the farthest corner, and then all traffic takes a detour through it. So tell the switch in the middle to become the root:</p>
<p><code>spanning-tree vlan 1 root primary</code></p>
<p>This sets its priority to 24576 or lower. <code>show spanning-tree</code> shows who is the root, and which port has which role.</p>
`
    },
    {
      heading: 'What users notice',
      html: `
<p>"The internet is gone, for everybody, at the same moment." All lamps on the switch flicker like mad. If this happens: pull the cables between the switches one by one until it gets quiet, then look for the loop behind the last one.</p>
`
    }
  ],
  exercises: [
    {
      id: 'loops-1',
      title: 'Start a storm',
      instructions: `<p>Two simple switches without spanning tree, connected twice. Everything still looks calm.</p>
<ol><li>Send <b>one</b> ping from Anna to Ben and watch the map and the packet list.</li><li>Then pull one of the two cables between the switches: click it on the map.</li></ol>`,
      kind: 'net',
      net: `pc anna 8,50 ip=192.168.1.10/24
plain s1 34,50 label="Switch A"
plain s2 66,50 label="Switch B"
pc ben 92,50 ip=192.168.1.11/24
anna -- s1:port1
s1:port2 -- s2:port2 rate=2
s1:port3 -- s2:port3 rate=2
ben -- s2:port1`,
      open: 'anna',
      h: 220,
      cap: '*',
      storm: true,
      goals: [
      { t: 'One broadcast became more than 200 frames', f: function (n, h) { return (h.seen('arp') > 200); } },
      { t: 'The loop is gone: only one cable is left between the switches', f: function (n, h) { return (n.links.filter((l) => l.a.dev.kind === 'plain' && l.b.dev.kind === 'plain').length === 1); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); } }
    ],
      hint: 'Click one of the two cables between the switches, then remove it.',
      solution: `@anna
ping -c 1 192.168.1.11
@unwire s1:port3
@wait 5`
    },
    {
      id: 'loops-2',
      title: 'How does the tree grow?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The switches send each other their bridge IDs', 'The switch with the lowest bridge ID becomes the root', 'Each of the others chooses its cheapest way to the root', 'On every link, one side becomes responsible', 'The ports that are left over are blocked']
    },
    {
      id: 'loops-3',
      title: 'Who becomes the root?',
      instructions: `<p>Three switches, all with these priorities and MAC addresses: A has 32768 and <code>02:…:0c</code>, B has 28672 and <code>02:…:ff</code>, C has 32768 and <code>02:…:01</code>.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'C', why: 'The lowest MAC address only decides when the priorities are equal.' },
      { text: 'The fastest of the three', why: 'Speed isn\'t part of the bridge ID.' },
      { text: 'A', why: 'Its priority is higher than that of B.' },
      { text: 'B', why: 'The priority is compared first, and 28672 is the lowest.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Why does a broadcast in a loop never end?', options: ['Broadcasts are encrypted', 'A frame has no time to live, so nobody ever throws it away', 'The switch repeats it on purpose', 'Because the cable is too short'], answer: 1, explain: 'Only the IP header has a TTL, and switches don\'t look at it.' },
    { q: 'What decides first who becomes the root bridge?', options: ['The priority', 'The number of ports', 'The age of the switch', 'The IP address'], answer: 0, explain: 'The MAC address only decides when the priorities are equal.' },
    { q: 'A port is shown as blocked by spanning tree. What do you do?', options: ['Switch it on by force', 'Replace the cable', 'Usually nothing: it is the reserve and stays closed to prevent a loop', 'Restart the switch'], answer: 2, explain: 'Blocked is healthy, as long as the right port is blocked.' }
  ],
  project:
  {
    id: 'loops-p',
    title: 'Put the root in the right place',
    instructions: `<p>Three switches form a triangle. The root is an old switch in the workshop, so traffic between the two others takes a detour or a line stands idle.</p>
<ol><li>Find out who is the root now: <code>show spanning-tree</code>.</li><li>Make <b>SW-Core</b> the root for VLAN 1, and <b>SW-Office</b> the second choice.</li><li>Check that exactly one port in the triangle is blocked and that it isn't at SW-Core.</li></ol>`,
    kind: 'net',
    net: `switch core 50,18 host=SW-Core
switch office 18,74 host=SW-Office
switch old 82,74 host=SW-Workshop
pc anna 18,22 ip=192.168.1.10/24
pc ben 82,22 ip=192.168.1.11/24
core:g0/1 -- office:g0/1
core:g0/2 -- old:g0/1
office:g0/2 -- old:g0/2
anna -- office:g0/5
ben -- old:g0/5
config old
 spanning-tree vlan 1 priority 28672
end`,
    open: 'core',
    h: 300,
    capture: false,
    goals: [
    { t: 'You looked at the tree', f: function (n, h) { return (h.ran('core', /show span/) || h.ran('office', /show span/) || h.ran('old', /show span/)); } },
    { t: 'SW-Core is the root', f: function (n, h) { return (/This bridge is the root/.test(h.show('core', 'show spanning-tree vlan 1'))); } },
    { t: 'SW-Office is the second choice: its priority is lower than that of the workshop', f: function (n, h) { return (h.dev('office').bridge.prioOf(1) < h.dev('old').bridge.prioOf(1)); } },
    { t: 'No port of SW-Core is blocked', f: function (n, h) { return (!/BLK/.test(h.show('core', 'show spanning-tree vlan 1'))); }, keep: true },
    { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); }, keep: true }
  ],
    hint: 'The secondary root gets 28672. The old switch has the same number, so the MAC address would decide. Give SW-Workshop its normal priority back, 32768.',
    solution: `@core
show spanning-tree
configure terminal
spanning-tree vlan 1 root primary
end
@office
configure terminal
spanning-tree vlan 1 root secondary
end
@old
configure terminal
spanning-tree vlan 1 priority 32768
end
@wait 60
@core
show spanning-tree`
  }
});

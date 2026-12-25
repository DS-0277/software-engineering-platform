window.LESSONS.push({
  id: 'vlsm',
  title: 'Subnets of different sizes',
  summary: 'Planning without waste, and one route for many networks.',
  sections: [
    {
      heading: 'One size doesn\'t fit all',
      html: `
<p>Birch & Co. has the network <code>10.10.0.0/24</code> for a new building. The office has 100 devices, the guests 50, the workshop 20, the cameras 10, and a link to the main building needs only two addresses. With networks of the same size, this wouldn't fit. So each one gets the size that it needs. This is called <b>VLSM</b>, variable length subnet masks.</p>
<ol><li>For each network, choose the smallest prefix with enough room. Think of growth.</li><li>Begin with the <b>largest</b> network, then the next largest.</li><li>Put them one after the other. A block of 64 may only begin at a multiple of 64, a block of 32 at a multiple of 32.</li></ol>
`
    },
    {
      heading: 'Leave some room',
      html: `
<p>On paper, a network with 30 devices fits exactly into a /27. In life, it is full on the day when two trainees start. In private networks, addresses cost nothing. So most companies simply use a <b>/24 for every VLAN</b>, and take the space for it from <code>10.0.0.0/8</code>. VLSM matters where addresses are rare: with public ones, on links between routers, and in exams.</p>
`
    },
    {
      heading: 'Turned around: summarising',
      html: `
<p>Many small networks next to each other can be described as one large one. A router then needs one line instead of four:</p>
<div class="tbl"><table><tr><th>Four networks</th><th>Third byte in binary</th></tr><tr><td>10.10.<b>4</b>.0/24</td><td>0000 01<b>00</b></td></tr><tr><td>10.10.<b>5</b>.0/24</td><td>0000 01<b>01</b></td></tr><tr><td>10.10.<b>6</b>.0/24</td><td>0000 01<b>10</b></td></tr><tr><td>10.10.<b>7</b>.0/24</td><td>0000 01<b>11</b></td></tr></table></div>
<p>The first 6 bits of the third byte are the same in all of them. So 16 + 6 = 22 bits are common: <code>10.10.4.0/22</code>. It only works if the block begins at a fitting number: 4 to 7 is a /22, but 5 to 8 is not.</p>
`,
      tip: 'So plan by place. If one building gets 10.10.0.0/16 and the next one 10.20.0.0/16, the way to each building is a single route.'
    }
  ],
  exercises: [
    {
      id: 'vlsm-1',
      title: 'Put the plan into practice',
      instructions: `<p>The plan for the new building is ready. Set the two networks on the router and on the computers:</p>
<div class="tbl"><table><tr><th>Network</th><th>Address</th><th>Router</th><th>Computer</th></tr><tr><td>Office</td><td>10.10.0.0/25</td><td>first address</td><td>Anna: 10.10.0.10</td></tr><tr><td>Workshop</td><td>10.10.0.192/27</td><td>first address</td><td>Ben: 10.10.0.200</td></tr></table></div>`,
      kind: 'net',
      net: `laptop anna 12,50 label=Anna
router r1 50,50 host=R1
pc ben 88,50 label=Ben
anna -- r1:g0/0
r1:g0/1 -- ben`,
      open: 'r1',
      h: 260,
      capture: false,
      goals: [
      { t: 'Router: first address of the office network', f: function (n, h) { return (/GigabitEthernet0\/0\s+10\.10\.0\.1 /.test(h.show('r1', 'show ip interface brief')) && /10\.10\.0\.1 255\.255\.255\.128/.test(h.show('r1', 'show running-config'))); } },
      { t: 'Router: first address of the workshop network', f: function (n, h) { return (/10\.10\.0\.193 255\.255\.255\.224/.test(h.show('r1', 'show running-config'))); } },
      { t: 'Anna and Ben have the right address and mask', f: function (n, h) { return (h.dev('anna').set.ip === '10.10.0.10/25' && h.dev('ben').set.ip === '10.10.0.200/27'); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '10.10.0.200')); } }
    ],
      hint: '/25 is 255.255.255.128, and /27 is 255.255.255.224. Don\'t forget <code>no shutdown</code> and the gateways.',
      solution: `@r1
configure terminal
interface g0/0
ip address 10.10.0.1 255.255.255.128
no shutdown
interface g0/1
ip address 10.10.0.193 255.255.255.224
no shutdown
end
@set anna ip=10.10.0.10/25 gw=10.10.0.1
@set ben ip=10.10.0.200/27 gw=10.10.0.193
@wait 5`
    },
    {
      id: 'vlsm-2',
      title: 'One line instead of eight',
      instructions: `<p>Which single network covers 172.16.8.0/24 to 172.16.15.0/24, and nothing else?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '172.16.8.0/20', why: 'A /20 begins at a multiple of 16. The right name for this block would be 172.16.0.0/20, and it covers 0 to 15.' },
      { text: '172.16.0.0/16', why: 'This covers them, but also 248 others.' },
      { text: '172.16.8.0/21', why: '8 networks are 3 bits: 24 - 3 = 21. And 8 is a multiple of 8, so the block fits.' },
      { text: '172.16.8.0/22', why: 'This is only 8 to 11.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'You need room for 70 devices. What is the smallest network that fits?', options: ['/26', '/25', '/27', '/24'], answer: 1, explain: 'A /26 has only 62 usable addresses. A /25 has 126.' },
    { q: 'Why do you begin with the largest network?', options: ['Because it is the most important one', 'Because routers demand it', 'Because large blocks may only begin at certain numbers, and small ones fit into the gaps', 'Because the broadcast address would be wrong otherwise'], answer: 2, explain: 'A block of 128 may only begin at 0 or 128.' },
    { q: 'Which network is a summary of 192.168.0.0/24 and 192.168.1.0/24?', options: ['192.168.0.0/23', '192.168.0.0/25', '192.168.1.0/23', '192.168.0.0/22'], answer: 0, explain: 'Two networks are one bit less.' }
  ],
  project:
  {
    id: 'vlsm-p',
    title: 'Your own address plan',
    instructions: `<p>A school gets the network 10.40.0.0/22. It needs: pupils' tablets (400 devices), teachers (60), computer room (30), administration (12), printers and technology (10), and two links between routers. Make a plan with VLSM: for each network the address with prefix, the first and last usable address, and how much room is left.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The plan', placeholder: 'Tablets: 10.40.0.0/... , from ... to ...', rows: 4 }, { label: 'What is still free', placeholder: '...', rows: 4 }],
    checklist: ['The largest network comes first', 'No two networks overlap', 'Every network has room for all its devices'],
    model: `<p>10.40.0.0/22 are 1,024 addresses, from 10.40.0.0 to 10.40.3.255.</p>
<div class="tbl"><table><tr><th>Network</th><th>Address</th><th>Usable</th><th>Room for</th></tr><tr><td>Tablets, 400</td><td>10.40.0.0/23</td><td>10.40.0.1 to 10.40.1.254</td><td>510</td></tr><tr><td>Teachers, 60</td><td>10.40.2.0/25</td><td>10.40.2.1 to 10.40.2.126</td><td>126</td></tr><tr><td>Computer room, 30</td><td>10.40.2.128/26</td><td>10.40.2.129 to 10.40.2.190</td><td>62</td></tr><tr><td>Administration, 12</td><td>10.40.2.192/27</td><td>10.40.2.193 to 10.40.2.222</td><td>30</td></tr><tr><td>Technology, 10</td><td>10.40.2.224/27</td><td>10.40.2.225 to 10.40.2.254</td><td>30</td></tr><tr><td>Link 1</td><td>10.40.3.0/30</td><td>10.40.3.1 to 10.40.3.2</td><td>2</td></tr><tr><td>Link 2</td><td>10.40.3.4/30</td><td>10.40.3.5 to 10.40.3.6</td><td>2</td></tr></table></div>
<p>For the teachers, a /26 with 62 addresses would be enough on paper, but the router also needs one, and then it is almost full. So I took the next size. Nearly all of 10.40.3.0/24 is still free.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

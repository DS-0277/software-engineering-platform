window.LESSONS.push({
  id: 'bgp-paths',
  title: 'Choosing a path',
  summary: 'Local preference, path length, MED, and money.',
  sections: [
    {
      heading: 'Many ways, one decision',
      html: `
<p>A border router often knows several ways to the same network. It compares them step by step. As soon as one step decides, it stops:</p>
<ol><li>Highest <b>weight</b> (only on this router, Cisco only)</li><li>Highest <b>local preference</b> (standard 100, counts in the whole network)</li><li>Networks announced by the router itself</li><li>Shortest <b>AS path</b></li><li>Better <b>origin</b> (<code>i</code> before <code>e</code> before <code>?</code>)</li><li>Lowest <b>MED</b> (a wish of the neighbour)</li><li>eBGP before iBGP</li><li>Shortest internal way to the next hop</li><li>In the end: the oldest route, or the lowest router ID</li></ol>
<p>In everyday life, steps 2 and 4 decide almost everything.</p>
`
    },
    {
      heading: 'Money comes before length',
      html: `
<p><b>Local preference</b> is where the contracts are turned into rules. Usual values:</p>
<ul><li>Customer (pays us): 200</li><li>Peer (free): 150</li><li>Transit (we pay): 100</li></ul>
<p>So a long way over a customer is better than a short one over transit. The internet doesn't take the shortest way, it takes the one that suits the business.</p>
`
    },
    {
      heading: 'Out is easy, in is hard',
      html: `
<p>How your packets go <b>out</b> is your own decision: local preference. How others send packets <b>in</b> is theirs. You can only give hints:</p>
<ul><li><b>Prepend:</b> put your own number several times into the path, so that this way looks longer.</li><li><b>Smaller pieces:</b> announce half of the network more precisely over one line. This always works, but it bloats the tables of the world.</li><li><b>MED:</b> ask one neighbour with several lines to use a certain one.</li></ul>
`,
      examples: [
        { caption: 'A route map for each direction', noRun: true, lang: 'text', code: `R1(config)# route-map FROM-B permit 10
R1(config-route-map)# set local-preference 200
R1(config)# route-map TO-A permit 10
R1(config-route-map)# set as-path prepend 64500 64500
R1(config)# router bgp 64500
R1(config-router)# neighbor 10.2.0.1 route-map FROM-B in
R1(config-router)# neighbor 10.1.0.1 route-map TO-A out` }
      ],
      tip: 'Prepending is a wish, not an order. If the other network has a higher local preference for this way, it ignores the length of the path.'
    }
  ],
  exercises: [
    {
      id: 'bgp-paths-1',
      title: 'Steer the traffic',
      instructions: `<p>Birch & Co. has two providers. A is expensive, B is cheap. At the moment, everything goes over A, because both paths are equally long and A came first. Send everything that goes <b>out</b> over B, with a route map <code>FROM-B</code> and the local preference <code>200</code>.</p>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 26,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 g0/2=10.2.0.2/30 host=R1
router pa 50,16 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 label="A, AS64501"
router pb 50,84 g0/0=10.2.0.1/30 g0/1=10.9.2.1/30 label="B, AS64502"
router far 74,50 g0/0=10.9.1.2/30 g0/1=10.9.2.2/30 g0/2=203.0.113.1/24 label="Shop, AS64510"
server web 95,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Web shop"
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
r1:g0/2 -- pb:g0/0
pa:g0/1 -- far:g0/0
pb:g0/1 -- far:g0/1
far:g0/2 -- web
config r1
router bgp 64500
 bgp router-id 1.1.1.1
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
 neighbor 10.2.0.1 remote-as 64502
end
config pa
router bgp 64501
 bgp router-id 10.1.0.1
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
end
config pb
router bgp 64502
 bgp router-id 10.2.0.1
 neighbor 10.2.0.2 remote-as 64500
 neighbor 10.9.2.2 remote-as 64510
end
config far
router bgp 64510
 network 203.0.113.0
 neighbor 10.9.1.1 remote-as 64501
 neighbor 10.9.2.1 remote-as 64502
end`,
      open: 'r1',
      h: 290,
      cap: false,
      goals: [
      { t: 'The way over B has the local preference 200', f: function (n, h) { return (/10\.2\.0\.1.*\s200\s/.test(h.show('r1', 'show ip bgp'))); } },
      { t: 'Anna\'s packets go out over B', f: function (n, h) { return (h.path('anna', '203.0.113.80').includes('10.2.0.1')); } },
      { t: 'If B fails, A takes over', f: function (n, h) { return (h.without('@unwire r1:g0/2', 'anna', '203.0.113.80')); }, keep: true }
    ],
      hint: 'If nothing changes, ask for the routes again: <code>clear ip bgp * soft in</code>.',
      solution: `@r1
show ip bgp
configure terminal
route-map FROM-B permit 10
set local-preference 200
router bgp 64500
neighbor 10.2.0.1 route-map FROM-B in
end
clear ip bgp * soft in
show ip bgp`
    },
    {
      id: 'bgp-paths-2',
      title: 'Who wins?',
      instructions: `<p>Way 1: local preference 100, path with 2 networks. Way 2: local preference 150, path with 5 networks. Which one does the router take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Both at the same time', why: 'BGP normally chooses exactly one.' },
      { text: 'Way 1, because 100 is smaller', why: 'With local preference, higher is better.' },
      { text: 'Way 1, because the path is shorter', why: 'The length only counts in step 4.' },
      { text: 'Way 2, because the local preference is compared first', why: 'Step 2 decides, and the rest is no longer looked at.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Which value do you use to decide how your own packets leave the network?', options: ['MED', 'AS path prepend', 'Local preference', 'The router ID'], answer: 2, explain: 'It counts in the whole autonomous system, and higher is better.' },
    { q: 'Why would a provider take a long way over a customer instead of a short one over its transit provider?', options: ['Because long ways are safer', 'Because the customer pays, while transit costs money', 'Because the customer is nearer', 'Because BGP always takes the longer way'], answer: 1, explain: 'That is what the local preferences express.' },
    { q: 'You prepend your own number three times over line A. A large network still sends over A. Why?', options: ['Prepending is forbidden', 'It hasn\'t read the path', 'Its local preference for this way is higher, and that is compared first', 'Three times isn\'t enough, it has to be four'], answer: 2, explain: 'You can only give hints about the way in.' }
  ],
  project:
  {
    id: 'bgp-paths-p',
    title: 'And now the other direction',
    instructions: `<p>Now the packets go out over B, but the answers still come <b>in</b> over the expensive line A. Persuade the shop to send over B: make the path over A look longer. Use a route map <code>TO-A</code> that puts your own number in front <b>twice</b>.</p>
<ul><li>On the shop's router, the way over B is the best one.</li><li>The way out stays with B.</li><li>If B fails, everything still works over A.</li></ul>`,
    kind: 'net',
    net: `laptop anna 6,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 26,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 g0/2=10.2.0.2/30 host=R1
router pa 50,16 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 label="A, AS64501"
router pb 50,84 g0/0=10.2.0.1/30 g0/1=10.9.2.1/30 label="B, AS64502"
router far 74,50 g0/0=10.9.1.2/30 g0/1=10.9.2.2/30 g0/2=203.0.113.1/24 label="Shop, AS64510"
server web 95,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Web shop"
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
r1:g0/2 -- pb:g0/0
pa:g0/1 -- far:g0/0
pb:g0/1 -- far:g0/1
far:g0/2 -- web
config r1
route-map FROM-B permit 10
 set local-preference 200
router bgp 64500
 bgp router-id 1.1.1.1
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
 neighbor 10.2.0.1 remote-as 64502
 neighbor 10.2.0.1 route-map FROM-B in
end
config pa
router bgp 64501
 bgp router-id 10.1.0.1
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
end
config pb
router bgp 64502
 bgp router-id 10.2.0.1
 neighbor 10.2.0.2 remote-as 64500
 neighbor 10.9.2.2 remote-as 64510
end
config far
router bgp 64510
 network 203.0.113.0
 neighbor 10.9.1.1 remote-as 64501
 neighbor 10.9.2.1 remote-as 64502
end`,
    open: 'r1',
    h: 290,
    cap: false,
    goals: [
    { t: 'The shop sees the longer path over A', f: function (n, h) { return (/64501 64500 64500 64500 i/.test(h.show('far', 'show ip bgp'))); } },
    { t: 'The answers come back over B', f: function (n, h) { return (h.path('web', '198.51.100.10').includes('10.9.2.1')); } },
    { t: 'The way out goes over B', f: function (n, h) { return (h.path('anna', '203.0.113.80').includes('10.2.0.1')); }, keep: true },
    { t: 'If B fails, A takes over', f: function (n, h) { return (h.without('@unwire r1:g0/2', 'anna', '203.0.113.80')); }, keep: true }
  ],
    solution: `@r1
configure terminal
route-map TO-A permit 10
set as-path prepend 64500 64500
router bgp 64500
neighbor 10.1.0.1 route-map TO-A out
end
clear ip bgp * soft out
@wait 10
@far
show ip bgp`
  }
});

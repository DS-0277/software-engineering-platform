window.LESSONS.push({
  id: 'bgp-sessions',
  title: 'BGP sessions and routes',
  summary: 'Neighbours, announcements, the AS path.',
  sections: [
    {
      heading: 'The language between networks',
      html: `
<p><b>BGP</b> (Border Gateway Protocol) is the language that autonomous systems use to tell each other what they can reach. It is very different from OSPF:</p>
<div class="tbl"><table><tr><th></th><th>OSPF</th><th>BGP</th></tr><tr><td>Where</td><td>inside one network</td><td>between networks</td></tr><tr><td>Finds neighbours</td><td>by itself</td><td>no, both sides type them in</td></tr><tr><td>Decides by</td><td>the cost of the lines</td><td>rules, contracts, money</td></tr><tr><td>Knows</td><td>every line</td><td>only the list of networks on the way</td></tr><tr><td>Speaks over</td><td>its own IP protocol</td><td>TCP, port 179</td></tr></table></div>
`
    },
    {
      heading: 'An announcement',
      html: `
<p>"I can reach 203.0.113.0/24." Every network that passes this on puts its own number in front. This creates the <b>AS path</b>: <code>64501 64503 64510</code>.</p>
<p>The path has two jobs. It shows how far it is. And it prevents circles: if a router finds its own number in it, it throws the announcement away.</p>
<p>Attention: <code>network</code> means something different from OSPF. It says "announce exactly this network", and it only works if the network is in the routing table, <b>with exactly this mask</b>.</p>
`,
      examples: [
        { caption: 'Two lines are enough for a start', noRun: true, lang: 'text', code: `R1(config)# router bgp 64500
R1(config-router)# neighbor 10.1.0.1 remote-as 64501
R1(config-router)# network 198.51.100.0 mask 255.255.255.0` }
      ]
    },
    {
      heading: 'Inside your own network',
      html: `
<p>If a network has several border routers, they also have to tell each other what they have learned. For this, there is BGP between routers with the same number: <b>iBGP</b>. The one towards others is called <b>eBGP</b>. In iBGP, the next hop is not changed. So the inner router often doesn't know the way to it. That is what <code>next-hop-self</code> is for.</p>
`,
      tip: '<code>show ip bgp summary</code> is the most important command. If there is a <b>number</b> in the last column, the session is up. If there is a word like <code>Active</code> or <code>Idle</code>, it isn\'t. <code>Active</code> sounds good, but means: "I\'m trying, and nobody answers."'
    }
  ],
  exercises: [
    {
      id: 'bgp-sessions-1',
      title: 'Announce a prefix',
      instructions: `<p>Birch & Co. has its own addresses now: <code>198.51.100.0/24</code>, and the number <code>AS64500</code>. Connect R1 to the provider:</p>
<ul><li>Neighbour <code>10.1.0.1</code>, <code>AS64501</code></li><li>Announce <code>198.51.100.0/24</code></li></ul>
<p>Then look at <code>show ip bgp summary</code>, and on the far router at the other end at <code>show ip bgp</code>: there you see your own network arrive.</p>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 26,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 host=R1
router pa 50,50 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 label="Provider, AS64501"
router far 74,50 g0/0=10.9.1.2/30 g0/1=203.0.113.1/24 label="Shop, AS64510"
server web 95,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Web server"
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
pa:g0/1 -- far:g0/0
far:g0/1 -- web
config pa
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
end
config far
router bgp 64510
 network 203.0.113.0
 neighbor 10.9.1.1 remote-as 64501
end`,
      open: 'r1',
      h: 240,
      cap: 'r1',
      goals: [
      { t: 'The session is up', f: function (n, h) { return (/10\.1\.0\.1\s+4\s+64501 .*\s\d+$/m.test(h.show('r1', 'show ip bgp summary'))); } },
      { t: 'The shop sees your network, with your number at the end of the path', f: function (n, h) { return (/198\.51\.100\.0\/24.*64501 64500 i/.test(h.show('far', 'show ip bgp'))); } },
      { t: 'Anna reaches the web server', f: function (n, h) { return (h.ping('anna', '203.0.113.80')); } },
      { t: 'You have checked the session', f: function (n, h) { return (h.ran('r1', /sh\w* ip bgp su/)); } }
    ],
      solution: `@r1
configure terminal
router bgp 64500
neighbor 10.1.0.1 remote-as 64501
network 198.51.100.0 mask 255.255.255.0
end
@wait 20
@r1
show ip bgp summary
@far
show ip bgp`
    },
    {
      id: 'bgp-sessions-2',
      title: 'Three numbers in the path',
      instructions: `<p>In the table of R1, there is: <code>203.0.113.0/24 via 10.1.0.1, path 64501 64503 64510</code>. Who does the network belong to?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'All three together', why: 'They all carry the packets, but only one owns the addresses.' },
      { text: 'AS64501, because it comes first', why: 'This is the neighbour, the first step.' },
      { text: 'AS64503', why: 'It only passes on.' },
      { text: 'AS64510, because it is at the end', why: 'The one who announced it first is always at the very end.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'How does a BGP router find its neighbours?', options: ['With hellos to everybody', 'Not at all: both sides have to type them in', 'Over DHCP', 'Over DNS'], answer: 1, explain: 'These are contracts between companies. Nobody should appear by chance.' },
    { q: 'What does a router do when it finds its own AS number in the path?', options: ['It uses the route first', 'It removes the number', 'It throws the announcement away, because the way would run in a circle', 'It ends the session'], answer: 2, explain: 'That is the loop protection of BGP.' },
    { q: 'In the summary, the last column says "Active". What does this mean?', options: ['The session is up and busy', 'The router is trying to reach the neighbour, but without success', 'The neighbour has sent routes', 'Everything is all right'], answer: 1, explain: 'When all is well, there is a number.' }
  ],
  project:
  {
    id: 'bgp-sessions-p',
    title: 'Two routers, one network',
    instructions: `<p>The company now has two border routers: R1 has the provider, R2 has the server with the addresses <code>198.51.100.0/24</code>. Both are in AS64500 and connected directly (<code>10.0.0.0/30</code>).</p>
<ul><li><b>iBGP</b> between R1 (<code>10.0.0.1</code>) and R2 (<code>10.0.0.2</code>)</li><li>R2 announces <code>198.51.100.0/24</code>.</li><li>R1 sets <code>next-hop-self</code> for R2, so that R2 knows the way out.</li><li>The server reaches the web shop <code>203.0.113.80</code>.</li></ul>`,
    kind: 'net',
    net: `server srv 6,50 ip=198.51.100.80/24 gw=198.51.100.1 label=Server
router r2 24,50 g0/0=198.51.100.1/24 g0/1=10.0.0.2/30 host=R2
router r1 42,50 g0/0=10.0.0.1/30 g0/1=10.1.0.2/30 host=R1
router pa 60,50 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 label="AS64501"
router far 78,50 g0/0=10.9.1.2/30 g0/1=203.0.113.1/24 label="Shop, AS64510"
server web 95,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Web shop"
srv -- r2:g0/0
r2:g0/1 -- r1:g0/0
r1:g0/1 -- pa:g0/0
pa:g0/1 -- far:g0/0
far:g0/1 -- web
config r1
router bgp 64500
 neighbor 10.1.0.1 remote-as 64501
end
config pa
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
end
config far
router bgp 64510
 network 203.0.113.0
 neighbor 10.9.1.1 remote-as 64501
end`,
    open: 'r2',
    h: 220,
    cap: false,
    goals: [
    { t: 'R1 and R2 have an iBGP session', f: function (n, h) { return (/10\.0\.0\.2\s+4\s+64500 .*\s\d+$/m.test(h.show('r1', 'show ip bgp summary'))); } },
    { t: 'R2 uses the route to the shop', f: function (n, h) { return (/\*>i?\s*203\.0\.113\.0\/24\s+10\.0\.0\.1/.test(h.show('r2', 'show ip bgp').replace(/\*>\s*i/g, '*>i'))); } },
    { t: 'The server reaches the web shop', f: function (n, h) { return (h.ping('srv', '203.0.113.80')); } }
  ],
    hint: 'Look at <code>show ip bgp</code> on R2 before and after <code>neighbor 10.0.0.2 next-hop-self</code> on R1.',
    solution: `@r1
configure terminal
router bgp 64500
neighbor 10.0.0.2 remote-as 64500
neighbor 10.0.0.2 next-hop-self
end
@r2
configure terminal
router bgp 64500
neighbor 10.0.0.1 remote-as 64500
network 198.51.100.0 mask 255.255.255.0
end
@wait 30
@r2
show ip bgp`
  }
});

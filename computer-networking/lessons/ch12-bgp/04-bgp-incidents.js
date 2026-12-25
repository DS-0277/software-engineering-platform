window.LESSONS.push({
  id: 'bgp-incidents',
  title: 'Leaks and hijacks',
  summary: 'How famous outages spread, and who saw them.',
  sections: [
    {
      heading: 'Built on trust',
      html: `
<p>BGP comes from 1989, when the networks knew each other. If somebody says "I can reach this address", the others believe it at first. There are two ways in which this goes wrong:</p>
<ul><li><b>Hijack:</b> somebody announces addresses that belong to others, by mistake or on purpose.</li><li><b>Leak:</b> somebody passes on routes that were not meant to be passed on. For example, a small company with two providers tells each one the routes of the other. Suddenly, half the traffic between two giants goes through its small line.</li></ul>
`
    },
    {
      heading: 'Why a false sign wins',
      html: `
<p>Remember: the most precise line wins. If a network announces <code>198.51.100.0/23</code> and somebody else announces <code>198.51.100.0/24</code>, then the whole world sends this half to the wrong place, no matter how long the path is.</p>
`
    },
    {
      heading: 'Four true stories',
      html: `
<ul><li><b>2008, YouTube.</b> A provider in Pakistan wanted to block YouTube in its own country and announced a more precise network. It got out, and YouTube was unreachable in many parts of the world for about two hours.</li><li><b>2019, a steel company.</b> A small provider passed on routes it had received, and its customer, a steel company, passed them on to a giant that didn't filter them. For hours, large websites were slow or unreachable.</li><li><b>2021, Facebook.</b> After a wrong command, Facebook's routers withdrew the routes to its own name servers. For the internet, the company had disappeared for about six hours. Even the doors in the offices no longer opened.</li><li><b>January 2026, Cloudflare.</b> An automatic change to one router in Miami deleted a line from a rule, which made the rule far too generous. Internal IPv6 routes went out to the neighbours. After 25 minutes, somebody turned it back by hand.</li></ul>
`,
      tip: 'Notice: only one of these was about bad intentions at most. Usually it is a typing error or a missing filter. Filters protect the others from you, and you from the others.'
    }
  ],
  exercises: [
    {
      id: 'bgp-incidents-1',
      title: 'A thief on the internet',
      instructions: `<p>Birch & Co. announces <code>198.51.100.0/23</code>. Since this morning, customers of the shop don't get through to <code>198.51.100.80</code> any more. Find out why:</p>
<ol><li>On the router of the customer (<code>far</code>), look at <code>show ip bgp</code>. Two lines fit to 198.51.100.80. Which one wins, and who announces it?</li><li>Defend yourself: announce the same more precise network on R1, <code>198.51.100.0/24</code>. For this, R1 needs it in the routing table: <code>ip route 198.51.100.0 255.255.255.0 Null0</code> would throw away everything here! Better: the server network on <code>g0/0</code> is already a /24, so <code>network 198.51.100.0 mask 255.255.255.0</code> is enough.</li><li>Now two networks announce the same. For the customer, your path is the shorter one.</li></ol>`,
      kind: 'net',
      net: `server shop 6,30 ip=198.51.100.80/24 gw=198.51.100.1 label="Birch shop"
router r1 26,30 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 host=R1 label="Birch, AS64500"
router pa 50,30 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 g0/2=10.7.0.1/30 label="AS64501"
router pb 50,82 g0/0=10.7.0.2/30 g0/1=10.8.0.1/30 label="AS64502"
router bad 80,82 g0/0=10.8.0.2/30 lo0=198.51.100.66/24 label="AS64666"
router far 74,30 g0/0=10.9.1.2/30 g0/1=203.0.113.1/24 host=Far label="AS64510"
laptop kim 95,30 ip=203.0.113.30/24 gw=203.0.113.1 label=Customer
shop -- r1:g0/0
r1:g0/1 -- pa:g0/0
pa:g0/1 -- far:g0/0
pa:g0/2 -- pb:g0/0
pb:g0/1 -- bad:g0/0
far:g0/1 -- kim
config r1
ip route 198.51.100.0 255.255.254.0 Null0
router bgp 64500
 network 198.51.100.0 mask 255.255.254.0
 neighbor 10.1.0.1 remote-as 64501
end
config pa
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
 neighbor 10.7.0.2 remote-as 64502
end
config pb
router bgp 64502
 neighbor 10.7.0.1 remote-as 64501
 neighbor 10.8.0.2 remote-as 64666
end
config bad
router bgp 64666
 network 198.51.100.0 mask 255.255.255.0
 neighbor 10.8.0.1 remote-as 64502
end
config far
router bgp 64510
 network 203.0.113.0
 neighbor 10.9.1.1 remote-as 64501
end`,
      open: 'far',
      h: 290,
      cap: false,
      goals: [
      { t: 'You have looked at the table of the customer', f: function (n, h) { return (h.ran('far', /sh\w* ip bgp/)); } },
      { t: 'You announce the more precise network yourself', f: function (n, h) { return (/198\.51\.100\.0\/24\s.*64501 64500 i/.test(h.show('far', 'show ip bgp'))); } },
      { t: 'The customer reaches the shop again', f: function (n, h) { return (h.ping('kim', '198.51.100.80')); } }
    ],
      ask: [
      { q: 'Is the thief beaten with this?', options: [['Yes, completely', 'It still announces the network. For everybody who is closer to it, its path is still the shorter one.'], ['No. Everybody who is closer to the thief still follows its sign', 'So you also have to call the provider that lets it through. And check the origin, which is the topic of the next lesson.'], ['Yes, because two identical announcements delete each other', 'There is no such rule. Everyone chooses one of them.']], answer: 1 }
    ],
      solution: `@far
show ip bgp
@r1
configure terminal
router bgp 64500
network 198.51.100.0 mask 255.255.255.0
end
@wait 15
@far
show ip bgp`
    },
    {
      id: 'bgp-incidents-2',
      title: 'What was that?',
      instructions: `<p>A company with two providers has forgotten its outgoing filters. It tells provider A everything it has learned from provider B. Suddenly, A sends traffic for B's customers through the small company. What is this called?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Peering', why: 'Peering is agreed on, and only covers your own customers.' },
      { text: 'A hijack', why: 'The company doesn\'t claim to own the addresses. It only passes on what is true, but to the wrong one.' },
      { text: 'A route leak', why: 'The way is real. It just wasn\'t meant for this neighbour.' },
      { text: 'A denial-of-service attack', why: 'The effect may be similar, but there is no attack.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Somebody announces 198.51.100.0/24, although it belongs to you. You announce 198.51.100.0/23. Who gets the packets to 198.51.100.80?', options: ['You, because you are the owner', 'The other one, because /24 is more precise than /23', 'Both, half and half', 'Whoever has the shorter path'], answer: 1, explain: 'The most precise network wins. The path only counts between equally precise ones.' },
    { q: 'What is a route leak?', options: ['Water damage in the data centre', 'The announcement of somebody else\'s addresses as your own', 'Passing on routes to a neighbour they were not meant for', 'A stolen password'], answer: 2, explain: 'It often happens to customers with two providers and no outgoing filter.' },
    { q: 'What was the reason for Facebook\'s outage in 2021?', options: ['An attack from outside', 'A power cut in all data centres', 'After a wrong command, its own routers withdrew the routes to its name servers', 'An undersea cable'], answer: 2, explain: 'Without these routes, nobody could find the names any more, not even its own staff.' }
  ],
  project:
  {
    id: 'bgp-incidents-p',
    title: 'Don\'t become the leak',
    instructions: `<p>Birch & Co. now has two providers and passes on everything to both. So AS64501 reaches the network <code>203.0.113.0/24</code> through your small office line.</p>
<p>Put it right: R1 may only announce its <b>own</b> network to both.</p>
<ul><li>A prefix list <code>MINE</code> that only permits <code>198.51.100.0/24</code></li><li>Use it for both neighbours, <code>out</code></li><li>A's table no longer contains any way over <code>64500 64502</code>.</li><li>Anna still reaches the server on the internet.</li></ul>`,
    kind: 'net',
    net: `laptop anna 6,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 28,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 g0/2=10.2.0.2/30 host=R1
router pa 54,16 g0/0=10.1.0.1/30 host=A label="A, AS64501"
router pb 54,84 g0/0=10.2.0.1/30 g0/1=203.0.113.1/24 host=B label="B, AS64502"
server web 84,84 ip=203.0.113.80/24 gw=203.0.113.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
r1:g0/2 -- pb:g0/0
pb:g0/1 -- web
config r1
router bgp 64500
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
 neighbor 10.2.0.1 remote-as 64502
end
config pa
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
end
config pb
router bgp 64502
 network 203.0.113.0
 neighbor 10.2.0.2 remote-as 64500
end`,
    open: 'r1',
    h: 290,
    cap: false,
    goals: [
    { t: 'Provider A no longer gets anything from B over you', f: function (n, h) { return (!/64500 64502/.test(h.show('pa', 'show ip bgp'))); } },
    { t: 'Both still see your own network', f: function (n, h) { return (/198\.51\.100\.0\/24/.test(h.show('pa', 'show ip bgp')) && /198\.51\.100\.0\/24/.test(h.show('pb', 'show ip bgp')) && /prefix-list MINE out/.test(h.show('r1', 'show running-config'))); } },
    { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '203.0.113.80')); }, keep: true }
  ],
    hint: '<code>ip prefix-list MINE permit 198.51.100.0/24</code>, then <code>neighbor 10.1.0.1 prefix-list MINE out</code>. At the end of a prefix list, everything else is forbidden.',
    solution: `@pa
show ip bgp
@r1
configure terminal
ip prefix-list MINE permit 198.51.100.0/24
router bgp 64500
neighbor 10.1.0.1 prefix-list MINE out
neighbor 10.2.0.1 prefix-list MINE out
end
clear ip bgp * soft out
@wait 10
@pa
show ip bgp`
  }
});

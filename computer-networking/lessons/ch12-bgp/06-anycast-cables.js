window.LESSONS.push({
  id: 'anycast-cables',
  title: 'Anycast and undersea cables',
  summary: 'One address in many cities, what happens when a cable breaks.',
  sections: [
    {
      heading: 'One address, a hundred places',
      html: `
<p>How can <code>1.1.1.1</code> or <code>8.8.8.8</code> be close to everybody? The same address stands in hundreds of cities at the same time. Each city announces the same network with BGP, and everybody is led to the one that is nearest for their own network. This is called <b>anycast</b>.</p>
<ul><li>It is <b>fast</b>, because the way is short.</li><li>It is <b>robust</b>: if one city fails, it withdraws its announcement, and the traffic moves to the next one.</li><li>It <b>spreads attacks</b> over many places.</li></ul>
<p>Name servers, content networks (CDN) and some time servers work like this. "Nearest" means: by the rules of BGP. That isn't always the shortest way on the map.</p>
`
    },
    {
      heading: 'At the bottom of the sea',
      html: `
<p>Between the continents, about 99 percent of the data travels through <b>undersea cables</b>, not over satellites. There are more than 500 cable systems, in use or planned. A cable on the deep-sea floor is about as thick as a garden hose. Inside, there are a few pairs of glass fibres, thinner than a hair, and copper for the power supply. Every 60 to 100 km, an amplifier makes the light strong again.</p>
<p>Cables break all the time: in 2025, more than 170 repairs were reported, over three a week. The most common causes are anchors and fishing nets, not sharks and not spies. Then a ship sails out, fishes up both ends, and splices them on board. That takes days to weeks.</p>
`
    },
    {
      heading: 'Why we hardly notice',
      html: `
<p>Usually, there are several cables on different routes, and BGP finds the way over the others. You only notice that it gets slower, because the way is longer and the remaining cables are fuller. It becomes bad for islands with a single cable, and in narrow places such as the Red Sea, where many cables lie close together.</p>
`,
      tip: 'The website <code>submarinecablemap.com</code> shows all cables on a map. Look up how your own country is connected.'
    }
  ],
  exercises: [
    {
      id: 'anycast-cables-1',
      title: 'Two cities, one address',
      instructions: `<p>The name service <code>192.0.2.53</code> runs in two cities: Lisbon and Oslo. Both announce the same network. Kim lives in the south, Olaf in the north.</p>
<ol><li>Let both ask for <code>where.example</code>: <code>dig @192.0.2.53 where.example TXT +short</code>. Who answers?</li><li>Now the city of Lisbon fails: switch off the router <code>lis</code>.</li><li>Ask again on Kim's computer.</li></ol>`,
      kind: 'net',
      net: `laptop kim 8,24 ip=203.0.113.10/24 gw=203.0.113.1 label="Kim, south"
laptop olaf 8,80 ip=198.51.100.10/24 gw=198.51.100.1 label="Olaf, north"
router s 32,24 g0/0=203.0.113.1/24 g0/1=10.1.0.1/30 g0/2=10.3.0.1/30 label="AS64501"
router no 32,80 g0/0=198.51.100.1/24 g0/1=10.2.0.1/30 g0/2=10.3.0.2/30 label="AS64502"
router lis 62,24 g0/0=10.1.0.2/30 g0/1=192.0.2.1/24 label="Lisbon, AS64530"
router osl 62,80 g0/0=10.2.0.2/30 g0/1=192.0.2.1/24 label="Oslo, AS64530"
server d1 90,24 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS Lisbon"
server d2 90,80 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS Oslo"
kim -- s:g0/0
olaf -- no:g0/0
s:g0/1 -- lis:g0/0 ms=4
no:g0/1 -- osl:g0/0 ms=4
s:g0/2 -- no:g0/2 ms=25
lis:g0/1 -- d1
osl:g0/1 -- d2
config s
router bgp 64501
 network 203.0.113.0
 neighbor 10.1.0.2 remote-as 64530
 neighbor 10.3.0.2 remote-as 64502
end
config no
router bgp 64502
 network 198.51.100.0
 neighbor 10.2.0.2 remote-as 64530
 neighbor 10.3.0.1 remote-as 64501
end
config lis
router bgp 64530
 network 192.0.2.0
 neighbor 10.1.0.1 remote-as 64501
end
config osl
router bgp 64530
 network 192.0.2.0
 neighbor 10.2.0.1 remote-as 64502
end`,
      more: {d1: { serve: { dns: { zones: { example: 'where 60 TXT "Lisbon"' } } } }, d2: { serve: { dns: { zones: { example: 'where 60 TXT "Oslo"' } } } }},
      open: 'kim',
      h: 290,
      cap: false,
      goals: [
      { t: 'Kim has been answered by Lisbon', f: function (n, h) { return (h.saw('kim', /Lisbon/)); } },
      { t: 'Olaf has been answered by Oslo', f: function (n, h) { return (h.saw('olaf', /Oslo/)); } },
      { t: 'Lisbon is switched off, and Kim is now answered by Oslo', f: function (n, h) { return (!h.up('lis') && h.saw('kim', /Oslo/)); } }
    ],
      ask: [
      { q: 'Kim\'s computer hasn\'t changed any setting. Why does Oslo answer now?', options: [['Kim\'s computer has two name servers', 'It has always asked the same address.'], ['The route to Lisbon has disappeared, and now the way over AS64502 is the best one', 'The address is the same, only the way is different.'], ['The name server in Lisbon has passed on the question', 'It is no longer reachable at all.']], answer: 1 }
    ],
      solution: `@kim
dig @192.0.2.53 where.example TXT +short
@olaf
dig @192.0.2.53 where.example TXT +short
@power lis off
@wait 10
@kim
dig @192.0.2.53 where.example TXT +short`
    },
    {
      id: 'anycast-cables-2',
      title: 'A cable breaks',
      instructions: `<p>The most important cable of an island is cut by an anchor. The island has a second, smaller cable and a satellite connection. What do the people there notice first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The internet is gone for weeks', why: 'BGP takes the other ways within minutes.' },
      { text: 'Their addresses change', why: 'Addresses have nothing to do with the cable.' },
      { text: 'Nothing at all', why: 'The second cable is smaller, and suddenly everybody wants to use it.' },
      { text: 'Everything becomes slow, especially video, because all the traffic squeezes through the smaller cable', why: 'The connection is there, but the queue is long.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'How does anycast work?', options: ['The server sends its answers to all users', 'Several places announce the same address, and everybody is led to the nearest one', 'Every user gets their own address', 'One server moves from city to city'], answer: 1, explain: 'The normal rules of BGP are enough for it.' },
    { q: 'How does most of the data get from one continent to another?', options: ['By satellite', 'By radio over the poles', 'Through cables on the sea floor', 'By ship'], answer: 2, explain: 'About 99 percent. Satellites are important for remote places.' },
    { q: 'What is the most common cause of broken undersea cables?', options: ['Sharks', 'Anchors and fishing nets', 'Sabotage', 'Old age'], answer: 1, explain: 'Mostly in shallow water near the coast.' }
  ],
  project:
  {
    id: 'anycast-cables-p',
    title: 'The server is dead, the city isn\'t',
    instructions: `<p>In Lisbon, the router works, but the <b>name server</b> behind it is broken. The city still announces the network, and Kim gets no answers. With anycast, a city has to withdraw its announcement when the service isn't running.</p>
<ul><li>Take care of it on the router <code>lis</code> by hand: remove the announcement for <code>192.0.2.0/24</code>.</li><li>Kim is answered by Oslo.</li><li>Olaf notices nothing.</li></ul>`,
    kind: 'net',
    net: `laptop kim 8,24 ip=203.0.113.10/24 gw=203.0.113.1 dns=192.0.2.53 label="Kim, south"
laptop olaf 8,80 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label="Olaf, north"
router s 32,24 g0/0=203.0.113.1/24 g0/1=10.1.0.1/30 g0/2=10.3.0.1/30 label="AS64501"
router no 32,80 g0/0=198.51.100.1/24 g0/1=10.2.0.1/30 g0/2=10.3.0.2/30 label="AS64502"
router lis 62,24 g0/0=10.1.0.2/30 g0/1=192.0.2.1/24 label="Lisbon, AS64530"
router osl 62,80 g0/0=10.2.0.2/30 g0/1=192.0.2.1/24 label="Oslo, AS64530"
server d1 90,24 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS Lisbon"
server d2 90,80 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS Oslo"
kim -- s:g0/0
olaf -- no:g0/0
s:g0/1 -- lis:g0/0 ms=4
no:g0/1 -- osl:g0/0 ms=4
s:g0/2 -- no:g0/2 ms=25
lis:g0/1 -- d1
osl:g0/1 -- d2
config s
router bgp 64501
 network 203.0.113.0
 neighbor 10.1.0.2 remote-as 64530
 neighbor 10.3.0.2 remote-as 64502
end
config no
router bgp 64502
 network 198.51.100.0
 neighbor 10.2.0.2 remote-as 64530
 neighbor 10.3.0.1 remote-as 64501
end
config lis
router bgp 64530
 network 192.0.2.0
 neighbor 10.1.0.1 remote-as 64501
end
config osl
router bgp 64530
 network 192.0.2.0
 neighbor 10.2.0.1 remote-as 64502
end`,
    more: {d2: { serve: { dns: { zones: { example: 'where 60 TXT "Oslo"\nshop 60 A 203.0.113.80' } } } }},
    open: 'lis',
    h: 290,
    cap: false,
    goals: [
    { t: 'Kim gets an answer again', f: function (n, h) { return (h.dns('kim', 'where.example', 'TXT').join().includes('Oslo')); } },
    { t: 'Lisbon no longer announces the network', f: function (n, h) { return (!/^\s*network 192\.0\.2\.0/m.test(h.show('lis', 'show running-config')) && h.dns('kim', 'where.example', 'TXT').length > 0); } },
    { t: 'Olaf gets his answers', f: function (n, h) { return (h.dns('olaf', 'where.example', 'TXT').join().includes('Oslo')); }, keep: true },
    { t: 'The router in Lisbon is still running', f: function (n, h) { return (h.up('lis')); }, keep: true }
  ],
    solution: `@kim
dig where.example TXT +short
@lis
configure terminal
router bgp 64530
no network 192.0.2.0
end
@wait 10
@kim
dig where.example TXT +short`
  }
});

window.LESSONS.push({
  id: 'internet-map',
  title: 'A network of networks',
  summary: 'Autonomous systems, transit, peering, exchange points.',
  sections: [
    {
      heading: 'Nobody owns the internet',
      html: `
<p>The internet isn't one network. It is made of many tens of thousands of separate ones: providers, universities, companies, cloud companies. Each one is run by somebody else, with its own rules. Such a network is called an <b>autonomous system</b> (AS) and has a number, for example <code>AS64500</code>.</p>
<p>An AS gets its number and its addresses from one of five regional registries: RIPE NCC (Europe, Middle East, Central Asia), ARIN (North America), APNIC (Asia Pacific), LACNIC (Latin America) and AFRINIC (Africa).</p>
`
    },
    {
      heading: 'Who pays whom?',
      html: `
<p>Two networks connect for one of two reasons:</p>
<ul><li><b>Transit:</b> you pay a larger provider, and it carries your packets to everywhere. You are its customer.</li><li><b>Peering:</b> two networks of similar size exchange packets for each other's customers, usually free of charge. Both save money. But a peer only takes you to <b>its own</b> customers, not to the rest of the world.</li></ul>
<p>At the very top, there are about a dozen networks that don't pay anybody for transit. They all have peering with each other and are called <b>Tier 1</b>.</p>
`
    },
    {
      heading: 'The exchange point',
      html: `
<p>For peering, a cable to each partner would be expensive. So many cities have an <b>internet exchange point</b> (IXP): a large, shared switch, to which hundreds of networks are connected. One cable, hundreds of neighbours. The largest are in Frankfurt, Amsterdam, London and São Paulo.</p>
`,
      tip: 'The website <code>bgp.tools</code> shows for every address who it belongs to and with whom this network is connected. Try it with your own address.'
    }
  ],
  exercises: [
    {
      id: 'internet-map-1',
      title: 'Read a way',
      instructions: `<p>From R1, look at how the packets reach three different networks, with <code>show ip bgp</code>. The column <b>Path</b> lists the networks on the way, from the next one to the target. Each number is one AS.</p>`,
      kind: 'net',
      net: `router r1 10,50 lo0=198.51.100.1/24 g0/1=10.1.0.2/30 g0/2=10.2.0.2/30 host=R1 label="Birch, AS64500"
router pa 38,18 g0/0=10.1.0.1/30 g0/1=10.3.0.1/30 g0/2=10.4.0.1/30 label="AS64501"
router pb 38,82 g0/0=10.2.0.1/30 g0/1=10.3.0.2/30 g0/2=10.5.0.1/30 label="AS64502"
router big 66,18 g0/0=10.4.0.2/30 g0/1=10.6.0.1/30 label="AS64503"
router shop 90,50 g0/0=10.6.0.2/30 lo0=203.0.113.1/24 label="Shop, AS64510"
router uni 66,82 g0/0=10.5.0.2/30 lo0=192.0.2.1/24 label="University, AS64520"
r1:g0/1 -- pa:g0/0
r1:g0/2 -- pb:g0/0
pa:g0/1 -- pb:g0/1
pa:g0/2 -- big:g0/0
big:g0/1 -- shop:g0/0
pb:g0/2 -- uni:g0/0
config r1
router bgp 64500
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
 neighbor 10.2.0.1 remote-as 64502
end
config pa
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.3.0.2 remote-as 64502
 neighbor 10.4.0.2 remote-as 64503
end
config pb
router bgp 64502
 neighbor 10.2.0.2 remote-as 64500
 neighbor 10.3.0.1 remote-as 64501
 neighbor 10.5.0.2 remote-as 64520
end
config big
router bgp 64503
 neighbor 10.4.0.1 remote-as 64501
 neighbor 10.6.0.2 remote-as 64510
end
config shop
router bgp 64510
 network 203.0.113.0
 neighbor 10.6.0.1 remote-as 64503
end
config uni
router bgp 64520
 network 192.0.2.0
 neighbor 10.5.0.1 remote-as 64502
end`,
      open: 'r1',
      h: 290,
      cap: false,
      goals: [
      { t: 'You have looked at the BGP table', f: function (n, h) { return (h.ran('r1', /sh\w* ip bgp/)); } }
    ],
      ask: [
      { q: 'Which networks does a packet to the shop (203.0.113.0/24) pass through?', options: [['Only AS64510, because it is a direct connection', 'Direct connections have only one number in the path.'], ['AS64501, AS64503, then AS64510', 'The best way, marked with >, is the one with three networks.'], ['AS64502, then AS64510', 'AS64502 isn\'t connected to the shop directly.'], ['AS64510, AS64503, AS64501, in this order', 'The path is read from the left, and the left one is the next.']], answer: 1 }
    ],
      solution: `@r1
show ip bgp`
    },
    {
      id: 'internet-map-2',
      title: 'Transit or peering?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Transit', 'Peering'],
      items: [
      { text: 'Birch & Co. pays a provider that reaches the whole world', bucket: 'Transit', why: 'This is buying internet access.' },
      { text: 'A small provider pays a larger one per gigabit', bucket: 'Transit', why: 'A provider is a customer as well.' },
      { text: 'The contract says: we carry your packets everywhere', bucket: 'Transit', why: 'To everywhere is what makes it transit.' },
      { text: 'Two providers in one city exchange packets of their customers for free', bucket: 'Peering', why: 'Both save money.' },
      { text: 'A video service connects to a home provider at an exchange point', bucket: 'Peering', why: 'The way becomes shorter for both.' },
      { text: 'The partner only announces its own customers', bucket: 'Peering', why: 'So you can\'t reach the rest of the world over it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is an autonomous system?', options: ['A computer that works without people', 'A single router on the internet', 'A network under one management, with a number and its own rules', 'A company that owns the internet'], answer: 2, explain: 'The internet is made of many tens of thousands of them.' },
    { q: 'Your peer has a connection to the whole world. Can you use it over the peering?', options: ['Yes, that\'s what peering is for', 'No. A peer normally only announces its own customers to you', 'Only at night', 'Only with IPv6'], answer: 1, explain: 'Otherwise, it would be carrying your packets for free. For that, there is transit.' },
    { q: 'What is an internet exchange point?', options: ['A shop for addresses', 'The central computer of the internet', 'A shared switch where many networks exchange packets directly', 'A satellite station'], answer: 2, explain: 'One cable to it, and hundreds of possible neighbours.' }
  ],
  project:
  {
    id: 'internet-map-p',
    title: 'A connection plan',
    instructions: `<p>A regional provider with 20,000 customers wants to be reached well and save money. Half of its traffic goes to three large video and cloud companies, a tenth to other providers in the same city, and the rest to the whole world. Make a plan in a few sentences:</p>
<ol><li>What does it buy, and why more than one of it?</li><li>With whom does it peer, and where?</li><li>What happens if the exchange point fails for a day?</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'What it buys', placeholder: '...', rows: 4 }, { label: 'Peering', placeholder: '...', rows: 4 }, { label: 'If the exchange point fails', placeholder: '...', rows: 4 }],
    checklist: ['There are at least two ways to the whole world', 'The large part of the traffic doesn\'t go over paid transit'],
    model: `<p><b>What it buys:</b> transit from two different large providers, over two different cable routes into the building. If one fails, the other carries everything.</p>
<p><b>Peering:</b> at the exchange point in the city, with the video and cloud companies and with the other local providers. That covers about 60 percent of the traffic, and this part no longer costs anything per gigabit. With the largest partner, a direct cable of its own may be worth it.</p>
<p><b>If the exchange point fails:</b> BGP notices it and sends the traffic over transit. So both transit lines together have to be large enough for this day, even though they are only half full otherwise.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

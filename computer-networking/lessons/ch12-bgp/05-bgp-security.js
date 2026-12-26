window.LESSONS.push({
  id: 'bgp-security',
  title: 'Making routing safer',
  summary: 'Filters, RPKI and the newer ASPA.',
  sections: [
    {
      heading: 'Step one: filters',
      html: `
<p>Every provider should only accept from a customer what belongs to this customer. This sounds obvious, but it is still often missing. The initiative <b>MANRS</b> collects the most important rules: filter, prevent false sender addresses, be reachable by phone, and publish your plans in public registers.</p>
`
    },
    {
      heading: 'Step two: who may announce this?',
      html: `
<p>With <b>RPKI</b>, the owner of an address range signs a small statement, a <b>ROA</b>: "198.51.100.0/24 may be announced by AS64500, and nothing longer than /24." The registries keep these signed statements, and every router can compare them:</p>
<div class="tbl"><table><tr><th>Result</th><th>Means</th></tr><tr><td><b>Valid</b></td><td>The origin and the length match a ROA</td></tr><tr><td><b>Invalid</b></td><td>There is a ROA, but it says something different</td></tr><tr><td><b>Not found</b></td><td>Nobody has written a ROA for this range</td></tr></table></div>
<p>Many large networks throw away everything that is invalid. By 2026, about two thirds of all announced routes were covered by a ROA.</p>
`
    },
    {
      heading: 'What RPKI doesn\'t see',
      html: `
<p>RPKI only checks the <b>last</b> number in the path, the origin. Somebody who lies more cleverly puts the right number at the end: <code>64666 64500</code>. For RPKI, that is valid. A leak isn't noticed either, because the origin is right.</p>
<p>This is what the newer <b>ASPA</b> is for. In it, every network signs who its providers are. So a router can check whether the path makes sense: customers up to providers, and down again. If a path goes down and then up again, it is a leak. ASPA is still young: at the end of 2025, only about one in 200 networks had such a statement, and the number has been growing quickly since then.</p>
`,
      tip: 'Never set the maximum length in a ROA larger than what you really announce. With "198.51.0.0/16, up to /24", you open the door for a thief who announces a /24 of it with your number at the end.'
    }
  ],
  exercises: [
    {
      id: 'bgp-security-1',
      title: 'Valid or invalid?',
      instructions: `<p>The router <code>R1</code> belongs to a provider. A small server, the <b>validator</b> at <code>10.0.0.50</code>, has collected and checked the ROAs. Connect R1 to it:</p>
<p><code>bgp rpki server tcp 10.0.0.50 port 3323 refresh 600</code></p>
<p>Then look at <code>show ip bgp</code>: in front of each line, there is now a V, an I or an N. Then throw away the invalid ones with a route map <code>CHECK</code>:</p>
<ul><li><code>deny 10</code> with <code>match rpki invalid</code></li><li><code>permit 20</code> for the rest</li><li>use it for the neighbour <code>10.8.0.2</code>, <code>in</code></li></ul>`,
      kind: 'net',
      net: `server val 12,82 ip=10.0.0.50/24 gw=10.0.0.1 label=Validator
router r1 40,50 g0/0=10.0.0.1/24 g0/1=10.1.0.1/30 g0/2=10.8.0.1/30 host=R1 label="Provider, AS64501"
router birch 72,18 g0/0=10.1.0.2/30 lo0=198.51.100.1/24 label="Birch, AS64500"
router bad 72,82 g0/0=10.8.0.2/30 lo0=198.51.100.66/25 lo1=203.0.113.1/24 label="AS64666"
val -- r1:g0/0
r1:g0/1 -- birch:g0/0
r1:g0/2 -- bad:g0/0
config r1
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.8.0.2 remote-as 64666
 bgp bestpath prefix-validate allow-invalid
end
config birch
router bgp 64500
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
end
config bad
router bgp 64666
 network 198.51.100.0 mask 255.255.255.128
 network 203.0.113.0
 neighbor 10.8.0.1 remote-as 64501
end`,
      more: {val: { serve: { rtr: { roas: [{ net: '198.51.100.0', len: 24, max: 24, as: 64500 }] } } }},
      open: 'r1',
      h: 290,
      cap: false,
      goals: [
      { t: 'R1 has the statements from the validator', f: function (n, h) { return (/198\.51\.100\.0\/24\s.*64500/.test(h.show('r1', 'show ip bgp rpki table'))); } },
      { t: 'The network of Birch is valid', f: function (n, h) { return (/V\s*\*>\s+198\.51\.100\.0\/24/.test(h.show('r1', 'show ip bgp'))); } },
      { t: 'The invalid route has gone', f: function (n, h) { return (!/198\.51\.100\.0\/25/.test(h.show('r1', 'show ip bgp'))); } },
      { t: 'The route without a statement is still there', f: function (n, h) { return (/203\.0\.113\.0\/24/.test(h.show('r1', 'show ip bgp')) && h.ran('r1', /rpki/)); } }
    ],
      ask: [
      { q: 'Why does R1 keep 203.0.113.0/24, even though it comes from the same neighbour?', options: [['It is valid', 'There is no statement for it at all.'], ['Nobody has written a ROA for it, so it is "not found", and that isn\'t forbidden', 'If you threw this away too, a third of the internet would be missing.'], ['The neighbour is trustworthy', 'Router R1 doesn\'t know anything about trust.']], answer: 1 }
    ],
      solution: `@r1
configure terminal
router bgp 64501
bgp rpki server tcp 10.0.0.50 port 3323 refresh 600
end
@wait 20
@r1
show ip bgp
configure terminal
route-map CHECK deny 10
match rpki invalid
route-map CHECK permit 20
router bgp 64501
neighbor 10.8.0.2 route-map CHECK in
end
clear ip bgp * soft in
@wait 10
@r1
show ip bgp
show ip bgp rpki table`
    },
    {
      id: 'bgp-security-2',
      title: 'What does the check say?',
      instructions: `<p>The statement (ROA) says: 198.51.100.0/22, at most /23, from AS64500.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Valid', 'Invalid', 'Not found'],
      items: [
      { text: '198.51.100.0/22 from AS64500', bucket: 'Valid', why: 'Origin and length fit.' },
      { text: '198.51.102.0/23 from AS64500', bucket: 'Valid', why: '/23 is still allowed.' },
      { text: '198.51.100.0/24 from AS64500', bucket: 'Invalid', why: 'The right origin, but too long. This is how people often lock themselves out.' },
      { text: '198.51.100.0/22 from AS64666', bucket: 'Invalid', why: 'The wrong origin.' },
      { text: '203.0.113.0/24 from AS64510', bucket: 'Not found', why: 'There is no statement for this range.' },
      { text: '192.0.2.0/24 from AS64666', bucket: 'Not found', why: 'Not covered either. RPKI can\'t say anything about it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a ROA state?', options: ['How fast a network is', 'Which AS may announce an address range, and up to which length', 'The whole path to the target', 'Who the neighbours are'], answer: 1, explain: 'It is signed by the owner of the addresses.' },
    { q: 'A route has the state "not found". What do most networks do with it?', options: ['They throw it away', 'They use it like before', 'They report it to the police', 'They ask the owner by email'], answer: 1, explain: 'Otherwise, about a third of the internet would be missing.' },
    { q: 'An attacker announces your network with the path "64666 64500". What does RPKI say?', options: ['Invalid, because of 64666', 'Valid, because the last number is right', 'Not found', 'RPKI ends the session'], answer: 1, explain: 'It only checks the origin. ASPA checks whether the path makes sense.' }
  ],
  project:
  {
    id: 'bgp-security-p',
    title: 'A careful provider',
    instructions: `<p>You run the provider <code>AS64501</code>. You have two customers. Set up a filter for each of them, so that they can only announce their own network:</p>
<ul><li>Birch (<code>10.1.0.2</code>): only <code>198.51.100.0/24</code>, prefix list <code>BIRCH</code></li><li>Workshop (<code>10.8.0.2</code>): only <code>192.0.2.0/24</code>, prefix list <code>WORKSHOP</code></li></ul>
<p>The workshop has made a mistake and at the moment also announces a default route and a piece of Birch's network. After your work, neither of them arrives any more.</p>`,
    kind: 'net',
    net: `router r1 40,50 g0/1=10.1.0.1/30 g0/2=10.8.0.1/30 host=R1 label="Provider, AS64501"
router birch 76,18 g0/0=10.1.0.2/30 lo0=198.51.100.1/24 label="Birch, AS64500"
router shop 76,82 g0/0=10.8.0.2/30 lo0=192.0.2.1/24 lo1=198.51.100.129/25 label="Workshop, AS64520"
r1:g0/1 -- birch:g0/0
r1:g0/2 -- shop:g0/0
config r1
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.8.0.2 remote-as 64520
end
config birch
router bgp 64500
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
end
config shop
router bgp 64520
 network 192.0.2.0
 network 198.51.100.128 mask 255.255.255.128
 neighbor 10.8.0.1 remote-as 64501
 neighbor 10.8.0.1 default-originate
end`,
    open: 'r1',
    h: 290,
    cap: false,
    goals: [
    { t: 'No default route comes from the workshop any more', f: function (n, h) { return (!/ 0\.0\.0\.0/.test(h.show('r1', 'show ip bgp'))); } },
    { t: 'The piece of Birch\'s network is gone', f: function (n, h) { return (!/198\.51\.100\.128\/25/.test(h.show('r1', 'show ip bgp'))); } },
    { t: 'Both real networks are there, and both neighbours have a filter', f: function (n, h) { return (/192\.0\.2\.0\/24/.test(h.show('r1', 'show ip bgp')) && /198\.51\.100\.0\/24/.test(h.show('r1', 'show ip bgp')) && /neighbor 10\.1\.0\.2 prefix-list BIRCH in/.test(h.show('r1', 'show running-config')) && /neighbor 10\.8\.0\.2 prefix-list WORKSHOP in/.test(h.show('r1', 'show running-config'))); } }
  ],
    solution: `@r1
show ip bgp
configure terminal
ip prefix-list BIRCH permit 198.51.100.0/24
ip prefix-list WORKSHOP permit 192.0.2.0/24
router bgp 64501
neighbor 10.1.0.2 prefix-list BIRCH in
neighbor 10.8.0.2 prefix-list WORKSHOP in
end
clear ip bgp * soft in
@wait 10
@r1
show ip bgp`
  }
});

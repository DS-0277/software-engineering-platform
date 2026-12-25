window.LESSONS.push({
  id: 'fix-bgp',
  title: 'Break-fix: BGP',
  summary: 'Five announcements gone wrong.',
  sections: [
    {
      heading: 'Session, route, way',
      html: `
<p>With BGP, you ask three questions, in this order:</p>
<ol><li><b>Is the session up?</b> <code>show ip bgp summary</code>. If not: address, AS number, TCP port 179, way to the neighbour.</li><li><b>Is the route there?</b> <code>show ip bgp</code> on both sides. If it is missing: is it in the routing table with exactly this mask? Does a filter remove it?</li><li><b>Is it used?</b> The mark <code>&gt;</code> in front of the line. If it is missing: is the next hop reachable? Is another way preferred?</li></ol>
<p>Changes to filters only count for new routes. So ask for them again: <code>clear ip bgp * soft</code>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-bgp-1',
      title: 'Ticket 1: Active, but not really',
      instructions: `<p>"The provider says everything is ready on its side. The session doesn't come up." The provider has told you: its number is 64501, its address 10.1.0.1.</p>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 34,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 host=R1
router pa 66,50 g0/0=10.1.0.1/30 g0/1=203.0.113.1/24 label="Provider, AS64501"
server web 92,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
pa:g0/1 -- web
config r1
router bgp 64500
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64510
end
config pa
router bgp 64501
 network 203.0.113.0
 neighbor 10.1.0.2 remote-as 64500
end`,
      open: 'r1',
      h: 220,
      cap: 'r1',
      goals: [
      { t: 'The session is up', f: function (n, h) { return (/10\.1\.0\.1\s+4\s+64501 .*\s\d+$/m.test(h.show('r1', 'show ip bgp summary'))); } },
      { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '203.0.113.80')); } }
    ],
      hint: 'The log says it quite clearly: <code>show logging | include BGP</code>.',
      solution: `@r1
show ip bgp summary
show logging | include BGP
configure terminal
router bgp 64500
no neighbor 10.1.0.1
neighbor 10.1.0.1 remote-as 64501
end
@wait 40`
    },
    {
      id: 'fix-bgp-2',
      title: 'Ticket 2: the network doesn\'t come out',
      instructions: `<p>"The session is up. But nobody outside sees our network." The office has <code>198.51.100.0/24</code>.</p>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 34,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 host=R1
router pa 66,50 g0/0=10.1.0.1/30 g0/1=203.0.113.1/24 label="Provider, AS64501"
server web 92,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
pa:g0/1 -- web
config r1
router bgp 64500
 network 198.51.100.0 mask 255.255.254.0
 neighbor 10.1.0.1 remote-as 64501
end
config pa
router bgp 64501
 network 203.0.113.0
 neighbor 10.1.0.2 remote-as 64500
end`,
      open: 'r1',
      h: 220,
      cap: false,
      goals: [
      { t: 'The provider sees the network', f: function (n, h) { return (/198\.51\.100\.0\/24/.test(h.show('pa', 'show ip bgp'))); } },
      { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '203.0.113.80')); } }
    ],
      hint: 'BGP only announces what is in the routing table, with exactly the same mask.',
      solution: `@r1
show ip bgp
show ip route
configure terminal
router bgp 64500
no network 198.51.100.0 mask 255.255.254.0
network 198.51.100.0 mask 255.255.255.0
end
@wait 20`
    },
    {
      id: 'fix-bgp-3',
      title: 'Ticket 3: the second network',
      instructions: `<p>"We have a new network, <code>192.0.2.0/24</code>. It is announced, but the provider doesn't get it. The old one works."</p>`,
      kind: 'net',
      net: `laptop anna 8,20 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
server new 8,80 ip=192.0.2.80/24 gw=192.0.2.1 label="New server"
router r1 36,50 g0/0=198.51.100.1/24 g0/2=192.0.2.1/24 g0/1=10.1.0.2/30 host=R1
router pa 66,50 g0/0=10.1.0.1/30 g0/1=203.0.113.1/24 label="Provider, AS64501"
laptop kim 92,50 ip=203.0.113.30/24 gw=203.0.113.1 label=Customer
anna -- r1:g0/0
new -- r1:g0/2
r1:g0/1 -- pa:g0/0
pa:g0/1 -- kim
config r1
ip prefix-list MINE seq 5 permit 198.51.100.0/24
router bgp 64500
 network 198.51.100.0
 network 192.0.2.0
 neighbor 10.1.0.1 remote-as 64501
 neighbor 10.1.0.1 prefix-list MINE out
end
config pa
router bgp 64501
 network 203.0.113.0
 neighbor 10.1.0.2 remote-as 64500
end`,
      open: 'r1',
      h: 270,
      cap: false,
      goals: [
      { t: 'The customer reaches the new server', f: function (n, h) { return (h.ping('kim', '192.0.2.80')); } },
      { t: 'The old network is still announced', f: function (n, h) { return (/198\.51\.100\.0\/24/.test(h.show('pa', 'show ip bgp'))); }, keep: true },
      { t: 'The filter is still there and knows both networks', f: function (n, h) { return (/prefix-list MINE out/.test(h.show('r1', 'show running-config')) && /192\.0\.2\.0\/24/.test(h.show('r1', 'show ip prefix-list'))); } }
    ],
      solution: `@r1
show ip prefix-list
configure terminal
ip prefix-list MINE seq 10 permit 192.0.2.0/24
end
clear ip bgp * soft out
@wait 15`
    },
    {
      id: 'fix-bgp-4',
      title: 'Ticket 4: known, but not used',
      instructions: `<p>"R2 knows the way to the server, it is in the BGP table. But it isn't used, and Ben can't get out." R1 and R2 are both in AS64500.</p>`,
      kind: 'net',
      net: `pc ben 6,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Ben
router r2 28,50 g0/0=198.51.100.1/24 g0/1=10.0.0.2/30 host=R2
router r1 50,50 g0/0=10.0.0.1/30 g0/1=10.1.0.2/30 host=R1
router pa 72,50 g0/0=10.1.0.1/30 g0/1=203.0.113.1/24 label="Provider, AS64501"
server web 94,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Server
ben -- r2:g0/0
r2:g0/1 -- r1:g0/0
r1:g0/1 -- pa:g0/0
pa:g0/1 -- web
config r2
router bgp 64500
 network 198.51.100.0
 neighbor 10.0.0.1 remote-as 64500
end
config r1
router bgp 64500
 neighbor 10.0.0.2 remote-as 64500
 neighbor 10.1.0.1 remote-as 64501
end
config pa
router bgp 64501
 network 203.0.113.0
 neighbor 10.1.0.2 remote-as 64500
end`,
      open: 'r2',
      h: 220,
      cap: false,
      goals: [
      { t: 'R2 uses the route', f: function (n, h) { return (/203\.0\.113\.0\/24/.test(h.show('r2', 'show ip route bgp'))); } },
      { t: 'Ben reaches the server', f: function (n, h) { return (h.ping('ben', '203.0.113.80')); } }
    ],
      hint: 'Which next hop is in the table on R2? Does R2 know a way to it?',
      solution: `@r2
show ip bgp
show ip route 10.1.0.1
@r1
configure terminal
router bgp 64500
neighbor 10.0.0.2 next-hop-self
end
clear ip bgp * soft out
@wait 15`
    }
  ],
  quiz: [
    { q: 'The session is up, but your network isn\'t announced. What do you check first?', options: ['The cable', 'Whether the network is in the routing table with exactly the same mask as in the network command', 'The router ID', 'The DNS server'], answer: 1, explain: 'After that: does a filter remove it?' },
    { q: 'A route is in the BGP table without the mark >. What does that mean?', options: ['It is new', 'It is encrypted', 'It isn\'t used: the next hop can\'t be reached, or another way is better', 'It is about to expire'], answer: 2, explain: 'Only the way with > goes into the routing table.' },
    { q: 'You have changed a filter, but nothing happens. What did you forget?', options: ['To restart the router', 'To save the configuration', 'To ask for the routes again, with clear ip bgp * soft', 'To change the AS number'], answer: 2, explain: 'BGP only sends changes. Without the request, the old routes stay.' }
  ],
  project:
  {
    id: 'fix-bgp-p',
    title: 'Ticket 5: expensive and unsafe',
    instructions: `<p>"Our bill for provider A has tripled, and provider B has called: we are leaking." R1 has two providers. Three things are wrong:</p>
<ol><li>All traffic goes out over the <b>expensive</b> A. Somebody has mixed up the preference: B should have 200, and A should have the normal value.</li><li>R1 passes on the routes of each provider to the other one.</li><li>The filter towards the providers was planned (<code>MINE</code>) but never used.</li></ol>
<p>At the end: Anna's packets go over B, A sees only your own network, and if B fails, everything goes over A.</p>`,
    kind: 'net',
    net: `laptop anna 5,50 ip=198.51.100.10/24 gw=198.51.100.1 label=Anna
router r1 25,50 g0/0=198.51.100.1/24 g0/1=10.1.0.2/30 g0/2=10.2.0.2/30 host=R1
router pa 50,16 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 host=A label="A, AS64501"
router pb 50,84 g0/0=10.2.0.1/30 g0/1=10.9.2.1/30 host=B label="B, AS64502"
router far 74,50 g0/0=10.9.1.2/30 g0/1=10.9.2.2/30 g0/2=203.0.113.1/24 label="AS64510"
server web 95,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- pa:g0/0
r1:g0/2 -- pb:g0/0
pa:g0/1 -- far:g0/0
pb:g0/1 -- far:g0/1
far:g0/2 -- web
config r1
ip prefix-list MINE seq 5 permit 198.51.100.0/24
route-map PREFER permit 10
 set local-preference 200
router bgp 64500
 network 198.51.100.0
 neighbor 10.1.0.1 remote-as 64501
 neighbor 10.1.0.1 route-map PREFER in
 neighbor 10.2.0.1 remote-as 64502
end
config pa
router bgp 64501
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
end
config pb
router bgp 64502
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
    { t: 'Anna\'s packets go out over B', f: function (n, h) { return (h.path('anna', '203.0.113.80').includes('10.2.0.1')); } },
    { t: 'Nothing is leaked any more', f: function (n, h) { return (!/64500 6450[12]/.test(h.show('pa', 'show ip bgp') + h.show('pb', 'show ip bgp')) && /10\.1\.0\.1 prefix-list MINE out/.test(h.show('r1', 'show running-config')) && /10\.2\.0\.1 prefix-list MINE out/.test(h.show('r1', 'show running-config'))); } },
    { t: 'If B fails, A takes over', f: function (n, h) { return (h.without('@unwire r1:g0/2', 'anna', '203.0.113.80')); }, keep: true }
  ],
    solution: `@r1
show ip bgp
configure terminal
router bgp 64500
no neighbor 10.1.0.1 route-map PREFER in
neighbor 10.2.0.1 route-map PREFER in
neighbor 10.1.0.1 prefix-list MINE out
neighbor 10.2.0.1 prefix-list MINE out
end
clear ip bgp * soft
@wait 15
@r1
show ip bgp`
  }
});

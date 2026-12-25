window.LESSONS.push({
  id: 'static-routes',
  title: 'Static routes',
  summary: 'IPv4 and IPv6 routes, default and floating routes.',
  sections: [
    {
      heading: 'Tell the router the way',
      html: `
<p>The router knows its own networks. For all the others, you have to tell it the way. A static route has three parts: the network, the mask, and the next hop.</p>
<p>The next hop has to lie in a network to which the router is connected. Otherwise, it doesn't know how to get there, and the line doesn't appear in the table.</p>
`,
      examples: [
        { caption: 'Three kinds of static routes', noRun: true, lang: 'text', code: `R1(config)# ip route 192.168.20.0 255.255.255.0 10.0.12.2
R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1
R1(config)# ipv6 route 2001:db8:20::/64 2001:db8:12::2` }
      ]
    },
    {
      heading: 'There and back',
      html: `
<p>The most common mistake: a route for the way there, but none for the way back. The packet arrives, the server answers, and the answer is thrown away. For the person at the computer it looks as if the server were switched off.</p>
`
    },
    {
      heading: 'A spare way',
      html: `
<p>With a number at the end, you set the distance of the route. A second route with a higher distance waits in the background: a <b>floating</b> route. It only appears in the table when the first one disappears, for example because the cable is broken.</p>
`,
      examples: [
        { caption: 'The second line waits', noRun: true, lang: 'text', code: `R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1
R1(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 200` }
      ],
      tip: 'The router only notices that a way is dead if its <b>own</b> interface goes down. If the fault is one router further on, the route stays in the table, and the packets go nowhere. Routing protocols do this better.'
    }
  ],
  exercises: [
    {
      id: 'static-routes-1',
      title: 'Connect the workshop',
      instructions: `<p>The office and the workshop each have a router, and a line runs between them. Set up the routes on both routers, for IPv4 <b>and</b> IPv6:</p>
<ul><li>On R1: the way to <code>192.168.20.0/24</code> and to <code>2001:db8:20::/64</code></li><li>On R2: the way to <code>192.168.10.0/24</code> and to <code>2001:db8:10::/64</code></li></ul>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=192.168.10.10/24 gw=192.168.10.1 ip6=2001:db8:10::10/64 gw6=2001:db8:10::1 label="Anna, office"
router r1 34,50 g0/0=192.168.10.1/24,2001:db8:10::1/64 g0/1=10.0.12.1/30,2001:db8:12::1/64 host=R1
router r2 66,50 g0/0=192.168.20.1/24,2001:db8:20::1/64 g0/1=10.0.12.2/30,2001:db8:12::2/64 host=R2
pc ben 92,50 ip=192.168.20.10/24 gw=192.168.20.1 ip6=2001:db8:20::10/64 gw6=2001:db8:20::1 label="Ben, workshop"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- ben`,
      open: 'r1',
      h: 220,
      cap: 'r2',
      goals: [
      { t: 'Anna reaches Ben over IPv4', f: function (n, h) { return (h.ping('anna', '192.168.20.10')); } },
      { t: 'Anna reaches Ben over IPv6', f: function (n, h) { return (h.ping('anna', '2001:db8:20::10')); } },
      { t: 'Both routers have a static route for IPv4', f: function (n, h) { return (/^S\s+192\.168\.20\.0/m.test(h.show('r1', 'show ip route')) && /^S\s+192\.168\.10\.0/m.test(h.show('r2', 'show ip route'))); } }
    ],
      hint: 'If only one direction is there, the capture on R2 shows the question, but the answer never leaves it.',
      solution: `@r1
configure terminal
ip route 192.168.20.0 255.255.255.0 10.0.12.2
ipv6 route 2001:db8:20::/64 2001:db8:12::2
end
@r2
configure terminal
ip route 192.168.10.0 255.255.255.0 10.0.12.1
ipv6 route 2001:db8:10::/64 2001:db8:12::1
end
@anna
ping -c 2 192.168.20.10
ping -c 2 2001:db8:20::10`
    },
    {
      id: 'static-routes-2',
      title: 'Is the route all right?',
      instructions: `<p>R1 has the interfaces 192.168.10.1/24 and 10.0.12.1/30. Somebody types <code>ip route 192.168.30.0 255.255.255.0 10.0.13.2</code>. After that, the route doesn't appear in the table. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The mask is wrong', why: '255.255.255.0 fits to a /24.' },
      { text: 'R1 has no way to 10.0.13.2', why: 'The next hop has to be reachable. 10.0.13.2 isn\'t in either of its networks.' },
      { text: 'Static routes never appear in the table', why: 'They do, with an S.' },
      { text: 'The route only counts after a restart', why: 'It counts at once.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'A ping reaches the server, but no answer comes back. Which cause fits?', options: ['The server has no cable', 'On the way back, a router lacks the route to the sender', 'The ping is too large', 'The way there is missing'], answer: 1, explain: 'Always check both directions.' },
    { q: 'What is a floating static route?', options: ['A route that changes every day', 'A route without a next hop', 'A spare route with a higher distance that only counts when the first one is gone', 'A route learned from the neighbour'], answer: 2, explain: 'The number at the end of the line makes it wait.' },
    { q: 'Which line is a default route for IPv6?', options: ['ipv6 route ff02::1/128 2001:db8:1::1', 'ipv6 route ::/0 2001:db8:1::1', 'ip route 0.0.0.0 0.0.0.0 2001:db8:1::1', 'ipv6 route ::1/128 2001:db8:1::1'], answer: 1, explain: '::/0 fits to every IPv6 address.' }
  ],
  project:
  {
    id: 'static-routes-p',
    title: 'A second line to the internet',
    instructions: `<p>The office gets a second line, over the mobile network. It is slow and expensive, so it should only be used when the fast one fails.</p>
<ul><li>The default route over the fast line: next hop <code>203.0.113.1</code></li><li>The spare one over the mobile network: next hop <code>198.51.100.1</code>, distance <code>200</code></li><li>Then test it: cut the fast line (click on the cable), and check whether Anna can still reach the server <code>10.8.0.80</code>.</li></ul>`,
    kind: 'net',
    net: `laptop anna 8,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 32,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 g0/2=198.51.100.2/30 host=R1
router fast 60,18 g0/0=203.0.113.1/30 g0/1=10.7.1.1/30 label="Fast line"
router slow 60,82 g0/0=198.51.100.1/30 g0/1=10.7.2.1/30 label="Mobile network"
router net 82,50 g0/0=10.7.1.2/30 g0/1=10.7.2.2/30 g0/2=10.8.0.1/24 label=Internet
server web 96,50 ip=10.8.0.80/24 gw=10.8.0.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- fast:g0/0
r1:g0/2 -- slow:g0/0 ms=40 rate=20
fast:g0/1 -- net:g0/0
slow:g0/1 -- net:g0/1
net:g0/2 -- web
config fast
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 192.168.10.0 255.255.255.0 203.0.113.2
ip route 10.8.0.0 255.255.255.0 10.7.1.2
end
config slow
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 192.168.10.0 255.255.255.0 198.51.100.2
ip route 10.8.0.0 255.255.255.0 10.7.2.2
end`,
    open: 'r1',
    h: 300,
    cap: 'r1',
    goals: [
    { t: 'The default route and the spare one are set', f: function (n, h) { return (/ip route 0\.0\.0\.0 0\.0\.0\.0 203\.0\.113\.1$/m.test(h.show('r1', 'show running-config')) && /ip route 0\.0\.0\.0 0\.0\.0\.0 198\.51\.100\.1 200$/m.test(h.show('r1', 'show running-config'))); } },
    { t: 'You have cut the fast line', f: function (n, h) { return (!h.linked('r1', 'fast')); } },
    { t: 'Anna reaches the server over the mobile network', f: function (n, h) { return (h.ping('anna', '10.8.0.80') && !h.linked('r1', 'fast')); } }
  ],
    solution: `@r1
configure terminal
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 0.0.0.0 0.0.0.0 198.51.100.1 200
end
show ip route
@unwire r1:g0/1
@r1
show ip route
@anna
ping -c 2 10.8.0.80`
  }
});

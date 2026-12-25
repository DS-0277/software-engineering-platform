window.LESSONS.push({
  id: 'ping-traceroute',
  title: 'Ping and traceroute',
  summary: 'ICMP messages, how traceroute works, and how both can mislead.',
  sections: [
    {
      heading: 'The network speaks',
      html: `
<p><b>ICMP</b> is the protocol with which devices report on the state of the network. The most important messages:</p>
<div class="tbl"><table><tr><th>Message</th><th>Type</th><th>Means</th></tr><tr><td>Echo request and reply</td><td>8 and 0</td><td>Are you there? Yes. (ping)</td></tr><tr><td>Destination unreachable</td><td>3</td><td>No way, no such host, port closed, or forbidden. The code says which</td></tr><tr><td>Time exceeded</td><td>11</td><td>The TTL has run out on the way</td></tr><tr><td>Packet too big</td><td>3, code 4</td><td>Doesn't fit, send smaller pieces</td></tr></table></div>
<p>If you get an error message, look who sends it: the address behind <code>From</code> is the device that gave up.</p>
`
    },
    {
      heading: 'How traceroute works',
      html: `
<p>Every router lowers the <b>TTL</b> by one. If it reaches 0, the router throws the packet away and tells the sender. Traceroute makes use of that: it sends packets with TTL 1, then 2, then 3. So one router after the other has to say its name.</p>
`
    },
    {
      heading: 'What ping doesn\'t prove',
      html: `
<ul><li><b>No answer doesn't mean "switched off".</b> Many firewalls throw ping away. Try a port instead: <code>nc -vz server 443</code>.</li><li><b>An answer doesn't mean "the service runs".</b> The computer answers, but the web server may have crashed.</li><li><b>Stars in traceroute are not a fault</b> if the lines after them go on. That router simply doesn't like to answer.</li><li><b>High times at one router in the middle don't mean anything</b> if the times behind it are lower again. Routers answer such questions only when they have nothing better to do.</li><li><b>The way back can be a different one.</b> Traceroute only shows you the way there.</li></ul>
`,
      tip: 'On Windows, the command is <code>tracert</code>, and it uses ping packets. On Linux and macOS, <code>traceroute</code> uses UDP. So a firewall can treat them differently. <code>traceroute -I</code> also uses ping packets.'
    }
  ],
  exercises: [
    {
      id: 'ping-traceroute-1',
      title: 'Where does it end?',
      instructions: `<p>"I can't reach the file server <code>10.3.0.80</code>." Find out how far the packets get. Use <code>ping</code> and <code>traceroute</code> on Anna's laptop, then answer.</p>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=10.1.0.10/24 gw=10.1.0.1 label=Anna
router r1 26,50 g0/0=10.1.0.1/24 g0/1=10.9.12.1/30 label=R1
router r2 48,50 g0/0=10.9.12.2/30 g0/1=10.9.23.1/30 label=R2
router r3 70,50 g0/0=10.9.23.2/30 g0/1=10.3.0.1/24 label=R3
server files 93,50 ip=10.3.0.80/24 gw=10.3.0.1 label="File server"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- r3:g0/0
r3:g0/1 -- files
config r1
ip route 0.0.0.0 0.0.0.0 10.9.12.2
end
config r2
ip route 10.1.0.0 255.255.255.0 10.9.12.1
ip route 10.3.0.0 255.255.255.0 10.9.23.2
end
config r3
ip route 0.0.0.0 0.0.0.0 10.9.23.1
interface g0/1
 shutdown
end`,
      open: 'anna',
      h: 250,
      cap: 'anna',
      goals: [
      { t: 'You have pinged the server', f: function (n, h) { return (h.ran('anna', /ping .*10\.3\.0\.80/)); } },
      { t: 'You have traced the way', f: function (n, h) { return (h.ran('anna', /trace\w* .*10\.3\.0\.80/)); } }
    ],
      ask: [
      { q: 'Where is the fault?', options: [['Anna\'s gateway is missing', 'Then nobody at all would answer.'], ['At R1, because it is the first router', 'R1 passes the packets on, otherwise R2 wouldn\'t answer.'], ['Between R1 and R2', 'R2 answers, so this link works.'], ['At R3 or behind it', 'R3 is the last one that answers, and it reports that it knows no way to the server.']], answer: 3 }
    ],
      solution: `@anna
ping -c 2 10.3.0.80
traceroute 10.3.0.80`
    },
    {
      id: 'ping-traceroute-2',
      title: 'Read a traceroute',
      instructions: `<p><code>1  192.168.1.1  1 ms</code>, <code>2  100.70.0.1  9 ms</code>, <code>3  * * *</code>, <code>4  203.0.113.9  85 ms</code>, <code>5  198.51.100.80  12 ms</code>. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Hop 3 is broken', why: 'Then hops 4 and 5 wouldn\'t answer.' },
      { text: 'Hop 4 is overloaded and slows everything down', why: 'The target behind it answers in 12 ms. So hop 4 only takes its time with its own answers.' },
      { text: 'The way is fine. The target answers in 12 ms', why: 'Only the last line counts for the speed of the connection.' },
      { text: 'The provider uses the wrong addresses', why: '100.70.0.1 is a normal address behind CGNAT.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How does traceroute find the routers on the way?', options: ['It asks the DNS server', 'It sends packets with TTL 1, 2, 3 and so on, and each router whose turn it is reports back', 'It reads the routing table of the first router', 'It asks every router for its neighbours'], answer: 1, explain: 'The message is called "time exceeded".' },
    { q: 'A server doesn\'t answer ping, but its website opens. What do you conclude?', options: ['The website comes from the cache only', 'A firewall or the server ignores ping. The service works', 'The server is overloaded', 'The network cable is broken'], answer: 1, explain: 'No answer to ping only proves that no answer to ping comes.' },
    { q: 'What does "Destination host unreachable" tell you, sent by 10.0.0.1?', options: ['The device 10.0.0.1 is broken', 'The target has refused the connection', 'The router 10.0.0.1 has the network of the target, but nobody answers there', 'Your own cable is broken'], answer: 2, explain: 'The sender of the message is the place where it got stuck.' }
  ],
  project:
  {
    id: 'ping-traceroute-p',
    title: 'Round and round',
    instructions: `<p>Lena wants to reach the server <code>10.3.0.80</code>, but gets "Time to live exceeded". Trace the way: two routers send the packets back and forth. Find the wrong route with <code>show ip route</code> and correct it. (The way to <code>10.3.0.0/24</code> leads from R2 over <code>10.9.23.2</code>.)</p>`,
    kind: 'net',
    net: `laptop lena 6,50 ip=10.1.0.12/24 gw=10.1.0.1 label=Lena
router r1 26,50 g0/0=10.1.0.1/24 g0/1=10.9.12.1/30 host=R1
router r2 48,50 g0/0=10.9.12.2/30 g0/1=10.9.23.1/30 host=R2
router r3 70,50 g0/0=10.9.23.2/30 g0/1=10.3.0.1/24 host=R3
server files 93,50 ip=10.3.0.80/24 gw=10.3.0.1 label="File server"
lena -- r1:g0/0
r1:g0/1 -- r2:g0/0
r2:g0/1 -- r3:g0/0
r3:g0/1 -- files
config r1
ip route 0.0.0.0 0.0.0.0 10.9.12.2
end
config r2
ip route 0.0.0.0 0.0.0.0 10.9.12.1
ip route 10.30.0.0 255.255.255.0 10.9.23.2
end
config r3
ip route 0.0.0.0 0.0.0.0 10.9.23.1
end`,
    open: 'lena',
    h: 260,
    cap: 'r2',
    goals: [
    { t: 'You have traced the way', f: function (n, h) { return (h.ran('lena', /trace/)); } },
    { t: 'Lena reaches the server', f: function (n, h) { return (h.ping('lena', '10.3.0.80')); } },
    { t: 'The wrong route is gone', f: function (n, h) { return (!/10\.30\.0\.0/.test(h.show('r2', 'show running-config'))); } }
  ],
    hint: 'One digit too many: compare the route on R2 with the network of the server. Remove it with <code>no</code> in front of the whole line.',
    solution: `@lena
traceroute -m 8 10.3.0.80
@r2
show ip route
configure terminal
no ip route 10.30.0.0 255.255.255.0 10.9.23.2
ip route 10.3.0.0 255.255.255.0 10.9.23.2
end
@lena
ping -c 2 10.3.0.80`
  }
});

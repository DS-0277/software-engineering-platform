window.LESSONS.push({
  id: 'not-the-network',
  title: 'It\'s not the network',
  summary: 'How to prove where the fault is, and how to hand it over so that nobody sends it back.',
  sections: [
    {
      heading: '"It must be the network"',
      html: `
<p>The network has a problem: everybody uses it, and nobody sees it. So it is blamed for everything. Sometimes rightly. Saying "it's not the network" doesn't help anyone, even if it's true. What helps is <b>evidence</b>, and a hint where to go on looking.</p>
`
    },
    {
      heading: 'Three questions that settle nearly every case',
      html: `
<ol><li><b>How long does the TCP connection take?</b> SYN out, SYN-ACK back: only the network and the operating system at the other end are involved in that. If it takes one round trip, the way is fine.</li><li><b>When is the question acknowledged, and when is it answered?</b> The other system acknowledges the question at once (ACK). If the *answer* comes four seconds later, the program was thinking for four seconds. No cable in the world can do that.</li><li><b>Who hung up?</b> A RST from the server's address, a FIN after exactly 60 seconds, a status 502 of a proxy: each has a sender. The sender is where you go on asking.</li></ol>
`,
      examples: [
        { caption: 'The whole proof in four lines of a capture', noRun: true, lang: 'text', code: `0.000  Anna > Server   GET /orders           the question goes out
0.012  Server > Anna   ACK                   it has arrived, after 12 ms
4.310  Server > Anna   200 OK, 2 KB          the answer, 4.3 seconds later
4.311  Anna > Server   ACK` }
      ]
    },
    {
      heading: 'The status code tells you who is speaking',
      html: `
<ul><li><b>502 Bad Gateway</b>: the proxy speaks. "I asked the program behind me and got nothing sensible." The way to the proxy is fine.</li><li><b>503</b>: overloaded or switched off on purpose.</li><li><b>504</b>: the proxy has waited, and the program behind it was too slow.</li><li><b>500</b>: the program itself has crashed.</li></ul>
`
    },
    {
      heading: 'Hand it over so that it isn\'t sent back',
      html: `
<p>A good report makes work for the next person easier. A bad one makes a circle: "It's you." "No, it's you."</p>
`,
      tip: 'Write "The server answers 4.3 seconds after it has received the question", not "your server is slow". The first can be checked. The second is an accusation, and you will get one back.'
    }
  ],
  exercises: [
    {
      id: 'not-the-network-1',
      title: 'Four seconds',
      instructions: `<p>"Since the new switch was installed, the order list takes forever! It must be the network." Everybody is looking at you. Collect evidence.</p>
<ol><li>Open <code>http://orders.birch.example/list</code> with <code>curl</code>, and <code>http://orders.birch.example/</code> as a comparison.</li><li>Filter the packets with <code>tcp</code>, and look for the question, its ACK and the answer.</li><li>Answer the questions.</li></ol>`,
      kind: 'net',
      net: `laptop anna 10,45 ip=10.1.0.100/24 gw=10.1.0.1 os=linux label="Anna"
switch sw1 36,45 label="sw1 (new)"
router r1 62,45 g0/0=10.1.0.1/24 g0/1=10.4.0.1/24 label="r1"
server orders 88,45 ip=10.4.0.80/24 gw=10.4.0.1 label="Orders"
anna -- sw1:g0/1
sw1:g0/8 -- r1:g0/0 ms=3
r1:g0/1 -- orders ms=3`,
      more: {anna:{hosts:{'orders.birch.example':'10.4.0.80'}}, orders:{serve:{http:{pages:{'/':'Orders\n','/list':{slow:4300,body:'1 table, oak\n2 chairs, ash\n'}}}}}},
      open: 'anna',
      h: 220,
      cap: 'anna',
      warm: 40000,
      goals: [
      { t: 'You opened the list and, as a comparison, the front page', f: function (n, h) { return (h.ran('anna', /curl .*(birch\.example|10\.4\.0\.80)\/list/) && (n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /curl /.test(l.line) && !/list/.test(l.line) && /Orders/.test(l.out); })); } }
    ],
      ask: [
      { q: 'How long does the network need for the way there and back?', options: [['You can\'t see that', 'Look at the times of SYN and SYN-ACK.'], ['About 12 ms', 'That\'s the time between SYN and SYN-ACK, and also between the question and its ACK.'], ['About 4.3 seconds', 'That\'s how long the answer takes. The ACK came long before.']], answer: 1 },
      { q: 'What happened during the 4.3 seconds?', options: [['The program on the server was working, or waiting for something', 'Question acknowledged, then silence, then the whole answer at once.'], ['The packets were on their way', 'No packet is under way for four seconds. And the ACK proves that the question had arrived.'], ['Packets were lost and sent again', 'Then there would be retransmissions in the list.']], answer: 0 },
      { q: 'What do you tell your colleagues?', options: [['"It\'s not the network."', 'True, but it doesn\'t help anybody.'], ['"The question arrives after 6 ms, the answer leaves 4.3 s later. The front page comes at once. Please look at what /list is doing, for example in the database."', 'Measured, checkable, and with a hint.'], ['"I\'ll put the old switch back."', 'That takes an evening and changes nothing.']], answer: 1 }
    ],
      hint: '<code>curl -s -o /dev/null -w "%{time_connect} %{time_starttransfer}\\n" http://orders.birch.example/list</code> shows it in two numbers.',
      solution: `@anna
curl http://orders.birch.example/
curl http://orders.birch.example/list
curl -s -o /dev/null -w "%{time_connect} %{time_starttransfer}\\n" http://orders.birch.example/list`
    },
    {
      id: 'not-the-network-2',
      title: '502',
      instructions: `<p>"The shop is down. Network fault!" The browser shows <code>502 Bad Gateway</code>. The page is delivered by nginx on <code>web</code>; the program behind it runs on the server <code>app</code>, port 8080 as the service <code>shop</code>.</p>`,
      kind: 'net',
      net: `laptop anna 8,45 ip=198.51.100.10/24 gw=198.51.100.1 os=linux label="Anna"
router net 32,45 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label="Internet"
plain sw 52,45 label="Switch"
server web 76,16 ip=203.0.113.80/24 gw=203.0.113.1 label="web, nginx"
server app 76,76 ip=203.0.113.91/24 gw=203.0.113.1 label="app, port 8080"
anna -- net:g0/0
net:g0/1 -- sw ms=5
sw -- web
sw -- app`,
      more: {anna:{hosts:{'shop.birch.example':'203.0.113.80'}},
web:{serve:{nginx:true},files:{'/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  location / {\n    proxy_pass http://203.0.113.91:8080;\n  }\n}\n'}},
app:{serve:{app:{port:8080,pages:{'/':'<h1>Birch and Co.</h1>\n'}}}}},
      open: 'anna',
      h: 260,
      cap: 'web',
      keep: true,
      play: `@app
sudo systemctl stop shop`,
      goals: [
      { t: 'You looked into nginx\'s error log on web', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'web' && /upstream/.test(l.out) && /refused/i.test(l.out); })); } },
      { t: 'The shop is open again', f: function (n, h) { return (h.web('anna', 'http://shop.birch.example/').status === 200); } }
    ],
      ask: [
      { q: 'What did "502" already tell you, before you had looked anywhere?', options: [['The address in the DNS is wrong', 'You did reach the right nginx.'], ['The internet line is down', 'Then there wouldn\'t be an answer at all, not even an error page.'], ['The way to web is fine and nginx is running. It got nothing sensible from the program behind it', 'Whoever sends an error page can be reached.']], answer: 2 }
    ],
      hint: 'On <code>web</code>: <code>cat /var/log/nginx/error.log</code>. Then on <code>app</code>: <code>systemctl status shop</code> and <code>ss -tln</code>. Is somebody listening on 8080?',
      solution: `@anna
curl -i http://shop.birch.example/
@web
cat /var/log/nginx/error.log
@app
ss -tln
sudo systemctl start shop
@anna
curl -i http://shop.birch.example/`
    },
    {
      id: 'not-the-network-3',
      title: '504 after exactly 60 seconds',
      instructions: `<p>A page always breaks off after exactly 60 seconds with <code>504 Gateway Timeout</code>. What is the best guess?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The DNS lease has run out', why: 'There is no such thing.' },
      { text: 'The cable has a fault that occurs every 60 seconds', why: 'Then other connections would break off too, and not relative to the start of each one.' },
      { text: 'The program needs longer than a minute, and the proxy waits 60 seconds at most', why: 'Round numbers are set by people. 60 s is the usual <code>proxy_read_timeout</code> of nginx.' },
      { text: 'A packet needs 60 seconds for the way', why: 'Packets don\'t travel for a minute.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'In the capture, the ACK for the question comes after 10 ms, the answer after 5 s. What is slow?', options: ['The network on the way there', 'The network on the way back', 'The program on the server, or something it is waiting for', 'The laptop'], answer: 2, explain: 'The ACK shows: the question arrived long ago.' },
    { q: 'What does <code>502 Bad Gateway</code> prove?', options: ['The router at home is broken', 'The proxy can be reached, and has a problem with the program behind it', 'The DNS server is down', 'The certificate has expired'], answer: 1, explain: 'An error page has to be delivered as well. The way to the proxy is fine.' },
    { q: 'Which sentence belongs into a good report?', options: ['"It\'s definitely your fault."', '"Everything is slow."', '"From 10.1.0.100 to 10.4.0.80, connection after 12 ms, first byte after 4.3 s, three measurements."', '"It worked yesterday."'], answer: 2, explain: 'It can be checked, and it says where the time is lost.' },
    { q: 'A connection always breaks off after exactly 300 seconds without traffic. What do you suspect?', options: ['A device on the way forgets idle connections, such as a firewall or NAT', 'A broken cable', 'Radio interference', 'Too little memory in the laptop'], answer: 0, explain: 'Exact round numbers come from settings, not from nature.' }
  ],
  project:
  {
    id: 'not-the-network-p',
    title: 'A report that nobody sends back',
    instructions: `<p>The colleagues who look after the programs have written: "Order list slow since Monday. Must be the network." You have measured what you saw in the lab "Four seconds". Write them an answer that they can work with.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was reported, by whom, since when', placeholder: 'Since Monday, the order list ...', rows: 4 }, { label: 'What I measured, where and when', placeholder: 'On 11 January at 8:05, from Anna\'s laptop ...', rows: 4 }, { label: 'What that rules out', placeholder: 'The way there and back takes ...', rows: 4 }, { label: 'Where I would go on looking', placeholder: 'Please look at ...', rows: 4 }, { label: 'What I can offer', placeholder: 'I can ...', rows: 4 }],
    checklist: ['There are numbers with units and a time in it', 'I said from where to where I measured', 'There is no accusation and no "must be"', 'It ends with a question or a next step, not with "not our fault"'],
    model: `<p><b>Reported:</b> Since Monday, 11 January, the order list opens slowly for everybody. A new switch was installed on the same day.</p>
<p><b>Measured:</b> on 11 January at 8:05, from Anna's laptop (10.1.0.100) to the order server (10.4.0.80), three times. The TCP connection stands after 12 ms. The question for <code>/list</code> is acknowledged after 12 ms. The first byte of the answer comes after 4.3 seconds. The front page <code>/</code> comes after 14 ms over the same way. The capture is attached: <code>orders.pcap</code>, packets 12 to 19.</p>
<p><b>Ruled out:</b> loss (no repetition), distance, the new switch: the front page takes the same way and is quick.</p>
<p><b>Go on here:</b> the 4.3 seconds pass on the server, between question and answer, and only with <code>/list</code>. Did anything change in the program or in the database on Monday? How long does its query take?</p>
<p><b>Offer:</b> I can capture between the server and the database, if that helps. When would it suit you?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

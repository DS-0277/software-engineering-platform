window.LESSONS.push({
  id: 'tcp-states',
  title: 'Closing and connection states',
  summary: 'FIN, RST, TIME_WAIT, half-open connections.',
  sections: [
    {
      heading: 'Hanging up politely',
      html: `
<p>A TCP connection consists of two directions. Each one is closed separately, with <b>FIN</b>: "I have nothing more to send." The other side confirms it, and can still go on sending itself. When it is finished too, it also sends a FIN.</p>
<p>The other way is <b>RST</b>: "Stop, at once." It comes if nobody listens, if a program crashes, or if a packet arrives for a connection that doesn't exist (any more).</p>
`
    },
    {
      heading: 'What the states tell you',
      html: `
<p><code>ss -tan</code> shows the state of each connection. Four of them are interesting when you search for faults:</p>
<div class="tbl"><table><tr><th>State</th><th>It means</th><th>If there are many of them</th></tr><tr><td><b>SYN-SENT</b></td><td>I've knocked, no answer yet</td><td>The other side is blocked or gone</td></tr><tr><td><b>ESTAB</b></td><td>Connected</td><td>Normal</td></tr><tr><td><b>TIME-WAIT</b></td><td>I hung up first and wait 60 seconds, in case late packets still arrive</td><td>Normal on busy computers. Only a problem if the ports run out</td></tr><tr><td><b>CLOSE-WAIT</b></td><td>The other one hung up, but <b>my program</b> hasn't closed yet</td><td>A bug in your own program</td></tr></table></div>
<p>CLOSE-WAIT doesn't go away by itself. If the number rises and rises, a program is forgetting to close its connections.</p>
`
    },
    {
      heading: 'Half-open',
      html: `
<p>What if one computer loses power? Then it can't send a FIN. The other one still believes in the connection, for hours if nobody sends anything. This is a <b>half-open</b> connection.</p>
<p>Only when the survivor sends something does it notice: either nothing comes back (time runs out), or the computer has restarted and answers with RST, "I don't know you."</p>
<p>Two things help: <b>keepalive</b> (an empty packet now and then, on Linux only after two hours by default) or, better, a sign of life in the program itself.</p>
`,
      tip: 'Firewalls and NAT routers forget quiet connections, often after a few minutes to an hour. If an SSH session always freezes in your lunch break, this is why. <code>ServerAliveInterval 60</code> in the SSH settings helps.'
    }
  ],
  exercises: [
    {
      id: 'tcp-states-1',
      title: 'Walk the states',
      instructions: `<p>Open a connection between two computers by hand, and close it from one side. Look at the states on both sides in between.</p>
<ol><li>On <code>srv</code>: <code>nc -l 5000 &amp;</code> (listen, in the background)</li><li>On Anna's laptop: <code>nc 10.0.0.80 5000 &amp;</code></li><li>On both: <code>ss -tan</code></li><li>On Anna's laptop: <code>kill %1</code>, and look again.</li></ol>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv`,
      open: 'srv',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'The server is listening on port 5000', f: function (n, h) { return (h.saw('srv', /LISTEN.*:5000/)); } },
      { t: 'Both sides are connected', f: function (n, h) { return (h.saw('anna', /ESTAB.*:5000/) && h.saw('srv', /ESTAB.*:5000/)); } },
      { t: 'After hanging up, Anna\'s laptop shows TIME-WAIT', f: function (n, h) { return (h.saw('anna', /TIME-WAIT.*:5000/)); } }
    ],
      ask: [
      { q: 'Why is TIME-WAIT on Anna\'s side, and not on the server?', options: [['Because the server is faster', 'Speed doesn\'t matter here.'], ['Because Anna\'s laptop is the client', 'It depends on something else: a server can have it too.'], ['Because Anna\'s side hung up first', 'Whoever sends the first FIN waits at the end.']], answer: 2 }
    ],
      hint: 'Look at the server <b>before</b> Anna connects too: there you see LISTEN. If <code>ss</code> still shows FIN-WAIT, just look again a moment later.',
      solution: `@srv
nc -l 5000 &
ss -tan
@anna
nc 10.0.0.80 5000 &
@wait 1
@anna
ss -tan
@srv
ss -tan
@anna
kill %1
@wait 1
@anna
ss -tan
@srv
ss -tan`
    },
    {
      id: 'tcp-states-2',
      title: 'Hanging up',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Anna\'s program closes, her laptop sends FIN and is in FIN-WAIT-1', 'The server confirms and is in CLOSE-WAIT, Anna\'s laptop is in FIN-WAIT-2', 'The program on the server closes too, the server sends its FIN and is in LAST-ACK', 'Anna\'s laptop confirms and is in TIME-WAIT', 'After 60 seconds, the last trace is gone']
    }
  ],
  quiz: [
    { q: 'On your server, there are 4,000 connections in CLOSE-WAIT, and more every hour. What do you do?', options: ['Buy a faster line', 'Nothing, they go away after 60 seconds', 'Look for the bug: your program doesn\'t close its connections', 'Block the visitors'], answer: 2, explain: 'A restart helps for the moment, but only the bug fix helps for good.' },
    { q: 'What is the difference between FIN and RST?', options: ['FIN is for servers, RST for clients', 'FIN closes politely after everything has been sent, RST breaks off at once', 'RST is encrypted', 'There isn\'t any'], answer: 1, explain: 'After an RST, data on the way is lost.' },
    { q: 'A computer loses power in the middle of a connection. What does the other side see at first?', options: ['A FIN', 'A RST', 'Nothing at all', 'An error message from the switch'], answer: 2, explain: 'The connection is half-open, until somebody sends something.' }
  ],
  project:
  {
    id: 'tcp-states-p',
    title: 'The connection to a ghost',
    instructions: `<p>Make a half-open connection and find out how it ends.</p>
<ol><li>On <code>srv</code>: <code>nc -l 5000 &amp;</code>. On Anna's laptop: <code>nc 10.0.0.80 5000 &amp;</code>.</li><li>Switch the server off (click on it, <b>Settings</b>), and look at Anna's laptop with <code>ss -tan</code>. What does it believe?</li><li>Switch the server on again and look at <b>its</b> list.</li><li>On Anna's laptop, end the program with <code>kill %1</code>. Look at the answer of the server in the packet list.</li></ol>`,
    kind: 'net',
    net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv`,
    open: 'srv',
    h: 220,
    cap: 'anna',
    goals: [
    { t: 'The server was switched off and on again', f: function (n, h) { return (h.dev('srv').power && h.dev('srv').boots > 0); } },
    { t: 'Anna\'s laptop still believes in the connection', f: function (n, h) { return (h.dev('srv').boots > 0 && h.saw('anna', /ESTAB.*:5000/)); } },
    { t: 'The server answers with RST: I don\'t know you', f: function (n, h) { return (h.seen('tcp.flags.reset == 1 && ip.src == 10.0.0.80') > 0); } }
  ],
    ask: [
    { q: 'Why did Anna\'s laptop notice nothing for so long?', options: [['Because TCP only checks the connection every minute', 'By default, Linux only starts after two hours, and only if the program asked for it.'], ['Because the switch answered for the server', 'Switches never do that.'], ['Because an idle connection doesn\'t send anything. No packet, no failure', 'This is why long, quiet connections need a sign of life.']], answer: 2 }
  ],
    hint: 'A computer that has restarted knows nothing about its old connections.',
    solution: `@srv
nc -l 5000 &
@anna
nc 10.0.0.80 5000 &
@wait 1
@power srv off
@wait 5
@anna
ss -tan
@power srv on
@wait 5
@srv
ss -tan
@anna
kill %1
@wait 2`
  }
});

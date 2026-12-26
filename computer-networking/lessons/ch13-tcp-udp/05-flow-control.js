window.LESSONS.push({
  id: 'flow-control',
  title: 'Flow control',
  summary: 'Windows, scaling, a slow receiver.',
  sections: [
    {
      heading: 'Not faster than the other one can read',
      html: `
<p>A fast server could easily drown a slow printer in data. So the receiver says in every single packet how many bytes it can still take in at the moment. This is the <b>receive window</b>. The sender must never have more than that on the way without a confirmation.</p>
<p>If the receiving program doesn't read fast enough, its buffer fills up and the window shrinks. At <b>zero</b>, the sender has to stop. From then on, it only asks from time to time, "Is there space again?" (<b>window probe</b>).</p>
`
    },
    {
      heading: 'The product that counts',
      html: `
<p>Now the opposite: a fast line over a long distance. If the window is 64 kilobytes and an answer needs 160 milliseconds, the sender can send 64 kilobytes and then has to wait. That makes only about 3 Mbit/s, on a line of any speed!</p>
<p>How much has to be on the way at once, so that a line is filled? Speed times travel time: the <b>bandwidth-delay product</b>.</p>
`
    },
    {
      heading: 'Window scaling',
      html: `
<p>The field for the window in the TCP header has only 16 bits, so 65,535 bytes at most. In 1981, that was a lot. Today, both sides agree on a multiplier in the handshake: <b>window scale</b>. A factor of 128 makes up to 8 megabytes out of 65,535.</p>
<p>Linux, Windows and macOS adjust the window by themselves while data arrives. In normal cases, you don't have to do anything. Trouble comes when somebody has limited the buffers by hand, often years ago, following a "tuning guide" from the internet.</p>
`,
      examples: [
        { caption: 'The receive buffer on Linux', noRun: true, lang: 'bash', code: `sysctl net.ipv4.tcp_rmem
# net.ipv4.tcp_rmem = 4096  131072  6291456
#                     minimum  at the start  maximum, in bytes` }
      ]
    }
  ],
  exercises: [
    {
      id: 'flow-control-1',
      title: 'The slow printer',
      instructions: `<p>Anna sends a plan of 400 kilobytes to the printer, on port 9100. The printer reads only 40,000 bytes per second. Send the file in the background and watch the queues on both sides.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server lp 86,50 ip=10.0.0.90/24 label=Printer
anna -- sw
sw -- lp`,
      more: {anna: { files: { 'plan.pdf': '%PDF '.repeat(80000) } }, lp: { serve: { slow: { port: 9100, rate: 40000 } } }},
      open: 'anna',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'Send the plan: nc 10.0.0.90 9100 < plan.pdf &', f: function (n, h) { return (h.ran('anna', /nc .*9100\s*<\s*plan\.pdf/)); } },
      { t: 'Look at both queues with ss -tan, on Anna\'s laptop and on the printer', f: function (n, h) { return (h.saw('anna', /ESTAB\s+0\s+[1-9]\d{3,}/) && h.saw('lp', /ESTAB\s+[1-9]\d{3,}/)); } },
      { t: 'Find a packet in which the printer says "stop", with the filter tcp.window_size == 0', f: function (n, h) { return (h.filtered(/window_size\s*==\s*0/)); } }
    ],
      ask: [
      { q: 'Send-Q on the laptop is large, and Recv-Q on the printer is full. Who is too slow?', options: [['The program on the printer', 'The data has already arrived there, but nobody fetches it from the buffer.'], ['The network', 'Then the data would be on the way, and Recv-Q would be empty.'], ['Anna\'s laptop', 'It would like to send much more.']], answer: 0 }
    ],
      hint: '<code>&amp;</code> at the end of the line lets the command run in the background, so that you can go on typing. <code>Recv-Q</code> = has arrived, but not been read yet. <code>Send-Q</code> = not confirmed yet.',
      solution: `@anna
nc 10.0.0.90 9100 < plan.pdf &
@wait 2
@anna
ss -tan
@lp
ss -tan
@wait 12`
    },
    {
      id: 'flow-control-2',
      title: 'Where does it get stuck?',
      instructions: `<p>On a database server, <code>ss -tan</code> shows for one connection: Recv-Q 0, Send-Q 2,400,000. The connection goes to a report program in another city. What is the most likely explanation?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The port is closed', why: 'Then there would be no connection.' },
      { text: 'The database is too slow', why: 'It has already handed over 2.4 megabytes to the network.' },
      { text: 'The other side or the way there accepts it only slowly', why: 'Check the window of the other side next: if it is near zero, the report program is too slow. If not, it is the network.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does the receiver say with the window?', options: ['How fast the line is', 'How many bytes it can still take in at the moment', 'How many packets were lost', 'How many programs are running'], answer: 1, explain: 'It is in every packet, and it changes all the time.' },
    { q: 'The window is zero. What does the sender do?', options: ['It ends the connection', 'It sends everything again', 'It stops and asks from time to time whether there is space again', 'It changes to UDP'], answer: 2, explain: 'Nothing gets lost. It simply waits.' },
    { q: 'A line has 1 Gbit/s and a travel time of 100 ms there and back. How much has to be on the way at once to fill it?', options: ['100 kilobytes', '1 megabyte', 'About 12.5 megabytes', '1 gigabyte'], answer: 2, explain: '1,000,000,000 bits × 0.1 s = 100 million bits, divided by 8.' }
  ],
  project:
  {
    id: 'flow-control-p',
    title: 'The slow line to Singapore',
    instructions: `<p>Birch & Co. has a new partner in Singapore. The line has 100 Mbit/s, but transfers crawl along with 3. The provider says: "Everything is fine here."</p>
<ol><li>Measure from Anna's laptop with <code>iperf3 -c 10.9.0.80 -t 6</code>. Are there losses?</li><li>Look at the receive buffer on the server in Singapore: <code>sysctl net.ipv4.tcp_rmem</code>.</li><li>The travel time there and back is 160 ms. How large does the window have to be for 100 Mbit/s? Set the third number to <b>at least 6 megabytes</b> (6291456): <code>sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"</code>.</li><li>Measure again.</li></ol>`,
    kind: 'net',
    net: `laptop anna 10,50 ip=10.0.1.11/24 gw=10.0.1.1 label=Anna
router r1 48,50 g0/0=10.0.1.1/24 g0/1=10.9.0.1/24 host=R1
server sin 88,50 ip=10.9.0.80/24 gw=10.9.0.1 label=Singapore
anna -- r1:g0/0
r1:g0/1 -- sin rate=100 ms=80 queue=400`,
    more: {sin: { serve: { iperf: true }, sys: { 'net.ipv4.tcp_rmem': '4096 65535 65535' } }},
    open: 'anna',
    h: 220,
    capture: false,
    goals: [
    { t: 'You have measured the slow transfer', f: function (n, h) { return (h.saw('anna', / [23]\.\d Mbits\/sec\s+0\s+sender/)); } },
    { t: 'The server may use a large window', f: function (n, h) { return (+h.show('sin', 'sysctl net.ipv4.tcp_rmem').trim().split(/\s+/).pop() >= 2000000); } },
    { t: 'A new test runs at more than 30 Mbit/s on average', f: function (n, h) { return (h.saw('anna', /\b([3-9]\d)\.\d Mbits\/sec\s+\d+\s+sender/)); } }
  ],
    hint: '100 Mbit/s × 0.16 s = 16 million bits = 2 million bytes. The window has to be at least that large.',
    solution: `@anna
iperf3 -c 10.9.0.80 -t 6
@sin
sysctl net.ipv4.tcp_rmem
sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"
@anna
iperf3 -c 10.9.0.80 -t 10`
  }
});

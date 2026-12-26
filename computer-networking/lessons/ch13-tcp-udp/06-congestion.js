window.LESSONS.push({
  id: 'congestion',
  title: 'Congestion control',
  summary: 'Slow start, CUBIC, BBR, buffers that are too big.',
  sections: [
    {
      heading: 'And what about the network?',
      html: `
<p>The receiver has space, but somewhere in the middle there is a narrow place, and hundreds of others use it too. Nobody tells the sender how much fits through. It has to find out by itself. For this, it keeps a second limit, the <b>congestion window</b> (cwnd). At every moment, the smaller one of the two windows counts.</p>
`
    },
    {
      heading: 'Slow start isn\'t slow',
      html: `
<p>At the start, the sender knows nothing. It begins with about 10 packets. For every confirmed packet, it may send one more. So the amount <b>doubles</b> with every round trip: 10, 20, 40, 80 … This is called <b>slow start</b>, although it is quite fast.</p>
<p>At some point, a queue overflows and a packet gets lost. Now it depends on the method:</p>
<div class="tbl"><table><tr><th>Method</th><th>Reaction to a loss</th><th>Used by</th></tr><tr><td><b>Reno</b></td><td>Cut the window in half, then one packet more per round trip</td><td>the classic from 1990</td></tr><tr><td><b>CUBIC</b></td><td>Down to 70 percent, then quickly back to just below the old limit, and carefully beyond it</td><td>the default in Linux, Windows and macOS</td></tr><tr><td><b>BBR</b></td><td>Hardly any. It measures the speed and the shortest travel time, and sends at exactly this pace</td><td>Google, and many large websites</td></tr></table></div>
`,
      tip: 'Congestion control is a matter of the <b>sender</b>. For downloads, the setting on the <b>server</b> counts. Nothing has to be changed on the visitors\' side.'
    },
    {
      heading: 'When buffers are too big',
      html: `
<p>A queue is good for short peaks. But if it is huge, CUBIC only notices a loss when it is completely full. Until then, all packets wait in it, those of the video call too. This is called <b>bufferbloat</b>: the download is fine, but everything else feels like treacle.</p>
<p>There are three remedies:</p>
<ul><li>a smaller queue</li><li>a <b>smart queue</b> (<code>fq_codel</code>, <code>CAKE</code>). It gives every connection its own lane and throws away early if the wait gets too long. Many home routers have it as "SQM" or "Smart Queue".</li><li><b>ECN</b>: the router marks a packet instead of throwing it away, and the sender slows down. <b>L4S</b> goes further along this path, with a second, very short queue.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'congestion-1',
      title: 'Share one line',
      instructions: `<p>The line to the server can carry 20 Mbit/s. First Anna measures alone. Then Ben starts a long transfer in the background, and Anna measures again.</p>`,
      kind: 'net',
      net: `laptop anna 10,18 ip=10.0.1.11/24 gw=10.0.1.1 label=Anna
laptop ben 10,82 ip=10.0.1.12/24 gw=10.0.1.1 label=Ben
plain sw 36,50 label=Switch
router r1 62,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 host=R1
server srv 90,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Server
anna -- sw
ben -- sw
sw -- r1:g0/0
r1:g0/1 -- srv rate=20 ms=10 queue=40`,
      more: {srv: { serve: { iperf: true } }},
      open: 'anna',
      h: 280,
      capture: false,
      goals: [
      { t: 'Anna alone gets almost the whole line', f: function (n, h) { return (h.saw('anna', /1[89]\.\d Mbits\/sec\s+\d+\s+sender/)); } },
      { t: 'Ben starts a transfer in the background: iperf3 -c 10.0.2.80 -t 30 &', f: function (n, h) { return (h.ran('ben', /iperf3 .*-t\s*30.*&/)); } },
      { t: 'Now Anna only gets a part of it', f: function (n, h) { return (n.lines.some((l, i) => l.dev === 'anna' && / ([5-9]|1[0-4])\.\d Mbits\/sec\s+\d+\s+sender/.test(l.out))); } }
    ],
      ask: [
      { q: 'Who has shared out the line between the two?', options: [['The server', 'It accepts everything that arrives.'], ['Nobody. Both notice losses and slow down, until it fits', 'This works surprisingly well, as long as everybody plays along.'], ['The router: it gives everybody the same', 'This router only has one simple queue. Whoever comes first is served first.']], answer: 1 }
    ],
      hint: '<code>iperf3 -c 10.0.2.80 -t 10</code> on Anna\'s laptop, both times.',
      solution: `@anna
iperf3 -c 10.0.2.80 -t 10
@ben
iperf3 -c 10.0.2.80 -t 30 &
@wait 4
@anna
iperf3 -c 10.0.2.80 -t 12`
    },
    {
      id: 'congestion-2',
      title: 'Everything feels like treacle',
      instructions: `<p>As soon as Ben uploads his photos, Lena's phone calls break up. The cause is the enormous queue on R1 in front of the 10 Mbit/s line.</p>
<ol><li>On Lena's laptop, measure the travel time with <code>ping -c 3 10.0.2.80</code>, while nothing is going on.</li><li>Start the upload on Ben's computer: <code>iperf3 -c 10.0.2.80 -t 30 &amp;</code>, wait a few seconds, and measure again.</li><li>On R1, set the queue at <code>g0/1</code> to 20 packets: <code>hold-queue 20 out</code>. Measure again.</li></ol>`,
      kind: 'net',
      net: `laptop ben 10,18 ip=10.0.1.12/24 gw=10.0.1.1 label=Ben
laptop lena 10,82 ip=10.0.1.13/24 gw=10.0.1.1 label=Lena
plain sw 36,50 label=Switch
router r1 62,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 host=R1
server srv 90,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Server
ben -- sw
lena -- sw
sw -- r1:g0/0
r1:g0/1 -- srv rate=10 ms=10 queue=600`,
      more: {srv: { serve: { iperf: true } }},
      open: 'lena',
      h: 280,
      capture: false,
      goals: [
      { t: 'Without traffic: about 20 ms', f: function (n, h) { return (h.saw('lena', /rtt min\/avg\/max\/mdev = 2\d\.\d+\//)); } },
      { t: 'With the upload: more than 200 ms', f: function (n, h) { return (h.saw('lena', /rtt min\/avg\/max\/mdev = ([2-9]\d\d)\.\d+\//)); } },
      { t: 'The queue is limited to between 10 and 60 packets', f: function (n, h) { return (h.real('r1', 'g0/1').queue >= 10 && h.real('r1', 'g0/1').queue <= 60); } },
      { t: 'With the upload and the short queue: less than 60 ms', f: function (n, h) { return (n.lines.some((l, i) => l.dev === 'lena' && /= [2-5]\d\.\d+\/(2[4-9]|[3-5]\d)\.\d+\//.test(l.out))); } }
    ],
      hint: 'In the interface: <code>configure terminal</code>, <code>interface g0/1</code>, <code>hold-queue 20 out</code>, <code>end</code>. Is Ben\'s transfer still running? If not, start it again.',
      solution: `@lena
ping -c 3 10.0.2.80
@ben
iperf3 -c 10.0.2.80 -t 30 &
@wait 6
@lena
ping -c 3 10.0.2.80
@r1
configure terminal
interface g0/1
hold-queue 20 out
end
@wait 8
@lena
ping -c 3 10.0.2.80`
    },
    {
      id: 'congestion-3',
      title: 'Which window sets the limit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The receiver', 'The network'],
      items: [
      { text: 'Zero window in the capture', bucket: 'The receiver', why: 'The receiver has no more space.' },
      { text: 'Packets get lost, and the transfer slows down', bucket: 'The network', why: 'The congestion window goes down.' },
      { text: 'tcp_rmem is limited to 64 kilobytes, long line', bucket: 'The receiver', why: 'The receive window can\'t grow.' },
      { text: 'Two downloads share one line', bucket: 'The network', why: 'Both adapt to the narrow place.' },
      { text: 'The program reads slowly from the disk, Recv-Q is full', bucket: 'The receiver', why: 'The buffer isn\'t emptied.' },
      { text: 'The first moments of every connection', bucket: 'The network', why: 'Slow start.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does CUBIC understand a lost packet as?', options: ['A damaged cable', 'An attack', 'A sign that the line is full', 'The end of the connection'], answer: 2, explain: 'That is usually true, but on a disturbed radio link, it is wrong. Then CUBIC slows down for nothing.' },
    { q: 'During an upload, ping rises from 20 to 900 ms, but nothing gets lost. What is it?', options: ['A routing loop', 'Bufferbloat: a queue that is far too long', 'A wrong mask', 'A slow DNS server'], answer: 1, explain: 'The packets aren\'t lost, they wait.' },
    { q: 'You want to speed up downloads from your web server with BBR. Where do you set it?', options: ['On the web server', 'On every visitor\'s computer', 'On the router', 'On the DNS server'], answer: 0, explain: 'The sender decides how fast it sends.' }
  ],
  project:
  {
    id: 'congestion-p',
    title: 'The radio link to the warehouse',
    instructions: `<p>The backup server <code>srv</code> sends its data over a radio link to the warehouse every night. The link has 50 Mbit/s, but loses about one of a hundred packets. With CUBIC, almost nothing gets through.</p>
<ol><li>Measure on <code>srv</code>: <code>iperf3 -c 10.0.2.90 -t 8</code>.</li><li>Which methods are there? <code>sysctl net.ipv4.tcp_available_congestion_control</code>.</li><li>Try BBR for a single test: add <code>-C bbr</code>.</li><li>If it is better, set it permanently, on the <b>right</b> computer: <code>sudo sysctl -w net.ipv4.tcp_congestion_control=bbr</code>.</li></ol>`,
    kind: 'net',
    net: `server srv 10,50 ip=10.0.1.80/24 gw=10.0.1.1 label=Backup
router r1 48,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 host=R1
server lag 88,50 ip=10.0.2.90/24 gw=10.0.2.1 label=Warehouse
srv -- r1:g0/0
r1:g0/1 -- lag rate=50 ms=20 loss=0.01 queue=120`,
    more: {srv: { os: 'linux' }, lag: { serve: { iperf: true } }},
    open: 'srv',
    h: 220,
    capture: false,
    goals: [
    { t: 'With CUBIC: less than 10 Mbit/s', f: function (n, h) { return (h.saw('srv', /\s\d\.\d Mbits\/sec\s+\d+\s+sender/)); } },
    { t: 'With BBR: more than 25 Mbit/s', f: function (n, h) { return (h.ran('srv', /-C\s*bbr/) && h.saw('srv', /(2[5-9]|[34]\d)\.\d Mbits\/sec\s+\d+\s+sender/)); } },
    { t: 'BBR is set for all connections of the sender', f: function (n, h) { return (/= bbr/.test(h.show('srv', 'sysctl net.ipv4.tcp_congestion_control'))); } },
    { t: 'The warehouse stays as it is', f: function (n, h) { return (!/= bbr/.test(h.show('lag', 'sysctl net.ipv4.tcp_congestion_control'))); }, keep: true }
  ],
    hint: 'The backup server sends. So the setting belongs there.',
    solution: `@srv
iperf3 -c 10.0.2.90 -t 8
sysctl net.ipv4.tcp_available_congestion_control
iperf3 -c 10.0.2.90 -t 8 -C bbr
sudo sysctl -w net.ipv4.tcp_congestion_control=bbr`
  }
});

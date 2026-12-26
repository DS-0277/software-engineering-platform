window.LESSONS.push({
  id: 'reliable',
  title: 'Reliable delivery',
  summary: 'Acknowledgements, retransmission, reordering, SACK.',
  sections: [
    {
      heading: 'Packets do get lost',
      html: `
<p>A queue is full, a radio link is disturbed, a cable is damaged. IP doesn't care. TCP has to notice and repair it. It has two ways:</p>
<ol><li><b>Three duplicate ACKs.</b> A packet is missing, but later ones arrive. The receiver repeats for each of them: "I still expect byte 4381." After the third repetition, the sender knows enough and sends the piece again at once. This is called <b>fast retransmit</b>.</li><li><b>The timer.</b> If nothing comes back at all, the sender waits a while and then sends again. This time, the <b>RTO</b> (retransmission timeout), depends on the usual travel time, but is at least 200 milliseconds on Linux. If it happens again, the wait doubles.</li></ol>
<p>The second way is much slower. It is needed when the <b>last</b> packet of an answer gets lost: after it, nothing comes that could cause a duplicate ACK.</p>
`
    },
    {
      heading: 'SACK: I have the rest',
      html: `
<p>A plain ACK only says where the first hole is. With <b>SACK</b> (selective acknowledgement), the receiver adds which blocks <b>after</b> the hole have already arrived. So the sender only repeats what is really missing. Practically all computers can do this today.</p>
`
    },
    {
      heading: 'Overtaking',
      html: `
<p>Packets can also arrive in the wrong order, for example over two paths. The receiver keeps the early ones in a buffer and sorts them. The program doesn't notice, it only sees a clean stream. But if a packet is overtaken by three others, it looks like a loss, and it is sent twice for nothing.</p>
<p>Newer systems (Linux, Windows) therefore use the time as well: a packet counts as lost if one that was sent clearly later has already arrived. This is called <b>RACK</b>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'reliable-1',
      title: 'Lose a packet',
      instructions: `<p>Anna fetches a price list of about 14 kilobytes. On the way, <b>the fourth piece</b> gets lost. Fetch it with <code>curl -s -o list.txt http://10.0.0.80/list</code> and then look for the place in the packet list.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv ms=10 drop=srv:4`,
      more: {srv: { serve: { http: { '/list': 'oak plank 120 cm    48.00\n'.repeat(560) } } }},
      open: 'anna',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'The list has arrived completely', f: function (n, h) { return ((h.dev('anna').files['list.txt'] || '').length === 14560); } },
      { t: 'Show only what was sent again, with the filter tcp.analysis.retransmission', f: function (n, h) { return (h.filtered(/tcp\.analysis\.retransmission/)); } },
      { t: 'Open a duplicate ACK with SACK blocks (filter: tcp.options.sack)', f: function (n, h) { return (h.opened('tcp.options.sack')); } }
    ],
      ask: [
      { q: 'How did the server notice the loss?', options: [['Anna\'s laptop confirmed the same byte three times more', 'Three duplicate ACKs. So the repair took only one round trip.'], ['The switch reported it', 'Switches throw away silently.'], ['Its timer ran out', 'Open the packet that was sent again. The note at the end says why.']], answer: 0 }
    ],
      hint: 'The filter field is above the packet list. Type in the filter and press Enter.',
      solution: `@anna
curl -s -o list.txt http://10.0.0.80/list`
    },
    {
      id: 'reliable-2',
      title: 'Lose the last one',
      instructions: `<p>Now the slow case. This page is so short that it fits into <b>one</b> packet. Measure how long it takes, once without and once with a loss. To lose a packet, click on the cable between the switch and the server and choose <b>Lose the next packet</b>, two times: the first one is Anna's request, the second one is the answer.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv ms=10`,
      more: {srv: { serve: { http: { '/': 'Open until six.\n' } } }},
      open: 'anna',
      h: 220,
      cap: 'anna',
      lose: true,
      goals: [
      { t: 'Without a loss: less than 0.1 seconds', f: function (n, h) { return (h.saw('anna', /total 0\.0\d/)); } },
      { t: 'With a loss: more than 0.2 seconds', f: function (n, h) { return (h.saw('anna', /total (0\.[2-9]|[1-9])/)); } }
    ],
      ask: [
      { q: 'Why does it take so much longer here than in the lab before?', options: [['The packet is larger', 'It is smaller, a few hundred bytes.'], ['No later packets arrive, so there are no duplicate ACKs, and the sender has to wait for its timer', 'This is why a single loss at the end of an answer is so noticeable.'], ['The server has to search for the page again', 'The server program knows nothing about the loss.']], answer: 1 }
    ],
      hint: '<code>curl -w "total %{time_total}\\n" http://10.0.0.80/</code> prints the time.',
      solution: `@anna
curl -w "total %{time_total}\\n" http://10.0.0.80/
@lose srv:eth0
@anna
curl -w "total %{time_total}\\n" http://10.0.0.80/`
    },
    {
      id: 'reliable-3',
      title: 'What do you conclude from it?',
      instructions: `<p>In a capture, you see many retransmissions, almost all "sent again after three duplicate ACKs". The transfer still takes twice as long as usual. What is the most likely reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'DNS is slow', why: 'The name is only looked up once, before the connection.' },
      { text: 'The server is overloaded', why: 'Then the answers would come late, but nothing would be repeated.' },
      { text: 'Somewhere on the way, single packets get lost, for example on a bad cable or in a full queue', why: 'The connection itself is alive. Now find the place: look at the error counters of the ports.' },
      { text: 'The firewall blocks the port', why: 'Then not even the handshake would work.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What are three duplicate ACKs a sign of?', options: ['The connection is over', 'The receiver is full', 'One piece is missing, but later ones have arrived', 'The packets are too large'], answer: 2, explain: 'So the way still works, and the sender repeats the missing piece at once.' },
    { q: 'What does SACK add to a normal ACK?', options: ['A password', 'Which blocks after the hole have already arrived', 'The speed of the receiver', 'A second connection'], answer: 1, explain: 'So nothing is sent twice for nothing.' },
    { q: 'Who sorts packets that arrived in the wrong order?', options: ['The router', 'The program, for example the browser', 'TCP on the receiving computer', 'Nobody, the data is broken then'], answer: 2, explain: 'The program only gets a clean stream.' }
  ],
  project:
  {
    id: 'reliable-p',
    title: 'Find the bad cable',
    instructions: `<p>From Anna's laptop to the server, everything is slow. Between them there are three cables, and <b>one</b> of them damages packets.</p>
<ol><li>Measure with <code>iperf3 -c 10.0.2.80 -t 3</code>. Look at the column <b>Retr</b>: that is what was sent again.</li><li>Look at the counters of the ports: <code>show interfaces</code> on SW1 and on R1. A cable is bad where <b>CRC errors</b> go up.</li><li>Click on this cable, choose <b>Remove</b>, and lay a new one with <b>Cable</b> between the same ports.</li><li>Measure again.</li></ol>`,
    kind: 'net',
    net: `laptop anna 8,50 ip=10.0.1.11/24 gw=10.0.1.1 label=Anna
switch sw1 36,50 host=SW1
router r1 64,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 host=R1
server srv 92,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Server
anna -- sw1:g0/1 ms=2
sw1:g0/8 -- r1:g0/0 ms=2 loss=0.03 rate=100
r1:g0/1 -- srv ms=2`,
    more: {srv: { serve: { iperf: true } }},
    open: 'anna',
    h: 240,
    capture: false,
    tools: {"cable":true},
    goals: [
    { t: 'You have measured losses', f: function (n, h) { return (h.saw('anna', /[1-9]\d*\s+sender/)); } },
    { t: 'The bad cable has been replaced', f: function (n, h) { return (h.linked('sw1', 'r1') && !n.links.some((l) => l.loss > 0)); } },
    { t: 'A new test without anything sent again because of damage', f: function (n, h) { return (n.lines.filter((l) => l.dev === 'anna' && /sender/.test(l.out)).some((l, i, a) => i > 0 && +/([\d.]+) Mbits\/sec\s+\d+\s+sender/.exec(l.out)[1] > 2 * +/([\d.]+) Mbits\/sec\s+\d+\s+sender/.exec(a[0].out)[1])); } }
  ],
    hint: 'The side that <b>receives</b> damaged frames counts the CRC errors. Look at <code>show interfaces g0/0</code> on R1.',
    solution: `@anna
iperf3 -c 10.0.2.80 -t 3
@r1
show interfaces g0/0
show interfaces g0/1
@unwire sw1:g0/8
@wire sw1:g0/8 r1:g0/0 ms=2 rate=100
@wait 35
@anna
iperf3 -c 10.0.2.80 -t 3`
  }
});

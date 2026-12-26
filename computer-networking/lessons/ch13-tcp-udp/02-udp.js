window.LESSONS.push({
  id: 'udp',
  title: 'UDP',
  summary: 'What it leaves out, and who wants that.',
  sections: [
    {
      heading: 'Just send it',
      html: `
<p><b>UDP</b> (User Datagram Protocol) is the simplest way to send something. It adds only what IP is missing: the ports, a length and a checksum. That makes 8 bytes.</p>
<p>UDP does <b>not</b> do this:</p>
<ul><li>It doesn't open a connection. The first packet already carries contents.</li><li>It doesn't check whether anything arrives.</li><li>It doesn't sort packets that have overtaken each other.</li><li>It doesn't slow down if the line is full.</li></ul>
<p>A single message is called a <b>datagram</b>. It arrives whole or not at all.</p>
`
    },
    {
      heading: 'Who wants something like this?',
      html: `
<p>It sounds bad, but it is exactly right for some:</p>
<ul><li><b>Short questions:</b> DNS, DHCP, NTP. Opening a connection first would take longer than the question itself. If no answer comes, you simply ask again.</li><li><b>Live sound and pictures:</b> in a call, a packet that arrives late is worthless. It is better to skip it than to wait for it.</li><li><b>Games:</b> only the newest position counts.</li><li><b>Programs that do it better themselves:</b> QUIC, the transport under HTTP/3, builds its own rules on top of UDP. That is the next chapter.</li></ul>
`,
      tip: 'Whoever builds on UDP has to do the rest themselves: notice losses, and slow down when the line is full. A program that doesn\'t do this can take the whole line for itself.'
    }
  ],
  exercises: [
    {
      id: 'udp-1',
      title: 'A stream that never slows down',
      instructions: `<p>The line between the router and the server can carry <b>20 Mbit/s</b>. Anna sends datagrams with <code>iperf3 -u</code>, first with 10 Mbit/s, then with 30. Look at the last line each time: <code>Lost/Total Datagrams</code>.</p>`,
      kind: 'net',
      net: `laptop anna 10,50 ip=10.0.1.11/24 gw=10.0.1.1 label=Anna
router r1 48,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 label=Router
server srv 88,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- srv rate=20 ms=10 queue=60`,
      more: {srv: { serve: { iperf: true } }},
      open: 'anna',
      h: 220,
      capture: false,
      goals: [
      { t: 'Send with 10 Mbit/s: nothing gets lost', f: function (n, h) { return (h.ran('anna', /iperf3 .*-u/) && h.saw('anna', / 0\/\d+ \(0%\)/)); } },
      { t: 'Send with 30 Mbit/s: about a third gets lost', f: function (n, h) { return (h.saw('anna', /\((2[5-9]|3\d)(\.\d)?%\)/)); } }
    ],
      ask: [
      { q: 'What did the sender do when packets got lost?', options: [['It slowed down', 'Look at the lines for each second: always the same rate.'], ['Nothing. It doesn\'t even know about it', 'Only the receiver has counted. iperf3 asks it at the end.'], ['It sent the lost ones again', 'That would be TCP.']], answer: 1 }
    ],
      hint: '<code>iperf3 -c 10.0.2.80 -u -b 10M -t 3</code>, and then the same with <code>-b 30M</code>.',
      solution: `@anna
iperf3 -c 10.0.2.80 -u -b 10M -t 3
iperf3 -c 10.0.2.80 -u -b 30M -t 3`
    },
    {
      id: 'udp-2',
      title: 'UDP or TCP?',
      instructions: `<p>Which one fits better?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['UDP', 'TCP'],
      items: [
      { text: 'The voice in a phone call', bucket: 'UDP', why: 'Late sound is useless.' },
      { text: 'Downloading an invoice as a PDF', bucket: 'TCP', why: 'Every byte has to be right.' },
      { text: 'Asking a DNS server for an address', bucket: 'UDP', why: 'One question, one answer.' },
      { text: 'A command line on another computer', bucket: 'TCP', why: 'No letter may be missing or swapped.' },
      { text: 'Asking for the time', bucket: 'UDP', why: 'Small, and an old answer would be wrong.' },
      { text: 'Sending a mail', bucket: 'TCP', why: 'It has to arrive complete.' },
      { text: 'The position of a player, 60 times a second', bucket: 'UDP', why: 'The next one comes right away.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does UDP add to IP?', options: ['Ports, a length and a checksum', 'Acknowledgements and an order', 'Encryption', 'A connection'], answer: 0, explain: '8 bytes, nothing more.' },
    { q: 'A packet with 20 milliseconds of voice gets lost. What does a phone program do?', options: ['It asks for it again and waits', 'It hangs up', 'It skips it and fills the gap', 'It starts the call again'], answer: 2, explain: 'Asking again would take longer than the sound is worth.' },
    { q: 'A program sends UDP faster than the line can carry it. What happens?', options: ['UDP slows it down', 'The router tells the program to stop', 'The queue in front of the line fills up, and the rest is thrown away', 'The line gets faster'], answer: 2, explain: 'And everybody else on this line suffers too.' }
  ],
  project:
  {
    id: 'udp-p',
    title: 'How much camera fits through?',
    instructions: `<p>Ben wants to send the picture of the workshop camera to the shop, over a slower line. The camera sends UDP and can be set to any rate. Find out by trying <b>the highest rate in whole Mbit/s at which nothing gets lost</b>. Test 3 seconds each time.</p>
<p>Then write the result into the file on Ben's computer: <code>echo 5M &gt; camera.txt</code> (with your number instead of 5).</p>`,
    kind: 'net',
    net: `laptop ben 10,50 ip=10.0.1.12/24 gw=10.0.1.1 label=Ben
router r1 48,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 label=Router
server shop 88,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Shop
ben -- r1:g0/0
r1:g0/1 -- shop rate=9.4 ms=8 queue=5`,
    more: {shop: { serve: { iperf: true } }},
    open: 'ben',
    h: 220,
    capture: false,
    goals: [
    { t: 'A test in which nothing gets lost', f: function (n, h) { return (h.saw('ben', / 0\/\d+ \(0%\)/)); } },
    { t: 'A test with losses, so that you know the limit', f: function (n, h) { return (h.saw('ben', / [1-9]\d*\/\d+ \(\d/)); } },
    { t: 'The right rate is in camera.txt', f: function (n, h) { return (/^\s*9M\s*$/.test(h.dev('ben').files['camera.txt'] || '')); } }
  ],
    hint: 'Go up in steps: 5M, 10M, then in between. The headers need some space too, so the limit is a little below the speed of the line.',
    solution: `@ben
iperf3 -c 10.0.2.80 -u -b 5M -t 3
iperf3 -c 10.0.2.80 -u -b 10M -t 3
iperf3 -c 10.0.2.80 -u -b 9M -t 3
echo 9M > camera.txt`
  }
});

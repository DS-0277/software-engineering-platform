window.LESSONS.push({
  id: 'packets',
  title: 'Packets, not phone calls',
  summary: 'Why messages are cut into packets, how many users share one line, and why packets get lost.',
  sections: [
    {
      heading: 'A big message becomes many small ones',
      html: `
<p>When Anna sends a photo of 3 MB, it doesn't travel in one piece. Her computer cuts it into about 2,000 <b>packets</b> of at most 1,500 bytes. Each packet carries the address of the receiver and finds its own way. At the other end the pieces are put together again.</p>
<p>This has three advantages:</p>
<ul><li><b>Sharing.</b> Packets of many people take turns on one line.</li><li><b>Repair.</b> If one piece gets lost, only this piece is sent again, not the whole photo.</li><li><b>Detours.</b> If a line breaks, the next packets can take another way.</li></ul>
`
    },
    {
      heading: 'Queues and loss',
      html: `
<p>A router can receive from many cables at once, but each cable can only send one packet at a time. What can't leave immediately waits in a <b>queue</b>. A queue is just memory, and it has an end. When it is full, the router throws the next packet away.</p>
<p>This is not an error, it is how the internet works. IP, the protocol that carries packets, promises <b>best effort</b>: it tries, but it guarantees nothing. A packet may arrive late, twice, in another order, or not at all.</p>
<p>Who repairs it? The two computers at the ends. You will see in Chapter 13 how TCP numbers every byte and repeats what got lost. The network in the middle stays simple and fast.</p>
`
    },
    {
      heading: 'Why not reserve a line?',
      html: `
<p>The old telephone network reserved a line for each call. The quality was always the same, but a silent call took as much as a loud one. Computers are silent most of the time: you load a page in one second and then read for a minute. Sharing uses the line far better.</p>
<p>The price is that you never know exactly how much you will get. When many people send at the same moment, everybody becomes slower. Lesson 22.5 shows how networks give some packets a better place in the queue.</p>
`
    }
  ],
  exercises: [
    {
      id: 'packets-1',
      title: 'Lose a packet on purpose',
      instructions: `<p>The cable between the two offices is bad: it loses about one packet in five. Send 20 packets from Anna to Ben and read the summary at the end.</p>
<p>Use <code>ping -c 20 192.168.1.11</code>. Look at the numbers after <code>icmp_seq</code>: where is a gap?</p>`,
      kind: 'net',
      net: `pc anna 12,50 ip=192.168.1.10/24
plain s1 36,50 label="Shop switch"
plain s2 64,50 label="Workshop switch"
pc ben 88,50 ip=192.168.1.11/24
anna -- s1
s1 -- s2 loss=0.12 ms=4
ben -- s2`,
      open: 'anna',
      h: 260,
      cap: 'anna',
      seed: 4,
      goals: [
      { t: 'Anna has sent at least 20 packets', f: function (n, h) { return (h.saw('anna', /\b[2-9]\d packets transmitted/)); } },
      { t: 'The summary shows that some were lost, but not all', f: function (n, h) { return (h.saw('anna', /[2-9]\d packets transmitted, (?!0 )\d+ received,.* (?!0%|100%)\d+(\.\d+)?% packet loss/)); } }
    ],
      hint: 'The option <code>-c 20</code> sends 20 packets and then stops. Type <code>ping -c 20 192.168.1.11</code>.',
      solution: `@anna
ping -c 20 192.168.1.11`
    },
    {
      id: 'packets-2',
      title: 'What happened to the packet?',
      instructions: `<p>A router has room for 100 packets in its queue. It holds 100, and another one arrives. What does it do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It stores the packet on a disk until the queue is shorter', why: 'Queues are fast memory. A late packet is often worth nothing, for example in a phone call.' },
      { text: 'It sends the packet back to where it came from', why: 'Routers don\'t return packets. That would only add more traffic.' },
      { text: 'It drops the packet and goes on with its work', why: 'The receiver, or rather the sender, must notice the gap itself.' },
      { text: 'It asks the sender to wait and keeps the packet in the cable', why: 'A cable can\'t hold packets for later. A signal is there once, and then it is gone.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why are big messages cut into packets?', options: ['Because computers can\'t store more than 1,500 bytes', 'So that many users can share a line, and a lost piece can be repeated alone', 'To encrypt them', 'Because each packet pays its own fee'], answer: 1, explain: 'Small pieces take turns on the line, and only the missing one has to be sent again.' },
    { q: 'A router drops a packet because its queue is full. Who makes sure that the data arrives in the end?', options: ['The router sends it later', 'The cable repeats it', 'The computers at both ends, if their protocol cares about it', 'The internet provider\'s support team'], answer: 2, explain: 'The network does its best and nothing more. TCP repeats lost data, UDP doesn\'t.' },
    { q: 'What does "best effort" mean?', options: ['Packets always arrive, but sometimes slowly', 'The network tries to deliver, but guarantees nothing', 'The fastest line is chosen for every packet', 'Important customers are served first'], answer: 1, explain: 'Late, twice, in another order or never: all of this is allowed.' }
  ],
  project:
  {
    id: 'packets-p',
    title: 'Who pays for a crowded line?',
    instructions: `<p>The shop has a slow line to the workshop: only 2 Mbit/s. Measure what a crowd does to the waiting time.</p>
<ol><li>From Anna, send 10 pings to Ben (<code>192.168.1.11</code>) and note the average time in the last line.</li><li>On Cleo's computer, start a transfer to Ben's: <code>iperf3 -c 192.168.1.11 -t 20</code>. Let it run.</li><li>While it runs, send 10 pings from Anna again. Compare the times.</li></ol>`,
    kind: 'net',
    net: `pc anna 12,22 ip=192.168.1.10/24
pc cleo 12,78 ip=192.168.1.12/24
plain s1 38,50 label="Shop switch"
plain s2 66,50 label="Workshop switch"
server ben 90,50 ip=192.168.1.11/24
anna -- s1
cleo -- s1
s1 -- s2 rate=2 ms=5 queue=60
ben -- s2`,
    more: {ben: { serve: { iperf: true } }},
    open: 'anna',
    h: 300,
    cap: 'anna',
    goals: [
    { t: 'Anna measured the quiet line', f: function (n, h) { return ((n.lines || []).some((l) => l.dev === 'anna' && /rtt min.*\/(\d+)\./.test(l.out) && +/= [\d.]+\/([\d.]+)/.exec(l.out)[1] < 40)); } },
    { t: 'Cleo sent a lot of data at the same time', f: function (n, h) { return (h.ran('cleo', /iperf3 .*192\.168\.1\.11/)); } },
    { t: 'Anna measured the crowded line, and the average was over 60 ms', f: function (n, h) { return ((n.lines || []).some((l) => l.dev === 'anna' && /rtt min/.test(l.out) && +/= [\d.]+\/([\d.]+)/.exec(l.out)[1] > 60)); } }
  ],
    hint: 'Each computer has its own console. Start <code>iperf3</code> on Cleo, click Anna, and ping before the 20 seconds are over.',
    solution: `@anna
ping -c 10 192.168.1.11
@cleo
iperf3 -c 192.168.1.11 -t 20 &
@anna
ping -c 10 192.168.1.11`
  }
});

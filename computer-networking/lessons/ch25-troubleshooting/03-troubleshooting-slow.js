window.LESSONS.push({
  id: 'troubleshooting-slow',
  title: '"It\'s slow"',
  summary: 'Loss, distance, a thin line or a tired server. Four causes with four different signs.',
  sections: [
    {
      heading: 'The most difficult of all complaints',
      html: `
<p>"It doesn't work" is easy: you look for the station where it stops. "It's slow" is harder, because everything works, only not well. The first step is always the same: <b>make a number out of it.</b> How many seconds? How many megabits? And how much is it normally?</p>
<p>That last question is the reason for a <b>baseline</b>: measurements from a good day. 40 ms to the harbour, is that slow? If it is always 12 ms, yes. If it is always 41, no.</p>
`
    },
    {
      heading: 'Four suspects',
      html: `
<ul><li><b>Loss.</b> TCP takes every loss as a sign of a traffic jam and slows down. Even 1% on a long way costs most of the speed. Sign: <code>Retr</code> in iperf3 is above 0, <code>mtr</code> shows loss up to the end.</li><li><b>Distance.</b> TCP may only send one window per round trip. With a small window and a long way, the line is nearly empty most of the time. Sign: no loss, constant speed, and <code>window ÷ round trip</code> gives exactly this speed.</li><li><b>A thin line, or a full one.</b> Sign: the speed is near a familiar number, such as 9.4 Mbit/s of 10. While you measure, the ping climbs: the queue is filling up.</li><li><b>Not the network at all.</b> The server thinks for two seconds, or the name server does. Sign: <code>ping</code> and the TCP connection are quick, the first byte is late.</li></ul>
`,
      examples: [
        { caption: 'How much fits through? Speed = window ÷ round trip', noRun: true, lang: 'text', code: `64 KB window, 180 ms round trip:
64 x 1024 x 8 bits / 0.18 s = 2.9 Mbit/s, no matter how thick the line is` }
      ]
    },
    {
      heading: 'The way itself can be slow',
      html: `
<p>Sometimes packets make a detour. A route points to the backup line, or somebody has raised a cost. Everything works, but through a thin line and via three more stations. That's why the list of stations belongs into your baseline: "to the harbour: r1, r3, 12 ms".</p>
`,
      tip: 'Measure with one connection and with eight (<code>iperf3 -P 8</code>). If eight together are much faster than one, the line isn\'t full: the single connection is held back, by loss or by its window.'
    }
  ],
  exercises: [
    {
      id: 'troubleshooting-slow-1',
      title: 'Three slow transfers',
      instructions: `<p>Every night, copies go to three servers: <code>red</code>, <code>blue</code> and <code>green</code>. All three are too slow, each for another reason. Measure with <code>iperf3 -c NAME -t 5</code> and <code>ping</code>, and decide.</p>`,
      kind: 'net',
      net: `laptop anna 8,45 ip=10.1.0.100/24 gw=10.1.0.1 os=linux label="Anna"
router r1 32,45 g0/0=10.1.0.1/24 g0/1=10.2.0.1/24 g0/2=10.3.0.1/24 g0/3=10.4.0.1/24 count=4 label="r1"
server red 72,14 ip=10.2.0.80/24 gw=10.2.0.1 label="red"
server blue 88,45 ip=10.3.0.80/24 gw=10.3.0.1 label="blue"
server green 72,76 ip=10.4.0.80/24 gw=10.4.0.1 label="green"
anna -- r1:g0/0
r1:g0/1 -- red ms=20 loss=0.02 rate=100
r1:g0/2 -- blue ms=5 rate=8 queue=60
r1:g0/3 -- green ms=90 rate=100`,
      more: {anna:{hosts:{red:'10.2.0.80',blue:'10.3.0.80',green:'10.4.0.80'}}, red:{serve:{iperf:{}}}, blue:{serve:{iperf:{}}}, green:{serve:{iperf:{}},sys:{'net.ipv4.tcp_wmem':'4096 16384 65536','net.ipv4.tcp_rmem':'4096 65536 65536'}}},
      open: 'anna',
      h: 270,
      cap: false,
      goals: [
      { t: 'You measured all three with iperf3', f: function (n, h) { return (['red|10\\.2\\.0\\.80', 'blue|10\\.3\\.0\\.80', 'green|10\\.4\\.0\\.80'].every(function (x) { return h.ran('anna', new RegExp('iperf3 .*(' + x + ')')); })); } },
      { t: 'And the round trip to at least two of them', f: function (n, h) { return (['red|10\\.2\\.0\\.80', 'blue|10\\.3\\.0\\.80', 'green|10\\.4\\.0\\.80'].filter(function (x) { return h.ran('anna', new RegExp('(ping|mtr) .*(' + x + ')')); }).length > 1); } }
    ],
      ask: [
      { q: 'What slows down red?', options: [['A thin line', 'Then the speed would be constant, close to the limit.'], ['Its window is too small', 'Then there would be no repetitions.'], ['Lost packets', 'The column Retr counts what had to be sent again, and the speed goes up and down.']], answer: 2 },
      { q: 'blue?', options: [['The line can\'t carry more', '7.6 of 8 Mbit/s: it is full. Only a thicker line helps, or sending less.'], ['The distance', 'The round trip is short.'], ['Lost packets on a bad cable', 'Only at the very beginning, when the queue overflows. After that, the speed is constant and always just below 8 Mbit/s.']], answer: 0 },
      { q: 'green?', options: [['Lost packets', 'No repetitions at all.'], ['The line is too thin', 'It could carry 100 Mbit/s.'], ['The distance, together with a small window', '64 KB per 180 ms: that\'s about 3 Mbit/s. A larger window on the server helps.']], answer: 2 }
    ],
      hint: 'Look at <code>Retr</code> and at whether the speed stays the same. Then calculate window ÷ round trip for green.',
      solution: `@anna
ping -c 3 red
iperf3 -c red -t 5
ping -c 3 blue
iperf3 -c blue -t 5
ping -c 3 green
iperf3 -c green -t 5`
    },
    {
      id: 'troubleshooting-slow-2',
      title: 'The long way round',
      instructions: `<p>"Since yesterday evening, the harbour is slow. Nothing is broken, everything is just sluggish." There are two lines to the harbour: fibre from r1 directly to r3 (2 ms), and an old mobile line via r2 as a reserve.</p>
<p>In the baseline it says: "anna to till: 2 hops in between, 4 ms".</p>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=10.1.0.100/24 gw=10.1.0.1 os=linux label="Anna"
router r1 30,50 g0/0=10.1.0.1/24 g0/1=10.9.1.1/30 g0/2=10.9.2.1/30 count=3 label="r1"
router r2 50,14 g0/0=10.9.2.2/30 g0/1=10.9.3.1/30 label="r2 (mobile)"
router r3 70,50 g0/0=10.4.0.1/24 g0/1=10.9.1.2/30 g0/2=10.9.3.2/30 count=3 label="r3 (harbour)"
machine till 92,50 ip=10.4.0.50/24 gw=10.4.0.1 label="Till"
anna -- r1:g0/0
r1:g0/1 -- r3:g0/1 ms=2 kind=fibre
r1:g0/2 -- r2:g0/0 ms=35 rate=5
r2:g0/1 -- r3:g0/2 ms=35 rate=5
r3:g0/0 -- till
config r1
 router ospf 1
  network 10.0.0.0 0.255.255.255 area 0
 interface g0/1
  ip ospf cost 1000
 interface g0/2
  ip ospf cost 100
end
config r2
 router ospf 1
  network 10.0.0.0 0.255.255.255 area 0
 interface g0/0
  ip ospf cost 100
 interface g0/1
  ip ospf cost 100
end
config r3
 router ospf 1
  network 10.0.0.0 0.255.255.255 area 0
 interface g0/1
  ip ospf cost 1
 interface g0/2
  ip ospf cost 100
end`,
      open: 'anna',
      h: 260,
      cap: false,
      warm: 60000,
      goals: [
      { t: 'You looked at the way', f: function (n, h) { return (h.ran('anna', /traceroute|mtr|tracepath/)); } },
      { t: 'The packets take the fibre again', f: function (n, h) { return (h.path('anna', '10.4.0.50').length === 3 && !h.path('anna', '10.4.0.50').some(function (x) { return /10\.9\.2\./.test(x); })); } },
      { t: 'The mobile line is still there as a reserve', f: function (n, h) { return (/10\.9\.2\.2/.test(h.show('r1', 'show ip ospf neighbor'))); }, keep: true }
    ],
      ask: [
      { q: 'Why did nobody get an error message?', options: [['Because everything worked. OSPF did exactly what its costs said', 'A wrong number isn\'t an error for a router. Only the comparison with the baseline shows it.'], ['Because the monitoring was switched off', 'No port was down. It would have had nothing to report.'], ['Because the fibre is broken, and the reserve took over', 'The fibre is fine. r1 just doesn\'t like it any more.']], answer: 0 }
    ],
      hint: '<code>mtr -r -n -c 5 10.4.0.50</code> shows an additional hop. Then on r1: <code>show ip ospf interface brief</code>. Which cost is out of line?',
      solution: `@anna
mtr -r -n -c 5 10.4.0.50
@r1
show ip ospf interface brief
configure terminal
interface g0/1
no ip ospf cost
end
write
@wait 15
@anna
mtr -r -n -c 5 10.4.0.50`
    },
    {
      id: 'troubleshooting-slow-3',
      title: 'What does the sign point to?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Loss', 'Distance and window', 'Full line', 'Server'],
      items: [
      { text: 'iperf3 shows 212 under Retr, the speed goes up and down', bucket: 'Loss', why: 'Something had to be sent again and again.' },
      { text: 'mtr: 3% from hop 5 up to the end', bucket: 'Loss', why: 'Real loss, it goes on to the destination.' },
      { text: 'Constantly 2.9 Mbit/s, no repetitions, 180 ms', bucket: 'Distance and window', why: '64 KB ÷ 0.18 s.' },
      { text: 'Eight connections together are eight times as fast as one', bucket: 'Distance and window', why: 'The line has room, the single one is held back.' },
      { text: '94 Mbit/s of 100, and during the test the ping climbs from 3 to 160 ms', bucket: 'Full line', why: 'The queue in front of the line is full.' },
      { text: 'The connection stands after 9 ms, the first byte comes after 3 s', bucket: 'Server', why: 'The network was done long ago.' }
    ]
    }
  ],
  quiz: [
    { q: 'One TCP connection reaches 3 Mbit/s on a line with 1 Gbit/s. No losses, round trip 200 ms. What is the most likely reason?', options: ['The cable is bad', 'The window is too small for this distance', 'The line is full', 'The DNS server is slow'], answer: 1, explain: 'About 75 KB per round trip: that\'s a window that was never enlarged.' },
    { q: 'What is a baseline good for?', options: ['It shows what is normal, so that you can recognise what isn\'t', 'It makes the network faster', 'It replaces the monitoring', 'It is only needed for bills'], answer: 0, explain: '"40 ms" means nothing unless you know that it\'s 12 ms on other days.' },
    { q: 'During a download the ping climbs from 5 ms to 300 ms. What is happening?', options: ['The server is far away', 'The DNS cache is empty', 'A queue in front of a full line fills up, and the ping has to wait in it', 'The router is broken'], answer: 2, explain: 'It\'s called bufferbloat. A smaller queue or quality of service helps.' },
    { q: 'TCP connection after 8 ms, first byte after 4 seconds. Whose fault is it?', options: ['The provider\'s', 'The program on the server, or something it is waiting for', 'The switch', 'The cable'], answer: 1, explain: 'The network has done its work in 8 ms.' }
  ],
  project:
  {
    id: 'troubleshooting-slow-p',
    title: 'Ten times too slow',
    instructions: `<p>"Copying a film from the office server takes forever. It used to take one minute, now it takes ten." Anna has measured: 9 Mbit/s, on a network with 100.</p>
<p>Find the place, repair it, and measure again. Everything hangs on sw1.</p>`,
    kind: 'net',
    net: `laptop anna 12,50 ip=10.1.0.100/24 os=linux label="Anna"
laptop ben 46,86 ip=10.1.0.101/24 os=linux label="Ben"
switch sw1 46,42 label="sw1"
server files 84,50 ip=10.1.0.20/24 label="Files"
anna -- sw1:g0/1 rate=100
ben -- sw1:g0/2 rate=100
sw1:g0/3 -- files rate=100
config sw1
 interface g0/1
  description Anna
 interface g0/2
  description Ben
 interface g0/3
  description Files
  speed 10
end`,
    more: {files:{serve:{iperf:{}}}},
    open: 'anna',
    h: 250,
    cap: false,
    goals: [
    { t: 'You measured before', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /iperf3 .*10\.1\.0\.20/.test(l.line) && /[1-9](\.\d+)? Mbits\/sec/.test(l.out); })); } },
    { t: 'The port of the server isn\'t tied down any more', f: function (n, h) { return (!/speed 10\b/.test(h.config('sw1'))); } },
    { t: 'More than 80 Mbit/s', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /([\d.]+) Mbits\/sec\s+\d*\s*(sender|receiver)/.exec(l.out); return !l.before && /iperf3 .*10\.1\.0\.20/.test(l.line) && m && +m[1] > 80; })); } }
  ],
    hint: 'Is it Anna or the server? Measure from Ben as well. If both are slow, look at what they share: <code>show interfaces status</code>.',
    solution: `@anna
iperf3 -c 10.1.0.20 -t 3
@ben
iperf3 -c 10.1.0.20 -t 3
@sw1
show interfaces status
configure terminal
interface g0/3
speed auto
end
write
@wait 35
@anna
iperf3 -c 10.1.0.20 -t 3`
  }
});

window.LESSONS.push({
  id: 'satellite-networks',
  title: 'Satellites and faraway places',
  summary: 'High and low orbits, why physics decides about delay, and how to use a line whose other end is moving.',
  sections: [
    {
      heading: 'A boat outside the harbour',
      html: `
<p>Anna's friends take chairs to an island by boat. An hour after leaving, the last mast is gone. What remains is the sky.</p>
<p>Satellites solve what cables can't: ships, planes, deserts, and places after an earthquake. But not all satellites are the same. The most important thing about them is <b>how high</b> they fly.</p>
`
    },
    {
      heading: 'Physics decides',
      html: `
<p>A radio wave travels at 300,000 kilometres a second. That is as fast as anything can be. A <b>geostationary</b> satellite (GEO) hangs at a height of 35,786 kilometres, because only there it circles exactly as fast as the earth turns, and seems to stand still. Up and down, question and answer: four times that distance, and almost half a second is gone, before any computer has done anything.</p>
<div class="tbl"><table><tr><th>Orbit</th><th>Height</th><th>Answer time in practice</th><th>Example</th></tr><tr><td>GEO</td><td>35,786 km</td><td>600 to 800 ms</td><td>Television, older satellite internet</td></tr><tr><td>MEO</td><td>about 8,000 km</td><td>around 150 ms</td><td>O3b mPOWER, for ships and islands. GPS is higher, at 20,200 km</td></tr><tr><td>LEO</td><td>500 to 1,200 km</td><td>25 to 60 ms</td><td>Starlink, OneWeb, Amazon Leo (formerly Kuiper)</td></tr></table></div>
<p>Low satellites pay for it with movement: they circle the earth in about 95 minutes and are gone over the horizon within minutes. So you need <b>very many</b>. In spring 2026, Starlink alone had over 10,000. Your antenna changes to another one again and again, and it steers its beam electronically, without a motor.</p>
`
    },
    {
      heading: 'Lasers from satellite to satellite',
      html: `
<p>Many new satellites send light to their neighbours. That way, a ship in the middle of the ocean is connected, although there is no ground station anywhere near. And there is a surprise: in empty space, light is about <b>half as fast again</b> as in glass fibre. Over very long distances, the way through the sky can be quicker than the cable on the sea floor.</p>
<p><b>Straight to the phone</b>: satellites with very large antennas act as masts, and ordinary phones can reach them. For messages and emergency calls it works in many countries. Don't expect a video evening from it: one satellite serves an area as large as a country.</p>
`
    },
    {
      heading: 'How to live with a long line',
      html: `
<p>Delay can't be repaired, only avoided:</p>
<ul><li><b>Fewer round trips.</b> HTTP/3 instead of HTTP/1.1, one large request instead of twenty small ones, a cache on board.</li><li><b>Large windows.</b> You know it from chapter 8: a sender may only have so much on the way. At 600 ms, a small window leaves the line almost empty.</li><li><b>Brakes that understand loss.</b> On a radio line, packets get lost although nothing is full. CUBIC slows down each time. BBR measures instead.</li><li><b>Rain and trees.</b> Water swallows radio waves. The antenna needs a free view of the sky.</li></ul>
`
    },
    {
      heading: 'A bad line for practice: tc netem',
      html: `
<p>You don't need a satellite to test how your program behaves. Every Linux can <b>pretend</b>:</p>
<p>The first line delays everything that leaves by <code>eth0</code>. The second one adds jitter, loss and a limit. The last one makes it good again. Every program that is to be used outside the office should be tried like this once.</p>
`,
      examples: [
        { caption: 'A geostationary line on your own computer', noRun: true, lang: 'bash', code: `sudo tc qdisc add dev eth0 root netem delay 600ms
sudo tc qdisc add dev eth0 root netem delay 40ms 10ms loss 1% rate 50mbit
sudo tc qdisc del dev eth0 root` }
      ]
    }
  ],
  exercises: [
    {
      id: 'satellite-networks-1',
      title: 'A satellite for the desk',
      instructions: `<p><code>boat</code> and <code>office</code> are connected by a short cable. Pretend that there is a geostationary satellite in between: delay what leaves <code>boat</code> by <b>600 ms</b>. Measure before and after, once with <code>ping</code> and once with the download of a page: <code>curl -s -o /dev/null -w "%{time_total}\\n" http://10.0.0.80/</code></p>
<p>Then calculate: how many round trips did the page need?</p>`,
      kind: 'net',
      net: `server boat 20,45 ip=10.0.0.10/24 label="boat"
server office 80,45 ip=10.0.0.80/24 label="office"
boat -- office`,
      more: {office:{serve:{http:{pages:{'/':'<h1>Weather: wind 4, waves 1 m</h1>\n'}}}}},
      open: 'boat',
      h: 200,
      cap: 'boat',
      goals: [
      { t: 'A ping takes about 600 ms', f: function (n, h) { return (/time=6\d\d/.test(h.py('boat', 'ping -c 2 10.0.0.80').out)); } },
      { t: 'You have measured the page on the slow line', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'boat' && /curl/.test(l.line) && /\b1\.[2-9]\d*/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Why does the page take twice as long as the ping?', options: [['Because it is delayed in both directions', 'Only what leaves boat is delayed, in both cases.'], ['Because the page is twice as large as the ping', 'The size hardly matters on this fast cable.'], ['One round trip for the TCP handshake, one for question and answer', 'With HTTPS there would be at least one more. HTTP/3 (QUIC) combines the handshakes.']], answer: 2 }
    ],
      hint: '<code>sudo tc qdisc add dev eth0 root netem delay 600ms</code>',
      solution: `@boat
ping -c 2 10.0.0.80
curl -s -o /dev/null -w "%{time_total}\\n" http://10.0.0.80/
sudo tc qdisc add dev eth0 root netem delay 600ms
tc qdisc show dev eth0
ping -c 2 10.0.0.80
curl -s -o /dev/null -w "%{time_total}\\n" http://10.0.0.80/`
    }
  ],
  quiz: [
    { q: 'Why does a geostationary satellite always need about half a second for question and answer?', options: ['Its computer is slow', 'Rain slows the waves down', 'The signal covers four times almost 36,000 km, and can\'t be faster than light', 'It has too many customers'], answer: 2, explain: 'No technology can change that, only a lower orbit.' },
    { q: 'Why do networks in a low orbit need thousands of satellites?', options: ['Each one sees only a small part of the earth and is gone after a few minutes', 'They break down every few days', 'Each customer needs an own satellite', 'They are smaller than a letter'], answer: 0, explain: 'In return, the way is so short that the answer takes only 25 to 60 ms.' },
    { q: 'What does <code>tc qdisc add dev eth0 root netem delay 100ms</code> do?', options: ['It measures the delay of eth0', 'It switches eth0 off for 100 ms', 'It limits the speed to 100 Mbit/s', 'It delays everything that leaves by eth0 by 100 ms'], answer: 3, explain: 'This is how to try out a program under bad conditions.' },
    { q: 'A web page loads twenty small files one after the other. At which place does it suffer most?', options: ['In the office, with 1 ms', 'On a ship with a geostationary satellite', 'At home on fibre', 'In the data centre'], answer: 1, explain: 'Twenty round trips of 600 ms each are twelve seconds, however fast the line is.' }
  ],
  project:
  {
    id: 'satellite-networks-p',
    title: 'The slow evening on the island',
    instructions: `<p>On the island, <code>island</code> sends the pictures of the day to the office, over a low satellite. The line can do <b>20 Mbit/s</b>, but the transfer only gets a fraction of it. Every now and then, a packet gets lost in the air, although nothing is full.</p>
<p>Measure with <code>iperf3 -c 10.0.0.80 -t 20</code>, and look at the column Retr. Then change the way in which <code>island</code> brakes: <code>sudo sysctl -w net.ipv4.tcp_congestion_control=bbr</code>, and measure again.</p>`,
    kind: 'net',
    net: `server island 20,45 ip=10.0.0.10/24 label="island"
server office 80,45 ip=10.0.0.80/24 label="office"
island -- office`,
    more: {island:{typed:['tc qdisc add dev eth0 root netem delay 40ms loss 1% rate 20mbit']},
office:{serve:{iperf:true}}},
    open: 'island',
    h: 200,
    capture: false,
    goals: [
    { t: 'You have measured with cubic', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'island' && /iperf3/.test(l.line) && /sender/.test(l.out) && /\b[0-9]\.\d+ Mbits\/sec +\d+ +sender/.test(l.out); })); } },
    { t: 'The island uses BBR', f: function (n, h) { return (/bbr/.test(h.show('island', 'sysctl net.ipv4.tcp_congestion_control'))); } },
    { t: 'The line is now used well', f: function (n, h) { return (+(/([\d.]+) Mbits\/sec +\d+ +sender/.exec(h.py('island', 'iperf3 -c 10.0.0.80 -t 15').out) || [])[1] > 12); } }
  ],
    ask: [
    { q: 'What does cubic misunderstand here?', options: [['It doesn\'t know the address of the satellite', 'It doesn\'t need it.'], ['It takes every lost packet for a jam, and slows down', 'On a cable that is nearly always right. In the air it isn\'t. BBR measures how much really arrives, and how long it takes.'], ['It believes that the office is switched off', 'Then the connection would break off.']], answer: 1 }
  ],
    solution: `@island
iperf3 -c 10.0.0.80 -t 20
sudo sysctl -w net.ipv4.tcp_congestion_control=bbr
iperf3 -c 10.0.0.80 -t 20`
  }
});

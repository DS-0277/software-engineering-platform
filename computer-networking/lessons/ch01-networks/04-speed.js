window.LESSONS.push({
  id: 'speed',
  title: 'Speed is four numbers',
  summary: 'Bandwidth, latency, jitter and loss, and which one hurts what.',
  sections: [
    {
      heading: '"The internet is slow"',
      html: `
<p>This sentence can mean four different things. Before you can repair anything, you must know which:</p>
<div class="tbl"><table><tr><th>Number</th><th>What it says</th><th>Unit</th><th>Picture</th></tr><tr><td><b>Bandwidth</b></td><td>How much fits through per second</td><td>Mbit/s, Gbit/s</td><td>The number of lanes on a road</td></tr><tr><td><b>Latency</b></td><td>How long one packet needs</td><td>ms</td><td>The length of the road</td></tr><tr><td><b>Jitter</b></td><td>How much the latency changes from packet to packet</td><td>ms</td><td>Traffic lights: sometimes green, sometimes red</td></tr><tr><td><b>Loss</b></td><td>Which part of the packets never arrives</td><td>%</td><td>Cars that break down on the way</td></tr></table></div>
<p>People buy bandwidth, but what they feel is often latency. We usually measure it there and back, and call it <b>round-trip time</b> or RTT.</p>
`
    },
    {
      heading: 'Light has a speed limit',
      html: `
<p>In glass, light travels about 200,000 km per second, or 200 km per millisecond. No amount of money makes it faster. From Phnom Penh to Frankfurt it is about 9,500 km in a straight line. That is 47 ms one way and 95 ms there and back, and real cables take detours, so you will measure 160 ms or more.</p>
<p>This gives you a quick check: if somebody promises 20 ms to a server on another continent, something is wrong. Either the server is not there, or a copy of it stands nearby.</p>
`
    },
    {
      heading: 'Bits and bytes',
      html: `
<p>Lines are sold in <b>bits</b> per second, files are measured in <b>bytes</b>. One byte has 8 bits. So a line of 100 Mbit/s carries at most 12.5 MB per second, and in practice about 11.5, because the headers of each packet take their share.</p>
<p>How long does a 250 MB file need on that line? 250 × 8 / 100 = 20 seconds. Always multiply by 8 first.</p>
<p><b>Throughput</b> is what really gets through. It is never more than the bandwidth, and often much less, when loss or a long way slow the connection down.</p>
`
    },
    {
      heading: 'Which app needs what?',
      html: `
<ul><li>A <b>download</b> needs bandwidth. It doesn't care about a delay of 200 ms.</li><li>A <b>game</b> needs low latency. It sends almost no data.</li><li>A <b>video call</b> needs a bit of everything, and suffers first from jitter and loss.</li><li>A <b>web page</b> needs many short questions and answers, so latency counts double and triple.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'speed-1',
      title: 'Measure instead of guessing',
      instructions: `<p>Two servers hold the same file. One stands in the next room, the other far away. Measure from Anna:</p>
<ol><li>The round-trip time to <code>192.168.1.80</code> and to <code>203.0.113.80</code>, with <code>ping -c 4</code>.</li><li>The throughput to both, with <code>iperf3 -c</code> and the address.</li></ol>`,
      kind: 'net',
      net: `pc anna 10,50 ip=192.168.1.10/24 gw=192.168.1.1
plain sw 32,50 label=Switch
server near 32,14 ip=192.168.1.80/24 gw=192.168.1.1 label="Near server"
router r1 56,50 host=R1
server far 88,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Far server"
anna -- sw
near -- sw
sw -- r1:g0/0
r1:g0/1 -- far ms=80 rate=50 kind=fibre
config r1
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
 interface g0/1
  ip address 203.0.113.1 255.255.255.0
  no shutdown
end`,
      more: {near: { serve: { iperf: true } }, far: { serve: { iperf: true } }},
      open: 'anna',
      h: 300,
      cap: 'anna',
      goals: [
      { t: 'You know the round-trip time to both servers', f: function (n, h) { return (h.saw('anna', /rtt min/) && h.saw('anna', /from 203\.0\.113\.80/) && h.saw('anna', /from 192\.168\.1\.80/)); } },
      { t: 'You measured the throughput to both', f: function (n, h) { return (h.ran('anna', /iperf3.*192\.168\.1\.80/) && h.ran('anna', /iperf3.*203\.0\.113\.80/) && h.saw('anna', /bits\/sec/)); } }
    ],
      hint: 'Four commands: two times <code>ping -c 4 ...</code> and two times <code>iperf3 -c ...</code>.',
      solution: `@anna
ping -c 4 192.168.1.80
ping -c 4 203.0.113.80
iperf3 -c 192.168.1.80 -t 3
iperf3 -c 203.0.113.80 -t 5`
    },
    {
      id: 'speed-2',
      title: 'The new line',
      instructions: `<p>Birch & Co. upgrades its internet line from 100 to 1,000 Mbit/s. Afterwards the staff say that calls with a customer in Australia still feel strange: people keep interrupting each other. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The distance is the same, so the latency is the same', why: 'Bandwidth makes the road wider, not shorter.' },
      { text: 'Video calls use only one lane of the line', why: 'A call needs a few Mbit/s. That was already there with the old line.' },
      { text: 'The switch in the office is full', why: 'Then local traffic would suffer too.' },
      { text: 'The provider has not switched on the new line yet', why: 'Possible, but this complaint has another cause, and it would be the same on any line.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How long does a file of 500 MB need at least on a line with 200 Mbit/s?', options: ['2.5 seconds', '4 seconds', '20 seconds', '100 seconds'], answer: 2, explain: '500 × 8 = 4,000 Mbit, and 4,000 / 200 = 20 seconds.' },
    { q: 'Which number can\'t be improved by paying for a bigger line?', options: ['Bandwidth', 'Latency caused by distance', 'Throughput of a download', 'The number of users at the same time'], answer: 1, explain: 'Light in glass needs 1 ms for every 200 km. Only a shorter way helps.' },
    { q: 'A video call stutters. Ping shows times of 20, 95, 22, 140 and 25 ms. What do you see?', options: ['High bandwidth', 'High jitter', 'High loss', 'A wrong address'], answer: 1, explain: 'All packets arrive, but the time changes a lot. The app can\'t play them evenly.' }
  ],
  project:
  {
    id: 'speed-p',
    title: 'Four complaints',
    instructions: `<p>Four people at Birch & Co. say that "the internet is slow". Write down for each which of the four numbers you suspect first, and how you would check it.</p>
<ol><li>Anna: "The backup of 40 GB takes the whole night on our 20 Mbit/s line."</li><li>Ben: "On calls I sound like a robot, but only when I sit in the workshop."</li><li>Cleo: "The design program on the server in Singapore reacts late to every click."</li><li>Tom: "Downloads stop now and then, and then go on."</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'Anna and Ben', placeholder: 'Anna: bandwidth, because ...', rows: 4 }, { label: 'Cleo and Tom', placeholder: 'Cleo: ...', rows: 4 }],
    checklist: ['I calculated Anna\'s transfer time in numbers', 'I named a measurement for each case', 'I did not promise that more bandwidth solves everything'],
    model: `<p><b>Anna: bandwidth.</b> 40 GB are 320,000 Mbit. At 20 Mbit/s this takes 16,000 seconds, about four and a half hours. The line does what it can. Check it with a speed test while nothing else runs, then buy more or send only what changed.</p>
<p><b>Ben: jitter or loss,</b> probably from weak Wi-Fi in the workshop. Check it with 100 pings from his place and compare them with 100 pings from a desk with a cable.</p>
<p><b>Cleo: latency.</b> Every click makes a round trip to Singapore. Check it with <code>ping</code>. A faster line won't help, a server that is closer will.</p>
<p><b>Tom: loss.</b> The connection waits until a missing piece is repeated. Check it with a long ping, and look at which part of the way loses packets.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'bad-cable',
  title: 'When the cable is the problem',
  summary: 'Error counters, wrong speed, dirty fibre, and cable tests.',
  sections: [
    {
      heading: 'Clues of a bad line',
      html: `
<p>A cable is rarely just "broken". Much more often it is <b>a bit broken</b>, and that is harder to find. Typical complaints: "It is slow, but only sometimes." "Big files stop, small ones work." "It fails when somebody opens the door."</p>
<p>The switch counts for you. Look at these numbers:</p>
<div class="tbl"><table><tr><th>Counter</th><th>What it means</th><th>Usual cause</th></tr><tr><td><b>CRC</b>, FCS-Err</td><td>Damaged frames arrived</td><td>Bad cable, plug, dirty fibre, motor nearby</td></tr><tr><td><b>Late collisions</b></td><td>Somebody talked at the wrong moment</td><td>Duplex mismatch</td></tr><tr><td><b>Output drops</b></td><td>The queue was full</td><td>No cable fault: too much traffic for this port</td></tr><tr><td>Link going up and down</td><td></td><td>Loose plug, broken latch, a device without enough power</td></tr></table></div>
<p>One number alone says little, because it may be two years old. Set the counters to zero with <code>clear counters</code>, wait or make some traffic, and look again. <b>Only a counter that grows is a problem today.</b></p>
`
    },
    {
      heading: 'Test in small steps',
      html: `
<ol><li><b>Look.</b> Is the lamp on? Is the plug firmly in? Is the latch broken?</li><li><b>Speed.</b> A gigabit line that only reaches 100 Mbit/s often has one broken wire. 100 Mbit/s needs two pairs, 1,000 needs all four.</li><li><b>Swap.</b> Take a patch cable that you know is good. This costs a minute and solves about half of all cases.</li><li><b>Move.</b> Another port on the switch, another socket. Does the fault stay with the cable, the port, or the computer?</li><li><b>Measure.</b> A cable tester shows wrong wires. A better one (a TDR) sends a pulse and tells you after how many metres the cable is damaged. Many switches can do this themselves.</li></ol>
`,
      tip: 'Throw a bad patch cable away at once, or cut it in two. A cable that goes "back into the drawer for now" will ruin somebody else\'s day.'
    }
  ],
  exercises: [
    {
      id: 'bad-cable-1',
      title: 'Which of the three?',
      instructions: `<p>Three computers hang on the switch <b>SW1</b>. One of them has a bad cable, says the user, but nobody noted which.</p>
<p>Run a few pings with large packets from every computer to the server, for example <code>ping -c 20 -s 1400 192.168.1.90</code>, then compare the counters on the switch with <code>show interfaces counters errors</code>. When you have found the cable, pull it on the map and plug in a new one.</p>`,
      kind: 'net',
      net: `pc anna 10,14 ip=192.168.1.10/24
pc ben 10,50 ip=192.168.1.11/24
laptop lena 10,86 ip=192.168.1.12/24
switch sw1 50,50 host=SW1
server files 88,50 ip=192.168.1.90/24 label="File server"
anna -- sw1:g0/1
ben -- sw1:g0/2 loss=0.25
lena -- sw1:g0/3
files -- sw1:g0/4`,
      open: 'sw1',
      h: 230,
      cap: 'sw1',
      goals: [
      { t: 'You compared the counters', f: function (n, h) { return (h.ran('sw1', /show int(erfaces?)? .*(err|g)/i) || h.ran('sw1', /^sh\w* int\w*$/)); } },
      { t: 'The bad cable is gone', f: function (n, h) { return (!n.links.some((l) => l.loss)); } },
      { t: 'Ben\'s computer reaches the server again', f: function (n, h) { return (h.up('ben') && h.ping('ben', '192.168.1.90')); } }
    ],
      hint: 'Click a cable on the map to pull it. Then connect the two devices again.',
      solution: `@anna
ping -c 5 -s 1400 192.168.1.90
@ben
ping -c 20 -s 1400 192.168.1.90
@lena
ping -c 5 -s 1400 192.168.1.90
@sw1
show interfaces counters errors
@unwire ben:eth0
@wire ben:eth0 sw1:g0/2
@wait 3`
    }
  ],
  quiz: [
    { q: 'A port shows 48,000 CRC errors. What do you do first?', options: ['Replace the switch', 'Clear the counters and see whether the number grows again', 'Set the port to half duplex', 'Ignore it, all ports have errors'], answer: 1, explain: 'The errors may be years old. Only a growing counter is a fault today.' },
    { q: 'A gigabit line suddenly runs at 100 Mbit/s only. What is the likely cause?', options: ['The internet provider', 'One wire of the cable has no contact any more', 'A wrong IP address', 'Too much traffic'], answer: 1, explain: '100 Mbit/s needs two pairs, 1,000 Mbit/s all four.' },
    { q: 'Which counter points to a port with too much traffic, not to a bad cable?', options: ['CRC errors', 'Late collisions', 'Output drops', 'Alignment errors'], answer: 2, explain: 'The frames are fine, but the queue in front of the port was full.' }
  ],
  project:
  {
    id: 'bad-cable-p',
    title: 'The workshop line',
    instructions: `<p>The line to the workshop is slow in the afternoon. Two switches, one fibre, and three possible causes: dirt on the fibre, a wrong duplex setting, or simply too much traffic.</p>
<p>Collect evidence on both switches with <code>show interfaces status</code>, <code>show interfaces counters errors</code> and <code>show interfaces transceiver</code>. Answer the questions, then repair what you can from the console.</p>`,
    kind: 'net',
    net: `pc anna 6,24 ip=192.168.1.10/24
server files 6,78 ip=192.168.1.90/24 label="File server"
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 94,24 ip=192.168.1.11/24
pc saw 94,78 ip=192.168.1.50/24 label="Saw control"
anna -- sw1:g0/1
files -- sw1:g0/2
sw1:g0/8 -- sw2:g0/8 kind=fibre dbm=-5.1
ben -- sw2:g0/1
saw -- sw2:g0/2
config sw2
 interface g0/2
  description Saw control
  speed 100
  duplex half
end`,
    more: {files: { serve: { iperf: true } }},
    open: 'sw2',
    h: 230,
    cap: 'sw2',
    keep: true,
    play: `@ben
ping -c 5 192.168.1.90
@saw
iperf3 -c 192.168.1.90 -t 1`,
    goals: [
    { t: 'You looked at the light on the fibre', f: function (n, h) { return (h.ran('sw1', /transceiver/) || h.ran('sw2', /transceiver/)); } },
    { t: 'You looked at the errors on SW2', f: function (n, h) { return (h.ran('sw2', /count.* err/) || h.ran('sw2', /show int/i)); } },
    { t: 'The port of the saw runs with full duplex', f: function (n, h) { return (h.real('sw2', 'g0/2').duplex === 'full'); } }
  ],
    ask: [
    { q: 'Is the fibre dirty?', options: [['That can\'t be said without a microscope', 'The level and the error counter of the port tell you enough here.'], ['No, about -5 dBm arrive on both sides, and there are no damaged frames on these ports', 'Good. One suspect less, and nobody has to climb a ladder.'], ['Yes, because it is a fibre', 'Fibre is rarely the culprit when the light level is fine.']], answer: 1 },
    { q: 'Where do the late collisions come from?', options: [['From too much traffic', 'Too much traffic makes output drops, not late collisions.'], ['From port g0/2 on SW2: one side runs half duplex', 'Somebody set it by hand.'], ['From the server', 'Its port shows no errors.']], answer: 1 }
  ],
    hint: '<code>duplex auto</code> and <code>speed auto</code> on the port that shows late collisions.',
    solution: `@sw2
show interfaces transceiver
show interfaces counters errors
configure terminal
interface g0/2
speed auto
duplex auto
end`
  }
});

window.LESSONS.push({
  id: 'how-switches-learn',
  title: 'How a switch learns',
  summary: 'The address table, flooding, and why old entries disappear.',
  sections: [
    {
      heading: 'Nobody tells the switch anything',
      html: `
<p>A new switch comes out of the box, you plug in the cables, and it works. Yet nobody has told it who is where. It finds out with one simple trick: it looks at the <b>sender</b> of every frame.</p>
<ol><li>A frame comes in on port 3, and the sender is A. So A lives at port 3. <b>Write it down.</b></li><li>Is the destination in the table? Then send the frame out of that port only. This is <b>forwarding</b>.</li><li>Is it not in the table, or is it a broadcast? Then send it out of <b>all other ports</b>. This is <b>flooding</b>.</li><li>Is the destination at the same port where the frame came from? Then do nothing. This is <b>filtering</b>.</li></ol>
`
    },
    {
      heading: 'Entries get old',
      html: `
<p>Every entry has a clock. When nobody has heard from an address for <b>five minutes</b> (300 seconds), the switch forgets it. This is called <b>ageing</b>. When Lena carries her laptop to another desk, she doesn't even have to wait: the first frame from the new socket overwrites the old entry.</p>
`
    },
    {
      heading: 'A hub is not a switch',
      html: `
<p>Old networks used <b>hubs</b>. A hub is only an amplifier: whatever comes in goes out everywhere, and only one device can talk at a time. Everybody can listen to everybody. You will hardly find hubs today, but they explain why a switch was such a big step.</p>
`
    },
    {
      heading: 'The table is not endless',
      html: `
<p>A small switch remembers a few thousand addresses, a large one hundreds of thousands. When the table is full, unknown frames are flooded. Attackers can cause this on purpose by sending frames with thousands of invented senders. Chapter 20 shows the defence.</p>
`
    }
  ],
  exercises: [
    {
      id: 'how-switches-learn-1',
      title: 'Fill the table',
      instructions: `<p>The switch <b>SW1</b> has just been switched on. Make it learn all three computers.</p>
<ol><li>Look at its table: <code>show mac address-table</code>. It should be empty.</li><li>Ping Ben from Anna, then look again. Why are there two new entries, not one?</li><li>Make sure that the switch also learns Lena.</li></ol>`,
      kind: 'net',
      net: `pc anna 16,16 ip=192.168.1.10/24
pc ben 84,16 ip=192.168.1.11/24
laptop lena 50,88 ip=192.168.1.12/24
switch sw1 50,46 host=SW1
anna -- sw1:g0/1
ben -- sw1:g0/2
lena -- sw1:g0/3`,
      open: 'sw1',
      h: 200,
      cap: 'sw1',
      goals: [
      { t: 'You looked at the table', f: function (n, h) { return (h.ran('sw1', /show mac/)); } },
      { t: 'The switch knows Anna\'s port', f: function (n, h) { return ([...h.dev('sw1').bridge.table.values()].some((e) => e.port && e.port.name.endsWith('0/1'))); } },
      { t: 'The switch knows Ben\'s port', f: function (n, h) { return ([...h.dev('sw1').bridge.table.values()].some((e) => e.port && e.port.name.endsWith('0/2'))); } },
      { t: 'The switch knows Lena\'s port', f: function (n, h) { return ([...h.dev('sw1').bridge.table.values()].some((e) => e.port && e.port.name.endsWith('0/3'))); } }
    ],
      hint: 'A switch learns only from the sender. So Lena has to say something, or answer somebody.',
      solution: `@sw1
show mac address-table
@anna
ping -c 1 192.168.1.11
@lena
ping -c 1 192.168.1.10
@sw1
show mac address-table`
    },
    {
      id: 'how-switches-learn-2',
      title: 'What does the switch do?',
      instructions: `<p>The table is empty. A sends a frame to B, and B answers.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The frame from A comes in on port 1', 'The switch writes down: A is at port 1', 'B is unknown, so the frame goes out of all other ports', 'B answers, and the switch writes down: B is at port 2', 'A is known, so the answer goes out of port 1 only']
    },
    {
      id: 'how-switches-learn-3',
      title: 'Lena moves',
      instructions: `<p>Lena pulls her laptop out of port 3 and plugs it into port 8. She pings Anna at once. What happens in the switch?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Somebody has to delete the entry by hand', why: '<code>clear mac address-table dynamic</code> exists, but it isn\'t needed here.' },
      { text: 'Both ports stay in the table', why: 'One address has only one place per network.' },
      { text: 'For five minutes, her frames still go to port 3', why: 'Only if her laptop stays silent at the new place.' },
      { text: 'Her first frame overwrites the entry: Lena is now at port 8', why: 'The newest sender wins.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'From which part of a frame does a switch learn?', options: ['The destination address', 'The source address', 'The IP address', 'The check value'], answer: 1, explain: 'Whoever sent the frame must be behind the port where it came in.' },
    { q: 'What does a switch do with a frame for an address it doesn\'t know?', options: ['It throws it away', 'It asks the router', 'It sends it out of all ports except the one it came from', 'It keeps it until the address is known'], answer: 2, explain: 'That is flooding. The right computer will take the frame, and its answer teaches the switch.' },
    { q: 'A port shows 40 MAC addresses. What is most likely behind it?', options: ['One very fast computer', 'Another switch or an access point', 'A broken cable', 'An attack, always'], answer: 1, explain: 'Everything behind the other switch appears at the port that leads there.' }
  ],
  project:
  {
    id: 'how-switches-learn-p',
    title: 'Where is that device?',
    instructions: `<p>An unknown device with the address <code>192.168.1.66</code> sends strange requests. Find out <b>which port</b> it is connected to. This is a daily job for people who look after networks.</p>
<ol><li>Ping it from Anna's computer, and look up its MAC address with <code>ip neigh</code>.</li><li>Search for that address in the tables of the switches.</li><li>Answer the question, and then switch off that port with <code>shutdown</code>.</li></ol>`,
    kind: 'net',
    net: `pc anna 10,20 ip=192.168.1.10/24
switch sw1 36,40 host=SW1
switch sw2 66,40 host=SW2
pc ben 92,16 ip=192.168.1.11/24
printer prn 92,52 ip=192.168.1.30/24 label=Printer
laptop x 66,88 ip=192.168.1.66/24 label="Unknown"
anna -- sw1:g0/1
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
prn -- sw2:g0/2
x -- sw2:g0/5`,
    open: 'anna',
    h: 220,
    cap: 'sw2',
    goals: [
    { t: 'You found its MAC address', f: function (n, h) { return (h.ran('anna', /ip n|arp/) || h.ran('sw1', /show arp|show ip arp/)); } },
    { t: 'You searched on SW2', f: function (n, h) { return (h.ran('sw2', /show mac/)); } },
    { t: 'The port of the unknown device is switched off', f: function (n, h) { return (!h.up('x')); } },
    { t: 'Ben can still work', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); }, keep: true }
  ],
    ask: [
    { q: 'On SW1, the address appears at port g0/8. What does that mean?', options: [['It is somewhere behind that cable, so search on in SW2', 'A port that leads to another switch shows many addresses.'], ['SW1 is broken', 'That is quite normal.'], ['The device is plugged into g0/8 of SW1', 'Follow the cable at g0/8.']], answer: 0 }
  ],
    hint: '<code>show mac address-table address 02b1.0000.7001</code> searches for one address. Cisco writes MAC addresses in three groups of four digits.<br>On SW2: <code>configure terminal</code>, <code>interface g0/5</code>, <code>shutdown</code>.',
    solution: `@anna
ping -c 1 192.168.1.66
ip neigh
ping -c 1 192.168.1.11
@sw1
show mac address-table
@sw2
show mac address-table
configure terminal
interface g0/5
shutdown
end`
  }
});

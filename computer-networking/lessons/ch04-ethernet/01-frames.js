window.LESSONS.push({
  id: 'frames',
  title: 'Frames and MAC addresses',
  summary: 'What a frame carries, and the difference between unicast, broadcast and multicast.',
  sections: [
    {
      heading: 'A name for every network card',
      html: `
<p>Every network card has a <b>MAC address</b>: six bytes, written in hex, such as <code>02:b1:00:00:10:01</code>. The first three bytes tell you who made the card. The maker gets them from the IEEE and numbers the cards with the rest. So a list of makers can tell you that an unknown device in your network is a printer from a certain company.</p>
<p>If the second hex digit is <b>2, 6, a or e</b>, the address was not given by a maker but chosen by software. Phones do this in Wi-Fi networks, so that shops can't recognise them again. Virtual machines and containers have such addresses too.</p>
`
    },
    {
      heading: 'Who should take the frame?',
      html: `
<p>Every frame starts with the destination, so that a card can decide at once whether to read on.</p>
<div class="tbl"><table><tr><th>Kind</th><th>Example</th><th>Who takes it</th></tr><tr><td><b>Unicast</b></td><td><code>02:b1:00:00:20:01</code></td><td>One card</td></tr><tr><td><b>Broadcast</b></td><td><code>ff:ff:ff:ff:ff:ff</code></td><td>Everybody in this network</td></tr><tr><td><b>Multicast</b></td><td><code>01:00:5e:…</code>, <code>33:33:…</code>, <code>01:80:c2:…</code></td><td>Everybody who has asked for this group</td></tr></table></div>
<p>The lowest bit of the first byte marks a group. That is why multicast addresses start with an odd byte, such as 01 or 33.</p>
`
    },
    {
      heading: 'How far does a frame get?',
      html: `
<p>A frame lives in <b>one</b> network. Switches pass it on, routers don't. A router takes the packet out of the frame and packs it into a new one. So MAC addresses only have to be known to the neighbours, and nobody on the internet ever sees yours.</p>
<p>All devices that a broadcast reaches form a <b>broadcast domain</b>. Every broadcast interrupts each of them for a moment. That is one reason why large networks are split into smaller ones.</p>
`
    }
  ],
  exercises: [
    {
      id: 'frames-1',
      title: 'Which kind of frame?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Unicast', 'Broadcast', 'Multicast'],
      items: [
      { text: 'Anna downloads a file from the server', bucket: 'Unicast', why: '' },
      { text: 'The answer to a ping', bucket: 'Unicast', why: '' },
      { text: '"Who has 192.168.1.30?"', bucket: 'Broadcast', why: '' },
      { text: 'A new laptop looks for a DHCP server', bucket: 'Broadcast', why: 'It has no address yet and knows nobody.' },
      { text: 'Switches talk to each other about loops, to 01:80:c2:00:00:00', bucket: 'Multicast', why: '' },
      { text: 'An IPv6 computer looks for its neighbour, to 33:33:ff:00:00:11', bucket: 'Multicast', why: 'IPv6 has no broadcast at all.' }
    ]
    },
    {
      id: 'frames-2',
      title: 'An unknown device',
      instructions: `<p>In the logs, you find a new device with the address <code>da:a1:19:4c:02:7e</code>. A list of makers doesn't know it. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The address was chosen by software, probably a phone with private Wi-Fi addresses', why: 'The second digit is an <code>a</code>, the mark for "not from a maker".' },
      { text: 'MAC addresses are secret', why: 'They stand readable in every frame.' },
      { text: 'It is a broadcast address', why: 'That would be all f. And <code>da</code> is even, so it means one device.' },
      { text: 'It must be an attacker', why: 'Possible, but there is a much simpler reason.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a network card do with a frame that has somebody else\'s MAC address as destination?', options: ['It sends it back', 'It ignores it', 'It corrects the address', 'It asks the router'], answer: 1, explain: 'It reads the first six bytes and decides. Only in capture mode does it take everything.' },
    { q: 'How far does Anna\'s MAC address travel when she opens a web page on another continent?', options: ['To the web server', 'To her internet provider\'s last router', 'To the router of her own network', 'Around the world and back'], answer: 2, explain: 'The router packs the packet into a new frame with its own MAC address.' },
    { q: 'What do the first three bytes of a MAC address usually tell you?', options: ['The maker of the network card', 'The country', 'The IP address', 'The speed of the card'], answer: 0, explain: 'The IEEE gives each maker its own first bytes.' }
  ],
  project:
  {
    id: 'frames-p',
    title: 'Read the neighbours',
    instructions: `<p>Send a ping from Ben to the printer and answer the questions with the help of the packet list.</p>`,
    kind: 'net',
    net: `pc ben 14,50 ip=192.168.1.11/24
plain sw 50,50 label=Switch
printer prn 86,18 ip=192.168.1.30/24 label=Printer
router r1 86,82 host=R1
ben -- sw
prn -- sw
r1:g0/0 -- sw
config r1
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
end`,
    open: 'ben',
    h: 220,
    cap: 'ben',
    goals: [
    { t: 'Ben got an answer from the printer', f: function (n, h) { return (h.saw('ben', /bytes from 192\.168\.1\.30/)); } }
  ],
    ask: [
    { q: 'How many bytes does the Ethernet header have?', options: [['6', 'That is one address.'], ['14', 'Two addresses with 6 bytes each and 2 bytes for the type.'], ['20', 'That is the IPv4 header.']], answer: 1 },
    { q: 'Which device would see Ben\'s first ARP question?', options: [['Only the printer', 'Ben doesn\'t know its MAC address yet.'], ['Only the switch', 'It passes the frame on.'], ['All of them: printer and router', 'The destination is ff:ff:ff:ff:ff:ff.']], answer: 2 }
  ],
    solution: `@ben
ping -c 1 192.168.1.30`
  }
});

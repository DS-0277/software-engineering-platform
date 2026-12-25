window.LESSONS.push({
  id: 'birch-lab',
  title: 'Meet Birch & Co. and the lab',
  summary: 'The course company, the network map, the consoles and the packet inspector.',
  sections: [
    {
      heading: 'The company',
      html: `
<p>Every lesson from now on happens at <b>Birch & Co.</b>, a small furniture maker. Today it is one shop with a workshop behind it. During the course it grows: a proper office with several departments, three sites, an online store, and in the end its own place on the internet. You build its network at every step.</p>
<ul><li><b>Anna Birch</b> owns the shop. She asks the best questions, because she takes nothing for granted.</li><li><b>Ben</b> runs the workshop. His machines need the network too.</li><li><b>Lena</b> builds the online store.</li><li><b>Tom</b> is the new network technician. So are you.</li></ul>
`
    },
    {
      heading: 'How the lab works',
      html: `
<p>The lab is a <b>simulation</b> that runs in this page. Nothing goes out to a real network. But inside, every packet is built the way the standards say, byte by byte.</p>
<ul><li><b>The map</b> shows devices and cables. Dots on the cables are packets that are travelling right now. A green end means that the link is up.</li><li><b>The console</b> belongs to the device you clicked. Computers understand Linux commands, some speak Windows or macOS. Switches and routers understand commands in the style of Cisco IOS, the most common one, and the one in the CCNA exam.</li><li><b>Settings</b> changes the address of a computer without typing. <b>Tables</b> shows what a device has learned.</li><li><b>The packet list</b> shows what passes one device, or all of them. Click a line and you see every field and every byte.</li></ul>
`
    },
    {
      heading: 'What it leaves out',
      html: `
<p>A simulation is honest only if it says what is missing. The switch and router consoles know the commands that this course needs, about 400 of them, not the many thousands of a real device. Real radio waves and dirty plugs are only described by numbers. And the timing is calm: a real network has much more going on at once.</p>
<p>What you learn carries over all the same: the same commands, the same outputs, the same mistakes.</p>
`,
      tip: 'Get used to two keys. <b>Tab</b> completes a word in the console, and <b>?</b> on a switch or router lists what you may type next.'
    }
  ],
  exercises: [
    {
      id: 'birch-lab-1',
      title: 'Your first tour',
      instructions: `<p>Use each part of the lab once:</p>
<ol><li>On Anna's computer, <code>ping 192.168.1.1</code>. This is the router.</li><li>Open the <b>Tables</b> tab of Anna's computer, or type <code>arp -a</code>. It lists the neighbours that her computer knows.</li><li>Click the router and type <code>show ip interface brief</code>. It lists the router's ports and addresses.</li></ol>`,
      kind: 'net',
      net: `pc anna 12,22 ip=192.168.1.10/24 gw=192.168.1.1
laptop lena 12,78 ip=192.168.1.12/24 gw=192.168.1.1
plain sw 42,50 label=Switch
router r1 72,50 label=Router host=R1
printer prn 42,90 ip=192.168.1.30/24 gw=192.168.1.1 label=Printer
anna -- sw
lena -- sw
prn -- sw
r1:g0/0 -- sw
config r1
 interface g0/0
  description Shop network
  ip address 192.168.1.1 255.255.255.0
  no shutdown
end`,
      open: 'anna',
      h: 320,
      cap: 'anna',
      goals: [
      { t: 'Anna reached the router', f: function (n, h) { return (h.saw('anna', /bytes from 192\.168\.1\.1\b/)); } },
      { t: 'You looked at Anna\'s neighbours', f: function (n, h) { return (h.ran('anna', /^(arp|ip n)/) || (h.ui && h.ui.sawTable)); } },
      { t: 'You listed the router\'s ports', f: function (n, h) { return (h.ran('r1', /^sh\w*\s+ip\s+int\w*\s+br/i)); } }
    ],
      hint: 'On the router, words may be shortened: <code>sh ip int br</code> does the same as the long command.',
      solution: `@anna
ping -c 2 192.168.1.1
arp -a
@r1
show ip interface brief`
    },
    {
      id: 'birch-lab-2',
      title: 'Which tool for which question?',
      instructions: `<p>You sit in front of the lab. Where do you look?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Map', 'Console', 'Packet list'],
      items: [
      { text: 'Is a cable missing?', bucket: 'Map', why: 'The map shows every cable and whether both ends are up.' },
      { text: 'Does the printer answer?', bucket: 'Console', why: 'Ask with ping.' },
      { text: 'What exactly did the server send back?', bucket: 'Packet list', why: 'Open the packet and read it.' },
      { text: 'Did Anna\'s question leave her computer at all?', bucket: 'Packet list', why: 'Set the list to Anna\'s computer and look for it.' },
      { text: 'Which addresses does the router have?', bucket: 'Console', why: 'show ip interface brief' }
    ]
    }
  ],
  quiz: [
    { q: 'What does the console of a switch or router do when you type <code>?</code>', options: ['It shuts the device down', 'It lists what you may type next', 'It saves the settings', 'It opens a web page'], answer: 1, explain: 'The question mark is the built-in help. It works in the middle of a command too.' },
    { q: 'You want to know whether a question left Lena\'s computer. What is the surest way?', options: ['Ask Lena', 'Look at the colour of the cable', 'Look at the packet list of her computer', 'Restart the router'], answer: 2, explain: 'Packets are facts. Chapter 2 is about reading them.' },
    { q: 'Which statement about the lab is true?', options: ['It sends real packets into your home network', 'It follows the real rules, but everything stays inside the page', 'It only shows recorded videos', 'It knows every command of a real router'], answer: 1, explain: 'The packets are built like real ones, but they never leave the page.' }
  ],
  project:
  {
    id: 'birch-lab-p',
    title: 'First day at work',
    instructions: `<p>Tom gets his first ticket: "Lena can't print." The printer has the address <code>192.168.1.30</code>. Find out what is wrong, and repair it.</p>
<ul><li>First check from Lena's computer whether the printer answers.</li><li>Then compare Lena's settings with those of Anna, who can print. Look at the <b>Settings</b> tab.</li></ul>`,
    kind: 'net',
    net: `pc anna 12,22 ip=192.168.1.10/24 gw=192.168.1.1
laptop lena 12,78 ip=192.168.11.12/24 gw=192.168.1.1
plain sw 42,50 label=Switch
router r1 76,50 label=Router host=R1
printer prn 42,90 ip=192.168.1.30/24 gw=192.168.1.1 label=Printer
anna -- sw
lena -- sw
prn -- sw
r1:g0/0 -- sw
config r1
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
end`,
    open: 'lena',
    h: 320,
    cap: 'lena',
    goals: [
    { t: 'You saw the fault with your own eyes: a ping from Lena failed', f: function (n, h) { return (h.saw('lena', /100% packet loss|unreachable/i)); } },
    { t: 'Lena reaches the printer', f: function (n, h) { return (h.ping('lena', 'prn')); } },
    { t: 'Lena still has an address of her own', f: function (n, h) { return (!['192.168.1.1', '192.168.1.10', '192.168.1.30'].includes(h.addr('lena'))); }, keep: true }
  ],
    hint: 'Compare the third number of both addresses.',
    solution: `@lena
ping -c 2 192.168.1.30
@set lena ip=192.168.1.12/24
@lena
ping -c 2 192.168.1.30`
  }
});

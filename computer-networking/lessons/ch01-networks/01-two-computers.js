window.LESSONS.push({
  id: 'two-computers',
  title: 'Two computers and a cable',
  summary: 'What it takes for two machines to talk, and what changes when a third one joins.',
  sections: [
    {
      heading: 'The smallest network',
      html: `
<p>A <b>network</b> is two or more computers that can exchange messages. The smallest one is two computers and a cable. Even here, three things are needed:</p>
<ul><li><b>A link.</b> A copper cable, a glass fibre or radio waves carry the signals.</li><li><b>Addresses.</b> A message says who it is for and who sent it.</li><li><b>A protocol.</b> Both sides follow the same written rules: what a message looks like, and what to answer.</li></ul>
<p>The internet needs the same three things. It only has more of each.</p>
`
    },
    {
      heading: 'Protocols are agreements',
      html: `
<p>Think of a phone call. You say "hello", the other person says "hello", and only then does the talk begin. Nobody wrote this down, but everybody knows it. Computers need it in writing, and with every detail: how many bytes, in which order, and what to do when nothing comes back.</p>
<p>Most network protocols are described in public documents called <b>RFCs</b> (Request for Comments). Anybody may read them, and anybody may build a device that follows them. This is why a phone from one maker can talk to a server from another.</p>
`
    },
    {
      heading: 'From two to three',
      html: `
<p>A cable has two ends. If every computer had a cable to every other one, the numbers would explode:</p>
<div class="tbl"><table><tr><th>Computers</th><th>Cables if everybody is connected to everybody</th><th>Cables with a switch</th></tr><tr><td>2</td><td>1</td><td>2</td></tr><tr><td>3</td><td>3</td><td>3</td></tr><tr><td>10</td><td>45</td><td>10</td></tr><tr><td>100</td><td>4,950</td><td>100</td></tr></table></div>
<p>So we put a box in the middle, a <b>switch</b>, and give each computer one cable to it. The switch reads the address on each message and picks the right cable. A small network like this, in one building, is a <b>LAN</b> (local area network). When a LAN is connected to other networks far away, that is a <b>WAN</b> (wide area network). The device that joins different networks is a <b>router</b>.</p>
`,
      tip: 'The formula for "everybody with everybody" is n × (n − 1) / 2. It comes back in interviews, and in Chapter 12 when providers connect to each other.'
    }
  ],
  exercises: [
    {
      id: 'two-computers-1',
      title: 'Let two computers talk',
      instructions: `<p>Anna sits in the shop, Ben in the workshop. One cable connects their computers, and both already have an address. Click Anna's computer and ask whether Ben's is there with <code>ping 192.168.1.11</code>.</p>
<p>Then ask for an address that nobody has: <code>ping -c 2 192.168.1.99</code>. Compare the two answers.</p>`,
      kind: 'net',
      net: `pc anna 20,50 ip=192.168.1.10/24
pc ben 80,50 ip=192.168.1.11/24
anna -- ben`,
      open: 'anna',
      h: 260,
      cap: 'anna',
      goals: [
      { t: 'Anna gets an answer from Ben', f: function (n, h) { return (h.saw('anna', /bytes from 192.168.1.11/)); } },
      { t: 'Anna has asked for an address that nobody has', f: function (n, h) { return (h.ran('anna', /ping.*192\.168\.1\.(?!1[01]\b)\d+/) && h.saw('anna', /Unreachable|100% packet loss/)); } }
    ],
      hint: 'Type the commands exactly as they are written, and press Enter. <code>Ctrl+C</code> stops a ping that goes on for too long.',
      solution: `@anna
ping -c 3 192.168.1.11
ping -c 2 192.168.1.99`
    },
    {
      id: 'two-computers-2',
      title: 'What is it?',
      instructions: `<p>Put each item where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Link', 'Address', 'Protocol'],
      items: [
      { text: 'A glass fibre under the street', bucket: 'Link', why: 'It carries the signals.' },
      { text: 'The radio waves of your Wi-Fi', bucket: 'Link', why: 'Radio is a link too, only without a cable.' },
      { text: '192.168.1.11', bucket: 'Address', why: 'It says who a message is for.' },
      { text: '"A request is one line, then an empty line"', bucket: 'Protocol', why: 'A rule about what messages look like.' },
      { text: '"If no answer comes within a second, ask again"', bucket: 'Protocol', why: 'Rules also say what to do when things go wrong.' },
      { text: 'A number that is built into each network card', bucket: 'Address', why: 'This one is called a MAC address. You will meet it in Chapter 4.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a protocol?', options: ['A cable that follows a standard', 'An agreement about what messages look like and how to react to them', 'A program that speeds up the network', 'The address of a computer'], answer: 1, explain: 'Both ends must know the same rules. The cable only carries signals.' },
    { q: 'Twenty computers should all be able to talk to each other. Why use a switch and not a cable for each pair?', options: ['Direct cables are slower than a switch', 'A computer can only have one address', 'Direct connections would need 190 cables and 19 sockets in every computer', 'Switches need no electricity'], answer: 2, explain: '20 × 19 / 2 = 190. With a switch, 20 cables are enough.' },
    { q: 'Which device joins two different networks?', options: ['A switch', 'A router', 'A patch cable', 'A network card'], answer: 1, explain: 'A switch connects devices inside one network. A router connects networks to each other.' }
  ],
  project:
  {
    id: 'two-computers-p',
    title: 'Cleo joins',
    instructions: `<p>Cleo's computer stands ready, but the only cable goes straight from Anna to Ben. Build a network for three:</p>
<ol><li>Remove the cable between Anna and Ben: press <b>Cable</b>, then click both computers. Do the same for new cables.</li><li>Add a <b>simple switch</b> and connect all three computers to it.</li><li>Check from Anna that both others answer. Cleo has the address <code>192.168.1.12</code>.</li></ol>`,
    kind: 'net',
    net: `pc anna 15,25 ip=192.168.1.10/24
pc ben 85,25 ip=192.168.1.11/24
pc cleo 50,88 ip=192.168.1.12/24
anna -- ben`,
    open: 'anna',
    h: 340,
    cap: 'anna',
    tools: { cable: true, add: ['plain'] },
    goals: [
    { t: 'There is a switch, and all three computers are connected to it', f: function (n, h) { return (h.devs().some((d) => d.kind === 'plain' && ['anna', 'ben', 'cleo'].every((x) => h.linked(x, d.name)))); } },
    { t: 'Anna reaches Ben and Cleo', f: function (n, h) { return (h.saw('anna', /from 192\.168\.1\.12/) && h.ping('anna', 'ben') && h.ping('anna', 'cleo')); } }
  ],
    hint: 'Click <b>Add a device</b>, choose the simple switch, and place it in the middle. Then use <b>Cable</b> three times.',
    solution: `@unwire anna:eth0
@add plain sw1 50,45
@wire anna sw1
@wire ben sw1
@wire cleo sw1
@anna
ping -c 2 192.168.1.11
ping -c 2 192.168.1.12`
  }
});

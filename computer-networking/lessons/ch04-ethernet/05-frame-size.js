window.LESSONS.push({
  id: 'frame-size',
  title: 'Frame size',
  summary: 'MTU, jumbo frames, and what happens when two ends disagree.',
  sections: [
    {
      heading: 'How much fits into one frame?',
      html: `
<p>A normal Ethernet frame carries up to <b>1,500 bytes</b>. This number is called the <b>MTU</b>, maximum transmission unit. It counts what is inside the frame, so the IP header is included and the Ethernet header is not.</p>
<div class="tbl"><table><tr><th>Part</th><th>Bytes</th></tr><tr><td>MTU</td><td>1,500</td></tr><tr><td>minus IPv4 header</td><td>20</td></tr><tr><td>minus TCP header</td><td>20</td></tr><tr><td><b>left for data (MSS)</b></td><td><b>1,460</b></td></tr></table></div>
<p>A file of one million bytes therefore needs about 685 full frames.</p>
`
    },
    {
      heading: 'Bigger wagons',
      html: `
<p>In data centres and storage networks, people use <b>jumbo frames</b> with an MTU of 9,000 bytes. Fewer frames means less header and less work for the computers. On a gigabit line, that brings about 4 percent more useful data. For the office, it isn't worth it.</p>
<p>And there is a condition: <b>every</b> device on the way must support the size. A switch that gets too large a frame throws it away. It can't cut it, and it tells nobody.</p>
`
    },
    {
      heading: 'The typical fault',
      html: `
<p>"Small things work, big things hang." The ping works, the login page appears, but the download stops, or a file copy freezes at once. This is the classic picture of a size that doesn't fit. Test with a ping that has a certain size and must not be cut:</p>
<div class="tbl"><table><tr><th>System</th><th>Command</th></tr><tr><td>Linux</td><td><code>ping -M do -s 1472 192.168.1.90</code></td></tr><tr><td>macOS</td><td><code>ping -D -s 1472 192.168.1.90</code></td></tr><tr><td>Windows</td><td><code>ping -f -l 1472 192.168.1.90</code></td></tr></table></div>
<p>Why 1472? Because 1472 bytes of data, 8 bytes of ICMP header and 20 bytes of IP header make exactly 1,500.</p>
`
    },
    {
      heading: 'The other end of the scale',
      html: `
<p>A frame has a minimum size as well: 64 bytes including the check value. Shorter content is filled up with zeros. So in captures, you will see small ARP frames with some zeros at the end. That is normal.</p>
`
    }
  ],
  exercises: [
    {
      id: 'frame-size-1',
      title: 'Find the size limit',
      instructions: `<p>The path from Anna to the storage server has a limit somewhere. Find the largest packet that gets through.</p>
<p>Use <code>ping -c 1 -M do -s SIZE 192.168.1.90</code> with different sizes. Start with 1472, then go up and down.</p>`,
      kind: 'net',
      net: `pc anna 14,50 ip=192.168.1.10/24
switch sw1 50,50 host=SW1
server files 86,50 ip=192.168.1.90/24 label=Storage
anna -- sw1:g0/1
files -- sw1:g0/2`,
      open: 'anna',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'A ping with 1472 bytes gets through', f: function (n, h) { return (h.saw('anna', /1480 bytes from/)); } },
      { t: 'A ping with more than 1472 bytes fails', f: function (n, h) { return ((n.lines || []).some((l) => !l.before && l.dev === 'anna' && /-s 1(47[3-9]|4[89]\d|[5-9]\d\d)|-s [2-9]\d\d\d/.test(l.line) && !/bytes from/.test(l.out))); } }
    ],
      ask: [
      { q: 'Which MTU does the path have?', options: [['1500', '1472 + 8 + 20.'], ['1480', 'The IP header is still missing.'], ['1472', 'That is only the data of the ping.']], answer: 0 }
    ],
      solution: `@anna
ping -c 1 -M do -s 1472 192.168.1.90
ping -c 1 -M do -s 1473 192.168.1.90`
    },
    {
      id: 'frame-size-2',
      title: 'Half a jumbo',
      instructions: `<p>Tom switches on jumbo frames (MTU 9000) on two servers. Since then, copying between them hangs, but ping works. What did he forget?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Restarting the servers', why: 'The setting works at once.' },
      { text: 'The switch between them still allows only 1,500 bytes', why: 'Large frames are dropped silently, small ones pass.' },
      { text: 'New IP addresses', why: 'They have nothing to do with the size.' },
      { text: 'Faster cables', why: 'Size and speed are different things.' }
    ],
      answer: 1
    },
    {
      id: 'frame-size-3',
      title: 'Would you use jumbo frames here?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes, it can pay off', 'No'],
      items: [
      { text: 'A separate network between storage and servers, all devices support 9,000', bucket: 'Yes, it can pay off', why: '' },
      { text: 'Copying backups between two data-centre racks every night', bucket: 'Yes, it can pay off', why: '' },
      { text: 'The office network with phones, printers and laptops', bucket: 'No', why: 'One device that can\'t do it is enough for strange faults.' },
      { text: 'The line to the internet', bucket: 'No', why: 'The internet uses 1,500 or less.' },
      { text: 'A guest Wi-Fi', bucket: 'No', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'The MTU is 1,500. How much data fits into one TCP segment with normal headers over IPv4?', options: ['1,500 bytes', '1,460 bytes', '1,472 bytes', '9,000 bytes'], answer: 1, explain: '20 bytes for IP and 20 bytes for TCP are taken away.' },
    { q: 'What does a switch do with a frame that is too large for it?', options: ['It cuts it into two', 'It sends an error message to the sender', 'It throws it away silently', 'It lets it pass slowly'], answer: 2, explain: 'Only routers can cut or report. A switch just counts it as an error, often called a giant.' },
    { q: '"Ping works, but big downloads hang." What do you test first?', options: ['DNS', 'A ping with the full size that must not be split', 'The password', 'The colour of the cable'], answer: 1, explain: 'Small packets pass, large ones don\'t: a typical size problem.' }
  ],
  project:
  {
    id: 'frame-size-p',
    title: 'Explain the hanging copy',
    instructions: `<p>A colleague writes: "Ping to the storage works. Listing the folder works. But as soon as I copy a big file, it freezes. The network must be fine, because ping works." Answer in a friendly way. Explain why ping doesn't prove much here, name one command as a test, and say what each result would mean.</p>`,
    kind: 'decision',
    prompts: [{ label: 'My answer', placeholder: 'Hi ...', rows: 4 }],
    checklist: ['I explained why small packets pass', 'I named a test with a size', 'I explained both possible results'],
    model: `<p>Hi Tom,</p>
<p>your ping sends only 56 bytes of data. That shows that the way exists, but not that <b>big</b> packets get through. A folder list is small as well. When you copy a file, your computer sends packets that are as large as possible. If one device on the way allows only smaller ones, it throws them away without telling anybody, and your copy waits for ever.</p>
<p>Please test it with a large ping that must not be cut:</p>
<p><code>ping -c 3 -M do -s 1472 192.168.1.90</code></p>
<ul><li>If this <b>works</b>, a normal frame fits. Then try <code>-s 8972</code>, because our storage is set to 9,000 bytes. If only this one fails, the switch between you doesn't allow jumbo frames.</li><li>If even 1472 <b>fails</b>, something on the way takes less than 1,500 bytes, for example a VPN.</li></ul>
<p>Send me the output, then we know in a minute where to look.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

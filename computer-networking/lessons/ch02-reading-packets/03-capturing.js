window.LESSONS.push({
  id: 'capturing',
  title: 'Capturing traffic',
  summary: 'Wireshark and tcpdump, where to capture, display filters and capture filters.',
  sections: [
    {
      heading: 'The two standard tools',
      html: `
<p><b>Wireshark</b> shows captured packets in a window: a list on top, the fields and bytes below. The packet list in our lab is built after its example. <b>tcpdump</b> does the same on the command line, so it also runs on a server far away. Both write the same kind of file, <code>.pcap</code> or <code>.pcapng</code>. You can capture with tcpdump on a server, copy the file, and read it with Wireshark at your desk.</p>
`
    },
    {
      heading: 'Where you stand decides what you see',
      html: `
<p>A capture shows what passes <b>one network card</b>. Behind a switch, your computer only gets frames that are meant for it, plus broadcasts. To see the conversation of two other machines, you need one of these:</p>
<ul><li>Capture <b>on one of the two machines</b> itself. This is usually the easiest way.</li><li>Tell the switch to copy a port to yours, a <b>mirror port</b> (Cisco calls it SPAN).</li><li>Put a <b>network tap</b> into the cable, a small box that copies everything.</li></ul>
<p>And think about time and side. If you want to know whether a packet got lost, capture on <b>both</b> ends and compare. If it left A but never arrived at B, the network lost it.</p>
`
    },
    {
      heading: 'Two kinds of filters',
      html: `
<p>A busy server sees thousands of packets per second. Filters bring order, and there are two languages:</p>
<div class="tbl"><table><tr><th></th><th>Capture filter</th><th>Display filter</th></tr><tr><td>When</td><td><b>Before</b>: only matching packets are stored</td><td><b>After</b>: hides what you don't want to see now</td></tr><tr><td>Where</td><td>tcpdump, and Wireshark's start page</td><td>Wireshark, tshark, and the lab's packet list</td></tr><tr><td>One computer</td><td><code>host 192.168.1.10</code></td><td><code>ip.addr == 192.168.1.10</code></td></tr><tr><td>One port</td><td><code>port 443</code></td><td><code>tcp.port == 443</code></td></tr><tr><td>Only the start of connections</td><td><code>tcp[tcpflags] &amp; tcp-syn != 0</code></td><td><code>tcp.flags.syn == 1</code></td></tr><tr><td>Both conditions</td><td><code>host 10.0.0.5 and port 53</code></td><td><code>ip.addr == 10.0.0.5 &amp;&amp; dns</code></td></tr><tr><td>Without</td><td><code>not port 22</code></td><td><code>!arp</code></td></tr></table></div>
<p>What a capture filter throws away is gone. When you don't know yet what you are looking for, capture more and filter later.</p>
`
    },
    {
      heading: 'tcpdump in five options',
      html: `
<div class="tbl"><table><tr><th>Option</th><th>Meaning</th></tr><tr><td><code>-i eth0</code></td><td>Which network card. <code>-i any</code> takes all of them</td></tr><tr><td><code>-n</code></td><td>Show numbers, don't look up names. Faster, and it doesn't create new traffic</td></tr><tr><td><code>-c 20</code></td><td>Stop after 20 packets</td></tr><tr><td><code>-w file.pcap</code></td><td>Write to a file, for Wireshark</td></tr><tr><td><code>-v</code></td><td>Show more details</td></tr></table></div>
<p>A typical call on a server: <code>tcpdump -n -i eth0 -c 100 port 53</code>.</p>
<div class="home-box"><b>Capture your own traffic</b><p>Install Wireshark from wireshark.org, choose your network card (Wi-Fi is often called en0 or wlan0), and press the blue fin. Open any web page, stop after five seconds, and type <code>dns</code> into the filter bar. How many names did one single page need?</p><p>On Linux and macOS there is also tcpdump:</p><pre>sudo tcpdump -n -c 20 port 53</pre><p>Only capture in networks that belong to you, or where you have permission. In many countries, reading other people's traffic is a crime.</p></div>
`
    }
  ],
  exercises: [
    {
      id: 'capturing-1',
      title: 'tcpdump on the server',
      instructions: `<p>Nobody can open the web page, says Anna. Is her request arriving at all? Watch on the server itself.</p>
<ol><li>On the web server, start <code>tcpdump -n -c 4 port 80 &amp;</code>. The <code>&amp;</code> lets it run in the background.</li><li>On Anna's computer, run <code>curl http://192.168.1.80/</code>.</li><li>Read what tcpdump printed on the server.</li></ol>`,
      kind: 'net',
      net: `pc anna 18,50 ip=192.168.1.10/24
plain sw 50,50 label=Switch
server web 82,50 ip=192.168.1.80/24 label="Web server"
anna -- sw
web -- sw`,
      more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }},
      open: 'web',
      h: 220,
      cap: 'web',
      goals: [
      { t: 'tcpdump on the server showed packets for port 80', f: function (n, h) { return (h.ran('web', /tcpdump/) && /192\.168\.1\.80\.80|\.http/.test((n.lines || []).concat(h.dev('web').term ? [{ out: h.dev('web').term.textContent }] : []).map((l) => l.out).join('')) || h.seen('http', 'web') > 0 && h.ran('web', /tcpdump .*port 80/)); } },
      { t: 'Anna opened the page while it was running', f: function (n, h) { return (h.saw('anna', /Tables and chairs/)); } }
    ],
      hint: 'Without <code>&amp;</code> the console waits. You can also leave it running and switch to Anna\'s computer.',
      solution: `@web
tcpdump -n -c 4 port 80 &
@anna
curl http://192.168.1.80/
@web
echo done`
    },
    {
      id: 'capturing-2',
      title: 'Where do you capture?',
      instructions: `<p>Lena can't reach the server. You want to know whether her packets get lost <b>between</b> the office and the data centre. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Capture on Lena\'s laptop and on the server at the same time, and compare', why: 'If the question arrives at the server and the answer doesn\'t arrive at Lena, you even know the direction.' },
      { text: 'Start with a display filter for Lena\'s address on the server\'s log file', why: 'A log only knows about connections that worked.' },
      { text: 'Capture on Lena\'s laptop only', why: 'You see that no answer comes. But was the question lost, or the answer?' },
      { text: 'Capture on any computer in the office', why: 'Behind a switch, that computer never sees Lena\'s packets.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'You run a capture on your laptop, connected to a switch. Which packets between two other computers do you see?', options: ['All of them', 'None, except broadcasts', 'Only the encrypted ones', 'Only TCP'], answer: 1, explain: 'The switch sends each frame only to the port where the receiver is. Capture on one of the two machines, or use a mirror port.' },
    { q: 'What is the difference between a capture filter and a display filter?', options: ['They are two names for the same thing', 'A capture filter decides what gets stored, a display filter what you see of it', 'A capture filter works only on Windows', 'A display filter deletes packets from the file'], answer: 1, explain: 'What was not captured can\'t be shown later.' },
    { q: 'Which display filter shows only DNS traffic of the computer 10.0.0.5?', options: ['<code>host 10.0.0.5 and port 53</code>', '<code>ip.addr == 10.0.0.5 &amp;&amp; dns</code>', '<code>10.0.0.5 + dns</code>', '<code>dns = 10.0.0.5</code>'], answer: 1, explain: 'The first one is a capture filter for tcpdump.' }
  ],
  project:
  {
    id: 'capturing-p',
    title: 'Who talks so much?',
    instructions: `<p>The line of the office is busy, and nobody knows why. The packet list shows everything that passes the switch.</p>
<p>Use display filters to find out which computer sends the most data, to whom, and with which protocol. Then answer the questions.</p>`,
    kind: 'net',
    net: `pc anna 8,16 ip=192.168.1.10/24
pc ben 8,50 ip=192.168.1.11/24
laptop lena 8,84 ip=192.168.1.12/24
camera cam 50,88 ip=192.168.1.77/24 label=Camera
plain sw 50,46 label=Switch
server web 90,20 ip=192.168.1.80/24 label="Web server"
server store 90,78 ip=192.168.1.90/24 label="Backup server"
anna -- sw
ben -- sw
lena -- sw
cam -- sw rate=20
web -- sw
store -- sw`,
    more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }, store: { serve: { iperf: true, http: { '/': 'Backup\n' } } }},
    open: 'anna',
    h: 280,
    cap: '*',
    keep: true,
    play: `@anna
ping -c 2 192.168.1.11
curl http://192.168.1.80/
@cam
iperf3 -c 192.168.1.90 -t 1 -b 2M
@lena
curl http://192.168.1.80/`,
    goals: [
    { t: 'You used a filter with an address', f: function (n, h) { return (h.filtered(/ip\.(addr|src|dst)\s*==/)); } }
  ],
    ask: [
    { q: 'Who sends the most?', options: [['The web server', 'It only sent two small pages.'], ['Anna', 'Try <code>ip.src == 192.168.1.10</code> and look at the number of packets.'], ['Lena', 'She only opened one page.'], ['The camera, 192.168.1.77', 'Far more packets than anybody else, and nearly all of them full.']], answer: 3 },
    { q: 'Which filter shows only what the camera sends to the backup server?', options: [['<code>ip.addr == 192.168.1.77 || ip.addr == 192.168.1.90</code>', 'With "or" you also get everything else that touches one of them.'], ['<code>host 192.168.1.77 and 192.168.1.90</code>', 'That is close to the language of tcpdump, not of the packet list.'], ['<code>ip.src == 192.168.1.77 &amp;&amp; ip.dst == 192.168.1.90</code>', 'Direction matters: src and dst.']], answer: 2 }
  ],
    hint: 'Try <code>ip.src ==</code> with one address after the other, and compare the number of packets next to the filter.'
  }
});

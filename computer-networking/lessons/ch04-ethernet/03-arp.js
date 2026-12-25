window.LESSONS.push({
  id: 'arp',
  title: 'ARP',
  summary: 'How a computer finds a MAC address for an IP address, and what goes wrong when the answer is old.',
  sections: [
    {
      heading: 'Two addresses, one question',
      html: `
<p>A program knows the IP address of its partner. But the frame needs a <b>MAC address</b>. So the computer has to ask, and it does so with the <b>Address Resolution Protocol</b>:</p>
<ol><li>"<b>Who has</b> 192.168.1.11? Tell 192.168.1.10." The question goes to everybody, as a broadcast.</li><li>"192.168.1.11 <b>is at</b> 02:b1:00:00:20:01." Only the owner answers, directly to the one who asked.</li></ol>
<p>The answer goes into the <b>ARP cache</b> (Linux calls it the neighbour table), so that nobody has to ask again for each packet.</p>
`
    },
    {
      heading: 'Look at the cache',
      html: `
<div class="tbl"><table><tr><th>System</th><th>Command</th></tr><tr><td>Linux</td><td><code>ip neigh</code></td></tr><tr><td>macOS</td><td><code>arp -a</code></td></tr><tr><td>Windows</td><td><code>arp -a</code></td></tr><tr><td>Cisco</td><td><code>show ip arp</code></td></tr></table></div>
<p>On Linux, an entry has a state. <code>REACHABLE</code> means recently confirmed. <code>STALE</code> means old, but still used, and checked at the next chance. <code>FAILED</code> means that nobody answered.</p>
`
    },
    {
      heading: 'For far addresses, ask for the router',
      html: `
<p>For a partner in <b>another</b> network, a computer doesn't ask for the partner's MAC address. It asks for the MAC address of its <b>default gateway</b> and hands the packet to it. Chapter 7 shows how it decides.</p>
`
    },
    {
      heading: 'Two special cases',
      html: `
<p><b>A gratuitous ARP</b> is an announcement that nobody asked for: "192.168.1.1 is at …". A device sends it after it got an address, or when a backup router takes over, so that everybody corrects their cache.</p>
<p><b>ARP believes everybody.</b> There is no proof that the answer is honest. An attacker can claim to be the router and read everything. Switches can stop this with Dynamic ARP Inspection, see Chapter 20.</p>
`,
      tip: 'If a new device with an old IP address can\'t be reached for some minutes, think of an old ARP entry at its partners. On Linux, <code>sudo ip neigh flush all</code> deletes the cache, on Windows <code>arp -d *</code>.'
    }
  ],
  exercises: [
    {
      id: 'arp-1',
      title: 'Watch the question',
      instructions: `<ol><li>On Anna's computer, look at the empty cache with <code>ip neigh</code>.</li><li>Ping Ben, then ping him again. How many ARP questions do you see in the packet list?</li><li>Ping <code>192.168.1.99</code>. Nobody has that address. Look at the cache once more.</li></ol>`,
      kind: 'net',
      net: `pc anna 14,50 ip=192.168.1.10/24
plain sw 50,50 label=Switch
pc ben 86,18 ip=192.168.1.11/24
pc cleo 86,82 ip=192.168.1.13/24
anna -- sw
ben -- sw
cleo -- sw`,
      open: 'anna',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'Anna\'s computer knows Ben\'s MAC address', f: function (n, h) { return (h.seen('arp', 'anna') > 0 && h.saw('anna', /from 192\.168\.1\.11/)); } },
      { t: 'You asked for an address that nobody has', f: function (n, h) { return (h.ran('anna', /ping .*192\.168\.1\.99/)); } },
      { t: 'You saw a failed entry in the cache', f: function (n, h) { return (h.saw('anna', /192\.168\.1\.99.*(FAILED|INCOMPLETE)/)); } }
    ],
      ask: [
      { q: 'Why does Cleo\'s computer not answer Anna\'s question about 192.168.1.11?', options: [['It gets the question, sees that it isn\'t meant, and stays silent', 'Only the owner of the address answers.'], ['It answers, but the switch blocks it', 'Look at the packet list with "all" cables.'], ['It never gets the question', 'Broadcasts reach everybody.']], answer: 0 }
    ],
      solution: `@anna
ip neigh
ping -c 1 192.168.1.11
ping -c 1 192.168.1.99
ip neigh`
    },
    {
      id: 'arp-2',
      title: 'Whose MAC address does the computer ask for?',
      instructions: `<p>Anna's computer has 192.168.1.10/24, its gateway is 192.168.1.1.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The partner itself', 'The gateway'],
      items: [
      { text: 'The printer 192.168.1.30', bucket: 'The partner itself', why: '' },
      { text: 'Ben\'s computer 192.168.1.11', bucket: 'The partner itself', why: '' },
      { text: 'The web server 203.0.113.80', bucket: 'The gateway', why: '' },
      { text: 'The DNS server 9.9.9.9', bucket: 'The gateway', why: '' },
      { text: 'The camera 192.168.2.77', bucket: 'The gateway', why: 'Another network, although it looks similar.' }
    ]
    },
    {
      id: 'arp-3',
      title: 'After the new router',
      instructions: `<p>Tom replaces the office router. The new one has the same IP address. For Anna the internet works, for Ben it doesn't, although both are in the same network. After ten minutes, it works for Ben too. What was it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'DNS was slow', why: 'Possible, but the change of router points to ARP.' },
      { text: 'Ben\'s computer still had the MAC address of the old router in its ARP cache', why: 'It sent all frames to a card that no longer exists.' },
      { text: 'The new router was still starting', why: 'Then Anna\'s internet would not have worked either.' },
      { text: 'Ben\'s cable was loose', why: 'That doesn\'t repair itself after ten minutes.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why is the ARP question a broadcast?', options: ['Because broadcasts are faster', 'Because the asker doesn\'t know the MAC address of the partner yet', 'Because the router wants to listen', 'Because IP requires it'], answer: 1, explain: 'It has to reach the owner of the address, whoever that is.' },
    { q: 'You ping a server in another country. Which MAC address stands in the frame as destination?', options: ['The one of the server', 'The one of your default gateway', 'ff:ff:ff:ff:ff:ff', 'Your own'], answer: 1, explain: 'The frame only goes to the next hop.' },
    { q: '<code>ip neigh</code> shows 192.168.1.50 as FAILED. What do you know?', options: ['The address is blocked by a firewall', 'Nobody in this network answered the ARP question', 'The DNS name is wrong', 'The other computer has no web server'], answer: 1, explain: 'A firewall blocks IP packets. ARP works below that, so FAILED means: nobody there, or a cable or VLAN problem.' }
  ],
  project:
  {
    id: 'arp-p',
    title: 'The stale entry',
    instructions: `<p>The web server was replaced this morning. The new one has the same IP address, <code>192.168.1.80</code>. Ben sees the shop. Anna only gets errors. Somebody "optimised" Anna's computer last year.</p>
<ol><li>Compare the caches of Anna and Ben with <code>ip neigh</code>.</li><li>Find out what is different, and repair it on Anna's computer. <code>sudo ip neigh del 192.168.1.80 dev eth0</code> deletes an entry.</li><li>Check with <code>curl http://192.168.1.80/</code>.</li></ol>`,
    kind: 'net',
    net: `pc anna 14,20 ip=192.168.1.10/24
pc ben 14,80 ip=192.168.1.11/24
plain sw 50,50 label=Switch
server web 86,50 ip=192.168.1.80/24 label="New web server"
anna -- sw
ben -- sw
web -- sw`,
    more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }},
    open: 'anna',
    h: 220,
    cap: 'anna',
    play: `@anna
sudo ip neigh add 192.168.1.80 lladdr 02:0d:ea:d0:00:01 dev eth0
@ben
curl http://192.168.1.80/`,
    goals: [
    { t: 'You compared the caches', f: function (n, h) { return (h.ran('anna', /ip n/) && h.ran('ben', /ip n/)); } },
    { t: 'Anna sees the shop again', f: function (n, h) { return (h.saw('anna', /Tables and chairs/)); } }
  ],
    hint: 'An entry with the state PERMANENT was written by hand. It never gets old and is never checked.',
    solution: `@anna
ip neigh
@ben
ip neigh
@anna
sudo ip neigh del 192.168.1.80 dev eth0
curl http://192.168.1.80/`
  }
});

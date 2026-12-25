window.LESSONS.push({
  id: 'why-quic',
  title: 'Why replace TCP?',
  summary: 'One lost packet holds up everything, connecting is slow, and boxes on the way stand in the way of anything new.',
  sections: [
    {
      heading: 'Forty years old, and still good',
      html: `
<p>TCP comes from 1981. It still carries mail, files, databases and a large part of the web. But the web has changed: a page now consists of a hundred files, and half of the visitors are on a phone. Three things get in the way.</p>
`
    },
    {
      heading: '1. One queue for everything',
      html: `
<p>A browser loads many files over <b>one</b> connection. TCP doesn't know that. For TCP, it is a single long row of bytes, and it delivers them strictly in order.</p>
<p>If one packet gets lost, everything behind it has to wait, even files that have nothing to do with the lost packet. This is called <b>head-of-line blocking</b>: the first one in the queue blocks everybody.</p>
`
    },
    {
      heading: '2. Connecting takes long',
      html: `
<p>A round trip is the way to the server and back. To the other side of the world, it takes about 200 ms. Before the first byte of a page arrives, this has to happen:</p>
<div class="tbl"><table><tr><th></th><th>TCP with encryption</th><th>QUIC</th></tr><tr><td>Open the connection</td><td>1 round trip</td><td>1 round trip for both together</td></tr><tr><td>Agree on the encryption</td><td>1 round trip</td><td></td></tr><tr><td>Ask for the page and get it</td><td>1 round trip</td><td>1 round trip</td></tr><tr><td><b>Together</b></td><td><b>3</b></td><td><b>2</b></td></tr></table></div>
<p>With 200 ms, that is 600 against 400 ms. More bandwidth doesn't help at all here.</p>
`
    },
    {
      heading: '3. Boxes on the way',
      html: `
<p>Firewalls, NAT routers and other boxes on the way look into the TCP header. Many of them throw away what they don't know. So whoever adds something new to TCP finds out that it doesn't get through for a part of the people. In addition, TCP is part of the operating system: until a change has reached every phone, it takes years.</p>
<p>This is called <b>ossification</b>: something becomes as hard as bone, because too many others rely on it.</p>
<p>A completely new protocol next to TCP and UDP would have the same problem. Home routers with NAT only know ports from TCP and UDP. That is why <b>QUIC</b> runs <b>inside UDP</b>, and encrypts almost everything. What nobody on the way can read, nobody on the way can get used to.</p>
`,
      tip: 'QUIC began at Google in 2012 and became an internet standard in 2021 (RFC 9000). HTTP/3 is HTTP over QUIC. Today, more than a third of all websites offer it. The name is not an abbreviation any more.'
    }
  ],
  exercises: [
    {
      id: 'why-quic-1',
      title: 'Count the round trips',
      instructions: `<p>The server is far away: 100 ms there and 100 ms back. Load the same page over TCP and over QUIC, and compare the times. <code>-w</code> lets curl write down how long each part took.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.1.11/24 gw=10.0.1.1 label=Anna
router r1 50,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 label=Router
server srv 86,50 ip=10.0.2.80/24 gw=10.0.2.1 label="Far away"
anna -- r1:g0/0 ms=100
r1:g0/1 -- srv`,
      more: {anna: { hosts: { 'shop.birch.example': '10.0.2.80' } }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/': '<h1>Birch & Co.</h1>\n' } } } }},
      open: 'anna',
      h: 260,
      cap: 'anna',
      play: `@anna
ping -c 1 10.0.2.80`,
      goals: [
      { t: 'Load the page over TCP and let curl show the times', f: function (n, h) { return (h.ran('anna', /curl (?!.*http3).*https:.*time_total/) && h.saw('anna', /total 0\.[5-9]/)); } },
      { t: 'Load the page over QUIC with --http3-only', f: function (n, h) { return (h.ran('anna', /curl .*--http3-only.*https:/) && h.saw('anna', /total 0\.[34]/)); } }
    ],
      ask: [
      { q: 'One round trip takes about 200 ms. How many are saved with QUIC?', options: [['Two', 'That would need a visit before this one. The next lesson shows how.'], ['None', 'Compare the two times: they differ by about 200 ms.'], ['One', 'Opening the connection and agreeing on the encryption happen at the same time.']], answer: 2 }
    ],
      hint: '<code>curl -s https://shop.birch.example/ -w "connect %{time_connect}  tls %{time_appconnect}  total %{time_total}\\n"</code>, and the same with <code>--http3-only</code>.<br><code>total</code> is the time until everything had arrived.',
      solution: `@anna
curl -s https://shop.birch.example/ -w "connect %{time_connect}  tls %{time_appconnect}  total %{time_total}\\n"
@wait 1
@anna
curl -s --http3-only https://shop.birch.example/ -w "connect %{time_connect}  tls %{time_appconnect}  total %{time_total}\\n"`
    },
    {
      id: 'why-quic-2',
      title: 'Which problem is it?',
      instructions: `<p>A page consists of 40 pictures. On the train, now and then a packet gets lost. Every time, <b>all</b> the pictures stop for a moment, then many appear at once. What is behind it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The DNS server is slow', why: 'That would only be noticed once, at the beginning.' },
      { text: 'The server is overloaded', why: 'Then the pictures wouldn\'t suddenly come all at once.' },
      { text: 'The bandwidth is too small', why: 'Then the pictures would come slowly, but evenly.' },
      { text: 'Head-of-line blocking', why: 'All the pictures share one TCP connection. Everything behind the gap waits, although it has already arrived.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What does head-of-line blocking mean with TCP?', options: ['The first packet is always the largest', 'After a gap, everything behind it has to wait, even if it belongs to another file', 'The server only answers one visitor at a time', 'The header is too long'], answer: 1, explain: 'TCP only delivers in order, and it doesn\'t know that several files are inside.' },
    { q: 'Why does QUIC run inside UDP and isn\'t a protocol of its own next to it?', options: ['UDP is faster on the cable', 'UDP repeats lost packets', 'Many boxes on the way only let TCP and UDP through', 'To use fewer ports'], answer: 2, explain: 'NAT routers and firewalls need ports that they know.' },
    { q: 'Your server is far away, and every page starts late. What does a line with ten times the bandwidth change?', options: ['The start becomes ten times faster', 'Hardly anything, because the start depends on the round trips', 'It gets slower', 'It saves two round trips'], answer: 1, explain: 'Only fewer round trips or a server nearby help.' }
  ],
  project:
  {
    id: 'why-quic-p',
    title: 'Fast enough for Singapore?',
    instructions: `<p>Birch & Co. now has customers in Singapore. Their round trip takes about 160 ms. Lena wants to know by numbers whether QUIC would be worth it.</p>
<ol><li>Measure one visit over TCP and one over QUIC, with <code>curl -w</code>. Use <code>-o /dev/null -s</code> to hide the page.</li><li>Store both results in the file <code>result.txt</code> on Lena's laptop, one line each, with <code>&gt;</code> and <code>&gt;&gt;</code>.</li></ol>`,
    kind: 'net',
    net: `laptop lena 14,50 ip=10.0.1.12/24 gw=10.0.1.1 label="Lena in Singapore"
router r1 50,50 g0/0=10.0.1.1/24 g0/1=10.0.2.1/24 label=Router
server srv 86,50 ip=10.0.2.80/24 gw=10.0.2.1 label=Shop
lena -- r1:g0/0 ms=80
r1:g0/1 -- srv`,
    more: {lena: { hosts: { 'shop.birch.example': '10.0.2.80' } }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/': '<h1>Birch & Co.</h1>\n' + '<p>A chair.</p>\n'.repeat(300) } } } }},
    open: 'lena',
    h: 260,
    capture: false,
    goals: [
    { t: 'result.txt contains two lines with times', f: function (n, h) { return ((String(h.dev('lena').files['/home/lena/result.txt'] || h.dev('lena').files['result.txt'] || '').match(/0\.\d{3,}/g) || []).length >= 2); } },
    { t: 'One of them was measured over QUIC', f: function (n, h) { return (h.ran('lena', /curl .*--http3-only.*>/)); } },
    { t: 'One of them was measured over TCP', f: function (n, h) { return (h.ran('lena', /curl (?!.*http3).*>/)); } }
  ],
    hint: '<code>curl -s -o /dev/null -w "tcp  %{time_total}\\n" https://shop.birch.example/ &gt; result.txt</code><br><code>&gt;&gt;</code> adds a line to the file, <code>&gt;</code> would overwrite it.',
    solution: `@lena
curl -s -o /dev/null -w "tcp  %{time_total}\\n" https://shop.birch.example/ > result.txt
curl -s -o /dev/null --http3-only -w "quic %{time_total}\\n" https://shop.birch.example/ >> result.txt
cat result.txt`
  }
});

window.LESSONS.push({
  id: 'quic-inside',
  title: 'How QUIC works',
  summary: 'Streams, built-in encryption, a faster start, and why the fastest start has a catch.',
  sections: [
    {
      heading: 'Many streams, one connection',
      html: `
<p>A QUIC connection contains as many <b>streams</b> as you like. Each stream is a row of bytes of its own, in the right order. If a packet is lost, only the streams wait that had something in this packet.</p>
<p>One packet is made of <b>frames</b>, small parts, each with its own purpose:</p>
<div class="tbl"><table><tr><th>Frame</th><th>What for?</th></tr><tr><td>STREAM</td><td>contents of one stream, with stream number and position</td></tr><tr><td>ACK</td><td>I have received these packets</td></tr><tr><td>CRYPTO</td><td>the messages for agreeing on the encryption</td></tr><tr><td>MAX_DATA</td><td>you may send this much more (the window from TCP)</td></tr><tr><td>PING</td><td>are you still there?</td></tr></table></div>
<p>A few things are done better than in TCP. Every packet gets a <b>new number</b>, even if the contents are being repeated. So it is always clear which one was acknowledged. And there is a window for each stream as well as for the whole connection.</p>
`
    },
    {
      heading: 'Encryption is built in',
      html: `
<p>There is no QUIC without encryption. It uses TLS 1.3, the same as with HTTPS. Chapter 17 explains it in detail. Even the packet number and the ACKs are encrypted. From outside, only this can be seen: addresses and ports, that it is QUIC, the length, and a <b>connection ID</b>.</p>
`
    },
    {
      heading: 'The start, step by step',
      html: `
<ul><li><b>Initial</b>: Anna's computer sends the greeting of TLS. The packet is filled up to at least 1200 bytes. That way, nobody can make a server send big answers with tiny packets.</li><li><b>Handshake</b>: the server proves with its certificate who it is. From here on, everything is encrypted with secret keys.</li><li><b>1-RTT</b>: the actual contents. "RTT" is the round trip.</li></ul>
`
    },
    {
      heading: '0-RTT: no waiting at all',
      html: `
<p>If you have been to a server before, it has given you a <b>ticket</b>. Next time, your browser sends the ticket <b>and the question at once</b> in the first packet. The answer arrives after a single round trip. This is called <b>0-RTT</b>, because nothing is spent on the greeting.</p>
<p>There is a catch. Somebody on the way can't read this first packet, but can <b>copy it and send it a second time</b>. The server can't tell it from the first one at once. This is called a <b>replay</b>.</p>
<p>So 0-RTT may only carry things that do no harm if they happen twice: loading a page, yes. "Transfer 100 dollars", never. Servers can refuse such a question with the code <code>425 Too Early</code>. The browser then asks again in the normal way.</p>
`
    },
    {
      heading: 'How does the browser know?',
      html: `
<p>A browser can't see from the address whether a server speaks QUIC. It learns it in one of two ways:</p>
<ul><li>The server says so in an answer over TCP: <code>alt-svc: h3=":443"; ma=86400</code>. From the next time on, the browser uses QUIC.</li><li>The name server says so: the record <code>HTTPS</code> contains <code>alpn="h3,h2"</code>. Then even the first visit can use QUIC.</li></ul>
<p>Usually the browser tries <b>both at the same time</b>, and takes what answers first. If a company blocks UDP port 443, the page still loads, just over TCP.</p>
`
    }
  ],
  exercises: [
    {
      id: 'quic-inside-1',
      title: 'Back again, with a ticket',
      instructions: `<p>Visit the shop over QUIC twice. The second time, send the question together with the greeting: <code>--tls-earlydata</code>.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Shop
anna -- sw ms=50
sw -- srv`,
      more: {anna: { hosts: { 'shop.birch.example': '10.0.0.80' } }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/': '<h1>Birch & Co.</h1>\n' } } } }},
      open: 'anna',
      h: 250,
      cap: 'anna',
      play: `@anna
ping -c 1 10.0.0.80`,
      goals: [
      { t: 'Visit https://shop.birch.example/ with --http3-only and show the time', f: function (n, h) { return (h.ran('anna', /curl (?!.*earlydata).*--http3-only.*time_total/) && h.saw('anna', /0\.2\d/)); } },
      { t: 'Visit it again with --tls-earlydata, and get it in about 100 ms', f: function (n, h) { return (h.ran('anna', /tls-earlydata/) && h.saw('anna', /0\.1\d\d/)); } }
    ],
      ask: [
      { q: 'Which of these requests may be sent with 0-RTT?', options: [['POST /order', 'A copy of this packet would order a second time.'], ['POST /transfer?amount=100', 'The best example of what must not happen.'], ['GET /chairs', 'Loading it twice does no harm.']], answer: 2 }
    ],
      hint: '<code>curl --http3-only -w "%{time_total}\\n" https://shop.birch.example/</code>',
      solution: `@anna
curl --http3-only -w "%{time_total}\\n" https://shop.birch.example/
curl --http3-only --tls-earlydata -w "%{time_total}\\n" https://shop.birch.example/`
    },
    {
      id: 'quic-inside-2',
      title: 'What can somebody on the way see?',
      instructions: `<p>Anna loads a page over QUIC. Her provider looks at every packet.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Can be seen', 'Hidden'],
      items: [
      { text: 'The address of the server', bucket: 'Can be seen', why: 'Without it, no router could deliver the packet.' },
      { text: 'That it is UDP port 443', bucket: 'Can be seen', why: 'The UDP header is not encrypted.' },
      { text: 'How much data is sent', bucket: 'Can be seen', why: 'The length of the packets, and the times.' },
      { text: 'Which page of the shop she opens', bucket: 'Hidden', why: 'It is inside the encrypted part.' },
      { text: 'Which packets have been acknowledged', bucket: 'Hidden', why: 'With TCP it could be seen, with QUIC it is encrypted.' },
      { text: 'The packet number', bucket: 'Hidden', why: 'Even this one.' }
    ]
    }
  ],
  quiz: [
    { q: 'Three pictures travel in three streams. A packet with a piece of picture 2 is lost. What happens?', options: ['All three wait', 'Only picture 2 waits', 'The connection is closed', 'Picture 2 stays incomplete'], answer: 1, explain: 'Every stream has its own order. The lost piece is sent again.' },
    { q: 'Why must "Buy now" not be sent with 0-RTT?', options: ['It is too long for the first packet', '0-RTT isn\'t encrypted', 'Somebody could copy the packet and send it again, and it would be bought twice', 'The server wouldn\'t know the price'], answer: 2, explain: '0-RTT is encrypted, but not protected against replays.' },
    { q: 'A company blocks UDP on port 443. What do the employees notice?', options: ['No page with HTTP/3 opens any more', 'Almost nothing: the browser uses TCP instead', 'Pages load unencrypted', 'They have to change a setting'], answer: 1, explain: 'Every website that offers HTTP/3 also offers HTTP/2 or HTTP/1.1.' }
  ],
  project:
  {
    id: 'quic-inside-p',
    title: 'Turn on HTTP/3',
    instructions: `<p>The shop already speaks HTTP/3. Still, all customers only get HTTP/1.1. The provider of the server says: "The firewall on the server is your business."</p>
<p>Find out why, and fix it without opening more than necessary.</p>`,
    kind: 'net',
    net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Shop
anna -- sw ms=10
sw -- srv`,
    more: {anna: { hosts: { 'shop.birch.example': '10.0.0.80' } }, srv: { fw: { on: true, def: 'deny', rules: [{ act: 'allow', port: 22, proto: 'tcp' }, { act: 'allow', port: 443, proto: 'tcp' }] }, serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/': '<h1>Birch & Co.</h1>\n' } } } }},
    open: 'srv',
    h: 230,
    capture: false,
    goals: [
    { t: 'The page can be loaded with HTTP/3', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/', { http3: 'only' }).status === 200); } },
    { t: 'It still works over TCP as well', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200); }, keep: true },
    { t: 'The firewall is on, and other UDP ports stay closed', f: function (n, h) { return (h.dev('srv').fw.on && !h.dev('srv').fw.rules.some((r) => r.act === 'allow' && !r.port) && h.dev('srv').fw.def !== 'allow'); }, keep: true },
    { t: 'You have seen HTTP/3 in an answer on Anna\'s laptop', f: function (n, h) { return (h.saw('anna', /HTTP\/3 200/)); } }
  ],
    hint: '<code>curl -v --http3-only https://shop.birch.example/</code> shows what happens. <code>sudo ufw status</code> on the server lists the rules.<br>QUIC runs over UDP, and the rule is only for TCP.',
    solution: `@anna
curl -v --http3-only https://shop.birch.example/
@wait 25
@srv
sudo ufw status
sudo ufw allow 443/udp
@anna
curl -v --http3-only https://shop.birch.example/`
  }
});

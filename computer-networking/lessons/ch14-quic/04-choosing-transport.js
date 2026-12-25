window.LESSONS.push({
  id: 'choosing-transport',
  title: 'Choosing a transport',
  summary: 'TCP, UDP or QUIC? Five real apps, and what decides.',
  sections: [
    {
      heading: 'Four questions',
      html: `
<p>You have to choose a transport for a program. These questions almost always settle it:</p>
<ol><li><b>May something be missing?</b> If a late piece is worthless, as in a call, don't have it repeated.</li><li><b>Does everything belong in one row?</b> A file, yes. A hundred pictures, no.</li><li><b>Will the user move?</b> Then QUIC is worth it.</li><li><b>What is already there?</b> A library that has been tested for years beats everything you build yourself.</li></ol>
`
    },
    {
      heading: 'The honest comparison',
      html: `
<div class="tbl"><table><tr><th></th><th>TCP</th><th>UDP</th><th>QUIC</th></tr><tr><td>Lost pieces repeated</td><td>yes</td><td>no</td><td>yes, or no if you want</td></tr><tr><td>Several rows side by side</td><td>no</td><td>you build it</td><td>yes</td></tr><tr><td>Encryption</td><td>extra, with TLS</td><td>extra, with DTLS</td><td>always</td></tr><tr><td>Survives a change of address</td><td>no</td><td>you build it</td><td>yes</td></tr><tr><td>Gets through firewalls</td><td>almost everywhere</td><td>often blocked</td><td>sometimes blocked</td></tr><tr><td>Work for the processor</td><td>little, helped by the network card</td><td>little</td><td>more</td></tr><tr><td>Who does the work?</td><td>the operating system</td><td>you</td><td>a library inside the program</td></tr></table></div>
<p>QUIC is not better everywhere. Inside a data centre, with short ways and hardly any loss, TCP needs less processor time. And if a company blocks UDP, you need TCP as a second way anyway.</p>
`,
      tip: 'QUIC can also send <b>datagrams</b> that are not repeated (RFC 9221). A game or a call can then use one connection for both: the chat reliably, the voice quickly.'
    },
    {
      heading: 'What else is there?',
      html: `
<ul><li><b>WebRTC</b>: calls in the browser. It brings everything along: finding a way through NAT, encryption, UDP.</li><li><b>WebTransport</b>: QUIC streams and datagrams for your own web page.</li><li><b>MoQ</b> (Media over QUIC): live video for very many viewers with little delay. At the end of 2026, it is still a draft.</li><li><b>MPTCP</b>: TCP over several ways at once.</li><li><b>SCTP</b>: streams and several addresses, already in the year 2000. Mobile networks use it internally. On the open internet, NAT routers stop it. That is exactly the problem QUIC avoids with UDP.</li></ul>
`,
      tip: 'Don\'t write your own reliable protocol over UDP unless you want to learn from it. In Chapter 15 you will do exactly that, and then you will know why.'
    }
  ],
  exercises: [
    {
      id: 'choosing-transport-1',
      title: 'Which transport fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['TCP', 'UDP', 'QUIC'],
      items: [
      { text: 'A database in the same data centre', bucket: 'TCP', why: 'Short way, no loss, everything in one row. And that is what the database speaks.' },
      { text: 'SSH to a router', bucket: 'TCP', why: 'One row of characters, and it should get through everywhere.' },
      { text: 'Asking a name server', bucket: 'UDP', why: 'One question, one answer. If it is lost, ask again.' },
      { text: '200 sensors that send a temperature every second', bucket: 'UDP', why: 'If one value is missing, the next one comes in a second.' },
      { text: 'A shop app with many pictures, used on the bus', bucket: 'QUIC', why: 'Many files side by side, loss, and changing networks.' },
      { text: 'A web page for visitors all over the world', bucket: 'QUIC', why: 'Fewer round trips at the start. The browser does it by itself, as HTTP/3.' }
    ]
    },
    {
      id: 'choosing-transport-2',
      title: 'The voice is a second late',
      instructions: `<p>A colleague has built a voice call over TCP. In the office it is perfect. On the train, the voice gets later and later, up to several seconds. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The microphone is broken', why: 'It works in the office.' },
      { text: 'TCP doesn\'t work on trains', why: 'It does, only more slowly.' },
      { text: 'The train has too little bandwidth', why: 'A voice needs only about 50 kbit/s.' },
      { text: 'TCP repeats lost pieces and holds everything behind them back', why: 'A lost piece of voice is useless after 200 ms. TCP brings it anyway, and all the rest waits.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Your company firewall blocks UDP on port 443. What must a program that uses QUIC be able to do?', options: ['Open the port by itself', 'Use TCP as a second way', 'Send bigger packets', 'Nothing, QUIC gets through everything'], answer: 1, explain: 'Browsers do exactly this. Without a second way, some users are left out.' },
    { q: 'Two servers in the same data centre exchange a lot of data. Why is TCP often still the better choice here?', options: ['QUIC doesn\'t work without the internet', 'TCP is encrypted by itself', 'Hardly any loss and short ways: the advantages of QUIC count for little, and TCP needs less processor time', 'QUIC only allows small files'], answer: 2, explain: 'Network cards have helped with TCP for many years.' },
    { q: 'A program needs both: chat messages that have to arrive, and a voice that must not be late. What can QUIC offer?', options: ['Only one of the two', 'Streams for the chat and datagrams for the voice, in one connection', 'Everything is repeated, even the voice', 'A second connection over TCP is always necessary'], answer: 1, explain: 'Datagrams are not repeated (RFC 9221).' }
  ],
  project:
  {
    id: 'choosing-transport-p',
    title: 'Five apps, five decisions',
    instructions: `<p>Birch & Co. wants to have five programs built. Decide for each: TCP, UDP or QUIC (or a finished building block that uses one of them). Give the reason in one or two sentences, and say what should happen if the transport is blocked.</p>
<ol><li>The app with the furniture catalogue, with hundreds of photos.</li><li>Video advice: a customer shows the living room, and Lena answers.</li><li>The nightly backup from the shop to the storage, 200 GB, over a fixed line.</li><li>Humidity sensors in the wood store, one value per minute.</li><li>A live auction: one video for 5,000 viewers, and bids that must not get lost.</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'The five decisions', placeholder: '1. Catalogue app: ... because ...', rows: 4 }, { label: 'If it is blocked', placeholder: 'If UDP is blocked at the customer\'s, then ...', rows: 4 }],
    checklist: ['Every decision has a reason that comes from the program, not from fashion', 'I have thought about loss, changing networks and firewalls', 'For the auction, I have treated the video and the bids differently'],
    model: `<p><b>1. Catalogue: QUIC, as HTTP/3.</b> Many pictures side by side, on phones that change networks. I don't have to build anything: the system's HTTP library does it, and falls back to HTTP/2 over TCP if UDP is blocked.</p>
<p><b>2. Video advice: WebRTC, so UDP.</b> A late picture is worthless. WebRTC also finds the way through NAT. If UDP is blocked, it goes through a relay server (TURN), over TCP port 443 if necessary. That is worse, but better than nothing.</p>
<p><b>3. Backup: TCP.</b> One long row of bytes over a fixed line without loss, and it needs little processor time. Encrypted with SSH or TLS. It must be able to continue after an interruption, and that is the task of the backup program.</p>
<p><b>4. Sensors: UDP, or a finished protocol such as CoAP or MQTT.</b> With one value per minute, a single lost one doesn't matter. If the values are needed as proof for customers, I take MQTT over TCP, because then each value has to arrive.</p>
<p><b>5. Auction: two ways.</b> The video may drop pictures, so WebRTC, or ordinary streaming if a few seconds of delay are all right. The bids go over HTTPS, so reliably, with a number for each bid. If one is sent twice, it still only counts once.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

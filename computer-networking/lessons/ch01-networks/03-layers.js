window.LESSONS.push({
  id: 'layers',
  title: 'Layers',
  summary: 'The TCP/IP and OSI models, and how each layer wraps the one above.',
  sections: [
    {
      heading: 'Divide the work',
      html: `
<p>Sending a web page from one continent to another needs many different skills: turning bits into light, finding a way across 15 networks, noticing lost pieces, and understanding what a web page is. No single protocol does it all. The work is divided into <b>layers</b>, and each layer solves one problem and leaves the rest to the others.</p>
<div class="tbl"><table><tr><th>Layer</th><th>Its question</th><th>Examples</th><th>Its address</th></tr><tr><td><b>Application</b></td><td>What do we want to say?</td><td>HTTP, DNS, SMTP</td><td>Names, such as <code>www.birch.example</code></td></tr><tr><td><b>Transport</b></td><td>Which program? Did all of it arrive?</td><td>TCP, UDP</td><td>Port number, such as 443</td></tr><tr><td><b>Internet</b></td><td>Which computer, anywhere in the world?</td><td>IPv4, IPv6</td><td>IP address, such as <code>203.0.113.80</code></td></tr><tr><td><b>Link</b></td><td>Who takes it over the next cable?</td><td>Ethernet, Wi-Fi</td><td>MAC address, such as <code>02:b1:00:00:10:01</code></td></tr></table></div>
<p>This is the <b>TCP/IP model</b>, the one that real networks use.</p>
`
    },
    {
      heading: 'Wrapping',
      html: `
<p>On the way down, each layer puts its own <b>header</b> in front of what it got from above. It treats the inside as a sealed parcel. This is called <b>encapsulation</b>. At the other end the headers come off again, one by one.</p>
`
    },
    {
      heading: 'The names of the parcels',
      html: `
<p>The same data has a different name on each layer. People mix them up in daily talk, but it helps to know the exact words:</p>
<ul><li>With a TCP header it is a <b>segment</b>, with a UDP header a <b>datagram</b>.</li><li>With an IP header it is a <b>packet</b>.</li><li>With an Ethernet header it is a <b>frame</b>.</li></ul>
<p>In our railway, the letter is the message, the crate with the address label is the packet, and the wagon is the frame. The crate stays the same from start to end. The wagon is exchanged at every router.</p>
`
    },
    {
      heading: 'The seven OSI layers',
      html: `
<p>You will also hear people talk about "layer 2" or "a layer 7 problem". These numbers come from an older model with seven layers, <b>OSI</b>. Its protocols never took off, but its numbers are part of everyday speech.</p>
<div class="tbl"><table><tr><th>OSI</th><th>Name</th><th>In this course</th></tr><tr><td>7</td><td>Application</td><td>HTTP, DNS, mail</td></tr><tr><td>6</td><td>Presentation</td><td>Part of the application, for example text encoding</td></tr><tr><td>5</td><td>Session</td><td>Part of the application</td></tr><tr><td>4</td><td>Transport</td><td>TCP, UDP, QUIC</td></tr><tr><td>3</td><td>Network</td><td>IP, routing</td></tr><tr><td>2</td><td>Data link</td><td>Ethernet, Wi-Fi, VLANs, switches</td></tr><tr><td>1</td><td>Physical</td><td>Cables, light, radio</td></tr></table></div>
<p>So a <b>layer 2 switch</b> reads MAC addresses, a <b>layer 3 switch</b> can also route, and a <b>layer 7 load balancer</b> understands HTTP.</p>
`,
      tip: 'Remember the order from bottom to top with a sentence: <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way.'
    }
  ],
  exercises: [
    {
      id: 'layers-1',
      title: 'Open a real packet',
      instructions: `<p>Anna fetches a page from the shop's web server. Type <code>curl http://192.168.1.80/</code> on her computer. Then find the packet with <code>GET / HTTP/1.1</code> in the list under the map and click it. The inspector shows one box per layer, from the outside in.</p>
<p>Which layers do you see? Click the names to open them.</p>`,
      kind: 'net',
      net: `pc anna 18,50 ip=192.168.1.10/24
plain sw 50,50 label=Switch
server web 82,50 ip=192.168.1.80/24 label="Web server"
anna -- sw
web -- sw`,
      more: {web: { serve: { http: { '/': '<h1>Birch & Co.</h1>\n<p>Tables and chairs, made to last.</p>\n' } } }},
      open: 'anna',
      h: 250,
      cap: 'anna',
      goals: [
      { t: 'Anna has the page', f: function (n, h) { return (h.saw('anna', /Tables and chairs/)); } },
      { t: 'You opened the question or the answer in the packet list', f: function (n, h) { return (h.opened('http')); } }
    ],
      hint: 'Write <code>http</code> into the filter above the packet list. Two packets remain: the question and the answer.',
      solution: `@anna
curl http://192.168.1.80/`
    },
    {
      id: 'layers-2',
      title: 'Pack it for the journey',
      instructions: `<p>A browser sends a request. Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The browser writes the message: GET /tables', 'TCP adds port numbers and the number of the first byte', 'IP adds the addresses of the sender and of the final receiver', 'Ethernet adds the addresses for the next cable', 'The network card turns the bits into signals'],
      explain: 'From the top layer to the bottom. The receiver goes through the same list backwards.'
    }
  ],
  quiz: [
    { q: 'Which layer is responsible for getting a packet to a computer on another continent?', options: ['Link', 'Internet', 'Transport', 'Application'], answer: 1, explain: 'The internet layer, with IP addresses. The link layer only gets it over the next cable.' },
    { q: 'Somebody says: "This is a layer 2 problem." Where do you look first?', options: ['At the web application', 'At the IP addresses and routes', 'At switches, MAC addresses and VLANs', 'At the TCP port'], answer: 2, explain: 'Layer 2 is the data link layer: Ethernet and Wi-Fi.' },
    { q: 'What happens to the Ethernet header when a packet passes a router?', options: ['It stays the same until the end', 'It is removed, and the packet gets a new one for the next link', 'It is encrypted', 'It is copied into the IP header'], answer: 1, explain: 'A new wagon at every router. The IP packet inside goes on.' }
  ],
  project:
  {
    id: 'layers-p',
    title: 'Explain it to Anna',
    instructions: `<p>Anna owns the furniture shop and has never heard of layers. She asks: "Why do we need four addresses to load one page: a name, a port, an IP address and a MAC address?" Write her an answer in plain words.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What each of the four is for', placeholder: 'The name is for people. The port says which program ...', rows: 4 }, { label: 'A comparison from daily life', placeholder: 'Think of a letter to a company ...', rows: 4 }],
    checklist: ['I explained each of the four in one sentence', 'I said which of them change on the way and which stay', 'I used no word that Anna would have to look up'],
    model: `<p><b>Each of them answers another question.</b> The name, <code>www.birch.example</code>, is for people, because nobody remembers numbers. The IP address says which computer in the whole world is meant. The port says which program on that computer should get the message, because one computer runs many. The MAC address says who takes the message over the next stretch.</p>
<p><b>It is like a parcel to a big company.</b> The company name is what you know. The street address brings the parcel to the right building. The room number brings it to the right person. And the MAC address is the name of the driver who carries it to the next depot.</p>
<p><b>What changes on the way?</b> Only the last one. At every depot another driver takes over. The street address and the room number stay on the parcel until it arrives.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

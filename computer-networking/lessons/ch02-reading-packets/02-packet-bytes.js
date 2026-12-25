window.LESSONS.push({
  id: 'packet-bytes',
  title: 'A packet, byte by byte',
  summary: 'Every field of a real frame, from Ethernet to the data.',
  sections: [
    {
      heading: 'One frame, five parts',
      html: `
<p>Below is a real packet of the lab: Anna's browser asks the shop's web server for a page. The bytes follow each other without any gaps. A receiver finds its way because every header says what comes next.</p>
<ul><li><b>Ethernet, 14 bytes.</b> Where to on this cable, from whom, and what is inside: <code>08 00</code> means IPv4.</li><li><b>IPv4, 20 bytes.</b> From which computer to which, how long, how many more routers it may pass, and what is inside: 6 means TCP.</li><li><b>TCP, 20 bytes or more.</b> From which port to which, and which part of the conversation this is.</li><li><b>The data.</b> What the program wrote.</li><li><b>A check value</b> of 4 bytes at the very end. The network card makes and removes it, so captures usually don't show it.</li></ul>
`
    },
    {
      heading: 'The Ethernet header',
      html: `
<div class="tbl"><table><tr><th>Bytes</th><th>Field</th><th>Meaning</th></tr><tr><td>6</td><td>Destination MAC</td><td>The network card that should take the frame. <code>ff:ff:ff:ff:ff:ff</code> means everybody</td></tr><tr><td>6</td><td>Source MAC</td><td>The card that sent it</td></tr><tr><td>2</td><td>Type</td><td>What is inside: <code>0800</code> IPv4, <code>86dd</code> IPv6, <code>0806</code> ARP</td></tr></table></div>
`
    },
    {
      heading: 'The IPv4 header',
      html: `
<div class="tbl"><table><tr><th>Field</th><th>Meaning</th></tr><tr><td>Version and header length</td><td>4, and how long this header is, usually 20 bytes</td></tr><tr><td>Differentiated services</td><td>A mark for priority. Chapter 22 uses it</td></tr><tr><td>Total length</td><td>Header and data together, in bytes</td></tr><tr><td>Identification, flags, fragment offset</td><td>For packets that had to be cut up. "Don't fragment" is almost always set</td></tr><tr><td><b>Time to live (TTL)</b></td><td>Each router subtracts 1. At 0 the packet is thrown away, so nothing can run in circles for ever</td></tr><tr><td><b>Protocol</b></td><td>1 ICMP, 6 TCP, 17 UDP</td></tr><tr><td>Header checksum</td><td>Finds damaged headers</td></tr><tr><td><b>Source and destination address</b></td><td>The two ends of the journey</td></tr></table></div>
`,
      tip: 'The TTL tells you something about the sender: Linux and macOS start with 64, Windows with 128, many routers with 255. A packet that arrives with 116 probably left a Windows machine and passed 12 routers.'
    }
  ],
  exercises: [
    {
      id: 'packet-bytes-1',
      title: 'Read the header',
      instructions: `<p>Open the packets from the lab and answer the questions. Start with the filter <code>ip</code>, so that you see only IP packets.</p>`,
      kind: 'net',
      net: `laptop lena 8,50 ip=192.168.1.12/24 gw=192.168.1.1
router r1 36,50 host=R1
router r2 64,50 host=R2
server web 92,50 ip=203.0.113.80/24 gw=203.0.113.1 label="Web server"
lena -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- web
config r1
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
 interface g0/1
  ip address 198.51.100.1 255.255.255.252
  no shutdown
 ip route 0.0.0.0 0.0.0.0 198.51.100.2
end
config r2
 interface g0/0
  ip address 203.0.113.1 255.255.255.0
  no shutdown
 interface g0/1
  ip address 198.51.100.2 255.255.255.252
  no shutdown
 ip route 192.168.1.0 255.255.255.0 198.51.100.1
end`,
      more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }},
      open: 'lena',
      h: 220,
      cap: 'lena',
      keep: true,
      play: `@lena
curl http://203.0.113.80/`,
      goals: [
      { t: 'You opened an answer of the web server', f: function (n, h) { return (h.opened('ip.src == 203.0.113.80')); } }
    ],
      ask: [
      { q: 'Lena\'s computer receives the server\'s packets with which time to live?', options: [['255', 'Only routers and ICMP errors start that high here.'], ['64', 'That is what the server starts with. Look at a packet from 203.0.113.80 as it arrives at Lena.'], ['62', 'It started with 64 and passed two routers.']], answer: 2 },
      { q: 'Which destination MAC address do Lena\'s packets to the web server carry?', options: [['The one of the web server', 'The server is in another network. Its MAC address never leaves that network.'], ['The one of the router R1', 'The frame only goes to the next hop.'], ['<code>ff:ff:ff:ff:ff:ff</code>', 'That is only for messages to everybody, such as an ARP question.']], answer: 1 },
      { q: 'What is the destination port of Lena\'s request?', options: [['443', 'That would be HTTPS.'], ['A random high number', 'That is the source port, on Lena\'s side.'], ['80', 'The usual port for HTTP without encryption.']], answer: 2 }
    ],
      hint: 'Filter with <code>ip.src == 203.0.113.80</code> for the answers. The time to live is in the Internet Protocol box.'
    },
    {
      id: 'packet-bytes-2',
      title: 'In which order do the fields stand on the cable?',
      instructions: `<p>Sort them from the first byte to the last.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Destination MAC address', 'Source MAC address', 'Type: IPv4', 'Time to live', 'Source IP address', 'Destination port', 'GET / HTTP/1.1']
    }
  ],
  quiz: [
    { q: 'How does a computer know that an Ethernet frame contains an IPv6 packet?', options: ['From the length of the frame', 'From the type field: 86dd', 'It asks the sender', 'From the destination port'], answer: 1, explain: 'Every header names what comes next. For Ethernet it is the type field.' },
    { q: 'What does a router do with the time to live?', options: ['It sets it back to 64', 'It subtracts 1 and throws the packet away at 0', 'It adds the time that has passed in seconds', 'Nothing, only the receiver reads it'], answer: 1, explain: 'In spite of its name, it counts routers, not seconds.' },
    { q: 'A packet arrives with a TTL of 121. What is the most likely story?', options: ['It left a Windows computer with 128 and passed 7 routers', 'It left a Linux computer with 64 and gained 57', 'It has been on its way for 121 seconds', 'It will arrive in 121 ms'], answer: 0, explain: 'Start values are 64, 128 or 255. The next higher one is 128, and 128 minus 121 is 7.' }
  ],
  project:
  {
    id: 'packet-bytes-p',
    title: 'A page from the logbook',
    instructions: `<p>Choose any TCP packet from the lab above and describe it in a report for Ben, who has never seen one. Name at least six fields with their values, and explain what each value tells you.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The Ethernet and IP part', placeholder: 'It goes from ... to ...', rows: 4 }, { label: 'The TCP part and the data', placeholder: '...', rows: 4 }],
    checklist: ['I named six fields with real values', 'I explained the TTL', 'I said which addresses are only for this cable'],
    model: `<p><b>This is the request that Lena's laptop sent for our web page.</b> The Ethernet header says that the frame goes from Lena's network card to the card of our router, <code>02:b1:...</code>. Both addresses are only for this one cable. The type <code>0800</code> says that IPv4 follows.</p>
<p><b>The IP header</b> names the two real ends: from 192.168.1.12 to 203.0.113.80. The total length is a bit over 100 bytes. The time to live is 64, a typical first value of Linux. The protocol number 6 says that TCP follows.</p>
<p><b>The TCP header</b> goes to port 80, where web servers listen, and comes from a port that Lena's computer picked at random. The flags PSH and ACK say: here is data, please hand it over right away.</p>
<p><b>Then comes the text itself</b>: <code>GET / HTTP/1.1</code>. Everybody on the way can read it, because it isn't encrypted.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'handshake',
  title: 'The TCP handshake',
  summary: 'SYN, SYN-ACK, ACK, sequence numbers, refused or ignored.',
  sections: [
    {
      heading: 'First agree, then talk',
      html: `
<p><b>TCP</b> (Transmission Control Protocol) makes a reliable stream out of unreliable packets: everything arrives, once, and in the right order. For this, both sides first have to agree. It takes three packets:</p>
<ol><li><b>SYN:</b> "I'd like to talk to you. I start counting at 1000."</li><li><b>SYN-ACK:</b> "Fine. I got your 1000. I start counting at 5000."</li><li><b>ACK:</b> "I got your 5000."</li></ol>
<p>SYN, ACK, FIN and RST are single bits in the TCP header, the <b>flags</b>.</p>
`
    },
    {
      heading: 'Why the numbers?',
      html: `
<p>TCP numbers every single <b>byte</b>. The <b>sequence number</b> says at which byte a packet starts. The <b>acknowledgement number</b> says which byte I expect next. So "ack 1001" means: I have everything up to 1000.</p>
<p>Both sides start at a random number. Otherwise, somebody could guess the numbers and slip foreign data into a connection.</p>
<p>Along with the SYN, both also say what they can do: the largest piece (<b>MSS</b>, usually 1460 bytes), window scaling and SACK. You will meet the last two in the next lessons.</p>
`,
      tip: 'Wireshark shows the numbers starting at 0, because that is easier to read. It writes "relative sequence number" next to it. The real ones are huge.'
    },
    {
      heading: 'Refused or ignored?',
      html: `
<p>If the connection doesn't come about, the <b>kind</b> of failure tells you a lot:</p>
<div class="tbl"><table><tr><th>You see</th><th>What came back</th><th>What it means</th></tr><tr><td><code>Connection refused</code>, at once</td><td>RST</td><td>The computer is there, but nobody listens on this port.</td></tr><tr><td><code>Connection timed out</code>, after a long wait</td><td>nothing</td><td>A firewall throws it away, or the computer isn't there at all.</td></tr><tr><td><code>No route to host</code>, quickly</td><td>an ICMP message</td><td>A router or the network says: no way there.</td></tr></table></div>
<p>So "refused" is almost good news: the way there and back works.</p>
`
    }
  ],
  exercises: [
    {
      id: 'handshake-1',
      title: 'Three doors',
      instructions: `<p>On the server, port 80 is open, port 81 is closed, and port 82 is blocked by the firewall. Knock on all three with <code>nc -vz -w 5</code>, and look at the packets.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv`,
      more: {srv: { serve: { http: { '/': 'ok\n' }, tcp: { ports: [82] } }, fw: { on: true, def: 'allow', rules: [{ act: 'deny', port: 82, proto: 'tcp' }] } }},
      open: 'anna',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'The open door: you see a complete handshake', f: function (n, h) { return (h.saw('anna', /80 port .*succeeded/)); } },
      { t: 'The closed door: refused', f: function (n, h) { return (h.saw('anna', /port 81 \(tcp\) failed: Connection refused/)); } },
      { t: 'The blocked door: time\'s up', f: function (n, h) { return (h.saw('anna', /port 82 \(tcp\) timed out/)); } },
      { t: 'Show only packets with the flag RST, with the filter tcp.flags.reset == 1', f: function (n, h) { return (h.filtered(/tcp\.flags\.reset/)); } }
    ],
      ask: [
      { q: 'Anna sent several SYNs to port 82, with longer and longer pauses. Why?', options: [['Because nc is set to try several ports', 'It is always the same port, 82.'], ['Because the server asked for it', 'The server said nothing at all.'], ['Because no answer came, and TCP assumes that the packet was lost', 'After about 1, 2, 4 seconds and so on. That is why a blocked port takes so long.']], answer: 2 }
    ],
      hint: '<code>nc -vz -w 5 10.0.0.80 82</code> gives up after five seconds.',
      solution: `@anna
nc -vz -w 5 10.0.0.80 80
nc -vz -w 5 10.0.0.80 81
nc -vz -w 5 10.0.0.80 82`
    },
    {
      id: 'handshake-2',
      title: 'The handshake',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The client sends SYN with its starting number', 'The server answers with SYN-ACK and its own starting number', 'The client confirms with ACK', 'The client sends its first request', 'The server confirms the request and sends the page']
    }
  ],
  quiz: [
    { q: 'What does "ack 1001" mean?', options: ['I have sent 1001 packets', 'I have everything up to byte 1000 and expect byte 1001 next', 'Byte 1001 is missing, everything after it is there', 'Send me 1001 bytes'], answer: 1, explain: 'TCP counts bytes, not packets.' },
    { q: 'You get "Connection refused" at once. What do you know?', options: ['The cable is broken', 'A firewall throws the packets away', 'The computer can be reached, but nothing listens on this port', 'The name is wrong'], answer: 2, explain: 'Somebody sent the RST. So the way works in both directions.' },
    { q: 'How many round trips pass before the client can send its first request over plain TCP?', options: ['None', 'One', 'Two', 'Three'], answer: 1, explain: 'SYN there, SYN-ACK back. The ACK and the request can travel together.' }
  ],
  project:
  {
    id: 'handshake-p',
    title: 'Two calls before nine o\'clock',
    instructions: `<p>"The shop doesn't work, and the speed test doesn't either!" Two services on the server <code>srv</code> can't be reached from Anna's laptop, for two <b>different</b> reasons.</p>
<ol><li>Try port 80 and port 5201 from Anna's laptop. Which one is refused, which one is ignored?</li><li>For the refused one: is the service running? (<code>systemctl status nginx</code>, <code>systemctl start nginx</code>)</li><li>For the ignored one: what does the firewall say? (<code>ufw status</code>, <code>ufw allow 5201</code>)</li></ol>`,
    kind: 'net',
    net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv`,
    more: {srv: { serve: { iperf: true }, stopped: { http: { '/': '<h1>Birch & Co.</h1>\n' } }, fw: { on: true, def: 'deny', rules: [{ act: 'allow', port: 80, proto: 'tcp' }, { act: 'allow', port: 22, proto: 'tcp' }] } }},
    open: 'anna',
    h: 220,
    cap: 'anna',
    goals: [
    { t: 'You have seen both kinds of failure', f: function (n, h) { return (h.saw('anna', /refused/) && h.saw('anna', /timed out/i)); } },
    { t: 'The shop answers again', f: function (n, h) { return (h.web('anna', 'http://10.0.0.80/').status === 200); } },
    { t: 'The speed test can be reached', f: function (n, h) { return (h.open('anna', 'srv', 5201)); } },
    { t: 'The firewall is still on', f: function (n, h) { return (h.dev('srv').fw.on && h.dev('srv').fw.def === 'deny'); }, keep: true }
  ],
    hint: '<code>curl http://10.0.0.80/</code> and <code>nc -vz -w 5 10.0.0.80 5201</code>.',
    solution: `@anna
curl http://10.0.0.80/
nc -vz -w 5 10.0.0.80 5201
@srv
systemctl status nginx
sudo systemctl start nginx
sudo ufw status
sudo ufw allow 5201/tcp
@anna
curl http://10.0.0.80/
nc -vz 10.0.0.80 5201`
  }
});

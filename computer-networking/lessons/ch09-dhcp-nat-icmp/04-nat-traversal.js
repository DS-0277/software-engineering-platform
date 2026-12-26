window.LESSONS.push({
  id: 'nat-traversal',
  title: 'Getting through NAT',
  summary: 'Carrier-grade NAT, STUN, hole punching and TURN.',
  sections: [
    {
      heading: 'Two people behind two routers',
      html: `
<p>Anna wants to call Ben, both are at home. Neither can start the connection, because the router of the other one has no line in its table. Video calls and games still work. How?</p>
<ol><li><b>STUN</b>: Anna asks a small server on the internet: "With which address and which port do you see me?" The answer is her public address and port.</li><li>Both tell each other these values, for example over the server of the app.</li><li><b>Hole punching</b>: both send a packet to the other at about the same time. Each router now has a line for the connection that goes out. So the packet of the other side looks like an answer and is let in.</li><li><b>TURN</b>: if that doesn't work, a server on the internet passes everything on. That always works, but it is slower and costs money.</li></ol>
<p>An app usually tries all ways at the same time and takes the best. This method is called <b>ICE</b>.</p>
`
    },
    {
      heading: 'Behind two translations',
      html: `
<p>Because public addresses are rare, many providers translate once more. This is called <b>carrier-grade NAT</b> (CGNAT). You can recognise it: your router has an address from <code>100.64.0.0/10</code> on the outside, or a website shows another address than your router does.</p>
<p>Behind CGNAT, port forwarding in your own router doesn't help, because the router of the provider has no line for you. What does help: IPv6, a public address from the provider (often for a fee), or a tunnel to a server outside.</p>
`,
      tip: 'With IPv6, nobody needs all this. Both sides have real addresses, and the firewalls only have to let the answers in.'
    }
  ],
  exercises: [
    {
      id: 'nat-traversal-1',
      title: 'Punch a hole',
      instructions: `<p>Anna and Ben are both at home behind NAT. They want to exchange text directly, over UDP port 5000 on both sides.</p>
<ol><li>Ask on <b>both</b> laptops: <code>stunclient --localport 5000 198.51.100.78</code>. Note the mapped addresses.</li><li>On Anna's laptop, send a greeting to Ben's mapped address: <code>echo hello | nc -u -p 5000 ADDRESS 5000</code>. It won't arrive yet.</li><li>Do the same on Ben's laptop to Anna's address. It arrives.</li><li>Send again from Anna's laptop. Now this one arrives too.</li></ol>`,
      kind: 'net',
      net: `laptop anna 8,24 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router ra 28,24 g0/0=192.168.1.1/24 g0/1=203.0.113.2/30 label="Anna's router"
router isp 50,56 g0/0=203.0.113.1/30 g0/1=203.0.113.5/30 g0/2=198.51.100.1/24 label=Internet
router rb 72,24 g0/0=192.168.1.1/24 g0/1=203.0.113.6/30 label="Ben's router"
laptop ben 92,24 ip=192.168.1.20/24 gw=192.168.1.1 label=Ben
server stun 82,86 ip=198.51.100.78/24 gw=198.51.100.1 label="STUN server"
anna -- ra:g0/0
ra:g0/1 -- isp:g0/0
rb:g0/1 -- isp:g0/1
ben -- rb:g0/0
isp:g0/2 -- stun
config ra
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end
config rb
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.5
end`,
      more: {stun: { serve: { stun: true } }},
      open: 'anna',
      h: 330,
      cap: 'anna',
      goals: [
      { t: 'Both have asked the STUN server', f: function (n, h) { return (h.ran('anna', /stunclient/) && h.ran('ben', /stunclient/) && h.saw('anna', /Mapped address/) && h.saw('ben', /Mapped address/)); } },
      { t: 'A message from Ben has arrived at Anna\'s laptop', f: function (n, h) { return (h.seen('udp.dstport == 5000 && ip.dst == 192.168.1.10 && ip.src == 203.0.113.6') > 0); } },
      { t: 'A message from Anna has arrived at Ben\'s laptop', f: function (n, h) { return (h.seen('udp.dstport == 5000 && ip.dst == 192.168.1.20 && ip.src == 203.0.113.2') > 0); } }
    ],
      ask: [
      { q: 'Why didn\'t Anna\'s first greeting arrive, but Ben\'s did?', options: [['The STUN server passed on Ben\'s packet', 'It only answers questions. It passes nothing on.'], ['Ben\'s router was still switched off', 'It had worked for the STUN question before.'], ['Anna\'s own packet had already made a line in the table of her router', 'So Ben\'s packet looked like an answer to it.'], ['Ben used another port', 'Both use port 5000.']], answer: 2 }
    ],
      hint: 'Anna\'s mapped address is 203.0.113.2, Ben\'s is 203.0.113.6. The local port 5000 is important, so that the router uses the same line.',
      solution: `@anna
stunclient --localport 5000 198.51.100.78
@ben
stunclient --localport 5000 198.51.100.78
@anna
echo hello Ben | nc -u -w 1 -p 5000 203.0.113.6 5000
@ben
echo hello Anna | nc -u -w 1 -p 5000 203.0.113.2 5000
@anna
echo can you hear me | nc -u -w 1 -p 5000 203.0.113.6 5000`
    },
    {
      id: 'nat-traversal-2',
      title: 'Port forwarding without effect',
      instructions: `<p>Ben has set up port forwarding for his web server at home. From outside, it still can't be reached. His router shows the outside address 100.72.14.9. What is the reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'NAT doesn\'t allow web servers', why: 'With a public address on his router, it would work.' },
      { text: 'The web server uses the wrong port', why: 'Possible, but the address already tells you more.' },
      { text: 'He is behind carrier-grade NAT, and the provider\'s router doesn\'t know his rule', why: '100.64.0.0/10 is the shared range between provider and customer.' },
      { text: 'He needs a longer cable', why: 'No.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a STUN server tell you?', options: ['The address of the other person', 'Your own public address and port, as seen from outside', 'The password of your router', 'The fastest way to the target'], answer: 1, explain: 'It only answers this one question. It doesn\'t pass on any data.' },
    { q: 'Why does hole punching work?', options: ['It uses an error in the firewall', 'The provider opens the ports', 'The packet you send creates a line in your router, so the packet of the other side looks like an answer', 'It uses port 80, which is always open'], answer: 2, explain: 'That is why both sides have to send.' },
    { q: 'When is a TURN server needed?', options: ['Always', 'Only with IPv6', 'When a direct connection can\'t be made', 'For looking up names'], answer: 2, explain: 'It relays all the data. That costs bandwidth, so it is the last choice.' }
  ],
  project:
  {
    id: 'nat-traversal-p',
    title: 'Which way for whom?',
    instructions: `<p>Advise four customers of Tom's. For each one, choose a way (nothing necessary, port forwarding, hole punching, relay server, IPv6, or a tunnel/VPN) and give the reason in one or two sentences.</p>
<ol><li>A dentist wants to see the X-ray computer in the practice from home.</li><li>Two friends play against each other, the game has its own servers for finding partners.</li><li>A small company offers a web shop from its own office. It has a public address.</li><li>A farmer has internet over the mobile network (CGNAT) and wants to see his barn camera on the phone.</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'Dentist', placeholder: '...', rows: 4 }, { label: 'Friends', placeholder: '...', rows: 4 }, { label: 'Web shop', placeholder: '...', rows: 4 }, { label: 'Farmer', placeholder: '...', rows: 4 }],
    checklist: ['Nobody\'s medical data is open to the internet', 'The way for the farmer works in spite of CGNAT'],
    model: `<p><b>Dentist:</b> a VPN. Port forwarding would work technically, but then the whole world could try to log in to a computer with patient data. With the VPN, only the dentist gets in.</p>
<p><b>Friends:</b> hole punching. The game server knows both addresses and tells each side the other one. If it fails, the server relays.</p>
<p><b>Web shop:</b> port forwarding for port 443 to the web server, together with a firewall and regular updates. Moving the shop to a hosting company would be better in the long run.</p>
<p><b>Farmer:</b> port forwarding won't help, because the provider translates as well. Either camera and phone both have IPv6, or the camera builds a tunnel from the inside to a server outside, and the phone connects there. Most camera makers do exactly that with their cloud.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'special-addresses',
  title: 'Special addresses',
  summary: 'Private, loopback, link-local, multicast and shared ranges.',
  sections: [
    {
      heading: 'Not every address is a normal one',
      html: `
<p>Some ranges have a job of their own. If you know them, one look at an address tells you a lot. The most important ones:</p>
`
    },
    {
      heading: 'Private addresses',
      html: `
<p>Three ranges may be used by everybody inside their own network, without asking: <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> and <code>192.168.0.0/16</code>. Millions of homes use the same 192.168.1.0/24. That is why routers on the internet throw such packets away. To reach the internet, a private address has to be translated, and that is the job of NAT in Chapter 9.</p>
<p>Watch out for the middle range. It goes from <code>172.16.0.0</code> to <code>172.31.255.255</code>. An address like 172.40.1.1 is <b>not</b> private.</p>
`
    },
    {
      heading: 'Three addresses that tell a story',
      html: `
<ul><li><code>169.254.x.x</code>: this computer asked for an address, nobody answered, so it gave itself one. It can only talk to others in the same cable. Look for the DHCP server.</li><li><code>127.0.0.1</code>: always this computer itself. If a program listens <b>only</b> here, nobody else can reach it.</li><li><code>100.64.x.x</code> to <code>100.127.x.x</code>: your provider doesn't give you a public address of your own. Several customers share one. Port forwarding won't work.</li></ul>
`,
      tip: 'In documentation and in this course, you often see <code>192.0.2.0/24</code>, <code>198.51.100.0/24</code> and <code>203.0.113.0/24</code>. They are reserved for examples, so that nobody writes a real address of somebody else into a manual.'
    }
  ],
  exercises: [
    {
      id: 'special-addresses-1',
      title: 'What kind of address is it?',
      instructions: `<p>Look at the first numbers.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Private', 'Public', 'Special job'],
      items: [
      { text: '10.200.3.4', bucket: 'Private', why: 'Everything that begins with 10.' },
      { text: '172.31.0.5', bucket: 'Private', why: 'The range goes from 172.16 to 172.31.' },
      { text: '192.168.178.20', bucket: 'Private', why: 'A typical home network.' },
      { text: '172.32.0.5', bucket: 'Public', why: 'Just outside the private range.' },
      { text: '8.8.8.8', bucket: 'Public', why: 'A well-known name server.' },
      { text: '193.168.1.1', bucket: 'Public', why: '193, not 192.' },
      { text: '169.254.12.9', bucket: 'Special job', why: 'Link-local. No DHCP server has answered.' },
      { text: '127.0.0.1', bucket: 'Special job', why: 'Loopback, the computer itself.' },
      { text: '224.0.0.5', bucket: 'Special job', why: 'Multicast. This one is used by the routing protocol OSPF.' }
    ]
    },
    {
      id: 'special-addresses-2',
      title: 'The program nobody can reach',
      instructions: `<p>Ben has started a small web server on his computer. In his own browser it works, Anna gets nothing. Find out with <code>ss -tln</code> on Ben's computer on which address the program on port <b>8080</b> listens. A second program on port <b>80</b> works for everybody. Compare the two lines, then answer.</p>`,
      kind: 'net',
      net: `laptop anna 16,50 ip=192.168.10.10/24
pc ben 84,50 ip=192.168.10.20/24
anna -- ben`,
      more: {ben: { serve: { http: { '/': 'Hello from port 80' }, localweb: { port: 8080, addr: '127.0.0.1', pages: { '/': 'My new shop page' } } } }},
      open: 'ben',
      h: 230,
      cap: 'ben',
      goals: [
      { t: 'You have looked at the open ports on Ben\'s computer', f: function (n, h) { return (h.ran('ben', /ss\s+-\w*l/)); } },
      { t: 'You have tried it from Anna\'s laptop', f: function (n, h) { return (h.ran('anna', /curl .*192\.168\.10\.20:8080/)); } }
    ],
      ask: [
      { q: 'Why can\'t Anna reach port 8080?', options: [['Anna has the wrong mask', 'Port 80 works, so the way is fine.'], ['Ben\'s firewall blocks it', 'Then no answer at all would come. Here, a clear refusal comes back.'], ['The program only listens on 127.0.0.1', 'This address exists only inside Ben\'s computer. It would have to listen on 0.0.0.0 or on 192.168.10.20.'], ['Port 8080 isn\'t allowed in a network', 'Every port is allowed.']], answer: 2 }
    ],
      solution: `@ben
ss -tln
curl http://127.0.0.1:8080/
@anna
curl http://192.168.10.20/
curl http://192.168.10.20:8080/`
    }
  ],
  quiz: [
    { q: 'Which address is private?', options: ['172.15.0.1', '172.20.0.1', '172.32.0.1', '192.186.1.1'], answer: 1, explain: '172.16 to 172.31. And the last one is a typing trap: 192.186 instead of 192.168.' },
    { q: 'A laptop shows the address 169.254.33.8. What does it mean?', options: ['It has a public address', 'It is connected to the wrong Wi-Fi', 'It hasn\'t received an address from a DHCP server', 'It has been hacked'], answer: 2, explain: 'It has given itself an address so that it can at least talk to its neighbours.' },
    { q: 'A database listens on 127.0.0.1:5432. Who can connect?', options: ['Only programs on the same computer', 'Everybody in the same network', 'Everybody', 'Only the router'], answer: 0, explain: 'That is often done on purpose, because it is safe.' }
  ],
  project:
  {
    id: 'special-addresses-p',
    title: 'Four impossible addresses',
    instructions: `<p>Tom's trainee has given addresses to four devices. The network is <b>192.168.10.0/24</b> with the router at <code>.1</code>. Every device has a different kind of wrong address. Find a fitting address for each one, without giving the same address twice.</p>`,
    kind: 'net',
    net: `laptop anna 12,14 ip=192.168.10.255/24 gw=192.168.10.1 label=Anna
pc ben 12,50 ip=169.254.7.7/16 label=Ben
printer lp 12,86 ip=224.0.0.40/24 gw=192.168.10.1 label=Printer
camera cam 40,86 ip=192.168.10.1/24 gw=192.168.10.1 label=Camera
plain sw 46,42 label=Switch
router r1 70,42 g0/0=192.168.10.1/24 g0/1=10.0.0.1/24 label=R1
server srv 92,42 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- sw
ben -- sw
lp -- sw
cam -- sw
sw -- r1:g0/0
r1:g0/1 -- srv`,
    open: 'anna',
    h: 330,
    capture: false,
    tab: 'settings',
    goals: [
    { t: 'All four have a usable address of the network', f: function (n, h) { return (['anna', 'ben', 'lp', 'cam'].every((k) => { const m = /^192\.168\.10\.(\d+)\/24$/.exec(h.dev(k).set.ip); return m && +m[1] > 1 && +m[1] < 255; })); } },
    { t: 'No address is used twice', f: function (n, h) { return (new Set(['anna', 'ben', 'lp', 'cam'].map((k) => h.dev(k).set.ip)).size === 4 && h.dev('cam').set.ip !== '192.168.10.1/24'); } },
    { t: 'All four reach the server', f: function (n, h) { return (['anna', 'ben', 'lp', 'cam'].every((k) => h.ping(k, '10.0.0.80'))); } }
  ],
    hint: 'One is the broadcast address, one is link-local, one is multicast, and one already belongs to somebody else.',
    solution: `@set anna ip=192.168.10.10/24
@set ben ip=192.168.10.20/24 gw=192.168.10.1
@set lp ip=192.168.10.40/24
@set cam ip=192.168.10.50/24
@wait 30`
  }
});

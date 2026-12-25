window.LESSONS.push({
  id: 'nat',
  title: 'NAT',
  summary: 'Port translation, port forwarding and the translation table.',
  sections: [
    {
      heading: 'One address for the whole office',
      html: `
<p>Private addresses don't work on the internet. So the router replaces the sender address of every packet with its own public one. This is called <b>NAT</b>, network address translation.</p>
<p>But if ten people use the same public address, how does the router know who an answer belongs to? It also uses the <b>port number</b>. For every connection, it writes a line in its table:</p>
<div class="tbl"><table><tr><th>Inside</th><th>Outside</th><th>Target</th></tr><tr><td>192.168.10.10 : 50123</td><td>203.0.113.2 : 50123</td><td>198.51.100.80 : 443</td></tr><tr><td>192.168.10.11 : 50123</td><td>203.0.113.2 : 1024</td><td>198.51.100.80 : 443</td></tr></table></div>
<p>Anna and Ben happen to have the same port. So the router simply takes another one for Ben. This form with ports is also called <b>PAT</b> or overload, and it is what every home router does.</p>
`
    },
    {
      heading: 'The way in',
      html: `
<p>From the outside, nobody can simply open a connection to the inside. There is no line in the table, so the router doesn't know who is meant. If you want to offer something, you need <b>port forwarding</b>: a fixed line that says "port 443 outside belongs to 192.168.10.80 port 443 inside".</p>
<p>In the access list, the second number is not a mask, it is a <b>wildcard</b>: 0 means "has to match", 255 means "doesn't matter". So <code>0.0.0.255</code> stands for a /24.</p>
`,
      examples: [
        { caption: 'Everything out through one address, one server in', noRun: true, lang: 'text', code: `R1(config)# interface g0/0
R1(config-if)# ip nat inside
R1(config)# interface g0/1
R1(config-if)# ip nat outside
R1(config)# access-list 1 permit 192.168.10.0 0.0.0.255
R1(config)# ip nat inside source list 1 interface g0/1 overload
R1(config)# ip nat inside source static tcp 192.168.10.80 80 203.0.113.2 8080` }
      ],
      tip: 'NAT hides addresses, but it isn\'t a firewall. It doesn\'t check what goes out and what comes back. You still need rules, especially with IPv6, where there is usually no NAT at all.'
    }
  ],
  exercises: [
    {
      id: 'nat-1',
      title: 'Bring the office online',
      instructions: `<p>R1 has a public address on <code>g0/1</code>, but no translation yet. Anna's packets go out with their private address, and the answers never come back. Set up NAT with overload: <code>g0/0</code> is inside, <code>g0/1</code> is outside, and <code>192.168.10.0/24</code> may be translated.</p>
<p>Then open the web page from both computers and look at the table with <code>show ip nat translations</code>.</p>`,
      kind: 'net',
      net: `laptop anna 10,20 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
pc ben 10,80 ip=192.168.10.11/24 gw=192.168.10.1 label=Ben
plain sw 30,50 label=Switch
router r1 50,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router isp 72,50 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label=Provider
server web 92,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- sw
ben -- sw
sw -- r1:g0/0
r1:g0/1 -- isp:g0/0
isp:g0/1 -- web
config r1
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end`,
      more: {web: { serve: { http: { '/': 'Welcome from the internet' } } }},
      open: 'r1',
      h: 290,
      cap: 'r1',
      goals: [
      { t: 'Anna can open the page', f: function (n, h) { return (h.web('anna', 'http://198.51.100.80/').ok); } },
      { t: 'Ben can open the page', f: function (n, h) { return (h.web('ben', 'http://198.51.100.80/').ok); } },
      { t: 'You have seen both in the table', f: function (n, h) { return (h.ran('r1', /sh\w* ip nat tr/) && h.saw('r1', /203\.0\.113\.2:\d+\s+192\.168\.10\.10:/) && h.saw('r1', /203\.0\.113\.2:\d+\s+192\.168\.10\.11:/)); } }
    ],
      ask: [
      { q: 'From the point of view of the web server: who is asking?', options: [['203.0.113.2, two times with different ports', 'The server only sees the public address of the router.'], ['203.0.113.1', 'That is the router of the provider. It doesn\'t change anything.'], ['192.168.10.10 and 192.168.10.11', 'These addresses never leave the office.']], answer: 0 }
    ],
      solution: `@r1
configure terminal
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
interface g0/0
ip nat inside
interface g0/1
ip nat outside
end
@anna
curl http://198.51.100.80/
@ben
curl http://198.51.100.80/
@r1
show ip nat translations`
    },
    {
      id: 'nat-2',
      title: 'Works through NAT without help, or not?',
      instructions: `<p>The office has a normal router with NAT and no port forwarding.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Works', 'Doesn\'t work'],
      items: [
      { text: 'Anna opens a web page', bucket: 'Works', why: 'The connection begins inside, so there is a line in the table.' },
      { text: 'Ben joins a video conference on a server', bucket: 'Works', why: 'He also connects from the inside.' },
      { text: 'The answer of a name server', bucket: 'Works', why: 'It belongs to the question before.' },
      { text: 'Lena wants to reach the camera in the office from home', bucket: 'Doesn\'t work', why: 'Nobody inside has begun the connection.' },
      { text: 'A customer opens a web server in the office', bucket: 'Doesn\'t work', why: 'Port forwarding is missing.' },
      { text: 'A supplier connects directly to the machine in the workshop', bucket: 'Doesn\'t work', why: 'The same. And it would be better to use a VPN anyway.' }
    ]
    }
  ],
  quiz: [
    { q: 'How does a router with NAT know which computer an answer belongs to?', options: ['From the MAC address', 'From the port number in its table', 'It asks all computers', 'From the name of the website'], answer: 1, explain: 'Every connection has a line with address and port inside and outside.' },
    { q: 'Which statement about NAT is right?', options: ['NAT encrypts the packets', 'NAT replaces a firewall', 'NAT changes addresses, and usually ports as well', 'With NAT, every computer has its own public address'], answer: 2, explain: 'It saves addresses. Protection is the job of a firewall.' },
    { q: 'What does the wildcard 0.0.0.255 mean?', options: ['The first three numbers have to match, the last one doesn\'t matter', 'The last number has to match', 'All addresses', 'Only the address 255'], answer: 0, explain: '0 is "check", 1 is "don\'t check", bit by bit.' }
  ],
  project:
  {
    id: 'nat-p',
    title: 'The shop moves into the office',
    instructions: `<p>Lena has set up a small web server in the office (<code>192.168.10.80</code>, port 80). Customers should reach it from the internet at <code>http://203.0.113.2:8080/</code>. NAT for the way out already works.</p>
<ul><li>Add the port forwarding on R1.</li><li>The customer can open the page.</li><li>Anna can still use the internet.</li></ul>`,
    kind: 'net',
    net: `laptop anna 10,20 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
server shop 10,80 ip=192.168.10.80/24 gw=192.168.10.1 label="Shop server"
plain sw 30,50 label=Switch
router r1 50,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router isp 72,50 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label=Provider
laptop kim 92,50 ip=198.51.100.30/24 gw=198.51.100.1 label=Customer
anna -- sw
shop -- sw
sw -- r1:g0/0
r1:g0/1 -- isp:g0/0
isp:g0/1 -- kim
config r1
access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end`,
    more: {shop: { serve: { http: { '/': '<h1>Birch & Co. shop</h1>' } } }},
    open: 'r1',
    h: 290,
    cap: 'r1',
    goals: [
    { t: 'The customer can open the shop', f: function (n, h) { return (/shop/.test(h.web('kim', 'http://203.0.113.2:8080/').body || '')); } },
    { t: 'Anna can use the internet', f: function (n, h) { return (h.ping('anna', '198.51.100.30')); }, keep: true },
    { t: 'Only port 8080 is open, not port 80', f: function (n, h) { return (h.open('kim', '203.0.113.2', 8080) && !h.open('kim', '203.0.113.2', 80)); } }
  ],
    hint: '<code>ip nat inside source static tcp</code> then the inside address and port, then the outside address and port.',
    solution: `@r1
configure terminal
ip nat inside source static tcp 192.168.10.80 80 203.0.113.2 8080
end
@kim
curl http://203.0.113.2:8080/`
  }
});

window.LESSONS.push({
  id: 'troubleshooting-toolbox',
  title: 'The toolbox',
  summary: 'Nine tools, nine questions. Knowing which one to ask is half of the work.',
  sections: [
    {
      heading: 'One tool, one question',
      html: `
<p>Beginners start with the tool they know best. Professionals start with the question, and then take the tool that answers it.</p>
`
    },
    {
      heading: 'ping can be wrong',
      html: `
<p><b>A ping that works</b> proves that the way there and back is fine for small ICMP packets. It doesn't prove that the web server runs, that port 443 is open, or that large packets get through.</p>
<p><b>A ping that fails</b> proves even less: many firewalls throw ICMP away and let everything else through. So don't stop at "it doesn't ping". Ask the port: <code>nc -vz shop.birch.example 443</code>.</p>
<p>There are four different answers, and they mean four different things:</p>
<ul><li><b>succeeded</b>: somebody is listening, and nothing blocks the way.</li><li><b>Connection refused</b>: the way is fine, but nobody is listening. Or a firewall refuses politely. The answer came quickly, so *something* is there.</li><li><b>No route to host</b>: a router or a firewall on the way says no, or the last router doesn't find the computer.</li><li><b>timed out</b>: silence. A firewall throws packets away, or the way there or back is broken.</li></ul>
`
    },
    {
      heading: 'mtr: the way, with numbers',
      html: `
<p><code>traceroute</code> shows the way once. <b>mtr</b> walks it again and again and counts. For every station you see how many answers were missing (<b>Loss%</b>) and how long they took.</p>
<p>Here is the classic mistake: hop 3 shows 60% loss, but everything behind it shows 0%. Then hop 3 has <b>no</b> problem. It passes on every packet, otherwise nobody behind it could answer. It only has no time to write "time to live exceeded" notes. A real loss starts at one hop and <b>stays until the end</b>.</p>
`,
      examples: [
        { caption: 'Twenty rounds, as a report', noRun: true, lang: 'bash', code: `mtr -r -n -c 20 10.4.0.80` }
      ]
    },
    {
      heading: 'And if you can\'t see further: look at the packets',
      html: `
<p><code>tcpdump</code> and Wireshark don't ask anybody. They show what's really on the wire. The strongest question is: <b>does the packet leave here, and does it arrive there?</b> With two captures, one at each end, you can prove between which two stations something disappears.</p>
`,
      tip: 'Don\'t forget the simplest tool: comparing. Ben\'s laptop works, Anna\'s doesn\'t? Compare address, mask, gateway, DNS and VLAN of the two. The difference is your suspect.'
    }
  ],
  exercises: [
    {
      id: 'troubleshooting-toolbox-1',
      title: 'Three complaints, three tools',
      instructions: `<p>Three addresses don't open, each for a different reason. Find out what's wrong with each, using <b>one</b> suitable tool per address. Nothing has to be repaired here.</p>
<ol><li><code>http://one.birch.example/</code></li><li><code>http://two.birch.example/</code></li><li><code>http://three.birch.example/</code></li></ol>`,
      kind: 'net',
      net: `laptop anna 8,45 ip=10.1.0.100/24 gw=10.1.0.1 dns=10.1.0.53 os=linux label="Anna"
server dns 24,76 ip=10.1.0.53/24 gw=10.1.0.1 label="DNS"
plain sw 28,45 label="Switch"
router r1 50,45 g0/0=10.1.0.1/24 g0/1=10.4.0.1/24 label="r1"
plain sw2 70,45 label="Switch"
server two 90,18 ip=10.4.0.82/24 gw=10.4.0.1 label="two"
server three 90,72 ip=10.4.0.83/24 gw=10.4.0.1 label="three"
anna -- sw
dns -- sw
sw -- r1:g0/0
r1:g0/1 -- sw2
sw2 -- two
sw2 -- three
config r1
 ip access-list extended SHOP
  deny tcp any host 10.4.0.83 eq 80
  permit ip any any
 interface g0/1
  ip access-group SHOP out
end`,
      more: {dns:{serve:{dns:{zones:{'birch.example':'@ SOA ns hostmaster 1 3600 900 604800 300\n@ NS ns\nns A 10.1.0.53\ntwo A 10.4.0.82\nthree A 10.4.0.83\n'}}}}, two:{serve:{ssh:{}}}, three:{serve:{http:{'/':'Three\n'}}}, r1:{}},
      open: 'anna',
      h: 250,
      cap: 'anna',
      goals: [
      { t: 'You asked the name server about one', f: function (n, h) { return (h.ran('anna', /^(dig|nslookup|host) .*one\.birch/)); } },
      { t: 'You knocked at port 80 of two and three', f: function (n, h) { return (h.ran('anna', /(nc|curl) .*(two\.birch|10\.4\.0\.82)/) && h.ran('anna', /(nc|curl) .*(three\.birch|10\.4\.0\.83)/)); } }
    ],
      ask: [
      { q: 'What is wrong with one?', options: [['The server is switched off', 'You don\'t get as far as the server: without a name there is no address.'], ['The name server doesn\'t answer', 'It does. It says very clearly that there is no such name.'], ['The name doesn\'t exist', '<code>NXDOMAIN</code>: the name server is there and answers, but it doesn\'t know this name.']], answer: 2 },
      { q: 'And two?', options: [['The computer is there, but no web server is running', '"Connection refused" comes at once, from the computer itself. Ping works as well.'], ['The name is wrong', 'The name leads to an address, and somebody answers there.'], ['A firewall throws the packets away', 'Then you would wait and hear nothing.']], answer: 0 },
      { q: 'And three?', options: [['A filter on the way blocks port 80', 'Ping gets through, port 80 doesn\'t, and "No route to host" comes from r1, not from the server. Look at the access list there.'], ['The web server doesn\'t run', 'You can\'t know that from here. The answer comes from a router, not from the server.'], ['The server is switched off', 'It answers a ping.']], answer: 0 }
    ],
      hint: '<code>dig one.birch.example</code>, then <code>ping -c 2</code> and <code>nc -vz ... 80</code> for the two others.',
      solution: `@anna
dig one.birch.example
ping -c 2 two.birch.example
nc -vz two.birch.example 80
ping -c 2 three.birch.example
nc -vz three.birch.example 80`
    },
    {
      id: 'troubleshooting-toolbox-2',
      title: 'Whose fault is the loss?',
      instructions: `<p>"The line to the shop is bad," says Cleo. "At hop 2, half of all packets get lost! I'll call the provider." Check it before Cleo makes that call. Measure both servers, with at least 20 rounds.</p>`,
      kind: 'net',
      net: `laptop cleo 6,45 ip=10.1.0.102/24 gw=10.1.0.1 os=linux label="Cleo"
router r1 24,45 g0/0=10.1.0.1/24 g0/1=10.9.1.1/30 label="r1"
router isp 46,45 g0/0=10.9.1.2/30 g0/1=10.9.2.1/30 g0/2=10.9.3.1/30 count=3 label="Provider"
router ra 68,18 g0/0=10.9.2.2/30 g0/1=10.4.0.1/24 label="ra"
router rb 68,74 g0/0=10.9.3.2/30 g0/1=10.5.0.1/24 label="rb"
server web 92,18 ip=10.4.0.80/24 gw=10.4.0.1 label="Shop"
server mail 92,74 ip=10.5.0.25/24 gw=10.5.0.1 label="Mail"
cleo -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- ra:g0/0 ms=4
isp:g0/2 -- rb:g0/0 ms=4 loss=0.12
ra:g0/1 -- web
rb:g0/1 -- mail
config r1
 ip route 0.0.0.0 0.0.0.0 10.9.1.2
end
config isp
 ip route 10.1.0.0 255.255.255.0 10.9.1.1
 ip route 10.4.0.0 255.255.255.0 10.9.2.2
 ip route 10.5.0.0 255.255.255.0 10.9.3.2
end
config ra
 ip route 0.0.0.0 0.0.0.0 10.9.2.1
end
config rb
 ip route 0.0.0.0 0.0.0.0 10.9.3.1
end`,
      more: {isp:{shy:0.55}, web:{serve:{http:{'/':'ok\n'}}}},
      open: 'cleo',
      h: 240,
      cap: false,
      goals: [
      { t: 'mtr to the shop, 10.4.0.80, 20 rounds or more', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /mtr .*10\.4\.0\.80/.test(l.line) && /10\.4\.0\.80 +\S+% +([2-9]\d|\d{3,}) /.test(l.out); })); } },
      { t: 'mtr to the mail server, 10.5.0.25', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /mtr .*10\.5\.0\.25/.test(l.line) && /10\.5\.0\.25 +\S+% +([2-9]\d|\d{3,}) /.test(l.out); })); } }
    ],
      ask: [
      { q: 'Is the line to the shop bad?', options: [['You can\'t tell', 'You can: look at the last line.'], ['Yes, half of all packets get lost at hop 2', 'Then half of them would also be missing at the end. But there, nothing is missing.'], ['No. Hop 2 is just too busy to answer mtr', 'What comes after it has no loss. So hop 2 passes on every packet.']], answer: 2 },
      { q: 'And the one to the mail server?', options: [['The mail server is overloaded', 'Hop 3 already has the loss, and it lies before the server.'], ['Fine too, that\'s only hop 2 again', 'This time, the loss goes on to the end.'], ['There is real loss, and it starts behind the provider\'s router', 'Hop 3 and the destination both lose packets. So the fault lies between hop 2 and hop 3.']], answer: 2 }
    ],
      hint: '<code>mtr -r -n -c 30 10.4.0.80</code>, and the same with 10.5.0.25. Read from the bottom up.',
      solution: `@cleo
mtr -r -n -c 30 10.4.0.80
mtr -r -n -c 40 10.5.0.25`
    }
  ],
  quiz: [
    { q: '<code>nc -vz server 443</code> says "Connection refused" after 3 ms. What do you know?', options: ['A firewall silently throws the packets away', 'The way is fine, but nobody is listening on port 443', 'The name server is down', 'The cable is broken'], answer: 1, explain: 'The refusal came from the other end, or from a firewall that answers politely. In any case, the way there and back works.' },
    { q: 'In an mtr report, hop 4 has 70% loss, hops 5 to 9 have none. What do you do?', options: ['Call the provider of hop 4', 'Choose another way', 'Nothing: hop 4 passes everything on and only answers mtr rarely', 'Restart your own router'], answer: 2, explain: 'Real loss would be seen at all the hops behind it, too.' },
    { q: 'Which tool shows whether a packet really arrives at the server?', options: ['<code>dig</code>', '<code>ping</code> on your own computer', '<code>tcpdump</code> on the server', '<code>ip route</code>'], answer: 2, explain: 'A capture at the server doesn\'t have to ask or guess: it sees the packet, or it doesn\'t.' },
    { q: 'A ping to a web server gets no answer. What follows from that?', options: ['The server is off', 'The web server isn\'t running', 'The route is missing', 'Very little: ICMP may simply be blocked. Test the port'], answer: 3, explain: 'Many servers on the internet don\'t answer pings and work perfectly well.' }
  ],
  project:
  {
    id: 'troubleshooting-toolbox-p',
    title: 'The little doctor',
    instructions: `<p>Birch & Co. has eleven people who don't know what <code>nc</code> is. Give them a program that asks the right questions in the right order: <code>python3 doctor.py ADDRESS</code>.</p>
<p>It should print <b>one</b> line, with the first thing that fails:</p>
<ol><li>The name can't be found: <code>NAME: ask the name server</code></li><li>The connection is refused: <code>PORT: nobody is listening</code></li><li>No answer at all: <code>WAY: no answer, filter or route</code></li><li>Otherwise: <code>OK</code></li></ol>
<p>The first part is done. Try it with <code>web.birch.example</code>, <code>wbe.birch.example</code>, <code>old.birch.example</code> and <code>far.birch.example</code>.</p>`,
    kind: 'net',
    files: {
    'anna:doctor.py': `import socket
import sys

name = sys.argv[1]
port = 80

try:
    address = socket.gethostbyname(name)
except socket.gaierror:
    print("NAME: ask the name server")
    sys.exit(1)

s = socket.socket()
s.settimeout(3)
# YOUR TURN: connect, and tell the three cases apart
print("OK")
`
  },
    net: `laptop anna 10,45 ip=10.1.0.100/24 gw=10.1.0.1 dns=10.1.0.53 os=linux label="Anna"
server dns 32,76 ip=10.1.0.53/24 gw=10.1.0.1 label="DNS"
plain sw 34,45 label="Switch"
router r1 56,45 g0/0=10.1.0.1/24 g0/1=10.4.0.1/24 label="r1"
plain sw2 74,45 label="Switch"
server web 92,14 ip=10.4.0.80/24 gw=10.4.0.1 label="web"
server old 92,74 ip=10.4.0.81/24 gw=10.4.0.1 label="old"
anna -- sw
dns -- sw
sw -- r1:g0/0
r1:g0/1 -- sw2
sw2 -- web
sw2 -- old`,
    more: {dns:{serve:{dns:{zones:{'birch.example':'@ SOA ns hostmaster 1 3600 900 604800 300\n@ NS ns\nns A 10.1.0.53\nweb A 10.4.0.80\nold A 10.4.0.81\nfar A 10.4.0.99\n'}}}}, web:{serve:{http:{'/':'ok\n'}}}},
    open: 'anna',
    tab: 'code',
    h: 250,
    cap: 'anna',
    keep: true,
    goals: [
    { t: 'web: OK', f: function (n, h) { return (/^OK\s*$/m.test(h.py('anna', 'python3 doctor.py web.birch.example').out) && /PORT/.test(h.py('anna', 'python3 doctor.py old.birch.example').out)); } },
    { t: 'old: nobody is listening', f: function (n, h) { return (/^PORT: nobody is listening\s*$/.test(h.py('anna', 'python3 doctor.py old.birch.example').out)); } },
    { t: 'far: no answer, and no error message of Python', f: function (n, h) { return (/^WAY: no answer, filter or route\s*$/.test(h.py('anna', 'python3 doctor.py far.birch.example', {ms: 30000}).out)); } },
    { t: 'A wrong name is still noticed', f: function (n, h) { return (/^NAME: ask the name server\s*$/.test(h.py('anna', 'python3 doctor.py wbe.birch.example', {ms: 30000}).out)); }, keep: true }
  ],
    hint: '<code>s.connect((address, port))</code> in a <code>try</code>. First <code>except ConnectionRefusedError</code>, then <code>except OSError</code> for the rest: a timeout and "no route to host" both belong to it.',
    solfiles: {
    'anna:doctor.py': `import socket
import sys

name = sys.argv[1]
port = 80

try:
    address = socket.gethostbyname(name)
except socket.gaierror:
    print("NAME: ask the name server")
    sys.exit(1)

s = socket.socket()
s.settimeout(3)
try:
    s.connect((address, port))
except ConnectionRefusedError:
    print("PORT: nobody is listening")
    sys.exit(1)
except OSError:
    print("WAY: no answer, filter or route")
    sys.exit(1)
print("OK")
`
  },
    solution: `@write anna:doctor.py
@anna
python3 doctor.py web.birch.example
python3 doctor.py wbe.birch.example
python3 doctor.py old.birch.example
python3 doctor.py far.birch.example`
  }
});

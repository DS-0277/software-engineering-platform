window.LESSONS.push({
  id: 'attack-surface',
  title: 'Seeing it as an attacker does',
  summary: 'What is visible from outside, which doors are open, and what somebody on the same network can hear.',
  sections: [
    {
      heading: 'What you don\'t know, you can\'t protect',
      html: `
<p>An attacker doesn't begin with a clever trick. They begin with a list: which addresses answer, which <b>ports</b> are open, which program listens there, and how old it is. Everything that can be reached is your <b>attack surface</b>. The smaller it is, the less there is to look after.</p>
<p>So make the same list yourself, before somebody else does. Most break-ins use something that nobody remembered: the old test server, the camera with its default password, the remote access of a company that hasn't worked here for years.</p>
`
    },
    {
      heading: 'Three answers of a port',
      html: `
<p>A port scanner such as <b>nmap</b> knocks on many ports and notes the answer.</p>
<div class="tbl"><table><tr><th>State</th><th>What came back</th><th>What it means</th></tr><tr><td>open</td><td>SYN-ACK</td><td>A program is listening</td></tr><tr><td>closed</td><td>RST</td><td>The computer is there, but nobody listens here</td></tr><tr><td>filtered</td><td>Nothing, or an ICMP message</td><td>A firewall swallows the question</td></tr></table></div>
`,
      examples: [
        { caption: 'Four useful questions', noRun: true, lang: 'console', code: `$ nmap -sn 10.0.0.0/24        # who is there?
$ nmap 10.0.0.20              # which well-known ports are open?
$ nmap -p 1-1000 10.0.0.20    # these ports
$ nmap -sV 10.0.0.20          # which programs, which versions?` }
      ],
      tip: 'Only scan networks that belong to you, or for which you have written permission. In many countries, scanning foreign networks can get you into trouble.'
    },
    {
      heading: 'Four things that an attacker can do on the way',
      html: `
<div class="tbl"><table><tr><th>Attack</th><th>How</th><th>What helps</th></tr><tr><td>Listening in</td><td>Read packets on the way, for example in an open Wi-Fi</td><td>Encryption: TLS, SSH, VPN</td></tr><tr><td>Changing</td><td>Stand in between and alter something</td><td>TLS with a checked certificate</td></tr><tr><td>Pretending</td><td>Send packets with a false sender (<b>spoofing</b>)</td><td>Filters at the edge, real logins</td></tr><tr><td>Blocking</td><td>Send so much that nobody else gets through</td><td>Reserves, filters, help from the provider</td></tr></table></div>
<p>Security people sum up what they protect with three words: <b>confidentiality</b> (only the right people can read it), <b>integrity</b> (nobody has changed it), and <b>availability</b> (it works when it's needed).</p>
`
    },
    {
      heading: 'Several walls, not one',
      html: `
<p>No single measure is perfect. So you build several, one behind the other: a firewall, small network zones, logins, encryption, updates, backups. If one of them fails, the next one still holds. This is called <b>defence in depth</b>. And everybody only gets the rights that they need for their work: <b>least privilege</b>.</p>
`
    }
  ],
  exercises: [
    {
      id: 'attack-surface-1',
      title: 'Map your own network',
      instructions: `<p>Tom takes over the network of Birch & Co. Nobody has a list. Make one, from Anna's laptop.</p>
<ol><li>Find out who is there: <code>nmap -sn 10.0.0.0/24</code></li><li>Look at the ports of every device that you find.</li><li>Use <code>-sV</code> on the camera and on the router, to see which programs answer.</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,16 ip=10.0.0.10/24 gw=10.0.0.1 label=Anna
router r1 91,16 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label=r1
switch sw1 50,46 label=Switch
server shop 9,76 ip=10.0.0.20/24 gw=10.0.0.1 label="Shop server"
printer print 36,86 ip=10.0.0.40/24 gw=10.0.0.1 label=Printer
camera cam 64,86 ip=10.0.0.41/24 gw=10.0.0.1 label=Camera
server old 91,76 ip=10.0.0.77/24 gw=10.0.0.1 label="?"
anna -- sw1
sw1 -- r1:g0/0
shop -- sw1
print -- sw1
cam -- sw1
old -- sw1
config r1
 enable secret birch
 ip domain-name birch.example
 username tom privilege 15 secret oak7
 line vty 0 4
  login local
end`,
      more: {shop:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co.</h1>\n'}},ssh:{users:{tom:'oak7'}},echo:{port:5432}}},
print:{serve:{http:{pages:{'/':'Printer\n'}},echo:{port:9100}}},
cam:{serve:{http:{pages:{'/':'Camera 1\n'}},telnet:{users:{admin:'admin'}}}},
old:{serve:{ssh:{users:{sam:'x'}},http:{port:8080,pages:{'/':'Test shop 2019\n'}},echo:{port:3306}}}},
      open: 'anna',
      h: 290,
      cap: false,
      goals: [
      { t: 'You know who is there', f: function (n, h) { return (h.saw('anna', /10\.0\.0\.77[^]*hosts up/)); } },
      { t: 'You looked at the ports of the unknown machine', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /nmap/.test(l.line) && /3306\/tcp\s+open/.test(l.out); })); } },
      { t: 'You know what answers on port 23', f: function (n, h) { return (h.saw('anna', /23\/tcp\s+open\s+telnet/)); } }
    ],
      ask: [
      { q: 'Which device is on no list, and should be looked at first?', options: [['10.0.0.77', 'A test shop from 2019, with a web page, a database and SSH. Nobody updates it, but everybody can reach it.'], ['10.0.0.40', 'That\'s the printer. Port 9100 takes print jobs, which is normal in an office.'], ['10.0.0.20', 'The shop server. It is known, though its database port 5432 needn\'t be open to everybody.']], answer: 0 },
      { q: 'Why is telnet on the camera worse than SSH on the shop server?', options: [['Telnet sends the password readable over the network', 'And cameras are often still set to admin/admin. Whole armies of hired devices were built that way.'], ['Port 23 is more dangerous than port 22', 'The number itself is harmless. What counts is the program behind it.'], ['Telnet is slower', 'Speed isn\'t the problem here.']], answer: 0 }
    ],
      hint: '<code>nmap 10.0.0.77</code> shows what runs on a single device.',
      solution: `@anna
nmap -sn 10.0.0.0/24
nmap 10.0.0.20
nmap 10.0.0.40
nmap -sV 10.0.0.41
nmap -sV 10.0.0.1
nmap -sV 10.0.0.77`
    },
    {
      id: 'attack-surface-2',
      title: 'Open, closed or filtered?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['open', 'closed', 'filtered'],
      items: [
      { text: 'nmap gets a SYN-ACK', bucket: 'open', why: '' },
      { text: 'A program is listening', bucket: 'open', why: '' },
      { text: 'nmap gets a RST', bucket: 'closed', why: '' },
      { text: 'The computer is there, but no program is listening', bucket: 'closed', why: '' },
      { text: 'No answer at all, even after repeating', bucket: 'filtered', why: '' },
      { text: 'A firewall throws the question away', bucket: 'filtered', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'nmap reports a port as "filtered". What happened?', options: ['The port is open, but slow', 'No answer came back, probably because a firewall throws the packets away', 'The computer is switched off', 'The program has crashed'], answer: 1, explain: 'With "closed", the computer would have answered with a RST.' },
    { q: 'What is meant by the attack surface?', options: ['The size of the server room', 'The number of attackers', 'Everything that an attacker can reach and try', 'Only the ports of the firewall'], answer: 2, explain: 'Every open port, every login and every forgotten device belongs to it.' },
    { q: 'What does "defence in depth" mean?', options: ['Several measures one behind the other, so that one failure isn\'t enough', 'A very strong firewall', 'A server room in the cellar', 'Changing passwords every day'], answer: 0, explain: 'Nobody is perfect. So the next wall has to hold when the first one falls.' },
    { q: 'Why should Tom scan his own network regularly?', options: ['To make it faster', 'To test the switches', 'To find what has been added or opened without anybody knowing', 'Because nmap closes the open ports'], answer: 2, explain: 'nmap only looks. Closing is up to you.' }
  ],
  project:
  {
    id: 'attack-surface-p',
    title: 'Close what nobody needs',
    instructions: `<p>Now make the list shorter. In the end, a scan from Anna's laptop may only show what is really needed.</p>
<ol><li><b>Router</b>: only SSH, no telnet. It has no keys yet. Tom's login is already there. The password for <code>enable</code> is <code>birch</code>.</li><li><b>Camera</b>: switch telnet off with <code>sudo systemctl stop telnetd</code>. The picture on port 80 stays.</li><li><b>Shop server</b>: the database on port 5432 is only used by the shop itself. Block it with <code>ufw</code>, but leave 22 and 80 open.</li><li><b>The old test shop</b>: nobody needs it. Switch the machine off.</li></ol>
<p>Check your work with <code>nmap</code> afterwards.</p>`,
    kind: 'net',
    net: `laptop anna 9,16 ip=10.0.0.10/24 gw=10.0.0.1 label=Anna
router r1 91,16 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label=r1
switch sw1 50,46 label=Switch
server shop 9,76 ip=10.0.0.20/24 gw=10.0.0.1 label="Shop server"
printer print 36,86 ip=10.0.0.40/24 gw=10.0.0.1 label=Printer
camera cam 64,86 ip=10.0.0.41/24 gw=10.0.0.1 label=Camera
server old 91,76 ip=10.0.0.77/24 gw=10.0.0.1 label="?"
anna -- sw1
sw1 -- r1:g0/0
shop -- sw1
print -- sw1
cam -- sw1
old -- sw1
config r1
 enable secret birch
 ip domain-name birch.example
 username tom privilege 15 secret oak7
 line vty 0 4
  login local
end`,
    more: {shop:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co.</h1>\n'}},ssh:{users:{tom:'oak7'}},echo:{port:5432}}},
print:{serve:{http:{pages:{'/':'Printer\n'}},echo:{port:9100}}},
cam:{serve:{http:{pages:{'/':'Camera 1\n'}},telnet:{users:{admin:'admin'}}}},
old:{serve:{ssh:{users:{sam:'x'}},http:{port:8080,pages:{'/':'Test shop 2019\n'}},echo:{port:3306}}}},
    open: 'r1',
    h: 290,
    cap: false,
    goals: [
    { t: 'Router: SSH works', f: function (n, h) { return (h.open('anna', '10.0.0.1', 22)); } },
    { t: 'Router: telnet is closed', f: function (n, h) { return (!h.open('anna', '10.0.0.1', 23)); } },
    { t: 'Camera: telnet is closed, the picture works', f: function (n, h) { return (!h.open('anna', '10.0.0.41', 23) && h.open('anna', '10.0.0.41', 80)); } },
    { t: 'Shop: the database is hidden, SSH and web work', f: function (n, h) { return (!h.open('anna', '10.0.0.20', 5432) && h.open('anna', '10.0.0.20', 80) && h.open('anna', '10.0.0.20', 22)); } },
    { t: 'The old test shop is gone', f: function (n, h) { return (!h.up('old')); } }
  ],
    hint: 'Router: <code>configure terminal</code>, <code>crypto key generate rsa modulus 2048</code>, <code>line vty 0 4</code>, <code>transport input ssh</code><br>Shop server: first <code>sudo ufw allow 22/tcp</code> and <code>sudo ufw allow 80/tcp</code>, then <code>sudo ufw enable</code>. The other way round, you would lock yourself out.<br>To switch the old machine off, use the switch in its own window.',
    solution: `@r1
enable
birch
configure terminal
crypto key generate rsa modulus 2048
line vty 0 4
transport input ssh
end
@cam
sudo systemctl stop telnetd
@shop
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable
@power old off
@anna
nmap 10.0.0.1
nmap 10.0.0.20
nmap -sn 10.0.0.0/24`
  }
});

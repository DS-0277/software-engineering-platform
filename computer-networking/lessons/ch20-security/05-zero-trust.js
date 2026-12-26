window.LESSONS.push({
  id: 'zero-trust',
  title: 'Segments and zero trust',
  summary: 'A DMZ, many small zones, and why the place where a computer stands shouldn\'t count as proof.',
  sections: [
    {
      heading: 'One hall or many rooms',
      html: `
<p>In a flat network, everybody can reach everything. If one computer falls, the attacker walks on from there: from the receptionist's laptop to the file server, to the backups. This is called <b>lateral movement</b>, and it is what turns a small incident into a disaster.</p>
<p><b>Segmentation</b> builds walls: office, guests, cameras, servers, payment. Between them stands a firewall, and only what is needed gets through.</p>
`
    },
    {
      heading: 'The DMZ',
      html: `
<p>Servers that strangers may reach stand in a zone of their own, the <b>DMZ</b> (demilitarised zone). From outside, you get to them. From them, you get almost nowhere. If the web server is taken over, the attacker stands in an empty room.</p>
<div class="tbl"><table><tr><th>From</th><th>To</th><th>Allowed</th></tr><tr><td>Internet</td><td>DMZ</td><td>Only the published ports</td></tr><tr><td>Internet</td><td>Office</td><td>Nothing</td></tr><tr><td>Office</td><td>DMZ</td><td>Administration, web page</td></tr><tr><td>DMZ</td><td>Office</td><td>Nothing, or a single database port</td></tr></table></div>
`
    },
    {
      heading: 'Even smaller: microsegmentation',
      html: `
<p>In a data centre, rules can stand in front of every single machine: in the host firewall, in the virtual switch, or in Kubernetes as a NetworkPolicy. Two web servers in the same subnet then can't reach each other, because they never need to. On switches, <b>protected ports</b> and private VLANs do something similar: guests see the router, but not each other.</p>
`
    },
    {
      heading: 'Zero trust: never trust, always verify',
      html: `
<p>The old idea was: inside is good, outside is bad. But people work from home, programs run in the cloud, and attackers are often already inside. <b>Zero trust</b> therefore says: the network location proves nothing. Every single request is checked:</p>
<div class="tbl"><table><tr><th>Question</th><th>For example</th></tr><tr><td>Who?</td><td>Login with a passkey or security key</td></tr><tr><td>With which device?</td><td>Known, encrypted, up to date</td></tr><tr><td>What for?</td><td>Only this one application, not the whole network</td></tr><tr><td>Is it unusual?</td><td>At 3 at night, from another country</td></tr></table></div>
<p>In practice, a small gateway stands in front of every application. It asks for the login, checks the device, and only then lets the request through. NIST describes the principle in SP 800-207.</p>
`,
      tip: 'Don\'t try to rebuild everything at once. Begin with the most valuable things: backups, administration access, payment data. A separate zone for them brings more than a perfect plan for the rest.'
    }
  ],
  exercises: [
    {
      id: 'zero-trust-1',
      title: 'The web server has been taken over',
      instructions: `<p>An attacker sits on the web server in the DMZ. Play them once, then build the wall.</p>
<ol><li>On <code>web</code>: <code>nmap 10.0.10.20</code> and <code>curl http://10.0.10.20:8080/</code>. How far do you get?</li><li>On <code>gate</code>, open <code>/etc/nftables.conf</code>. One line is too generous. Remove it.</li><li>Load the rules: <code>sudo nft -f /etc/nftables.conf</code></li><li>Attack again. Then check that the customer still sees the shop: <code>curl http://203.0.113.10/</code></li></ol>`,
      kind: 'net',
      net: `laptop anna 9,16 ip=10.0.10.10/24 gw=10.0.10.1 label="Anna, office"
server files 9,76 ip=10.0.10.20/24 gw=10.0.10.1 label="File server"
switch sw1 28,46 label="Office switch"
server gate 51,46 cards=lan,dmz,wan ip=10.0.10.1/24 gw=203.0.113.1 label="gate, the firewall"
server web 51,86 ip=10.0.20.80/24 gw=10.0.20.1 label="Web server"
router net 72,46 g0/0=203.0.113.1/24 g0/1=198.51.100.1/24 label=Internet
laptop cust 92,16 ip=198.51.100.50/24 gw=198.51.100.1 label="A customer"
anna -- sw1
files -- sw1
sw1 -- gate:lan
gate:dmz -- web
gate:wan -- net:g0/0 ms=5
net:g0/1 -- cust ms=8`,
      more: {gate:{forward:true,more:[{on:'dmz',ip:'10.0.20.1/24'},{on:'wan',ip:'203.0.113.10/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    icmp type echo-request accept\n    iifname "lan" tcp dport 22 accept\n  }\n  chain forward {\n    type filter hook forward priority filter; policy drop;\n    ct state established,related accept\n    iifname "lan" accept\n    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 accept\n    iifname "dmz" accept    # the web server needs updates\n  }\n}\n\ntable ip nat {\n  chain prerouting {\n    type nat hook prerouting priority dstnat;\n    iifname "wan" tcp dport 80 dnat to 10.0.20.80\n  }\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n'}},
web:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co. shop</h1>\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{port:8080,pages:{'/':'Price list, only for us\n'}},ssh:{users:{tom:'oak7'}},echo:{port:445}}},
cust:{serve:{http:{port:80,pages:{'/':'A page on the internet\n'}}}}},
      open: 'web',
      h: 290,
      cap: false,
      goals: [
      { t: 'You have seen how far the attacker gets', f: function (n, h) { return (h.saw('web', /445\/tcp\s+open/) || h.saw('web', /only for us/)); } },
      { t: 'From the web server, the office can\'t be reached', f: function (n, h) { return (!h.open('web', '10.0.10.20', 8080) && !h.open('web', '10.0.10.20', 445) && !h.ping('web', '10.0.10.10')); } },
      { t: 'Customers still see the shop', f: function (n, h) { return (h.web('cust', 'http://203.0.113.10/').status === 200); }, keep: true },
      { t: 'The office still works on the web server', f: function (n, h) { return (h.open('anna', '10.0.20.80', 22)); }, keep: true }
    ],
      ask: [
      { q: 'The web server really needs updates from the internet. What is the best rule?', options: [['<code>iifname "dmz" oifname "wan" accept</code>', 'Better, but the attacker can then load tools and send data out to anywhere.'], ['Only from this server to the update server, only port 443', 'Exactly what is needed. Many break-ins fail or are noticed because the server can\'t call home.'], ['<code>iifname "dmz" accept</code>', 'That also opens the way into the office.']], answer: 1 }
    ],
      solfiles: {
      'gate:/etc/nftables.conf': `flush ruleset

table inet filter {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    icmp type echo-request accept
    iifname "lan" tcp dport 22 accept
  }
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "lan" accept
    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 accept
  }
}

table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wan" tcp dport 80 dnat to 10.0.20.80
  }
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
`
    },
      solution: `@web
nmap 10.0.10.20
curl http://10.0.10.20:8080/
@write gate:/etc/nftables.conf
@gate
sudo nft -f /etc/nftables.conf
@web
nmap -Pn -p 22,445,8080 10.0.10.20
@cust
curl http://203.0.113.10/`
    },
    {
      id: 'zero-trust-2',
      title: 'In which zone does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['DMZ', 'Internal servers', 'Guests'],
      items: [
      { text: 'The public web shop', bucket: 'DMZ', why: '' },
      { text: 'The server that receives mail from the internet', bucket: 'DMZ', why: '' },
      { text: 'The database with the customers', bucket: 'Internal servers', why: '' },
      { text: 'The backup server', bucket: 'Internal servers', why: '' },
      { text: 'The phones of visitors', bucket: 'Guests', why: '' },
      { text: 'A supplier\'s laptop', bucket: 'Guests', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a DMZ for?', options: ['For computers that don\'t need protection', 'For servers that can be reached from outside, separated from the internal network', 'For the devices of the bosses', 'For broken devices'], answer: 1, explain: 'If such a server falls, the attacker is still not inside.' },
    { q: 'What is "lateral movement"?', options: ['Moving to a new office', 'A router that changes its route', 'An attacker moves on from one taken computer to the next', 'Load balancing between servers'], answer: 2, explain: 'Small segments make exactly this difficult.' },
    { q: 'What is the core idea of zero trust?', options: ['Nobody gets access', 'The firewall is switched off', 'Only the staff in the building are trusted', 'The place in the network proves nothing, every request is checked'], answer: 3, explain: 'Who, with which device, for what. Again and again.' },
    { q: 'Guests in a hotel shouldn\'t be able to reach each other, although they are in the same VLAN. What does the switch offer?', options: ['Protected ports or private VLANs', 'A trunk', 'A higher speed', 'Spanning tree'], answer: 0, explain: 'In Wi-Fi, the same thing is called client isolation.' }
  ],
  project:
  {
    id: 'zero-trust-p',
    title: 'Four zones',
    instructions: `<p>Birch & Co. gets a guest network, on the fourth card of the gate (<code>guest</code>, 10.0.40.0/24). Dan's phone is already connected. Extend <code>/etc/nftables.conf</code>:</p>
<ol><li>Guests may reach the internet, and nothing else: not the office, not the web server directly, and not the gate itself.</li><li>The web server now stores orders in the office's database: from 10.0.20.80 to 10.0.10.20, only TCP port 5432.</li><li>Everything else stays as it is.</li></ol>`,
    kind: 'net',
    net: `laptop anna 9,16 ip=10.0.10.10/24 gw=10.0.10.1 label="Anna, office"
server files 9,76 ip=10.0.10.20/24 gw=10.0.10.1 label="File server"
switch sw1 28,46 label="Office switch"
server gate 51,46 cards=lan,dmz,wan,guest ip=10.0.10.1/24 gw=203.0.113.1 label="gate, the firewall"
server web 51,86 ip=10.0.20.80/24 gw=10.0.20.1 label="Web server"
router net 72,46 g0/0=203.0.113.1/24 g0/1=198.51.100.1/24 label=Internet
laptop cust 92,16 ip=198.51.100.50/24 gw=198.51.100.1 label="A customer"
phone dan 28,86 ip=10.0.40.10/24 gw=10.0.40.1 label="Dan, a guest"
anna -- sw1
files -- sw1
sw1 -- gate:lan
gate:dmz -- web
gate:wan -- net:g0/0 ms=5
net:g0/1 -- cust ms=8
dan -- gate:guest`,
    more: {gate:{forward:true,more:[{on:'dmz',ip:'10.0.20.1/24'},{on:'guest',ip:'10.0.40.1/24'},{on:'wan',ip:'203.0.113.10/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    iifname "lan" icmp type echo-request accept\n    iifname "lan" tcp dport 22 accept\n  }\n  chain forward {\n    type filter hook forward priority filter; policy drop;\n    ct state established,related accept\n    iifname "lan" accept\n    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 accept\n  }\n}\n\ntable ip nat {\n  chain prerouting {\n    type nat hook prerouting priority dstnat;\n    iifname "wan" tcp dport 80 dnat to 10.0.20.80\n  }\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n'}},
web:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co. shop</h1>\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{port:8080,pages:{'/':'Price list, only for us\n'}},ssh:{users:{tom:'oak7'}},echo:{port:5432}}},
cust:{serve:{http:{port:80,pages:{'/':'A page on the internet\n'}}}}},
    open: 'gate',
    h: 300,
    cap: false,
    goals: [
    { t: 'Guests reach the internet', f: function (n, h) { return (h.web('dan', 'http://198.51.100.50/').status === 200); } },
    { t: 'Guests don\'t reach the office, the web server or the gate', f: function (n, h) { return (!h.open('dan', '10.0.10.20', 8080) && !h.open('dan', '10.0.20.80', 22) && !h.open('dan', '10.0.20.80', 80) && !h.ping('dan', '10.0.40.1')); }, keep: true },
    { t: 'The web server reaches the database, and only that', f: function (n, h) { return (h.open('web', '10.0.10.20', 5432) && !h.open('web', '10.0.10.20', 8080) && !h.open('web', '10.0.10.20', 22)); } },
    { t: 'Shop and office work as before', f: function (n, h) { return (h.web('cust', 'http://203.0.113.10/').status === 200 && h.web('anna', 'http://198.51.100.50/').status === 200); }, keep: true }
  ],
    hint: 'Guests: <code>iifname "guest" oifname "wan" accept</code>. With default deny, the rest is forbidden by itself.<br>Database: <code>iifname "dmz" oifname "lan" ip saddr 10.0.20.80 ip daddr 10.0.10.20 tcp dport 5432 accept</code>',
    solfiles: {
    'gate:/etc/nftables.conf': `flush ruleset

table inet filter {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    iifname "lan" icmp type echo-request accept
    iifname "lan" tcp dport 22 accept
  }
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "lan" accept
    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 accept
    iifname "guest" oifname "wan" accept
    iifname "dmz" oifname "lan" ip saddr 10.0.20.80 ip daddr 10.0.10.20 tcp dport 5432 accept
  }
}

table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wan" tcp dport 80 dnat to 10.0.20.80
  }
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
`
  },
    solution: `@write gate:/etc/nftables.conf
@gate
sudo nft -c -f /etc/nftables.conf
sudo nft -f /etc/nftables.conf
@dan
curl http://198.51.100.50/
@web
nmap -Pn -p 22,5432,8080 10.0.10.20`
  }
});

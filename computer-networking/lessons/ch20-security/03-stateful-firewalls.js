window.LESSONS.push({
  id: 'stateful-firewalls',
  title: 'Stateful firewalls',
  summary: 'A firewall with a memory: it knows which connections belong together.',
  sections: [
    {
      heading: 'The gatekeeper with a notebook',
      html: `
<p>A <b>stateful firewall</b> writes every connection into a table: who speaks with whom, over which ports, in which state. When a packet arrives, it looks there first. If it belongs to a known connection, it passes. Only the <b>first</b> packet of a new connection has to go through the rules.</p>
<p>That makes the rules short: you only describe who may <b>begin</b> a conversation. The answers come back by themselves.</p>
`
    },
    {
      heading: 'Zones and "default deny"',
      html: `
<p>Firewalls put networks into <b>zones</b>: inside, guests, DMZ, internet. A rule then says: from this zone to that one, this is allowed. The most important rule is the last one: <b>everything that isn't allowed is forbidden</b>. With the opposite, you would have to know every danger in advance.</p>
`
    },
    {
      heading: 'nftables, the firewall in Linux',
      html: `
<p>Every Linux has a stateful firewall in its kernel. The tool is called <code>nft</code>. It follows on from <code>iptables</code>, whose commands still work almost everywhere. A rule set consists of <b>tables</b>, in them <b>chains</b>, in them rules. Three chains matter:</p>
<div class="tbl"><table><tr><th>Chain</th><th>Which packets</th></tr><tr><td>input</td><td>For this machine itself</td></tr><tr><td>output</td><td>From this machine itself</td></tr><tr><td>forward</td><td>Passing through, when the machine is a router</td></tr></table></div>
<p><code>ct state</code> asks the notebook, which is called <b>conntrack</b>. The states are <code>new</code>, <code>established</code>, <code>related</code> (belongs to another connection, for example an ICMP error), and <code>invalid</code>. The policy <code>drop</code> is the last word for everything that no rule has accepted.</p>
`,
      examples: [
        { caption: '/etc/nftables.conf', noRun: true, lang: 'nft', code: `table inet filter {
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "lan" oifname "wan" accept
    counter log prefix "blocked: "
  }
}` }
      ],
      tip: '<code>drop</code> keeps quiet, <code>reject</code> answers. Towards the internet, most people use drop. Inside your own network, reject is kinder: programs notice at once that they won\'t get through, and you search for less time.'
    },
    {
      heading: 'Looking inside the packets',
      html: `
<p>A <b>next-generation firewall</b> (NGFW) goes further: it recognises applications whatever port they use, knows the users, and compares contents with patterns of known attacks. But today almost everything is encrypted. It then only sees the name in the TLS handshake, or it has to open the connection itself and close it again with its own certificate (<b>TLS inspection</b>). That is powerful and delicate: this machine then reads everything, and many apps refuse to work with it. With Encrypted Client Hello, even the name disappears.</p>
`
    }
  ],
  exercises: [
    {
      id: 'stateful-firewalls-1',
      title: 'Give the firewall a memory',
      instructions: `<p>On <code>gate</code>, a rule set is loaded that lets everything through. Write a better one.</p>
<ol><li>Look at it: <code>sudo nft list ruleset</code></li><li>Edit <code>/etc/nftables.conf</code>: the policy of <code>forward</code> becomes <code>drop</code>. Add the two accept rules from above: known connections, and from <code>lan</code> to <code>wan</code>.</li><li>Check with <code>sudo nft -c -f /etc/nftables.conf</code>, then load with <code>sudo nft -f /etc/nftables.conf</code></li><li>Anna opens <code>http://198.51.100.50/</code>. The customer tries to reach her: <code>ping 10.0.10.10</code></li><li>Look into the notebook: <code>sudo conntrack -L</code></li></ol>`,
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
      more: {gate:{forward:true,more:[{on:'dmz',ip:'10.0.20.1/24'},{on:'wan',ip:'203.0.113.10/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    icmp type echo-request accept\n    iifname "lan" tcp dport 22 accept\n  }\n  chain forward {\n    type filter hook forward priority filter; policy accept;\n  }\n}\n\ntable ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n'}},
web:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co. shop</h1>\n'}},ssh:{users:{tom:'oak7'}}}},
net:{},
files:{serve:{http:{port:8080,pages:{'/':'Price list, only for us\n'}},ssh:{users:{tom:'oak7'}},echo:{port:445}}},
cust:{serve:{http:{port:80,pages:{'/':'A page on the internet\n'}}}}},
      open: 'gate',
      h: 290,
      cap: false,
      goals: [
      { t: 'Anna reaches the internet', f: function (n, h) { return (h.web('anna', 'http://198.51.100.50/').status === 200); }, keep: true },
      { t: 'Nobody gets in from the web server\'s zone or from outside', f: function (n, h) { return (!h.open('web', '10.0.10.20', 445) && !h.open('web', '10.0.10.20', 8080)); } },
      { t: 'The policy is drop', f: function (n, h) { return (/hook forward[^\n]*policy drop/.test(h.show('gate', 'sudo nft list ruleset'))); } },
      { t: 'You have seen the connection in the notebook', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /conntrack -L/.test(l.line) && /src=10\.0\.10\.10 dst=198\.51\.100\.50/.test(l.out); })); } }
    ],
      ask: [
      { q: 'In the entry stands <code>src=10.0.10.10 dst=198.51.100.50 ... src=198.51.100.50 dst=203.0.113.10</code>. What is the second half?', options: [['A mistake in the table', 'Both halves differ on purpose. That is NAT.'], ['A second connection', 'One line is one connection.'], ['What the answer has to look like', 'The answers go to the address of the gate, because Anna\'s address is translated. With this line, the gate knows to whom they belong.']], answer: 2 },
      { q: 'Which rule lets the answers from the internet in to Anna?', options: [['<code>iifname "lan" oifname "wan" accept</code>', 'That only fits on the way out.'], ['<code>ct state established,related accept</code>', 'The answer belongs to a connection that Anna began.'], ['None, answers are always allowed', 'Without the first rule, they would be thrown away. Try it.']], answer: 1 }
    ],
      hint: 'The rules stand inside <code>chain forward { ... }</code>, behind the line with <code>type filter hook forward</code>.',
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
    iifname "lan" oifname "wan" accept
    counter log prefix "blocked: "
  }
}

table ip nat {
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
`
    },
      solution: `@gate
sudo nft list ruleset
@write gate:/etc/nftables.conf
@gate
sudo nft -c -f /etc/nftables.conf
sudo nft -f /etc/nftables.conf
@anna
curl http://198.51.100.50/
@cust
ping -c 1 10.0.10.10
@gate
sudo conntrack -L`
    },
    {
      id: 'stateful-firewalls-2',
      title: 'New, established or related?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['new', 'established', 'related'],
      items: [
      { text: 'The first SYN of a customer', bucket: 'new', why: '' },
      { text: 'The first question to a DNS server', bucket: 'new', why: '' },
      { text: 'The SYN-ACK that comes back', bucket: 'established', why: '' },
      { text: 'Megabyte number 200 of a download', bucket: 'established', why: '' },
      { text: '"Fragmentation needed" about an open connection', bucket: 'related', why: '' },
      { text: '"Port unreachable" as an answer to a DNS question', bucket: 'related', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a stateful firewall know that a simple access list doesn\'t?', options: ['The names of the users', 'To which connection a packet belongs', 'The contents of encrypted packets', 'The route of the packet'], answer: 1, explain: 'It keeps a table of all connections and compares each packet with it.' },
    { q: 'What is meant by "default deny"?', options: ['The firewall is switched off by default', 'Everything is allowed except for known dangers', 'Everything is forbidden that isn\'t explicitly allowed', 'Every connection has to be confirmed by hand'], answer: 2, explain: 'You only have to know what is needed, not everything that could go wrong.' },
    { q: 'Which chain decides about packets that a Linux router passes on from one network to another?', options: ['input', 'output', 'forward', 'prerouting'], answer: 2, explain: '<code>input</code> is only for packets whose destination is the router itself.' },
    { q: 'Why does a firewall in the middle no longer see much of HTTPS?', options: ['HTTPS uses UDP', 'The contents are encrypted between browser and server', 'HTTPS has no ports', 'The packets are too large'], answer: 1, explain: 'It sees addresses, ports, amounts, and often the server name from the handshake.' }
  ],
  project:
  {
    id: 'stateful-firewalls-p',
    title: 'The rule set of the company',
    instructions: `<p>Write the whole rule set for <code>gate</code>. In the end, exactly this has to be possible, and nothing else:</p>
<ol><li>The office (<code>lan</code>) may reach everything on the internet.</li><li>The office may reach the web server 10.0.20.80, but only on ports 22 and 80.</li><li>The internet may reach the web server on port 80. The address translation is already set up: customers call <code>http://203.0.113.10/</code>.</li><li>The web server may begin nothing by itself.</li><li>The gate itself can be reached by SSH from the office only. (That is already in the chain <code>input</code>.)</li></ol>
<p>What is blocked should be counted and written into the log.</p>`,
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
    more: {gate:{forward:true,more:[{on:'dmz',ip:'10.0.20.1/24'},{on:'wan',ip:'203.0.113.10/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    icmp type echo-request accept\n    iifname "lan" tcp dport 22 accept\n  }\n  chain forward {\n    type filter hook forward priority filter; policy accept;\n  }\n}\n\ntable ip nat {\n  chain prerouting {\n    type nat hook prerouting priority dstnat;\n    iifname "wan" tcp dport 80 dnat to 10.0.20.80\n  }\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n'}},
web:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co. shop</h1>\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{port:8080,pages:{'/':'Price list, only for us\n'}},ssh:{users:{tom:'oak7'}},echo:{port:445}}},
cust:{serve:{http:{port:80,pages:{'/':'A page on the internet\n'}}}}},
    open: 'gate',
    h: 290,
    cap: false,
    goals: [
    { t: 'Customers see the shop', f: function (n, h) { return (h.web('cust', 'http://203.0.113.10/').status === 200); }, keep: true },
    { t: 'The office sees the internet and the web server', f: function (n, h) { return (h.web('anna', 'http://198.51.100.50/').status === 200 && h.open('anna', '10.0.20.80', 80) && h.open('anna', '10.0.20.80', 22)); }, keep: true },
    { t: 'But not every port there: a ping is blocked', f: function (n, h) { return (!h.ping('anna', '10.0.20.80')); } },
    { t: 'The web server begins nothing', f: function (n, h) { return (!h.open('web', '10.0.10.20', 8080) && !h.open('web', '10.0.10.20', 445) && !h.open('web', '198.51.100.50', 80)); } },
    { t: 'Blocked packets are in the log', f: function (n, h) { return (/SRC=/.test(h.dev('gate').files['/var/log/kern.log'] || '')); } }
  ],
    hint: 'For several ports: <code>tcp dport { 22, 80 } accept</code><br>Rule 3, after the translation: <code>iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 accept</code><br>The last line without accept or drop: <code>counter log prefix "blocked: "</code>. Then the policy decides. Try something forbidden, so that the log gets its first line.',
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
    iifname "lan" oifname "wan" accept
    iifname "lan" oifname "dmz" ip daddr 10.0.20.80 tcp dport { 22, 80 } accept
    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 accept
    counter log prefix "blocked: "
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
@cust
curl http://203.0.113.10/
@web
curl -m 3 http://10.0.10.20:8080/
@anna
curl http://198.51.100.50/
@gate
tail -n 3 /var/log/kern.log`
  }
});

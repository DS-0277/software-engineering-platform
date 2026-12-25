window.LESSONS.push({
  id: 'run-a-zone',
  title: 'Running a zone',
  summary: 'Several servers with the same data, a branch for others, and two answers for one name.',
  sections: [
    {
      heading: 'One server is none',
      html: `
<p>If all name servers of a zone fail, the domain is gone: website, mail, everything. That is why every zone has at least <b>two</b> servers, best in different networks and places.</p>
<p>You change the zone only on one of them, the <b>primary</b>. The others are <b>secondaries</b>: they fetch a copy. From outside, nobody can see the difference. Both answer with <code>aa</code>.</p>
`
    },
    {
      heading: 'How the copy gets there',
      html: `
<p>The SOA record controls it:</p>
<div class="tbl"><table><tr><th>Field</th><th>Here</th><th>Means</th></tr><tr><td>Serial number</td><td><code>2027011101</code></td><td>The version of the zone</td></tr><tr><td>Refresh</td><td>1 hour</td><td>How often secondaries ask whether there is something new</td></tr><tr><td>Retry</td><td>10 minutes</td><td>If the primary doesn't answer</td></tr><tr><td>Expire</td><td>1 week</td><td>After that, the copy no longer counts</td></tr><tr><td>Minimum</td><td>5 minutes</td><td>How long a "no" may be remembered</td></tr></table></div>
<ol><li>You change the zone, <b>raise the serial number</b> and load it.</li><li>The primary sends a short message to the secondaries: <b>NOTIFY</b>, there is something new.</li><li>A secondary asks for the SOA and compares the serial numbers.</li><li>If the number is higher, it fetches the whole zone (<b>AXFR</b>) or only the changes (<b>IXFR</b>), over TCP.</li></ol>
<p>If you forget step 1, everything looks fine on the primary, and the others keep the old version. It is one of the most common mistakes. Many use the date plus two digits as the number: <code>2027011101</code>, then <code>2027011102</code>.</p>
`,
      tip: 'Whoever may fetch the zone sees all your names. That is why <code>ns1</code> allows it only for <code>ns2</code>, with <code>allow-transfer</code>. Try it as Anna: <code>dig @203.0.113.53 birch.example AXFR</code> gives "Transfer failed".'
    },
    {
      heading: 'Hand over a branch',
      html: `
<p>Dan runs the branch in the north and wants to manage his names himself: everything below <code>north.birch.example</code>. For that you don't need a registrar. You do the same as the TLD does with you: a <b>delegation</b>, with NS records and, if needed, glue.</p>
<p>From then on, <code>ns1</code> answers questions about <code>shop.north.birch.example</code> only with "ask over there".</p>
`,
      examples: [
        { caption: 'In the zone birch.example', noRun: true, lang: 'text', code: `north      NS   ns.north
ns.north   A    203.0.113.54` }
      ]
    },
    {
      heading: 'Two answers for one name',
      html: `
<p>Inside the company, <code>www</code> should lead to the inner address <code>192.168.1.80</code>, outside to the public one. And the name <code>printer</code> is nobody's business outside. This is called <b>split DNS</b>. In BIND, you use <b>views</b> for it: for each group of clients, a complete set of zones. The first view that fits counts.</p>
<p>Practical, but mind the price: two zones have to be looked after, and "it works for me" now depends on where you are.</p>
`,
      examples: [
        { caption: 'Two views in named.conf', noRun: true, lang: 'text', code: `view "inside" {
  match-clients { 192.168.1.0/24; };
  zone "birch.example" { type primary; file "inside.zone"; };
};
view "outside" {
  match-clients { any; };
  zone "birch.example" { type primary; file "outside.zone"; };
};` }
      ]
    }
  ],
  exercises: [
    {
      id: 'run-a-zone-1',
      title: 'A second server',
      instructions: `<p><code>ns2</code> is ready, but not set up yet. Make it a secondary for <code>birch.example</code>:</p>
<ol><li>In the file <code>named.conf</code> on <code>ns2</code>, add the zone: <code>type secondary;</code> and <code>primaries { 203.0.113.53; };</code></li><li>Load it with <code>rndc reload</code>, and look into the log with <code>journalctl -u named</code>.</li><li>On <code>ns1</code>, enter <code>ns2</code> as a second name server in the zone (an NS and an A record, address <code>203.0.113.54</code>), and add the name <code>news</code> with the address <code>203.0.113.80</code>. Think of the serial number.</li><li>Ask <code>ns2</code> directly from Anna's laptop: <code>dig @203.0.113.54 news.birch.example</code></li></ol>`,
      kind: 'net',
      files: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011101  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
ns1     A    203.0.113.53
www     A    203.0.113.80

`,
      'ns2:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

// zone "birch.example" { ... };
`
    },
      net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server res 9,76 ip=198.51.100.53/24 gw=198.51.100.1 label="Resolver"
switch sw 28,50 label=Switch
router net 47,50 count=4 g0/0=198.51.100.1/24 g0/1=198.41.0.1/24 g0/2=192.0.2.1/24 g0/3=203.0.113.1/24 label=Internet
server root 58,13 ip=198.41.0.4/24 gw=198.41.0.1 label="Root server"
server tld 88,13 ip=192.0.2.30/24 gw=192.0.2.1 label="Server of .example"
switch sw2 68,64 label=Switch
server ns1 90,46 ip=203.0.113.53/24 gw=203.0.113.1 label="ns1"
server ns2 90,80 ip=203.0.113.54/24 gw=203.0.113.1 label="ns2"
anna -- sw
res -- sw
sw -- net:g0/0
net:g0/1 -- root ms=20
net:g0/2 -- tld ms=15
net:g0/3 -- sw2 ms=10
sw2 -- ns1
sw2 -- ns2`,
      more: {root:{serve:{dns:{zones:{'.':'@ SOA a.root-servers.net. nstld.verisign-grs.com. 2027011100 1800 900 604800 86400\n@ 518400 NS a.root-servers.net.\na.root-servers.net. 518400 A 198.41.0.4\nexample. 172800 NS ns.nic.example.\nexample. DS auto\nns.nic.example. 172800 A 192.0.2.30\narpa. NS ns.nic.example.\n'},signed:['.']}}},
tld:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "example" { type primary; file "/etc/bind/example.zone"; dnssec-policy default; };\n','/etc/bind/example.zone':'$TTL 1h\n@       SOA  ns.nic registry.nic 2027011100 30m 15m 1w 1m\n@       NS   ns.nic\nns.nic  A    192.0.2.30\n\n; customers\nbirch      NS  ns1.birch\nns1.birch  A   203.0.113.53\n'},serve:{dns:{conf:true}}},
ns1:{files:{'/etc/bind/named.conf':'options {\n  directory "/etc/bind";\n  recursion no;\n  allow-transfer { 203.0.113.54; };\n};\n\nzone "birch.example" {\n  type primary;\n  file "/etc/bind/birch.example.zone";\n};\n'},serve:{dns:{conf:true}}},
res:{serve:{dns:{conf:true}},files:{'/etc/bind/named.conf':'options { recursion yes; allow-recursion { any; }; dnssec-validation auto; };\n'}},
ns2:{serve:{dns:{conf:true}}}},
      open: 'ns2',
      h: 300,
      cap: 'ns2',
      tab: 'code',
      goals: [
      { t: 'ns2 has fetched the zone', f: function (n, h) { return (h.ran('ns2', /rndc|systemctl/) && h.dns('anna', 'www.birch.example', 'A', '203.0.113.54').join() === '203.0.113.80'); } },
      { t: 'Both servers stand in the zone', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('anna', 'birch.example', 'NS', '203.0.113.53').length === 2 && h.dns('anna', 'ns2.birch.example', 'A', '203.0.113.53').join() === '203.0.113.54'); } },
      { t: 'The new name has come to ns2 by itself', f: function (n, h) { return (h.saw('anna', /flags: qr aa[^]*news\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.80[^]*SERVER: 203\.0\.113\.54/)); } }
    ],
      hint: '<code>zone "birch.example" { type secondary; primaries { 203.0.113.53; }; };</code> Every statement ends with a semicolon, also after the last brace.<br>If <code>rndc reload</code> fails, <code>named-checkconf</code> tells you the line.<br>On ns1: <code>@  NS  ns2</code>, <code>ns2  A  203.0.113.54</code> and <code>news  A  203.0.113.80</code>, and the serial number <code>2027011102</code>.',
      solfiles: {
      'ns2:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

zone "birch.example" {
  type secondary;
  primaries { 203.0.113.53; };
};
`,
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011102  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
@       NS   ns2
ns1     A    203.0.113.53
ns2     A    203.0.113.54
www     A    203.0.113.80
news    A    203.0.113.80

`
    },
      solution: `@ns2
@write ns2:/etc/bind/named.conf
rndc reload
@wait 2
journalctl -u named
@ns1
@write ns1:/etc/bind/birch.example.zone
rndc reload
@wait 2
@anna
dig @203.0.113.54 news.birch.example`
    },
    {
      id: 'run-a-zone-2',
      title: 'Hand over a subdomain',
      instructions: `<p>Dan's server is ready. It has the address <code>203.0.113.54</code>, is called <code>ns.north.birch.example</code>, and already looks after the zone <code>north.birch.example</code>. Only nobody can find it.</p>
<p>Add the delegation on <code>ns1</code>, and test it from Anna's laptop with <code>dig shop.north.birch.example</code>.</p>`,
      kind: 'net',
      files: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011101  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
ns1     A    203.0.113.53
www     A    203.0.113.80

`
    },
      net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server res 9,76 ip=198.51.100.53/24 gw=198.51.100.1 label="Resolver"
switch sw 28,50 label=Switch
router net 47,50 count=4 g0/0=198.51.100.1/24 g0/1=198.41.0.1/24 g0/2=192.0.2.1/24 g0/3=203.0.113.1/24 label=Internet
server root 58,13 ip=198.41.0.4/24 gw=198.41.0.1 label="Root server"
server tld 88,13 ip=192.0.2.30/24 gw=192.0.2.1 label="Server of .example"
switch sw2 68,64 label=Switch
server ns1 90,46 ip=203.0.113.53/24 gw=203.0.113.1 label="ns1"
server ns2 90,80 ip=203.0.113.54/24 gw=203.0.113.1 label="Dan's server"
anna -- sw
res -- sw
sw -- net:g0/0
net:g0/1 -- root ms=20
net:g0/2 -- tld ms=15
net:g0/3 -- sw2 ms=10
sw2 -- ns1
sw2 -- ns2`,
      more: {root:{serve:{dns:{zones:{'.':'@ SOA a.root-servers.net. nstld.verisign-grs.com. 2027011100 1800 900 604800 86400\n@ 518400 NS a.root-servers.net.\na.root-servers.net. 518400 A 198.41.0.4\nexample. 172800 NS ns.nic.example.\nexample. DS auto\nns.nic.example. 172800 A 192.0.2.30\narpa. NS ns.nic.example.\n'},signed:['.']}}},
tld:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "example" { type primary; file "/etc/bind/example.zone"; dnssec-policy default; };\n','/etc/bind/example.zone':'$TTL 1h\n@       SOA  ns.nic registry.nic 2027011100 30m 15m 1w 1m\n@       NS   ns.nic\nns.nic  A    192.0.2.30\n\n; customers\nbirch      NS  ns1.birch\nns1.birch  A   203.0.113.53\n'},serve:{dns:{conf:true}}},
ns1:{files:{'/etc/bind/named.conf':'options {\n  directory "/etc/bind";\n  recursion no;\n  allow-transfer { 203.0.113.54; };\n};\n\nzone "birch.example" {\n  type primary;\n  file "/etc/bind/birch.example.zone";\n};\n'},serve:{dns:{conf:true}}},
res:{serve:{dns:{conf:true}},files:{'/etc/bind/named.conf':'options { recursion yes; allow-recursion { any; }; dnssec-validation auto; };\n'}},
ns2:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "north.birch.example" { type primary; file "north.zone"; };\n','/etc/bind/north.zone':'$TTL 1h\n@ SOA ns dan 1 1h 10m 1w 5m\n@ NS ns\nns A 203.0.113.54\nshop A 203.0.113.90\n'},serve:{dns:{conf:true}}}},
      open: 'ns1',
      h: 300,
      cap: 'res',
      tab: 'code',
      goals: [
      { t: 'ns1 names Dan\'s server', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && /AUTHORITY SECTION:\s+north\.birch\.example\.\s+\d+\s+IN\s+NS\s+ns\.north\.birch\.example\.[^]*ADDITIONAL SECTION:\s+ns\.north\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.54/.test(h.show('anna', 'dig @203.0.113.53 shop.north.birch.example +norecurse'))); } },
      { t: 'Anna finds Dan\'s shop', f: function (n, h) { return (h.saw('anna', /shop\.north\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.90/)); } }
    ],
      ask: [
      { q: 'What would happen without the glue record?', options: [['Nothing, the resolver would ask Dan', 'It would need his address for that.'], ['Nobody could find Dan\'s server, because its name lies inside the branch that it looks after', 'To learn the address, you would first have to ask this very server.'], ['ns1 would answer instead', 'It has handed over the branch and no longer knows the names in it.']], answer: 1 }
    ],
      hint: 'Two lines, as in the example of the lesson. And raise the serial number.<br>If the name wasn\'t found before, the resolver remembers the "no" for 5 minutes. On the resolver, <code>rndc flush</code> helps.',
      solfiles: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011102  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@         NS   ns1
ns1       A    203.0.113.53
www       A    203.0.113.80
north     NS   ns.north
ns.north  A    203.0.113.54

`
    },
      solution: `@write ns1:/etc/bind/birch.example.zone
@ns1
rndc reload
@anna
dig shop.north.birch.example`
    },
    {
      id: 'run-a-zone-3',
      title: 'From the change to the copy',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Change the zone file on the primary', 'Raise the serial number', 'Load the zone', 'The primary sends NOTIFY', 'The secondary asks for the SOA record', 'The secondary fetches the zone over TCP']
    }
  ],
  quiz: [
    { q: 'You have changed the zone on the primary, but the secondary keeps the old version. What is the most likely reason?', options: ['The serial number wasn\'t raised', 'The TTL is too long', 'The secondary needs a restart every day', 'NOTIFY only works with IPv6'], answer: 0, explain: 'The secondary compares the numbers. If the number is the same, it takes its copy for up to date.' },
    { q: 'Which protocol carries a zone transfer?', options: ['UDP, port 53', 'TCP, port 53', 'HTTP, port 80', 'FTP, port 21'], answer: 1, explain: 'A whole zone doesn\'t fit into a datagram. Firewalls therefore have to let TCP 53 through as well.' },
    { q: 'What does a delegation consist of?', options: ['A CNAME to the other server', 'A copy of the zone', 'NS records in the zone above, plus the address of the server if its name lies below', 'An entry in the hosts file'], answer: 2, explain: 'It is the same for a TLD and for your own subdomain.' },
    { q: 'Why should not everybody be allowed to fetch the zone?', options: ['It would change the serial number', 'The secondary would then stop', 'It costs money for each transfer', 'The complete list of names tells an attacker a lot about your computers'], answer: 3, explain: 'Names such as vpn, backup or test show where a look is worthwhile. So transfers are allowed only for your own secondaries.' }
  ],
  project:
  {
    id: 'run-a-zone-p',
    title: 'Inside and outside',
    instructions: `<p>Set up split DNS on <code>ns1</code>. Anna is in the office, Kim is a customer somewhere else.</p>
<ol><li>For the office network <code>192.168.1.0/24</code>: <code>www</code> is <code>192.168.1.80</code>, and <code>printer</code> is <code>192.168.1.9</code>.</li><li>For everybody else: <code>www</code> is <code>203.0.113.80</code>, and <code>printer</code> doesn't exist.</li></ol>
<p>Both zone files are ready. Only <code>named.conf</code> is missing the views.</p>`,
    kind: 'net',
    files: {
    'ns1:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

zone "birch.example" {
  type primary;
  file "inside.zone";
};
`
  },
    net: `laptop anna 12,24 ip=192.168.1.10/24 gw=192.168.1.1 dns=192.168.1.53 label=Anna
server ns1 12,78 ip=192.168.1.53/24 gw=192.168.1.1 label=ns1
switch sw 36,50 label=Switch
router r1 60,50 g0/0=192.168.1.1/24 g0/1=198.51.100.1/24 label=Router
laptop kim 88,50 ip=198.51.100.20/24 gw=198.51.100.1 dns=192.168.1.53 label="Kim, outside"
anna -- sw
ns1 -- sw
sw -- r1:g0/0
r1:g0/1 -- kim`,
    more: {ns1:{files:{'/etc/bind/inside.zone':'$TTL 1h\n@ SOA ns1 hostmaster 1 1h 10m 1w 5m\n@ NS ns1\nns1 A 192.168.1.53\nwww A 192.168.1.80\nprinter A 192.168.1.9\n','/etc/bind/outside.zone':'$TTL 1h\n@ SOA ns1 hostmaster 1 1h 10m 1w 5m\n@ NS ns1\nns1 A 192.168.1.53\nwww A 203.0.113.80\n'},serve:{dns:{conf:true}}}},
    open: 'ns1',
    h: 250,
    cap: false,
    tab: 'code',
    goals: [
    { t: 'Anna gets the inner addresses', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('anna', 'www.birch.example').join() === '192.168.1.80' && h.dns('anna', 'printer.birch.example').join() === '192.168.1.9'); } },
    { t: 'Kim gets the public address', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('kim', 'www.birch.example').join() === '203.0.113.80'); } },
    { t: 'For Kim, the printer doesn\'t exist', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.rcode('kim', 'printer.birch.example') === 'NXDOMAIN'); } }
  ],
    hint: 'With views, <b>all</b> zones have to stand inside a view. So the old zone statement has to go.<br>The order counts: first the view for the office, then the one with <code>any</code>.',
    solfiles: {
    'ns1:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

view "inside" {
  match-clients { 192.168.1.0/24; };
  zone "birch.example" { type primary; file "inside.zone"; };
};

view "outside" {
  match-clients { any; };
  zone "birch.example" { type primary; file "outside.zone"; };
};
`
  },
    solution: `@write ns1:/etc/bind/named.conf
@ns1
named-checkconf
rndc reload
@anna
dig printer.birch.example +short
@kim
dig www.birch.example +short`
  }
});

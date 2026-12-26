window.LESSONS.push({
  id: 'dig-nslookup',
  title: 'dig and nslookup',
  summary: 'Read every part of an answer, and ask the right server the right question.',
  sections: [
    {
      heading: 'The tool of the trade',
      html: `
<p><code>dig</code> shows exactly what the server has said, and nothing else. On Linux it is in the package <code>bind9-dnsutils</code> or <code>bind-utils</code>, on macOS it is already there. On Windows, there is <code>nslookup</code>, and in PowerShell <code>Resolve-DnsName</code>.</p>
`,
      examples: [
        { caption: 'A complete answer', noRun: true, lang: 'console', code: `; <<>> DiG 9.20 <<>> www.birch.example
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 27391
;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;www.birch.example.             IN  A

;; ANSWER SECTION:
www.birch.example.      3412    IN  A       203.0.113.80

;; Query time: 2 msec
;; SERVER: 198.51.100.53#53(198.51.100.53) (UDP)` }
      ]
    },
    {
      heading: 'The flags',
      html: `
<div class="tbl"><table><tr><th>Flag</th><th>Set by</th><th>Means</th></tr><tr><td><code>qr</code></td><td>server</td><td>This is an answer</td></tr><tr><td><code>aa</code></td><td>server</td><td>I am responsible myself</td></tr><tr><td><code>rd</code></td><td>you</td><td>Please find it out completely</td></tr><tr><td><code>ra</code></td><td>server</td><td>I do that for others</td></tr><tr><td><code>ad</code></td><td>server</td><td>I have checked the signatures (DNSSEC)</td></tr><tr><td><code>tc</code></td><td>server</td><td>Cut short, please ask again over TCP</td></tr><tr><td><code>cd</code></td><td>you</td><td>Don't check, give me everything</td></tr></table></div>
`
    },
    {
      heading: 'The questions you need every day',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>For</th></tr><tr><td><code>dig NAME</code></td><td>What do I get here, now?</td></tr><tr><td><code>dig NAME MX</code></td><td>Another type</td></tr><tr><td><code>dig NAME +short</code></td><td>Only the values, good for scripts</td></tr><tr><td><code>dig @1.1.1.1 NAME</code></td><td>What does another resolver say?</td></tr><tr><td><code>dig @ns1.birch.example NAME</code></td><td>What does the source itself say?</td></tr><tr><td><code>dig NAME +trace</code></td><td>Walk down from the root, step by step</td></tr><tr><td><code>dig -x 203.0.113.80</code></td><td>From the address to the name</td></tr></table></div>
<p>The most important trick for "wrong" answers is a comparison: ask <b>your resolver</b> and ask <b>the source</b>. If they differ, it is only an old answer in a memory, and the TTL tells you how long. If both say the same wrong thing, the mistake is in the zone.</p>
`,
      tip: '<code>dig</code> doesn\'t look into the hosts file and not into the memory of your system. If <code>dig</code> is right but the browser is wrong, look there. <code>getent hosts NAME</code> on Linux shows what programs get.'
    }
  ],
  exercises: [
    {
      id: 'dig-nslookup-1',
      title: 'Ask the right server',
      instructions: `<p>Lena says: "I have changed the address of the shop to <code>203.0.113.81</code>, but Anna still sees the old one. DNS is broken!" Find out who is right.</p>
<ol><li>What does Anna's resolver say? <code>dig shop.birch.example</code></li><li>What does the source say? <code>dig @203.0.113.53 shop.birch.example</code></li><li>How long will it take until Anna sees the new address? Wait that long with <b>+30 s</b>, and check.</li></ol>`,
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
shop    100  A   203.0.113.80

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
server web 90,80 ip=203.0.113.80/24 gw=203.0.113.1 label="Web server"
anna -- sw
res -- sw
sw -- net:g0/0
net:g0/1 -- root ms=20
net:g0/2 -- tld ms=15
net:g0/3 -- sw2 ms=10
sw2 -- ns1
sw2 -- web`,
      more: {root:{serve:{dns:{zones:{'.':'@ SOA a.root-servers.net. nstld.verisign-grs.com. 2027011100 1800 900 604800 86400\n@ 518400 NS a.root-servers.net.\na.root-servers.net. 518400 A 198.41.0.4\nexample. 172800 NS ns.nic.example.\nexample. DS auto\nns.nic.example. 172800 A 192.0.2.30\narpa. NS ns.nic.example.\n'},signed:['.']}}},
tld:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "example" { type primary; file "/etc/bind/example.zone"; dnssec-policy default; };\n','/etc/bind/example.zone':'$TTL 1h\n@       SOA  ns.nic registry.nic 2027011100 30m 15m 1w 1m\n@       NS   ns.nic\nns.nic  A    192.0.2.30\n\n; customers\nbirch      NS  ns1.birch\nns1.birch  A   203.0.113.53\n'},serve:{dns:{conf:true}}},
ns1:{files:{'/etc/bind/named.conf':'options {\n  directory "/etc/bind";\n  recursion no;\n  allow-transfer { 203.0.113.54; };\n};\n\nzone "birch.example" {\n  type primary;\n  file "/etc/bind/birch.example.zone";\n};\n'},serve:{dns:{conf:true}}},
res:{serve:{dns:{conf:true}},files:{'/etc/bind/named.conf':'options { recursion yes; allow-recursion { any; }; dnssec-validation auto; };\n'}},
web:{serve:{http:{'/':'<h1>Birch & Co.</h1>\n<p>Chairs, tables, lamps.</p>\n'}}}},
      open: 'anna',
      h: 300,
      cap: false,
      play: `@anna
dig shop.birch.example
@ns1
sed -i 's/100  A   203.0.113.80/100  A   203.0.113.81/' /etc/bind/birch.example.zone
sed -i 's/2027011101/2027011102/' /etc/bind/birch.example.zone
rndc reload
@anna`,
      goals: [
      { t: 'You asked the resolver and saw the old address', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && !/@203/.test(l.line) && /shop\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.80/.test(l.out); })); } },
      { t: 'You asked the source itself', f: function (n, h) { return (h.saw('anna', /flags: qr aa[^]*203\.0\.113\.81[^]*SERVER: 203\.0\.113\.53/)); } },
      { t: 'Later, the resolver gives the new address too', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /shop\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.81[^]*SERVER: 198\.51\.100\.53/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Who is right?', options: [['Both: the zone is right, and the old answer is still allowed', 'The TTL was 100 seconds. After that, the resolver asks again by itself.'], ['Anna: the DNS is broken', 'The source gives the new address correctly.'], ['Lena: Anna should restart her laptop', 'The old answer lies in the resolver, not in the laptop.']], answer: 0 }
    ],
      hint: 'The TTL in the first answer counts down. When it gets to zero, the resolver asks again.',
      solution: `@anna
dig shop.birch.example
dig @203.0.113.53 shop.birch.example
@wait 100
dig shop.birch.example`
    },
    {
      id: 'dig-nslookup-2',
      title: 'Which command?',
      instructions: `<p>You want to know whether the servers of the zone above point to the right name servers. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'dig birch.example +short', why: 'You only see the last answer, not the way there.' },
      { text: 'dig www.birch.example +trace', why: 'It shows for each level which servers are named there.' },
      { text: 'ping birch.example', why: 'That says nothing about DNS servers.' },
      { text: 'cat /etc/hosts', why: 'That is only a file on your own computer.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'The answer has no aa flag. What does this mean?', options: ['The answer is wrong', 'It comes from a server that isn\'t responsible itself, usually from its memory', 'The question was cut short', 'The server uses IPv6'], answer: 1, explain: 'That is the normal case for a resolver. For the source, ask one of the name servers of the zone.' },
    { q: 'dig gives the right address, but the browser goes to a wrong one. What do you check first?', options: ['The hosts file and the memory of the system and the browser', 'The cable', 'The root servers', 'The TTL of the MX record'], answer: 0, explain: 'dig asks the DNS server directly. Programs look into the hosts file and into their own memory first.' },
    { q: 'What does the flag tc mean?', options: ['The connection is encrypted', 'The time is up', 'The answer didn\'t fit and should be asked for again over TCP', 'The answer has been tested and checked'], answer: 2, explain: 'Over UDP, answers should stay below about 1232 bytes. dig then repeats the question over TCP by itself.' },
    { q: 'What does +trace show?', options: ['The routers on the way to the DNS server', 'The older versions of a record', 'Which programs have asked', 'What each level of the tree says, beginning at the root'], answer: 3, explain: 'It walks through the tree itself, as a resolver does. So you can see at which level something is wrong.' }
  ],
  project:
  {
    id: 'dig-nslookup-p',
    title: 'The report',
    instructions: `<p>Anna wants to know everything about <code>birch.example</code>. Find it out with <code>dig</code>, and answer the questions.</p>
<ol><li>Which server takes the mail, and which address does it have?</li><li>Which name belongs to the address <code>203.0.113.25</code>?</li><li>On which port does the mail server take new mail from its users? Look for the SRV record of <code>_submissions._tcp.birch.example</code>.</li><li>Follow the whole way with <code>+trace</code>.</li></ol>`,
    kind: 'net',
    net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server res 9,76 ip=198.51.100.53/24 gw=198.51.100.1 label="Resolver"
switch sw 28,50 label=Switch
router net 47,50 count=4 g0/0=198.51.100.1/24 g0/1=198.41.0.1/24 g0/2=192.0.2.1/24 g0/3=203.0.113.1/24 label=Internet
server root 58,13 ip=198.41.0.4/24 gw=198.41.0.1 label="Root server"
server tld 88,13 ip=192.0.2.30/24 gw=192.0.2.1 label="Server of .example"
switch sw2 68,64 label=Switch
server ns1 90,46 ip=203.0.113.53/24 gw=203.0.113.1 label="ns1"
server web 90,80 ip=203.0.113.80/24 gw=203.0.113.1 label="Web server"
anna -- sw
res -- sw
sw -- net:g0/0
net:g0/1 -- root ms=20
net:g0/2 -- tld ms=15
net:g0/3 -- sw2 ms=10
sw2 -- ns1
sw2 -- web`,
    more: {root:{serve:{dns:{zones:{'.':'@ SOA a.root-servers.net. nstld.verisign-grs.com. 2027011100 1800 900 604800 86400\n@ 518400 NS a.root-servers.net.\na.root-servers.net. 518400 A 198.41.0.4\nexample. 172800 NS ns.nic.example.\nexample. DS auto\nns.nic.example. 172800 A 192.0.2.30\narpa. NS ns.nic.example.\n'},signed:['.']}}},
tld:{serve:{dns:{zones:{'example':'$TTL 1d\n@ SOA ns.nic registry.nic 2027011100 1800 900 604800 900\n@ NS ns.nic\nns.nic A 192.0.2.30\nbirch NS ns1.birch\nbirch DS auto\nns1.birch A 203.0.113.53\noak NS ns1.birch\noak DS auto:0\npine NS ns1.birch\n','arpa':'@ SOA ns.nic.example. registry.nic.example. 1 1800 900 604800 900\n@ NS ns.nic.example.\n113.0.203.in-addr NS ns1.birch.example.\n'},signed:['example']}}},
ns1:{serve:{dns:{zones:{'birch.example':'$TTL 1h\n@ SOA ns1 hostmaster 2027011101 3600 600 604800 300\n@ NS ns1\n@ A 203.0.113.80\n@ MX 10 mail\n@ TXT "v=spf1 mx -all"\n@ CAA 0 issue "opengate.example"\nns1 A 203.0.113.53\nwww A 203.0.113.80\nshop 300 CNAME www\nmail A 203.0.113.25\n_submissions._tcp SRV 0 1 465 mail\n','oak.example':'$TTL 1h\n@ SOA ns1.birch.example. post.oak.example. 2026120301 3600 600 604800 300\n@ NS ns1.birch.example.\nwww A 203.0.113.80\n','pine.example':'$TTL 1h\n@ SOA ns1.birch.example. info.pine.example. 7 3600 600 604800 300\n@ NS ns1.birch.example.\nwww A 203.0.113.80\n','113.0.203.in-addr.arpa':'$TTL 1h\n@ SOA ns1.birch.example. hostmaster.birch.example. 1 3600 600 604800 300\n@ NS ns1.birch.example.\n80 PTR www.birch.example.\n25 PTR mail.birch.example.\n53 PTR ns1.birch.example.\n'}}}},
res:{serve:{dns:{recursive:true}}},
web:{serve:{http:{'/':'<h1>Birch & Co.</h1>\n<p>Chairs, tables, lamps.</p>\n'}}}},
    open: 'anna',
    h: 300,
    cap: false,
    tab: 'console',
    goals: [
    { t: 'You asked for the MX record', f: function (n, h) { return (h.saw('anna', /10 mail\.birch\.example\./)); } },
    { t: 'You asked for the way back', f: function (n, h) { return (h.ran('anna', /-x 203\.0\.113\.25|25\.113\.0\.203/) && h.saw('anna', /mail\.birch\.example\./)); } },
    { t: 'You asked for the SRV record', f: function (n, h) { return (h.saw('anna', /0 1 465 mail\.birch\.example\./)); } },
    { t: 'You followed the whole way', f: function (n, h) { return (h.ran('anna', /\+trace/) && h.saw('anna', /Received from 203\.0\.113\.53/)); } }
  ],
    ask: [
    { q: 'On which port does the mail server take new mail?', options: [['10', 'That is the priority in the MX record.'], ['25', 'Between mail servers, yes. But it doesn\'t stand in this record.'], ['465', 'In an SRV record: priority, weight, port, name.']], answer: 2 },
    { q: 'How many servers did +trace ask on the way, after the resolver had named the root?', options: [['Three: root, .example and birch.example', 'One for each level of the tree.'], ['One', 'Count the lines that begin with "Received from".'], ['Two', 'The first list comes from your resolver. After it come the levels.']], answer: 0 }
  ],
    hint: '<code>dig _submissions._tcp.birch.example SRV</code>',
    solution: `@anna
dig birch.example MX
dig mail.birch.example
dig -x 203.0.113.25
dig _submissions._tcp.birch.example SRV
dig www.birch.example +trace`
  }
});

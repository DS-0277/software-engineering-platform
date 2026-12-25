window.LESSONS.push({
  id: 'dns-lookup',
  title: 'A lookup, step by step',
  summary: 'Who asks whom, who remembers what, and why a "no" is remembered too.',
  sections: [
    {
      heading: 'Two kinds of questions',
      html: `
<p>Your computer doesn't walk down the tree itself. It asks a <b>resolver</b>, and wants a finished answer. The resolver does the walking.</p>
<ul><li>Your computer asks <b>recursively</b>: "Find it out for me, all the way." The flag <code>rd</code>, recursion desired, is set.</li><li>The resolver asks <b>iteratively</b>: "What do you know about it?" It gets either the answer or the next address.</li></ul>
<p>The small part in your computer that only asks is called a <b>stub resolver</b>. Which resolver it asks was usually handed out by DHCP: the provider's, one in the company, or a public one such as <code>1.1.1.1</code>, <code>8.8.8.8</code> or <code>9.9.9.9</code>.</p>
`
    },
    {
      heading: 'Memory with a date of expiry',
      html: `
<p>Every record carries a <b>TTL</b>, time to live, in seconds. So long may others keep it. The owner of the zone decides it.</p>
<div class="tbl"><table><tr><th>TTL</th><th>Good for</th><th>Price</th></tr><tr><td>300 (5 minutes)</td><td>Addresses that may change soon</td><td>More questions, each a bit slower</td></tr><tr><td>3600 (1 hour)</td><td>Most things</td><td>A change takes up to an hour</td></tr><tr><td>86400 (1 day)</td><td>NS records, mail</td><td>A mistake sticks for a day</td></tr></table></div>
<p>There are several memories one after the other: in the browser, in the operating system, in the resolver. That is why "I have changed it, but I still see the old one" is the most common sentence about DNS.</p>
<p>And that is also why there is no "spreading" of a change around the world, although people say so. Nothing is spread. Old answers simply <b>expire</b>, everywhere at a different time.</p>
`
    },
    {
      heading: 'A "no" is remembered too',
      html: `
<p>If a name doesn't exist, the answer is <b>NXDOMAIN</b>. The resolver remembers this as well. For how long is the last number in the SOA record, here 300 seconds. So whoever looks for a name five minutes <b>before</b> creating it, gets a "no" for five more minutes.</p>
<div class="tbl"><table><tr><th>Status</th><th>Means</th></tr><tr><td><code>NOERROR</code> with an answer</td><td>Here it is</td></tr><tr><td><code>NOERROR</code> without an answer</td><td>The name exists, but not this kind of record</td></tr><tr><td><code>NXDOMAIN</code></td><td>The name doesn't exist at all</td></tr><tr><td><code>SERVFAIL</code></td><td>The resolver couldn't find out, or the check failed</td></tr><tr><td><code>REFUSED</code></td><td>The server doesn't want to answer you</td></tr></table></div>
`
    },
    {
      heading: 'What a program really does',
      html: `
<p>Before DNS is asked at all, most programs look into a small file: <code>/etc/hosts</code> on Linux and macOS, <code>C:\\Windows\\System32\\drivers\\etc\\hosts</code> on Windows. What stands there wins. Handy for tests, and a nice trap if somebody forgets it.</p>
<p>For names with a single part, such as <code>printer</code>, the computer may add the <b>search domain</b> that DHCP has handed out. And names that end in <code>.local</code> don't go to DNS at all: they are asked aloud in your own network, with multicast DNS.</p>
`
    }
  ],
  exercises: [
    {
      id: 'dns-lookup-1',
      title: 'Follow the questions',
      instructions: `<p>Look over the resolver's shoulder. The packet list shows what arrives at and leaves the resolver.</p>
<ol><li>Ask for the name on Anna's laptop: <code>dig www.birch.example</code>. How often does the resolver ask others?</li><li>Ask the same once more. What is different?</li><li>Press <b>+30 s</b>, and ask a third time. Look at the number in front of <code>IN</code>.</li><li>Then ask for <code>chairs.birch.example</code>, which doesn't exist, twice.</li></ol>`,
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
      cap: 'res',
      tab: 'console',
      goals: [
      { t: 'The resolver asked the root, .example and birch.example', f: function (n, h) { return (h.seen('dns.flags.response == 0 && ip.dst == 198.41.0.4 && ip.src == 198.51.100.53', 'res') && h.seen('dns.flags.response == 0 && ip.dst == 192.0.2.30 && ip.src == 198.51.100.53', 'res') && h.seen('dns.flags.response == 0 && ip.dst == 203.0.113.53 && ip.src == 198.51.100.53', 'res')); } },
      { t: 'You asked again, after some time, and saw the TTL go down', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /ANSWER SECTION:\s+www\.birch\.example\.\s+(\d+)/.exec(l.out); return !l.before && m && +m[1] <= 3580; })); } },
      { t: 'You saw a "no" from the memory', f: function (n, h) { return ((n.lines || []).filter(function (l) { return !l.before && /NXDOMAIN/.test(l.out); }).length >= 2); } }
    ],
      ask: [
      { q: 'Three questions to others, for a single name. How many were there the second time?', options: [['None: the resolver still knew it', 'The answer comes from its memory, and the TTL tells how long it still counts.'], ['Three as well', 'Look at the time: about 1 ms instead of nearly 200.'], ['One, to birch.example', 'Not even that. The TTL hasn\'t run out yet.']], answer: 0 }
    ],
      hint: 'The third time, the answer shows less than 3580 seconds. Press <b>+30 s</b> before.<br>The name that doesn\'t exist: <code>dig chairs.birch.example</code>, and then the same again.',
      solution: `@anna
dig www.birch.example
dig www.birch.example
@wait 30
dig www.birch.example
dig chairs.birch.example
dig chairs.birch.example`
    },
    {
      id: 'dns-lookup-2',
      title: 'The walk of the resolver',
      instructions: `<p>Its memory is empty, and somebody asks for <code>www.birch.example</code>.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Look into the memory: nothing there', 'Ask a root server', 'Ask a server of .example', 'Ask a server of birch.example', 'Store the answer with its TTL', 'Answer the client']
    }
  ],
  quiz: [
    { q: 'What is the difference between a recursive and an iterative question?', options: ['The recursive one is encrypted', 'The recursive one wants the finished answer, the iterative one only the next step', 'The iterative one is only for IPv6', 'There is none, only the names differ'], answer: 1, explain: 'Your computer asks the resolver recursively. The resolver asks the servers in the tree iteratively.' },
    { q: 'You create a new name, but your colleague, who tried it a minute ago, still gets NXDOMAIN. Why?', options: ['The new record has to spread around the world first', 'The TTL of the new record is too short', 'The "no" is still stored, as long as the SOA record allows', 'The colleague uses IPv6'], answer: 2, explain: 'Negative answers are remembered too. The last number of the SOA record says how long.' },
    { q: 'Who decides how long an answer may be kept?', options: ['The owner of the zone, with the TTL', 'The resolver', 'The browser', 'ICANN'], answer: 0, explain: 'The TTL stands next to every record in the zone. Resolvers may keep it for a shorter time, but shouldn\'t keep it longer.' },
    { q: 'The status is NOERROR, but there is no answer. What does it mean?', options: ['The server is broken', 'The name doesn\'t exist', 'The name exists, but not with this type of record', 'The question was not allowed'], answer: 2, explain: 'For example, a name has an A record but no AAAA. If the name didn\'t exist at all, it would be NXDOMAIN.' }
  ],
  project:
  {
    id: 'dns-lookup-p',
    title: 'Moving day',
    instructions: `<p>The website moves to a new computer with the address <code>203.0.113.81</code>. If you simply change the record, many customers will be sent to the old address for up to an hour. Do it properly, on the name server <code>ns1</code>:</p>
<ol><li>Lower the TTL of <code>www</code> to <code>30</code> first, and load the zone: <code>rndc reload</code>.</li><li>Wait until every memory has forgotten the old TTL. Here it was only 120 seconds.</li><li>Then change the address, and load again. Raise the serial number every time.</li><li>Check with <code>dig</code> on Anna's laptop that she gets the new address after at most 30 seconds.</li><li>In the end, set the TTL back to <code>1h</code>.</li></ol>`,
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
www     120  A   203.0.113.80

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
    open: 'ns1',
    h: 300,
    cap: false,
    tab: 'code',
    play: `@anna
dig www.birch.example`,
    goals: [
    { t: 'Anna saw the old address with a short TTL', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /www\.birch\.example\.\s+(\d+)\s+IN\s+A\s+203\.0\.113\.80/.exec(l.out); return !l.before && l.dev === 'anna' && m && +m[1] <= 30; })); } },
    { t: 'Then she got the new address', f: function (n, h) { return (h.saw('anna', /www\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.81/)); } },
    { t: 'In the end, the TTL is an hour again', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && /3600\s+IN\s+A\s+203\.0\.113\.81/.test((function (r) { return r; })(h.show('anna', 'dig www.birch.example @203.0.113.53'))) && h.saw('anna', /203\.0\.113\.81/)); } }
  ],
    hint: 'The number between the name and the letter A is the TTL. Change it from <code>120</code> to <code>30</code>, and the serial number to <code>2027011102</code>.<br>After <code>rndc reload</code>, press <b>+30 s</b> four times. Then ask on Anna\'s laptop.<br>Without a number, <code>$TTL 1h</code> at the top counts.',
    solfiles: {
    'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011104  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
ns1     A    203.0.113.53
www     1h   A   203.0.113.81

`
  },
    solution: `@ns1
sed -i 's/120  A/30  A/' /etc/bind/birch.example.zone
sed -i 's/2027011101/2027011102/' /etc/bind/birch.example.zone
rndc reload
@wait 125
@anna
dig www.birch.example
@ns1
sed -i 's/113.80/113.81/' /etc/bind/birch.example.zone
sed -i 's/2027011102/2027011103/' /etc/bind/birch.example.zone
rndc reload
@wait 31
@anna
dig www.birch.example
@ns1
@write ns1:/etc/bind/birch.example.zone
rndc reload`
  }
});

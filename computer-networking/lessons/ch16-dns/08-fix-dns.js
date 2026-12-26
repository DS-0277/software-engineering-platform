window.LESSONS.push({
  id: 'fix-dns',
  title: 'Break-fix: DNS',
  summary: 'Five names that lead nowhere, or to the wrong place.',
  sections: [
    {
      heading: 'From the client to the source',
      html: `
<p>"It is always DNS", administrators say. Often it is true. Work from the client to the source, and compare at each step:</p>
<ol><li><b>What does the program get?</b> <code>getent hosts NAME</code>, and the hosts file.</li><li><b>What does the resolver say?</b> <code>dig NAME</code>. Look at the status, not only at the address.</li><li><b>What do the name servers of the zone say?</b> <code>dig @SERVER NAME</code>, <b>each one</b> of them.</li><li><b>Does the zone above point to the right servers?</b> <code>dig NAME +trace</code></li><li><b>Is it the signatures?</b> If <code>dig NAME</code> fails, but <code>dig NAME +cd</code> works, it is DNSSEC.</li></ol>
<p>When the fault is repaired, old answers may still lie in a memory. <code>rndc flush</code> empties the one of your own resolver.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-dns-1',
      title: 'Ticket 1: the new blog',
      instructions: `<p>"I have set up the blog, <code>blog.birch.example</code>. It is supposed to lead to the web server <code>www</code>. But nobody can find it." The zone loads without an error.</p>`,
      kind: 'net',
      files: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011103  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS    ns1
ns1     A     203.0.113.53
www     A     203.0.113.80
blog    CNAME www.birch.example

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
      goals: [
      { t: 'blog.birch.example leads to 203.0.113.80', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('anna', 'blog.birch.example').join() === 'www.birch.example.,203.0.113.80'); } }
    ],
      hint: '<code>dig blog.birch.example</code> shows where the CNAME leads. Read the name to the very end.<br>A name without a dot at the end gets the name of the zone added.',
      solfiles: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011104  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS    ns1
ns1     A     203.0.113.53
www     A     203.0.113.80
blog    CNAME www

`
    },
      solution: `@write ns1:/etc/bind/birch.example.zone
@anna
dig blog.birch.example
@ns1
rndc reload`
    },
    {
      id: 'fix-dns-2',
      title: 'Ticket 2: sometimes old, sometimes new',
      instructions: `<p>"Yesterday the shop moved to <code>203.0.113.81</code>. Some customers still end up at the old address, although the TTL has long run out." There are two name servers, <code>ns1</code> and <code>ns2</code>. Ask both.</p>`,
      kind: 'net',
      files: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011007  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
@       NS   ns2
ns1     A    203.0.113.53
ns2     A    203.0.113.54
shop    300  A   203.0.113.80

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
ns2:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type secondary; primaries { 203.0.113.53; }; };\n'},serve:{dns:{conf:true}}}},
      open: 'anna',
      h: 300,
      cap: 'ns2',
      play: `@wait 15
@ns1
sed -i 's/113.80/113.81/' /etc/bind/birch.example.zone
rndc reload
@anna`,
      goals: [
      { t: 'You compared the two servers', f: function (n, h) { return (h.ran('anna', /@203\.0\.113\.53|@ns1/) && h.ran('anna', /@203\.0\.113\.54|@ns2/)); } },
      { t: 'ns2 also has the new address now', f: function (n, h) { return ((function (s) { var v = s && s.views[0].zones[0].zone; return !!v && v.records.some(function (r) { return r.name === 'shop.birch.example.' && r.v === '203.0.113.81'; }); })(h.dev('ns2').services.dns)); } }
    ],
      ask: [
      { q: 'Why did ns2 keep the old version?', options: [['It was switched off', 'It has answered the whole time.'], ['The serial number had not been raised', 'ns2 was notified, compared the numbers, and took its copy for up to date. Look into its log.'], ['The transfer is blocked', 'Then there would be a message about a failed transfer.']], answer: 1 }
    ],
      hint: '<code>journalctl -u named</code> on <code>ns2</code> tells you what it thinks.<br>Raise the number in the SOA record on <code>ns1</code>, for example to <code>2027011101</code>, and load.',
      solfiles: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011101  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
@       NS   ns2
ns1     A    203.0.113.53
ns2     A    203.0.113.54
shop    300  A   203.0.113.81

`
    },
      solution: `@write ns1:/etc/bind/birch.example.zone
@anna
dig @203.0.113.53 shop.birch.example +short
dig @203.0.113.54 shop.birch.example +short
@ns1
rndc reload
@wait 2`
    },
    {
      id: 'fix-dns-3',
      title: 'Ticket 3: nobody finds us',
      instructions: `<p>"Since we moved our name server to a new address, the domain is gone." On <code>ns1</code> itself, everything answers correctly, with its new address <code>203.0.113.53</code>. You also have access to the server of <code>.example</code>, in place of the registrar's website.</p>`,
      kind: 'net',
      files: {
      'tld:/etc/bind/example.zone': `$TTL 1h
@       SOA  ns.nic registry.nic 2027011100 30m 15m 1w 1m
@       NS   ns.nic
ns.nic  A    192.0.2.30

; customers
birch      NS  ns1.birch
ns1.birch  A   203.0.113.33

`,
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011009  ; serial number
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
      goals: [
      { t: 'You found the place where the way breaks off', f: function (n, h) { return (h.ran('anna', /\+trace|@192\.0\.2\.30/)); } },
      { t: 'www.birch.example can be found again', f: function (n, h) { return (h.ran('tld', /rndc|systemctl/) && h.dns('anna', 'www.birch.example').join() === '203.0.113.80'); } },
      { t: 'Anna gets the address', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /dig(?!.*@203)/.test(l.line) && /203\.0\.113\.80/.test(l.out); })); } }
    ],
      hint: '<code>dig www.birch.example +trace</code>: at which address does it wait in vain?<br>The glue in the zone above still has the old address. Correct it in <code>example.zone</code>, raise the serial number, and load.<br>The resolver still remembers the wrong address. <code>rndc flush</code> on it helps.',
      solfiles: {
      'tld:/etc/bind/example.zone': `$TTL 1h
@       SOA  ns.nic registry.nic 2027011101 30m 15m 1w 1m
@       NS   ns.nic
ns.nic  A    192.0.2.30

; customers
birch      NS  ns1.birch
ns1.birch  A   203.0.113.53

`
    },
      solution: `@write tld:/etc/bind/example.zone
@anna
dig www.birch.example +trace
@tld
rndc reload
@res
rndc flush
@anna
dig www.birch.example`
    },
    {
      id: 'fix-dns-4',
      title: 'Ticket 4: for some it works, for some it doesn\'t',
      instructions: `<p>"At home, our website opens. In the office, it doesn't, there is only an error." The office uses a resolver that checks signatures. The zone is signed.</p>`,
      kind: 'net',
      files: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027010203  ; serial number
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
tld:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "example" { type primary; file "/etc/bind/example.zone"; dnssec-policy default; };\n','/etc/bind/example.zone':'$TTL 1h\n@       SOA  ns.nic registry.nic 2027011100 30m 15m 1w 1m\n@       NS   ns.nic\nns.nic  A    192.0.2.30\n\n; customers\nbirch      NS  ns1.birch\nns1.birch  A   203.0.113.53\nbirch DS auto\n'},serve:{dns:{conf:true}}},
ns1:{files:{'/etc/bind/named.conf':'options {\n  directory "/etc/bind";\n  recursion no;\n  allow-transfer { 203.0.113.54; };\n};\n\nzone "birch.example" {\n  type primary;\n  file "/etc/bind/birch.example.zone";\n  dnssec-policy default;\n};\n'},serve:{dns:{conf:true,expired:{'birch.example':'2027-01-09'}}}},
res:{serve:{dns:{conf:true}},files:{'/etc/bind/named.conf':'options { recursion yes; allow-recursion { any; }; dnssec-validation auto; };\n'}},
web:{serve:{http:{'/':'<h1>Birch & Co.</h1>\n<p>Chairs, tables, lamps.</p>\n'}}}},
      open: 'anna',
      h: 300,
      cap: false,
      goals: [
      { t: 'You showed that it is the signatures', f: function (n, h) { return (h.ran('anna', /\+cd/) && h.saw('anna', /EDE|SERVFAIL/)); } },
      { t: 'The answer is there again, and checked', f: function (n, h) { return (h.saw('anna', /flags: qr rd ra ad[^]*www\.birch\.example\.\s+\d+\s+IN\s+A/)); } }
    ],
      ask: [
      { q: 'What was wrong?', options: [['The address in the zone', 'With +cd, the right address came.'], ['The signatures had run out two days ago', 'The renewal had stopped, and nobody had noticed. A signature always has a date of expiry.'], ['The key was changed', 'Then the message would speak of the DS record.']], answer: 1 }
    ],
      hint: '<code>dig www.birch.example</code> names the reason in the line with <code>EDE</code>.<br>On <code>ns1</code>, <code>rndc sign birch.example</code> makes new signatures at once. Then empty the memory of the resolver.',
      solution: `@anna
dig www.birch.example
dig www.birch.example +cd
@ns1
rndc sign birch.example
@res
rndc flush
@anna
dig www.birch.example`
    }
  ],
  quiz: [
    { q: 'dig NAME gives SERVFAIL, dig NAME +cd gives the address. What is the cause?', options: ['The check of the signatures fails', 'The server is switched off', 'The TTL is over', 'The name doesn\'t exist'], answer: 0, explain: 'With +cd, the resolver leaves out the check. If the answer comes then, DNSSEC is to blame.' },
    { q: 'One in two customers gets an old address, for hours. What do you check first?', options: ['The Wi-Fi of the customers', 'The root servers', 'Whether all name servers of the zone have the same serial number', 'The certificate of the website'], answer: 2, explain: 'If one secondary lags behind, it depends on chance which version you get.' },
    { q: 'dig +trace stops after the server of the TLD. What does this suggest?', options: ['The TLD has failed', 'The TLD names a server that doesn\'t answer', 'Your resolver is overloaded', 'The hosts file is wrong'], answer: 1, explain: 'The delegation points into the void: a wrong name, an old glue address, or a name server that isn\'t running.' },
    { q: 'After repairing, the fault stays for exactly you, but not for others. What is likely?', options: ['The repair has failed', 'Your computer needs IPv6', 'The provider has blocked you', 'Somewhere on your side, the old answer or the "no" is still remembered'], answer: 3, explain: 'In the resolver, in the system or in the browser. Wait for the TTL, or empty the memories.' }
  ],
  project:
  {
    id: 'fix-dns-p',
    title: 'Three at once',
    instructions: `<p>After a hectic Friday, three things are wrong with <code>birch.example</code>, and Anna's laptop is acting strange as well. In the end, these have to work, for Anna as well as for everybody else:</p>
<ol><li><code>www.birch.example</code> leads to <code>203.0.113.80</code>, also for programs on Anna's laptop.</li><li>Mail for <code>birch.example</code> goes to <code>mail.birch.example</code>, address <code>203.0.113.25</code>.</li><li>Both name servers answer, and give the same.</li></ol>
<p>Check in the end with <code>curl http://www.birch.example/</code>, or with <code>getent hosts www.birch.example</code>.</p>`,
    kind: 'net',
    files: {
    'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011112  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
@       NS   ns2
@       MX   10 mail
ns1     A    203.0.113.53
ns2     A    203.0.113.54
www     A    203.0.113.80
mail    A    203.0.113.

`,
    'ns2:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

zone "birch.example" {
  type secondary;
  primaries { 203.0.113.35; };
};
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
ns2:{files:{},serve:{dns:{conf:true}}},
anna:{hosts:{'www.birch.example':'203.0.113.99'}}},
    open: 'anna',
    h: 300,
    cap: false,
    goals: [
    { t: 'The zone is loaded again, and www is right', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('anna', 'www.birch.example', 'A', '203.0.113.53').join() === '203.0.113.80'); } },
    { t: 'Mail goes to the right server', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('anna', 'birch.example', 'MX').join() === '10 mail.birch.example.' && h.dns('anna', 'mail.birch.example').join() === '203.0.113.25'); } },
    { t: 'ns2 has the zone too', f: function (n, h) { return (h.ran('ns2', /rndc|systemctl/) && h.dns('anna', 'mail.birch.example', 'A', '203.0.113.54').join() === '203.0.113.25'); } },
    { t: 'Programs on Anna\'s laptop get the right address too', f: function (n, h) { return (/203\.0\.113\.80/.test(h.show('anna', 'getent hosts www.birch.example'))); } }
  ],
    hint: '<code>named-checkzone birch.example /etc/bind/birch.example.zone</code> on <code>ns1</code> names the line with the mistake.<br><code>ns2</code> fetches from an address where nobody lives. Correct it in its <code>named.conf</code>.<br>On Anna\'s laptop, look into <code>/etc/hosts</code>. You can remove the line with <code>sed -i \'/birch/d\' /etc/hosts</code>.',
    solfiles: {
    'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011113  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
@       NS   ns2
@       MX   10 mail
ns1     A    203.0.113.53
ns2     A    203.0.113.54
www     A    203.0.113.80
mail    A    203.0.113.25

`,
    'ns2:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

zone "birch.example" {
  type secondary;
  primaries { 203.0.113.53; };
};
`
  },
    solution: `@ns1
named-checkzone birch.example /etc/bind/birch.example.zone
@write ns1:/etc/bind/birch.example.zone
rndc reload
@ns2
@write ns2:/etc/bind/named.conf
rndc reload
@wait 3
@res
rndc flush
@anna
sed -i '/birch/d' /etc/hosts
getent hosts www.birch.example`
  }
});

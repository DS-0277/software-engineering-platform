window.LESSONS.push({
  id: 'dnssec',
  title: 'DNSSEC',
  summary: 'Signatures from the root down to your zone, and why a mistake makes you disappear.',
  sections: [
    {
      heading: 'An answer without a sender',
      html: `
<p>Classic DNS has a weakness: nobody can tell whether an answer is genuine. Whoever sits on the way, or guesses the number of a question, can send a false one. The resolver believes it, and remembers it for everybody.</p>
<p><b>DNSSEC</b> adds signatures. The owner of a zone signs every set of records with a private key. Everybody can check the signature with the public key, which stands in the zone itself.</p>
<p>What it does <b>not</b> do: it doesn't encrypt anything. Everybody on the way can still read along.</p>
`
    },
    {
      heading: 'The chain of trust',
      html: `
<p>But how do you know that the public key is the right one? The zone above vouches for it, with a fingerprint of the key. So it goes up to the root, whose key every resolver has built in.</p>
<div class="tbl"><table><tr><th>Record</th><th>Stands in</th><th>Contains</th></tr><tr><td><code>DNSKEY</code></td><td>your zone</td><td>The public key</td></tr><tr><td><code>RRSIG</code></td><td>your zone, next to every set</td><td>The signature, with a date of expiry</td></tr><tr><td><code>DS</code></td><td>the zone <b>above</b></td><td>The fingerprint of your key</td></tr><tr><td><code>NSEC</code> or <code>NSEC3</code></td><td>your zone</td><td>Signed proof that a name does <b>not</b> exist</td></tr></table></div>
`
    },
    {
      heading: 'What the resolver does with it',
      html: `
<div class="tbl"><table><tr><th>Result</th><th>Case</th><th>You get</th></tr><tr><td>Secure</td><td>Every signature fits, up to the root</td><td>The answer, with the flag <code>ad</code></td></tr><tr><td>Insecure</td><td>A zone above says: no DS here, this branch isn't signed</td><td>The answer, without <code>ad</code></td></tr><tr><td>Bogus</td><td>There is a DS, but something doesn't fit</td><td><code>SERVFAIL</code>, and no answer</td></tr></table></div>
<p>That is the hard part: with a mistake, the domain is <b>gone</b> for everybody who checks. In autumn 2026, that was about 40 percent of all users. For the others, everything goes on as before. That is why such faults are so confusing.</p>
`
    },
    {
      heading: 'Signing today',
      html: `
<p>In the past, people did it by hand, with two kinds of keys and a calendar. Today, one line does it. In BIND: <code>dnssec-policy default;</code> in the zone. The server makes the key, signs everything, and renews the signatures in time.</p>
<p>Only one step is left: the fingerprint has to go <b>into the zone above</b>. At most registrars, there is a form for it. Some fetch it by themselves from the record type CDS. As long as the DS is missing, your signatures are there, but nobody checks them.</p>
<p>The order matters:</p>
<ul><li><b>Switch on:</b> sign first, then enter the DS.</li><li><b>Switch off, or move:</b> remove the DS first, wait for its TTL, and only then remove the signatures.</li></ul>
`,
      tip: 'The key of the root is changed too, but rarely: in 2018, and on 11 October 2026. Both times it was announced for years, because every resolver in the world has to know the new one beforehand.'
    }
  ],
  exercises: [
    {
      id: 'dnssec-1',
      title: 'Check the chain',
      instructions: `<p>The resolver checks signatures. Look at three domains from Anna's laptop:</p>
<ol><li><code>dig www.birch.example +dnssec</code>: signed, and all is well. Look for the flag <code>ad</code> and the RRSIG.</li><li><code>dig www.pine.example</code>: not signed.</li><li><code>dig www.oak.example</code>: something is wrong here. Read the line that begins with <code>EDE</code>.</li><li>Ask again with <code>+cd</code>, "checking disabled".</li><li>Follow the chain for <code>oak.example</code>: compare the DS record with the number of the key, <code>dig oak.example DS</code> and <code>dig oak.example DNSKEY +cd +dnssec</code>. The number of the key stands in the RRSIG, right before the name of the zone.</li></ol>`,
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
ns1:{serve:{dns:{zones:{'birch.example':'$TTL 1h\n@ SOA ns1 hostmaster 2027011101 3600 600 604800 300\n@ NS ns1\n@ A 203.0.113.80\n@ MX 10 mail\n@ TXT "v=spf1 mx -all"\n@ CAA 0 issue "opengate.example"\nns1 A 203.0.113.53\nwww A 203.0.113.80\nshop 300 CNAME www\nmail A 203.0.113.25\n_submissions._tcp SRV 0 1 465 mail\n','oak.example':'$TTL 1h\n@ SOA ns1.birch.example. post.oak.example. 2026120301 3600 600 604800 300\n@ NS ns1.birch.example.\nwww A 203.0.113.80\n','pine.example':'$TTL 1h\n@ SOA ns1.birch.example. info.pine.example. 7 3600 600 604800 300\n@ NS ns1.birch.example.\nwww A 203.0.113.80\n','113.0.203.in-addr.arpa':'$TTL 1h\n@ SOA ns1.birch.example. hostmaster.birch.example. 1 3600 600 604800 300\n@ NS ns1.birch.example.\n80 PTR www.birch.example.\n25 PTR mail.birch.example.\n53 PTR ns1.birch.example.\n'},signed:['birch.example','oak.example']}}},
res:{serve:{dns:{recursive:true,validate:true}}},
web:{serve:{http:{'/':'<h1>Birch & Co.</h1>\n<p>Chairs, tables, lamps.</p>\n'}}}},
      open: 'anna',
      h: 300,
      cap: false,
      goals: [
      { t: 'You saw a checked answer with its signature', f: function (n, h) { return (h.saw('anna', /flags: qr rd ra ad[^]*birch\.example\.\s+\d+\s+IN\s+RRSIG/)); } },
      { t: 'You saw the answer of the unsigned zone', f: function (n, h) { return (h.saw('anna', /flags: qr rd ra;[^]*www\.pine\.example\.\s+\d+\s+IN\s+A/)); } },
      { t: 'You saw oak.example fail, and got the address with +cd', f: function (n, h) { return (h.saw('anna', /status: SERVFAIL[^]*oak\.example/) && h.saw('anna', /flags: qr rd ra cd[^]*www\.oak\.example\.\s+\d+\s+IN\s+A/)); } },
      { t: 'You compared DS and DNSKEY of oak.example', f: function (n, h) { return (h.saw('anna', /oak\.example\.\s+\d+\s+IN\s+DS/) && h.saw('anna', /oak\.example\.\s+\d+\s+IN\s+DNSKEY/)); } }
    ],
      ask: [
      { q: 'What has happened at oak.example?', options: [['Somebody is sending false answers', 'Possible, but the numbers show a simpler reason.'], ['The key was changed, but the zone above still has the fingerprint of the old one', 'The number in the DS record isn\'t the number of the key. This happens when moving to another DNS provider.'], ['The signature has run out', 'Then the message would speak of an expired signature.']], answer: 1 }
    ],
      hint: '<code>dig oak.example DS</code> still works, because this record belongs to <code>.example</code>, and that one is fine.',
      solution: `@anna
dig www.birch.example +dnssec
dig www.pine.example
dig www.oak.example
dig www.oak.example +cd
dig oak.example DS
dig oak.example DNSKEY +cd +dnssec`
    },
    {
      id: 'dnssec-2',
      title: 'Before the move',
      instructions: `<p>A company moves its signed zone to a new DNS provider, which can't take over the old key. What comes first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Switch off the old servers', why: 'Then nobody answers at all.' },
      { text: 'Change the NS records, the rest will be fine', why: 'The new key doesn\'t fit the old DS. For all who check, the domain is gone.' },
      { text: 'Remove the DS record at the registrar, and wait for its TTL', why: 'Then the zone counts as unsigned, and the move is safe. After it, sign again and enter a new DS.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does DNSSEC protect against?', options: ['Against others seeing which names you look up', 'Against false or changed answers', 'Against overloaded name servers', 'Against expired domains'], answer: 1, explain: 'The signatures show that an answer comes from the owner of the zone. They hide nothing.' },
    { q: 'Where does the DS record stand?', options: ['In your own zone', 'In the root zone, for all domains', 'In the zone above yours', 'In the resolver'], answer: 2, explain: 'The zone above vouches for your key. So your registrar has to pass the DS on.' },
    { q: 'A signed domain can\'t be reached by some people, for others it works. What do you suspect?', options: ['The signature check fails, and only some resolvers check', 'The cable of the server is broken', 'The TTL is too short', 'The website is too slow'], answer: 0, explain: 'Compare <code>dig NAME</code> with <code>dig NAME +cd</code>. If the second one works, it is DNSSEC.' },
    { q: 'In which order do you switch DNSSEC off?', options: ['First the signatures, then the DS', 'Both at the same moment', 'It can\'t be switched off any more', 'First the DS, wait for its TTL, then the signatures'], answer: 3, explain: 'As long as a DS exists anywhere in a memory, resolvers expect signatures. Without them, the answer counts as false.' }
  ],
  project:
  {
    id: 'dnssec-p',
    title: 'Sign your zone',
    instructions: `<p>Sign <code>birch.example</code> completely:</p>
<ol><li>On <code>ns1</code>, add <code>dnssec-policy default;</code> to the zone in <code>named.conf</code>, and load it.</li><li>The new key lies in <code>/var/cache/bind</code>. Look with <code>ls /var/cache/bind</code>. Turn it into a DS record: <code>dnssec-dsfromkey /var/cache/bind/FILENAME</code>.</li><li>In real life, you would now go to your registrar's website. Here, you enter the DS yourself on the server of <code>.example</code>, in the file <code>example.zone</code>, and raise its serial number. Load it with <code>rndc reload</code>.</li><li>Check from Anna's laptop whether the flag <code>ad</code> appears. If the resolver still remembers the time before: <code>rndc flush</code> on the resolver.</li></ol>`,
    kind: 'net',
    files: {
    'ns1:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

zone "birch.example" {
  type primary;
  file "/etc/bind/birch.example.zone";
};
`,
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
    'tld:/etc/bind/example.zone': `$TTL 1h
@       SOA  ns.nic registry.nic 2027011100 30m 15m 1w 1m
@       NS   ns.nic
ns.nic  A    192.0.2.30

; customers
birch      NS  ns1.birch
ns1.birch  A   203.0.113.53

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
    goals: [
    { t: 'The zone is signed', f: function (n, h) { return (h.ran('ns1', /rndc|systemctl/) && h.dns('anna', 'birch.example', 'DNSKEY', '203.0.113.53').length > 0); } },
    { t: 'The zone above has the right fingerprint', f: function (n, h) { return (h.ran('tld', /rndc|systemctl/) && h.dns('anna', 'birch.example', 'DS', '192.0.2.30').join() === NET.dnsDS('birch.example', h.dns('anna', 'birch.example', 'DNSKEY', '203.0.113.53')[0] || '257 3 13 AA==')); } },
    { t: 'The resolver has checked it', f: function (n, h) { return (h.saw('anna', /flags: qr rd ra ad[^]*birch\.example\.\s+\d+\s+IN\s+A/)); } }
  ],
    hint: 'The line for <code>example.zone</code> is what <code>dnssec-dsfromkey</code> prints. The name at its front ends with a dot, so you can copy the whole line.<br><code>ls /var/cache/bind</code> shows a name such as <code>Kbirch.example.+013+12345.key</code>.',
    solfiles: {
    'ns1:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion no;
};

zone "birch.example" {
  type primary;
  file "/etc/bind/birch.example.zone";
  dnssec-policy default;
};
`,
    'tld:/etc/bind/example.zone': `$TTL 1h
@       SOA  ns.nic registry.nic 2027011101 30m 15m 1w 1m
@       NS   ns.nic
ns.nic  A    192.0.2.30

; customers
birch      NS  ns1.birch
ns1.birch  A   203.0.113.53
birch.example. IN DS auto

`
  },
    solution: `@ns1
@write ns1:/etc/bind/named.conf
rndc reload
ls /var/cache/bind
@tld
@write tld:/etc/bind/example.zone
rndc reload
@res
rndc flush
@anna
dig www.birch.example`
  }
});

window.LESSONS.push({
  id: 'dns-records',
  title: 'Records',
  summary: 'A, AAAA, CNAME, MX, TXT and the others: what can stand behind a name.',
  sections: [
    {
      heading: 'More than addresses',
      html: `
<p>A name can have many records, of different types. These are the ones you will meet:</p>
<div class="tbl"><table><tr><th>Type</th><th>Says</th><th>Example</th></tr><tr><td><code>A</code></td><td>IPv4 address</td><td><code>203.0.113.80</code></td></tr><tr><td><code>AAAA</code></td><td>IPv6 address</td><td><code>2001:db8:80::80</code></td></tr><tr><td><code>CNAME</code></td><td>"This is another name for ..."</td><td><code>www.birch.example.</code></td></tr><tr><td><code>MX</code></td><td>Takes the mail, with a priority</td><td><code>10 mail.birch.example.</code></td></tr><tr><td><code>NS</code></td><td>Name server of the zone</td><td><code>ns1.birch.example.</code></td></tr><tr><td><code>SOA</code></td><td>Facts about the zone: serial number, times</td><td>see lesson 16.5</td></tr><tr><td><code>TXT</code></td><td>Free text, mostly for machines</td><td><code>"v=spf1 mx -all"</code></td></tr><tr><td><code>PTR</code></td><td>From the address back to the name</td><td><code>www.birch.example.</code></td></tr><tr><td><code>SRV</code></td><td>Server and port for a service</td><td><code>0 1 465 mail.birch.example.</code></td></tr><tr><td><code>CAA</code></td><td>Who may issue certificates</td><td><code>0 issue "opengate.example"</code></td></tr><tr><td><code>HTTPS</code></td><td>How to reach the website best</td><td><code>1 . alpn="h3,h2"</code></td></tr></table></div>
`
    },
    {
      heading: 'CNAME: another name',
      html: `
<p><code>shop CNAME www</code> says: "For everything about <code>shop</code>, look at <code>www</code>." The resolver then goes on with the second name. That is practical, because the address stands in only one place.</p>
<p>There are two rules. <b>Nothing else</b> may stand next to a CNAME at the same name. And that is why it can't stand at the top of the zone, at <code>birch.example</code> itself, because SOA and NS always stand there. Some providers offer their own solution for this, often called ALIAS or ANAME. The newer HTTPS record can do it in a clean way.</p>
`
    },
    {
      heading: 'MX: smaller comes first',
      html: `
<p>For mail to <code>info@birch.example</code>, the sending server asks for the MX records and tries the one with the <b>smallest</b> number first. The others are a reserve. An MX must point to a name with an address, not to an address and not to a CNAME.</p>
`
    },
    {
      heading: 'PTR: the way back',
      html: `
<p>From an address to its name, there is a tree of its own. The address is turned around and hung below <code>in-addr.arpa</code>:</p>
<p><code>203.0.113.80</code> becomes <code>80.113.0.203.in-addr.arpa</code></p>
<p>The PTR record belongs to the owner of the <b>address</b>, usually the provider, and not to the owner of the name. Mail servers look at it: whoever has none often ends up in the spam folder.</p>
`
    },
    {
      heading: 'HTTPS: everything in one answer',
      html: `
<p>The record type HTTPS, from 2023, tells a browser in advance what it otherwise would have to try out: that HTTP/3 is available, which address to use, and the key for a hidden name in TLS. Browsers ask for it today together with A and AAAA.</p>
`
    },
    {
      heading: 'How a zone file is written',
      html: `
<ul><li><code>@</code> stands for the name of the zone.</li><li><code>IN</code> means internet and may be left out.</li><li><b>The dot at the end decides.</b> <code>mail</code> becomes <code>mail.birch.example</code>. But <code>pages.provider.example</code> without a dot would become <code>pages.provider.example.birch.example</code>. This is the classic mistake in zone files.</li><li>A semicolon starts a comment.</li></ul>
`,
      examples: [
        { caption: 'A small zone. A name without a dot at the end gets the name of the zone added', noRun: true, lang: 'text', code: `$TTL 1h
@       IN SOA  ns1 hostmaster ( 2027011101 1h 10m 1w 5m )
@       IN NS   ns1
@       IN MX   10 mail
ns1     IN A    203.0.113.53
mail    IN A    203.0.113.25
blog    IN CNAME  pages.provider.example.` }
      ]
    }
  ],
  exercises: [
    {
      id: 'dns-records-1',
      title: 'Build a zone',
      instructions: `<p>The name server <code>ns1</code> runs, but its zone is nearly empty. Fill it in the <b>Files</b> tab:</p>
<ol><li><code>www</code> and the zone itself (<code>@</code>) have the address <code>203.0.113.80</code>.</li><li><code>shop</code> is another name for <code>www</code>.</li><li>Mail goes to <code>mail</code>, with priority 10, and <code>mail</code> has the address <code>203.0.113.25</code>.</li></ol>
<p>Then raise the serial number, check with <code>named-checkzone birch.example /etc/bind/birch.example.zone</code>, load with <code>rndc reload</code>, and try it from Anna's laptop.</p>`,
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
; your turn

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
      { t: 'www and the zone itself lead to 203.0.113.80', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && h.dns('anna', 'www.birch.example').join() === '203.0.113.80' && h.dns('anna', 'birch.example').join() === '203.0.113.80'); } },
      { t: 'shop is another name for www', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && h.dns('anna', 'shop.birch.example').join() === 'www.birch.example.,203.0.113.80'); } },
      { t: 'Mail goes to the mail server', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && h.dns('anna', 'birch.example', 'MX').join() === '10 mail.birch.example.' && h.dns('anna', 'mail.birch.example').join() === '203.0.113.25'); } },
      { t: 'Anna has tried it out', f: function (n, h) { return (h.saw('anna', /203\.0\.113\.(80|25)/)); } }
    ],
      hint: 'A line has the form <code>name  TYPE  value</code>. For example: <code>www  A  203.0.113.80</code>.<br><code>shop  CNAME  www</code> and <code>@  MX  10 mail</code>.',
      solfiles: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011102  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS   ns1
@       A    203.0.113.80
@       MX   10 mail
ns1     A    203.0.113.53
www     A    203.0.113.80
shop    CNAME www
mail    A    203.0.113.25

`
    },
      solution: `@write ns1:/etc/bind/birch.example.zone
@ns1
named-checkzone birch.example /etc/bind/birch.example.zone
rndc reload
@anna
dig shop.birch.example`
    },
    {
      id: 'dns-records-2',
      title: 'The missing dot',
      instructions: `<p>In the zone <code>birch.example</code> stands the line <code>blog CNAME pages.provider.example</code>. Where does <code>blog.birch.example</code> lead?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'To pages.provider.example.birch.example, which doesn\'t exist', why: 'Without a dot, the server adds the name of the zone.' },
      { text: 'Nowhere, the server refuses the line', why: 'The line is written correctly. That is what makes the mistake so nasty.' },
      { text: 'To pages.provider.example', why: 'Only if there were a dot at the end.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Two MX records have the numbers 10 and 20. Which one is used first?', options: ['10, because the smaller number goes first', '20, because the larger number weighs more', 'Both in turn', 'The one with the shorter name'], answer: 0, explain: 'The number is a priority. 20 is only used if 10 can\'t be reached.' },
    { q: 'Why can\'t a CNAME stand at birch.example itself?', options: ['Because the name is too short', 'Because a CNAME needs IPv6', 'Because SOA and NS stand there, and nothing may stand next to a CNAME', 'It can, there is no such rule'], answer: 2, explain: 'A CNAME says "for everything, look over there". That contradicts any other record at the same name.' },
    { q: 'Who has to enter the PTR record for the address of your mail server?', options: ['You, in the zone of your domain', 'The registrar of your domain', 'The person who receives the mail', 'The owner of the address block, usually your provider'], answer: 3, explain: 'The reverse tree follows the addresses. Whoever has been given the block looks after its part of in-addr.arpa.' },
    { q: 'What does a CAA record do?', options: ['It encrypts the zone', 'It names the authorities that may issue certificates for the domain', 'It lists the administrators', 'It speeds up the lookup'], answer: 1, explain: 'Certificate authorities have to look at it before they issue one. If they aren\'t on the list, they must refuse.' }
  ],
  project:
  {
    id: 'dns-records-p',
    title: 'Everything a company needs',
    instructions: `<p>Birch & Co. gets a complete zone. Add these to what is already there:</p>
<ol><li>A second mail server <code>mail2</code> with the address <code>203.0.113.26</code>, which is used only if the first one fails.</li><li>A TXT record at the top of the zone, <code>v=spf1 mx -all</code>: only our own mail servers may send mail with our name.</li><li>A CAA record at the top: only <code>opengate.example</code> may issue certificates.</li><li><code>blog</code> leads to <code>pages.provider.example</code>, a server of somebody else. Mind the dot.</li><li>Any other name, whatever somebody types, leads to <code>203.0.113.80</code>. A <code>*</code> as the name does that.</li></ol>`,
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
@       A    203.0.113.80
@       MX   10 mail
ns1     A    203.0.113.53
www     A    203.0.113.80
mail    A    203.0.113.25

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
    { t: 'mail2 is the reserve', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && (function (L) { L = L.map(function (x) { return x.split(' '); }); var a = L.find(function (x) { return x[1] === 'mail.birch.example.'; }), b = L.find(function (x) { return x[1] === 'mail2.birch.example.'; }); return a && b && +b[0] > +a[0]; })(h.dns('anna', 'birch.example', 'MX')) && h.dns('anna', 'mail2.birch.example').join() === '203.0.113.26'); } },
    { t: 'TXT and CAA are right', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && /v=spf1 mx -all/.test(h.dns('anna', 'birch.example', 'TXT').join()) && /^0 issue "opengate\.example"$/.test(h.dns('anna', 'birch.example', 'CAA').join())); } },
    { t: 'blog leads to the provider', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && h.dns('anna', 'blog.birch.example', 'CNAME').join() === 'pages.provider.example.'); } },
    { t: 'Any other name leads to the website', f: function (n, h) { return (h.ran('ns1', /rndc reload|systemctl re/) && h.dns('anna', 'whatever.birch.example').join() === '203.0.113.80'); } }
  ],
    hint: '<code>@  CAA  0 issue "opengate.example"</code> and <code>@  TXT  "v=spf1 mx -all"</code>.<br><code>*  A  203.0.113.80</code>. It only counts for names that don\'t exist otherwise.',
    solfiles: {
    'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011102  ; serial number
                1h          ; refresh
                10m         ; retry
                1w          ; expire
                5m )        ; how long "no" is remembered
@       NS    ns1
@       A     203.0.113.80
@       MX    10 mail
@       MX    20 mail2
@       TXT   "v=spf1 mx -all"
@       CAA   0 issue "opengate.example"
ns1     A     203.0.113.53
www     A     203.0.113.80
mail    A     203.0.113.25
mail2   A     203.0.113.26
blog    CNAME pages.provider.example.
*       A     203.0.113.80

`
  },
    solution: `@write ns1:/etc/bind/birch.example.zone
@ns1
named-checkzone birch.example /etc/bind/birch.example.zone
rndc reload
@anna
dig birch.example MX +short`
  }
});

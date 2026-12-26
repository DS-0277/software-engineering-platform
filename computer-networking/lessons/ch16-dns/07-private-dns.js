window.LESSONS.push({
  id: 'private-dns',
  title: 'Private lookups',
  summary: 'DNS over TLS and HTTPS: who can still see which names you look up.',
  sections: [
    {
      heading: 'A postcard for every website',
      html: `
<p>Classic DNS runs over UDP port 53, unencrypted. Even if every website you visit uses HTTPS, the questions about their names are open. Everybody on the way can read them: the owner of the Wi-Fi, the provider, a state. And they can change them, too.</p>
<p>There are three ways to close the envelope between you and the resolver:</p>
<div class="tbl"><table><tr><th>Name</th><th>Transport</th><th>From outside, it looks like</th></tr><tr><td><b>DoT</b>, DNS over TLS</td><td>TCP 853</td><td>Clearly DNS, but encrypted. Easy to block</td></tr><tr><td><b>DoH</b>, DNS over HTTPS</td><td>TCP or UDP 443</td><td>Like any other website</td></tr><tr><td><b>DoQ</b>, DNS over QUIC</td><td>UDP 853</td><td>Encrypted, quick, rather rare</td></tr></table></div>
<p>Android calls it "Private DNS" and uses DoT, or DoH over HTTP/3 with known providers. Firefox and Chrome can do DoH by themselves. Windows 11, macOS and iOS can do it for the whole system.</p>
`
    },
    {
      heading: 'You move the trust, you don\'t remove it',
      html: `
<p>Encryption protects the <b>way</b>. The resolver at the end still sees every single question, together with your address. So the question is: whom do you trust more, your provider, or a company on the other side of the world?</p>
<p>And some things stay visible in spite of it:</p>
<ul><li>The <b>IP address</b> you go to right afterwards.</li><li>The name of the website in the TLS handshake, unless it is hidden with <b>Encrypted Client Hello</b>. That is in the next chapter.</li></ul>
<p>If not even the resolver should know who is asking, there is <b>Oblivious DoH</b>: a middleman sees your address but not the question, the resolver sees the question but not your address.</p>
`
    },
    {
      heading: 'Encrypted and signed are different things',
      html: `
<div class="tbl"><table><tr><th></th><th>DNSSEC</th><th>DoT, DoH</th></tr><tr><td>Protects</td><td>The answer, from its owner to the resolver</td><td>The way, from you to the resolver</td></tr><tr><td>Others can read along</td><td>yes</td><td>no</td></tr><tr><td>Notices a false answer from the source</td><td>yes</td><td>no</td></tr></table></div>
<p>They go well together: the resolver checks the signatures, and tells you the result over an encrypted line.</p>
`
    },
    {
      heading: 'In a company',
      html: `
<p>Companies often want to see DNS: to block harmful names, and because their own inner names only exist in their own resolver. If a browser asks somewhere else, both get lost. The clean way is an <b>own</b> encrypted resolver, which the devices learn from the network. The record type for this is called DDR, and DHCP has an option for it, DNR. Then there is no need to block the strangers silently.</p>
`
    }
  ],
  exercises: [
    {
      id: 'private-dns-1',
      title: 'Close the envelope',
      instructions: `<p>Look at the packet list on the way, at the router "Internet". Anna's resolver can do DoT and DoH, and is called <code>dns.provider.example</code>.</p>
<ol><li>Ask in the normal way: <code>dig www.birch.example</code>. Then open the packet: everybody can read the name.</li><li>Ask with DoT: <code>dig +tls @198.51.100.53 www.birch.example</code>, and with DoH: <code>dig +https @198.51.100.53 www.birch.example</code></li><li>Switch the whole computer over: <code>resolvectl dns eth0 198.51.100.53#dns.provider.example</code>, then <code>resolvectl dnsovertls eth0 yes</code>.</li><li>Visit the website: <code>curl http://www.birch.example/</code></li></ol>`,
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
res:{serve:{dns:{recursive:true,tls:{names:['dns.provider.example']},https:{names:['dns.provider.example']}}}},
web:{serve:{http:{'/':'<h1>Birch & Co.</h1>\n<p>Chairs, tables, lamps.</p>\n'}}}},
      open: 'anna',
      h: 300,
      cap: 'anna',
      goals: [
      { t: 'You asked openly, over DoT and over DoH', f: function (n, h) { return (h.seen('udp.port == 53 && dns.qry.name contains "birch"', 'anna') && h.seen('tcp.port == 853', 'anna') && h.seen('tcp.port == 443 && ip.addr == 198.51.100.53', 'anna')); } },
      { t: 'Anna\'s computer now always asks over TLS', f: function (n, h) { return (!!h.dev('anna').opts.dot); } },
      { t: 'She visited the website that way', f: function (n, h) { return (h.dev('anna').opts.dot && h.saw('anna', /Birch & Co/)); } }
    ],
      ask: [
      { q: 'Anna\'s lookups are now encrypted. What does the router still see when she visits the website?', options: [['Nothing at all', 'The packets to the web server still carry its address.'], ['That she talks to 203.0.113.80, and with HTTP even every word', 'Encrypting the lookup hides the question, not the visit. For the content, you need HTTPS.'], ['Only the name of the resolver', 'It sees the address of the web server as well.']], answer: 1 }
    ],
      hint: '<code>resolvectl status</code> shows <code>+DNSOverTLS</code> when it is switched on.',
      solution: `@anna
dig www.birch.example
dig +tls @198.51.100.53 www.birch.example
dig +https @198.51.100.53 www.birch.example
resolvectl dns eth0 198.51.100.53#dns.provider.example
resolvectl dnsovertls eth0 yes
curl http://www.birch.example/`
    },
    {
      id: 'private-dns-2',
      title: 'DNSSEC or DoT and DoH?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['DNSSEC', 'DoT and DoH'],
      items: [
      { text: 'Shows that the answer comes from the owner of the zone', bucket: 'DNSSEC', why: '' },
      { text: 'Hides the question from the owner of the café\'s Wi-Fi', bucket: 'DoT and DoH', why: '' },
      { text: 'Leads to SERVFAIL if a signature has run out', bucket: 'DNSSEC', why: '' },
      { text: 'Works even if the domain itself isn\'t signed', bucket: 'DoT and DoH', why: 'Only the way to the resolver is protected, and that works for every name.' },
      { text: 'Needs a certificate for the resolver', bucket: 'DoT and DoH', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does DNS over HTTPS hide?', options: ['Your questions from the resolver', 'Your questions from everybody on the way to the resolver', 'The addresses of the websites you visit', 'That you are on the internet at all'], answer: 1, explain: 'The resolver has to read the question to answer it. After that, your computer connects to the address openly.' },
    { q: 'Why is DoH harder to block than DoT?', options: ['Because it is faster', 'Because it uses another kind of encryption', 'Because it uses port 443 and looks like normal web traffic', 'Because it is forbidden to block it'], answer: 2, explain: 'DoT has a port of its own, 853. Whoever blocks it hits nothing else.' },
    { q: 'A resolver offers DoT, and the domain isn\'t signed with DNSSEC. What is protected?', options: ['Only the way between you and the resolver', 'The whole way to the name server of the domain', 'Nothing', 'Only the website'], answer: 0, explain: 'The resolver itself could still get a false answer from outside, and pass it on to you safely encrypted.' },
    { q: 'What is a good reason for a company to run its own resolver?', options: ['It makes the internet faster than light', 'It replaces the firewall', 'It is required by law everywhere', 'Inner names, blocking of harmful names, and one place to look when something is wrong'], answer: 3, explain: 'With encrypted DNS on this resolver, the company doesn\'t have to give up privacy on the way.' }
  ],
  project:
  {
    id: 'private-dns-p',
    title: 'Three people, three answers',
    instructions: `<p>Give advice on DNS to three people, in two or three sentences each. Say what your advice protects against, and what it doesn't.</p>
<ol><li>Lena often works in cafés and doesn't want the owner of the Wi-Fi to see which websites she visits.</li><li>The company has 60 computers. It wants to block known harmful names, and it has inner names such as <code>printer.birch.example</code>.</li><li>Dan has heard that DNSSEC makes surfing private, and wants to switch it on for his domain for that reason.</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'Lena', placeholder: '...', rows: 4 }, { label: 'The company', placeholder: '...', rows: 4 }, { label: 'Dan', placeholder: '...', rows: 4 }],
    checklist: ['For Lena, it says who can still see the names afterwards', 'The company keeps its own resolver', 'Dan\'s mistake is cleared up, without talking him out of DNSSEC'],
    model: `<p><b>Lena:</b> Switch on encrypted DNS in the system or the browser, with a resolver whose privacy rules she has read. Then the café no longer sees the questions, but the resolver does. The café still sees the addresses she visits. If that is too much as well, she needs a VPN, and then the VPN provider sees them.</p>
<p><b>The company:</b> An own resolver in the office that knows the inner names, blocks a list of harmful ones and offers DoT or DoH itself. The computers get it by DHCP or by a policy, and browsers are told to use the resolver of the system. This doesn't protect against programs that bring their own list of addresses.</p>
<p><b>Dan:</b> DNSSEC hides nothing. It protects his visitors against false answers about his domain, and that is a good reason to switch it on. For his own privacy, he needs encrypted DNS on his devices.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

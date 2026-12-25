window.LESSONS.push({
  id: 'name-tree',
  title: 'The tree of names',
  summary: 'Root, top-level domains and zones: a phone book that nobody has as a whole.',
  sections: [
    {
      heading: 'A name is an address read backwards',
      html: `
<p>People remember <code>www.birch.example</code>. Packets need <code>203.0.113.80</code>. The <b>Domain Name System</b>, DNS, translates one into the other, many billions of times a day.</p>
<p>Read a name from right to left, and you walk down a tree:</p>
<div class="tbl"><table><tr><th>Part</th><th>Is called</th><th>Who is responsible</th></tr><tr><td><code>.</code> (the invisible dot at the end)</td><td>root</td><td>ICANN, with 12 organisations that run the root servers</td></tr><tr><td><code>example</code></td><td>top-level domain, TLD</td><td>A registry, one for each TLD</td></tr><tr><td><code>birch</code></td><td>domain</td><td>Whoever has registered it</td></tr><tr><td><code>www</code></td><td>host name</td><td>The same, freely chosen</td></tr></table></div>
<p>Each level only knows <b>who is responsible one level below</b>. That is the trick: nobody needs the whole list, and everybody can change their own part without asking anybody.</p>
`
    },
    {
      heading: 'Zones and delegation',
      html: `
<p>The part of the tree that one owner looks after is a <b>zone</b>. The zone <code>birch.example</code> contains <code>www</code>, <code>shop</code> and <code>mail</code>. It ends where its owner hands over a branch to somebody else. That is a <b>delegation</b>: the zone above contains NS records with the names of the servers responsible below.</p>
<p>If the name of such a server lies in its own zone, there is a problem. To find <code>ns1.birch.example</code>, you would first have to ask <code>ns1.birch.example</code>. So the zone above also gives its address. This extra address is called <b>glue</b>.</p>
`
    },
    {
      heading: 'Who registers a domain?',
      html: `
<p>Three roles, often mixed up:</p>
<ul><li>The <b>registry</b> runs the TLD, with its database and its name servers. For <code>.com</code> that is Verisign.</li><li>The <b>registrar</b> is the shop where you rent a name, usually by the year. It passes your wishes to the registry.</li><li>The <b>DNS provider</b> runs the name servers for your zone. That can be the registrar, a specialist, or you.</li></ul>
<p>You don't own a name, you rent it. Whoever forgets to renew it loses it, and with it the website, the mail and everything that hangs on them.</p>
`
    },
    {
      heading: 'The root servers',
      html: `
<p>There are 13 root server names, <code>a.root-servers.net</code> to <code>m.root-servers.net</code>, but far more than a thousand machines. They share their addresses by <b>anycast</b>, as you saw in the chapter on BGP. The root zone itself is small: about 1400 TLDs and their name servers. Any program that starts from zero has the 13 names and their addresses built in.</p>
`,
      tip: '<code>.example</code>, <code>.test</code> and <code>.invalid</code> are reserved for books and tests. They never exist in the real tree, so nobody is disturbed by what you read here.'
    }
  ],
  exercises: [
    {
      id: 'name-tree-1',
      title: 'Walk down the tree by hand',
      instructions: `<p>Anna wants to know the address of <code>www.birch.example</code>, and she wants to go there herself, without help. The root server has the address <code>198.41.0.4</code>.</p>
<p><code>+norecurse</code> tells the server: "Tell me only what you know yourself."</p>
<ol><li>Ask the root server: <code>dig @198.41.0.4 www.birch.example +norecurse</code></li><li>It doesn't know the address, but it knows somebody. Ask that server the same question.</li><li>Go on until you get an answer.</li></ol>`,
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
      cap: 'anna',
      tab: 'console',
      goals: [
      { t: 'The root server names the server for .example', f: function (n, h) { return (h.saw('anna', /AUTHORITY SECTION:\s+example\.\s+\d+\s+IN\s+NS/)); } },
      { t: 'The server of .example names the one for birch.example', f: function (n, h) { return (h.saw('anna', /AUTHORITY SECTION:\s+birch\.example\.\s+\d+\s+IN\s+NS/)); } },
      { t: 'The server of birch.example gives the address', f: function (n, h) { return (h.saw('anna', /flags: qr aa[^]*ANSWER SECTION:\s+www\.birch\.example\.\s+\d+\s+IN\s+A\s+203\.0\.113\.80/)); } }
    ],
      ask: [
      { q: 'In the last answer, the flag "aa" appears. What does it say?', options: [['This server is responsible for the zone itself', 'aa means "authoritative answer". It doesn\'t come from anybody\'s memory.'], ['The answer has been checked twice', 'There is another flag for checked answers, ad.'], ['The answer comes from the cache', 'Exactly the opposite: answers from a cache come without aa.']], answer: 0 }
    ],
      hint: 'The addresses of the next servers are in the section ADDITIONAL. That is the glue.<br>The next question is: <code>dig @192.0.2.30 www.birch.example +norecurse</code>',
      solution: `@anna
dig @198.41.0.4 www.birch.example +norecurse
dig @192.0.2.30 www.birch.example +norecurse
dig @203.0.113.53 www.birch.example +norecurse`
    },
    {
      id: 'name-tree-2',
      title: 'Who does what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Registry', 'Registrar', 'DNS provider'],
      items: [
      { text: 'Runs the name servers of a TLD', bucket: 'Registry', why: 'One organisation for each TLD.' },
      { text: 'Sells you the right to use a name for a year', bucket: 'Registrar', why: 'A shop. You can move to another one with your name.' },
      { text: 'Answers questions about your zone day and night', bucket: 'DNS provider', why: 'Your NS records point there.' },
      { text: 'Keeps the list of all domains below a TLD', bucket: 'Registry', why: '' },
      { text: 'Passes on your new name servers to the registry', bucket: 'Registrar', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'In which direction does a lookup walk through the name www.birch.example?', options: ['From left to right, starting with www', 'From right to left, starting with the root', 'Alphabetically', 'It asks all levels at the same time'], answer: 1, explain: 'The root knows who is responsible for example, example knows who is responsible for birch, and so on.' },
    { q: 'What is glue?', options: ['A record that ties two domains together', 'The address of a name server, given by the zone above', 'A copy of the whole zone', 'The contract with the registrar'], answer: 1, explain: 'Without it, you would need to ask a server for its own address before you can reach it.' },
    { q: 'What is the difference between a registry and a registrar?', options: ['There is none', 'The registry sells, the registrar runs the root servers', 'The registry runs a TLD, the registrar sells names in it', 'The registrar belongs to the state'], answer: 2, explain: 'You are a customer of the registrar. The registrar passes your data on to the registry.' },
    { q: 'Why don\'t the root servers collapse under all the questions?', options: ['Because only governments may ask them', 'Because resolvers remember the answers, and because many machines share the addresses', 'Because they are the fastest computers in the world', 'Because each name is asked only once a day'], answer: 1, explain: 'The list of TLD servers may be kept for two days. Most questions never reach the root.' }
  ],
  project:
  {
    id: 'name-tree-p',
    title: 'Two owners',
    instructions: `<p>Anna wants to know who looks after the domains <code>birch.example</code> and <code>oak.example</code>. Find out with <code>dig</code>:</p>
<ol><li>The name servers of both: record type <code>NS</code>.</li><li>The contact address of both. It stands in the record <code>SOA</code>, as the second word. The first dot in it stands for the @ sign.</li></ol>
<p>Then answer the questions.</p>`,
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
    { t: 'You looked up the name servers of both', f: function (n, h) { return (h.saw('anna', /birch\.example\.\s+\d+\s+IN\s+NS/) && h.saw('anna', /oak\.example\.\s+\d+\s+IN\s+NS/)); } },
    { t: 'You looked up the SOA of both', f: function (n, h) { return (h.saw('anna', /birch\.example\.\s+\d+\s+IN\s+SOA/) && h.saw('anna', /oak\.example\.\s+\d+\s+IN\s+SOA/)); } }
  ],
    ask: [
    { q: 'What is the contact address for oak.example?', options: [['post@oak.example', 'post.oak.example with an @ in place of the first dot.'], ['post.oak@example', 'Only the first dot becomes an @.'], ['ns1@birch.example', 'That is the first word: the name of the main server.']], answer: 0 },
    { q: 'Both have the same name server. What does this tell you?', options: [['The same people run the DNS for both, more isn\'t certain', 'One server can look after thousands of zones of different owners.'], ['One of the two is a fake', 'Shared name servers are completely normal.'], ['oak.example belongs to Birch & Co.', 'Not necessarily. Somebody may simply run the servers for others.']], answer: 0 }
  ],
    hint: '<code>dig oak.example NS +short</code> gives only the answer. For the goals, leave out <code>+short</code>.',
    solution: `@anna
dig birch.example NS
dig oak.example NS
dig birch.example SOA
dig oak.example SOA`
  }
});

window.LESSONS.push({
  id: 'email-auth',
  title: 'Stopping forged mail',
  summary: 'SPF, DKIM and DMARC: three records that say who may write in your name.',
  sections: [
    {
      heading: 'Anybody can write anything',
      html: `
<p>SMTP comes from a time when everybody knew everybody. Whoever connects to a mail server may name any sender. So the domains publish in DNS how genuine mail can be recognised.</p>
<div class="tbl"><table><tr><th>Record</th><th>What it says</th><th>Where it is in DNS</th></tr><tr><td>SPF</td><td>These servers may send for us</td><td>TXT at <code>birch.example</code></td></tr><tr><td>DKIM</td><td>This is the public key for our signatures</td><td>TXT at <code>m1._domainkey.birch.example</code></td></tr><tr><td>DMARC</td><td>If neither fits: do this</td><td>TXT at <code>_dmarc.birch.example</code></td></tr></table></div>
`,
      examples: [
        { caption: 'Three records in the zone', noRun: true, lang: 'dns', code: `@                TXT "v=spf1 mx include:post.example -all"
m1._domainkey    TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkq..."
_dmarc           TXT "v=DMARC1; p=quarantine; rua=mailto:reports@birch.example"` }
      ]
    },
    {
      heading: 'SPF looks at the envelope',
      html: `
<p>The receiving server takes the domain from <code>MAIL FROM</code>, fetches the SPF record, and checks the <b>address of the sending server</b> from left to right. <code>mx</code> stands for its own mail servers, <code>ip4:</code> for an address, <code>include:</code> for a service that sends for you. <code>-all</code> at the end means: everybody else is wrong. <code>~all</code> means: everybody else is suspicious.</p>
<p>SPF may cause at most <b>10 DNS lookups</b>. After that, the result is an error. If a letter is forwarded, SPF fails, for then it comes from a different server.</p>
`
    },
    {
      heading: 'DKIM is a seal',
      html: `
<p>The sending server signs the letter: the text and important headers such as <code>From:</code> and <code>Subject:</code>. The receiver fetches the public key and checks. The seal survives forwarding, but not a change to the text.</p>
`
    },
    {
      heading: 'DMARC ties both to what you see',
      html: `
<p>SPF and DKIM can both be passed by a cheat: with <b>his own</b> domain in the envelope. DMARC therefore asks: does one of the two that passed belong to the same domain as the visible line <code>From:</code>? If not, the policy of the owner counts: <code>p=none</code> (only report), <code>p=quarantine</code> (into the junk folder) or <code>p=reject</code> (refuse).</p>
`,
      tip: 'Begin with <code>p=none</code> and read the reports for a few weeks. Almost every company finds a forgotten program that sends mail: the shop, the printer, the newsletter. Only when all of them pass do you go on to <code>quarantine</code> and <code>reject</code>. The large mailbox providers demand all three records from everybody who sends many mails.'
    }
  ],
  exercises: [
    {
      id: 'email-auth-1',
      title: 'Is it really from them?',
      instructions: `<p>Three mails are in Ben's mailbox. All of them say <code>From: anna@birch.example</code>. Birch still has <code>p=none</code>, so all three were delivered.</p>
<ol><li>On <code>oak</code>, look into the mailbox: <code>cat /var/mail/ben</code></li><li>Compare the block <code>Authentication-Results</code> of each one with the first line <code>Received</code>.</li><li>Look at what Birch has published: <code>dig birch.example TXT</code> and <code>dig _dmarc.birch.example TXT</code></li></ol>`,
      kind: 'net',
      net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label=Anna
server mail 9,74 ip=198.51.100.25/24 gw=198.51.100.1 dns=192.0.2.53 label="Mail server Birch"
switch sw 28,49 label=Switch
router net 49,49 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
switch sw2 70,49 label=Switch
server oak 91,24 ip=203.0.113.25/24 gw=203.0.113.1 dns=192.0.2.53 label="Mail server Oak"
server ns 49,84 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS server"
server spam 91,74 ip=203.0.113.66/24 gw=203.0.113.1 dns=192.0.2.53 label="Unknown server"
server news 70,84 ip=203.0.113.70/24 gw=203.0.113.1 dns=192.0.2.53 label="post.example"
anna -- sw
mail -- sw
sw -- net:g0/0 ms=8
net:g0/1 -- sw2 ms=8
sw2 -- oak
net:g0/2 -- ns ms=4
sw2 -- spam
sw2 -- news`,
      more: {ns:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\nzone "oak.example" { type primary; file "/etc/bind/oak.example.zone"; };\nzone "post.example" { type primary; file "/etc/bind/post.example.zone"; };\n','/etc/bind/oak.example.zone':'$TTL 60\n@     SOA  ns.oak.example. admin.oak.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.25\n@     TXT  "v=spf1 mx -all"\n','/etc/bind/post.example.zone':'$TTL 60\n@     SOA  ns.post.example. admin.post.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.70\n@     TXT  "v=spf1 ip4:203.0.113.64/29 -all"\n','/etc/bind/birch.example.zone':'$TTL 60\n@     SOA  ns.birch.example. admin.birch.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    198.51.100.25\n@     TXT  "v=spf1 mx include:post.example -all"\nm1._domainkey  TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkqBIRCH4711"\n_dmarc  TXT "v=DMARC1; p=none; rua=mailto:reports@birch.example"\n'},serve:{dns:{conf:true}}},
mail:{files:{'/etc/dkim/m1.private':'-----BEGIN PRIVATE KEY-----\nMIIBIjANBgkqBIRCH4711\n'},serve:{mail:{domain:'birch.example',users:{anna:'pine4'},nets:['198.51.100.0/24'],cert:true}}},
oak:{serve:{mail:{domain:'oak.example',users:{ben:'elm9',info:'x'},cert:true}}}},
      open: 'oak',
      h: 300,
      cap: false,
      play: `@anna
swaks --to ben@oak.example --from anna@birch.example --server mail.birch.example --h-Subject "Chairs" --body "Dear Ben, we take the twelve chairs. Anna"
@spam
swaks --to ben@oak.example --from boss@quick-cash.example --h-From "Anna <anna@birch.example>" --h-Subject "New bank account" --body "Dear Ben, please pay to our new account from today. Anna"
@news
swaks --to ben@oak.example --from anna@birch.example --h-From "Birch News <anna@birch.example>" --h-Subject "Spring offers" --body "Ten per cent off all tables."
@wait 5
@anna`,
      goals: [
      { t: 'You have read the mailbox', f: function (n, h) { return (h.saw('oak', /New bank account/)); } },
      { t: 'You have looked up the records', f: function (n, h) { return (h.saw('oak', /v=spf1/) && h.saw('oak', /v=DMARC1/) || h.saw('anna', /v=spf1/) && h.saw('anna', /v=DMARC1/)); } }
    ],
      ask: [
      { q: 'Which letter is forged?', options: [['"New bank account"', 'The envelope names another domain, there is no seal, and DMARC says fail. New bank details by mail are the classic trick. Better to phone.'], ['"Spring offers"', 'It comes from another server, but Birch has allowed post.example in its SPF record.'], ['"Chairs"', 'SPF and DKIM pass, and both belong to birch.example.']], answer: 0 },
      { q: '"Spring offers" has no DKIM seal, but DMARC says pass. Why?', options: [['SPF passes, and the domain in the envelope is the same as in From:', 'One of the two is enough for DMARC, as long as it fits the visible sender.'], ['Because p=none', 'The policy only says what happens after a fail.'], ['DMARC doesn\'t check newsletters', 'It treats all mails the same.']], answer: 0 }
    ],
      solution: `@oak
cat /var/mail/ben
dig birch.example TXT
dig _dmarc.birch.example TXT`
    },
    {
      id: 'email-auth-2',
      title: 'Which record helps?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['SPF', 'DKIM', 'DMARC'],
      items: [
      { text: 'The list of servers that may send for a domain', bucket: 'SPF', why: '' },
      { text: 'At most ten lookups', bucket: 'SPF', why: '' },
      { text: 'A signature over text and headers', bucket: 'DKIM', why: '' },
      { text: 'Still valid after forwarding', bucket: 'DKIM', why: '' },
      { text: 'Tells the receiver to refuse the letter', bucket: 'DMARC', why: '' },
      { text: 'Compares with the visible line From:', bucket: 'DMARC', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does SPF check?', options: ['Whether the text was changed', 'Whether the sending server is allowed to send for the domain in the envelope', 'Whether the recipient exists', 'Whether the attachment has a virus'], answer: 1, explain: 'It compares the address of the server with the list in DNS.' },
    { q: 'A letter passes SPF, but for quick-cash.example. In the letter stands From: anna@birch.example. What does DMARC say?', options: ['pass, because SPF has passed', 'Nothing, DMARC only looks at DKIM', 'fail, because the domains don\'t fit together', 'It asks the user'], answer: 2, explain: 'This fitting together is called alignment. It is the real point of DMARC.' },
    { q: 'Why does one begin with <code>p=none</code>?', options: ['Because it is safer than reject', 'Because DNS needs time', 'Because reject costs money', 'To see from the reports which of your own programs would otherwise be refused'], answer: 3, explain: 'Nothing changes for the receivers, but you learn who sends in your name.' },
    { q: 'A letter is forwarded by the university to a private mailbox. Which check often still holds?', options: ['DKIM, because the seal travels along', 'SPF, because the server stays the same', 'Both', 'Neither'], answer: 0, explain: 'After forwarding, the letter comes from a server that isn\'t in the SPF record.' }
  ],
  project:
  {
    id: 'email-auth-p',
    title: 'Protect birch.example',
    instructions: `<p>Birch & Co. hasn't published anything yet. A stranger uses that, and writes to customers in Anna's name. Set up all three.</p>
<ol><li>On <code>mail</code>, make a key: <code>sudo opendkim-genkey -s m1 -d birch.example</code>. The finished record then lies in <code>/etc/dkim/m1.txt</code>.</li><li>On <code>ns</code>, add three records to the zone: SPF, which allows only its own mail servers (<code>mx</code>) and refuses all others, the DKIM record, and DMARC with <code>p=reject</code>. Raise the serial number, and load with <code>sudo rndc reload</code>.</li><li>Test from Anna's laptop with a genuine letter: <code>swaks --to ben@oak.example --from anna@birch.example --server mail.birch.example</code></li><li>Play the stranger on <code>spam</code>: <code>swaks --to ben@oak.example --from anna@birch.example</code></li></ol>`,
    kind: 'net',
    files: {
    'ns:/etc/bind/birch.example.zone': `$TTL 60
@     SOA  ns.birch.example. admin.birch.example. 2027011101 30m 15m 1w 1m
@     NS   ns
ns    A    192.0.2.53
@     MX   10 mail
mail  A    198.51.100.25
`
  },
    net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label=Anna
server mail 9,74 ip=198.51.100.25/24 gw=198.51.100.1 dns=192.0.2.53 label="Mail server Birch"
switch sw 28,49 label=Switch
router net 49,49 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
switch sw2 70,49 label=Switch
server oak 91,24 ip=203.0.113.25/24 gw=203.0.113.1 dns=192.0.2.53 label="Mail server Oak"
server ns 49,84 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS server"
server spam 91,74 ip=203.0.113.66/24 gw=203.0.113.1 dns=192.0.2.53 label="Unknown server"
anna -- sw
mail -- sw
sw -- net:g0/0 ms=8
net:g0/1 -- sw2 ms=8
sw2 -- oak
net:g0/2 -- ns ms=4
sw2 -- spam`,
    more: {ns:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\nzone "oak.example" { type primary; file "/etc/bind/oak.example.zone"; };\nzone "post.example" { type primary; file "/etc/bind/post.example.zone"; };\n','/etc/bind/oak.example.zone':'$TTL 60\n@     SOA  ns.oak.example. admin.oak.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.25\n@     TXT  "v=spf1 mx -all"\n','/etc/bind/post.example.zone':'$TTL 60\n@     SOA  ns.post.example. admin.post.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.70\n@     TXT  "v=spf1 ip4:203.0.113.64/29 -all"\n'},serve:{dns:{conf:true}}},
mail:{serve:{mail:{domain:'birch.example',users:{anna:'pine4'},nets:['198.51.100.0/24'],cert:true}}},
oak:{serve:{mail:{domain:'oak.example',users:{ben:'elm9',info:'x'},cert:true}}}},
    open: 'mail',
    h: 300,
    cap: false,
    goals: [
    { t: 'SPF: only the own mail servers', f: function (n, h) { return (/^"?v=spf1 .*mx.*-all"?$/.test(h.dns('oak', 'birch.example', 'TXT').join())); } },
    { t: 'The genuine letter passes with a seal', f: function (n, h) { return (/dkim=pass header\.d=birch\.example[^]*dmarc=pass/.test(h.dev('oak').files['/var/mail/ben'] || '')); } },
    { t: 'The forged one is refused', f: function (n, h) { return (h.saw('spam', /550 5\.7\.1 rejected by the DMARC policy/)); } }
  ],
    hint: 'Copy the line from <code>/etc/dkim/m1.txt</code> as it is, into the zone file. The other two: <code>@ TXT "v=spf1 mx -all"</code> and <code>_dmarc TXT "v=DMARC1; p=reject"</code>.<br><code>dig _dmarc.birch.example TXT</code> shows whether the new zone is loaded.',
    solfiles: {
    'ns:/etc/bind/birch.example.zone': `$TTL 60
@     SOA  ns.birch.example. admin.birch.example. 2027011102 30m 15m 1w 1m
@     NS   ns
ns    A    192.0.2.53
@     MX   10 mail
mail  A    198.51.100.25
@     TXT  "v=spf1 mx -all"
m1._domainkey  IN  TXT  "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BY2YxODE5NGI5MGY2OThmOWNlMTgxN2I4ZWNjOGE2OGNkMTE4MWM3MTQ4OWFjZDE3ZDAxODFhZGVhNDZj"
_dmarc  TXT  "v=DMARC1; p=reject; rua=mailto:reports@birch.example"
`
  },
    solution: `@mail
sudo opendkim-genkey -s m1 -d birch.example
cat /etc/dkim/m1.txt
@write ns:/etc/bind/birch.example.zone
@ns
sudo rndc reload
@anna
swaks --to ben@oak.example --from anna@birch.example --server mail.birch.example
@wait 5
@spam
swaks --to ben@oak.example --from anna@birch.example
@oak
cat /var/mail/ben`
  }
});

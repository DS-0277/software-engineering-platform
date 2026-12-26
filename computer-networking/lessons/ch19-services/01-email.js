window.LESSONS.push({
  id: 'email',
  title: 'How an email travels',
  summary: 'From your outbox over several servers into a mailbox, and what happens when one of them is away.',
  sections: [
    {
      heading: 'Two ways, two languages',
      html: `
<p><b>SMTP</b> carries letters: from your mail program to your server, and from there to the server of the recipient. <b>IMAP</b> is for reading: your phone and your laptop look into the same mailbox, which stays on the server.</p>
<div class="tbl"><table><tr><th>Task</th><th>Protocol</th><th>Port</th></tr><tr><td>Hand in a mail, with a password</td><td>SMTP submission</td><td>587 or 465</td></tr><tr><td>Server to server</td><td>SMTP</td><td>25</td></tr><tr><td>Read</td><td>IMAP</td><td>993</td></tr><tr><td>Read, and empty the mailbox</td><td>POP3, the old way</td><td>995</td></tr></table></div>
<p>Ports 465, 993 and 995 are encrypted from the first byte. On 587 and 25, the talk begins openly, and <code>STARTTLS</code> switches over.</p>
`
    },
    {
      heading: 'Which server takes mail for oak.example?',
      html: `
<p>The sending server asks DNS for the <b>MX record</b> of the part after the <code>@</code>. The answer is one or more names with a number: the smallest number is tried first, the others are the reserve.</p>
`,
      examples: [
        { caption: 'Who takes mail for this domain?', noRun: true, lang: 'console', code: `$ dig oak.example MX +short
10 mail.oak.example.` }
      ]
    },
    {
      heading: 'The envelope and the letter',
      html: `
<p>An email has two senders. The <b>envelope</b> (<code>MAIL FROM</code>, <code>RCPT TO</code>) is for the servers. The <b>letter</b> inside has its own lines, <code>From:</code>, <code>To:</code> and <code>Subject:</code>, and only these are shown to you. SMTP doesn't check whether the two fit together. The next lesson is about exactly that.</p>
`
    },
    {
      heading: 'Mail is patient',
      html: `
<p>If the other server is away, the letter waits in the <b>queue</b>. It is tried again and again, usually for up to five days. Only then does the sender get a "delivery failed".</p>
<ul><li>An answer beginning with <b>4</b> means "not now": the server tries again later.</li><li>An answer beginning with <b>5</b> means "never": the letter goes straight back.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'email-1',
      title: 'Post a letter by hand',
      instructions: `<p>Send a mail to <code>ben@oak.example</code>, as if you were a mail program yourself.</p>
<ol><li>On Anna's laptop, open the line to her server: <code>nc -C mail.birch.example 25</code></li><li>Type these lines one by one, and wait for the answer each time:</li></ol>
<p><code>EHLO anna</code> <code>MAIL FROM:&lt;anna@birch.example&gt;</code> <code>RCPT TO:&lt;ben@oak.example&gt;</code> <code>DATA</code> <code>From: Anna &lt;anna@birch.example&gt;</code> <code>Subject: Chairs</code> an empty line, then your text, then a line with only a dot: <code>.</code> and at the end <code>QUIT</code></p>
<ol><li>Look into the mailbox on <code>oak</code>: <code>cat /var/mail/ben</code></li><li>On <code>mail</code>, follow the way in the log: <code>cat /var/log/mail.log</code></li></ol>`,
      kind: 'net',
      net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label=Anna
server mail 9,74 ip=198.51.100.25/24 gw=198.51.100.1 dns=192.0.2.53 label="Mail server Birch"
switch sw 28,49 label=Switch
router net 49,49 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
switch sw2 70,49 label=Switch
server oak 91,24 ip=203.0.113.25/24 gw=203.0.113.1 dns=192.0.2.53 label="Mail server Oak"
server ns 49,84 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS server"
anna -- sw
mail -- sw
sw -- net:g0/0 ms=8
net:g0/1 -- sw2 ms=8
sw2 -- oak
net:g0/2 -- ns ms=4`,
      more: {ns:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\nzone "oak.example" { type primary; file "/etc/bind/oak.example.zone"; };\nzone "post.example" { type primary; file "/etc/bind/post.example.zone"; };\n','/etc/bind/oak.example.zone':'$TTL 60\n@     SOA  ns.oak.example. admin.oak.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.25\n@     TXT  "v=spf1 mx -all"\n','/etc/bind/post.example.zone':'$TTL 60\n@     SOA  ns.post.example. admin.post.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.70\n@     TXT  "v=spf1 ip4:203.0.113.64/29 -all"\n','/etc/bind/birch.example.zone':'$TTL 60\n@     SOA  ns.birch.example. admin.birch.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    198.51.100.25\n'},serve:{dns:{conf:true}}},
mail:{serve:{mail:{domain:'birch.example',users:{anna:'pine4'},nets:['198.51.100.0/24'],cert:true}}},
oak:{serve:{mail:{domain:'oak.example',users:{ben:'elm9',info:'x'},cert:true}}}},
      open: 'anna',
      h: 290,
      cap: 'net',
      goals: [
      { t: 'The letter lies in Ben\'s mailbox', f: function (n, h) { return (/Subject: /.test(h.dev('oak').files['/var/mail/ben'] || '') && h.ran('anna', /nc .*25/)); } },
      { t: 'You looked into the mailbox', f: function (n, h) { return (h.saw('oak', /Received: from mail\.birch\.example/)); } },
      { t: 'You found it in the log', f: function (n, h) { return (h.saw('mail', /status=sent/)); } }
    ],
      ask: [
      { q: 'Read the lines Received. In which order do they stand?', options: [['The first server is at the top', 'It is the other way round: each server puts its own line on top of what is already there.'], ['The last server is at the top', 'Every server puts its stamp above the others. So read them from the bottom to the top, and you follow the way.'], ['By the alphabet', 'They are like the stamps on an envelope: each server adds one.']], answer: 1 }
    ],
      hint: 'The empty line separates the headers from the text. If you press Enter there without typing anything, that is the empty line.<br>If you have mistyped something, <code>QUIT</code> and start again.',
      solution: `@anna
nc -C mail.birch.example 25
EHLO anna
MAIL FROM:<anna@birch.example>
RCPT TO:<ben@oak.example>
DATA
From: Anna <anna@birch.example>
Subject: Chairs

Hello Ben, are twelve oak chairs ready?
.
QUIT
@wait 3
@oak
cat /var/mail/ben
@mail
cat /var/log/mail.log`
    },
    {
      id: 'email-2',
      title: 'Put the way of a mail into order',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The mail program hands the letter to its own server on port 587', 'The server asks DNS for the MX record of the recipient\'s domain', 'It opens a connection to that server on port 25', 'The other server puts the letter into the mailbox', 'The recipient\'s phone reads it over IMAP']
    }
  ],
  quiz: [
    { q: 'What does an MX record say?', options: ['Which address a website has', 'Which servers take the mail for a domain', 'Who is allowed to send mail', 'Which mails are spam'], answer: 1, explain: 'It holds a name and a preference. The smallest number is tried first.' },
    { q: 'A server answers <code>450 try again later</code>. What does the sender do?', options: ['It returns the letter at once', 'It deletes the letter', 'It keeps the letter in the queue and tries again later', 'It asks another domain'], answer: 2, explain: '4 means temporary, 5 means final.' },
    { q: 'You read a mail on your phone, and on the laptop it is also marked as read. Which protocol makes that possible?', options: ['IMAP, because the mailbox stays on the server', 'SMTP, because it carries the mail', 'POP3, because it is the older one', 'DNS, because both ask the same server'], answer: 0, explain: 'Both devices look into the same mailbox.' },
    { q: 'Which address does your mail program show you as the sender?', options: ['MAIL FROM from the envelope', 'The address of the sending server', 'The line From: inside the letter', 'The first line Received'], answer: 2, explain: 'And anybody can write anything there. That is why the next lesson is needed.' }
  ],
  project:
  {
    id: 'email-p',
    title: 'Nothing arrives any more',
    instructions: `<p>On Monday, Birch & Co. moved its mail server to a new machine with the address <code>198.51.100.25</code>. Since then, Anna hasn't received any mails from outside. Ben at Oak says: "I have sent three." No error message has come back to him.</p>
<ol><li>Look on <code>oak</code>: <code>mailq</code> and <code>cat /var/log/mail.log</code>. What are the letters waiting for?</li><li>Find the cause, and repair it. The zone lies on <code>ns</code>, in <code>/etc/bind/birch.example.zone</code>. Remember the serial number, and load it with <code>sudo rndc reload</code>.</li><li>Let <code>oak</code> try again at once: <code>sudo postqueue -f</code>. Then look at Anna's mailbox on <code>mail</code>: <code>cat /var/mail/anna</code></li></ol>`,
    kind: 'net',
    files: {
    'ns:/etc/bind/birch.example.zone': `$TTL 60
@     SOA  ns.birch.example. admin.birch.example. 2027011101 30m 15m 1w 1m
@     NS   ns
ns    A    192.0.2.53
@     MX   10 mail
mail  A    198.51.100.24
`
  },
    net: `laptop anna 9,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=192.0.2.53 label=Anna
server mail 9,74 ip=198.51.100.25/24 gw=198.51.100.1 dns=192.0.2.53 label="Mail server Birch"
switch sw 28,49 label=Switch
router net 49,49 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
switch sw2 70,49 label=Switch
server oak 91,24 ip=203.0.113.25/24 gw=203.0.113.1 dns=192.0.2.53 label="Mail server Oak"
server ns 49,84 ip=192.0.2.53/24 gw=192.0.2.1 label="DNS server"
anna -- sw
mail -- sw
sw -- net:g0/0 ms=8
net:g0/1 -- sw2 ms=8
sw2 -- oak
net:g0/2 -- ns ms=4`,
    more: {ns:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\nzone "oak.example" { type primary; file "/etc/bind/oak.example.zone"; };\nzone "post.example" { type primary; file "/etc/bind/post.example.zone"; };\n','/etc/bind/oak.example.zone':'$TTL 60\n@     SOA  ns.oak.example. admin.oak.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.25\n@     TXT  "v=spf1 mx -all"\n','/etc/bind/post.example.zone':'$TTL 60\n@     SOA  ns.post.example. admin.post.example. 2027011101 30m 15m 1w 1m\n@     NS   ns\nns    A    192.0.2.53\n@     MX   10 mail\nmail  A    203.0.113.70\n@     TXT  "v=spf1 ip4:203.0.113.64/29 -all"\n'},serve:{dns:{conf:true}}},
mail:{serve:{mail:{domain:'birch.example',users:{anna:'pine4'},nets:['198.51.100.0/24'],cert:true}}},
oak:{serve:{mail:{domain:'oak.example',users:{ben:'elm9',info:'x'},cert:true}}}},
    open: 'oak',
    h: 290,
    cap: false,
    play: `@oak
swaks --to anna@birch.example --from ben@oak.example --server localhost --h-Subject "Oak chairs" --body "Twelve are ready."
swaks --to anna@birch.example --from ben@oak.example --server localhost --h-Subject "Invoice" --body "Please see below."
@wait 40
@anna`,
    goals: [
    { t: 'You saw what they are waiting for', f: function (n, h) { return (h.saw('oak', /connect to mail\.birch\.example\[198\.51\.100\.24\]|deferred/)); } },
    { t: 'The name leads to the new machine', f: function (n, h) { return (h.dns('oak', 'mail.birch.example').join() === '198.51.100.25'); } },
    { t: 'Both letters have arrived', f: function (n, h) { return ((String(h.dev('mail').files['/var/mail/anna'] || '').match(/Subject: (Oak chairs|Invoice)/g) || []).length >= 2); } }
  ],
    ask: [
    { q: 'Why did Ben get no error message?', options: [['His server still hopes: it tries again for days before it gives up', 'A connection that doesn\'t come about is only a temporary error. That is good, for nothing was lost.'], ['The letters were thrown away', 'They were all still in the queue.'], ['Birch refused them', 'Nobody there ever saw them. They were sent to an empty address.']], answer: 0 }
  ],
    hint: '<code>dig birch.example MX</code> and <code>dig mail.birch.example</code> show where the others deliver.',
    solfiles: {
    'ns:/etc/bind/birch.example.zone': `$TTL 60
@     SOA  ns.birch.example. admin.birch.example. 2027011102 30m 15m 1w 1m
@     NS   ns
ns    A    192.0.2.53
@     MX   10 mail
mail  A    198.51.100.25
`
  },
    solution: `@oak
mailq
cat /var/log/mail.log
dig mail.birch.example +short
@write ns:/etc/bind/birch.example.zone
@ns
sudo rndc reload
@wait 65
@oak
sudo postqueue -f
@wait 5
@mail
cat /var/mail/anna`
  }
});

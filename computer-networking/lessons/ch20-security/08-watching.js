window.LESSONS.push({
  id: 'watching',
  title: 'Watching for trouble',
  summary: 'Intrusion detection, logs, flow records and decoys: how you notice that somebody is already inside.',
  sections: [
    {
      heading: 'Nobody blocks everything',
      html: `
<p>Sooner or later, something gets through: a click on a false link, a hole for which no update exists yet. Often, weeks pass until somebody notices. What counts then is to notice it <b>quickly</b>.</p>
`
    },
    {
      heading: 'Intrusion detection',
      html: `
<p>An <b>IDS</b> (intrusion detection system) reads a copy of the traffic and compares it with rules. Well-known ones are <b>Suricata</b> and Snort, while Zeek writes a diary of everything it sees. If the device stands directly in the line and can also throw packets away, it is called an <b>IPS</b> (prevention).</p>
<p>The copy is made by the switch, at a <b>mirror port</b>: <code>monitor session 1 source interface g0/8</code>, <code>monitor session 1 destination interface g0/6</code>. Large networks use a <b>TAP</b>, a small box in the cable that can't lose anything.</p>
<p>In front: what to do, which protocol, from where to where. In brackets: the message, the conditions, and a number (<code>sid</code>) of its own, from 1000000 for your own rules. A real rule must stand on one line.</p>
`,
      examples: [
        { caption: 'A rule, piece by piece', noRun: true, lang: 'suricata', code: `alert tcp 10.0.0.0/24 any -> any 23 (msg:"Telnet used"; flags:S; sid:1000001; rev:1;)

alert http any any -> any any (msg:"Admin page called"; http.uri; content:"/admin"; sid:1000002; rev:1;)

alert tcp any any -> any any (msg:"Port scan"; flags:S;
  threshold:type both, track by_src, count 20, seconds 10; sid:1000003; rev:1;)` }
      ]
    },
    {
      heading: 'False alarms',
      html: `
<p>Every rule makes mistakes: a <b>false positive</b> is an alarm for nothing, a <b>false negative</b> an attack without an alarm. A system that calls a hundred times a day is switched off in the head after a week. Fewer good rules are better than many.</p>
`
    },
    {
      heading: 'What typically gives an intruder away',
      html: `
<ul><li><b>Regularity</b>: a connection to the same address every 60 seconds, day and night. The malware asks for orders (<b>beaconing</b>).</li><li><b>Curiosity</b>: a laptop suddenly tries hundreds of ports or all addresses.</li><li><b>Quantity</b>: 40 GB leave the house at three in the morning.</li><li><b>Odd names</b>: thousands of DNS questions such as <code>x7f3k9.example</code>. Data can be smuggled out in names.</li></ul>
`
    },
    {
      heading: 'Decoys',
      html: `
<p>A <b>honeypot</b> is a computer that nobody needs. It has an interesting name, <code>backup-old</code>, and an open door. No honest person ever has a reason to visit it. So every visit is an alarm, almost without mistakes. The same works with a false password in a file.</p>
`,
      tip: 'Collect the logs of all devices in one place. An attacker who takes over a server deletes its log first. What has already been sent away stays. This central place is often called a <b>SIEM</b>.'
    }
  ],
  exercises: [
    {
      id: 'watching-1',
      title: 'Find the intruder',
      instructions: `<p>The watcher <code>ids</code> gets a copy of everything that goes to the router. It has reported something. Find out which computer is infected.</p>
<ol><li>On <code>ids</code>: <code>cat /var/log/suricata/fast.log</code>. Who has scanned?</li><li>Wait a minute, and look in the packet list for connections that come back regularly. The filter <code>tcp.flags.syn == 1 &amp;&amp; ip.dst == 203.0.113.99</code> helps.</li><li>Write a rule of your own in <code>/etc/suricata/rules/local.rules</code> that reports every connection to 203.0.113.99. Check it with <code>sudo suricata -T -c /etc/suricata/suricata.yaml</code>, then <code>sudo systemctl restart suricata</code></li><li>Pull the plug: switch off the port of the infected computer on sw1 (<code>shutdown</code>).</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,16 ip=10.0.0.10/24 gw=10.0.0.1 label="10.0.0.10"
laptop ben 9,46 ip=10.0.0.11/24 gw=10.0.0.1 label="10.0.0.11"
laptop cleo 9,76 ip=10.0.0.12/24 gw=10.0.0.1 label="10.0.0.12"
printer print 36,86 ip=10.0.0.40/24 gw=10.0.0.1 label="10.0.0.40"
switch sw1 42,42 label=sw1
server ids 64,84 ip=10.0.0.9/24 label="ids, the watcher"
router r1 68,34 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label=r1
server web 92,16 ip=203.0.113.50/24 gw=203.0.113.2 label="203.0.113.50"
plain hub 82,46 label=" "
server odd 92,76 ip=203.0.113.99/24 gw=203.0.113.2 label="203.0.113.99"
anna -- sw1:g0/1
ben -- sw1:g0/2
cleo -- sw1:g0/3
print -- sw1:g0/4
ids -- sw1:g0/6
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- hub
hub -- web
hub -- odd
config sw1
 monitor session 1 source interface GigabitEthernet0/8
 monitor session 1 destination interface GigabitEthernet0/6
end`,
      more: {anna:{serve:{cron:{jobs:[{at:4,every:31,cmd:'curl -s http://203.0.113.50/'}]}}},
ben:{serve:{cron:{jobs:[{at:9,every:47,cmd:'curl -s http://203.0.113.50/shop'}]}}},
cleo:{serve:{cron:{jobs:[{at:40,every:15,cmd:'curl -s http://203.0.113.99/ping'},{at:46,cmd:'nmap 10.0.0.1'}]}}},
ids:{files:{'/etc/suricata/rules/local.rules':'alert tcp any any -> any any (msg:"Port scan"; flags:S; threshold:type both, track by_src, count 20, seconds 10; sid:1000001; rev:1;)\n'},serve:{suricata:true}},
web:{serve:{http:{pages:{'/':'News of the day\n','/shop':'Shop\n'}}}},
odd:{serve:{http:{pages:{'/ping':'wait\n'}}}}},
      open: 'ids',
      h: 290,
      cap: 'ids',
      warm: 60000,
      goals: [
      { t: 'You have read the alarm', f: function (n, h) { return (h.saw('ids', /Port scan/)); } },
      { t: 'Your own rule reports visits to 203.0.113.99', f: function (n, h) { return ((h.dev('ids').files['/var/log/suricata/fast.log'] || '').split('\n').some(function (l) { return /-> 203\.0\.113\.99/.test(l) && !/1:1000001:/.test(l); })); } },
      { t: 'Only the infected computer is cut off', f: function (n, h) { return (h.dev('sw1').ports[2].on === false && h.dev('sw1').ports[0].on !== false && h.dev('sw1').ports[1].on !== false); } }
    ],
      ask: [
      { q: 'What gave the infected computer away, besides the scan?', options: [['It has a high IP address', '10.0.0.12 is quite normal.'], ['It visits web pages', 'The others do that, too.'], ['Every 15 seconds, it calls the same address, with exactly the same request', 'People aren\'t that regular. This is how malware asks for new orders.']], answer: 2 },
      { q: 'You have found it. What do you do first?', options: [['Wait to see what happens', 'Every minute, it can infect another one.'], ['Reinstall it at once', 'Then all traces are gone, and you will never know how it began.'], ['Cut it off from the network, but leave it on', 'The spreading stops, and the traces in the memory stay. Then tell the people responsible.']], answer: 2 }
    ],
      hint: 'A rule on one line: <code>alert tcp any any -&gt; 203.0.113.99 any (msg:"Known bad address"; flags:S; sid:1000010; rev:1;)</code><br>On sw1: <code>enable</code>, <code>configure terminal</code>, <code>interface g0/3</code>, <code>shutdown</code>. But only after your rule has reported something.',
      solfiles: {
      'ids:/etc/suricata/rules/local.rules': `alert tcp any any -> any any (msg:"Port scan"; flags:S; threshold:type both, track by_src, count 20, seconds 10; sid:1000001; rev:1;)
alert tcp any any -> 203.0.113.99 any (msg:"Known bad address"; flags:S; sid:1000010; rev:1;)
`
    },
      solution: `@ids
cat /var/log/suricata/fast.log
@write ids:/etc/suricata/rules/local.rules
@ids
sudo suricata -T -c /etc/suricata/suricata.yaml
sudo systemctl restart suricata
@wait 35
@ids
cat /var/log/suricata/fast.log
@sw1
enable
configure terminal
interface g0/3
shutdown
end`
    },
    {
      id: 'watching-2',
      title: 'Every night at two',
      instructions: `<p>The backup server sends 300 GB to the second building every night at 2. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Cut the server off', why: 'Then tomorrow there is no backup.' },
      { text: 'Read all the packets', why: '300 GB a night, and they are encrypted.' },
      { text: 'Nothing. It is planned', why: 'Write it down, so that nobody is woken by it.' }
    ],
      answer: 2
    },
    {
      id: 'watching-3',
      title: 'A visitor in the trap',
      instructions: `<p>The decoy <code>backup-old</code> gets an SSH login attempt from the receptionist's computer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Have a look next week', why: 'In a week, the attacker knows the whole network.' },
      { text: 'Cut it off and look closely', why: 'The computer was probably taken over. The person usually knows nothing about it.' },
      { text: 'Everyday life', why: 'Nobody has a reason to go there.' }
    ],
      answer: 1
    },
    {
      id: 'watching-4',
      title: 'Strange names',
      instructions: `<p>A laptop makes 4,000 DNS questions in ten minutes, for names such as <code>a8f2c1.data.example</code>.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The DNS server is broken', why: 'Then the same question would be repeated.' },
      { text: 'It is opening many web pages', why: 'Then the names would look like names.' },
      { text: 'Data may be flowing out inside the names', why: 'This is called DNS tunnelling. Most firewalls let DNS through.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the difference between IDS and IPS?', options: ['An IDS is newer', 'An IPS only reads logs', 'An IDS reports, an IPS stands in the line and can also block', 'There is none'], answer: 2, explain: 'That also means: if an IPS makes a mistake, it blocks honest people.' },
    { q: 'Why is an alarm of a decoy so valuable?', options: ['Because nobody honest has a reason to go there', 'Because it is the fastest computer', 'Because it blocks attackers', 'Because it is encrypted'], answer: 0, explain: 'Almost no false alarms. That is rare.' },
    { q: 'A computer contacts the same foreign address every 60 seconds, also at night. What do you suspect?', options: ['A broken network card', 'Too much Wi-Fi', 'A routing loop', 'Malware asking for orders'], answer: 3, explain: 'It is called beaconing. It can also be a harmless update program, so look closely.' },
    { q: 'Why should logs be sent to another computer at once?', options: ['To save disk space', 'Because an attacker deletes or changes the log on a machine that they have taken over', 'Because logs are secret', 'Because it makes the server faster'], answer: 1, explain: 'What is already somewhere else can\'t be deleted any more.' }
  ],
  project:
  {
    id: 'watching-p',
    title: 'Set a trap',
    instructions: `<p>Tom has set up a decoy: <code>backup-old</code>, 10.0.0.66, at port g0/5. Nobody needs it. Now the watcher has to see it.</p>
<ol><li>On sw1: copy the traffic of the ports g0/5 and g0/8 to g0/6, with <code>monitor session 1</code>.</li><li>On <code>ids</code>: one rule that reports every connection to 10.0.0.66, and one that reports every connection to port 23, wherever it goes.</li><li>Check the rules, restart Suricata, and wait a minute.</li><li>Who falls into the trap? Switch off that port.</li></ol>`,
    kind: 'net',
    net: `laptop anna 9,16 ip=10.0.0.10/24 gw=10.0.0.1 label="10.0.0.10"
laptop ben 9,46 ip=10.0.0.11/24 gw=10.0.0.1 label="10.0.0.11"
laptop cleo 9,68 ip=10.0.0.12/24 gw=10.0.0.1 label="10.0.0.12"
printer print 36,86 ip=10.0.0.40/24 gw=10.0.0.1 label="10.0.0.40"
switch sw1 42,42 label=sw1
server ids 64,84 ip=10.0.0.9/24 label="ids, the watcher"
router r1 68,34 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label=r1
server web 92,16 ip=203.0.113.50/24 gw=203.0.113.2 label="203.0.113.50"
plain hub 82,46 label=" "
server decoy 9,90 ip=10.0.0.66/24 label="backup-old"
server odd 92,76 ip=203.0.113.99/24 gw=203.0.113.2 label="203.0.113.99"
anna -- sw1:g0/1
ben -- sw1:g0/2
cleo -- sw1:g0/3
print -- sw1:g0/4
ids -- sw1:g0/6
decoy -- sw1:g0/5
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- hub
hub -- web
hub -- odd
config sw1
 hostname sw1
end`,
    more: {decoy:{serve:{ssh:{users:{root:'x'}},http:{pages:{'/':'Backup 2019\n'}}}},
anna:{serve:{cron:{jobs:[{at:4,every:31,cmd:'curl -s http://203.0.113.50/'}]}}},
ben:{serve:{cron:{jobs:[{at:50,every:20,cmd:'nmap -Pn -p 22,80 10.0.0.66'},{at:58,every:25,cmd:'nmap -Pn -p 23 203.0.113.99'}]}}},
cleo:{serve:{cron:{jobs:[{at:9,every:47,cmd:'curl -s http://203.0.113.50/shop'}]}}},
ids:{files:{'/etc/suricata/rules/local.rules':'# your rules\n'},serve:{suricata:true}},
web:{serve:{http:{pages:{'/':'News of the day\n','/shop':'Shop\n'}}}},
odd:{serve:{http:{pages:{'/ping':'wait\n'}}}}},
    open: 'sw1',
    h: 300,
    cap: 'ids',
    warm: 45000,
    goals: [
    { t: 'The switch copies both ports to the watcher', f: function (n, h) { return ((function () { var t = h.show('sw1', 'show monitor'); return /Both +: .*Gi0\/5/.test(t) && /Both +: .*Gi0\/8/.test(t) && /Destination Ports +: Gi0\/6/.test(t); })()); } },
    { t: 'A visit to the decoy is reported', f: function (n, h) { return (/-> 10\.0\.0\.66:/.test(h.dev('ids').files['/var/log/suricata/fast.log'] || '')); } },
    { t: 'Telnet is reported', f: function (n, h) { return (/-> 203\.0\.113\.99:23/.test(h.dev('ids').files['/var/log/suricata/fast.log'] || '')); } },
    { t: 'The infected computer is cut off, the others work', f: function (n, h) { return (h.dev('sw1').ports[1].on === false && h.web('anna', 'http://203.0.113.50/').status === 200 && h.web('cleo', 'http://203.0.113.50/').status === 200); } }
  ],
    hint: '<code>monitor session 1 source interface g0/5</code>, the same with g0/8, then <code>monitor session 1 destination interface g0/6</code><br><code>alert tcp any any -&gt; 10.0.0.66 any (msg:"Decoy visited"; flags:S; sid:1000001; rev:1;)</code>',
    solfiles: {
    'ids:/etc/suricata/rules/local.rules': `alert tcp any any -> 10.0.0.66 any (msg:"Decoy visited"; flags:S; sid:1000001; rev:1;)
alert tcp any any -> any 23 (msg:"Telnet used"; flags:S; sid:1000002; rev:1;)
`
  },
    solution: `@sw1
enable
configure terminal
monitor session 1 source interface g0/5
monitor session 1 source interface g0/8
monitor session 1 destination interface g0/6
end
@write ids:/etc/suricata/rules/local.rules
@ids
sudo suricata -T -c /etc/suricata/suricata.yaml
sudo systemctl restart suricata
@wait 60
@ids
cat /var/log/suricata/fast.log
@sw1
configure terminal
interface g0/2
shutdown
end
show monitor`
  }
});

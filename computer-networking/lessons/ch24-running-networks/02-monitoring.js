window.LESSONS.push({
  id: 'monitoring',
  title: 'Monitoring: SNMP, syslog, NetFlow',
  summary: 'How a network tells you that something is wrong before the phone rings.',
  sections: [
    {
      heading: 'Who notices first?',
      html: `
<p>At nine in the morning, the shop is slow. Lena calls Anna, Anna calls Tom, and Tom begins to look. In the switch he finds a message from half past two in the night: a cable has failed, since then everything has been running over the slow spare line. The network knew it for six hours. It just didn't tell anybody.</p>
<p><b>Monitoring</b> means: a computer looks after the network day and night, keeps the numbers, and calls when something is unusual. It has four sources, and each of them answers a different question.</p>
`
    },
    {
      heading: 'SNMP: asking for numbers',
      html: `
<p>Every managed device keeps counters: bytes per port, errors, uptime, temperature. With <b>SNMP</b> (*Simple Network Management Protocol*) a station asks for them, usually once a minute, over UDP port 161.</p>
<p>Every value has a number in a huge tree, its <b>OID</b>, for example <code>1.3.6.1.2.1.31.1.1.1.6.3</code>. Nobody remembers that. A <b>MIB</b> is the dictionary which turns it into <code>ifHCInOctets.3</code>: bytes received at port no. 3.</p>
<p>The counters only ever go up. To get a speed, the station asks twice and calculates: difference in bytes, times 8, divided by the seconds in between.</p>
<p>The other direction exists as well: with a <b>trap</b> (UDP 162) a device reports by itself that a port has failed, without waiting to be asked.</p>
`,
      examples: [
        { caption: 'Ask one value, or a whole branch', noRun: true, lang: 'bash', code: `snmpget -v2c -c birch-look 10.20.0.11 sysName.0
snmpwalk -v2c -c birch-look 10.20.0.11 ifOperStatus` }
      ],
      tip: 'Version 2c is protected by one word, the <b>community</b>, and it travels in the open. Never leave it at <code>public</code>, only allow reading (<code>ro</code>), and only from the monitoring station. <b>Version 3</b> has user names, checks and encryption.'
    },
    {
      heading: 'Syslog: the diary of the devices',
      html: `
<p>A device writes a line about everything that happens. With <code>logging host</code> it sends each line to a server as well, over UDP port 514. That matters: after a power cut, the diary in the device is empty, and an attacker would tear out the pages that mention them.</p>
<p>Every line has a level from 0 to 7. <b>The smaller the number, the worse it is.</b></p>
<p><code>logging trap warnings</code> means: send level 4 <b>and everything worse</b>. If you send everything down to level 7, you drown. If you only send 0 to 2, you miss the broken cable, which is a 3.</p>
`
    },
    {
      heading: 'NetFlow: who talks with whom',
      html: `
<p>SNMP says: the line is full. But who fills it? For that, a router counts <b>flows</b>: all packets with the same sender, receiver, protocol and ports are one flow. When it is over, or every minute, the router sends a summary to a collector: from, to, how many packets, how many bytes.</p>
<p>It works like the bill of a phone company: who called whom and for how long, but not what was said. The old name is <b>NetFlow</b> (version 9), the open standard is <b>IPFIX</b>. <b>sFlow</b> does something similar with samples: it takes, say, every 2,000th packet.</p>
`
    },
    {
      heading: 'Streaming telemetry: no more asking',
      html: `
<p>Asking every minute has a gap: a line that is full for five seconds looks harmless in the average of a minute. In large networks, the devices therefore send their numbers by themselves, every few seconds, as structured data. You subscribe to what you want to know:</p>
<p>The numbers then go into a time series database such as Prometheus, and from there into dashboards. The <a href="../devops/index.html#/lesson/why-observe">DevOps course</a> shows that side of it.</p>
`,
      examples: [
        { caption: 'A subscription with gNMI, in words', noRun: true, lang: 'text', code: `subscribe to  /interfaces/interface/state/counters
from          spine1, spine2
every         5 seconds
also at once  /interfaces/interface/state/oper-status when it changes` }
      ]
    },
    {
      heading: 'A good alarm',
      html: `
<p>If the telephone rings forty times a night, nobody picks it up the forty-first time. An alarm is good if three things are true: somebody has to do something <b>now</b>, the message says <b>what</b>, and it comes <b>once</b>. Everything else belongs on the dashboard or into the weekly report.</p>
`
    }
  ],
  exercises: [
    {
      id: 'monitoring-1',
      title: 'A watchful eye',
      instructions: `<p>The station <code>mon</code> runs a small monitoring program. Look at the tab <b>Monitoring</b>: two devices don't answer, because nobody has told them to.</p>
<ol><li>On <code>r1</code> and on <code>sw1</code>: allow reading with the community <code>birch-look</code>, and send the log to <code>10.20.0.5</code>.</li><li>When all three are green, pull out the cable between <code>sw1</code> and <code>sw2</code>, or switch a port off, and watch what the station says. Afterwards, repair it.</li></ol>`,
      kind: 'net',
      net: `server mon 12,30 ip=10.20.0.5/24 gw=10.20.0.1 label="mon (monitoring)"
router r1 45,12 label="r1"
switch sw1 45,50 label="sw1"
switch sw2 82,38 label="sw2"
laptop anna 12,75 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
laptop ben 82,78 ip=10.20.0.120/24 gw=10.20.0.1 label="Ben"
mon -- sw1:g0/1
anna -- sw1:g0/2
sw1:g0/8 -- r1:g0/0
sw1:g0/7 -- sw2:g0/8
sw2:g0/1 -- ben
config r1
 hostname r1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface g0/0
  ip address 10.20.0.1 255.255.255.0
  description Office
end
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.11 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
 interface g0/7
  description Cable to sw2
 interface g0/8
  description Router
end
config sw2
 hostname sw2
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.12 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
 snmp-server community birch-look ro
 logging host 10.20.0.5
 logging trap 5
end`,
      more: {mon:{serve:{desk:true,syslog:true},files:{'/etc/desk/devices.txt':'# NAME  ADDRESS     COMMUNITY\nr1      10.20.0.1   birch-look\nsw1     10.20.0.11  birch-look\nsw2     10.20.0.12  birch-look\n'},hosts:{r1:'10.20.0.1',sw1:'10.20.0.11',sw2:'10.20.0.12'}}},
      open: 'mon',
      tab: 'desk',
      h: 290,
      cap: 'mon',
      tools: {"cable":true},
      goals: [
      { t: 'The station gets answers from r1', f: function (n, h) { return (h.dev('mon').desk.rows.r1 && h.dev('mon').desk.rows.r1.up); } },
      { t: '... and from sw1', f: function (n, h) { return (h.dev('mon').desk.rows.sw1 && h.dev('mon').desk.rows.sw1.up); } },
      { t: 'r1 and sw1 send their log', f: function (n, h) { return ((h.cfg('r1').log || {hosts:[]}).hosts.includes('10.20.0.5') && (h.cfg('sw1').log || {hosts:[]}).hosts.includes('10.20.0.5')); } },
      { t: 'The station has reported a broken connection', f: function (n, h) { return (h.dev('mon').desk.alarms.some(function (a) { return / Gi\S+ .*is down$/.test(a.text); })); } },
      { t: '... and it is repaired again', f: function (n, h) { return (h.dev('mon').desk.alarms.some(function (a) { return / Gi\S+ .*is down$/.test(a.text) && a.end; }) && !h.dev('mon').desk.alarms.some(function (a) { return !a.end; })); } }
    ],
      ask: [
      { q: 'Pull the cable, and look at the log. There are lines with <code>%LINK-3-UPDOWN</code>. What does the 3 mean?', options: [['Port number 3', 'The port is named in the text.'], ['Level 3, "error": serious, but the device works on', 'The scheme is always %WHERE-LEVEL-WHAT.'], ['The third message today', 'Messages aren\'t counted here.']], answer: 1 }
    ],
      hint: '<code>configure terminal</code>, then <code>snmp-server community birch-look ro</code> and <code>logging host 10.20.0.5</code>.<br>The station asks every 10 seconds. An alarm comes with the next round.',
      solution: `@r1
enable
configure terminal
snmp-server community birch-look ro
logging host 10.20.0.5
end
@sw1
enable
configure terminal
snmp-server community birch-look ro
logging host 10.20.0.5
end
@wait 25
@mon
snmpwalk -v2c -c birch-look 10.20.0.11 ifOperStatus
@sw1
configure terminal
interface g0/7
shutdown
@wait 25
@sw1
no shutdown
end
@wait 70
@mon
cat /var/log/network.log`
    },
    {
      id: 'monitoring-2',
      title: 'Who fills the line?',
      instructions: `<p>The line to the internet is full, and SNMP only says *that* it is. Let the router count the flows of the office:</p>
<ul><li>An exporter <code>TO-MON</code> with the destination <code>10.20.0.5</code> and <code>transport udp 9995</code></li><li>A monitor <code>SEEN</code> with this exporter and <code>record netflow ipv4 original-input</code></li><li>On <code>g0/0</code>: <code>ip flow monitor SEEN input</code></li></ul>
<p>Then wait a minute and a half (button <b>+30 s</b>) and ask on <code>mon</code> for the largest senders: <code>nfdump -R /var/cache/nfdump -s srcip/bytes</code></p>`,
      kind: 'net',
      net: `server mon 14,15 ip=10.20.0.5/24 gw=10.20.0.1 label="mon (collector)"
switch sw1 40,45 label="sw1"
router r1 62,45 label="r1"
server cloud 92,14 ip=198.51.100.90/24 gw=198.51.100.1 label="Storage service"
server web 92,76 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
plain net1 78,45 label="Provider"
laptop anna 14,45 ip=10.20.0.100/24 gw=10.20.0.1 label="Anna"
server nas 14,78 ip=10.20.0.30/24 gw=10.20.0.1 label="10.20.0.30"
laptop ben 40,80 ip=10.20.0.120/24 gw=10.20.0.1 label="Ben"
mon -- sw1:g0/1
anna -- sw1:g0/2
nas -- sw1:g0/3
ben -- sw1:g0/4
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- net1
cloud -- net1
web -- net1
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.11 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
end
config r1
 hostname r1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface g0/0
  ip address 10.20.0.1 255.255.255.0
 interface g0/1
  ip address 198.51.100.1 255.255.255.0
end`,
      more: {mon:{serve:{netflow:true}},web:{serve:{http:{pages:{'/':'<h1>News</h1>\n'}}}},cloud:{serve:{slow:{port:443,rate:900000}}},
nas:{files:{'copy.py':'# copies the pictures of the workshop to a storage service in the internet\nimport socket, time\ns = socket.create_connection(("198.51.100.90", 443))\nwhile True:\n    s.sendall(b"x" * 6000)\n    time.sleep(0.25)\n'}}},
      open: 'r1',
      h: 320,
      play: `@nas
python3 copy.py &
@anna
curl -s http://198.51.100.80/`,
      goals: [
      { t: 'The router counts what comes in from the office', f: function (n, h) { return ((function (f) { return !!f && Object.keys(h.dev('r1').cfg.if).some(function (k) { var m = f.mon[h.dev('r1').cfg.if[k].flow]; return k === 'GigabitEthernet0/0' && m && m.rec && f.exp[m.exp] && f.exp[m.exp].ip === '10.20.0.5' && f.exp[m.exp].port === 9995; }); })(h.cfg('r1').flow)); } },
      { t: 'Summaries have arrived at the collector', f: function (n, h) { return ((h.dev('mon').flows || []).some(function (f) { return f.src === '10.20.0.30'; })); } },
      { t: 'You have asked for the largest senders', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'mon' && /nfdump.*-s/.test(l.line) && /10\.20\.0\.30/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Who fills the line, and with what?', options: [['10.20.0.30, with one connection to port 443 of the storage service', 'Somebody has started a copy at the busiest time. At night, nobody would mind.'], ['That can\'t be known, because the contents are encrypted', 'Flows don\'t look at contents. Sender, receiver and amount are enough here.'], ['Anna, with web pages', 'She has opened one page, that is a few hundred bytes.'], ['The web server, because it is so popular', 'Only what comes in at g0/0 is counted, and there is hardly any traffic to it.']], answer: 0 }
    ],
      hint: '<code>flow exporter TO-MON</code>, <code>destination 10.20.0.5</code>, <code>transport udp 9995</code><br><code>flow monitor SEEN</code>, <code>exporter TO-MON</code>, <code>record netflow ipv4 original-input</code>, then <code>interface g0/0</code>.<br>A flow that goes on and on is reported once a minute.',
      solution: `@r1
enable
configure terminal
flow exporter TO-MON
destination 10.20.0.5
transport udp 9995
flow monitor SEEN
exporter TO-MON
record netflow ipv4 original-input
interface g0/0
ip flow monitor SEEN input
end
@anna
curl -s http://198.51.100.80/
@wait 35
@r1
show flow monitor SEEN cache
@wait 50
@mon
nfdump -R /var/cache/nfdump -s srcip/bytes
nfdump -R /var/cache/nfdump 'src ip 10.20.0.30'`
    }
  ],
  quiz: [
    { q: 'On a router you set <code>logging trap warnings</code>. Which messages are sent?', options: ['Only those of level 4', 'Levels 4 to 7', 'Levels 0 to 4', 'Only traps of SNMP'], answer: 2, explain: 'The smaller the number, the worse. What is worse than a warning is always sent too.' },
    { q: 'SNMP reports that a line is full. Which source says who is filling it?', options: ['Syslog', 'NetFlow or IPFIX', 'A trap', 'The MIB'], answer: 1, explain: 'Flows contain sender, receiver, ports and amount.' },
    { q: 'A station asks a byte counter at 10:00:00 and at 10:01:00. The difference is 75,000,000 bytes. How fast was the line in this minute on average?', options: ['75 Mbit/s', '1.25 Mbit/s', '10 Mbit/s', '600 Mbit/s'], answer: 2, explain: '75,000,000 × 8 = 600,000,000 bits, divided by 60 seconds.' },
    { q: 'What makes SNMP version 3 better than 2c?', options: ['It is faster', 'It doesn\'t need a dictionary', 'It works without IP addresses', 'It checks who is asking, and can encrypt the answers'], answer: 3, explain: 'In version 2c, the only protection is a word that everybody on the way can read.' }
  ],
  project:
  {
    id: 'monitoring-p',
    title: 'Not in the open any more',
    instructions: `<p>The router <code>r1</code> still answers everybody who knows the word <code>public</code>. Record what the station asks (the capture runs at <code>mon</code>) and look at the word in the packet. Then switch over to version 3:</p>
<ol><li>A group <code>WATCH</code> that needs encryption: <code>snmp-server group WATCH v3 priv</code></li><li>A user <code>mon</code> in this group, with SHA and the password <code>Look!Birch1</code>, and AES 128 with the password <code>Keep!Birch2</code></li><li>Test it from <code>mon</code>. Only then remove the community <code>public</code>.</li></ol>`,
    kind: 'net',
    net: `server mon 15,45 ip=10.20.0.5/24 gw=10.20.0.1 label="mon"
switch sw1 45,45 label="sw1"
router r1 82,45 label="r1"
mon -- sw1:g0/1
sw1:g0/8 -- r1:g0/0
config sw1
 hostname sw1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface vlan 1
  ip address 10.20.0.11 255.255.255.0
  no shutdown
 ip default-gateway 10.20.0.1
end
config r1
 hostname r1
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface g0/0
  ip address 10.20.0.1 255.255.255.0
 snmp-server community public ro
 snmp-server location Cupboard on the ground floor
end`,
    open: 'mon',
    h: 200,
    cap: 'mon',
    goals: [
    { t: 'You have seen the word public in a packet', f: function (n, h) { return (h.seen('snmp.community contains "public"', 'mon')); } },
    { t: 'The user mon gets an answer, with encryption', f: function (n, h) { return (/Cupboard/.test(h.py('mon', 'snmpget -v3 -l authPriv -u mon -a SHA -A Look!Birch1 -x AES -X Keep!Birch2 10.20.0.1 sysLocation.0').out)); } },
    { t: 'Without encryption, the user gets none', f: function (n, h) { return (/Cupboard/.test(h.py('mon', 'snmpget -v3 -l authPriv -u mon -a SHA -A Look!Birch1 -x AES -X Keep!Birch2 10.20.0.1 sysLocation.0').out) && !/Cupboard/.test(h.py('mon', 'snmpget -v3 -l authNoPriv -u mon -a SHA -A Look!Birch1 10.20.0.1 sysLocation.0').out)); } },
    { t: 'public no longer opens any door', f: function (n, h) { return (!/Cupboard/.test(h.py('mon', 'snmpget -v2c -c public 10.20.0.1 sysLocation.0').out)); } }
  ],
    hint: 'The first question: <code>snmpget -v2c -c public 10.20.0.1 sysLocation.0</code>. Then open the packet below.<br><code>snmp-server user mon WATCH v3 auth sha Look!Birch1 priv aes 128 Keep!Birch2</code><br>The test: <code>snmpget -v3 -l authPriv -u mon -a SHA -A Look!Birch1 -x AES -X Keep!Birch2 10.20.0.1 sysLocation.0</code>',
    solution: `@mon
snmpget -v2c -c public 10.20.0.1 sysLocation.0
@r1
enable
configure terminal
snmp-server group WATCH v3 priv
snmp-server user mon WATCH v3 auth sha Look!Birch1 priv aes 128 Keep!Birch2
end
@mon
snmpget -v3 -l authPriv -u mon -a SHA -A Look!Birch1 -x AES -X Keep!Birch2 10.20.0.1 sysLocation.0
@r1
configure terminal
no snmp-server community public
end
@mon
snmpget -v2c -c public 10.20.0.1 sysLocation.0`
  }
});

window.LESSONS.push({
  id: 'clocks',
  title: 'Clocks that agree',
  summary: 'NTP, strata and PTP, and why a wrong clock breaks things that have nothing to do with time.',
  sections: [
    {
      heading: 'Every clock drifts',
      html: `
<p>A cheap crystal in a computer is wrong by about 20 to 50 millionths. That is 2 to 4 seconds a day, and more when it gets warm. Without help, two computers never agree for long.</p>
<ul><li><b>Certificates</b> are only valid between two dates. A wrong year means that no website opens.</li><li><b>Logs</b> of several devices can only be compared if their clocks agree.</li><li><b>Login systems</b> such as Kerberos refuse after a difference of 5 minutes, and the six digits of your app after about 30 seconds.</li></ul>
`
    },
    {
      heading: 'NTP and its strata',
      html: `
<p>The <b>Network Time Protocol</b> asks over UDP port 123. A server with its own receiver for satellites, or with an atomic clock, is <b>stratum 1</b>. Whoever asks it is stratum 2, and so on. 16 means "my clock isn't set".</p>
<p>The answer needs time to travel. So four times are written down: question sent (T1), arrived (T2), answer sent (T3), arrived (T4). From these, the client works out how long the way took and how wrong its clock is.</p>
`
    },
    {
      heading: 'Jump or creep',
      html: `
<p>If the clock is only a little wrong, it runs slightly faster or slower until it fits. In this way, time never runs backwards. If it is very wrong at the start, it jumps once. On Linux, <code>chrony</code> does this work.</p>
<p>Give at least <b>three</b> sources, better four. With two that disagree, nobody knows which one is right.</p>
`,
      examples: [
        { caption: '/etc/chrony/chrony.conf', noRun: true, lang: 'ini', code: `server time1.birch.example iburst
server time2.birch.example iburst
server time3.birch.example iburst
# jump only at the start, if it is more than one second wrong
makestep 1 3
# who may ask me
allow 10.0.0.0/8` }
      ],
      tip: 'Plain NTP isn\'t protected: anybody on the way can send a false time. <b>NTS</b> adds keys from TLS, and chrony can do it with the word <code>nts</code> behind the server. For machines, audio studios and exchanges, NTP isn\'t exact enough. There, <b>PTP</b> (Precision Time Protocol) lets the network cards and switches stamp the packets themselves, and reaches less than a millionth of a second.'
    }
  ],
  exercises: [
    {
      id: 'clocks-1',
      title: 'No website opens',
      instructions: `<p>Anna's laptop was in the cupboard for a long time. Now every secure website shows an error.</p>
<ol><li><code>curl https://shop.birch.example/</code>. What exactly does it complain about?</li><li>Look at the clock: <code>date</code> and <code>timedatectl</code></li><li>In <code>/etc/chrony/chrony.conf</code>, there is no source yet. Add <code>server 192.0.2.10 iburst</code>, then <code>sudo systemctl restart chrony</code>.</li><li>After a few seconds: <code>chronyc sources</code>, <code>date</code>, and the website once more.</li></ol>`,
      kind: 'net',
      files: {
      'anna:/etc/chrony/chrony.conf': `# Where the time comes from
makestep 1 3
`
    },
      net: `server gps 9,16 ip=192.0.2.10/24 gw=192.0.2.1 label="time1, own receiver"
server t2 9,48 ip=192.0.2.11/24 gw=192.0.2.1 label="time2"
server t3 9,80 ip=192.0.2.12/24 gw=192.0.2.1 label="time3"
switch sx 30,48 label=Switch
router r1 51,48 g0/0=192.0.2.1/24 g0/1=10.0.0.1/24 label=r1
switch sw1 71,48 label=sw1
server srv 92,20 ip=10.0.0.5/24 gw=10.0.0.1 dns=192.0.2.10 label="Time server"
laptop anna 92,76 ip=10.0.0.10/24 gw=10.0.0.1 dns=192.0.2.10 label=Anna
gps -- sx
t2 -- sx
t3 -- sx
sx -- r1:g0/0 ms=12
r1:g0/1 -- sw1
sw1 -- srv
sw1 -- anna
config sw1
interface vlan 1
 ip address 10.0.0.2 255.255.255.0
 no shutdown
ip default-gateway 10.0.0.1
end`,
      more: {gps:{serve:{ntp:{stratum:1,allow:true},dns:{zones:{'birch.example':'shop 300 A 192.0.2.11\n'}}}},t2:{label:'Shop server',serve:{https:{cert:{names:['shop.birch.example']},pages:{'/':'<h1>Birch & Co. shop</h1>\n'}}}},t3:{serve:{ntp:{stratum:1,allow:true}}},anna:{skew:-220752000000,serve:{ntp:{servers:[]}}}},
      open: 'anna',
      h: 290,
      cap: 'anna',
      goals: [
      { t: 'You saw the error', f: function (n, h) { return (h.saw('anna', /certificate/i) && h.ran('anna', /curl/)); } },
      { t: 'The clock is right again', f: function (n, h) { return (Math.abs(h.dev('anna').skew) < 100 && h.ran('anna', /restart chrony/)); } },
      { t: 'The website opens', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /curl/.test(l.line) && /Birch & Co\. shop/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Why does a wrong date stop a website?', options: [['DNS answers wrongly', 'The name was found, otherwise the TLS handshake wouldn\'t have begun.'], ['The server refuses old computers', 'The server knows nothing about Anna\'s clock.'], ['For the laptop, the certificate isn\'t valid yet', 'In its opinion, it is still 2020. The certificate is only valid from a later date.']], answer: 2 }
    ],
      hint: 'Restart chrony after every change to its file.',
      solfiles: {
      'anna:/etc/chrony/chrony.conf': `# Where the time comes from
server 192.0.2.10 iburst
makestep 1 3
`
    },
      solution: `@anna
curl https://shop.birch.example/
date
timedatectl
@write anna:/etc/chrony/chrony.conf
sudo systemctl restart chrony
@wait 5
chronyc sources
date
curl https://shop.birch.example/`
    },
    {
      id: 'clocks-2',
      title: 'How exact must the clock be?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Seconds to minutes', 'Milliseconds', 'Microseconds and less'],
      items: [
      { text: 'Check a certificate', bucket: 'Seconds to minutes', why: '' },
      { text: 'Kerberos login', bucket: 'Seconds to minutes', why: '' },
      { text: 'Compare the logs of several servers', bucket: 'Milliseconds', why: '' },
      { text: 'Order the entries of a distributed database', bucket: 'Milliseconds', why: '' },
      { text: 'Machines that work hand in hand', bucket: 'Microseconds and less', why: '' },
      { text: 'The stations of a mobile network', bucket: 'Microseconds and less', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does stratum 3 mean?', options: ['Three seconds wrong', 'Three servers agree', 'Two steps away from a server with its own exact clock', 'The third attempt'], answer: 2, explain: 'Stratum 1 has the clock itself, 2 asks it, 3 asks stratum 2.' },
    { q: 'Why at least three sources?', options: ['So that a wrong one is outvoted', 'So that it goes faster', 'Because NTP uses three packets', 'Because each one only answers once an hour'], answer: 0, explain: 'With two different answers, you don\'t know which one is right.' },
    { q: 'A clock is 40 ms ahead. What does chrony do while running?', options: ['It jumps back by 40 ms', 'It lets the clock run a little slower until it fits', 'Nothing, 40 ms don\'t matter', 'It restarts the computer'], answer: 1, explain: 'So no time comes twice. Programs and databases rely on that.' },
    { q: 'When does NTP work out a wrong time although all clocks are right?', options: ['When the way is long', 'When the server is stratum 2', 'When more than ten clients ask', 'When the way there takes longer than the way back'], answer: 3, explain: 'It assumes that both directions take equally long. Half the difference becomes the error.' }
  ],
  project:
  {
    id: 'clocks-p',
    title: 'One of three lies',
    instructions: `<p>The office gets its own time server, <code>srv</code>, which asks three sources outside. Then router <code>r1</code> and switch <code>sw1</code> should follow it, so that the logs finally fit together.</p>
<ol><li>On <code>srv</code>: <code>chronyc sources</code>. Which source is marked with <code>x</code>, and by how much is it wrong?</li><li><code>srv</code> doesn't answer anybody yet. Add <code>allow 10.0.0.0/24</code> to its <code>/etc/chrony/chrony.conf</code>, and restart it.</li><li>On <code>r1</code> and <code>sw1</code>: <code>ntp server 10.0.0.5</code></li><li>After a minute: <code>show ntp status</code> and <code>show clock</code> on both.</li></ol>`,
    kind: 'net',
    files: {
    'srv:/etc/chrony/chrony.conf': `server 192.0.2.10 iburst
server 192.0.2.11 iburst
server 192.0.2.12 iburst
makestep 1 3
`
  },
    net: `server gps 9,16 ip=192.0.2.10/24 gw=192.0.2.1 label="time1, own receiver"
server t2 9,48 ip=192.0.2.11/24 gw=192.0.2.1 label="time2"
server t3 9,80 ip=192.0.2.12/24 gw=192.0.2.1 label="time3"
switch sx 30,48 label=Switch
router r1 51,48 g0/0=192.0.2.1/24 g0/1=10.0.0.1/24 label=r1
switch sw1 71,48 label=sw1
server srv 92,20 ip=10.0.0.5/24 gw=10.0.0.1 dns=192.0.2.10 label="Time server"
laptop anna 92,76 ip=10.0.0.10/24 gw=10.0.0.1 dns=192.0.2.10 label=Anna
gps -- sx
t2 -- sx
t3 -- sx
sx -- r1:g0/0 ms=12
r1:g0/1 -- sw1
sw1 -- srv
sw1 -- anna
config sw1
interface vlan 1
 ip address 10.0.0.2 255.255.255.0
 no shutdown
ip default-gateway 10.0.0.1
end`,
    more: {gps:{serve:{ntp:{stratum:1,allow:true}}},t2:{skew:95000,serve:{ntp:{stratum:1,allow:true}}},t3:{serve:{ntp:{stratum:1,allow:true}}},srv:{skew:-4000,serve:{ntp:{}}},r1:{skew:-1860000},sw1:{skew:742000}},
    open: 'srv',
    h: 290,
    cap: false,
    goals: [
    { t: 'You found the liar', f: function (n, h) { return (h.saw('srv', /\^x 192\.0\.2\.11/)); } },
    { t: 'The router follows the office time', f: function (n, h) { return (!!h.dev('r1').ntp && h.dev('r1').ntp.synced && Math.abs(h.dev('r1').skew) < 200); } },
    { t: 'The switch as well', f: function (n, h) { return (!!h.dev('sw1').ntp && h.dev('sw1').ntp.synced && Math.abs(h.dev('sw1').skew) < 200); } }
  ],
    ask: [
    { q: 'How does srv know which of the three is wrong?', options: [['By the shortest way', 'A liar can stand very close.'], ['By the stratum', 'All three say that they are stratum 1.'], ['Two agree, and the third doesn\'t', 'The largest group that agrees wins. With only two sources, that wouldn\'t be possible.']], answer: 2 },
    { q: 'Which stratum does r1 have in the end?', options: [['2', 'That is srv, which asks a stratum 1 server.'], ['3', 'One step more than its source.'], ['1', 'Only a server with its own receiver has that.']], answer: 1 }
  ],
    hint: 'A star in front of the time in <code>show clock</code> means: this clock isn\'t trusted.',
    solfiles: {
    'srv:/etc/chrony/chrony.conf': `server 192.0.2.10 iburst
server 192.0.2.11 iburst
server 192.0.2.12 iburst
makestep 1 3
allow 10.0.0.0/24
`
  },
    solution: `@srv
chronyc sources
@write srv:/etc/chrony/chrony.conf
sudo systemctl restart chrony
@wait 10
@r1
conf t
ntp server 10.0.0.5
end
@sw1
conf t
ntp server 10.0.0.5
end
@wait 60
show ntp status
show clock
@r1
show ntp status
show clock`
  }
});

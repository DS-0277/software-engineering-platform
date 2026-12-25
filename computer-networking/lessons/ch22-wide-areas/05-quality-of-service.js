window.LESSONS.push({
  id: 'quality-of-service',
  title: 'Quality of service',
  summary: 'Marking, queues, shaping and policing: who goes first when the line is full.',
  sections: [
    {
      heading: 'The bottleneck',
      html: `
<p>The branch hangs on a 2 Mbit/s line. As soon as the file server sends its backup, calls start to stutter. More bandwidth would help, but there will always be a place where more arrives than fits. There a <b>queue</b> forms, and there somebody has to decide.</p>
<p>Different programs suffer in different ways:</p>
<div class="tbl"><table><tr><th>Traffic</th><th>Needs little</th><th>Hates</th><th>Doesn't mind</th></tr><tr><td>Phone call</td><td>Bandwidth (about 100 kbit/s)</td><td>Delay above 150 ms, jitter, loss</td><td>That others wait</td></tr><tr><td>Video meeting</td><td></td><td>Loss, jitter</td><td>A second of a softer picture</td></tr><tr><td>Web page</td><td></td><td>Long waiting</td><td>Some loss, TCP repeats it</td></tr><tr><td>Backup</td><td></td><td>Nothing</td><td>Everything, as long as it is done by morning</td></tr></table></div>
<p><b>Quality of service</b> (QoS) doesn't make the line faster. It distributes the pain.</p>
`
    },
    {
      heading: 'Step 1: mark',
      html: `
<p>In every IP header, there are six bits for a grade: the <b>DSCP</b> value. The phone writes it itself, and the first switch checks it. After that, nobody on the way needs to work out again what sort of packet this is.</p>
<div class="tbl"><table><tr><th>Name</th><th>Value</th><th>Used for</th></tr><tr><td><b>EF</b></td><td>46</td><td>Voice</td></tr><tr><td><b>AF41</b></td><td>34</td><td>Video meetings</td></tr><tr><td><b>AF31</b>, <b>CS3</b></td><td>26, 24</td><td>Important programs, call set-up</td></tr><tr><td><b>0</b> (default)</td><td>0</td><td>Everything else</td></tr><tr><td><b>LE</b>, or CS1</td><td>1, 8</td><td>Less than everything else: backups, updates</td></tr></table></div>
<p>Don't believe marks from strangers. At the socket is the <b>trust boundary</b>: from an unknown laptop, all marks are reset to 0. And on the internet, almost nobody respects them.</p>
`
    },
    {
      heading: 'Step 2: queue',
      html: `
<p>At the bottleneck, there is one queue per class. The usual mixture is called <b>LLQ</b>: one queue that always goes first (<code>priority</code>), and next to it several that share the rest (<code>bandwidth</code>). The first one gets an upper limit, otherwise it could starve all the others.</p>
`
    },
    {
      heading: 'Step 3: shape or police',
      html: `
<p>Both hold traffic to a speed. The difference is what happens to the surplus:</p>
<ul><li><b>Shaping</b> lets it wait. It goes out later. Gentle, and used where one sends.</li><li><b>Policing</b> throws it away. Hard, and used where one receives, for example at the provider.</li></ul>
`,
      tip: 'A queue only forms at the narrowest place, and QoS only works where the queue is. If the narrow place belongs to the provider, shape your own router to slightly less than the contract. Then the queue moves to you, and you decide.'
    },
    {
      heading: 'On the router',
      html: `
<p></p>
`,
      examples: [
        { caption: 'Three steps: which, what, where', noRun: true, lang: 'console', code: `class-map match-any VOICE        ! which packets?
 match dscp ef
policy-map WAN                   ! what happens to them?
 class VOICE
  priority percent 20
 class class-default
  fair-queue
interface g0/1                   ! where?
 service-policy output WAN` }
      ]
    }
  ],
  exercises: [
    {
      id: 'quality-of-service-1',
      title: 'Rescue the call',
      instructions: `<p>The backup is running from <code>files</code> to the branch, and it pushes 3 Mbit/s into a 2 Mbit/s line. Let Dan call Anna and listen to how it sounds: <code>baresip -e "/dial sip:anna@10.1.0.10" -t 5</code>.</p>
<p>Then give voice the right of way on <code>r1</code>. The phones already mark their packets with <b>EF</b>.</p>`,
      kind: 'net',
      net: `laptop anna 10,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 10,76 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
plain sw1 25,49 label=" "
router r1 40,49 g0/0=10.1.0.1/24 g0/1=172.16.0.1/30 label="r1, office"
router r2 72,49 g0/0=10.2.0.1/24 g0/1=172.16.0.2/30 label="r2, branch"
laptop dan 91,22 ip=10.2.0.10/24 gw=10.2.0.1 label="Dan, branch"
server backup 91,76 ip=10.2.0.20/24 gw=10.2.0.1 label="Backup"
plain sw2 82,49 label=" "
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=10 rate=2 queue=60
r2:g0/0 -- sw2
sw2 -- dan
sw2 -- backup
config r1
 ip route 0.0.0.0 0.0.0.0 172.16.0.2
end
config r2
 ip route 0.0.0.0 0.0.0.0 172.16.0.1
end`,
      more: {dan:{serve:{phone:true}},anna:{serve:{phone:true}},backup:{serve:{iperf:true}}},
      open: 'dan',
      h: 250,
      cap: 'r2',
      play: `@files
iperf3 -c 10.2.0.20 -u -b 3M -t 900 > /dev/null &`,
      goals: [
      { t: 'You have listened to a call without rules', f: function (n, h) { return (h.saw('dan', /Verdict: (hard|small)/)); } },
      { t: 'With the backup running, Dan hears Anna clearly', f: function (n, h) { return (/Verdict: clear/.test(h.py('dan', 'baresip -e "/dial sip:anna@10.1.0.10" -t 5', { bg: [['files', 'iperf3 -c 10.2.0.20 -u -b 3M -t 30']] }).out)); } },
      { t: 'The voice class has counted packets', f: function (n, h) { return (/Class-map: \S+[^]*?[1-9]\d* packets[^]*?dscp ef/.test(n.dev('r1').cfg.if['GigabitEthernet0/1'].spOut ? (function (d) { var s = new NET.Session(d), o = ''; s.mode = 'priv'; s.exec('show policy-map interface g0/1', function (t) { o += t; }, function () {}); return o; })(n.dev('r1')) : '')); } },
      { t: 'Voice has an upper limit, so that it can\'t starve the others', f: function (n, h) { return (!/priority\s*$/m.test(h.config('r1'))); }, keep: true }
    ],
      hint: '<code>class-map match-any VOICE</code>, <code>match dscp ef</code>. Then <code>policy-map WAN</code>, <code>class VOICE</code>, <code>priority percent 20</code>.<br>The policy belongs on the outgoing interface: <code>interface g0/1</code>, <code>service-policy output WAN</code>.',
      solution: `@dan
baresip -e "/dial sip:anna@10.1.0.10" -t 5
@r1
enable
configure terminal
class-map match-any VOICE
match dscp ef
exit
policy-map WAN
class VOICE
priority percent 20
class class-default
fair-queue
exit
exit
interface g0/1
service-policy output WAN
end
@dan
baresip -e "/dial sip:anna@10.1.0.10" -t 5
@r1
show policy-map interface g0/1`
    },
    {
      id: 'quality-of-service-2',
      title: 'Which queue for whom?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Always first', 'A guaranteed share', 'What is left'],
      items: [
      { text: 'A phone call', bucket: 'Always first', why: 'Small, and useless when late.' },
      { text: 'The sound of a video meeting', bucket: 'Always first', why: 'One forgives a bad picture, not bad sound.' },
      { text: 'The till system of the shops', bucket: 'A guaranteed share', why: 'It needs little, but it has to get through.' },
      { text: 'The picture of a video meeting', bucket: 'A guaranteed share', why: 'Too large for the priority queue, too important for the rest.' },
      { text: 'Reading the news', bucket: 'What is left', why: 'Normal traffic without a promise.' },
      { text: 'The nightly backup', bucket: 'What is left', why: 'It takes everything that nobody else needs.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does QoS do on a line that is never full?', options: ['It makes it twice as fast', 'It encrypts the calls', 'Nothing noticeable: without a queue there is nothing to sort', 'It throws packets away'], answer: 2, explain: 'QoS decides who waits. If nobody waits, it does nothing.' },
    { q: 'What is the difference between shaping and policing?', options: ['Shaping lets the surplus wait, policing throws it away', 'Shaping is for Wi-Fi, policing for cables', 'Shaping marks, policing encrypts', 'There is none'], answer: 0, explain: 'The sender shapes, so that the receiver doesn\'t have to police.' },
    { q: 'Why does the priority queue need an upper limit?', options: ['Because the router would get too warm', 'Because EF only has six bits', 'Because it always goes first, and could leave nothing for the others', 'Because calls may only last an hour'], answer: 2, explain: 'If more arrives there than the limit allows while the line is full, it is dropped.' },
    { q: 'Your router sends into a 1 Gbit/s cable, but the provider only lets 50 Mbit/s through. Calls stutter despite your priority queue. What do you do?', options: ['Raise the DSCP value to 63', 'Remove the priority queue', 'Buy a faster router', 'Shape the whole traffic to a little under 50 Mbit/s, so that the queue forms at your side'], answer: 3, explain: 'QoS only works where the queue is.' }
  ],
  project:
  {
    id: 'quality-of-service-p',
    title: 'The queue in the wrong place',
    instructions: `<p>In the workshop, the same policy is already on <code>r1</code>, and calls still stutter. The line has changed: there is now a <b>provider</b> in between. The cable to it runs at 1000 Mbit/s, but the contract is for <b>2 Mbit/s</b>, and everything above that queues up at the provider, unsorted. On <code>r1</code>, there is no queue at all, so its beautiful policy has nothing to sort.</p>
<p>Move the queue to yourself. Build a second policy map, <code>SHAPE</code>, which holds everything (<code>class-default</code>) to <b>1.8 Mbit/s</b> and carries the existing <code>WAN</code> inside. Then put it on the interface instead of the old one.</p>`,
    kind: 'net',
    net: `laptop anna 10,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 10,76 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
plain sw1 25,49 label=" "
router r1 40,49 g0/0=10.1.0.1/24 g0/1=172.16.0.1/30 label="r1, office"
router isp 56,49 g0/0=172.16.0.2/30 g0/1=172.16.1.1/30 label="Provider"
router r2 72,49 g0/0=10.2.0.1/24 g0/1=172.16.1.2/30 label="r2, branch"
laptop dan 91,22 ip=10.2.0.10/24 gw=10.2.0.1 label="Dan, branch"
server backup 91,76 ip=10.2.0.20/24 gw=10.2.0.1 label="Backup"
plain sw2 82,49 label=" "
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=2
isp:g0/1 -- r2:g0/1 ms=8 rate=2 queue=60
r2:g0/0 -- sw2
sw2 -- dan
sw2 -- backup
config isp
 ip route 10.1.0.0 255.255.255.0 172.16.0.1
 ip route 10.2.0.0 255.255.255.0 172.16.1.2
end
config r1
 ip route 0.0.0.0 0.0.0.0 172.16.0.2
 class-map match-any VOICE
  match dscp ef
 policy-map WAN
  class VOICE
   priority percent 20
  class class-default
   fair-queue
 interface g0/1
  service-policy output WAN
end
config r2
 ip route 0.0.0.0 0.0.0.0 172.16.1.1
end`,
    more: {dan:{serve:{phone:true}},anna:{serve:{phone:true}},backup:{serve:{iperf:true}}},
    open: 'dan',
    h: 250,
    cap: 'r2',
    play: `@files
iperf3 -c 10.2.0.20 -u -b 3M -t 900 > /dev/null &`,
    goals: [
    { t: 'r1 sends no faster than the contract allows', f: function (n, h) { return (/shape average 1[5-9]\d{5}\b/.test(h.config('r1')) && /service-policy output (?!WAN)\S+/.test(h.config('r1'))); } },
    { t: 'The sorting policy works inside the shaper', f: function (n, h) { return (/shape average \d+\n +service-policy WAN/.test(h.config('r1'))); } },
    { t: 'With the backup running, Dan hears Anna clearly', f: function (n, h) { return (/Verdict: clear/.test(h.py('dan', 'baresip -e "/dial sip:anna@10.1.0.10" -t 5', { bg: [['files', 'iperf3 -c 10.2.0.20 -u -b 3M -t 30']] }).out)); } }
  ],
    ask: [
    { q: 'Why 1.8 and not exactly 2 Mbit/s?', options: [['Because routers can\'t count to 2', 'They can.'], ['So that the provider\'s queue stays empty, also with headers that count differently', 'As soon as a little too much arrives there, its queue grows again, and it isn\'t sorted.'], ['Because voice needs 0.2 Mbit/s', 'Voice is inside the 1.8 as well.']], answer: 1 }
  ],
    hint: '<code>policy-map SHAPE</code>, <code>class class-default</code>, <code>shape average 1800000</code>, <code>service-policy WAN</code>.<br>An interface carries only one outgoing policy. First <code>no service-policy output WAN</code>, then <code>service-policy output SHAPE</code>.',
    solution: `@dan
baresip -e "/dial sip:anna@10.1.0.10" -t 5
@r1
show policy-map interface g0/1
enable
configure terminal
policy-map SHAPE
class class-default
shape average 1800000
service-policy WAN
exit
exit
interface g0/1
no service-policy output WAN
service-policy output SHAPE
end
@dan
baresip -e "/dial sip:anna@10.1.0.10" -t 5
@r1
show policy-map interface g0/1`
  }
});

window.LESSONS.push({
  id: 'connecting-sites',
  title: 'Connecting sites',
  summary: 'Leased lines, MPLS, broadband and SD-WAN: which line for which program.',
  sections: [
    {
      heading: 'What you can buy',
      html: `
<p>Birch & Co. now has an office, a workshop and a branch. How do you connect them? There are four kinds of line, and they differ mainly in <b>who promises what</b>.</p>
<div class="tbl"><table><tr><th>Line</th><th>What you get</th><th>Promise</th><th>Price per Mbit/s</th></tr><tr><td><b>Leased line, dark fibre</b></td><td>A cable or a colour of light, only for you</td><td>Very high, always the same delay</td><td>Very high</td></tr><tr><td><b>MPLS from a provider</b></td><td>A private network inside the provider's network, all sites connected</td><td>Delay, loss and priority are in the contract</td><td>High</td></tr><tr><td><b>Broadband</b>, business internet</td><td>A connection to the internet, often shared</td><td>Little, "up to"</td><td>Low</td></tr><tr><td><b>Cellular, satellite</b></td><td>Internet without a cable</td><td>Little, but independent of diggers</td><td>Medium</td></tr></table></div>
<p><b>MPLS</b> stands for Multiprotocol Label Switching. At the edge of its network, the provider sticks a label onto each packet. Inside, its routers only read the label. Thus, a thousand customers who all use <code>10.0.0.0/8</code> can share one network without seeing each other. Remember: private doesn't mean encrypted. If the provider shouldn't be able to read along, you still need IPsec.</p>
`
    },
    {
      heading: 'The old way, and why it no longer fits',
      html: `
<p>In the past, all branches were connected over MPLS to the head office, and from there, one large connection led to the internet. That fitted as long as the servers stood in the cellar. Today, mail, meetings and files are in the cloud. If the branch's traffic first travels to the head office and only then to the internet, it takes a <b>detour</b>. The direct way out from the branch is called *local breakout*.</p>
`
    },
    {
      heading: 'SD-WAN: a pilot who knows all lines',
      html: `
<p>Many companies now buy <b>two cheap lines</b> instead of one expensive one, and put a box on top that uses both. This is <b>SD-WAN</b>. It does four things:</p>
<ol><li><b>Tunnels</b> over all lines, encrypted, without anybody typing keys.</li><li><b>Measuring</b>: every second, small probes check delay, jitter and loss.</li><li><b>Choosing for each program</b>: calls take the calm line, backups the wide one. If a line gets worse, the calls move over, often during the conversation.</li><li><b>One control panel</b> for all sites. A new branch gets a box by post, plugs it in, and it fetches its settings itself.</li></ol>
<p>When filtering, sign-in and protection also come from the cloud, instead of from boxes in each branch, sellers call the package <b>SASE</b> (say "sassy").</p>
`
    },
    {
      heading: 'Look under the bonnet',
      html: `
<p>The principle isn't magic. An ordinary router can do it too, with three building blocks:</p>
<p>Choosing a way by something other than the destination address is called <b>policy-based routing</b>. What the route map doesn't mention follows the normal routing table.</p>
`,
      examples: [
        { caption: 'Measure, watch, choose', noRun: true, lang: 'console', code: `ip sla 1                                  ! 1. measure: a ping every 5 seconds
 icmp-echo 203.0.113.2 source-interface g0/2
 threshold 150
 frequency 5
ip sla schedule 1 life forever start-time now
track 1 ip sla 1 reachability             ! 2. watch: is it up?
ip access-list extended WEB
 permit tcp any any eq 80
route-map CHOOSE permit 10                ! 3. choose: web goes over this line,
 match ip address WEB                     !    as long as it is up
 set ip next-hop verify-availability 203.0.113.2 10 track 1
interface g0/0
 ip policy route-map CHOOSE` }
      ]
    }
  ],
  exercises: [
    {
      id: 'connecting-sites-1',
      title: 'A line for each program',
      instructions: `<p>Anna's office has two lines to the branch: a private one, narrow but calm (<code>g0/1</code>, 2 Mbit/s), and broadband, wide but restless (<code>g0/2</code>, 20 Mbit/s). At the moment, everything squeezes through the private line.</p>
<p>Send <b>web traffic</b> (TCP port 80) over the broadband line, and leave everything else where it is. If broadband fails, the web should fall back by itself: use the measurement <code>ip sla 1</code>, which is already running, with <code>track 1</code>.</p>`,
      kind: 'net',
      net: `laptop anna 10,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 10,76 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
plain sw1 24,49 label=" "
router r1 38,49 g0/0=10.1.0.1/24 g0/1=172.16.0.1/30 g0/2=203.0.113.1/30 label="r1, office"
router r2 68,49 g0/0=10.2.0.1/24 g0/1=172.16.0.2/30 g0/2=203.0.113.2/30 label="r2, branch"
plain sw2 82,49 label=" "
laptop dan 92,22 ip=10.2.0.10/24 gw=10.2.0.1 label="Dan"
server till 92,76 ip=10.2.0.20/24 gw=10.2.0.1 label="Shop server"
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=8 rate=2 queue=40
r1:g0/2 -- r2:g0/2 ms=20 rate=20 loss=0.01 jitter=12
r2:g0/0 -- sw2
sw2 -- dan
sw2 -- till
config r1
 interface g0/1
  description private line, 2 Mbit/s
 interface g0/2
  description broadband, 20 Mbit/s
 ip route 10.2.0.0 255.255.255.0 172.16.0.2
 ip sla 1
  icmp-echo 203.0.113.2 source-interface GigabitEthernet0/2
  frequency 5
 ip sla schedule 1 life forever start-time now
 track 1 ip sla 1 reachability
end
config r2
 ip route 10.1.0.0 255.255.255.0 172.16.0.1
 ip route 10.1.0.0 255.255.255.0 203.0.113.1 10
end`,
      more: {dan:{serve:{phone:true}},anna:{serve:{phone:true}},
till:{serve:{iperf:true,http:{pages:{'/':'Till: 17 sales today\n'}}}}},
      open: 'r1',
      h: 260,
      cap: 'r1',
      goals: [
      { t: 'Web traffic to the branch takes broadband', f: function (n, h) { return ((function (c) { var a = 0, b = 0; NET.get(c.dev('anna'), 'http://10.2.0.20/', { timeout: 20000 }, function () {}); var off = c.on(function (k, x) { if (k === 'tx' && x.from.dev.name === 'r1' && x.f.type === 'ip4' && x.f.p.proto === 'tcp' && x.f.p.p.dp === 80) { if (/0\/2/.test(x.from.name)) a++; else if (/0\/1/.test(x.from.name)) b++; } }); c.run(8000); off(); return a > 2 && b === 0; })(h.copy())); } },
      { t: 'Pings still take the private line', f: function (n, h) { return (/172\.16\.0\.2/.test(h.path('anna', '10.2.0.20').join())); }, keep: true },
      { t: 'If broadband fails, web pages still arrive', f: function (n, h) { return (/set ip next-hop verify-availability 203\.0\.113\.2 \d+ track 1/.test(h.config('r1')) && (function (o) { return /17 sales/.test(o); })(h.py('anna', 'curl -s http://10.2.0.20/', { play: '@cut r1:g0/2\n@wait 15' }).out)); } }
    ],
      hint: 'First an access list: <code>ip access-list extended WEB</code>, <code>permit tcp any any eq 80</code>.<br><code>route-map CHOOSE permit 10</code>, <code>match ip address WEB</code>, <code>set ip next-hop verify-availability 203.0.113.2 10 track 1</code>.<br>A route map only works once it is on the interface where packets <b>come in</b>: <code>interface g0/0</code>, <code>ip policy route-map CHOOSE</code>.',
      solution: `@r1
show ip sla statistics
show track 1
enable
configure terminal
ip access-list extended WEB
permit tcp any any eq 80
exit
route-map CHOOSE permit 10
match ip address WEB
set ip next-hop verify-availability 203.0.113.2 10 track 1
exit
interface g0/0
ip policy route-map CHOOSE
end
@anna
curl http://10.2.0.20/
ping -c 1 10.2.0.20
@r1
show route-map`
    }
  ],
  quiz: [
    { q: 'What does MPLS from a provider promise, and what does it not?', options: ['Encryption, but no fixed delay', 'A private network with agreed delay and loss, but no encryption', 'A free internet connection', 'An address on the internet'], answer: 1, explain: 'The label separates customers. It doesn\'t lock anything.' },
    { q: 'What is a local breakout?', options: ['A cable fault in the branch', 'A break-in at the branch', 'The branch sends internet traffic directly out, not through the head office', 'A second DHCP server'], answer: 2, explain: 'Then the filtering has to happen in the branch or in the cloud, too.' },
    { q: 'What does SD-WAN do that two ordinary lines with a fallback route don\'t?', options: ['It measures all lines all the time, and chooses the fitting one for each program', 'It makes light travel faster', 'It replaces all cables', 'It gives each computer a public address'], answer: 0, explain: 'And it is managed from one place for all sites.' },
    { q: 'A line answers every ping, but needs two seconds for it. Which check notices?', options: ['Is the interface up?', 'Does an answer arrive at all?', 'Is the default route there?', 'Does the answer arrive within the threshold?'], answer: 3, explain: '"Up" and "good" are two questions.' }
  ],
  project:
  {
    id: 'connecting-sites-p',
    title: 'A line that isn\'t dead, only bad',
    instructions: `<p>Broadband rarely fails completely. More often it becomes <b>slow</b>: at 8 in the evening, the whole street watches films. Then every ping still arrives, and <code>reachability</code> says "up". Nobody is happy.</p>
<p>At the moment, the branch is reached over broadband (<code>track 1</code>), with the private line as a reserve. But broadband now takes over 300 ms for there and back. Change the measurement so that the router <b>leaves the line when an answer takes longer than 150 ms</b>, and returns when it gets better again. So that it doesn't jump back and forth, it should only return after the line has been good for 20 seconds.</p>`,
    kind: 'net',
    net: `laptop anna 10,22 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna, office"
server files 10,76 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
plain sw1 24,49 label=" "
router r1 38,49 g0/0=10.1.0.1/24 g0/1=172.16.0.1/30 g0/2=203.0.113.1/30 label="r1, office"
router r2 68,49 g0/0=10.2.0.1/24 g0/1=172.16.0.2/30 g0/2=203.0.113.2/30 label="r2, branch"
plain sw2 82,49 label=" "
laptop dan 92,22 ip=10.2.0.10/24 gw=10.2.0.1 label="Dan"
server till 92,76 ip=10.2.0.20/24 gw=10.2.0.1 label="Shop server"
anna -- sw1
files -- sw1
sw1 -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=8 rate=2 queue=40
r1:g0/2 -- r2:g0/2 ms=160 rate=20 jitter=12
r2:g0/0 -- sw2
sw2 -- dan
sw2 -- till
config r1
 interface g0/1
  description private line, 2 Mbit/s
 interface g0/2
  description broadband, 20 Mbit/s
 ip sla 1
  icmp-echo 203.0.113.2 source-interface GigabitEthernet0/2
  frequency 5
 ip sla schedule 1 life forever start-time now
 track 1 ip sla 1 reachability
 ip route 10.2.0.0 255.255.255.0 203.0.113.2 track 1
 ip route 10.2.0.0 255.255.255.0 172.16.0.2 10
end
config r2
 ip route 10.1.0.0 255.255.255.0 172.16.0.1
 ip route 10.1.0.0 255.255.255.0 203.0.113.1 10
end`,
    more: {dan:{serve:{phone:true}},anna:{serve:{phone:true}},
till:{serve:{iperf:true,http:{pages:{'/':'Till: 17 sales today\n'}}}}},
    open: 'r1',
    h: 260,
    cap: 'r1',
    goals: [
    { t: 'The measurement calls 300 ms bad', f: function (n, h) { return (/Over threshold/.test(h.show('r1', 'show ip sla statistics 1'))); } },
    { t: 'track 1 is down, although the line answers', f: function (n, h) { return (/State is Down/.test(h.show('r1', 'show track 1'))); } },
    { t: 'The branch is reached over the private line', f: function (n, h) { return (/172\.16\.0\.2/.test(h.path('anna', '10.2.0.20').join())); } },
    { t: 'It only returns after 20 good seconds', f: function (n, h) { return (/track 1 ip sla 1 state[^!]*delay[^!]*up 20/.test(h.config('r1').replace(/\n(?=\w)/g, '!'))); } },
    { t: 'On a good day, it takes broadband again', f: function (n, h) { return (/threshold 150/.test(h.config('r1')) && (function (c) { c.links.forEach(function (L) { if (L.ms > 100) L.ms = 10; }); c.run(60000); return /10\.2\.0\.0.*203\.0\.113\.2/.test(NETLAB.helpers(c).net && c.dev('r1').stack.route('10.2.0.20').via === '203.0.113.2' ? '10.2.0.0 203.0.113.2' : ''); })(NET.load(JSON.parse(JSON.stringify(n.save()))))); } }
  ],
    hint: 'A running measurement can\'t be changed. Delete it with <code>no ip sla 1</code> and enter it again, this time with <code>threshold 150</code>. Don\'t forget the <code>schedule</code> line.<br><code>reachability</code> only asks whether an answer comes. <code>state</code> also asks whether it came in time: <code>track 1 ip sla 1 state</code>, then <code>delay up 20</code>.',
    solution: `@anna
ping -c 3 10.2.0.20
@r1
show ip sla statistics 1
enable
configure terminal
no ip sla 1
ip sla 1
icmp-echo 203.0.113.2 source-interface g0/2
threshold 150
frequency 5
exit
ip sla schedule 1 life forever start-time now
track 1 ip sla 1 state
delay up 20
end
@wait 15
@r1
show ip sla statistics 1
show track 1
show ip route static
@anna
ping -c 3 10.2.0.20`
  }
});

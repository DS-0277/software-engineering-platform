window.LESSONS.push({
  id: 'backup-gateway',
  title: 'A backup gateway',
  summary: 'HSRP and VRRP, reading their status.',
  sections: [
    {
      heading: 'A gateway may fail',
      html: `
<p>Every computer knows exactly one gateway. If this router fails, the whole network is cut off, even if a second router stands next to it. You would have to change the gateway on every computer.</p>
<p>The solution: both routers share a <b>third, virtual address</b>. The computers use this address as their gateway. One router looks after it (<b>active</b>), the other one listens (<b>standby</b>). If the active one falls silent, the other takes over the address, together with the virtual MAC address. The computers don't notice anything.</p>
`
    },
    {
      heading: 'HSRP and VRRP',
      html: `
<div class="tbl"><table><tr><th></th><th>HSRP</th><th>VRRP</th></tr><tr><td>Comes from</td><td>Cisco</td><td>Open standard</td></tr><tr><td>Names</td><td>active, standby</td><td>master, backup</td></tr><tr><td>Default priority</td><td>100</td><td>100</td></tr><tr><td>Says hello every</td><td>3 seconds</td><td>1 second</td></tr><tr><td>Takes over after</td><td>10 seconds</td><td>about 3.6 seconds</td></tr></table></div>
<p>The router with the <b>higher priority</b> gets the job. If the priority is the same, the higher address wins.</p>
<ul><li><b>preempt</b>: after coming back, take over the job again. Without this, the other one keeps it.</li><li><b>track</b>: if the interface towards the internet goes down, lower my own priority. Otherwise, a router stays on duty that has no way out any more.</li></ul>
`,
      examples: [
        { caption: 'HSRP on R1', noRun: true, lang: 'text', code: `R1(config)# interface g0/0
R1(config-if)# ip address 192.168.10.2 255.255.255.0
R1(config-if)# standby 1 ip 192.168.10.1
R1(config-if)# standby 1 priority 110
R1(config-if)# standby 1 preempt
R1(config-if)# standby 1 track g0/1 decrement 20` }
      ],
      tip: 'Both routers need their own address <b>and</b> the virtual one. The computers and the DHCP server only ever get to know the virtual one.'
    }
  ],
  exercises: [
    {
      id: 'backup-gateway-1',
      title: 'Two routers, one gateway',
      instructions: `<p>Both routers have their own addresses: R1 has <code>.2</code>, R2 has <code>.3</code>. Set up HSRP group 1 on both:</p>
<ul><li>Virtual address <code>192.168.10.1</code></li><li>R1: priority <code>110</code> and <code>preempt</code></li><li>R2: leave the priority as it is</li></ul>
<p>It takes up to half a minute until the two have agreed (the button <code>+30 s</code> helps). Look at the result with <code>show standby brief</code>. Then switch R1 off (click on it, and there on the power button), and check whether Anna still reaches the server.</p>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
plain sw 28,50 label=Switch
router r1 52,20 g0/0=192.168.10.2/24 g0/1=10.0.1.1/30 host=R1
router r2 52,80 g0/0=192.168.10.3/24 g0/1=10.0.2.1/30 host=R2
router core 76,50 g0/0=10.0.1.2/30 g0/1=10.0.2.2/30 g0/2=10.8.0.1/24 label=Core
server srv 94,50 ip=10.8.0.80/24 gw=10.8.0.1 label=Server
anna -- sw
sw -- r1:g0/0
sw -- r2:g0/0
r1:g0/1 -- core:g0/0
r2:g0/1 -- core:g0/1
core:g0/2 -- srv
config r1
ip route 10.8.0.0 255.255.255.0 10.0.1.2
end
config r2
ip route 10.8.0.0 255.255.255.0 10.0.2.2
end
config core
ip route 192.168.10.0 255.255.255.0 10.0.1.1
ip route 192.168.10.0 255.255.255.0 10.0.2.1 50
end`,
      open: 'r1',
      h: 300,
      cap: 'anna',
      goals: [
      { t: 'Both routers know the virtual address', f: function (n, h) { return (/standby 1 ip 192\.168\.10\.1$/m.test(h.show('r1', 'show running-config')) && /standby 1 ip 192\.168\.10\.1$/m.test(h.show('r2', 'show running-config'))); } },
      { t: 'You have seen R1 as the active one', f: function (n, h) { return (h.saw('r1', /Gi0\/0\s+1\s+110\s+P\s+Active/)); } },
      { t: 'R1 is off, and R2 has taken over', f: function (n, h) { return (!h.up('r1') && /Active/.test(h.show('r2', 'show standby brief'))); } },
      { t: 'Anna still reaches the server', f: function (n, h) { return (h.ping('anna', '10.8.0.80')); } }
    ],
      hint: 'HSRP needs about ten seconds until it notices the failure.',
      solution: `@r1
configure terminal
interface g0/0
standby 1 ip 192.168.10.1
standby 1 priority 110
standby 1 preempt
end
@r2
configure terminal
interface g0/0
standby 1 ip 192.168.10.1
end
@wait 30
@r1
show standby brief
@power r1 off
@wait 15
@anna
ping -c 2 10.8.0.80
@r2
show standby brief`
    },
    {
      id: 'backup-gateway-2',
      title: 'Who takes over?',
      instructions: `<p>R1 has priority 110 without <code>preempt</code>, R2 has priority 100. R1 fails, and R2 takes over. An hour later, R1 is back. Who is on duty now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Neither', why: 'R2 keeps on working the whole time.' },
      { text: 'R1, because of the higher priority', why: 'Only with preempt would it take the job back.' },
      { text: 'R2, because nobody has allowed R1 to take over', why: 'Without preempt, the active one stays on duty until it fails itself.' },
      { text: 'Both', why: 'There is always only one active router. Two would be a fault.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which gateway do the computers get with HSRP?', options: ['The address of the active router', 'Both addresses', 'The virtual address', 'The address of the switch'], answer: 2, explain: 'It stays the same, whoever is on duty.' },
    { q: 'What does "track" do?', options: ['It records all packets', 'It lowers the priority when an important interface goes down', 'It searches for the shortest way', 'It counts the computers'], answer: 1, explain: 'So a router without a way out gives up its job.' },
    { q: 'In the network there are two active routers in the same group. What has happened?', options: ['That is normal', 'The priority is the same', 'The two don\'t hear each other, for example because of a wrong VLAN between them', 'preempt is missing'], answer: 2, explain: 'Each one believes that the other is dead.' }
  ],
  project:
  {
    id: 'backup-gateway-p',
    title: 'On duty, but cut off',
    instructions: `<p>R1 is on duty. But its line to the core is broken, and still it stays on duty: the computers send their packets into a dead end. Make sure that this can't happen again.</p>
<ul><li>On R1: watch <code>g0/1</code>, and lower the priority by <code>20</code> when it goes down.</li><li>On R2: allow it to take over at once.</li><li>Anna reaches the server, even though the line of R1 is still broken.</li></ul>`,
    kind: 'net',
    net: `laptop anna 8,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
plain sw 28,50 label=Switch
router r1 52,20 g0/0=192.168.10.2/24 g0/1=10.0.1.1/30 host=R1
router r2 52,80 g0/0=192.168.10.3/24 g0/1=10.0.2.1/30 host=R2
router core 76,50 g0/1=10.0.2.2/30 g0/2=10.8.0.1/24 label=Core
server srv 94,50 ip=10.8.0.80/24 gw=10.8.0.1 label=Server
anna -- sw
sw -- r1:g0/0
sw -- r2:g0/0
r2:g0/1 -- core:g0/1
core:g0/2 -- srv
config r1
interface g0/0
 standby 1 ip 192.168.10.1
 standby 1 priority 110
 standby 1 preempt
ip route 10.8.0.0 255.255.255.0 10.0.1.2
end
config r2
interface g0/0
 standby 1 ip 192.168.10.1
ip route 10.8.0.0 255.255.255.0 10.0.2.2
end
config core
ip route 192.168.10.0 255.255.255.0 10.0.2.1
end`,
    open: 'r1',
    h: 300,
    cap: 'r2',
    goals: [
    { t: 'R1 watches its line', f: function (n, h) { return (/standby 1 track GigabitEthernet0\/1 decrement 20/.test(h.show('r1', 'show running-config'))); } },
    { t: 'R2 is on duty', f: function (n, h) { return (/Active\s+local/.test(h.show('r2', 'show standby brief'))); } },
    { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '10.8.0.80')); } },
    { t: 'R1 would be the first choice if its line worked', f: function (n, h) { return (/priority 110/.test(h.show('r1', 'show running-config'))); }, keep: true }
  ],
    solution: `@r1
configure terminal
interface g0/0
standby 1 track g0/1 decrement 20
end
@r2
configure terminal
interface g0/0
standby 1 preempt
end
@wait 15
@r2
show standby brief`
  }
});

window.LESSONS.push({
  id: 'router-console',
  title: 'Your first router console',
  summary: 'Interfaces, addresses, checking what you did.',
  sections: [
    {
      heading: 'The same levels as on the switch',
      html: `
<p>You already know the console from the switches: <code>enable</code>, <code>configure terminal</code>, <code>interface</code>. On a router, there are two important differences:</p>
<ol><li><b>All interfaces are switched off</b> at first. Without <code>no shutdown</code>, nothing happens.</li><li>Every interface gets an <b>address of its own</b>, each in another network.</li></ol>
`,
      examples: [
        { caption: 'An interface from the start', noRun: true, lang: 'text', code: `R1> enable
R1# configure terminal
R1(config)# interface g0/0
R1(config-if)# description Office
R1(config-if)# ip address 192.168.10.1 255.255.255.0
R1(config-if)# no shutdown
R1(config-if)# end
R1# show ip interface brief` }
      ]
    },
    {
      heading: 'Read the short list',
      html: `
<div class="tbl"><table><tr><th>Status</th><th>Protocol</th><th>Means</th></tr><tr><td>up</td><td>up</td><td>All good</td></tr><tr><td>administratively down</td><td>down</td><td>Switched off, <code>no shutdown</code> is missing</td></tr><tr><td>down</td><td>down</td><td>No cable, or nothing at the other end</td></tr></table></div>
`
    },
    {
      heading: 'Saved is something else',
      html: `
<p>What you type counts at once, but only until the power fails. The <b>running-config</b> is in the memory. With <code>copy running-config startup-config</code> (short: <code>wr</code>), you save it for the next start.</p>
`,
      tip: 'Two interfaces of one router can\'t be in the same network. The router then says: "overlaps with". It has to know clearly which door leads to which network.'
    }
  ],
  exercises: [
    {
      id: 'router-console-1',
      title: 'Two networks, one router',
      instructions: `<p>The router is brand new. Give it the name <code>R1</code> and set up both interfaces:</p>
<ul><li><code>g0/0</code>: <code>192.168.10.1/24</code>, towards Anna</li><li><code>g0/1</code>: <code>10.0.0.1/24</code>, towards the server</li></ul>
<p>At the end, save everything, so that it still works after a power cut.</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 50,50 host=Router
server srv 86,50 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- srv`,
      open: 'r1',
      h: 220,
      cap: false,
      goals: [
      { t: 'Both interfaces are up', f: function (n, h) { return (/GigabitEthernet0\/0\s+192\.168\.10\.1\s.*up\s+up/.test(h.show('r1', 'show ip interface brief')) && /GigabitEthernet0\/1\s+10\.0\.0\.1\s.*up\s+up/.test(h.show('r1', 'show ip interface brief'))); } },
      { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '10.0.0.80')); } },
      { t: 'The router is called R1', f: function (n, h) { return (/hostname R1$/m.test(h.show('r1', 'show running-config'))); } },
      { t: 'The settings are saved', f: function (n, h) { return (/10\.0\.0\.1 /.test(h.show('r1', 'show startup-config'))); } }
    ],
      hint: '<code>hostname R1</code> in the configuration mode. Saving: <code>copy running-config startup-config</code>, or <code>write</code>.',
      solution: `@r1
enable
configure terminal
hostname R1
interface g0/0
ip address 192.168.10.1 255.255.255.0
no shutdown
interface g0/1
ip address 10.0.0.1 255.255.255.0
no shutdown
end
write
show ip interface brief`
    },
    {
      id: 'router-console-2',
      title: 'A new interface on a router',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['enable', 'configure terminal', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown', 'end', 'show ip interface brief']
    }
  ],
  quiz: [
    { q: 'An interface shows "administratively down". What helps?', options: ['Plugging in the cable', 'no shutdown', 'A new address', 'Restarting the router'], answer: 1, explain: 'Somebody has switched it off, or it has never been switched on.' },
    { q: 'After a power cut, all settings of the router are gone. What was forgotten?', options: ['no shutdown', 'ip routing', 'copy running-config startup-config', 'hostname'], answer: 2, explain: 'The running configuration is only in the memory.' },
    { q: 'Why does the router refuse 192.168.10.2/24 on g0/1, if g0/0 already has 192.168.10.1/24?', options: ['The address is already taken', 'Routers only have one address', 'Both interfaces would be in the same network', 'The mask is too large'], answer: 2, explain: 'It wouldn\'t know behind which door 192.168.10.50 is.' }
  ],
  project:
  {
    id: 'router-console-p',
    title: 'Three rooms, and an old mistake',
    instructions: `<p>R1 should connect three networks. Somebody has already begun, but not all of it is right. In the end, all three devices should reach each other. This is the plan:</p>
<div class="tbl"><table><tr><th>Interface</th><th>Network</th><th>Address of R1</th></tr><tr><td>g0/0</td><td>Office</td><td>192.168.10.1/24</td></tr><tr><td>g0/1</td><td>Workshop</td><td>192.168.20.1/24</td></tr><tr><td>g0/2</td><td>Server</td><td>10.0.0.1/24</td></tr></table></div>
<p>Also give each interface a description that says what is behind it.</p>`,
    kind: 'net',
    net: `laptop anna 12,16 ip=192.168.10.10/24 gw=192.168.10.1 label="Anna, office"
pc ben 12,84 ip=192.168.20.10/24 gw=192.168.20.1 label="Ben, workshop"
router r1 50,50 host=R1
server srv 88,50 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- r1:g0/0
ben -- r1:g0/1
r1:g0/2 -- srv
config r1
interface g0/0
 ip address 192.168.10.1 255.255.255.0
interface g0/1
 ip address 192.168.20.11 255.255.255.0
 no shutdown
interface g0/2
 shutdown
end`,
    open: 'r1',
    h: 260,
    cap: false,
    goals: [
    { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.20.10')); } },
    { t: 'Ben reaches the server', f: function (n, h) { return (h.ping('ben', '10.0.0.80')); } },
    { t: 'All three interfaces have a description', f: function (n, h) { return ((h.show('r1', 'show running-config').match(/^ description \S/gm) || []).length >= 3); } }
  ],
    hint: '<code>show ip interface brief</code> first. A new <code>ip address</code> replaces the old one.',
    solution: `@r1
show ip interface brief
configure terminal
interface g0/0
description Office
no shutdown
interface g0/1
description Workshop
ip address 192.168.20.1 255.255.255.0
interface g0/2
description Server
ip address 10.0.0.1 255.255.255.0
no shutdown
end`
  }
});

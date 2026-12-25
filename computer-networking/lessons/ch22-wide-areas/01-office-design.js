window.LESSONS.push({
  id: 'office-design',
  title: 'Designing an office network',
  summary: 'Layers, two of everything, and how to keep one fault from taking the whole building down.',
  sections: [
    {
      heading: 'From a cupboard to a building',
      html: `
<p>Birch & Co. is moving into a real building: three floors, eighty people, phones, cameras, a workshop. One switch in a cupboard isn't enough any more. Tom, the technician, draws a plan. Most office networks in the world look like his, because it is a pattern that has proved itself.</p>
<div class="tbl"><table><tr><th>Layer</th><th>What it does</th><th>What stands there</th></tr><tr><td><b>Access</b></td><td>Plugs people in: sockets, Wi-Fi, phones, VLANs, port security</td><td>One or two switches per floor</td></tr><tr><td><b>Distribution</b></td><td>Collects the floors, routes between VLANs, applies rules</td><td>A pair of strong switches</td></tr><tr><td><b>Core</b></td><td>Connects buildings, only fast, without rules</td><td>A pair of very fast switches</td></tr></table></div>
<p>An office with one building doesn't need a core of its own. There, distribution and core are the same pair of switches. This is called a <b>collapsed core</b>.</p>
`
    },
    {
      heading: 'Two of everything, and what that means',
      html: `
<p>A part whose failure takes others down is called a <b>single point of failure</b>. Tom looks for them with one question, again and again: *what if exactly this breaks?*</p>
<ul><li>One cable from the floor to the core: a cleaner's trolley is enough. So there are <b>two uplinks</b>, best on two different ways through the building.</li><li>One core switch: so there are <b>two</b>, on different power circuits.</li><li>One gateway address: <b>HSRP</b> or VRRP lets both core switches share it.</li><li>One provider: a second line, of another kind, for example cellular.</li></ul>
<p>At the socket, that ends. If an access switch breaks, one floor sits in the dark, and that is accepted. Keep a spare switch in the cupboard.</p>
`
    },
    {
      heading: 'Keep faults small',
      html: `
<p>The second idea is just as important. A <b>fault domain</b> is everything that falls when one thing falls. A VLAN that stretches across the whole house is one big fault domain: a loop on the second floor shakes everybody. So good plans follow two rules:</p>
<ol><li><b>A VLAN stays on its floor.</b> Between floors, there is routing.</li><li><b>Not everything depends on one box.</b> Even if a single, large, expensive box can do everything.</li></ol>
<p>Many new networks go one step further and <b>route right down to the access switch</b>. Then there is no spanning tree on the uplinks, both carry traffic at once, and a fault is healed by OSPF in less than a second.</p>
`,
      tip: 'Draw for each important thing the way that a packet takes, and cross out one box after another. What you can\'t cross out without stopping the packet belongs on the list of risks.'
    },
    {
      heading: 'Counting ports, watts and years',
      html: `
<p>A plan is also arithmetic. For each floor: how many sockets, how many access points and cameras that take their power from the switch (PoE), how many uplinks and how fast? The rule of thumb for an office: the uplinks may be about <b>20 times</b> smaller than all sockets together, because people never use everything at once. Add a quarter as a reserve. And note until when the maker delivers security updates: a switch works for fifteen years, but it shouldn't.</p>
`
    }
  ],
  exercises: [
    {
      id: 'office-design-1',
      title: 'Break it on purpose',
      instructions: `<p>This is Tom's plan on the test bench: two core switches, two floors. Anna sits on the first floor (VLAN 10), Ben on the second (VLAN 20). The plan says "two of everything", but somebody has forgotten a cable, and something is missing in a configuration too.</p>
<p>Switch <code>core1</code> off, wait a little, and see who can still reach the provider at <code>198.51.100.1</code>. Switch it back on. Then repair the plan, so that <b>both floors survive the failure of either core switch</b>.</p>`,
      kind: 'net',
      net: `router r1 50,12 g0/1=10.0.1.1/30 g0/2=10.0.2.1/30 label="Provider"
switch core1 30,37 label="core1"
switch core2 70,37 label="core2"
switch acc1 22,64 label="acc1"
switch acc2 50,64 label="acc2"
laptop anna 22,88 ip=10.10.0.10/24 gw=10.10.0.1 label="Anna"
laptop ben 50,88 ip=10.20.0.20/24 gw=10.20.0.1 label="Ben"
acc1:g0/1 -- core1:g0/1
acc1:g0/2 -- core2:g0/1
acc2:g0/1 -- core1:g0/2
core1:g0/3 -- core2:g0/3
core1:g0/4 -- r1:g0/1
core2:g0/4 -- r1:g0/2
acc1:g0/3 -- anna
acc2:g0/3 -- ben
config core1
 hostname core1
 ip routing
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 spanning-tree vlan 10,20,30 priority 4096
 interface vlan 10
  ip address 10.10.0.2 255.255.255.0
  no shutdown
  standby 10 ip 10.10.0.1
  standby 10 priority 110
  standby 10 preempt
 interface vlan 20
  ip address 10.20.0.2 255.255.255.0
  no shutdown
  standby 20 ip 10.20.0.1
  standby 20 priority 110
  standby 20 preempt
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode trunk
 interface g0/4
  no switchport
  ip address 10.0.1.2 255.255.255.252
 ip route 0.0.0.0 0.0.0.0 10.0.1.1
end
config core2
 hostname core2
 ip routing
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 spanning-tree vlan 10,20,30 priority 8192
 interface vlan 10
  ip address 10.10.0.3 255.255.255.0
  no shutdown
  standby 10 ip 10.10.0.1
  standby 10 priority 100
  standby 10 preempt
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode trunk
 interface g0/4
  no switchport
  ip address 10.0.2.2 255.255.255.252
 ip route 0.0.0.0 0.0.0.0 10.0.2.1
end
config acc1
 hostname acc1
 vlan 10
 vlan 20
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
end
config acc2
 hostname acc2
 vlan 10
 vlan 20
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode access
  switchport access vlan 20
  spanning-tree portfast
end
config r1
 interface loopback0
  ip address 198.51.100.1 255.255.255.255
 ip route 10.0.0.0 255.0.0.0 10.0.1.2
 ip route 10.0.0.0 255.0.0.0 10.0.2.2 10
end`,
      open: 'ben',
      h: 300,
      tools: {"cable":true},
      goals: [
      { t: 'The second floor has a cable to both core switches', f: function (n, h) { return (h.up('acc2', 'core1') && h.up('acc2', 'core2')); } },
      { t: 'core2 can stand in as the gateway of VLAN 20', f: function (n, h) { return (/Vl20.*(Standby|Active)/.test(h.show('core2', 'show standby brief'))); } },
      { t: 'Ben reaches the provider without core1', f: function (n, h) { return (h.without('@power core1 off', 'ben', '198.51.100.1')); } },
      { t: 'And without core2', f: function (n, h) { return (h.without('@power core2 off', 'ben', '198.51.100.1')); }, keep: true },
      { t: 'Anna does too', f: function (n, h) { return (h.without('@power core1 off', 'anna', '198.51.100.1')); }, keep: true }
    ],
      ask: [
      { q: 'Without core1, Ben was cut off. How many separate faults did the plan have?', options: [['One, the cable', 'With the cable alone, he reaches core2, but nobody there answers for 10.20.0.1.'], ['Two: the missing cable, and the missing gateway on core2', 'A reserve only counts if every layer has one: cable, VLAN and gateway.'], ['None, that is normal', 'Two core switches that can\'t take over from each other are an expensive decoration.']], answer: 1 }
    ],
      hint: 'Use the cable tool: <code>acc2</code> port <code>g0/2</code> to <code>core2</code> port <code>g0/2</code>.<br>On core2, compare <code>interface vlan 10</code> with core1. VLAN 20 needs <code>ip address 10.20.0.3 255.255.255.0</code>, <code>standby 20 ip 10.20.0.1</code> and <code>no shutdown</code>.',
      solution: `@ben
ping -c 2 198.51.100.1
@power core1 off
@wait 40
@ben
ping -c 2 198.51.100.1
@power core1 on
@wait 40
@wire acc2:g0/2 core2:g0/2
@core2
enable
configure terminal
interface vlan 20
ip address 10.20.0.3 255.255.255.0
standby 20 ip 10.20.0.1
standby 20 preempt
no shutdown
end
@wait 45
@core2
show standby brief`
    }
  ],
  quiz: [
    { q: 'What is a single point of failure?', options: ['A switch with only one port', 'A part whose failure takes others down, because nothing can stand in for it', 'A server that is switched off at night', 'A network with only one VLAN'], answer: 1, explain: 'Look for it by asking of each part: what if exactly this breaks?' },
    { q: 'What is a collapsed core?', options: ['A core switch that has crashed', 'A core without power supply', 'Distribution and core in the same pair of switches', 'A network without a gateway'], answer: 2, explain: 'For one building, that is the usual design.' },
    { q: 'Why should a VLAN stay on one floor?', options: ['Because cables may only be 100 metres long', 'Because VLAN numbers are rare', 'Because routing is forbidden between floors', 'Because a loop or a broadcast storm then only hits this floor'], answer: 3, explain: 'The smaller the fault domain, the calmer the technician.' },
    { q: 'A floor has two uplinks and two core switches, but only core1 has the gateway address. What happens when core1 fails?', options: ['The switches still forward frames, but nobody answers for the gateway: the floor can\'t leave its own network', 'Nothing, spanning tree takes over the address', 'The access switch becomes the gateway', 'All computers get a new address'], answer: 0, explain: 'A reserve has to exist at each layer. HSRP or VRRP does it for the gateway.' }
  ],
  project:
  {
    id: 'office-design-p',
    title: 'A third floor',
    instructions: `<p>The building gets a third floor. <code>acc3</code> hangs on the wall, unpacked and empty, and Cleo's laptop is plugged into <code>g0/3</code>. Build the floor in the same way as the others: VLAN 30, network <code>10.30.0.0/24</code>, gateway <code>10.30.0.1</code> shared by both core switches, uplinks to both.</p>
<p>Use what is there as a template: <code>show running-config</code> on <code>acc2</code> and <code>core1</code> saves half of the typing. The project is done when <b>any one</b> of the two core switches may fail.</p>`,
    kind: 'net',
    net: `router r1 50,12 g0/1=10.0.1.1/30 g0/2=10.0.2.1/30 label="Provider"
switch core1 30,37 label="core1"
switch core2 70,37 label="core2"
switch acc1 22,64 label="acc1"
switch acc2 50,64 label="acc2"
switch acc3 78,64 label="acc3"
laptop anna 22,88 ip=10.10.0.10/24 gw=10.10.0.1 label="Anna"
laptop ben 50,88 ip=10.20.0.20/24 gw=10.20.0.1 label="Ben"
laptop cleo 78,88 ip=10.30.0.30/24 gw=10.30.0.1 label="Cleo"
acc1:g0/1 -- core1:g0/1
acc1:g0/2 -- core2:g0/1
acc2:g0/1 -- core1:g0/2
acc2:g0/2 -- core2:g0/2
core1:g0/3 -- core2:g0/3
core1:g0/4 -- r1:g0/1
core2:g0/4 -- r1:g0/2
acc1:g0/3 -- anna
acc2:g0/3 -- ben
acc3:g0/3 -- cleo
config core1
 hostname core1
 ip routing
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 spanning-tree vlan 10,20,30 priority 4096
 interface vlan 10
  ip address 10.10.0.2 255.255.255.0
  no shutdown
  standby 10 ip 10.10.0.1
  standby 10 priority 110
  standby 10 preempt
 interface vlan 20
  ip address 10.20.0.2 255.255.255.0
  no shutdown
  standby 20 ip 10.20.0.1
  standby 20 priority 110
  standby 20 preempt
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode trunk
 interface g0/5
  switchport mode trunk
 interface g0/4
  no switchport
  ip address 10.0.1.2 255.255.255.252
 ip route 0.0.0.0 0.0.0.0 10.0.1.1
end
config core2
 hostname core2
 ip routing
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 spanning-tree vlan 10,20,30 priority 8192
 interface vlan 10
  ip address 10.10.0.3 255.255.255.0
  no shutdown
  standby 10 ip 10.10.0.1
  standby 10 priority 100
  standby 10 preempt
 interface vlan 20
  ip address 10.20.0.3 255.255.255.0
  no shutdown
  standby 20 ip 10.20.0.1
  standby 20 priority 100
  standby 20 preempt
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode trunk
 interface g0/5
  switchport mode trunk
 interface g0/4
  no switchport
  ip address 10.0.2.2 255.255.255.252
 ip route 0.0.0.0 0.0.0.0 10.0.2.1
end
config acc1
 hostname acc1
 vlan 10
 vlan 20
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
end
config acc2
 hostname acc2
 vlan 10
 vlan 20
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode trunk
 interface g0/3
  switchport mode access
  switchport access vlan 20
  spanning-tree portfast
end
config acc3
 hostname acc3
end
config r1
 interface loopback0
  ip address 198.51.100.1 255.255.255.255
 ip route 10.0.0.0 255.0.0.0 10.0.1.2
 ip route 10.0.0.0 255.0.0.0 10.0.2.2 10
end`,
    open: 'acc3',
    h: 300,
    tools: {"cable":true},
    goals: [
    { t: 'acc3 has a cable to both core switches', f: function (n, h) { return (h.up('acc3', 'core1') && h.up('acc3', 'core2')); } },
    { t: 'Cleo reaches the provider', f: function (n, h) { return (h.ping('cleo', '198.51.100.1')); } },
    { t: 'Cleo reaches Anna', f: function (n, h) { return (h.ping('cleo', 'anna')); } },
    { t: 'Without core1, Cleo carries on', f: function (n, h) { return (h.without('@power core1 off', 'cleo', '198.51.100.1')); } },
    { t: 'Without core2 too', f: function (n, h) { return (h.without('@power core2 off', 'cleo', '198.51.100.1')); } },
    { t: 'Cleo\'s VLAN 30 stays on her floor', f: function (n, h) { return (!/vlan 30/.test(h.config('acc1')) && !/vlan 30/.test(h.config('acc2'))); }, keep: true }
  ],
    hint: 'Cables: <code>acc3:g0/1</code> to <code>core1:g0/5</code>, <code>acc3:g0/2</code> to <code>core2:g0/5</code>. Port 5 on both is already a trunk.<br>VLAN 30 has to exist on three switches: acc3, core1 and core2. Then comes <code>interface vlan 30</code> with <code>standby 30 ip 10.30.0.1</code> on both cores.',
    solution: `@wire acc3:g0/1 core1:g0/5
@wire acc3:g0/2 core2:g0/5
@acc3
enable
configure terminal
vlan 30
name SALES
interface range g0/1 - 2
switchport mode trunk
interface g0/3
switchport mode access
switchport access vlan 30
spanning-tree portfast
end
@core1
enable
configure terminal
vlan 30
interface vlan 30
ip address 10.30.0.2 255.255.255.0
standby 30 ip 10.30.0.1
standby 30 priority 110
standby 30 preempt
no shutdown
end
@core2
enable
configure terminal
vlan 30
interface vlan 30
ip address 10.30.0.3 255.255.255.0
standby 30 ip 10.30.0.1
standby 30 preempt
no shutdown
end
@wait 45
@cleo
ping -c 2 198.51.100.1`
  }
});

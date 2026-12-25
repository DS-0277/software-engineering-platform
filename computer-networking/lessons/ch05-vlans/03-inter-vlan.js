window.LESSONS.push({
  id: 'inter-vlan',
  title: 'Routing between VLANs',
  summary: 'Router on a stick, and switches that can route.',
  sections: [
    {
      heading: 'The way out of a VLAN',
      html: `
<p>Every VLAN needs a <b>default gateway</b>, an address of a router inside this VLAN. There are two common ways.</p>
<p><b>Router on a stick.</b> The router has one cable, a trunk, to the switch. On this port, it gets one <b>subinterface</b> per VLAN, such as <code>g0/0.10</code> and <code>g0/0.20</code>. Each has a tag number and an IP address. This is cheap, but all traffic between the VLANs runs up and down the same cable.</p>
<p><b>A layer 3 switch.</b> It can route by itself. For each VLAN it gets a virtual interface, called an <b>SVI</b> (<code>interface vlan 10</code>), with the gateway address. This is fast and usual in larger offices.</p>
`,
      examples: [
        { caption: 'Router on a stick', noRun: true, lang: 'text', code: `R1(config)# interface g0/0
R1(config-if)# no shutdown
R1(config-if)# interface g0/0.10
R1(config-subif)# encapsulation dot1q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0
R1(config-subif)# interface g0/0.20
R1(config-subif)# encapsulation dot1q 20
R1(config-subif)# ip address 192.168.20.1 255.255.255.0` },
        { caption: 'The same with a layer 3 switch', noRun: true, lang: 'text', code: `SW1(config)# ip routing
SW1(config)# interface vlan 10
SW1(config-if)# ip address 192.168.10.1 255.255.255.0
SW1(config-if)# no shutdown
SW1(config-if)# interface vlan 20
SW1(config-if)# ip address 192.168.20.1 255.255.255.0
SW1(config-if)# no shutdown` }
      ]
    },
    {
      heading: 'Two typical traps',
      html: `
<ul><li>The subinterface works only if the <b>main interface</b> is switched on. <code>no shutdown</code> belongs to <code>g0/0</code>, not to <code>g0/0.10</code>.</li><li>An SVI is only up if its VLAN <b>exists</b> and at least one port of this VLAN, or a trunk that carries it, is up.</li></ul>
`,
      tip: 'Once a router stands between the VLANs, everything can reach everything again. Now you need rules about who may talk to whom. Chapter 20 shows access lists.'
    }
  ],
  exercises: [
    {
      id: 'inter-vlan-1',
      title: 'Router on a stick',
      instructions: `<p>Office (VLAN 10) and workshop (VLAN 20) are separated. The switch is ready, and <code>g0/8</code> is a trunk. Set up the router <b>R1</b> so that both can reach each other:</p>
<ul><li><code>g0/0.10</code> with 192.168.10.1/24</li><li><code>g0/0.20</code> with 192.168.20.1/24</li></ul>`,
      kind: 'net',
      net: `pc anna 10,24 ip=192.168.10.10/24 gw=192.168.10.1
pc saw 10,76 ip=192.168.20.50/24 gw=192.168.20.1 label="Saw control"
switch sw1 48,50 host=SW1
router r1 86,50 host=R1
anna -- sw1:g0/1
saw -- sw1:g0/2
sw1:g0/8 -- r1:g0/0
config sw1
 vlan 10
  name Office
 vlan 20
  name Workshop
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface g0/8
  switchport mode trunk
end`,
      open: 'r1',
      h: 280,
      cap: 'r1',
      goals: [
      { t: 'The gateway of the office answers', f: function (n, h) { return (h.ping('anna', '192.168.10.1')); } },
      { t: 'The gateway of the workshop answers', f: function (n, h) { return (h.ping('saw', '192.168.20.1')); } },
      { t: 'Anna reaches the saw', f: function (n, h) { return (h.ping('anna', '192.168.20.50')); } }
    ],
      hint: '<code>show ip interface brief</code> shows the state of all interfaces.',
      solution: `@r1
configure terminal
interface g0/0
no shutdown
interface g0/0.10
encapsulation dot1q 10
ip address 192.168.10.1 255.255.255.0
interface g0/0.20
encapsulation dot1q 20
ip address 192.168.20.1 255.255.255.0
end
@wait 40
@r1
show ip interface brief`
    },
    {
      id: 'inter-vlan-2',
      title: 'One packet across two VLANs',
      instructions: `<p>Anna (VLAN 10) sends a packet to the saw (VLAN 20), with a router on a stick.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Anna\'s computer sends the frame to its gateway, without a tag', 'The switch adds the tag 10 and sends it up the trunk', 'The router takes the packet out, and looks up the destination network', 'The router sends it back down with the tag 20', 'The switch removes the tag and delivers it to the saw']
    },
    {
      id: 'inter-vlan-3',
      title: 'Which way fits?',
      instructions: `<p>A company with 300 computers in 12 VLANs moves many large files between the departments. The router on a stick has one 1 Gbit/s cable. What do you recommend?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Longer cables', why: 'Length has nothing to do with it.' },
      { text: 'A second DNS server', why: 'That doesn\'t make file copies faster.' },
      { text: 'A layer 3 switch that routes between the VLANs', why: 'The traffic stays inside the switch, at the speed of its ports.' },
      { text: 'All computers in one VLAN', why: 'Fast, but then everything is open, and every broadcast reaches 300 computers.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is a subinterface like <code>g0/0.20</code> for?', options: ['For a second cable', 'It gives one router port an address in a further, tagged VLAN', 'It makes the port twenty times faster', 'It is a backup port'], answer: 1, explain: 'One physical port, several logical ones, one per VLAN.' },
    { q: 'On a layer 3 switch, <code>interface vlan 20</code> is down. The address is right. What could be missing?', options: ['The DNS name', 'The VLAN 20 itself, or an active port in it', 'A second router', 'A faster CPU'], answer: 1, explain: 'The virtual interface follows the state of its VLAN.' },
    { q: 'Why is a router on a stick slower than a layer 3 switch?', options: ['It uses longer addresses', 'All traffic between the VLANs passes the one trunk cable twice', 'It encrypts everything', 'It can only do 10 VLANs'], answer: 1, explain: 'Up with one tag, down with the other.' }
  ],
  project:
  {
    id: 'inter-vlan-p',
    title: 'The switch becomes the router',
    instructions: `<p>The router R1 is too slow and gets removed. The layer 3 switch <b>SW1</b> takes over. Give it the gateway addresses for all three VLANs and switch on routing.</p>
<div class="tbl"><table><tr><th>VLAN</th><th>Gateway</th></tr><tr><td>10</td><td>192.168.10.1/24</td></tr><tr><td>20</td><td>192.168.20.1/24</td></tr><tr><td>30</td><td>192.168.30.1/24</td></tr></table></div>
<p>VLAN 30 (Cameras, port g0/3) doesn't exist yet.</p>`,
    kind: 'net',
    net: `pc anna 12,16 ip=192.168.10.10/24 gw=192.168.10.1
pc saw 12,84 ip=192.168.20.50/24 gw=192.168.20.1 label="Saw control"
switch sw1 50,50 host=SW1
camera cam 88,50 ip=192.168.30.21/24 gw=192.168.30.1 label=Camera
anna -- sw1:g0/1
saw -- sw1:g0/2
cam -- sw1:g0/3
config sw1
 vlan 10
  name Office
 vlan 20
  name Workshop
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
end`,
    open: 'sw1',
    h: 300,
    cap: 'sw1',
    goals: [
    { t: 'Anna reaches her gateway', f: function (n, h) { return (h.ping('anna', '192.168.10.1')); } },
    { t: 'Anna reaches the saw', f: function (n, h) { return (h.ping('anna', '192.168.20.50')); } },
    { t: 'Anna reaches the camera', f: function (n, h) { return (h.ping('anna', '192.168.30.21')); } },
    { t: 'VLAN 30 is called Cameras', f: function (n, h) { return (/30\s+Cameras/.test(h.show('sw1', 'show vlan brief'))); } },
    { t: 'Everything is saved', f: function (n, h) { return (/ip routing/.test(h.show('sw1', 'show startup-config'))); } }
  ],
    hint: '<code>ip routing</code> switches routing on. Without it, the switch has addresses but passes nothing on.',
    solution: `@sw1
configure terminal
ip routing
vlan 30
name Cameras
interface g0/3
switchport mode access
switchport access vlan 30
interface vlan 10
ip address 192.168.10.1 255.255.255.0
no shutdown
interface vlan 20
ip address 192.168.20.1 255.255.255.0
no shutdown
interface vlan 30
ip address 192.168.30.1 255.255.255.0
no shutdown
end
copy running-config startup-config
@wait 40`
  }
});

window.LESSONS.push({
  id: 'vlans-why',
  title: 'One switch, several networks',
  summary: 'Why and how to split a network with VLANs.',
  sections: [
    {
      heading: 'The problem',
      html: `
<p>At Birch & Co., everything hangs on the same switch: the office, the cameras, and the guests in the shop. Every guest could try to reach the accounting computer, and every broadcast disturbs everybody. Separate switches would solve this, but they cost money and cables.</p>
<p>A <b>VLAN</b> (virtual LAN) splits one switch into several. Each port belongs to a VLAN with a number from 1 to 4094. The switch behaves as if it had been cut with a saw: a frame from VLAN 10 never leaves through a port of VLAN 20. Not even a broadcast does.</p>
`
    },
    {
      heading: 'One VLAN, one IP network',
      html: `
<p>Devices in different VLANs can't exchange frames, so they can't use ARP either. Give every VLAN its <b>own IP network</b>. A common habit is to make the numbers match:</p>
<div class="tbl"><table><tr><th>VLAN</th><th>Name</th><th>Network</th></tr><tr><td>10</td><td>Office</td><td>192.168.10.0/24</td></tr><tr><td>20</td><td>Workshop</td><td>192.168.20.0/24</td></tr><tr><td>30</td><td>Cameras</td><td>192.168.30.0/24</td></tr><tr><td>90</td><td>Guests</td><td>192.168.90.0/24</td></tr></table></div>
<p>If two VLANs should talk to each other after all, a <b>router</b> has to stand between them. And there you can decide what is allowed.</p>
`
    },
    {
      heading: 'On the switch',
      html: `
<p>First create the VLAN and give it a name, then assign the ports. A port for a normal device is an <b>access port</b>.</p>
<p><code>show vlan brief</code> shows all VLANs with their ports. A new switch has all ports in VLAN 1.</p>
`,
      examples: [
        { caption: 'Create a VLAN and put a port into it', noRun: true, lang: 'text', code: `SW1(config)# vlan 10
SW1(config-vlan)# name Office
SW1(config-vlan)# exit
SW1(config)# interface g0/1
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10` }
      ],
      tip: 'A phone on the desk often shares its cable with the computer. For this, a port can have a second, tagged VLAN: <code>switchport voice vlan 40</code>.'
    }
  ],
  exercises: [
    {
      id: 'vlans-why-1',
      title: 'Separate office and guests',
      instructions: `<p>All four computers are in VLAN 1. Create VLAN <b>10</b> with the name <code>Office</code> and VLAN <b>90</b> with the name <code>Guests</code>, and assign the ports:</p>
<ul><li>g0/1 and g0/2: Office</li><li>g0/3 and g0/4: Guests</li></ul>`,
      kind: 'net',
      net: `pc anna 14,18 ip=192.168.10.10/24
pc ben 14,82 ip=192.168.10.11/24
switch sw1 50,50 host=SW1
laptop guest1 86,18 ip=192.168.10.50/24 label="Guest 1"
phone guest2 86,82 ip=192.168.10.51/24 label="Guest 2"
anna -- sw1:g0/1
ben -- sw1:g0/2
guest1 -- sw1:g0/3
guest2 -- sw1:g0/4`,
      open: 'sw1',
      h: 260,
      cap: '*',
      goals: [
      { t: 'VLAN 10 is called Office', f: function (n, h) { return (/10\s+Office/.test(h.show('sw1', 'show vlan brief'))); } },
      { t: 'VLAN 90 is called Guests', f: function (n, h) { return (/90\s+Guests/.test(h.show('sw1', 'show vlan brief'))); } },
      { t: 'Anna and Ben are in VLAN 10', f: function (n, h) { return (h.port('sw1', 'g0/1').sw.vlan === 10 && h.port('sw1', 'g0/2').sw.vlan === 10); } },
      { t: 'The guests are in VLAN 90', f: function (n, h) { return (h.port('sw1', 'g0/3').sw.vlan === 90 && h.port('sw1', 'g0/4').sw.vlan === 90); } },
      { t: 'Anna and Ben reach each other', f: function (n, h) { return (h.ping('anna', '192.168.10.11')); }, keep: true },
      { t: 'A guest can\'t reach Anna any more', f: function (n, h) { return (!h.ping('guest1', '192.168.10.10')); } }
    ],
      hint: '<code>interface range g0/1 - 2</code> works on both ports at once.',
      solution: `@sw1
configure terminal
vlan 10
name Office
vlan 90
name Guests
exit
interface range g0/1 - 2
switchport mode access
switchport access vlan 10
interface range g0/3 - 4
switchport mode access
switchport access vlan 90
end
show vlan brief`
    },
    {
      id: 'vlans-why-2',
      title: 'Same address range, different VLAN',
      instructions: `<p>In the lab, the guests have addresses from the same network as Anna: 192.168.10.x. Why can't they reach her all the same?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The guests need a password', why: 'VLANs know no passwords.' },
      { text: 'The ARP question stays inside VLAN 90, so nobody answers', why: 'Without the MAC address, no packet leaves.' },
      { text: 'The switch compares the IP addresses and blocks them', why: 'A switch doesn\'t look at IP addresses here, only at the VLAN of the port.' },
      { text: 'The computers have a firewall', why: 'They don\'t have one in this lab.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What happens to a broadcast from a port in VLAN 20?', options: ['It reaches all ports of the switch', 'It reaches all other ports in VLAN 20', 'It reaches the router only', 'It is thrown away'], answer: 1, explain: 'A VLAN is its own broadcast domain.' },
    { q: 'Two computers in different VLANs need to talk. What do you need?', options: ['A longer cable', 'The same MAC address', 'A router, or a switch that can route', 'Nothing, the switch does it by itself'], answer: 2, explain: 'Between VLANs, the way always leads through a device that routes.' },
    { q: 'On a new switch, in which VLAN are the ports?', options: ['1', '0', '10', 'In none'], answer: 0, explain: 'That is why many people leave VLAN 1 empty and use other numbers on purpose.' }
  ],
  project:
  {
    id: 'vlans-why-p',
    title: 'A VLAN plan',
    instructions: `<p>Make a VLAN plan for Birch & Co. There are 12 office computers, 6 machines in the workshop, 8 cameras, phones, guests, and the switches themselves need addresses too. For each VLAN give a number, a name, a network, and one sentence about who may talk to whom.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The plan', placeholder: 'VLAN ... , name ... , network ...', rows: 4 }, { label: 'Who may talk to whom', placeholder: '...', rows: 4 }],
    checklist: ['Numbers and networks follow a pattern', 'Guests and cameras are separated from the office', 'There is a VLAN for managing the devices'],
    model: `<div class="tbl"><table><tr><th>VLAN</th><th>Name</th><th>Network</th></tr><tr><td>10</td><td>Office</td><td>192.168.10.0/24</td></tr><tr><td>20</td><td>Workshop</td><td>192.168.20.0/24</td></tr><tr><td>30</td><td>Cameras</td><td>192.168.30.0/24</td></tr><tr><td>40</td><td>Phones</td><td>192.168.40.0/24</td></tr><tr><td>90</td><td>Guests</td><td>192.168.90.0/24</td></tr><tr><td>99</td><td>Management</td><td>192.168.99.0/24</td></tr></table></div>
<p><b>Office</b> may open the workshop machines and the camera recorder. <b>Workshop machines</b> may only answer, and they reach one file server. <b>Cameras</b> talk to the recorder and to nobody else, above all not to the internet. <b>Phones</b> only reach the telephone system. <b>Guests</b> only reach the internet. <b>Management</b> may be reached only from Tom's computer, because whoever controls the switches controls everything. VLAN 1 stays empty.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

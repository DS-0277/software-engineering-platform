window.LESSONS.push({
  id: 'fix-vlans',
  title: 'Break-fix: VLANs and loops',
  summary: 'Five faults in VLANs, trunks and spanning tree.',
  sections: [
    {
      heading: 'Three commands find most of it',
      html: `
<ol><li><code>show vlan brief</code>: is the port in the right VLAN? Does the VLAN exist here at all?</li><li><code>show interfaces trunk</code>: is the link a trunk on <b>both</b> sides? Is the VLAN in all lists?</li><li><code>show spanning-tree</code>: is a port blocked that shouldn't be? Who is the root?</li></ol>
<p>Always ask yourself: "<b>Up to where</b> does the frame get?" Go from switch to switch along the path, and look in <code>show mac address-table vlan 10</code> whether the sender appears there. Where it no longer appears, there is the fault.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-vlans-1',
      title: 'Ticket 1: the new colleague',
      instructions: `<p>"Dan started today. He can't reach anything." Anna sits next to him and has no problems.</p>`,
      kind: 'net',
      net: `pc anna 14,20 ip=192.168.10.10/24
pc dan 14,80 ip=192.168.10.14/24
switch sw1 50,50 host=SW1
server files 86,50 ip=192.168.10.90/24 label="File server"
anna -- sw1:g0/1
dan -- sw1:g0/4
files -- sw1:g0/8
config sw1
 vlan 10
  name Office
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode access
  switchport access vlan 10
end`,
      open: 'sw1',
      h: 280,
      cap: 'sw1',
      goals: [
      { t: 'Dan reaches the file server', f: function (n, h) { return (h.ping('dan', '192.168.10.90')); } },
      { t: 'Anna reaches the file server', f: function (n, h) { return (h.ping('anna', '192.168.10.90')); }, keep: true },
      { t: 'Dan\'s port is an access port in VLAN 10', f: function (n, h) { return (h.port('sw1', 'g0/4').sw.vlan === 10); } }
    ],
      solution: `@sw1
show vlan brief
configure terminal
interface g0/4
switchport mode access
switchport access vlan 10
end
@wait 40`
    },
    {
      id: 'fix-vlans-2',
      title: 'Ticket 2: one VLAN too few',
      instructions: `<p>"Since the change on Friday, the workshop upstairs is cut off. The office works." The change on Friday was about cameras.</p>`,
      kind: 'net',
      net: `pc anna 6,16 ip=192.168.10.10/24
pc saw 6,84 ip=192.168.20.50/24 label="Saw control"
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 94,16 ip=192.168.10.11/24
server plan 94,84 ip=192.168.20.90/24 label="Plan server"
anna -- sw1:g0/1
saw -- sw1:g0/2
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
plan -- sw2:g0/2
config sw1
 vlan 10
 vlan 20
 vlan 30
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 10,30
end
config sw2
 vlan 10
 vlan 20
 vlan 30
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 10,20,30
end`,
      open: 'sw1',
      h: 280,
      cap: 'sw1',
      goals: [
      { t: 'The saw reaches the plan server', f: function (n, h) { return (h.ping('saw', '192.168.20.90')); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.10.11')); }, keep: true },
      { t: 'VLAN 30 is still allowed on both sides', f: function (n, h) { return (['sw1', 'sw2'].every((d) => /Gi0\/8\s+10,20,30\s*$/m.test(h.show(d, 'show interfaces trunk')))); } }
    ],
      hint: 'Compare <code>show interfaces trunk</code> on both switches.',
      solution: `@sw1
show interfaces trunk
configure terminal
interface g0/8
switchport trunk allowed vlan add 20
end
@wait 40`
    },
    {
      id: 'fix-vlans-3',
      title: 'Ticket 3: ghosts in the guest network',
      instructions: `<p>"A visitor told us that he can see our printer from the guest Wi-Fi." (Anna)</p>
<p>The guest computer is in VLAN 90, the printer in VLAN 10. Both switches claim that everything is separate. Read the warnings in the log with <code>show logging</code>, then use the native VLAN <b>999</b> on both sides of the trunk.</p>`,
      kind: 'net',
      net: `laptop guest 6,50 ip=192.168.10.99/24 label=Guest
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
printer prn 94,50 ip=192.168.10.30/24 label=Printer
guest -- sw1:g0/3
sw1:g0/8 -- sw2:g0/8
prn -- sw2:g0/1
config sw1
 vlan 10
  name Office
 vlan 90
  name Guests
 interface g0/3
  switchport mode access
  switchport access vlan 90
 interface g0/8
  switchport mode trunk
  switchport trunk native vlan 90
end
config sw2
 vlan 10
  name Office
 vlan 90
  name Guests
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
  switchport trunk native vlan 10
end`,
      open: 'sw1',
      h: 280,
      cap: 'sw1',
      goals: [
      { t: 'Both sides use the native VLAN 999', f: function (n, h) { return (['sw1', 'sw2'].every((d) => +h.port(d, 'g0/8').sw.native === 999)); } },
      { t: 'The guest can\'t reach the printer any more', f: function (n, h) { return (!h.ping('guest', '192.168.10.30')); } },
      { t: 'Both ports are still trunks', f: function (n, h) { return (['sw1', 'sw2'].every((d) => /Gi0\/8.*trunking/.test(h.show(d, 'show interfaces trunk'))) && +h.port('sw1', 'g0/8').sw.native === 999); } }
    ],
      hint: 'Frames of the native VLAN have no tag. SW1 sends VLAN 90 without a tag, and SW2 thinks that untagged means VLAN 10.',
      solution: `@sw1
show logging
configure terminal
vlan 999
interface g0/8
switchport trunk native vlan 999
end
@sw2
configure terminal
vlan 999
interface g0/8
switchport trunk native vlan 999
end
@wait 60`
    },
    {
      id: 'fix-vlans-4',
      title: 'Ticket 4: the port that switches itself off',
      instructions: `<p>"The socket at the meeting table is dead." Tom has already changed the cable. Find the reason, remove the cause, and bring the port back. Leave the protection switched on.</p>`,
      kind: 'net',
      net: `pc anna 12,50 ip=192.168.1.10/24
switch sw1 46,50 host=SW1
switch mini 82,30 host=Mini-Switch label="Mini switch"
laptop lena 82,84 ip=192.168.1.12/24
anna -- sw1:g0/1
mini:g0/1 -- sw1:g0/5
config sw1
 interface g0/5
  description Meeting table
  spanning-tree portfast
  spanning-tree bpduguard enable
end`,
      open: 'sw1',
      h: 280,
      capture: false,
      goals: [
      { t: 'Lena\'s laptop is connected directly to the port g0/5', f: function (n, h) { return (n.links.some((l) => [l.a.id, l.b.id].join().includes('GigabitEthernet0/5') && [l.a.dev.name, l.b.dev.name].includes('lena'))); } },
      { t: 'Lena reaches Anna', f: function (n, h) { return (h.ping('lena', '192.168.1.10')); } },
      { t: 'BPDU guard is still on', f: function (n, h) { return (/bpduguard enable/.test(h.show('sw1', 'show running-config interface g0/5'))); }, keep: true }
    ],
      hint: 'Pull the cable of the mini switch on the map, connect Lena\'s laptop to g0/5, and then: <code>shutdown</code>, <code>no shutdown</code>.',
      solution: `@sw1
show interfaces status err-disabled
@unwire sw1:g0/5
@wire lena:eth0 sw1:g0/5
@sw1
configure terminal
interface g0/5
shutdown
no shutdown
end
@wait 40`
    }
  ],
  quiz: [
    { q: 'A computer hangs in VLAN 20, but the switch at the other end of the trunk has no VLAN 20. What happens to its frames there?', options: ['They are delivered to VLAN 1', 'They are thrown away', 'They are sent back', 'The switch creates the VLAN by itself'], answer: 1, explain: 'A switch only passes on VLANs that it knows.' },
    { q: 'Which sign points to a native VLAN mismatch?', options: ['The trunk is down', 'Devices of one VLAN suddenly see devices of another one, or some VLAN doesn\'t work across the trunk, and the log shows warnings', 'All computers get the same IP address', 'The switch gets hot'], answer: 1, explain: 'The link looks healthy. That makes this fault so nasty.' },
    { q: 'You follow a frame through three switches. SW1 and SW2 show the sender in their MAC table, SW3 doesn\'t. Where do you look?', options: ['At the sender', 'At the link between SW2 and SW3', 'At the internet connection', 'At SW1'], answer: 1, explain: 'The frame has reached SW2 and didn\'t arrive at SW3.' }
  ],
  project:
  {
    id: 'fix-vlans-p',
    title: 'Ticket 5: Monday morning',
    instructions: `<p>"The office on the first floor is slow, Cleo can't reach anything, and nobody can reach the cameras." Three complaints, three different causes. Repair them all.</p>
<p>What should be: the VLANs 10 (Office) and 30 (Cameras) on both switches, a trunk between them, SW-Core as root for both VLANs, and Cleo in VLAN 10.</p>`,
    kind: 'net',
    net: `server files 6,16 ip=192.168.10.90/24 label="File server"
server rec 6,84 ip=192.168.30.5/24 label=Recorder
switch core 34,50 host=SW-Core
switch floor 66,50 host=SW-Floor1
pc cleo 94,16 ip=192.168.10.13/24
camera cam 94,84 ip=192.168.30.21/24 label=Camera
files -- core:g0/1
rec -- core:g0/2
core:g0/8 -- floor:g0/8
cleo -- floor:g0/1
cam -- floor:g0/2
config core
 vlan 10
  name Office
 vlan 30
  name Cameras
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 30
 interface g0/8
  switchport mode trunk
end
config floor
 vlan 10
  name Office
 vlan 30
  name Cameras
  shutdown
 vlan 100
 spanning-tree vlan 10,30 priority 4096
 interface g0/1
  switchport mode access
  switchport access vlan 100
 interface g0/2
  switchport mode access
  switchport access vlan 30
 interface g0/8
  switchport mode trunk
end`,
    open: 'floor',
    h: 300,
    cap: 'floor',
    goals: [
    { t: 'Cleo reaches the file server', f: function (n, h) { return (h.ping('cleo', '192.168.10.90')); } },
    { t: 'The recorder reaches the camera', f: function (n, h) { return (h.ping('rec', '192.168.30.21')); } },
    { t: 'SW-Core is the root for VLAN 10 and VLAN 30', f: function (n, h) { return (['10', '30'].every((v) => /This bridge is the root/.test(h.show('core', 'show spanning-tree vlan ' + v)))); } },
    { t: 'Both switches are saved', f: function (n, h) { return (!/vlan 30\s+name Cameras\s+shutdown/.test(h.show('floor', 'show startup-config')) && !/access vlan 100/.test(h.show('floor', 'show startup-config')) && /spanning-tree vlan 10/.test(h.show('core', 'show startup-config'))); } }
  ],
    hint: '<code>spanning-tree vlan 10,30 root primary</code> on SW-Core only works if its number gets lower than 4096. Take the low number away from SW-Floor1.',
    solution: `@floor
show vlan brief
configure terminal
vlan 30
no shutdown
interface g0/1
switchport access vlan 10
exit
spanning-tree vlan 10,30 priority 32768
end
copy running-config startup-config
@core
configure terminal
spanning-tree vlan 10,30 root primary
end
copy running-config startup-config
@wait 60`
  }
});

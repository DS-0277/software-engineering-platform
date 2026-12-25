window.LESSONS.push({
  id: 'trunks',
  title: 'Trunks',
  summary: '802.1Q tags, the native VLAN, and lists of allowed VLANs.',
  sections: [
    {
      heading: 'Several VLANs, one cable',
      html: `
<p>The office has a second switch now. Both know VLAN 10 and VLAN 20. Should you lay one cable per VLAN between them? No: one link can carry them all, if every frame says where it belongs. Such a link is called a <b>trunk</b>.</p>
`
    },
    {
      heading: 'The tag',
      html: `
<p>On a trunk, the switch puts four extra bytes into the Ethernet header, the <b>802.1Q tag</b>. Most important in it is the VLAN number. The switch at the other end reads the tag, takes it out, and delivers the frame only to ports of this VLAN. The computers never notice anything.</p>
`
    },
    {
      heading: 'The native VLAN',
      html: `
<p>On each trunk, there is one VLAN whose frames travel <b>without a tag</b>, the <b>native VLAN</b>. By default that is VLAN 1. Both ends must agree on it. If they don't, frames change from one VLAN into another, without any error message to the user. A good habit is to choose an unused number at both ends: <code>switchport trunk native vlan 999</code>.</p>
`
    },
    {
      heading: 'Allowed VLANs',
      html: `
<p>By default, a trunk carries all VLANs. It is cleaner to list only those that are needed at the other end: <code>switchport trunk allowed vlan 10,20</code>. To add one later, use <b>add</b>:</p>
<p><code>switchport trunk allowed vlan add 30</code></p>
<p>If you forget the word <code>add</code>, the new list replaces the old one, and the others are cut off. This is one of the most famous mistakes in this job.</p>
`,
      examples: [
        { caption: 'A trunk with everything it needs', noRun: true, lang: 'text', code: `SW1(config)# interface g0/8
SW1(config-if)# description to SW2
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk native vlan 999
SW1(config-if)# switchport trunk allowed vlan 10,20
SW1(config-if)# switchport nonegotiate` }
      ]
    }
  ],
  exercises: [
    {
      id: 'trunks-1',
      title: 'Connect two floors',
      instructions: `<p>The switches know their VLANs, but the link between them is still an access port in VLAN 1. Make <code>g0/8</code> on <b>both</b> switches a trunk that carries only VLAN 10 and 20.</p>`,
      kind: 'net',
      net: `pc anna 8,18 ip=192.168.10.10/24
pc cleo 8,82 ip=192.168.20.13/24
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 92,18 ip=192.168.10.11/24
pc dan 92,82 ip=192.168.20.14/24
anna -- sw1:g0/1
cleo -- sw1:g0/2
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
dan -- sw2:g0/2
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
end
config sw2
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
      h: 260,
      cap: 'sw1',
      goals: [
      { t: 'Anna reaches Ben on the other floor', f: function (n, h) { return (h.ping('anna', '192.168.10.11')); } },
      { t: 'Cleo reaches Dan', f: function (n, h) { return (h.ping('cleo', '192.168.20.14')); } },
      { t: 'The trunk allows only VLAN 10 and 20 on both sides', f: function (n, h) { return (['sw1', 'sw2'].every((d) => /Gi0\/8\s+10,20\s*$/m.test(h.show(d, 'show interfaces trunk')))); } }
    ],
      hint: 'On both switches: <code>interface g0/8</code>, <code>switchport mode trunk</code>, <code>switchport trunk allowed vlan 10,20</code>.',
      solution: `@sw1
configure terminal
interface g0/8
switchport mode trunk
switchport trunk allowed vlan 10,20
end
@sw2
configure terminal
interface g0/8
switchport mode trunk
switchport trunk allowed vlan 10,20
end
@wait 40
@sw1
show interfaces trunk`
    },
    {
      id: 'trunks-2',
      title: 'Access or trunk?',
      instructions: `<p>What kind of port does each of these need?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Access port', 'Trunk'],
      items: [
      { text: 'A computer', bucket: 'Access port', why: '' },
      { text: 'A camera', bucket: 'Access port', why: '' },
      { text: 'A printer', bucket: 'Access port', why: '' },
      { text: 'The link to another switch', bucket: 'Trunk', why: '' },
      { text: 'An access point that offers one Wi-Fi for staff and one for guests', bucket: 'Trunk', why: 'Each Wi-Fi network belongs to its own VLAN.' },
      { text: 'A server that runs virtual machines in several VLANs', bucket: 'Trunk', why: '' }
    ]
    },
    {
      id: 'trunks-3',
      title: 'The missing word',
      instructions: `<p>On a trunk with the VLANs 10, 20 and 30, Tom types <code>switchport trunk allowed vlan 40</code>. What happens?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'VLAN 40 is added', why: 'That would need the word <code>add</code>.' },
      { text: 'Only VLAN 40 passes, and 10, 20 and 30 are cut off', why: 'Without <code>add</code>, the line replaces the whole list.' },
      { text: 'The switch asks whether he is sure', why: 'It doesn\'t. It simply does it.' },
      { text: 'Nothing, because VLAN 40 doesn\'t exist', why: 'The list is changed all the same.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does the 802.1Q tag contain above all?', options: ['The IP address', 'The number of the VLAN', 'The password of the trunk', 'The name of the switch'], answer: 1, explain: 'Twelve bits are used for the VLAN number, which gives the numbers up to 4094.' },
    { q: 'What is special about the native VLAN?', options: ['It is faster', 'It is encrypted', 'Its frames travel without a tag on the trunk', 'It exists only on Cisco switches'], answer: 2, explain: 'Both ends must use the same number, otherwise frames change the VLAN.' },
    { q: 'VLAN 30 works on each switch alone, but not between them. What do you check first?', options: ['The IP address of the switches', 'Whether the trunk allows VLAN 30 on both sides, and whether the VLAN exists on both', 'The length of the cable', 'The DNS server'], answer: 1, explain: '<code>show interfaces trunk</code> answers both questions.' }
  ],
  project:
  {
    id: 'trunks-p',
    title: 'A third VLAN across the trunk',
    instructions: `<p>The cameras get their own VLAN <b>30</b> with the name <code>Cameras</code>. The camera hangs on SW2, port g0/3. The recorder hangs on SW1, port g0/3.</p>
<p>Set up everything that is needed on both switches. The two existing VLANs must not lose their connection, not even for a moment.</p>`,
    kind: 'net',
    net: `pc anna 6,14 ip=192.168.10.10/24
server rec 6,86 ip=192.168.30.5/24 label=Recorder
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 94,14 ip=192.168.10.11/24
camera cam 94,86 ip=192.168.30.21/24 label=Camera
anna -- sw1:g0/1
rec -- sw1:g0/3
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
cam -- sw2:g0/3
config sw1
 vlan 10
  name Office
 vlan 20
  name Workshop
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 10,20
end
config sw2
 vlan 10
  name Office
 vlan 20
  name Workshop
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 10,20
end`,
    open: 'sw1',
    h: 260,
    cap: 'sw1',
    goals: [
    { t: 'The recorder reaches the camera', f: function (n, h) { return (h.ping('rec', '192.168.30.21')); } },
    { t: 'VLAN 30 is called Cameras on both switches', f: function (n, h) { return (['sw1', 'sw2'].every((d) => /30\s+Cameras/.test(h.show(d, 'show vlan brief')))); } },
    { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.10.11')); }, keep: true },
    { t: 'The trunk carries 10, 20 and 30', f: function (n, h) { return (['sw1', 'sw2'].every((d) => /Gi0\/8\s+10,20,30\s*$/m.test(h.show(d, 'show interfaces trunk')))); } }
  ],
    hint: 'Three steps on each switch: create the VLAN, assign the port, extend the trunk with <code>add</code>.',
    solution: `@sw1
configure terminal
vlan 30
name Cameras
interface g0/3
switchport mode access
switchport access vlan 30
interface g0/8
switchport trunk allowed vlan add 30
end
@sw2
configure terminal
vlan 30
name Cameras
interface g0/3
switchport mode access
switchport access vlan 30
interface g0/8
switchport trunk allowed vlan add 30
end
@wait 40`
  }
});

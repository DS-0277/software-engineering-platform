window.LESSONS.push({
  id: 'etherchannel',
  title: 'Two cables as one',
  summary: 'EtherChannel and LACP, and how traffic is shared out.',
  sections: [
    {
      heading: 'Use both cables',
      html: `
<p>With spanning tree, the second cable between two switches lies idle. An <b>EtherChannel</b> (others say <b>link aggregation</b>, LAG or bond) joins up to eight cables into <b>one logical link</b>. Spanning tree sees only one link and blocks nothing. If a cable breaks, the rest carries on.</p>
`
    },
    {
      heading: 'LACP makes the deal',
      html: `
<p>Both ends have to know that the cables belong together. The standard for this is <b>LACP</b> (802.3ad).</p>
<div class="tbl"><table><tr><th>Setting</th><th>Behaviour</th></tr><tr><td><code>active</code></td><td>Asks the other side</td></tr><tr><td><code>passive</code></td><td>Answers, but doesn't ask</td></tr><tr><td><code>on</code></td><td>Bundles without asking. Dangerous if the other side doesn't</td></tr></table></div>
<p><code>active</code> with <code>active</code> is the best choice, and <code>active</code> with <code>passive</code> works too. <b>Two passive sides wait for each other for ever.</b></p>
<p>From now on, change settings on the <b>port-channel</b>, not on the single ports. All ports of a bundle need the same speed, duplex and VLAN settings. <code>show etherchannel summary</code> shows the state: <b>P</b> means bundled, <b>s</b> or <b>I</b> mean that something is wrong, and <code>SU</code> means that the channel is in use.</p>
`,
      examples: [
        { caption: 'Two ports become one channel', noRun: true, lang: 'text', code: `SW1(config)# interface range g0/7 - 8
SW1(config-if-range)# channel-group 1 mode active
SW1(config-if-range)# exit
SW1(config)# interface port-channel 1
SW1(config-if)# switchport mode trunk` }
      ]
    },
    {
      heading: 'Two cables don\'t make one download twice as fast',
      html: `
<p>The switch decides per <b>flow</b> which cable to take. It works out a number from the addresses, for example source and destination IP. The same pair always gets the same cable, so that packets stay in order. One copy job between two computers never gets more than the speed of one cable. Many computers together share both.</p>
`
    }
  ],
  exercises: [
    {
      id: 'etherchannel-1',
      title: 'Bundle the links',
      instructions: `<p>Between SW1 and SW2 lie two cables, and spanning tree blocks one of them. Join them:</p>
<ol><li>Look first: <code>show spanning-tree</code>.</li><li>On both switches, make <code>g0/7</code> and <code>g0/8</code> the channel group <b>1</b> with LACP, <code>mode active</code>.</li><li>Check with <code>show etherchannel summary</code>.</li></ol>`,
      kind: 'net',
      net: `pc anna 8,50 ip=192.168.1.10/24
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 92,50 ip=192.168.1.11/24
anna -- sw1:g0/1
sw1:g0/7 -- sw2:g0/7
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1`,
      open: 'sw1',
      h: 300,
      capture: false,
      goals: [
      { t: 'Both ports of SW1 are bundled', f: function (n, h) { return ((h.show('sw1', 'show etherchannel summary').match(/\(P\)/g) || []).length === 2); } },
      { t: 'Both ports of SW2 are bundled', f: function (n, h) { return ((h.show('sw2', 'show etherchannel summary').match(/\(P\)/g) || []).length === 2); } },
      { t: 'The channel uses LACP', f: function (n, h) { return (/LACP/.test(h.show('sw1', 'show etherchannel summary'))); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); }, keep: true }
    ],
      hint: '<code>interface range g0/7 - 8</code>, then <code>channel-group 1 mode active</code>. The same on the other side.',
      solution: `@sw1
show spanning-tree
configure terminal
interface range g0/7 - 8
channel-group 1 mode active
end
@sw2
configure terminal
interface range g0/7 - 8
channel-group 1 mode active
end
@wait 60
@sw1
show etherchannel summary`
    },
    {
      id: 'etherchannel-2',
      title: 'The copy isn\'t faster',
      instructions: `<p>Tom bundles four 1 Gbit/s cables. One big copy between two servers still runs at 940 Mbit/s. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Spanning tree blocks three cables', why: 'It sees the bundle as one link.' },
      { text: 'LACP only uses one cable', why: 'It uses all four, but one flow stays on one of them.' },
      { text: 'A single conversation always stays on one cable, so that its packets keep their order', why: 'For one fast copy, you need a faster link, for example 10 Gbit/s.' },
      { text: 'The servers are too old', why: '940 Mbit/s is exactly what one gigabit link can carry.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which pair of LACP settings does NOT form a bundle?', options: ['active and active', 'active and passive', 'passive and passive', 'passive and active'], answer: 2, explain: 'Somebody has to begin.' },
    { q: 'Where do you change the VLAN list of a bundle?', options: ['On the first cable', 'On every cable with a different value', 'On the port-channel interface', 'On the router'], answer: 2, explain: 'The channel passes its settings on to its member ports.' },
    { q: 'Why does spanning tree not block a cable of an EtherChannel?', options: ['Because it is switched off there', 'Because it sees the whole bundle as a single link', 'Because the cables are too fast', 'Because LACP has a higher priority'], answer: 1, explain: 'One logical link can\'t form a loop with itself.' }
  ],
  project:
  {
    id: 'etherchannel-p',
    title: 'The bundle that never forms',
    instructions: `<p>Two switches, two cables, and no bundle. A colleague set it up in a hurry. Find <b>two</b> mistakes, and make the channel a trunk for the VLANs 10 and 20 on both sides.</p>`,
    kind: 'net',
    net: `pc anna 8,18 ip=192.168.10.10/24
pc cleo 8,82 ip=192.168.20.13/24
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 92,18 ip=192.168.10.11/24
pc dan 92,82 ip=192.168.20.14/24
anna -- sw1:g0/1
cleo -- sw1:g0/2
sw1:g0/7 -- sw2:g0/7
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
dan -- sw2:g0/2
config sw1
 vlan 10
 vlan 20
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface range g0/7 - 8
  switchport mode trunk
  channel-group 1 mode passive
 interface port-channel 1
  switchport mode trunk
end
config sw2
 vlan 10
 vlan 20
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface range g0/7 - 8
  channel-group 1 mode passive
end`,
    open: 'sw1',
    h: 300,
    capture: false,
    goals: [
    { t: 'All four ports are bundled', f: function (n, h) { return (['sw1', 'sw2'].every((d) => (h.show(d, 'show etherchannel summary').match(/\(P\)/g) || []).length === 2)); } },
    { t: 'Anna reaches Ben in VLAN 10', f: function (n, h) { return (h.ping('anna', '192.168.10.11')); } },
    { t: 'Cleo reaches Dan in VLAN 20', f: function (n, h) { return (h.ping('cleo', '192.168.20.14')); } }
  ],
    hint: 'On SW2, the port-channel isn\'t a trunk yet.',
    solution: `@sw1
show etherchannel summary
configure terminal
interface range g0/7 - 8
channel-group 1 mode active
end
@sw2
configure terminal
interface port-channel 1
switchport mode trunk
interface range g0/7 - 8
switchport mode trunk
end
@wait 60
@sw1
show etherchannel summary`
  }
});

window.LESSONS.push({
  id: 'rapid-stp',
  title: 'Faster and safer spanning tree',
  summary: 'Rapid PVST+, PortFast, BPDU guard, root guard and loop guard.',
  sections: [
    {
      heading: 'Old and new',
      html: `
<p>The first version of spanning tree waited up to 50 seconds before a blocked port took over. <b>Rapid spanning tree</b> (RSTP) asks its neighbour directly and usually needs less than a second. On Cisco switches, there is one tree per VLAN: <code>spanning-tree mode rapid-pvst</code>. Other makers often use MST, where several VLANs share one tree.</p>
`
    },
    {
      heading: 'PortFast: for computers only',
      html: `
<p>When you plug in a computer, the switch first listens for some seconds whether another switch might be there. During this time nothing works, and a computer that asks for an address too early gets none. At ports for normal devices, there can't be a loop, so you skip the waiting:</p>
<p><code>spanning-tree portfast</code></p>
<p>Never do this on a link to another switch.</p>
`
    },
    {
      heading: 'Guards',
      html: `
<p>Switches talk about the tree with small frames called <b>BPDUs</b>. Each guard watches for a BPDU, or for its absence:</p>
<div class="tbl"><table><tr><th>Guard</th><th>Watches</th><th>And then</th></tr><tr><td><b>BPDU guard</b></td><td>A BPDU arrives at a computer port: somebody connected a switch</td><td>Switches the port off (<code>err-disabled</code>)</td></tr><tr><td><b>Root guard</b></td><td>A better root appears behind this port</td><td>Blocks the port until that is over</td></tr><tr><td><b>Loop guard</b></td><td>BPDUs suddenly stop at a blocked port</td><td>Keeps it blocked, instead of opening it by mistake</td></tr></table></div>
<p>The most useful pair for every desk is PortFast with BPDU guard.</p>
`
    },
    {
      heading: 'Get a port back',
      html: `
<p>A port in the state <code>err-disabled</code> doesn't come back by itself. First remove the cause. Then switch the port off and on again: <code>shutdown</code>, <code>no shutdown</code>. With <code>errdisable recovery cause bpduguard</code>, the switch tries it again after five minutes.</p>
`
    }
  ],
  exercises: [
    {
      id: 'rapid-stp-1',
      title: 'Protect the desks',
      instructions: `<p>Set up <b>SW1</b>:</p>
<ol><li>Rapid spanning tree as mode.</li><li>PortFast and BPDU guard on the desk ports <code>g0/1</code> to <code>g0/4</code>, but not on the link <code>g0/8</code>.</li><li>Then Lena brings her own switch and plugs it into <code>g0/4</code>. The solution shows it with a cable from <code>own:g0/1</code> to <code>sw1:g0/4</code>. Watch what happens to the port.</li></ol>`,
      kind: 'net',
      net: `pc anna 10,16 ip=192.168.1.10/24
pc ben 10,84 ip=192.168.1.11/24
switch sw1 44,50 host=SW1
switch core 78,18 host=SW-Core
switch own 78,82 host=Lenas-Switch
anna -- sw1:g0/1
ben -- sw1:g0/2
sw1:g0/8 -- core:g0/8
config sw1
 spanning-tree mode pvst
end`,
      open: 'sw1',
      h: 300,
      capture: false,
      goals: [
      { t: 'The mode is rapid-pvst', f: function (n, h) { return (/spanning-tree mode rapid-pvst/.test(h.config('sw1'))); } },
      { t: 'PortFast and BPDU guard are on g0/1 to g0/4', f: function (n, h) { return (['1', '2', '3', '4'].every((k) => { const t = h.show('sw1', 'show running-config interface g0/' + k); return /portfast/.test(t) && /bpduguard enable/.test(t); })); } },
      { t: 'The link g0/8 has no PortFast', f: function (n, h) { return (!/portfast/.test(h.show('sw1', 'show running-config interface g0/8'))); }, keep: true },
      { t: 'The port g0/4 has switched itself off because of Lena\'s switch', f: function (n, h) { return (h.real('sw1', 'g0/4').err); } }
    ],
      hint: '<code>interface range g0/1 - 4</code> saves typing.',
      solution: `@sw1
configure terminal
spanning-tree mode rapid-pvst
interface range g0/1 - 4
spanning-tree portfast
spanning-tree bpduguard enable
end
@wire own:g0/1 sw1:g0/4
@wait 10
@sw1
show interfaces status`
    },
    {
      id: 'rapid-stp-2',
      title: 'Down after the coffee break',
      instructions: `<p>A port shows <code>err-disabled</code>. In the log you read <code>BPDUGUARD: Received BPDU on port Gi0/12</code>. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Switch off BPDU guard, it only causes trouble', why: 'It has just prevented a possible loop.' },
      { text: 'Restart the switch', why: 'The next BPDU would close the port again.' },
      { text: 'Look what is plugged in there, remove the extra switch, then shutdown and no shutdown', why: 'First the cause, then the port.' },
      { text: 'Wait, it comes back by itself', why: 'Only if recovery has been configured.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'On which ports does PortFast belong?', options: ['On all ports', 'On trunks between switches', 'On ports for computers, printers and similar devices', 'Only on the root bridge'], answer: 2, explain: 'Where no other switch can hang, there can be no loop.' },
    { q: 'What does BPDU guard do when somebody connects a switch to a desk port?', options: ['It sends an email', 'It switches the port off', 'It makes the new switch the root', 'It lowers the speed'], answer: 1, explain: 'The port goes to the state err-disabled.' },
    { q: 'What does root guard prevent?', options: ['That the root bridge is restarted', 'That a switch behind this port becomes the root', 'That a user logs in as root', 'That a cable is pulled'], answer: 1, explain: 'You use it on ports that lead away from the middle of the network.' }
  ],
  project:
  {
    id: 'rapid-stp-p',
    title: 'A new switch, safe from the start',
    instructions: `<p>SW-New gets connected to SW-Core. Prepare it completely:</p>
<ul><li>mode rapid-pvst</li><li>PortFast and BPDU guard on <code>g0/1</code> to <code>g0/6</code></li><li>on <b>SW-Core</b>, protect port <code>g0/1</code>, where the new switch hangs, so that nobody behind it can become the root (<code>spanning-tree guard root</code>)</li><li>SW-Core becomes the root for VLAN 1</li><li>save both switches</li></ul>`,
    kind: 'net',
    net: `switch core 30,50 host=SW-Core
switch neu 66,50 host=SW-New
pc anna 92,18 ip=192.168.1.10/24
pc ben 30,90 ip=192.168.1.11/24
pc cleo 92,82 ip=192.168.1.13/24
core:g0/1 -- neu:g0/8
anna -- neu:g0/1
cleo -- neu:g0/2
ben -- core:g0/5
config neu
 spanning-tree mode pvst
end`,
    open: 'neu',
    h: 300,
    capture: false,
    goals: [
    { t: 'SW-New uses rapid-pvst', f: function (n, h) { return (/spanning-tree mode rapid-pvst/.test(h.config('neu'))); } },
    { t: 'The ports g0/1 to g0/6 of SW-New are protected', f: function (n, h) { return (['1', '2', '3', '4', '5', '6'].every((k) => { const t = h.show('neu', 'show running-config interface g0/' + k); return /portfast/.test(t) && /bpduguard enable/.test(t); })); } },
    { t: 'SW-Core is the root', f: function (n, h) { return (/This bridge is the root/.test(h.show('core', 'show spanning-tree vlan 1')) && /spanning-tree vlan 1 priority/.test(h.config('core'))); } },
    { t: 'Root guard is on port g0/1 of SW-Core', f: function (n, h) { return (/guard root/.test(h.show('core', 'show running-config interface g0/1'))); } },
    { t: 'Both switches are saved', f: function (n, h) { return (/rapid-pvst/.test(h.show('neu', 'show startup-config')) && /guard root/.test(h.show('core', 'show startup-config'))); } },
    { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); }, keep: true }
  ],
    solution: `@neu
configure terminal
spanning-tree mode rapid-pvst
interface range g0/1 - 6
spanning-tree portfast
spanning-tree bpduguard enable
end
copy running-config startup-config
@core
configure terminal
spanning-tree vlan 1 root primary
interface g0/1
spanning-tree guard root
end
copy running-config startup-config
@wait 60`
  }
});

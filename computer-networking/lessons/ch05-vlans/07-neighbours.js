window.LESSONS.push({
  id: 'neighbours',
  title: 'Finding the neighbours',
  summary: 'CDP and LLDP, and checking a diagram against the real network.',
  sections: [
    {
      heading: 'Who is at the other end?',
      html: `
<p>You open a rack, and a hundred cables look at you. Where does port 8 go? Nobody has to pull cables to find out. Most network devices introduce themselves to their neighbours every 30 to 60 seconds:</p>
<ul><li><b>CDP</b> is the version of Cisco, usually switched on.</li><li><b>LLDP</b> is the open standard. Phones, access points, servers and other makers' switches speak it. On Cisco devices you switch it on with <code>lldp run</code>.</li></ul>
<p>These messages go only to the direct neighbour. No switch passes them on.</p>
`
    },
    {
      heading: 'What they tell',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>Shows</th></tr><tr><td><code>show cdp neighbors</code></td><td>Name, own port, type, and port at the other end</td></tr><tr><td><code>show cdp neighbors detail</code></td><td>Plus address and software version</td></tr><tr><td><code>show lldp neighbors</code></td><td>The same with LLDP</td></tr></table></div>
<p>Read a line like this: "SW2 hangs on <b>my</b> port Gi0/8, and at the other end it is <b>its</b> port Gi0/1."</p>
`,
      tip: 'This is nice for you and nice for an attacker as well. On ports to guests or to the provider, switch it off with <code>no cdp enable</code> and <code>no lldp transmit</code>.'
    },
    {
      heading: 'Diagrams get old',
      html: `
<p>A network diagram is right on the day when it is drawn. Compare it with reality from time to time. Start at one device, note the neighbours, go to each of them, and so on until you have seen all. Tools for network documentation do exactly the same, automatically.</p>
`
    }
  ],
  exercises: [
    {
      id: 'neighbours-1',
      title: 'Draw the missing map',
      instructions: `<p>The labels of the devices are lost. Find out how the switches are connected, using only the console. You can't see which cable ends at which port, so ask the devices: <code>show cdp neighbors</code>.</p>`,
      kind: 'net',
      net: `switch a 18,24 host=SW-Front label="Device 1"
switch b 50,76 host=SW-Core label="Device 2"
switch c 82,24 host=SW-Attic label="Device 3"
router r 82,80 host=R-Internet label="Device 4"
a:g0/7 -- b:g0/2
b:g0/5 -- c:g0/1
b:g0/8 -- r:g0/0
config r
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
end`,
      open: 'a',
      h: 280,
      capture: false,
      goals: [
      { t: 'You asked device 1 for its neighbours', f: function (n, h) { return (h.ran('a', /show (cdp|lldp) n/)); } },
      { t: 'You asked device 2 for its neighbours', f: function (n, h) { return (h.ran('b', /show (cdp|lldp) n/)); } }
    ],
      ask: [
      { q: 'Which port of SW-Core leads to the router?', options: [['Gi0/2', 'That one leads to SW-Front.'], ['Gi0/5', 'That one leads to SW-Attic.'], ['Gi0/8', 'And at the other end it is Gi0/0.']], answer: 2 },
      { q: 'What does device 1 see of SW-Attic?', options: [['Nothing, because SW-Core stands between them', 'CDP and LLDP end at the next device.'], ['Only its IP address', 'Not even that.'], ['Its name and its port', 'Only direct neighbours introduce themselves.']], answer: 0 }
    ],
      solution: `@a
show cdp neighbors
@b
show cdp neighbors`
    },
    {
      id: 'neighbours-2',
      title: 'Two diagrams, one truth',
      instructions: `<p>The diagram says: SW1 port 8 leads to SW2 port 8. <code>show cdp neighbors</code> on SW1 says: SW2 on local port Gi0/6, at the other end Gi0/8. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Pull the cable', why: 'Never do that before you know what depends on it.' },
      { text: 'Trust the diagram, it was approved', why: 'Paper can\'t know what somebody plugged in yesterday.' },
      { text: 'Correct the diagram, and ask who changed it and why', why: 'The device tells you the state of this minute.' },
      { text: 'Switch off CDP because it lies', why: 'It reports what it receives.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How far does a CDP or LLDP message travel?', options: ['Through the whole VLAN', 'Only to the device at the other end of the cable', 'To the router', 'Up to 30 devices'], answer: 1, explain: 'Every device keeps it for itself and doesn\'t pass it on.' },
    { q: 'You have switches of three makers. Which protocol do you use to find neighbours?', options: ['CDP', 'LLDP', 'ARP', 'STP'], answer: 1, explain: 'LLDP is the open standard.' },
    { q: 'Why do you switch these messages off on a port to a guest area?', options: ['They make the line slow', 'They tell strangers the names, versions and addresses of your devices', 'They disturb the phones', 'They use too much power'], answer: 1, explain: 'A software version is a hint for an attacker.' }
  ],
  project:
  {
    id: 'neighbours-p',
    title: 'Four mistakes in the diagram',
    instructions: `<p>This is the diagram from the folder:</p>
<div class="tbl"><table><tr><th>From</th><th>To</th></tr><tr><td>SW-Core g0/1</td><td>SW-Office g0/8</td></tr><tr><td>SW-Core g0/2</td><td>SW-Workshop g0/8</td></tr><tr><td>SW-Office g0/3</td><td>SW-Attic g0/1</td></tr></table></div>
<p>Check it with the consoles, and answer the questions. The router R1 speaks LLDP only, because CDP was switched off there. Switch on LLDP on SW-Core to see it.</p>`,
    kind: 'net',
    net: `switch core 50,16 host=SW-Core
switch office 18,48 host=SW-Office
switch shop 82,48 host=SW-Workshop
switch attic 82,86 host=SW-Attic
router r1 18,86 host=R1
core:g0/1 -- office:g0/8
core:g0/3 -- shop:g0/8
shop:g0/4 -- attic:g0/1
core:g0/8 -- r1:g0/0
config r1
 no cdp run
 lldp run
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
end`,
    open: 'core',
    h: 300,
    capture: false,
    goals: [
    { t: 'LLDP runs on SW-Core', f: function (n, h) { return (/lldp run/.test(h.config('core'))); } },
    { t: 'SW-Core sees R1', f: function (n, h) { return (/R1/.test(h.show('core', 'show lldp neighbors'))); } }
  ],
    ask: [
    { q: 'To which port of SW-Core is SW-Workshop connected?', options: [['g0/3', 'The diagram is wrong here.'], ['g0/4', 'That is the port of SW-Workshop to the attic.'], ['g0/2, as the diagram says', 'Look at the column "Local Intrfce" on SW-Core.']], answer: 0 },
    { q: 'Where does SW-Attic really hang?', options: [['On SW-Workshop g0/4', 'So if the workshop loses its power, the attic is offline as well.'], ['On SW-Core', 'SW-Core doesn\'t see it.'], ['On SW-Office g0/3', 'SW-Office has only one neighbour.']], answer: 0 }
  ],
    solution: `@core
show cdp neighbors
configure terminal
lldp run
end
@wait 60
@core
show lldp neighbors
@shop
show cdp neighbors`
  }
});

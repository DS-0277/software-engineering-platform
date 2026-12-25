window.LESSONS.push({
  id: 'fix-ethernet',
  title: 'Break-fix: the neighbour is gone',
  summary: 'Five offices where a computer can\'t reach the one next to it.',
  sections: [
    {
      heading: 'Work from the bottom up',
      html: `
<p>You now know enough for real faults. When two computers in the same network can't reach each other, go through these questions in this order:</p>
<ol><li><b>Is the link up?</b> Lamp, cable, port not switched off: <code>show interfaces status</code>.</li><li><b>Does the switch see the computer?</b> <code>show mac address-table</code>.</li><li><b>Does ARP get an answer?</b> <code>ip neigh</code> on the computer. FAILED means that the trouble is below IP.</li><li><b>Do address and mask fit?</b> <code>ip addr</code> on both sides.</li><li><b>Is it only the ping?</b> Some computers don't answer pings, but everything else works.</li></ol>
`,
      tip: 'Write down every change you make. If it didn\'t help, take it back before you try the next one. Otherwise, you end up with two faults.'
    }
  ],
  exercises: [
    {
      id: 'fix-ethernet-1',
      title: 'Ticket 1: the new desk',
      instructions: `<p>"I moved to the desk at the window. Now nothing works any more." (Anna)</p>`,
      kind: 'net',
      net: `pc anna 14,50 ip=192.168.1.10/24
switch sw1 50,50 host=SW1
pc ben 86,20 ip=192.168.1.11/24
printer prn 86,80 ip=192.168.1.30/24 label=Printer
anna -- sw1:g0/6
ben -- sw1:g0/1
prn -- sw1:g0/2
config sw1
 interface range g0/5 - 8
  description unused
  shutdown
end`,
      open: 'sw1',
      h: 220,
      cap: 'sw1',
      goals: [
      { t: 'Anna\'s port is up', f: function (n, h) { return (h.up('anna')); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); } },
      { t: 'The unused ports g0/5, g0/7 and g0/8 are still off', f: function (n, h) { return (['5', '7', '8'].every((k) => /shutdown/.test(h.show('sw1', 'show running-config interface g0/' + k)))); }, keep: true },
      { t: 'Port g0/6 is no longer described as unused', f: function (n, h) { return (!/unused/.test(h.show('sw1', 'show running-config interface g0/6'))); } }
    ],
      hint: '<code>show interfaces status</code> shows which port is disabled.',
      solution: `@sw1
show interfaces status
configure terminal
interface g0/6
no shutdown
description Anna
end`
    },
    {
      id: 'fix-ethernet-2',
      title: 'Ticket 2: the printer nobody finds',
      instructions: `<p>"The printer had to get a new address. Now nobody can print." (Ben)</p>
<p>The printer's display says <code>192.168.1.30</code>. All computers are in <code>192.168.1.0/24</code>. Repair the device that is wrong. Its settings open when you click it on the map.</p>`,
      kind: 'net',
      net: `pc ben 14,50 ip=192.168.1.11/24
plain sw 50,50 label=Switch
pc cleo 86,18 ip=192.168.1.13/24
printer prn 86,82 ip=192.168.1.30/30 label=Printer
ben -- sw
cleo -- sw
prn -- sw`,
      open: 'ben',
      h: 220,
      cap: 'prn',
      goals: [
      { t: 'Ben reaches the printer', f: function (n, h) { return (h.ping('ben', '192.168.1.30')); } },
      { t: 'Cleo reaches the printer', f: function (n, h) { return (h.ping('cleo', '192.168.1.30')); } },
      { t: 'The printer keeps its address, with the same mask as everybody', f: function (n, h) { return (/192\.168\.1\.30/.test(JSON.stringify(h.dev('prn').export())) && !/"len":30/.test(JSON.stringify(h.dev('prn').export()))); }, keep: true }
    ],
      hint: 'Look at the packet list: the question reaches the printer, and it even answers the ARP question. But where does the printer send its ping answer?<br>The mask /30 means that the printer thinks its network has only two computers. All others seem to be far away, and it has no gateway.',
      solution: `@set prn ip=192.168.1.30/24`
    },
    {
      id: 'fix-ethernet-3',
      title: 'Ticket 3: sometimes it works',
      instructions: `<p>"The door camera is there, then gone, then there again. Since this morning." (Lena)</p>
<p>This morning, a new scanner was connected. Find out what the two devices have to do with each other, and give the scanner the free address <code>192.168.1.78</code>.</p>`,
      kind: 'net',
      net: `laptop lena 14,50 ip=192.168.1.12/24
switch sw1 50,50 host=SW1
camera cam 86,18 ip=192.168.1.77/24 label="Door camera"
printer scan 86,82 ip=192.168.1.77/24 label="New scanner"
lena -- sw1:g0/1
cam -- sw1:g0/2
scan -- sw1:g0/3`,
      open: 'lena',
      h: 220,
      cap: 'lena',
      keep: true,
      play: `@lena
ping -c 1 192.168.1.77`,
      goals: [
      { t: 'Lena reaches the camera', f: function (n, h) { return (h.ping('lena', '192.168.1.77')); }, keep: true },
      { t: 'Lena reaches the scanner at its new address', f: function (n, h) { return (h.ping('lena', '192.168.1.78')); } },
      { t: 'Only the camera has 192.168.1.77', f: function (n, h) { return (!/192\.168\.1\.77/.test(JSON.stringify(h.dev('scan').export())) && /192\.168\.1\.77/.test(JSON.stringify(h.dev('cam').export()))); } }
    ],
      hint: 'Filter with <code>arp</code>. How many answers are there to one question?',
      solution: `@set scan ip=192.168.1.78/24
@lena
sudo ip neigh flush all`
    },
    {
      id: 'fix-ethernet-4',
      title: 'Ticket 4: only the little things',
      instructions: `<p>"I can see the folder on the server, but every file I open hangs." (Cleo)</p>
<p>Test with large pings, find the device with the wrong size, and set its MTU back to 1500. On Linux, <code>ip link</code> shows the MTU, and <code>sudo ip link set eth0 mtu 1500</code> changes it.</p>`,
      kind: 'net',
      net: `pc cleo 14,50 ip=192.168.1.13/24
switch sw1 50,50 host=SW1
server files 86,50 ip=192.168.1.90/24 label="File server"
pc anna 50,90 ip=192.168.1.10/24
cleo -- sw1:g0/1
files -- sw1:g0/2
anna -- sw1:g0/3`,
      open: 'cleo',
      h: 220,
      cap: 'cleo',
      play: `@files
sudo ip link set eth0 mtu 600`,
      goals: [
      { t: 'You tested with a large ping', f: function (n, h) { return (h.ran('cleo', /ping .*-s \d{3,}/) || h.ran('anna', /ping .*-s \d{3,}/) || h.ran('files', /ip link/)); } },
      { t: 'The file server uses 1500 bytes again', f: function (n, h) { return (/mtu 1500/.test(h.show('files', 'ip link show eth0'))); } },
      { t: 'A full-size ping gets through', f: function (n, h) { return (/1480 bytes from/.test(h.show('cleo', 'ping -c 1 -M do -s 1472 192.168.1.90'))); } }
    ],
      hint: '<code>ping -c 1 -M do -s 1472 192.168.1.90</code> from Cleo. Then compare with a ping to Anna, 192.168.1.10.',
      solution: `@cleo
ping -c 1 -M do -s 1472 192.168.1.90
@files
ip link
sudo ip link set eth0 mtu 1500`
    }
  ],
  quiz: [
    { q: 'Two computers are connected to one switch. The lamps are on, but <code>ip neigh</code> shows FAILED for the partner. Where is the fault?', options: ['In the web server', 'Below IP: the wrong network or VLAN, a wrong address, or the partner is off', 'In DNS', 'In the internet connection'], answer: 1, explain: 'ARP gets no answer, so everything above it doesn\'t matter yet.' },
    { q: 'Why do you change only one thing at a time?', options: ['Because the switch can\'t do more', 'Because otherwise you don\'t know what helped, and may build in a new fault', 'Because it is cheaper', 'Because each change needs a restart'], answer: 1, explain: 'And undo what didn\'t help.' },
    { q: 'A computer pings its neighbour without success, but opens a shared folder on the same neighbour. What is the most likely reason?', options: ['The cable is broken', 'The addresses are wrong', 'The neighbour\'s own firewall doesn\'t answer pings', 'The switch is too old'], answer: 2, explain: 'If the folder opens, everything down to the cable works. Windows blocks pings by default in many networks.' }
  ],
  project:
  {
    id: 'fix-ethernet-p',
    title: 'Ticket 5: the whole table is silent',
    instructions: `<p>"Nobody in the workshop can reach the server any more. Tom tidied up the cables yesterday." (Ben)</p>
<p>There is <b>more than one</b> fault here. Work from the bottom up, and write down what you change.</p>`,
    kind: 'net',
    net: `server files 8,50 ip=192.168.1.90/24 label="File server"
switch sw1 34,50 host=SW-Office
switch sw2 66,50 host=SW-Workshop
pc ben 92,14 ip=192.168.1.11/24
pc saw 92,50 ip=192.168.1.50/24 label="Saw control"
laptop tom 92,86 ip=192.168.1.110/25 label=Tom
files -- sw1:g0/1
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
saw -- sw2:g0/2
tom -- sw2:g0/3
config sw1
 interface g0/8
  description to SW-Workshop
end
config sw2
 interface g0/8
  description to SW-Office
  shutdown
 interface g0/2
  description Saw control
  speed 100
  duplex half
end`,
    open: 'sw2',
    h: 240,
    cap: 'sw2',
    play: `@tom
sudo ip addr del 192.168.1.110/25 dev eth0
sudo ip addr add 192.168.1.210/25 dev eth0`,
    goals: [
    { t: 'Ben reaches the file server', f: function (n, h) { return (h.ping('ben', '192.168.1.90')); } },
    { t: 'The saw reaches the file server, with full duplex', f: function (n, h) { return (h.ping('saw', '192.168.1.90') && h.real('sw2', 'g0/2').duplex === 'full'); } },
    { t: 'Tom reaches the file server', f: function (n, h) { return (h.ping('tom', '192.168.1.90')); } },
    { t: 'The settings of SW-Workshop are saved', f: function (n, h) { return (/hostname SW-Workshop/.test(h.show('sw2', 'show startup-config')) && !/to SW-Office\s+shutdown/.test(h.show('sw2', 'show startup-config'))); } }
  ],
    hint: 'Start with <code>show interfaces status</code> on SW-Workshop. Two lines look wrong.<br>Tom\'s laptop has 192.168.1.210/25. In which network does it think it is? Everybody else has /24.',
    solution: `@sw2
show interfaces status
configure terminal
interface g0/8
no shutdown
interface g0/2
speed auto
duplex auto
end
copy running-config startup-config
@tom
sudo ip addr del 192.168.1.210/25 dev eth0
sudo ip addr add 192.168.1.210/24 dev eth0
@wait 40`
  }
});

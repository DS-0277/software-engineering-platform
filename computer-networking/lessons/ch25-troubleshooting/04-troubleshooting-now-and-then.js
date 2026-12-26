window.LESSONS.push({
  id: 'troubleshooting-now-and-then',
  title: 'Now and then',
  summary: 'Faults that come and go: how to catch them when nobody is looking.',
  sections: [
    {
      heading: '"It\'s working again"',
      html: `
<p>The worst sentence in this job. In the morning nothing worked for ten minutes, and now, while you are looking, everything is fine. You can't repair what you can't see. So the task isn't "look for the fault", but <b>"set a trap"</b>.</p>
<p>A fault that comes and goes always has a rhythm or a trigger. Your job is to find out which:</p>
<ul><li><b>At fixed times</b>: a backup, a lease that runs out, a device that somebody switches on.</li><li><b>When there is a lot going on</b>: a full line, a table that overflows, a processor at its limit.</li><li><b>When something moves</b>: a door, a lift, a chair on a cable, a vibrating machine.</li><li><b>When it's warm</b>: devices in a cupboard without air.</li></ul>
`
    },
    {
      heading: 'The diary: three columns',
      html: `
<p>Give those affected a sheet with three columns: <b>when exactly, what exactly, what else happened</b>. After five entries, most faults give themselves away. Put next to it what the machines have written: <code>show logging</code>, the alarms of the monitoring, the log of the DHCP server. That only works if all clocks show the same time. That's what NTP is for (lesson 19.4).</p>
`
    },
    {
      heading: 'A trap that runs by itself',
      html: `
<p>The last line is a <b>ring</b>: 20 files of 100 MB each. When the last one is full, the first one is overwritten. So the capture can run for days without filling up the disk. When the fault happens, you stop it and have the last hours in your hand.</p>
`,
      examples: [
        { caption: 'Three simple traps', noRun: true, lang: 'bash', code: `ping -D -i 5 10.4.0.50 | tee ping.txt      # -D writes the time in front of each line
mtr -r -n -c 600 10.4.0.50 > way.txt       # ten minutes, station by station
sudo tcpdump -i eth0 -w trap.pcap -C 100 -W 20 host 10.4.0.50` }
      ],
      tip: 'A narrow filter makes the ring last longer: only one address, or only the headers (<code>-s 128</code>). And measure at <b>two</b> points. If the packet is there at one point and missing at the other, the search is nearly over.'
    },
    {
      heading: 'Two devices, one address',
      html: `
<p>A classic among the faults that come and go: somebody owns a device with a fixed address that also belongs to somebody else. As long as it is switched off, all is well. When it wakes up, the two fight over the entries in the ARP tables, and packets land once here and once there. The sign: for the same address, the MAC address in <code>ip neigh</code> changes.</p>
`
    }
  ],
  exercises: [
    {
      id: 'troubleshooting-now-and-then-1',
      title: 'Catch it in the act',
      instructions: `<p>"The till loses its connection several times an hour, for a few seconds. When Tom comes, it always works." Set a trap on Anna's laptop, and compare it with the diary of the switches.</p>
<ol><li>Let <code>ping -D -i 2 -c 60 10.1.0.50</code> run. At what times are there gaps?</li><li>Look for the same times in <code>show logging</code> on sw1 and sw2.</li><li>Swap the bad cable: choose <b>Cable</b>, tap on the cable, remove it, and lay a new one at the same ports.</li></ol>`,
      kind: 'net',
      net: `laptop anna 8,45 ip=10.1.0.100/24 os=linux label="Anna"
switch sw1 32,45 label="sw1"
switch sw2 62,45 label="sw2"
machine till 92,20 ip=10.1.0.50/24 label="Till"
printer printer 92,72 ip=10.1.0.60/24 label="Printer"
anna -- sw1:g0/1
sw1:g0/8 -- sw2:g0/8
till -- sw2:g0/1 flap=50/7/20
printer -- sw2:g0/2
config sw2
 interface g0/1
  description Till
  spanning-tree portfast
 interface g0/2
  description Printer
  spanning-tree portfast
end`,
      open: 'anna',
      h: 260,
      cap: false,
      tools: {"cable":true},
      warm: 45000,
      goals: [
      { t: 'The trap has caught gaps', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /(\d+) packets transmitted, (\d+) received/.exec(l.out); return !l.before && /ping .*10\.1\.0\.50/.test(l.line) && m && +m[1] >= 30 && +m[2] < +m[1] && +m[2] > 0; })); } },
      { t: 'You found the port in the log of a switch', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'sw2' && /show log/.test(l.line) && /GigabitEthernet0\/1, changed state to down/.test(l.out); })); } },
      { t: 'A new cable connects the till with sw2', f: function (n, h) { return (n.links.some(function (L) { var a = [L.a.dev.name, L.b.dev.name].sort().join(); return a === 'sw2,till' && !L.flap && !L.cut; })); } }
    ],
      ask: [
      { q: 'Why was it certain that the cable between sw1 and sw2 is fine?', options: [['Because the printer would have dropped out as well, and because the log only names Gi0/1', 'Compare what is affected with what isn\'t.'], ['Because cables between switches never break', 'They do.'], ['Because Tom looked at it', 'He came when everything worked.']], answer: 0 }
    ],
      hint: 'On sw2: <code>show logging</code>. Compare the times with those of the ping (seconds since 1970; what counts is the distance between the gaps).',
      solution: `@anna
ping -D -i 2 -c 60 10.1.0.50
@sw2
show logging | include LINK-3
@unwire till:eth0
@wire till:eth0 sw2:g0/1
@wait 5
@anna
ping -c 3 10.1.0.50`
    },
    {
      id: 'troubleshooting-now-and-then-2',
      title: 'The guest at the wrong seat',
      instructions: `<p>"The file server is gone, for half a minute, again and again. Then it's back." The server has the address <code>10.1.0.20</code>. Its log shows nothing, no port goes down.</p>
<ol><li>Keep an eye on the server from Anna's laptop for two minutes: <code>ping -i 2 -c 60 10.1.0.20</code>.</li><li>Look at <code>ip neigh</code> in a good and in a bad moment (the button <code>+30 s</code> helps). Or filter the packets with <code>arp</code>.</li><li>Find the port of the wrong device on sw1, and switch the port off.</li></ol>`,
      kind: 'net',
      net: `laptop anna 10,45 ip=10.1.0.100/24 os=linux label="Anna"
switch sw1 45,45 label="sw1"
server files 85,16 ip=10.1.0.20/24 label="File server"
laptop ben 85,45 ip=10.1.0.101/24 label="Ben"
camera cam 85,76 ip=10.1.0.20/24 label="Camera"
anna -- sw1:g0/1
sw1:g0/2 -- files
sw1:g0/3 -- ben
sw1:g0/6 -- cam
config sw1
 interface range g0/1 - 6
  spanning-tree portfast
end`,
      more: {cam:{visit:'35/80/25'}, files:{serve:{http:{'/':'Files\n'}}}},
      open: 'anna',
      h: 270,
      cap: 'anna',
      warm: 40000,
      goals: [
      { t: 'Two different MAC addresses have answered for 10.1.0.20', f: function (n, h) { return ((function () { var m = {}; n.cap.forEach(function (c) { var a = c.f && c.f.p; if (a && a.op === 2 && (a.sip || a.spa || (a.s && a.s.ip)) === '10.1.0.20') m[a.sha || a.smac || c.f.src] = 1; }); (n.lines || []).forEach(function (l) { if (l.before) return; (l.out.match(/10\.1\.0\.20 .*lladdr (\S+)/g) || []).forEach(function (x) { m[/lladdr (\S+)/.exec(x)[1]] = 1; }); }); return Object.keys(m).length > 1; })()); } },
      { t: 'The port of the wrong device is off, on sw1', f: function (n, h) { return (/interface GigabitEthernet0\/6\n( .*\n)* shutdown/.test(h.config('sw1'))); } },
      { t: 'The file server answers', f: function (n, h) { return (h.ping('anna', '10.1.0.20')); }, keep: true },
      { t: 'Ben is still online', f: function (n, h) { return (h.ping('anna', '10.1.0.101')); }, keep: true }
    ],
      ask: [
      { q: 'How can this happen at all, in spite of DHCP?', options: [['Somebody gave the camera a fixed address without looking into the plan', 'DHCP only knows what it has given out itself. That\'s why every fixed address belongs into the plan, outside of the DHCP range.'], ['The DHCP server has given out the address twice', 'It keeps a list. And both devices here have fixed addresses.'], ['The switch has mixed up two ports', 'The switch only learns what the devices show it.']], answer: 0 }
    ],
      hint: 'On sw1: <code>show mac address-table</code>, in a bad moment. Behind which port does the second MAC address sit?',
      solution: `@anna
ping -c 2 10.1.0.20
ip neigh
@wait 30
@anna
sudo ip neigh flush all
ping -c 2 10.1.0.20
ip neigh
@wait 30
@anna
sudo ip neigh flush all
ping -c 2 10.1.0.20
ip neigh
@wait 20
@anna
sudo ip neigh flush all
ping -c 2 10.1.0.20
ip neigh
@sw1
show mac address-table
configure terminal
interface g0/6
description Camera with the address of the file server, find it!
shutdown
end
write
@anna
sudo ip neigh flush all
ping -c 2 10.1.0.20`
    },
    {
      id: 'troubleshooting-now-and-then-3',
      title: 'What kind of rhythm?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fixed times', 'Load', 'Movement'],
      items: [
      { text: 'Every day at 22:00, the line to the branch is full', bucket: 'Fixed times', why: 'Look for a backup or an update.' },
      { text: 'Exactly 24 hours after switching on, the device loses its network', bucket: 'Fixed times', why: 'Think of a DHCP lease that isn\'t renewed.' },
      { text: 'Whenever the school class next door streams videos', bucket: 'Load', why: 'The air or the line is full.' },
      { text: 'When there are more than 200 people in the hall, new ones get no address', bucket: 'Load', why: 'The pool or a table is used up.' },
      { text: 'When the forklift drives past', bucket: 'Movement', why: 'A loose plug, a kinked cable, or an antenna behind a shelf.' },
      { text: 'When somebody moves the desk', bucket: 'Movement', why: 'The classic: a chair on the cable.' }
    ]
    }
  ],
  quiz: [
    { q: 'A fault appears three times a day for a few seconds. What do you do first?', options: ['Replace the router, to be on the safe side', 'Wait until it becomes worse', 'Set up a measurement that runs all the time and writes down the time', 'Restart all the devices every morning'], answer: 2, explain: 'Without times there is no rhythm, and without a rhythm no trigger.' },
    { q: 'What is a ring buffer in a capture good for?', options: ['It makes the capture faster', 'It overwrites the oldest files, so that the capture can run for days', 'It encrypts the packets', 'It repairs lost packets'], answer: 1, explain: 'When the fault happens, stop it: the last hours are on the disk.' },
    { q: '<code>ip neigh</code> shows another MAC address for the same IP address in the morning than at noon. What do you suspect?', options: ['Two devices use the same address', 'The switch is too slow', 'The DNS entry is out of date', 'That is normal'], answer: 0, explain: 'It may also be a device that was replaced, or a gateway pair that has changed over. If it changes to and fro, two are fighting over it.' },
    { q: 'Why do all devices need the same time?', options: ['Otherwise they can\'t send packets', 'So that DHCP works', 'So that you can put their diaries side by side', 'Because of the electricity bill'], answer: 2, explain: '"8:01 at the switch, 8:14 at the server" may be the same moment or not. Without NTP you will never know.' }
  ],
  project:
  {
    id: 'troubleshooting-now-and-then-p',
    title: 'A watchman in Python',
    instructions: `<p>A ping writes a line every second, and nobody reads 40,000 lines in the morning. Write a watchman that only notes the <b>changes</b>:</p>
<p><code>python3 watch.py 10.1.0.50 150</code> watches for 150 seconds, tries to connect to port 9100 every 2 seconds, and prints a line only if something has changed:</p>
<p><code>08:01:12 down</code> and later <code>08:01:20 up</code>.</p>`,
    kind: 'net',
    files: {
    'anna:watch.py': `import socket
import sys
import time

host = sys.argv[1]
seconds = int(sys.argv[2])


def alive():
    try:
        socket.create_connection((host, 9100), timeout=1).close()
        return True
    except OSError:
        return False


last = None
end = time.time() + seconds
while time.time() < end:
    now = alive()
    # YOUR TURN: print only if something has changed
    print(time.strftime("%H:%M:%S"), "up" if now else "down")
    time.sleep(2)
`
  },
    net: `laptop anna 15,45 ip=10.1.0.100/24 os=linux label="Anna"
switch sw1 50,45 label="sw1"
machine till 85,45 ip=10.1.0.50/24 label="Till"
anna -- sw1:g0/1
sw1:g0/2 -- till flap=50/9/15
config sw1
 interface range g0/1 - 2
  spanning-tree portfast
end`,
    more: {till:{serve:{echo:{port:9100}}}},
    open: 'anna',
    tab: 'code',
    h: 200,
    cap: false,
    warm: 40000,
    keep: true,
    goals: [
    { t: 'It has seen at least two outages', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /watch\.py/.test(l.line) && (l.out.match(/ down/g) || []).length >= 2 && !/Traceback/.test(l.out); })); } },
    { t: 'No state is printed twice in a row', f: function (n, h) { return ((n.lines || []).some(function (l) { var L = l.out.match(/^\d\d:\d\d:\d\d (up|down)$/gm) || []; return !l.before && /watch\.py/.test(l.line) && L.length >= 4 && L.every(function (x, i) { return !i || x.slice(9) !== L[i - 1].slice(9); }); })); } }
  ],
    hint: '<code>if now != last:</code> in front of the print, and afterwards <code>last = now</code>.',
    solfiles: {
    'anna:watch.py': `import socket
import sys
import time

host = sys.argv[1]
seconds = int(sys.argv[2])


def alive():
    try:
        socket.create_connection((host, 9100), timeout=1).close()
        return True
    except OSError:
        return False


last = None
end = time.time() + seconds
while time.time() < end:
    now = alive()
    if now != last:
        print(time.strftime("%H:%M:%S"), "up" if now else "down")
        last = now
    time.sleep(2)
`
  },
    solution: `@write anna:watch.py
@anna
python3 watch.py 10.1.0.50 150`
  }
});

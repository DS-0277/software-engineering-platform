window.LESSONS.push({
  id: 'safe-changes',
  title: 'Safe changes',
  summary: 'Most outages are caused by somebody who only wanted to change something. How to do it without shaking.',
  sections: [
    {
      heading: 'Friday, ten to five',
      html: `
<p>"It's just one line", says Dan, types it and presses Enter. The window freezes. So does the telephone system. So does the branch. The line was right. It just lacked one word.</p>
<p>Large providers have studied their outages, and the result is always similar: hardware fails now and then, but the most frequent cause is a <b>change</b>. The answer isn't to change nothing any more. The answer is to change in such a way that you can always go back.</p>
`
    },
    {
      heading: 'The way back comes first',
      html: `
<p>Never begin before you know how to get back. IOS keeps two versions: the <b>running-config</b>, which is in use, and the <b>startup-config</b>, which is read at the start. A third and a fourth one are easy to add:</p>
<p><code>show archive config differences</code> shows what has changed since the copy: <code>+</code> is new, <code>-</code> is gone. <code>configure replace</code> makes the running settings exactly equal to the file. It only touches what differs, so nothing else is interrupted.</p>
`,
      examples: [
        { caption: 'A copy, a comparison, and back again', noRun: true, lang: 'ios', code: `copy running-config flash:before-change
show archive config differences flash:before-change
configure replace flash:before-change force` }
      ],
      tip: '<code>copy flash:x running-config</code> is <b>not</b> the way back. It *adds* the lines of the file to what is there. What is new and wrong stays. Only <code>configure replace</code> also takes away.'
    },
    {
      heading: 'Sawing off the branch you sit on',
      html: `
<p>You are logged in on a router 200 km away, over the very line that you are changing. One mistake, and the way to the router is gone, and with it the way to undo the mistake. For this, there are parachutes:</p>
<ul><li><code>reload in 10</code>: the router restarts in ten minutes, with the last <b>saved</b> settings. If all is well, you type <code>reload cancel</code>. That's why you only save at the end.</li><li><code>configure terminal revert timer 10</code>: after ten minutes, the settings go back by themselves, without a restart. <code>configure confirm</code> keeps them. This needs <code>archive</code> with a <code>path</code>.</li></ul>
<p>On other systems it is called <code>commit confirmed 10</code> (Juniper), and it is the reason why many people like working there.</p>
`
    },
    {
      heading: 'A second way in',
      html: `
<p>For the really bad day, there is <b>out-of-band management</b>: a way to the devices that doesn't depend on the network they make. In data centres, that is a separate small network at the management ports. In a branch, it is often a console server with a mobile card.</p>
`
    },
    {
      heading: 'One change, one page',
      html: `
<p>In a company, a change is a small document. It takes ten minutes, and it is the reason why somebody else can take over at three in the morning:</p>
<ol><li>What will be changed, and why?</li><li>Who is affected, and when is the best time? (The *change window*)</li><li>The exact commands, tested beforehand if possible.</li><li>How do we check that it works? The <b>same</b> checks before and after.</li><li>How do we go back, and at what time do we decide to?</li><li>Who has read it? Four eyes find what two overlook.</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'safe-changes-1',
      title: 'What was that yesterday?',
      instructions: `<p>Since yesterday evening, nobody in the office can reach the web server. Somebody "tidied up a bit" on <code>r1</code>. Luckily, Tom made a copy: <code>flash:good</code>.</p>
<p>Look at the difference first. Then go back to the copy.</p>`,
      kind: 'net',
      net: `laptop anna 12,45 ip=10.20.0.100/24 gw=10.20.0.1 label="Anna"
plain sw 30,45 label="Switch"
router r1 49,45 label="r1"
router isp 69,45 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label="Provider"
server web 92,45 ip=198.51.100.80/24 gw=198.51.100.1 label="Web"
anna -- sw
sw -- r1:g0/0
r1:g0/1 -- isp:g0/0
isp:g0/1 -- web
config isp
 ip route 10.20.0.0 255.255.0.0 203.0.113.2
end
config r1
 hostname r1
 interface g0/0
  description Office
  ip address 10.20.0.1 255.255.255.0
  ip access-group TIDY in
 interface g0/1
  description Provider
  ip address 203.0.113.2 255.255.255.252
 ip access-list extended TIDY
  permit icmp any any
  permit udp any any
  permit tcp any any eq 443
 ip route 0.0.0.0 0.0.0.0 203.0.113.5
end`,
      more: {r1:{flash:{good:'hostname r1\ninterface GigabitEthernet0/0\n description Office\n ip address 10.20.0.1 255.255.255.0\ninterface GigabitEthernet0/1\n description Provider\n ip address 203.0.113.2 255.255.255.252\ninterface GigabitEthernet0/2\n no ip address\n shutdown\nip route 0.0.0.0 0.0.0.0 203.0.113.1'}},web:{serve:{http:{pages:{'/':'<h1>Welcome back</h1>\n'}}}}},
      open: 'r1',
      h: 180,
      goals: [
      { t: 'You have looked at the difference', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'r1' && /archive config diff/.test(l.line) && /TIDY/.test(l.out); })); } },
      { t: 'The settings are those of the copy again', f: function (n, h) { return (/No changes were found/.test(h.show('r1', 'show archive config differences flash:good'))); } },
      { t: 'Anna can open the web page', f: function (n, h) { return (h.web('anna', 'http://198.51.100.80/').status === 200); } }
    ],
      ask: [
      { q: 'How many things had been changed?', options: [['One: the list TIDY', 'Without it, the page still wouldn\'t open.'], ['Two: a list at the port to the office, and the address in the default route', 'That is typical. Anybody who finds the first one and stops looking is in for a surprise.'], ['None, the web server was down', 'The web server ran all the time.']], answer: 1 }
    ],
      hint: '<code>dir</code> shows the files on the router.<br><code>show archive config differences flash:good</code>, then <code>configure replace flash:good force</code>',
      solution: `@anna
curl -m 4 http://198.51.100.80/
@r1
enable
dir
show archive config differences flash:good
configure replace flash:good force
show archive config differences flash:good
@anna
curl http://198.51.100.80/`
    },
    {
      id: 'safe-changes-2',
      title: 'With a parachute',
      instructions: `<p>The router <code>r2</code> stands in the branch, 200 km away. From now on, only the office (<code>10.20.0.0/24</code>) may log in there with SSH. Anna works on it from her laptop: <code>ssh anna@10.30.0.1</code>, password <code>tea</code>.</p>
<p>A colleague has prepared the commands in <code>change.txt</code>. <b>Open the parachute first</b>, then send the commands as they are, and see what happens. If the window doesn't answer any more, press <b>Ctrl+C</b> twice and let time pass (<b>+30 s</b>).</p>
<p>Then find the mistake, and do it properly. In the end the parachute has to be folded up and the settings saved.</p>`,
      kind: 'net',
      files: {
      'anna:change.txt': `ip access-list extended ONLY-OFFICE
 permit tcp 10.20.1.0 0.0.0.255 any eq 22
 deny tcp any any eq 22
 permit ip any any
interface g0/0
 ip access-group ONLY-OFFICE in

`
    },
      net: `laptop anna 10,45 ip=10.20.0.100/24 gw=10.20.0.1 os=linux label="Anna"
router r1 34,45 g0/0=10.20.0.1/24 g0/1=10.99.0.1/30 label="r1 (office)"
router r2 60,45 label="r2 (branch)"
laptop dan 92,18 ip=10.30.0.100/24 gw=10.30.0.1 os=linux label="Dan"
plain sw 78,45 label="Switch"
laptop guest 92,72 ip=10.30.0.66/24 gw=10.30.0.1 os=linux label="A guest"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0 ms=4
r2:g0/1 -- sw
dan -- sw
guest -- sw
config r1
 ip route 10.30.0.0 255.255.255.0 10.99.0.2
end
config r2
 hostname r2
 username anna privilege 15 secret tea
 ip domain-name birch.example
 crypto key generate rsa modulus 2048
 line vty 0 4
  login local
  transport input ssh
 interface g0/0
  ip address 10.99.0.2 255.255.255.252
 interface g0/1
  ip address 10.30.0.1 255.255.255.0
 ip route 0.0.0.0 0.0.0.0 10.99.0.1
end`,
      open: 'anna',
      h: 250,
      play: `@r2
enable
write
exit`,
      goals: [
      { t: 'The parachute was open while you were working', f: function (n, h) { return (h.dev('r2').chutes > 0); } },
      { t: 'The guest can\'t, neither at this address nor at the other one', f: function (n, h) { return (!h.open('guest', '10.30.0.1', 22) && !h.open('guest', '10.99.0.2', 22)); } },
      { t: '... but the branch can still reach the office', f: function (n, h) { return (h.cfg('r2').acls && Object.keys(h.cfg('r2').acls).length > 0 && h.ping('guest', '10.20.0.100')); } },
      { t: 'The parachute is folded up, the settings are saved', f: function (n, h) { return (!h.dev('r2').later && !h.dev('r2').revert && /access-list/.test(h.dev('r2').startup) && h.open('anna', '10.30.0.1', 22)); } },
      { t: 'You never had to drive to the branch: nothing was typed at r2 itself', f: function (n, h) { return (!(n.lines || []).some(function (l) { return !l.before && l.dev === 'r2' && !l.via; })); }, keep: true }
    ],
      ask: [
      { q: 'The list only filters what comes in at g0/0. The guest is behind g0/1. What is needed as well?', options: [['A second router', 'The one that is there is enough.'], ['Nothing, the last rule blocks everything', 'The last rule permits everything.'], ['The list at g0/1 too, or an <code>access-class</code> on the vty lines, which counts for all ports', 'The second way is shorter: one place instead of one for each port.']], answer: 2 }
    ],
      hint: '<code>enable</code> isn\'t needed, Anna has level 15. Start with <code>reload in 5</code>, and confirm with Enter. Look with <code>show reload</code> whether the clock is running.<br>The office is <code>10.20.0.0</code>, but the file says <code>10.20.1.0</code>.<br>For the guest: <code>ip access-list standard OFFICE</code>, <code>permit 10.20.0.0 0.0.0.255</code>, then <code>line vty 0 4</code> and <code>access-class OFFICE in</code>.',
      solution: `@anna
ssh anna@10.30.0.1
yes
tea
reload in 5

configure terminal
ip access-list standard OFFICE
permit 10.20.0.0 0.0.0.255
line vty 0 4
access-class OFFICE in
end
show reload
exit
ssh anna@10.30.0.1
tea
reload cancel
write
exit`
    },
    {
      id: 'safe-changes-3',
      title: 'Put the steps of a change into the right order',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write down what is to be changed, and have somebody read it', 'Run the checks and note the results', 'Keep a copy of the settings', 'Start the revert timer', 'Make the change', 'Run the same checks again', 'Confirm and save']
    }
  ],
  quiz: [
    { q: 'On a switch you have a copy <code>flash:good</code>. Which command makes the running settings exactly equal to it?', options: ['<code>copy flash:good running-config</code>', '<code>configure replace flash:good</code>', '<code>reload</code>', '<code>show archive config differences flash:good</code>'], answer: 1, explain: '<code>copy</code> only adds lines. What is new and wrong would stay.' },
    { q: 'You type <code>reload in 10</code> before a change over a distant line. When does it NOT help you?', options: ['When the change cuts your connection', 'When you forget the word <code>add</code>', 'When you have typed <code>write</code> directly after the change', 'When you work with SSH'], answer: 2, explain: 'The router then starts with the saved settings, and they contain the mistake.' },
    { q: 'Why are the same checks run before and after a change?', options: ['To gain time', 'Because the first ones don\'t count', 'So that you know what was already broken before', 'Because devices measure wrongly the first time'], answer: 2, explain: '"The printer doesn\'t work since the change" is easily said. The note from before says whether it is true.' },
    { q: 'What is out-of-band management?', options: ['Working outside of office hours', 'Changing settings without a password', 'Managing devices over Wi-Fi', 'A way to the devices that doesn\'t depend on the network that they make'], answer: 3, explain: 'When the network is down, you still reach the devices, for example over a console server with a mobile card.' }
  ],
  project:
  {
    id: 'safe-changes-p',
    title: 'Change night',
    instructions: `<p>The shop in the ground floor gets a till. It must not be in the office network, so there will be a new VLAN 40. The till hangs at <code>sw2</code>, the router port at <code>sw1</code>, and the trunk between them only lets listed VLANs through.</p>
<p>Do it like a professional, on <b>both</b> switches:</p>
<ol><li>Keep a copy: <code>copy running-config flash:before</code></li><li>Set up <code>archive</code> with <code>path flash:auto</code>, so that the revert timer works.</li><li>Begin with <code>configure terminal revert timer 10</code>.</li><li>VLAN 40 with the name <code>TILLS</code>, let it through on the trunk (<code>g0/8</code>), and put port <code>g0/4</code> of each switch into it. <b>The other VLANs must go on working.</b></li><li>Check, then <code>configure confirm</code> and <code>write</code>.</li></ol>`,
    kind: 'net',
    net: `laptop anna 12,82 ip=10.10.0.100/24 os=linux label="Anna"
laptop ben 88,82 ip=10.10.0.120/24 os=linux label="Ben"
switch sw1 30,45 label="sw1"
switch sw2 70,45 label="sw2"
server pay 14,14 ip=10.40.0.10/24 label="Server for tills"
machine till 86,14 ip=10.40.0.50/24 label="Till"
anna -- sw1:g0/1
ben -- sw2:g0/1
pay -- sw1:g0/4
till -- sw2:g0/4
sw1:g0/8 -- sw2:g0/8
config sw1
 hostname sw1
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 10,20
end
config sw2
 hostname sw2
 vlan 10
  name OFFICE
 vlan 20
  name WORKSHOP
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 10,20
end`,
    open: 'sw1',
    h: 270,
    goals: [
    { t: 'Both switches have a copy from before the change', f: function (n, h) { return (['sw1', 'sw2'].every(function (s) { var f = h.dev(s).flash().before; return !!f && !/vlan 40/.test(f); })); } },
    { t: 'The change was made with a revert timer, on both', f: function (n, h) { return (['sw1', 'sw2'].every(function (s) { return (n.lines || []).some(function (l) { return !l.before && l.dev === s && /revert timer/.test(l.line) && /Rollback will begin/.test(l.out); }); })); } },
    { t: 'The till reaches its server', f: function (n, h) { return (h.ping('till', 'pay')); } },
    { t: 'Anna and Ben still reach each other', f: function (n, h) { return (h.ping('anna', 'ben')); }, keep: true },
    { t: 'The trunk still carries 10, 20 and 40', f: function (n, h) { return (['sw1', 'sw2'].every(function (s) { var a = h.port(s, 'g0/8').sw.allowed; return !!a && [10, 20, 40].every(function (v) { return a.includes(v); }); })); } },
    { t: 'Confirmed and saved', f: function (n, h) { return (['sw1', 'sw2'].every(function (s) { return !h.dev(s).revert && /vlan 40/.test(h.dev(s).startup); })); } }
  ],
    hint: '<code>switchport trunk allowed vlan 40</code> would <b>replace</b> the list. The word you need is <code>add</code>.<br><code>archive</code>, then <code>path flash:auto</code>, then <code>end</code>.<br><code>interface g0/4</code>, <code>switchport mode access</code>, <code>switchport access vlan 40</code>',
    solution: `@sw1
enable
copy running-config flash:before
configure terminal
archive
path flash:auto
end
configure terminal revert timer 10
vlan 40
name TILLS
interface g0/8
switchport trunk allowed vlan add 40
interface g0/4
switchport mode access
switchport access vlan 40
end
@sw2
enable
copy running-config flash:before
configure terminal
archive
path flash:auto
end
configure terminal revert timer 10
vlan 40
name TILLS
interface g0/8
switchport trunk allowed vlan add 40
interface g0/4
switchport mode access
switchport access vlan 40
end
@wait 40
@anna
ping -c 1 10.10.0.120
@sw1
show archive config differences flash:before
configure confirm
write
@sw2
configure confirm
write`
  }
});

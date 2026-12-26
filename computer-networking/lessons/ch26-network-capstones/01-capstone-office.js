window.LESSONS.push({
  id: 'capstone-office',
  title: 'A small office from nothing',
  summary: 'Boxes on the floor, a plan on the wall. By the evening, eleven people should be able to work.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>Birch & Co. rents a new office. The devices stand there in their boxes: a switch, a router, an access point, a printer. The provider has laid a line and left a note: "Your address: <code>203.0.113.2/30</code>, ours: <code>203.0.113.1</code>."</p>
<p>You do everything yourself, in three stages. Each stage begins where the one before ends, so you can also take a break, or do one of them again.</p>
`
    },
    {
      heading: 'The plan first',
      html: `
<p>Nobody who plugs in cables before there is a plan is finished sooner. A plan for a small office fits on one page:</p>
`
    },
    {
      heading: 'Why like this?',
      html: `
<ul><li><b>Two networks, not one.</b> Guests get internet, nothing else. A switch and an access point that know VLANs don't cost more for it.</li><li><b>The site number is in the address</b>: <code>10.20.x.x</code> is this office, the third number is the VLAN. If a second office comes, it gets <code>10.30.x.x</code>, and nothing overlaps.</li><li><b>Addresses below .100 are for devices</b>, those from .100 on are given out by DHCP.</li><li><b>A reserve on the switch.</b> With five ports in use out of eight, there is room for a year.</li></ul>
`,
      tip: 'Before you start, think of the test at the end: "Anna opens a web page. Cleo does the same over Wi-Fi. A guest does, too, but doesn\'t reach the printer." If you know the test, you know when you are finished.'
    }
  ],
  exercises: [
    {
      id: 'capstone-office-1',
      title: 'Stage 1: cables and VLANs',
      instructions: `<p>Take the plan. Connect all the devices with <b>Cable</b> (tap on one device, then on the other; choose the port), and set up the switch.</p>
<ol><li>Anna g0/1, Ben g0/2, printer g0/3, access point g0/4, router port g0/0 to sw1 g0/8.</li><li>VLAN 10 <code>OFFICE</code> and VLAN 50 <code>GUESTS</code>.</li><li>g0/1 to g0/3: access ports in VLAN 10. g0/4 and g0/8: trunks.</li><li>Address of the switch for administration: VLAN 10, <code>10.20.10.2/24</code>, gateway <code>10.20.10.1</code>.</li></ol>`,
      kind: 'net',
      net: `laptop anna 8,16 dhcp=yes os=linux label="Anna"
laptop ben 8,50 dhcp=yes os=linux label="Ben"
printer printer 8,78 ip=10.20.10.30/24 gw=10.20.10.1 label="Printer"
switch sw1 36,50 label="sw1"
router r1 58,50 label="r1"
ap ap1 36,14 ssid=Birch vlan=10 sec=mixed pass=oak-and-beech-77 ch=1 ch5=36 label="Access point"`,
      open: 'sw1',
      h: 300,
      cap: false,
      tools: {"cable":true},
      keep: true,
      goals: [
      { t: 'All five cables are at the ports of the plan', f: function (n, h) { return ((function () { var W = {'anna': 'g0/1', 'ben': 'g0/2', 'printer': 'g0/3', 'ap1': 'g0/4'}; var at = function (p) { var x = n.dev('sw1').ports.find(function (q) { return q.name === 'GigabitEthernet' + p.slice(1); }); return x && x.peer; }; return Object.keys(W).every(function (d) { var e = at(W[d]); return e && e.dev.name === d; }) && !!at('g0/8') && at('g0/8').dev.name === 'r1' && at('g0/8').name === 'GigabitEthernet0/0'; })()); } },
      { t: 'Both VLANs exist', f: function (n, h) { return (/^10 +OFFICE/m.test(h.show('sw1', 'show vlan brief')) && /^50 +GUESTS/m.test(h.show('sw1', 'show vlan brief'))); } },
      { t: 'Three access ports in VLAN 10, two trunks', f: function (n, h) { return ([1, 2, 3].every(function (k) { return /switchport access vlan 10/.test(h.show('sw1', 'show running-config interface g0/' + k)); }) && [4, 8].every(function (k) { return /switchport mode trunk/.test(h.show('sw1', 'show running-config interface g0/' + k)); })); } },
      { t: 'The switch has its address', f: function (n, h) { return (/interface Vlan10\n( .*\n)* ip address 10\.20\.10\.2 255\.255\.255\.0/.test(h.config('sw1')) && /ip default-gateway 10\.20\.10\.1/.test(h.config('sw1')) && h.ping('printer', '10.20.10.2')); } }
    ],
      hint: 'If a cable is at the wrong port, tap on it and remove it. <code>interface range g0/1 - 3</code> saves typing.',
      solution: `@wire anna:eth0 sw1:g0/1
@wire ben:eth0 sw1:g0/2
@wire printer:eth0 sw1:g0/3
@wire ap1:eth0 sw1:g0/4
@wire sw1:g0/8 r1:g0/0
@sw1
enable
configure terminal
hostname sw1
vlan 10
name OFFICE
vlan 50
name GUESTS
spanning-tree portfast default
interface g0/1
description Anna
switchport mode access
switchport access vlan 10
interface g0/2
description Ben
switchport mode access
switchport access vlan 10
interface g0/3
description Printer
switchport mode access
switchport access vlan 10
interface g0/4
description AP
switchport mode trunk
interface g0/8
description r1
switchport mode trunk
interface vlan 10
ip address 10.20.10.2 255.255.255.0
no shutdown
ip default-gateway 10.20.10.1
end
write
@wait 40`
    },
    {
      id: 'capstone-office-2',
      title: 'Stage 2: the router gives out addresses',
      instructions: `<p>The switch is ready, the router is still empty. In this stage, all computers get an address and can talk to each other.</p>
<ol><li><code>interface g0/0</code>: <code>no shutdown</code>. On it, subinterfaces: g0/0.10 with VLAN 10 and <code>10.20.10.1/24</code>, g0/0.50 with VLAN 50 and <code>10.20.50.1/24</code>.</li><li>DHCP: a pool <code>OFFICE</code> and a pool <code>GUESTS</code>. Gateway: the router in each network. DNS: <code>192.0.2.53</code>.</li><li>Don't give out .1 to .99 in both networks: <code>ip dhcp excluded-address</code>, first of all.</li><li>Let Anna and Ben ask again: <code>sudo dhclient</code>.</li></ol>`,
      kind: 'net',
      net: `laptop anna 8,16 dhcp=yes os=linux label="Anna"
laptop ben 8,50 dhcp=yes os=linux label="Ben"
printer printer 8,78 ip=10.20.10.30/24 gw=10.20.10.1 label="Printer"
switch sw1 36,50 label="sw1"
router r1 58,50 label="r1"
ap ap1 36,14 ssid=Birch vlan=10 sec=mixed pass=oak-and-beech-77 ch=1 ch5=36 label="Access point"
anna -- sw1:g0/1
ben -- sw1:g0/2
printer -- sw1:g0/3
ap1 -- sw1:g0/4
sw1:g0/8 -- r1:g0/0
config sw1
 hostname sw1
 vlan 10
  name OFFICE
 vlan 50
  name GUESTS
 spanning-tree portfast default
 interface g0/1
  description Anna
  switchport mode access
  switchport access vlan 10
 interface g0/2
  description Ben
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Printer
  switchport mode access
  switchport access vlan 10
 interface g0/4
  description AP
  switchport mode trunk
 interface g0/8
  description r1
  switchport mode trunk
 interface vlan 10
  ip address 10.20.10.2 255.255.255.0
  no shutdown
 ip default-gateway 10.20.10.1
end`,
      open: 'r1',
      h: 300,
      cap: 'r1',
      warm: 45000,
      keep: true,
      goals: [
      { t: 'Anna and Ben have addresses from .100 on', f: function (n, h) { return (/inet 10\.20\.10\.1\d\d\//.test(h.show('anna', 'ip addr')) && /inet 10\.20\.10\.1\d\d\//.test(h.show('ben', 'ip addr'))); } },
      { t: 'They reach the printer and the router', f: function (n, h) { return (h.ping('anna', '10.20.10.30') && h.ping('ben', '10.20.10.1')); } },
      { t: 'The guests\' network is ready', f: function (n, h) { return (/network 10\.20\.50\.0/.test(h.config('r1')) && /default-router 10\.20\.50\.1/.test(h.config('r1')) && h.ping('anna', '10.20.50.1')); } },
      { t: 'Nothing below .100 is given out', f: function (n, h) { return (/excluded-address 10\.20\.10\.1 10\.20\.10\.99/.test(h.config('r1')) && /excluded-address 10\.20\.50\.1 10\.20\.50\.99/.test(h.config('r1'))); } }
    ],
      hint: 'On the subinterface, <code>encapsulation dot1q 10</code> comes first, only then the address.',
      solution: `@r1
enable
configure terminal
hostname r1
interface g0/0
description sw1
no shutdown
interface g0/0.10
encapsulation dot1q 10
ip address 10.20.10.1 255.255.255.0
interface g0/0.50
encapsulation dot1q 50
ip address 10.20.50.1 255.255.255.0
interface g0/1
description Provider
ip address 203.0.113.2 255.255.255.252
ip dhcp excluded-address 10.20.10.1 10.20.10.99
ip dhcp excluded-address 10.20.50.1 10.20.50.99
ip dhcp pool OFFICE
network 10.20.10.0 255.255.255.0
default-router 10.20.10.1
dns-server 192.0.2.53
ip dhcp pool GUESTS
network 10.20.50.0 255.255.255.0
default-router 10.20.50.1
dns-server 192.0.2.53
end
write
@wait 5
@anna
sudo dhclient
ping -c 1 10.20.10.30
@ben
sudo dhclient`
    }
  ],
  quiz: [
    { q: 'Why do guests get a VLAN of their own, and not just another password?', options: ['So that their packets have to pass the router, where a rule can stop them', 'So that they have a faster connection', 'Because a password can only be used once', 'Because DHCP demands it'], answer: 0, explain: 'In the same VLAN, everybody reaches everybody directly. The router would never see it.' },
    { q: 'In the access list for guests, why is the DHCP line at the top?', options: ['Because DHCP is faster then', 'Without it, a guest wouldn\'t get an address, because the question goes through the same rules', 'Because the router can only read three lines', 'It isn\'t needed'], answer: 1, explain: 'The list checks everything that comes in at this interface, questions to the router itself included.' },
    { q: 'You are finished, everything works. What is still missing before the handover?', options: ['Restarting everything three times', 'Saving the configuration, and writing down the plan, names and passwords in a safe place', 'Deleting the plan', 'Switching off the guests\' Wi-Fi'], answer: 1, explain: 'Without <code>write</code>, everything is gone after the next power cut.' }
  ],
  project:
  {
    id: 'capstone-office-p',
    title: 'Stage 3: internet, Wi-Fi, guests, handover',
    instructions: `<p>The line and the Wi-Fi devices are here. This is the state after stage 2. What's missing until the handover:</p>
<ol><li><b>Internet:</b> default route to <code>203.0.113.1</code>, address translation for both networks on g0/1.</li><li><b>Wi-Fi:</b> on the access point, the network <code>Birch-Guests</code> still belongs to VLAN 10. That must be 50. Guests must not see each other.</li><li><b>Guests stay outside:</b> from the guests' network to the internet, but not into <code>10.20.10.0/24</code>. An access list on g0/0.50, inbound. DHCP must keep working.</li><li><b>Administration only with SSH:</b> on r1 a user <code>anna</code> with the secret <code>tea</code>, a key, and <code>transport input ssh</code>.</li><li><b>Test everything, then save.</b></li></ol>`,
    kind: 'net',
    net: `laptop anna 8,16 dhcp=yes os=linux label="Anna"
laptop ben 8,50 dhcp=yes os=linux label="Ben"
printer printer 8,78 ip=10.20.10.30/24 gw=10.20.10.1 label="Printer"
switch sw1 36,50 label="sw1"
router r1 58,50 label="r1"
router isp 76,50 g0/0=203.0.113.1/30 g0/1=192.0.2.1/24 label="Provider"
server web 88,50 ip=192.0.2.80/24 gw=192.0.2.1 label="www.example"
ap ap1 36,14 ssid=Birch vlan=10 sec=mixed pass=oak-and-beech-77 ssid2=Birch-Guests sec2=wpa2 pass2=welcome-in vlan2=10 ch=1 ch5=36 label="Access point"
laptop cleo 60,14 wifi=Birch pass=oak-and-beech-77 dhcp=yes os=linux label="Cleo"
phone guest 22,78 wifi=Birch-Guests pass=welcome-in dhcp=yes label="Guest"
anna -- sw1:g0/1
ben -- sw1:g0/2
printer -- sw1:g0/3
ap1 -- sw1:g0/4
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- web
config sw1
 hostname sw1
 vlan 10
  name OFFICE
 vlan 50
  name GUESTS
 spanning-tree portfast default
 interface g0/1
  description Anna
  switchport mode access
  switchport access vlan 10
 interface g0/2
  description Ben
  switchport mode access
  switchport access vlan 10
 interface g0/3
  description Printer
  switchport mode access
  switchport access vlan 10
 interface g0/4
  description AP
  switchport mode trunk
 interface g0/8
  description r1
  switchport mode trunk
 interface vlan 10
  ip address 10.20.10.2 255.255.255.0
  no shutdown
 ip default-gateway 10.20.10.1
end
config r1
 hostname r1
 interface g0/0
  description sw1
  no shutdown
 interface g0/0.10
  encapsulation dot1q 10
  ip address 10.20.10.1 255.255.255.0
 interface g0/0.50
  encapsulation dot1q 50
  ip address 10.20.50.1 255.255.255.0
 interface g0/1
  description Provider
  ip address 203.0.113.2 255.255.255.252
 ip dhcp excluded-address 10.20.10.1 10.20.10.99
 ip dhcp excluded-address 10.20.50.1 10.20.50.99
 ip dhcp pool OFFICE
  network 10.20.10.0 255.255.255.0
  default-router 10.20.10.1
  dns-server 192.0.2.53
 ip dhcp pool GUESTS
  network 10.20.50.0 255.255.255.0
  default-router 10.20.50.1
  dns-server 192.0.2.53
end`,
    more: {web:{more:[{on:'eth0',ip:'192.0.2.53/24'}],serve:{http:{'/':'<h1>Hello from outside</h1>\n'},dns:{zones:{'www.example':'@ 300 A 192.0.2.80\n'}}}}},
    open: 'r1',
    h: 320,
    cap: 'r1',
    warm: 45000,
    keep: true,
    goals: [
    { t: 'Anna and Cleo, over Wi-Fi, open http://www.example/', f: function (n, h) { return (h.web('anna', 'http://www.example/').status === 200 && h.web('cleo', 'http://www.example/').status === 200); } },
    { t: 'The guest has an address from the guests\' network, and internet', f: function (n, h) { return (/10\.20\.50\.1\d\d/.test(h.addr('guest') || '') && h.ping('guest', '192.0.2.80')); } },
    { t: 'The guest reaches neither the printer nor Anna', f: function (n, h) { return (/10\.20\.50\./.test(h.addr('guest') || '') && !h.ping('guest', '10.20.10.30') && !h.ping('guest', h.addr('anna')) && h.dev('ap1').nets()[1].iso === true); } },
    { t: 'SSH works, Telnet doesn\'t', f: function (n, h) { return (h.open('anna', '10.20.10.1', 22) && !h.open('anna', '10.20.10.1', 23) && /username anna .*secret/.test(h.config('r1'))); } },
    { t: 'The configuration of r1 is saved', f: function (n, h) { return (/ip nat inside source/.test(h.show('r1', 'show startup-config'))); } }
  ],
    hint: 'In the access list: first <code>permit udp any any eq bootps</code>, then forbid the office, then allow the rest.<br>After you change the VLAN on the access point, the phone joins the Wi-Fi again and asks for a new address. That takes a few seconds.',
    solution: `@r1
enable
configure terminal
ip route 0.0.0.0 0.0.0.0 203.0.113.1
access-list 1 permit 10.20.10.0 0.0.0.255
access-list 1 permit 10.20.50.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
ip access-list extended GUESTS-IN
permit udp any any eq bootps
deny ip any 10.20.10.0 0.0.0.255
permit ip any any
interface g0/0.10
ip nat inside
interface g0/0.50
ip nat inside
ip access-group GUESTS-IN in
interface g0/1
ip nat outside
exit
username anna privilege 15 secret tea
ip domain-name birch.example
crypto key generate rsa modulus 2048
line vty 0 4
login local
transport input ssh
end
write
@set ap1 vlan2=50 iso2=yes
@wait 10
@set guest dhcp=yes
@wait 10
@anna
curl http://www.example/`
  }
});

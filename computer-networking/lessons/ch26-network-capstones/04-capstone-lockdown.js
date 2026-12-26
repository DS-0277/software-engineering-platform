window.LESSONS.push({
  id: 'capstone-lockdown',
  title: 'Lock it down',
  summary: 'Doors, zones, and then somebody really tries to get in.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>After a break-in at the neighbour's, Birch & Co. asks: "And our network?" You walk through the building and write down what you see: free network sockets in the corridor, a camera that can reach the accounts, a router that is administered with Telnet.</p>
<p>Security isn't a device that you buy. It is a list of doors, and for each door the question: <b>Who may go through here, and how would I notice if it's somebody else?</b></p>
`
    },
    {
      heading: 'First the table, then the commands',
      html: `
<p>Before you write a single rule, write down who may do what. This table is the contract. If it is right, the commands are only typing.</p>
<div class="tbl"><table><tr><th>From \\ to</th><th>Internet</th><th>Servers</th><th>Cameras</th><th>Office</th></tr><tr><td><b>Office</b></td><td>yes</td><td>web page; SSH only from Anna</td><td>no</td><td>(same network)</td></tr><tr><td><b>Servers</b></td><td>no</td><td>(same network)</td><td>fetch pictures</td><td>only answers</td></tr><tr><td><b>Cameras</b></td><td>no</td><td>only answers</td><td>(same network)</td><td>no</td></tr><tr><td><b>Guests</b></td><td>yes</td><td>no</td><td>no</td><td>no</td></tr></table></div>
<p>Everything that isn't in it is forbidden. That is called <b>default deny</b>. It is more work for a day, and less for years.</p>
`,
      tip: '"Servers: internet no" surprises many. But a server that can\'t open connections to the outside is almost useless to a burglar. For updates, allow exactly the one address that the updates come from.'
    }
  ],
  exercises: [
    {
      id: 'capstone-lockdown-1',
      title: 'Stage 1: the doors in the corridor',
      instructions: `<p>The switch knows the RADIUS server already. Protect all the doors at sw1:</p>
<ol><li><b>g0/1 and g0/2</b>: 802.1X (<code>authentication port-control auto</code>, <code>dot1x pae authenticator</code>). Whoever can't answer lands in VLAN 99: <code>authentication event no-response action authorize vlan 99</code></li><li><b>g0/3, the printer</b> can't do 802.1X. It gets port security: one address at most, learned and remembered (<code>mac-address sticky</code>), <code>violation restrict</code>.</li><li><b>Only r1 gives out addresses</b>: DHCP snooping for VLAN 10 and 99, trust only for g0/7.</li><li><b>Nobody may lie</b>: ARP inspection for VLAN 10 and 99, trust for g0/7. The printer got its address before snooping began, so the switch doesn't know it yet. Unplug the printer and plug it in again <b>before</b> you switch on ARP inspection.</li><li><b>Free ports g0/4 to g0/6</b>: off.</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,14 dhcp=yes os=linux label="Anna"
laptop guest 9,46 dhcp=yes os=linux label="A visitor"
printer print 9,78 dhcp=yes label="Printer"
switch sw1 42,46 label="sw1"
router r1 68,26 count=3 g0/0.10=10.0.10.1/24 g0/0.99=10.0.99.1/24 g0/1=203.0.113.2/24 label="r1"
server rad 68,78 ip=10.0.0.5/24 gw=10.0.0.1 label="RADIUS server"
server web 88,26 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- sw1:g0/1
guest -- sw1:g0/2
print -- sw1:g0/3
sw1:g0/7 -- r1:g0/0
sw1:g0/8 -- rad
r1:g0/1 -- web
config r1
 interface g0/0
  no shutdown
 interface g0/0.1
  encapsulation dot1q 1 native
  ip address 10.0.0.1 255.255.255.0
 ip dhcp pool office
  network 10.0.10.0 255.255.255.0
  default-router 10.0.10.1
 ip dhcp pool guests
  network 10.0.99.0 255.255.255.0
  default-router 10.0.99.1
end
config sw1
 hostname sw1
 vlan 10
  name office
 vlan 99
  name guests
 spanning-tree portfast default
 interface range g0/1 - 2
  switchport mode access
 interface g0/3
  switchport mode access
  switchport access vlan 10
 interface g0/7
  switchport mode trunk
 interface vlan 1
  ip address 10.0.0.2 255.255.255.0
  no shutdown
 ip default-gateway 10.0.0.1
 aaa new-model
 aaa authentication dot1x default group radius
 aaa authorization network default group radius
 dot1x system-auth-control
 radius server office
  address ipv4 10.0.0.5 auth-port 1812 acct-port 1813
  key birch-r4d
end`,
      more: {anna:{files:{'/etc/wpa_supplicant/wired.conf':'ctrl_interface=/run/wpa_supplicant\nap_scan=0\nnetwork={\n    key_mgmt=IEEE8021X\n    eap=PEAP\n    identity="anna"\n    password="pine4"\n}\n'},serve:{wired:true}},
rad:{files:{'/etc/freeradius/clients.conf':'client sw1 {\n    ipaddr = 10.0.0.2\n    secret = birch-r4d\n}\n','/etc/freeradius/users':'anna  Cleartext-Password := "pine4"\n      Tunnel-Type = VLAN,\n      Tunnel-Medium-Type = IEEE-802,\n      Tunnel-Private-Group-Id = "10"\n\n'},serve:{radius:true}},
web:{serve:{http:{pages:{'/':'Outside\n'}}}}},
      open: 'sw1',
      h: 320,
      cap: 'sw1',
      warm: 45000,
      tools: {"cable":true},
      keep: true,
      goals: [
      { t: 'Anna is logged in and sits in VLAN 10', f: function (n, h) { return (/Gi0\/1 .*Auth +anna/.test(h.show('sw1', 'show authentication sessions')) && /^10\.0\.10\./.test(h.addr('anna') || '')); } },
      { t: 'The visitor is in the guests\' network', f: function (n, h) { return (/^10\.0\.99\./.test(h.addr('guest') || '')); } },
      { t: 'The switch knows the printer, and it can be reached', f: function (n, h) { return (/GigabitEthernet0\/3/.test(h.show('sw1', 'show ip dhcp snooping binding')) && h.ping('anna', h.addr('print'))); } },
      { t: 'The printer\'s port remembers one address', f: function (n, h) { return (/switchport port-security mac-address sticky/.test(h.show('sw1', 'show running-config interface g0/3')) && /Restrict/.test(h.show('sw1', 'show port-security interface g0/3')) && /Sticky MAC Addresses +: 1/.test(h.show('sw1', 'show port-security interface g0/3'))); } },
      { t: 'ARP inspection runs in both VLANs, only g0/7 is trusted', f: function (n, h) { return (/ip arp inspection vlan 10,99/.test(h.config('sw1')) && (h.config('sw1').match(/ip arp inspection trust/g) || []).length === 1 && /ip arp inspection trust/.test(h.show('sw1', 'show running-config interface g0/7')) && (h.config('sw1').match(/ip dhcp snooping trust/g) || []).length === 1); } },
      { t: 'The free ports are off', f: function (n, h) { return ([4, 5, 6].every(function (k) { return /shutdown/.test(h.show('sw1', 'show running-config interface g0/' + k)); })); } }
    ],
      hint: 'Snooping first, then unplug the printer and plug it in again at g0/3, then look: <code>show ip dhcp snooping binding</code><br>Is somebody blocked by mistake? <code>show ip arp inspection</code> counts what was thrown away.',
      solution: `@sw1
enable
configure terminal
ip dhcp snooping
ip dhcp snooping vlan 10,99
interface g0/7
ip dhcp snooping trust
ip arp inspection trust
interface range g0/1 - 2
authentication event no-response action authorize vlan 99
authentication port-control auto
dot1x pae authenticator
interface g0/3
switchport port-security maximum 1
switchport port-security violation restrict
switchport port-security mac-address sticky
switchport port-security
interface range g0/4 - 6
shutdown
end
@unwire print:eth0
@wait 5
@wire print:eth0 sw1:g0/3
@wait 60
@sw1
show ip dhcp snooping binding
configure terminal
ip arp inspection vlan 10,99
end
write
@wait 45
show authentication sessions`
    },
    {
      id: 'capstone-lockdown-2',
      title: 'Stage 2: the table becomes rules',
      instructions: `<p>Behind the doors, there are four networks at r1. So far, everybody reaches everybody. Turn the table from above into four access lists, each <b>inbound</b> at its subinterface:</p>
<ul><li><code>OFFICE-IN</code> on g0/0.10, <code>SERVERS-IN</code> on g0/0.20, <code>CAMERAS-IN</code> on g0/0.30, <code>GUESTS-IN</code> on g0/0.99</li><li>Server: <code>10.0.20.10</code> (web page on port 80, SSH on 22). Camera: <code>10.0.30.10</code> (its picture on port 80). Anna: <code>10.0.10.100</code>, Ben: <code>10.0.10.101</code>.</li></ul>
<p>An access list has no memory. For "only answers" you need <code>established</code>.</p>`,
      kind: 'net',
      net: `laptop anna 8,14 ip=10.0.10.100/24 gw=10.0.10.1 os=linux label="Anna"
laptop ben 8,40 ip=10.0.10.101/24 gw=10.0.10.1 os=linux label="Ben"
laptop guest 8,72 ip=10.0.99.50/24 gw=10.0.99.1 os=linux label="A visitor"
switch sw1 34,46 label="sw1"
router r1 60,26 count=2 g0/0.10=10.0.10.1/24 g0/0.20=10.0.20.1/24 g0/0.30=10.0.30.1/24 g0/0.99=10.0.99.1/24 g0/1=203.0.113.2/24 label="r1"
server srv 60,78 ip=10.0.20.10/24 gw=10.0.20.1 label="Server, accounts"
camera cam 34,78 ip=10.0.30.10/24 gw=10.0.30.1 label="Camera"
server web 88,26 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- sw1:g0/1
ben -- sw1:g0/2
guest -- sw1:g0/3
cam -- sw1:g0/4
srv -- sw1:g0/5
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- web
config r1
 interface g0/0
  no shutdown
end
config sw1
 vlan 10
  name OFFICE
 vlan 20
  name SERVERS
 vlan 30
  name CAMERAS
 vlan 99
  name GUESTS
 spanning-tree portfast default
 interface range g0/1 - 2
  switchport access vlan 10
 interface g0/3
  switchport access vlan 99
 interface g0/4
  switchport access vlan 30
 interface g0/5
  switchport access vlan 20
 interface g0/8
  switchport mode trunk
end`,
      more: {srv:{serve:{http:{'/':'Accounts of Birch & Co.\n'},ssh:{users:{anna:'tea'}}}},cam:{serve:{http:{'/':'(a picture of the yard)\n'}}},web:{serve:{http:{'/':'Outside\n'}}}},
      open: 'r1',
      h: 320,
      cap: 'r1',
      warm: 45000,
      keep: true,
      goals: [
      { t: 'Office: internet and accounts yes, SSH only from Anna', f: function (n, h) { return (h.web('ben', 'http://203.0.113.50/').status === 200 && h.web('ben', 'http://10.0.20.10/').status === 200 && h.open('anna', '10.0.20.10', 22) && !h.open('ben', '10.0.20.10', 22)); } },
      { t: 'Office: no way to the cameras', f: function (n, h) { return (!h.open('anna', '10.0.30.10', 80) && !h.open('ben', '10.0.30.10', 80) && h.web('ben', 'http://203.0.113.50/').status === 200); } },
      { t: 'Server: fetches pictures from the camera, nothing else', f: function (n, h) { return (h.web('srv', 'http://10.0.30.10/').status === 200 && !h.open('srv', '203.0.113.50', 80) && !h.ping('srv', '10.0.10.100')); } },
      { t: 'Camera: begins no conversation', f: function (n, h) { return (!h.open('cam', '10.0.20.10', 80) && !h.open('cam', '203.0.113.50', 80) && !h.ping('cam', '10.0.10.100')); } },
      { t: 'Guests: internet yes, everything else no', f: function (n, h) { return (h.web('guest', 'http://203.0.113.50/').status === 200 && ['10.0.20.10', '10.0.30.10'].every(function (a) { return !h.open('guest', a, 80); }) && !h.ping('guest', '10.0.10.100')); } }
    ],
      hint: 'Order in <code>OFFICE-IN</code>: the two permissions for the server, then <code>deny ip any 10.0.0.0 0.255.255.255</code>, then <code>permit ip any any</code>.<br>The answers of the camera: <code>permit tcp host 10.0.30.10 eq 80 host 10.0.20.10 established</code><br><code>show access-lists</code> counts the hits. If something doesn\'t work, look at which line it gets stuck.',
      solution: `@r1
enable
configure terminal
ip access-list extended OFFICE-IN
permit tcp 10.0.10.0 0.0.0.255 host 10.0.20.10 eq 80
permit tcp host 10.0.10.100 host 10.0.20.10 eq 22
deny ip any 10.0.0.0 0.255.255.255
permit ip 10.0.10.0 0.0.0.255 any
ip access-list extended SERVERS-IN
permit tcp host 10.0.20.10 10.0.10.0 0.0.0.255 established
permit tcp host 10.0.20.10 host 10.0.30.10 eq 80
ip access-list extended CAMERAS-IN
permit tcp host 10.0.30.10 eq 80 host 10.0.20.10 established
ip access-list extended GUESTS-IN
deny ip any 10.0.0.0 0.255.255.255
permit ip 10.0.99.0 0.0.0.255 any
interface g0/0.10
ip access-group OFFICE-IN in
interface g0/0.20
ip access-group SERVERS-IN in
interface g0/0.30
ip access-group CAMERAS-IN in
interface g0/0.99
ip access-group GUESTS-IN in
end
write`
    }
  ],
  quiz: [
    { q: 'The box behind the cupboard has been disconnected. Why isn\'t the case closed?', options: ['Because the switch has to be replaced', 'Because passwords and data that it read are known now', 'Because ARP doesn\'t work any more', 'It is closed'], answer: 1, explain: 'Everything that was sent unencrypted must count as read: change passwords, look at logs, tell those affected.' },
    { q: 'Which measure would have prevented the attack in stage 3 right at the socket?', options: ['A longer Wi-Fi password', 'A faster router', '802.1X or a switched-off port', 'A second provider'], answer: 2, explain: 'A box that nobody knows wouldn\'t have got into the network at all.' },
    { q: 'What does "default deny" mean?', options: ['All users are forbidden to log in for the time being', 'Every packet is asked about', 'Only what is explicitly permitted gets through', 'The last rule permits everything'], answer: 2, explain: 'With the opposite, "default allow", you would have to know every danger in advance.' }
  ],
  project:
  {
    id: 'capstone-lockdown-p',
    title: 'Stage 3: somebody is already inside',
    instructions: `<p>Monday, 8 o'clock. Ben says: "The internet is a bit slow, and yesterday somebody logged in to the router whom nobody knows." In this old part of the building, none of your protection has been installed yet.</p>
<ol><li><b>Evidence.</b> On Anna's laptop: <code>ip neigh</code>. Which two addresses have the same MAC address?</li><li><b>Find it.</b> Follow this MAC address from switch to switch: <code>show mac address-table address …</code>. Which port does it sit at in the end?</li><li><b>Stop it.</b> Switch this port off and write <code>QUARANTINE</code> into its description, so that nobody switches it on again without thinking.</li><li><b>Close the hole.</b> The intruder read along when Anna logged in to r1 with Telnet. So the password is known. On r1: new user <code>anna-admin</code> with a new secret, delete the user <code>anna</code>, SSH only (<code>ip domain-name birch.example</code>, a key, <code>transport input ssh</code>).</li><li><b>Check</b> that Anna's packets go directly to r1 again.</li></ol>`,
    kind: 'net',
    net: `laptop anna 8,20 ip=10.0.0.100/24 gw=10.0.0.1 os=linux label="Anna"
laptop ben 8,64 ip=10.0.0.101/24 gw=10.0.0.1 os=linux label="Ben"
switch sw1 32,42 label="sw1"
switch sw2 58,72 label="sw2"
router r1 58,18 g0/0=10.0.0.1/24 g0/1=203.0.113.2/24 label="r1"
server web 88,18 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
printer prn 88,52 ip=10.0.0.30/24 gw=10.0.0.1 label="Printer"
laptop box 88,78 ip=10.0.0.66/24 gw=10.0.0.1 os=linux label="Box behind the cupboard"
anna -- sw1:g0/1
ben -- sw1:g0/2
sw1:g0/7 -- sw2:g0/8
sw1:g0/8 -- r1:g0/0
prn -- sw2:g0/2
box -- sw2:g0/5
r1:g0/1 -- web
config r1
 hostname r1
 username anna privilege 15 secret tea
 line vty 0 4
  login local
  transport input telnet
end
config sw1
 hostname sw1
 spanning-tree portfast default
end
config sw2
 hostname sw2
 spanning-tree portfast default
end`,
    more: {web:{serve:{http:{'/':'Outside\n'}}},
box:{forward:true,serve:{trouble:{arp:[{as:'10.0.0.1',to:'10.0.0.100'},{as:'10.0.0.1',to:'10.0.0.101'}]}}}},
    open: 'anna',
    h: 310,
    cap: false,
    warm: 45000,
    keep: true,
    play: `@anna
curl http://203.0.113.50/
@wait 6`,
    goals: [
    { t: 'You have seen the evidence', f: function (n, h) { return ((n.lines || []).some(function (l) { var m; if (l.before || l.dev !== 'anna' || !/ip n/.test(l.line)) return false; m = {}; return l.out.split('\n').some(function (x) { var k = /^(\S+) .*lladdr (\S+)/.exec(x); if (!k) return false; if (m[k[2]]) return true; m[k[2]] = 1; return false; }); })); } },
    { t: 'You have found its port', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'sw2' && /mac/.test(l.line) && /Gi0\/5/.test(l.out); })); } },
    { t: 'The port is off and marked', f: function (n, h) { return (/shutdown/.test(h.show('sw2', 'show running-config interface g0/5')) && /description .*QUARANTINE/i.test(h.show('sw2', 'show running-config interface g0/5'))); } },
    { t: 'On r1: new user, SSH only', f: function (n, h) { return (/username anna-admin .*secret/.test(h.config('r1')) && !/username anna /.test(h.config('r1')) && h.open('anna', '10.0.0.1', 22) && !h.open('anna', '10.0.0.1', 23)); } },
    { t: 'Anna\'s packets go directly to r1 again', f: function (n, h) { return (h.path('anna', '203.0.113.50')[0] === '10.0.0.1' && h.web('anna', 'http://203.0.113.50/').status === 200 && /shutdown/.test(h.show('sw2', 'show running-config interface g0/5'))); } }
  ],
    hint: 'If <code>ip neigh</code> doesn\'t show 10.0.0.66, ask it once: <code>ping -c 1 10.0.0.66</code>. Or compare with <code>show interfaces g0/0</code> on r1: which MAC address does the router really have?<br>On sw1, the address is at g0/7. That is the cable to sw2, so go on there.<br>If Anna\'s laptop still believes the lie: <code>sudo ip neigh flush all</code>',
    solution: `@anna
ping -c 1 10.0.0.66
ip neigh
@sw1
enable
show mac address-table
@sw2
enable
show mac address-table
configure terminal
interface g0/5
description QUARANTINE, box behind the cupboard
shutdown
end
write
@r1
enable
configure terminal
username anna-admin privilege 15 secret walnut-lamp-19
no username anna
ip domain-name birch.example
crypto key generate rsa modulus 2048
line vty 0 4
transport input ssh
end
write
@anna
sudo ip neigh flush all
curl http://203.0.113.50/`
  }
});

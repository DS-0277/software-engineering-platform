window.LESSONS.push({
  id: 'fix-everything',
  title: 'On call: six networks',
  summary: 'Six whole networks, six calls, a clock, and no hints. Every fault has at least two causes.',
  sections: [
    {
      heading: 'The night before you begin',
      html: `
<p>This is the last set of broken networks in this course, and the hardest. Everything you have learned can appear. Three things are different from before:</p>
<ul><li>There are <b>no hints</b>, only what people tell you on the phone. And they aren't always right.</li><li>There are always <b>two faults</b> or more. When you have repaired one of them, it still doesn't work. Don't doubt yourself. Go on, station by station.</li><li>A <b>clock</b> is running, from your first click on. Nothing is locked when the time is up. It's only there so that you get to know the feeling.</li></ul>
<p>If you are stuck, take a walk around the desk, and start again at the bottom: light, address, gateway, route, filter, name, program. <b>Show solution</b> is still there. Nobody sees whether you press it. But give yourself the promised time first.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-everything-1',
      title: 'Call 1: the new floor',
      instructions: `<p><b>8:05, Ben:</b> "We moved into the first floor on Saturday. I get no address. Cleo sits next to me and can't work either. On the ground floor, everything's fine."</p>
<p>The plan says: VLAN 10 is the ground floor, <code>10.1.10.0/24</code>. VLAN 20 is the first floor, <code>10.1.20.0/24</code>. The DHCP server <code>10.1.10.5</code> has a range for each of them.</p>`,
      kind: 'net',
      net: `laptop anna 8,20 dhcp=yes os=linux label="Anna, ground floor"
server dh 8,76 ip=10.1.10.5/24 gw=10.1.10.1 label="DHCP, files"
switch sw1 36,48 label="sw1, ground floor"
router r1 36,10 count=2 label="r1"
switch sw2 66,48 label="sw2, first floor"
laptop ben 92,20 dhcp=yes os=linux label="Ben"
laptop cleo 92,76 dhcp=yes os=linux label="Cleo"
anna -- sw1:g0/1
dh -- sw1:g0/2
sw1:g0/7 -- r1:g0/0
sw1:g0/8 -- sw2:g0/8
sw2:g0/1 -- ben
sw2:g0/2 -- cleo
config r1
 interface g0/0
  no shutdown
 interface g0/0.10
  encapsulation dot1q 10
  ip address 10.1.10.1 255.255.255.0
 interface g0/0.20
  encapsulation dot1q 20
  ip address 10.1.20.1 255.255.255.0
end
config sw1
 vlan 10
 vlan 20
 interface range g0/1 - 2
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 interface g0/7
  switchport mode trunk
 interface g0/8
  switchport mode trunk
  switchport trunk allowed vlan 1,10
end
config sw2
 vlan 20
 interface range g0/1 - 2
  switchport mode access
  switchport access vlan 20
  spanning-tree portfast
 interface g0/8
  switchport mode trunk
end`,
      more: {dh:{serve:{dhcp:{pools:[{name:'ground',net:'10.1.10.0/24',from:'10.1.10.100',to:'10.1.10.200',router:'10.1.10.1',dns:['10.1.10.5']},{name:'first',net:'10.1.20.0/24',from:'10.1.20.100',to:'10.1.20.200',router:'10.1.20.1',dns:['10.1.10.5']}]},http:{'/':'Files\n'}}}},
      open: 'ben',
      h: 300,
      cap: 'r1',
      timer: 15,
      warm: 45000,
      goals: [
      { t: 'Ben has an address of the first floor', f: function (n, h) { return (/inet 10\.1\.20\.1\d\d\//.test(h.show('ben', 'ip addr'))); } },
      { t: 'Cleo as well', f: function (n, h) { return (/inet 10\.1\.20\.1\d\d\//.test(h.show('cleo', 'ip addr'))); } },
      { t: 'Both open the files on 10.1.10.5', f: function (n, h) { return (h.web('ben', 'http://10.1.10.5/').status === 200 && h.web('cleo', 'http://10.1.10.5/').status === 200); } },
      { t: 'On the ground floor, everything still works', f: function (n, h) { return (h.web('anna', 'http://10.1.10.5/').status === 200); }, keep: true }
    ],
      solution: `@sw1
show interfaces trunk
configure terminal
interface g0/8
switchport trunk allowed vlan add 20
end
write
@r1
show running-config interface g0/0.20
configure terminal
interface g0/0.20
ip helper-address 10.1.10.5
end
write
@wait 35
@ben
sudo dhclient
curl http://10.1.10.5/
@cleo
sudo dhclient`
    },
    {
      id: 'fix-everything-2',
      title: 'Call 2: the harbour is an island',
      instructions: `<p><b>9:40, Lena:</b> "Since Tom changed the routers last night, I can't reach the office any more. Tom says he only wanted to make it faster and a bit safer."</p>
<p>Office <code>10.1.0.0/24</code> behind r1, workshop <code>10.2.0.0/24</code> behind r2, harbour <code>10.3.0.0/24</code> behind r3. The routers speak OSPF, everything in area 0.</p>`,
      kind: 'net',
      net: `laptop anna 8,24 ip=10.1.0.100/24 gw=10.1.0.1 os=linux label="Anna, office"
router r1 30,24 g0/0=10.1.0.1/24 g0/1=10.9.1.1/30 label="r1"
router r2 52,60 count=3 g0/0=10.2.0.1/24 g0/1=10.9.1.2/30 g0/2=10.9.2.1/30 label="r2"
laptop ben 30,79 ip=10.2.0.100/24 gw=10.2.0.1 os=linux label="Ben, workshop"
router r3 74,24 g0/0=10.3.0.1/24 g0/1=10.9.2.2/30 label="r3"
laptop lena 94,24 ip=10.3.0.100/24 gw=10.3.0.1 os=linux label="Lena"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=3
ben -- r2:g0/0
r2:g0/2 -- r3:g0/1 ms=3
r3:g0/0 -- lena
config r1
 router ospf 1
  network 10.1.0.0 0.0.0.255 area 0
  network 10.9.1.0 0.0.0.3 area 0
  passive-interface g0/0
end
config r2
 router ospf 1
  network 10.2.0.0 0.0.0.255 area 0
  network 10.9.1.0 0.0.0.3 area 0
  network 10.9.2.0 0.0.0.3 area 0
  passive-interface g0/0
 interface g0/2
  ip ospf hello-interval 3
end
config r3
 router ospf 1
  network 10.3.0.0 0.0.0.255 area 0
  network 10.9.2.0 0.0.0.3 area 0
  passive-interface default
end`,
      open: 'lena',
      h: 270,
      cap: 'r2',
      timer: 15,
      warm: 60000,
      goals: [
      { t: 'r2 and r3 are neighbours', f: function (n, h) { return (/10\.9\.2\.1/.test(h.show('r3', 'show ip ospf neighbor')) && /FULL/.test(h.show('r3', 'show ip ospf neighbor'))); } },
      { t: 'Lena reaches Anna and Ben', f: function (n, h) { return (h.ping('lena', '10.1.0.100') && h.ping('lena', '10.2.0.100')); } },
      { t: 'r3 still sends no OSPF into Lena\'s network', f: function (n, h) { return (!/Gi(gabitEthernet)?0\/0/.test(h.show('r3', 'show ip ospf neighbor')) && h.ping('lena', '10.1.0.100') && !/no passive-interface GigabitEthernet0\/0\s/.test(h.config('r3')) && /passive-interface/.test(h.config('r3'))); } }
    ],
      solution: `@r3
show ip ospf neighbor
show ip protocols
configure terminal
router ospf 1
no passive-interface g0/1
end
write
@r2
show ip ospf interface g0/2
configure terminal
interface g0/2
no ip ospf hello-interval
end
write
@wait 60
@lena
ping -c 2 10.1.0.100
ping -c 2 10.2.0.100`
    },
    {
      id: 'fix-everything-3',
      title: 'Call 3: the shop is gone',
      instructions: `<p><b>11:15, Lena:</b> "Our new web server has been running since this morning. But nobody can open the shop! For me, the browser only turns round and round." The new server has the address <code>203.0.113.81</code>. The old one, <code>203.0.113.80</code>, was switched off. The zone file is on <code>ns</code>.</p>`,
      kind: 'net',
      files: {
      'ns:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns hostmaster ( 2027011101 1h 10m 1w 5m )
@       NS   ns
ns      A    203.0.113.53
shop    60 A 203.0.113.80
`
    },
      net: `laptop anna 8,20 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 os=linux label="A customer"
server res 8,76 ip=198.51.100.53/24 gw=198.51.100.1 label="Resolver"
plain sw 26,48 label="Switch"
router net 46,48 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label="Internet"
plain sw2 66,48 label="Switch"
server ns 90,16 ip=203.0.113.53/24 gw=203.0.113.1 label="ns"
server web 90,76 ip=203.0.113.81/24 gw=203.0.113.1 label="web, new"
anna -- sw
res -- sw
sw -- net:g0/0
net:g0/1 -- sw2 ms=8
sw2 -- ns
sw2 -- web`,
      more: {res:{serve:{dns:{conf:true}},files:{'/etc/bind/named.conf':'options { recursion yes; allow-recursion { any; }; dnssec-validation no; };\nzone "birch.example" { type forward; forward only; forwarders { 203.0.113.53; }; };\n'}},
ns:{serve:{dns:{conf:true}},files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\n'}},
web:{serve:{nft:true,http:{'/':'<h1>Birch and Co., the new shop</h1>\n'}},files:{'/etc/nftables.conf':'table inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    iifname "lo" accept\n    ip protocol icmp accept\n    tcp dport { 22, 443 } accept\n  }\n}\n'}}},
      open: 'anna',
      h: 290,
      cap: 'web',
      timer: 20,
      keep: true,
      goals: [
      { t: 'The name leads to the new server', f: function (n, h) { return (/^203\.0\.113\.81$/m.test(h.show('anna', 'dig +short @203.0.113.53 shop.birch.example'))); } },
      { t: 'The customer sees the new shop', f: function (n, h) { return (/new shop/.test(h.py('anna', 'curl -s -m 5 http://shop.birch.example/', {ms: 90000}).out)); } },
      { t: 'The firewall on the server is still there, and closed for everything else', f: function (n, h) { return (/policy drop/.test(h.show('web', 'sudo nft list ruleset'))); }, keep: true }
    ],
      solfiles: {
      'ns:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns hostmaster ( 2027011102 1h 10m 1w 5m )
@       NS   ns
ns      A    203.0.113.53
shop    60 A 203.0.113.81
`
    },
      solution: `@anna
dig shop.birch.example +short
nc -vz 203.0.113.81 80
@write ns:/etc/bind/birch.example.zone
@ns
sudo rndc reload
@web
sudo nft list ruleset
sudo nft add rule inet filter input tcp dport 80 accept
@wait 65
@anna
dig shop.birch.example +short
curl http://shop.birch.example/`
    },
    {
      id: 'fix-everything-4',
      title: 'Call 4: the branch behind the tunnel',
      instructions: `<p><b>14:20, Dan:</b> "I'm in the new branch. The internet works, I can read the news. But nothing from the office opens, not the price list, nothing." The two sites are joined by an IPsec tunnel. The key is on the note from the office: <code>Oak-and-ash-2027</code>.</p>`,
      kind: 'net',
      net: `server files 8,48 ip=10.1.0.20/24 gw=10.1.0.1 label="Price list"
router r1 28,48 g0/0=10.1.0.1/24 g0/1=203.0.113.2/30 label="r1, office"
router isp 50,48 count=3 g0/0=203.0.113.1/30 g0/1=198.51.100.1/30 g0/2=192.0.2.1/24 label="Provider"
router r2 72,48 g0/0=10.2.0.1/24 g0/1=198.51.100.2/30 label="r2, branch"
laptop dan 92,48 ip=10.2.0.100/24 gw=10.2.0.1 os=linux label="Dan"
server news 50,81 ip=192.0.2.80/24 gw=192.0.2.1 label="News"
files -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=5
isp:g0/1 -- r2:g0/1 ms=5
isp:g0/2 -- news
r2:g0/0 -- dan
config r1
 crypto ikev2 keyring KEYS
  peer BRANCH
   address 198.51.100.2
   pre-shared-key Oak-and-ash-2027
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
 crypto ikev2 profile BRANCH
  match identity remote address 198.51.100.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile BRANCH
 interface Tunnel0
  ip address 10.255.0.1 255.255.255.252
  tunnel source g0/1
  tunnel destination 198.51.100.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 ip route 10.2.0.0 255.255.255.0 10.255.0.2
end
config r2
 crypto ikev2 keyring KEYS
  peer OFFICE
   address 203.0.113.2
   pre-shared-key Oak-and-Ash-2027
 crypto ikev2 proposal GOOD
  encryption aes-gcm-256
  prf sha384
  group 20
 crypto ikev2 policy SITES
  proposal GOOD
 crypto ikev2 profile OFFICE
  match identity remote address 203.0.113.2 255.255.255.255
  authentication remote pre-share
  authentication local pre-share
  keyring local KEYS
 crypto ipsec transform-set STRONG esp-gcm 256
  mode tunnel
 crypto ipsec profile LOCK
  set transform-set STRONG
  set ikev2-profile OFFICE
 interface Tunnel0
  ip address 10.255.0.2 255.255.255.252
  tunnel source g0/1
  tunnel destination 203.0.113.2
  tunnel mode ipsec ipv4
  tunnel protection ipsec profile LOCK
 ip route 0.0.0.0 0.0.0.0 198.51.100.1
 access-list 1 permit 10.2.0.0 0.0.0.255
 ip nat inside source list 1 interface g0/1 overload
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end`,
      more: {files:{serve:{http:{'/':'Price list, only for us\n'}}}, news:{serve:{http:{'/':'<h1>News</h1>\n'}}}},
      open: 'dan',
      h: 290,
      cap: 'isp',
      timer: 20,
      goals: [
      { t: 'The tunnel stands', f: function (n, h) { return (/READY/.test(h.show('r2', 'show crypto ikev2 sa'))); } },
      { t: 'Dan opens the price list', f: function (n, h) { return (h.web('dan', 'http://10.1.0.20/').status === 200); } },
      { t: 'Dan can still read the news', f: function (n, h) { return (h.web('dan', 'http://192.0.2.80/').status === 200); }, keep: true }
    ],
      solution: `@r2
show crypto ikev2 sa
show logging | include IKEV2
configure terminal
crypto ikev2 keyring KEYS
peer OFFICE
pre-shared-key Oak-and-ash-2027
exit
exit
ip route 10.1.0.0 255.255.255.0 10.255.0.1
end
write
@wait 30
@dan
ping -c 3 10.1.0.20
curl http://10.1.0.20/`
    },
    {
      id: 'fix-everything-5',
      title: 'Call 5: guests where they don\'t belong',
      instructions: `<p><b>16:00, Anna:</b> "Two things. First: our guests complain that they have no internet. Second: one of them has just asked me whether I know that she can see our price list. Please, quickly!"</p>
<p>VLAN 10 is the office, <code>10.1.10.0/24</code>. VLAN 50 is for guests, <code>10.1.50.0/24</code>. Guests may go to the internet, but not to the office.</p>`,
      kind: 'net',
      net: `laptop anna 8,16 ip=10.1.10.100/24 gw=10.1.10.1 os=linux label="Anna"
server files 8,50 ip=10.1.10.20/24 gw=10.1.10.1 label="Price list"
laptop guest 8,80 ip=10.1.50.100/24 gw=10.1.50.1 os=linux label="Guest"
switch sw1 34,50 label="sw1"
router r1 54,50 count=2 g0/1=203.0.113.2/30 label="r1"
router isp 74,50 g0/0=203.0.113.1/30 g0/1=192.0.2.1/24 label="Provider"
server news 93,50 ip=192.0.2.80/24 gw=192.0.2.1 label="News"
anna -- sw1:g0/1
files -- sw1:g0/2
guest -- sw1:g0/5
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- isp:g0/0 ms=4
isp:g0/1 -- news
config sw1
 vlan 10
 vlan 50
 interface range g0/1 - 2
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 interface g0/5
  switchport mode access
  switchport access vlan 50
  spanning-tree portfast
 interface g0/8
  switchport mode trunk
end
config r1
 ip access-list extended GUESTS
  permit ip 10.1.50.0 0.0.0.255 any
  deny ip 10.1.50.0 0.0.0.255 10.1.10.0 0.0.0.255
 access-list 1 permit 10.1.10.0 0.0.0.255
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 interface g0/0
  no shutdown
 interface g0/0.10
  encapsulation dot1q 10
  ip address 10.1.10.1 255.255.255.0
  ip nat inside
 interface g0/0.50
  encapsulation dot1q 50
  ip address 10.1.50.1 255.255.255.0
  ip access-group GUESTS in
 interface g0/1
  ip nat outside
end`,
      more: {files:{serve:{http:{'/':'Price list, only for us\n'}}}, news:{serve:{http:{'/':'<h1>News</h1>\n'}}}},
      open: 'guest',
      h: 290,
      cap: 'r1',
      timer: 20,
      warm: 45000,
      goals: [
      { t: 'The guest reads the news', f: function (n, h) { return (h.web('guest', 'http://192.0.2.80/').status === 200); } },
      { t: 'The guest no longer reaches anything in the office', f: function (n, h) { return (h.ping('anna', '10.1.10.20') && h.web('guest', 'http://10.1.10.20/').status !== 200 && !h.ping('guest', '10.1.10.100')); } },
      { t: 'The office can still read the news', f: function (n, h) { return (h.web('anna', 'http://192.0.2.80/').status === 200); }, keep: true }
    ],
      solution: `@r1
show ip access-lists
show ip nat translations
configure terminal
no ip access-list extended GUESTS
ip access-list extended GUESTS
deny ip 10.1.50.0 0.0.0.255 10.1.10.0 0.0.0.255
permit ip 10.1.50.0 0.0.0.255 any
exit
access-list 1 permit 10.1.50.0 0.0.0.255
interface g0/0.50
ip nat inside
end
write
@guest
curl http://192.0.2.80/
ping -c 2 10.1.10.20`
    },
    {
      id: 'fix-everything-6',
      title: 'What you do first when the phone rings at 3 am',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask who is affected, and since when', 'Look with your own eyes, from the place of a person affected', 'Tell those waiting: "I\'m on it, I\'ll call back in 20 minutes"', 'Get things going again, even with a detour', 'Look for the real cause, in daylight', 'Write down what happened, and what will prevent it next time']
    }
  ],
  quiz: [
    { q: 'You have found and repaired a clear fault, and it still doesn\'t work. What does that mean?', options: ['The repair was wrong, take it back at once', 'There may be a second fault. Test again, and go on from the station that you reach now', 'The device is broken', 'The network has to be restarted'], answer: 1, explain: 'Compare: how far did the packet get before, how far now? If it gets further, you were right.' },
    { q: 'Why had nobody noticed the three mistakes on the spare router?', options: ['Because it had been off', 'Because they are normal', 'Because it had never been tested in earnest', 'Because the log was full'], answer: 2, explain: 'A spare part that has never been tested is a hope, not a plan. Switch the main router off once a year, on a Tuesday morning.' },
    { q: 'It is 3 am, and you know a detour that would bring the office online in five minutes. Finding the real cause would take hours. What now?', options: ['First the detour, then the cause in daylight. And write both down', 'First the cause, a detour is cheating', 'Go to sleep, it\'s Sunday', 'Rebuild everything'], answer: 0, explain: 'Getting things going first and explaining later is right, as long as "later" really comes.' },
    { q: 'After every larger outage, good teams write a report. What does it look for?', options: ['The person to blame', 'The causes in the system, and what will prevent it in future', 'Reasons for a bigger budget', 'The slowest colleague'], answer: 1, explain: 'If people get blamed, they hide things the next time. Then you will never find out what happened.' }
  ],
  project:
  {
    id: 'fix-everything-p',
    title: 'Call 6: Sunday, 3 am',
    instructions: `<p><b>3:02, the alarm system:</b> "Office offline." r1 is dead: power supply burnt out, a spare one comes on Monday. But there is r2! It was bought for exactly this night. It should have taken over by itself. It hasn't.</p>
<p>The office <code>10.1.0.0/24</code> uses the shared gateway address <code>10.1.0.1</code>. Bring the office back to the internet with r2, and don't touch r1. Three things are wrong with r2. Nobody has ever tested it.</p>`,
    kind: 'net',
    net: `laptop anna 8,20 ip=10.1.0.100/24 gw=10.1.0.1 dns=192.0.2.53 os=linux label="Alarm system"
laptop ben 8,76 ip=10.1.0.101/24 gw=10.1.0.1 dns=192.0.2.53 os=linux label="Server room"
switch sw1 30,48 label="sw1"
router r1 52,16 g0/0=10.1.0.2/24 g0/1=203.0.113.2/30 label="r1"
router r2 52,78 g0/0=10.1.0.3/24 g0/1=203.0.113.6/30 label="r2, spare"
router isp 74,48 count=3 g0/0=203.0.113.1/30 g0/1=203.0.113.5/30 g0/2=192.0.2.1/24 label="Provider"
server news 93,48 ip=192.0.2.80/24 gw=192.0.2.1 label="www.example"
anna -- sw1:g0/1
ben -- sw1:g0/2
sw1:g0/7 -- r1:g0/0
sw1:g0/8 -- r2:g0/0
r1:g0/1 -- isp:g0/0 ms=4
r2:g0/1 -- isp:g0/1 ms=9
isp:g0/2 -- news
config sw1
 interface range g0/1 - 2
  spanning-tree portfast
end
config r1
 access-list 1 permit 10.1.0.0 0.0.0.255
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 interface g0/0
  ip nat inside
  standby 1 ip 10.1.0.1
  standby 1 priority 110
  standby 1 preempt
 interface g0/1
  ip nat outside
end
config r2
 access-list 1 permit 10.1.0.0 0.0.0.255
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 203.0.113.1
 interface g0/0
  ip nat inside
  standby 11 ip 10.1.0.11
 interface g0/1
end`,
    more: {r1:{power:false}, news:{serve:{http:{'/':'<h1>Hello world</h1>\n'},dns:{zones:{'www.example':'@ 300 A 192.0.2.80\n'}}},more:[{on:'eth0',ip:'192.0.2.53/24'}]}},
    open: 'anna',
    h: 300,
    cap: 'r2',
    timer: 25,
    warm: 45000,
    goals: [
    { t: 'r2 has taken over the address 10.1.0.1', f: function (n, h) { return (/Active.*10\.1\.0\.1\b/.test(h.show('r2', 'show standby brief'))); } },
    { t: 'The office opens http://www.example/', f: function (n, h) { return (h.web('anna', 'http://www.example/').status === 200 && h.web('ben', 'http://www.example/').status === 200); } },
    { t: 'It would also work with r1: both have the same group', f: function (n, h) { return (/standby 1 ip 10\.1\.0\.1$/m.test(h.config('r2')) && !/standby 11/.test(h.config('r2'))); } },
    { t: 'r1 is still switched off', f: function (n, h) { return (!h.up('r1')); }, keep: true }
  ],
    solution: `@anna
ping -c 2 10.1.0.1
ping -c 2 10.1.0.3
@r2
show standby brief
show ip route static
configure terminal
interface g0/0
no standby 11
standby 1 ip 10.1.0.1
interface g0/1
ip nat outside
exit
no ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 0.0.0.0 0.0.0.0 203.0.113.5
end
write
@wait 45
@anna
curl http://www.example/`
  }
});

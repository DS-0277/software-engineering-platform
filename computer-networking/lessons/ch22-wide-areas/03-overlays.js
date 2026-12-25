window.LESSONS.push({
  id: 'overlays',
  title: 'Networks on top of networks',
  summary: 'VXLAN carries a VLAN through a routed network, and EVPN knows who sits where.',
  sections: [
    {
      heading: 'The wish that doesn\'t fit',
      html: `
<p>Now every rack is a network of its own. Good for the network, bad for a wish that customers and programs have: *these three servers should be in the same VLAN*. One stands in rack 1, one in rack 2, one in rack 9. A virtual machine should also be able to move to another rack without getting a new address.</p>
<p>A trunk through the whole hall would bring spanning tree back. Instead, the old trick from the VPN chapter is used: <b>pack it in</b>.</p>
`
    },
    {
      heading: 'VXLAN: a whole Ethernet frame in a UDP packet',
      html: `
<p>The leaf takes the server's frame, puts eight bytes in front, and sends it as a UDP packet to <b>port 4789</b> of the other leaf. The spines see an ordinary packet between two leaves.</p>
<div class="tbl"><table><tr><th>Word</th><th>What it is</th></tr><tr><td><b>VXLAN</b></td><td>The method: Ethernet inside UDP</td></tr><tr><td><b>VNI</b></td><td>The number of the network inside. 24 bits, so 16 million instead of 4094</td></tr><tr><td><b>VTEP</b></td><td>The place where packing and unpacking happens, here the leaf's loopback</td></tr><tr><td><b>Underlay</b></td><td>The routed network of spines and leaves</td></tr><tr><td><b>Overlay</b></td><td>The VLANs that seem to lie on top</td></tr></table></div>
<p>The packing costs <b>50 bytes</b>. A full frame of 1500 bytes no longer fits through a 1500-byte network. That's why the underlay of a data centre is set to about 9000 bytes: <code>mtu 9216</code>.</p>
`,
      examples: [
        { caption: 'On a data centre switch (Cisco Nexus style)', noRun: true, lang: 'console', code: `vlan 10
 vn-segment 10010               ! VLAN 10 here is number 10010 in the whole house
interface nve1
 no shutdown
 source-interface loopback0     ! our VTEP address
 member vni 10010
  ingress-replication protocol static
   peer-ip 10.0.0.2             ! where broadcasts have to go
   peer-ip 10.0.0.3` }
      ]
    },
    {
      heading: 'Who sits where?',
      html: `
<p>The leaf has to know behind which other leaf a MAC address sits. There are two ways:</p>
<ol><li><b>Flood and learn.</b> Like a switch from 1995: ask everybody, remember who answers. Every ARP question goes into every rack.</li><li><b>EVPN.</b> The leaves <b>tell each other over BGP</b>: "MAC address 02b1.0000.7001, IP address 10.1.10.12, is with me." Nobody has to ask any more.</li></ol>
<p>EVPN has several kinds of messages. The two most important:</p>
<ul><li><b>Type 3</b>: "I also have network 10010. Send me a copy of broadcasts."</li><li><b>Type 2</b>: "This MAC address, with this IP address, is with me."</li></ul>
<p>Each of these carries a label, the <b>route target</b>. It says which network the message belongs to. In BGP, it travels as an *extended community*, and many a technician has forgotten the line <code>send-community extended</code>. Then the messages arrive, but nobody knows what to do with them.</p>
`,
      tip: 'The spines don\'t need to know anything about VLANs or VXLAN. They only route, and as <b>route reflectors</b> they pass on the BGP messages. Keep the middle simple: that is one of the best rules in networking.'
    }
  ],
  exercises: [
    {
      id: 'overlays-1',
      title: 'Two sets of addresses',
      instructions: `<p>The three servers have addresses from the same network, <code>10.1.10.0/24</code>, but each stands in another rack. Send a ping from <code>web1</code> to <code>db1</code> and catch it on the way: the packet list shows what <code>spine1</code> and <code>spine2</code> see.</p>
<p>Open one of the VXLAN packets. Find the outer addresses, the VNI and the inner addresses.</p>`,
      kind: 'net',
      net: `switch spine1 32,14
switch spine2 68,14
switch leaf1 18,47
switch leaf2 50,47
switch leaf3 82,47
server web1 18,84 ip=10.1.10.11/24
server web2 50,84 ip=10.1.10.12/24
server db1 82,84 ip=10.1.10.13/24
web1 -- leaf1:g0/3
leaf1:g0/1 -- spine1:g0/1
leaf1:g0/2 -- spine2:g0/1
web2 -- leaf2:g0/3
leaf2:g0/1 -- spine1:g0/2
leaf2:g0/2 -- spine2:g0/2
db1 -- leaf3:g0/3
leaf3:g0/1 -- spine1:g0/3
leaf3:g0/2 -- spine2:g0/3
config spine1
 hostname spine1
 ip routing
 interface loopback0
  ip address 10.0.0.101 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.101.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.101.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.101
end
config spine2
 hostname spine2
 ip routing
 interface loopback0
  ip address 10.0.0.102 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.102.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.102.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.102
end
config leaf1
 hostname leaf1
 ip routing
 interface loopback0
  ip address 10.0.0.1 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.1
 interface nve1
  no shutdown
  source-interface loopback0
  member vni 10010
   ingress-replication protocol static
    peer-ip 10.0.0.2
    peer-ip 10.0.0.3
end
config leaf2
 hostname leaf2
 ip routing
 interface loopback0
  ip address 10.0.0.2 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.2
 interface nve1
  no shutdown
  source-interface loopback0
  member vni 10010
   ingress-replication protocol static
    peer-ip 10.0.0.1
    peer-ip 10.0.0.3
end
config leaf3
 hostname leaf3
 ip routing
 interface loopback0
  ip address 10.0.0.3 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.3
 interface nve1
  no shutdown
  source-interface loopback0
  member vni 10010
   ingress-replication protocol static
    peer-ip 10.0.0.1
    peer-ip 10.0.0.2
end`,
      open: 'web1',
      h: 290,
      cap: 'spine1',
      goals: [
      { t: 'db1 has answered web1', f: function (n, h) { return (h.ran('web1', /ping/) && h.saw('web1', /from 10\.1\.10\.13/)); } },
      { t: 'You have opened a VXLAN packet with a ping inside', f: function (n, h) { return (h.opened('vxlan && icmp')); } }
    ],
      ask: [
      { q: 'Between which addresses do the spines carry this packet?', options: [['10.0.0.1 and 10.0.0.3, the loopbacks of the leaves', 'The outer IP header. On the inside, you find the servers\' addresses.'], ['The MAC addresses of web1 and db1', 'They are inside too. Outside, there are the MAC addresses of the switches.'], ['10.1.10.11 and 10.1.10.13', 'These are the inner addresses. No spine has a route to them.']], answer: 0 },
      { q: 'What does the filter <code>ip.addr == 10.1.10.13</code> find on the spine?', options: [['The packets, because the filter also looks inside', 'Wireshark opens all layers. The switch doesn\'t do that, it only reads the outer one.'], ['Nothing', 'Try it out.']], answer: 0 }
    ],
      solution: `@web1
ping -c 2 10.1.10.13`
    },
    {
      id: 'overlays-2',
      title: 'Small ones pass, big ones don\'t',
      instructions: `<p>Since <code>leaf2</code> was replaced, OSPF didn't want to start. Somebody typed <code>ip ospf mtu-ignore</code> on its ports, and the message was gone. But the developers are complaining: <code>ping</code> to <code>web2</code> works, logging in works, but as soon as a file is copied, everything hangs. Find the cause and repair it on <code>leaf2</code>.</p>
<p>Test with <code>ping -M do -s 1472</code>: a full packet that nobody may cut up.</p>`,
      kind: 'net',
      net: `switch spine1 32,14
switch spine2 68,14
switch leaf1 18,47
switch leaf2 50,47
switch leaf3 82,47
server web1 18,84 ip=10.1.10.11/24
server web2 50,84 ip=10.1.10.12/24
server db1 82,84 ip=10.1.10.13/24
web1 -- leaf1:g0/3
leaf1:g0/1 -- spine1:g0/1
leaf1:g0/2 -- spine2:g0/1
web2 -- leaf2:g0/3
leaf2:g0/1 -- spine1:g0/2
leaf2:g0/2 -- spine2:g0/2
db1 -- leaf3:g0/3
leaf3:g0/1 -- spine1:g0/3
leaf3:g0/2 -- spine2:g0/3
config spine1
 hostname spine1
 ip routing
 interface loopback0
  ip address 10.0.0.101 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.101.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf mtu-ignore
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.101.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.101
end
config spine2
 hostname spine2
 ip routing
 interface loopback0
  ip address 10.0.0.102 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.102.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf mtu-ignore
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.102.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.102
end
config leaf1
 hostname leaf1
 ip routing
 interface loopback0
  ip address 10.0.0.1 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.1
 interface nve1
  no shutdown
  source-interface loopback0
  member vni 10010
   ingress-replication protocol static
    peer-ip 10.0.0.2
    peer-ip 10.0.0.3
end
config leaf2
 hostname leaf2
 ip routing
 interface loopback0
  ip address 10.0.0.2 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  ip address 10.101.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf mtu-ignore
  ip ospf 1 area 0
 interface g0/2
  no switchport
  ip address 10.102.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf mtu-ignore
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.2
 interface nve1
  no shutdown
  source-interface loopback0
  member vni 10010
   ingress-replication protocol static
    peer-ip 10.0.0.1
    peer-ip 10.0.0.3
end
config leaf3
 hostname leaf3
 ip routing
 interface loopback0
  ip address 10.0.0.3 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.3
 interface nve1
  no shutdown
  source-interface loopback0
  member vni 10010
   ingress-replication protocol static
    peer-ip 10.0.0.1
    peer-ip 10.0.0.2
end`,
      open: 'web1',
      h: 290,
      cap: 'leaf2',
      goals: [
      { t: 'A full packet gets from web1 to web2', f: function (n, h) { return (h.ping('web1', '10.1.10.12', { size: 1472, df: true })); } },
      { t: 'And back to db1 too', f: function (n, h) { return (h.ping('web2', '10.1.10.13', { size: 1472, df: true })); } },
      { t: 'Both uplinks of leaf2 let large frames through', f: function (n, h) { return (['g0/1', 'g0/2'].every(function (p) { return (h.port('leaf2', p).mtu || 1500) >= 1550; })); } }
    ],
      ask: [
      { q: 'Why did nobody get an error message?', options: [['The servers ignore it', 'Nothing arrived that they could ignore.'], ['The packet is dropped where it is packed. For the servers, there is only one cable between them, and it can\'t say "too big"', 'A tunnel between switches is invisible to the servers. That makes this fault so nasty.'], ['Pings are never answered with errors', 'A router does that. But here, there is no router between the two.']], answer: 1 }
    ],
      hint: 'Compare <code>show interfaces g0/1</code> on leaf1 and leaf2.<br>On leaf2: <code>interface range g0/1 - 2</code>, <code>mtu 9216</code>.',
      solution: `@web1
ping -c 1 10.1.10.12
ping -c 1 -M do -s 1472 10.1.10.12
@leaf1
show interfaces g0/1 | include MTU
@leaf2
show interfaces g0/1 | include MTU
enable
configure terminal
interface range g0/1 - 2
mtu 9216
end
@web1
ping -c 1 -M do -s 1472 10.1.10.12`
    }
  ],
  quiz: [
    { q: 'What is inside a VXLAN packet?', options: ['Only the data of a TCP connection', 'A complete Ethernet frame, with its own MAC addresses', 'An encrypted password', 'A routing table'], answer: 1, explain: 'That\'s why it looks to the servers as if they were on the same switch.' },
    { q: 'Why do data centres use VNIs in addition to VLANs?', options: ['VLANs are forbidden there', 'VNIs are encrypted', '12 bits only give 4094 VLANs, 24 bits give about 16 million networks', 'VNIs are shorter'], answer: 2, explain: 'A cloud provider with ten thousand customers wouldn\'t get far with VLANs.' },
    { q: 'What does EVPN replace?', options: ['The cables between spine and leaf', 'The IP addresses of the servers', 'OSPF in the underlay', 'Flooding: the leaves tell each other over BGP which MAC address is where'], answer: 3, explain: 'The packets are still packed with VXLAN. EVPN is the address book for it.' },
    { q: 'BGP is up and routes arrive, but the leaf doesn\'t use them. Which line is probably missing?', options: ['<code>ip routing</code> on the server', '<code>send-community extended</code>, because without it the route target is lost', '<code>switchport mode trunk</code> on the spine', '<code>ip nat inside</code>'], answer: 1, explain: 'Without a label, nobody knows to which network the message belongs.' }
  ],
  project:
  {
    id: 'overlays-p',
    title: 'Rack 3 joins the network',
    instructions: `<p>This fabric uses EVPN. <code>leaf1</code> and <code>leaf2</code> already share network 10010, and <code>leaf3</code> has routing, but knows nothing about the overlay. The spines are prepared and are waiting for <code>leaf3</code> as a BGP neighbour (AS 65000, from loopback0).</p>
<p>Bring <code>db1</code> into the same network as <code>web1</code> and <code>web2</code>. When everything works, look with <code>show bgp l2vpn evpn</code> at who has told you what.</p>`,
    kind: 'net',
    net: `switch spine1 32,14
switch spine2 68,14
switch leaf1 18,47
switch leaf2 50,47
switch leaf3 82,47
server web1 18,84 ip=10.1.10.11/24
server web2 50,84 ip=10.1.10.12/24
server db1 82,84 ip=10.1.10.13/24
web1 -- leaf1:g0/3
leaf1:g0/1 -- spine1:g0/1
leaf1:g0/2 -- spine2:g0/1
web2 -- leaf2:g0/3
leaf2:g0/1 -- spine1:g0/2
leaf2:g0/2 -- spine2:g0/2
db1 -- leaf3:g0/3
leaf3:g0/1 -- spine1:g0/3
leaf3:g0/2 -- spine2:g0/3
config spine1
 hostname spine1
 ip routing
 interface loopback0
  ip address 10.0.0.101 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.101.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.101.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.101
 router bgp 65000
  neighbor 10.0.0.1 remote-as 65000
  neighbor 10.0.0.1 update-source loopback0
  neighbor 10.0.0.2 remote-as 65000
  neighbor 10.0.0.2 update-source loopback0
  neighbor 10.0.0.3 remote-as 65000
  neighbor 10.0.0.3 update-source loopback0
  address-family l2vpn evpn
   neighbor 10.0.0.1 activate
   neighbor 10.0.0.1 send-community extended
   neighbor 10.0.0.1 route-reflector-client
   neighbor 10.0.0.2 activate
   neighbor 10.0.0.2 send-community extended
   neighbor 10.0.0.2 route-reflector-client
   neighbor 10.0.0.3 activate
   neighbor 10.0.0.3 send-community extended
   neighbor 10.0.0.3 route-reflector-client
end
config spine2
 hostname spine2
 ip routing
 interface loopback0
  ip address 10.0.0.102 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.102.1.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/3
  no switchport
  mtu 9216
  ip address 10.102.3.1 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 router ospf 1
  router-id 10.0.0.102
 router bgp 65000
  neighbor 10.0.0.1 remote-as 65000
  neighbor 10.0.0.1 update-source loopback0
  neighbor 10.0.0.2 remote-as 65000
  neighbor 10.0.0.2 update-source loopback0
  neighbor 10.0.0.3 remote-as 65000
  neighbor 10.0.0.3 update-source loopback0
  address-family l2vpn evpn
   neighbor 10.0.0.1 activate
   neighbor 10.0.0.1 send-community extended
   neighbor 10.0.0.1 route-reflector-client
   neighbor 10.0.0.2 activate
   neighbor 10.0.0.2 send-community extended
   neighbor 10.0.0.2 route-reflector-client
   neighbor 10.0.0.3 activate
   neighbor 10.0.0.3 send-community extended
   neighbor 10.0.0.3 route-reflector-client
end
config leaf1
 hostname leaf1
 ip routing
 interface loopback0
  ip address 10.0.0.1 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.1.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.1
 interface nve1
  no shutdown
  source-interface loopback0
  host-reachability protocol bgp
  member vni 10010
   suppress-arp
 router bgp 65000
  neighbor 10.0.0.101 remote-as 65000
  neighbor 10.0.0.101 update-source loopback0
  neighbor 10.0.0.102 remote-as 65000
  neighbor 10.0.0.102 update-source loopback0
  address-family l2vpn evpn
   neighbor 10.0.0.101 activate
   neighbor 10.0.0.101 send-community extended
   neighbor 10.0.0.102 activate
   neighbor 10.0.0.102 send-community extended
end
config leaf2
 hostname leaf2
 ip routing
 interface loopback0
  ip address 10.0.0.2 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.2.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
  vn-segment 10010
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.2
 interface nve1
  no shutdown
  source-interface loopback0
  host-reachability protocol bgp
  member vni 10010
   suppress-arp
 router bgp 65000
  neighbor 10.0.0.101 remote-as 65000
  neighbor 10.0.0.101 update-source loopback0
  neighbor 10.0.0.102 remote-as 65000
  neighbor 10.0.0.102 update-source loopback0
  address-family l2vpn evpn
   neighbor 10.0.0.101 activate
   neighbor 10.0.0.101 send-community extended
   neighbor 10.0.0.102 activate
   neighbor 10.0.0.102 send-community extended
end
config leaf3
 hostname leaf3
 ip routing
 interface loopback0
  ip address 10.0.0.3 255.255.255.255
  ip ospf 1 area 0
 interface g0/1
  no switchport
  mtu 9216
  ip address 10.101.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 interface g0/2
  no switchport
  mtu 9216
  ip address 10.102.3.2 255.255.255.252
  ip ospf network point-to-point
  ip ospf 1 area 0
 vlan 10
  name SHOP
 interface g0/3
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
 router ospf 1
  router-id 10.0.0.3
end`,
    open: 'leaf3',
    h: 300,
    cap: 'spine1',
    goals: [
    { t: 'leaf3 speaks EVPN with both spines', f: function (n, h) { return ((h.show('leaf3', 'show bgp l2vpn evpn summary').match(/\d\d:\d\d:\d\d +[1-9]/g) || []).length === 2); } },
    { t: 'web1 reaches db1', f: function (n, h) { return (h.ping('web1', '10.1.10.13')); } },
    { t: 'leaf1 knows from BGP that db1 sits behind leaf3', f: function (n, h) { return (/STATIC +nve1\(10\.0\.0\.3\)/.test(h.show('leaf1', 'show mac address-table'))); } },
    { t: 'You have looked at the routes', f: function (n, h) { return (h.ran('leaf3', /sh\w* bgp l2\w* evpn$/)); } },
    { t: 'The spines stay simple: no VLAN 10 there', f: function (n, h) { return (!/vn-segment/.test(h.config('spine1') + h.config('spine2'))); }, keep: true }
  ],
    hint: 'Look at <code>leaf2</code>: <code>show running-config | section vlan 10|nve1|bgp</code>. Everything there is also needed on leaf3.<br>The order: <code>vn-segment 10010</code> in VLAN 10, <code>interface nve1</code> with loopback0, <code>host-reachability protocol bgp</code> and <code>member vni 10010</code>, then <code>router bgp 65000</code>.<br>In BGP, <code>address-family l2vpn evpn</code> needs two lines for each spine: <code>activate</code> and <code>send-community extended</code>.',
    solution: `@leaf2
show running-config | section vlan 10|nve1|bgp
@leaf3
enable
configure terminal
vlan 10
vn-segment 10010
interface nve1
no shutdown
source-interface loopback0
host-reachability protocol bgp
member vni 10010
suppress-arp
exit
router bgp 65000
neighbor 10.0.0.101 remote-as 65000
neighbor 10.0.0.101 update-source loopback0
neighbor 10.0.0.102 remote-as 65000
neighbor 10.0.0.102 update-source loopback0
address-family l2vpn evpn
neighbor 10.0.0.101 activate
neighbor 10.0.0.101 send-community extended
neighbor 10.0.0.102 activate
neighbor 10.0.0.102 send-community extended
end
@wait 30
@db1
ping -c 2 10.1.10.11
@leaf3
show bgp l2vpn evpn summary
show bgp l2vpn evpn
show nve peers`
  }
});

window.LESSONS.push({
  id: 'under-the-cloud',
  title: 'Under a cloud network',
  summary: 'How a private network in the cloud is made, why there is no broadcast in it, and how your office is connected to it.',
  sections: [
    {
      heading: 'Rented rails',
      html: `
<p>Lena wants to move the shop to a cloud. On the website of the provider she clicks "Create network", types <code>10.0.0.0/16</code>, and three seconds later it is there. Nobody has laid a cable. At the same moment, a stranger clicks the same thing and gets <b>the same addresses</b>. Why don't they get in each other's way?</p>
<p>Because the network isn't real. It is a layer over a real one: the overlay from chapter 22, on a very large scale. Such a rented network is called a <b>VPC</b> (virtual private cloud) at AWS and Google, and a <b>VNet</b> at Azure.</p>
`
    },
    {
      heading: 'Who is where? Nobody asks, everybody is told',
      html: `
<p>In an office, a computer finds its neighbour by calling: "Who has 10.0.0.2?" (ARP). In a hall with a hundred thousand servers, that would be endless shouting. In a cloud, a <b>directory</b> knows it already: this address of this customer is on that server. The software switch on each server answers the ARP question itself, packs the packet, and sends it straight to the right machine.</p>
<p>This explains the strange things about cloud networks:</p>
<ul><li><b>No broadcast and no multicast.</b> Programs that search for each other by calling out find nobody.</li><li><b>No learning of MAC addresses.</b> You can't simply add an address to a server. The provider has to know it, otherwise nothing arrives.</li><li><b>The gateway is always there</b>, but it isn't a device. It answers at the first address of each subnet, on every server.</li><li><b>traceroute shows gaps.</b> The real way below is none of your business.</li></ul>
`
    },
    {
      heading: 'The firewall sits at your card',
      html: `
<p><b>Security groups</b> are rules that hang on the virtual card of each server, outside of the server. Even somebody who has broken into your server can't switch them off. They know connections: answers may always return. Next to them, there are often simple rules per subnet (at AWS, <b>network ACLs</b>), which know nothing about connections, just like the ACLs from chapter 13.</p>
`
    },
    {
      heading: 'Connecting office and cloud',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>What it is</th><th>Good for</th></tr><tr><td>VPN over the internet</td><td>IPsec to the gateway of the cloud, usually two tunnels with BGP</td><td>Quick to set up, cheap, as good as the internet on that day</td></tr><tr><td>Private line</td><td>An own port in a data centre (AWS Direct Connect, Azure ExpressRoute, Google Cloud Interconnect), with BGP</td><td>Steady delay, much data. Takes weeks</td></tr><tr><td>Both</td><td>The line, with the VPN as a spare</td><td>When the shop stands still without it</td></tr></table></div>
<p>In all cases, two routers tell each other with <b>BGP</b> which networks they have. Which leads to the most frequent and most expensive mistake: the cloud network and the office both use <code>10.0.0.0/16</code>. <b>Then it can't work</b>, and changing it later is painful. Plan the addresses before you click. The <a href="../cloud-computing/index.html">Cloud Computing course</a> shows subnets, load balancers and costs.</p>
`,
      tip: 'In the cloud, data usually costs money when it leaves: to the internet, to another region, often even to another data centre of the same region. A chatty program can cost more through its traffic than through its servers.'
    }
  ],
  exercises: [
    {
      id: 'under-the-cloud-1',
      title: 'The same address twice',
      instructions: `<p><code>host1</code> and <code>host2</code> are two servers of a small cloud provider. The customers A and B have both chosen <code>10.0.0.0/24</code>. Each has one machine on host1 and one on host2: <code>a1</code> and <code>a2</code>, <code>b1</code> and <code>b2</code>. Look at the tab <b>Inside</b>.</p>
<p>Customer A already works, with the network number 5001. For customer B, the connection between the servers is missing. Build it on both, with the number <b>6001</b> and the bridge <code>br-b</code>.</p>`,
      kind: 'net',
      net: `server host1 25,35 ip=10.255.0.1/24 label="host1"
server host2 75,35 ip=10.255.0.2/24 label="host2"
plain sw 50,72 label="The provider's network"
host1 -- sw
host2 -- sw`,
      more: {host1:{typed:['ip link add br-a type bridge', 'ip link set br-a up', 'ip link add vx-a type vxlan id 5001 remote 10.255.0.2 dstport 4789', 'ip link set vx-a master br-a', 'ip link set vx-a up', 'ip netns add a1', 'ip link add v-a1 type veth peer name eth0 netns a1', 'ip link set v-a1 master br-a', 'ip link set v-a1 up', 'ip netns exec a1 ip addr add 10.0.0.1/24 dev eth0', 'ip netns exec a1 ip link set eth0 up', 'ip netns exec a1 ip link set lo up', 'ip link add br-b type bridge', 'ip link set br-b up', 'ip netns add b1', 'ip link add v-b1 type veth peer name eth0 netns b1', 'ip link set v-b1 master br-b', 'ip link set v-b1 up', 'ip netns exec b1 ip addr add 10.0.0.1/24 dev eth0', 'ip netns exec b1 ip link set eth0 up', 'ip netns exec b1 ip link set lo up']},
host2:{typed:['ip link add br-a type bridge', 'ip link set br-a up', 'ip link add vx-a type vxlan id 5001 remote 10.255.0.1 dstport 4789', 'ip link set vx-a master br-a', 'ip link set vx-a up', 'ip netns add a2', 'ip link add v-a2 type veth peer name eth0 netns a2', 'ip link set v-a2 master br-a', 'ip link set v-a2 up', 'ip netns exec a2 ip addr add 10.0.0.2/24 dev eth0', 'ip netns exec a2 ip link set eth0 up', 'ip netns exec a2 ip link set lo up', 'ip link add br-b type bridge', 'ip link set br-b up', 'ip netns add b2', 'ip link add v-b2 type veth peer name eth0 netns b2', 'ip link set v-b2 master br-b', 'ip link set v-b2 up', 'ip netns exec b2 ip addr add 10.0.0.2/24 dev eth0', 'ip netns exec b2 ip link set eth0 up', 'ip netns exec b2 ip link set lo up']}},
      open: 'host1',
      h: 240,
      cap: 'sw',
      goals: [
      { t: 'b1 reaches 10.0.0.2 of its own network', f: function (n, h) { return (/ 0% packet loss/.test(h.py('host1', 'sudo ip netns exec b1 ping -c 1 10.0.0.2').out)); } },
      { t: 'a1 still reaches 10.0.0.2 of its network', f: function (n, h) { return (/ 0% packet loss/.test(h.py('host1', 'sudo ip netns exec a1 ping -c 1 10.0.0.2').out)); }, keep: true },
      { t: 'You have seen both on the cable: number 5001 and number 6001', f: function (n, h) { return (h.seen('vxlan.vni == 5001 && icmp') > 0 && h.seen('vxlan.vni == 6001 && icmp') > 0); } }
    ],
      ask: [
      { q: 'Both pings go from 10.0.0.1 to 10.0.0.2. How does host2 know which machine is meant?', options: [['By the MAC address of the switch', 'The switch in between doesn\'t look into the packets.'], ['By the time at which they arrive', 'Both can arrive at the same moment.'], ['By the network number in the outer header', 'Without it, the two packets could hardly be told apart. The number is the customer.']], answer: 2 }
    ],
      hint: 'On host1: <code>sudo ip link add vx-b type vxlan id 6001 remote 10.255.0.2 dstport 4789</code>, then <code>master br-b</code>, then <code>up</code>. On host2 with <code>remote 10.255.0.1</code>.<br>Then let both ping: <code>sudo ip netns exec a1 ping -c 1 10.0.0.2</code>, and the same with b1.',
      solution: `@host1
sudo ip netns exec a1 ping -c 1 10.0.0.2
sudo ip link add vx-b type vxlan id 6001 remote 10.255.0.2 dstport 4789
sudo ip link set vx-b master br-b
sudo ip link set vx-b up
@host2
sudo ip link add vx-b type vxlan id 6001 remote 10.255.0.1 dstport 4789
sudo ip link set vx-b master br-b
sudo ip link set vx-b up
@host1
sudo ip netns exec b1 ping -c 2 10.0.0.2
sudo ip netns exec a1 ping -c 1 10.0.0.2`
    },
    {
      id: 'under-the-cloud-2',
      title: 'An address of its own',
      instructions: `<p>Tom adds a second address to a cloud server, with <code>sudo ip addr add 10.0.0.99/24 dev eth0</code>. On the server, everything looks right. But no other server reaches 10.0.0.99. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The second address needs a second cable', why: 'In a cloud, there is no cable that you could plug in.' },
      { text: 'The directory of the cloud doesn\'t know that 10.0.0.99 is on this server', why: 'Nobody listens to ARP here. The address has to be added at the provider, on the website or with its commands. This is also why HSRP and VRRP don\'t simply work in a cloud.' },
      { text: '10.0.0.99 is a forbidden address', why: 'It is an ordinary private address.' },
      { text: 'The server must be restarted', why: 'The address is active at once. It just isn\'t known outside.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Two customers of a cloud both use 10.0.0.0/16. Why does that work?', options: ['The provider secretly changes the addresses', 'One of them has to wait', 'Every packet travels inside another one, which carries the number of the customer\'s network', '10.0.0.0/16 is large enough for both'], answer: 2, explain: 'The addresses only have to be unique within a customer\'s own network, and in everything that is connected to it.' },
    { q: 'A program finds its partners by broadcast. In the cloud, it finds nobody. Why?', options: ['A cloud network has no broadcast, a directory answers instead', 'The program is too old for the cloud', 'Broadcasts are blocked by the security group', 'The servers are too far apart'], answer: 0, explain: 'Use names (DNS) or a list of partners instead.' },
    { q: 'Which mistake makes it impossible to connect office and cloud directly?', options: ['The office uses Wi-Fi', 'The cloud is in another country', 'The office has only one public address', 'Both use the same address range'], answer: 3, explain: 'Then no router can know on which side an address is meant.' },
    { q: 'What is the difference between a security group and a network ACL at AWS?', options: ['There is none', 'The security group sits at the virtual card and knows connections, the ACL sits at the subnet and doesn\'t', 'The ACL is newer and encrypts', 'Security groups only work with IPv6'], answer: 1, explain: 'With the ACL, you must allow the answers yourself.' }
  ],
  project:
  {
    id: 'under-the-cloud-p',
    title: 'The private line',
    instructions: `<p>Birch & Co. has rented a private line to the cloud. The provider's router <code>cloud</code> is ready. It has told Tom:</p>
<ul><li>Our address on the line: <code>169.254.10.1/30</code>, AS <b>64512</b>. Yours: <code>169.254.10.2/30</code>, AS <b>65010</b>.</li><li>We announce your cloud network <code>172.31.0.0/16</code>. Announce only your office network to us, <code>10.1.0.0/24</code>.</li></ul>
<p>Set up <code>g0/1</code> and BGP on <code>r1</code>, and open the shop in the cloud from Anna's laptop.</p>`,
    kind: 'net',
    net: `laptop anna 10,60 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna"
router r1 36,35 label="r1 (office)"
router cloud 66,35 label="cloud"
server shop 90,60 ip=172.31.0.10/16 gw=172.31.0.1 label="shop"
anna -- r1:g0/0
r1:g0/1 -- cloud:g0/1 ms=4 kind=fibre
cloud:g0/0 -- shop
config r1
 hostname r1
 interface g0/0
  ip address 10.1.0.1 255.255.255.0
  no shutdown
end
config cloud
 hostname cloud
 interface g0/0
  ip address 172.31.0.1 255.255.0.0
  no shutdown
 interface g0/1
  ip address 169.254.10.1 255.255.255.252
  no shutdown
 router bgp 64512
  neighbor 169.254.10.2 remote-as 65010
  network 172.31.0.0 mask 255.255.0.0
end`,
    more: {shop:{serve:{http:{pages:{'/':'<h1>The shop, now in the cloud</h1>\n'}}}}},
    open: 'r1',
    h: 230,
    cap: 'r1',
    goals: [
    { t: 'The BGP neighbour is connected', f: function (n, h) { return (/169\.254\.10\.1 +4 +64512 .* \d+\s*$/m.test(h.show('r1', 'show ip bgp summary'))); } },
    { t: 'r1 has learned the cloud network', f: function (n, h) { return (/B +172\.31\.0\.0/.test(h.show('r1', 'show ip route'))); } },
    { t: 'The cloud has learned the office, and nothing else from us', f: function (n, h) { return (/B +10\.1\.0\.0/.test(h.show('cloud', 'show ip route')) && (h.show('cloud', 'show ip route').match(/^B /gm) || []).length === 1); } },
    { t: 'Anna opens the shop in the cloud', f: function (n, h) { return (h.web('anna', 'http://172.31.0.10/').status === 200); } }
  ],
    hint: '<code>interface g0/1</code>, <code>ip address 169.254.10.2 255.255.255.252</code>, <code>no shutdown</code><br><code>router bgp 65010</code>, <code>neighbor 169.254.10.1 remote-as 64512</code>, <code>network 10.1.0.0 mask 255.255.255.0</code>',
    solution: `@r1
enable
configure terminal
interface g0/1
ip address 169.254.10.2 255.255.255.252
no shutdown
exit
router bgp 65010
neighbor 169.254.10.1 remote-as 64512
network 10.1.0.0 mask 255.255.255.0
end
@wait 20
@r1
show ip bgp summary
show ip route
@anna
curl http://172.31.0.10/`
  }
});

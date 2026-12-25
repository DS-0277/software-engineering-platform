window.LESSONS.push({
  id: 'network-namespaces',
  title: 'Rooms in one machine',
  summary: 'Network namespaces: many separate networks inside one computer. This is how containers and small cloud servers get their network.',
  sections: [
    {
      heading: 'A computer with walls',
      html: `
<p>So far, one computer had one set of cards, one routing table, one firewall. Linux can put up walls. Behind each wall is a <b>network namespace</b>: a room with its own cards, its own addresses, its own routes and its own firewall rules. A program in one room doesn't see the others, and port 80 is free in every room.</p>
<p>You use them every day. <b>Every container</b> (Docker, Podman) and every pod in Kubernetes lives in such a room.</p>
`
    },
    {
      heading: 'The cable: veth',
      html: `
<p>A new room is empty and dark. There is only <code>lo</code>, and even that is switched off. To connect it, you need a cable. A <b>veth pair</b> is one: two virtual cards that always belong together. Whatever goes in at one end comes out at the other. You put one end into the room and keep the other.</p>
<p><code>ip netns exec red</code> in front of a command means: run this <b>in the room red</b>. If you have a lot to do there, go in with <code>sudo ip netns exec red bash</code>, and come back with <code>exit</code>. In a list, <code>eth0@if5</code> means: the other end of this cable is card number 5 in another room.</p>
`,
      examples: [
        { caption: 'A room with a cable to the main room', noRun: true, lang: 'bash', code: `sudo ip netns add red
sudo ip link add v-red type veth peer name eth0 netns red
sudo ip netns exec red ip addr add 10.7.0.2/24 dev eth0
sudo ip netns exec red ip link set eth0 up
sudo ip link set v-red up
sudo ip netns exec red ping 10.7.0.1` }
      ]
    },
    {
      heading: 'What "docker run" does',
      html: `
<p>A container engine does nothing secret. For every container with <code>-p 8080:80</code> it does six things that you can do by hand:</p>
`,
      examples: [
        { caption: 'A card that packs frames and sends them to the other machine', noRun: true, lang: 'bash', code: `sudo ip link add vx0 type vxlan id 42 remote 192.168.10.6 dstport 4789` }
      ],
      tip: 'The <a href="../devops/index.html#/lesson/namespaces">DevOps course</a> looks at the same thing from the side of the containers, and has a real small Linux in the page to try it on.'
    }
  ],
  exercises: [
    {
      id: 'network-namespaces-1',
      title: 'Two rooms, one cable',
      instructions: `<p>Make two rooms, <code>red</code> and <code>blue</code>, on the server <code>box</code>. Connect them with <b>one</b> cable, and give the ends the addresses <code>10.7.0.2/24</code> and <code>10.7.0.3/24</code>. Then ping from one to the other.</p>
<p>As soon as there is a room, the tab <b>Inside</b> shows what you have built.</p>`,
      kind: 'net',
      net: `server box 50,40 ip=192.168.10.5/24 gw=192.168.10.1 label="box"
laptop anna 85,70 ip=192.168.10.11/24 label="Anna"
box -- anna`,
      open: 'box',
      h: 210,
      goals: [
      { t: 'There are two rooms, red and blue', f: function (n, h) { return (!!(h.dev('box').spaces.red && h.dev('box').spaces.blue)); } },
      { t: 'A cable connects them directly', f: function (n, h) { return (h.dev('box').spaces.red && h.dev('box').spaces.red.stack.ifs.some(function (i) { return i.peer && i.peer.stack.dev.space === 'blue'; })); } },
      { t: 'red reaches blue', f: function (n, h) { return (/ 0% packet loss/.test(h.py('box', 'sudo ip netns exec red ping -c 1 10.7.0.3').out)); } },
      { t: 'You have tried it yourself', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'box' && /ping/.test(l.line) && / 0% packet loss/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Now try <code>ping -c 2 -W 1 10.7.0.2</code> from the main room of the box, without <code>ip netns exec</code>. What happens, and why?', options: [['No answer: the main room has no card in this network', 'It has its own routing table. For it, 10.7.0.2 lies somewhere in the internet, so it asks its own gateway.'], ['The firewall of red blocks it', 'There is no rule yet. The packet doesn\'t get as far as red.'], ['It works, the room is in the same machine', 'Try it. Being in the same machine doesn\'t help.']], answer: 0 }
    ],
      hint: '<code>sudo ip netns add red</code>, <code>sudo ip netns add blue</code><br>Both ends can be put into the rooms at once: <code>sudo ip link add eth0 netns red type veth peer name eth0 netns blue</code> is one way. Easier to read: make the pair <code>va</code> and <code>vb</code>, then <code>sudo ip link set va netns red</code> and <code>sudo ip link set vb netns blue</code>.<br>Inside each room: one address, and <code>ip link set ... up</code>. Both ends must be up.',
      solution: `@box
sudo ip netns add red
sudo ip netns add blue
sudo ip link add va type veth peer name vb
sudo ip link set va netns red
sudo ip link set vb netns blue
sudo ip netns exec red ip addr add 10.7.0.2/24 dev va
sudo ip netns exec red ip link set va up
sudo ip netns exec blue ip addr add 10.7.0.3/24 dev vb
sudo ip netns exec blue ip link set vb up
sudo ip netns exec red ping -c 2 10.7.0.3
sudo ip netns exec red ip addr
ping -c 2 -W 1 10.7.0.2`
    },
    {
      id: 'network-namespaces-2',
      title: 'A web server in a room',
      instructions: `<p>In the room <code>web</code>, a web server is already running on port 80. The room hangs on the bridge <code>br0</code>. But it is cut off: it doesn't reach the office, and nobody in the office reaches it. Do what a container engine does with <code>-p 8080:80</code>:</p>
<ol><li>Give the bridge the address <code>10.7.0.1/24</code>, and give the room a default route to it.</li><li>Switch on forwarding.</li><li>Fill in the two gaps in <code>/etc/nftables.conf</code> and load it.</li></ol>`,
      kind: 'net',
      files: {
      'box:/etc/nftables.conf': `flush ruleset
table ip rooms {
	chain pre {
		type nat hook prerouting priority dstnat; policy accept;
		# 1. what arrives for port 8080 belongs to the room web
	}
	chain post {
		type nat hook postrouting priority srcnat; policy accept;
		# 2. what leaves by eth0 gets the address of this server
	}
}

`
    },
      net: `server box 40,38 ip=192.168.10.5/24 label="box"
laptop anna 85,70 ip=192.168.10.11/24 label="Anna"
box -- anna`,
      more: {box:{typed:['ip link add br0 type bridge', 'ip link set br0 up', 'ip netns add web', 'ip link add v-web type veth peer name eth0 netns web', 'ip link set v-web master br0', 'ip link set v-web up', 'ip netns exec web ip addr add 10.7.0.2/24 dev eth0', 'ip netns exec web ip link set eth0 up', 'ip netns exec web ip link set lo up', 'ip netns exec web python3 -m http.server 80 &'],files:{'/etc/nftables.conf':'flush ruleset\ntable ip rooms {\n	chain pre {\n		type nat hook prerouting priority dstnat; policy accept;\n		# 1. what arrives for port 8080 belongs to the room web\n	}\n	chain post {\n		type nat hook postrouting priority srcnat; policy accept;\n		# 2. what leaves by eth0 gets the address of this server\n	}\n}\n','index.html':'<h1>Greetings from the room</h1>\n'}}},
      open: 'box',
      h: 220,
      cap: 'anna',
      goals: [
      { t: 'The room reaches its gateway', f: function (n, h) { return (/ 0% packet loss/.test(h.py('box', 'sudo ip netns exec web ping -c 1 10.7.0.1').out)); } },
      { t: 'The room reaches Anna', f: function (n, h) { return (/ 0% packet loss/.test(h.py('box', 'sudo ip netns exec web ping -c 1 192.168.10.11').out)); } },
      { t: 'Anna opens the page at port 8080 of the box', f: function (n, h) { return (/Greetings/.test(h.web('anna', 'http://192.168.10.5:8080/').body)); } }
    ],
      hint: '<code>sudo ip addr add 10.7.0.1/24 dev br0</code>, then <code>sudo ip netns exec web ip route add default via 10.7.0.1</code><br>The first gap: <code>iifname "eth0" tcp dport 8080 dnat to 10.7.0.2:80</code>. The second: <code>oifname "eth0" masquerade</code>',
      solfiles: {
      'box:/etc/nftables.conf': `flush ruleset
table ip rooms {
	chain pre {
		type nat hook prerouting priority dstnat; policy accept;
		iifname "eth0" tcp dport 8080 dnat to 10.7.0.2:80
	}
	chain post {
		type nat hook postrouting priority srcnat; policy accept;
		oifname "eth0" masquerade
	}
}

`
    },
      solution: `@box
sudo ip addr add 10.7.0.1/24 dev br0
sudo ip netns exec web ip route add default via 10.7.0.1
sudo sysctl -w net.ipv4.ip_forward=1
@write box:/etc/nftables.conf
@box
sudo nft -f /etc/nftables.conf
sudo ip netns exec web ping -c 1 192.168.10.11
@anna
curl http://192.168.10.5:8080/`
    }
  ],
  quiz: [
    { q: 'Two containers on the same machine both use port 80. Why do they not get in each other\'s way?', options: ['One of them secretly uses port 81', 'Linux lets any number of programs share a port', 'Each has its own network namespace, with its own addresses and its own ports', 'They take turns'], answer: 2, explain: 'Only when you publish them on the machine itself do they need different ports there.' },
    { q: 'What is a veth pair?', options: ['Two real network cards in one computer', 'A virtual cable with two ends, which can lie in different rooms', 'Two servers that stand in for each other', 'A password for two people'], answer: 1, explain: 'What goes in at one end comes out at the other.' },
    { q: 'A room can reach its neighbours on the bridge, but nothing outside. Its default route is right. What do you check?', options: ['The colour of the cable', 'Whether the room has a host name', 'Whether the bridge has more than two ports', 'Whether the machine forwards packets, and whether it translates the room\'s private address'], answer: 3, explain: 'Without translation, the packet goes out, but the answer doesn\'t find its way back.' },
    { q: 'What does <code>ip netns exec red ip route</code> show?', options: ['The routing table of the room red', 'The way to a computer called red', 'All routes of the machine, in red', 'The routes that were deleted'], answer: 0, explain: 'Everything after <code>exec red</code> runs inside the room.' }
  ],
  project:
  {
    id: 'network-namespaces-p',
    title: 'One network over two machines',
    instructions: `<p>The shop has grown: its web program runs in the room <code>web</code> on the server <code>host1</code>, its stock list in the room <code>stock</code> on <code>host2</code>. Both rooms should feel as if they hung on the same switch, in <code>10.7.0.0/24</code>. In a cluster with many machines, a network plugin builds exactly this.</p>
<p>You know the tool from chapter 22: <b>VXLAN</b>. In Linux, it is one more kind of card:</p>
<p>Make such a card on <b>both</b> machines, with the same <code>id</code> and with the address of the other machine as <code>remote</code>. Plug it into <code>br0</code> like any other cable, and switch it on.</p>`,
    kind: 'net',
    net: `server host1 25,35 ip=192.168.10.5/24 label="host1"
server host2 75,35 ip=192.168.10.6/24 label="host2"
plain sw 50,70 label="Switch"
host1 -- sw
host2 -- sw`,
    more: {host1:{typed:['ip link add br0 type bridge', 'ip link set br0 up', 'ip netns add web', 'ip link add v-web type veth peer name eth0 netns web', 'ip link set v-web master br0', 'ip link set v-web up', 'ip netns exec web ip addr add 10.7.0.2/24 dev eth0', 'ip netns exec web ip link set eth0 up', 'ip netns exec web ip link set lo up']},
host2:{typed:['ip link add br0 type bridge', 'ip link set br0 up', 'ip netns add stock', 'ip link add v-stock type veth peer name eth0 netns stock', 'ip link set v-stock master br0', 'ip link set v-stock up', 'ip netns exec stock ip addr add 10.7.0.3/24 dev eth0', 'ip netns exec stock ip link set eth0 up', 'ip netns exec stock ip link set lo up', 'ip netns exec stock python3 -m http.server 80 &'],files:{'index.html':'12 chairs, 4 tables\n'}}},
    open: 'host1',
    h: 240,
    cap: 'sw',
    goals: [
    { t: 'web reaches stock on the other machine', f: function (n, h) { return (/ 0% packet loss/.test(h.py('host1', 'sudo ip netns exec web ping -c 1 10.7.0.3').out)); } },
    { t: 'web reads the stock list', f: function (n, h) { return (/12 chairs/.test(h.py('host1', 'sudo ip netns exec web curl -s http://10.7.0.3/').out)); } },
    { t: 'The frames travelled inside VXLAN', f: function (n, h) { return (h.seen('vxlan && icmp') > 0 || h.seen('vxlan && http') > 0); } }
  ],
    ask: [
    { q: 'Try <code>sudo ip netns exec web ping -c 1 -M do -s 1450 10.7.0.3</code>, then with <code>-s 1400</code>. The large one gets lost without a word. What would be the clean solution?', options: [['A larger id for the VXLAN', 'The id is only a number.'], ['Set the MTU of the cards in the rooms to 1450, so that nobody builds packets that are too large', '50 bytes are needed for the outer headers. Network plugins do exactly this. The alternative is a larger MTU on the real network.'], ['A faster switch', 'Speed isn\'t the problem.']], answer: 1 }
  ],
    hint: 'On host1: <code>sudo ip link add vx0 type vxlan id 42 remote 192.168.10.6 dstport 4789</code>. On host2, <code>remote</code> is <code>192.168.10.5</code>.<br>Then on both: <code>sudo ip link set vx0 master br0</code> and <code>sudo ip link set vx0 up</code>',
    solution: `@host1
sudo ip link add vx0 type vxlan id 42 remote 192.168.10.6 dstport 4789
sudo ip link set vx0 master br0
sudo ip link set vx0 up
@host2
sudo ip link add vx0 type vxlan id 42 remote 192.168.10.5 dstport 4789
sudo ip link set vx0 master br0
sudo ip link set vx0 up
@host1
sudo ip netns exec web ping -c 2 10.7.0.3
sudo ip netns exec web curl -s http://10.7.0.3/
bridge fdb show br br0
sudo ip netns exec web ping -c 1 -W 2 -M do -s 1450 10.7.0.3
sudo ip netns exec web ping -c 1 -M do -s 1400 10.7.0.3`
  }
});

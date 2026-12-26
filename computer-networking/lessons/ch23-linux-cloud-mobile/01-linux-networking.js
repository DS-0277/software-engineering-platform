window.LESSONS.push({
  id: 'linux-networking',
  title: 'Linux as a network device',
  summary: 'An old PC with four network cards becomes a switch, then a router. The same commands run in home routers, clouds and containers.',
  sections: [
    {
      heading: 'The switch in the workshop is broken',
      html: `
<p>It is Saturday, the shops are shut, and three devices in the workshop are waiting for a switch. Tom looks into the cupboard and finds an old PC with several network cards. "That will do", he says, and installs Linux.</p>
<p>It isn't a makeshift. Linux can do everything that the boxes in this course can do, and in many of them it is Linux that works: in most <b>home routers</b> and Android phones, in the <b>servers of every cloud</b>, in the firewalls of many makers, and even in large data centre switches (with SONiC, for example).</p>
`
    },
    {
      heading: 'One command for everything: ip',
      html: `
<p>Older guides use <code>ifconfig</code>, <code>route</code>, <code>arp</code> and <code>brctl</code>. They come from the nineties and are no longer installed on many systems. Today, two commands do it all: <code>ip</code> and <code>bridge</code>.</p>
<p>The word order is always the same: <b>what</b> (<code>addr</code>, <code>link</code>, <code>route</code>, <code>neigh</code>), then <b>what to do</b> (<code>show</code>, <code>add</code>, <code>del</code>, <code>set</code>), then <b>where</b> (<code>dev eth0</code>). <code>ip -br addr</code> prints one short line per card. Looking is free, changing needs <code>sudo</code>.</p>
`
    },
    {
      heading: 'A bridge is a switch',
      html: `
<p>In Linux, a switch is called a <b>bridge</b>. You make one with a single command, and plug cards into it:</p>
<p>From this moment on, <code>br0</code> does what you know from chapter 5: it <b>learns</b> which MAC address is behind which port, keeps them in a table (the *forwarding database*, <code>fdb</code>), and floods what it doesn't know. It can also do VLANs, if you ask for it with <code>vlan_filtering 1</code>.</p>
<p>One thing is special. <code>br0</code> itself is a card as well: the computer's own plug in its own switch. If the computer needs an address in this network, it belongs <b>on br0</b>, not on <code>eth1</code>.</p>
`,
      examples: [
        { caption: 'A switch with two ports', noRun: true, lang: 'bash', code: `sudo ip link add br0 type bridge
sudo ip link set eth1 master br0
sudo ip link set eth2 master br0
sudo ip link set br0 up
bridge link
bridge fdb show br br0` }
      ],
      tip: 'Never plug the card into a bridge over which you are logged in from far away. Its address stops working at once, and you have locked yourself out. Do it at the machine itself, or with a script that sets up everything in one go.'
    },
    {
      heading: 'And a router?',
      html: `
<p>A bridge looks at MAC addresses, a router at IP addresses. Linux does the second as well, as soon as you allow it:</p>
<p>Without this line, Linux throws away every packet that isn't meant for itself. That is the most frequent reason why a home-made router "does nothing".</p>
`,
      examples: [
        { caption: 'Now this computer passes packets on', noRun: true, lang: 'bash', code: `sudo sysctl -w net.ipv4.ip_forward=1` }
      ]
    },
    {
      heading: 'Gone after a restart',
      html: `
<p>Everything that you type with <code>ip</code> lives in memory. After a restart it is gone. To make it last, it goes into a file: on Ubuntu into <code>/etc/netplan/</code>, on many servers into <code>/etc/systemd/network/</code>, on Red Hat into profiles of NetworkManager (<code>nmcli</code>). They all set up the same things in the kernel. While you are learning, forgetting is an advantage: a restart cleans up.</p>
`
    }
  ],
  exercises: [
    {
      id: 'linux-networking-1',
      title: 'Build a switch',
      instructions: `<p>The PC <code>box</code> has three free cards, one for each device in the workshop. Turn it into a switch. When Anna has pinged Ben and the printer, look at the table with <code>bridge fdb show br br0</code>.</p>`,
      kind: 'net',
      net: `server box 50,25 cards=eth1,eth2,eth3 label="box (old PC)"
laptop anna 15,70 ip=192.168.10.11/24 label="Anna"
laptop ben 50,78 ip=192.168.10.12/24 label="Ben"
printer printer 85,70 ip=192.168.10.13/24 label="Printer"
anna -- box:eth1
ben -- box:eth2
printer -- box:eth3`,
      open: 'box',
      h: 230,
      cap: 'ben',
      goals: [
      { t: 'There is a bridge with three ports', f: function (n, h) { return (h.dev('box').stack.ifs.some(function (i) { return i.br && i.br.ports.length === 3; })); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', 'ben')); } },
      { t: 'Ben reaches the printer', f: function (n, h) { return (h.ping('ben', 'printer')); } },
      { t: 'You have looked at the table of the switch', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'box' && /fdb/.test(l.line) && /dev eth1 master \w+\n/.test(l.out) && /dev eth2 master \w+\n/.test(l.out); })); } }
    ],
      ask: [
      { q: 'The table says "permanent" behind some addresses. Whose are they?', options: [['Those of the PC\'s own cards', 'They never have to be learned. The addresses without "permanent" were learned from frames, and are forgotten after 300 seconds.'], ['Those of routers', 'A bridge doesn\'t care what kind of device it is.'], ['Those of devices that never sleep', 'The bridge knows nothing about that.']], answer: 0 }
    ],
      hint: '<code>sudo ip link add br0 type bridge</code>, then <code>sudo ip link set eth1 master br0</code>, and the same for eth2 and eth3.<br>A new bridge is switched off: <code>sudo ip link set br0 up</code>',
      solution: `@box
sudo ip link add br0 type bridge
sudo ip link set eth1 master br0
sudo ip link set eth2 master br0
sudo ip link set eth3 master br0
sudo ip link set br0 up
bridge link
@anna
ping -c 2 192.168.10.12
ping -c 2 192.168.10.13
@box
bridge fdb show br br0`
    },
    {
      id: 'linux-networking-2',
      title: 'Two networks in one bridge',
      instructions: `<p>The camera at the workshop door should no longer see the laptops. Split the bridge: Anna and Ben stay in VLAN 1, and the port of the camera (<code>eth3</code>) goes into VLAN 20.</p>
<p>A bridge only looks at VLANs when you switch that on: <code>sudo ip link set br0 type bridge vlan_filtering 1</code>. In the list of <code>bridge vlan</code>, <b>PVID</b> is the VLAN for frames that arrive without a tag, and <b>Egress Untagged</b> means: take the tag off when sending.</p>`,
      kind: 'net',
      net: `server box 50,25 cards=eth1,eth2,eth3 label="box (old PC)"
laptop anna 15,70 ip=192.168.10.11/24 label="Anna"
laptop ben 50,78 ip=192.168.10.12/24 label="Ben"
camera camera 85,70 ip=192.168.10.20/24 label="Camera"
anna -- box:eth1
ben -- box:eth2
camera -- box:eth3`,
      more: {box:{typed:['ip link add br0 type bridge', 'ip link set eth1 master br0', 'ip link set eth2 master br0', 'ip link set eth3 master br0', 'ip link set br0 up']}},
      open: 'box',
      h: 230,
      goals: [
      { t: 'The bridge looks at VLANs', f: function (n, h) { return (h.dev('box').stack.ifs.some(function (i) { return i.br && i.br.filter; })); } },
      { t: 'The camera no longer reaches Anna', f: function (n, h) { return (!h.ping('camera', 'anna') && !h.ping('camera', 'ben')); } },
      { t: 'Anna still reaches Ben', f: function (n, h) { return (h.ping('anna', 'ben')); }, keep: true },
      { t: 'eth3 is only in VLAN 20', f: function (n, h) { return (/eth3 +20 PVID Egress Untagged\n(?! +\d)/.test(h.show('box', 'bridge vlan'))); } }
    ],
      hint: 'Take the port out of VLAN 1: <code>sudo bridge vlan del dev eth3 vid 1</code><br><code>sudo bridge vlan add dev eth3 vid 20 pvid untagged</code>',
      solution: `@box
bridge vlan
sudo ip link set br0 type bridge vlan_filtering 1
sudo bridge vlan del dev eth3 vid 1
sudo bridge vlan add dev eth3 vid 20 pvid untagged
bridge vlan
@anna
ping -c 1 192.168.10.12
ping -c 1 -W 1 192.168.10.20`
    }
  ],
  quiz: [
    { q: 'You have plugged eth1 into br0, and the PC itself should get an address in this network. Where does the address belong?', options: ['On eth1', 'On lo', 'On br0', 'On every port of the bridge'], answer: 2, explain: 'br0 is the computer\'s own plug in its own switch. The ports only pass frames on.' },
    { q: 'A Linux PC has two networks and the right addresses, but it doesn\'t pass packets on. What do you check first?', options: ['<code>sysctl net.ipv4.ip_forward</code>', '<code>bridge fdb show</code>', 'The host name', '<code>ping 127.0.0.1</code>'], answer: 0, explain: 'Without this setting, Linux throws away everything that isn\'t meant for itself.' },
    { q: 'After a restart, the bridge that you built with <code>ip link add</code> is gone. Why?', options: ['The bridge was full', 'Linux deletes bridges after 300 seconds', 'The cards were unplugged', '<code>ip</code> only changes the running system. To keep it, the settings belong in a file, for example for netplan'], answer: 3, explain: '300 seconds is how long a learned MAC address stays in the table.' },
    { q: 'What does PVID mean on a port of a bridge?', options: ['The password of the port', 'The VLAN into which frames without a tag are put', 'The number of the port', 'The VLAN that is forbidden here'], answer: 1, explain: 'It is what Cisco calls the access VLAN, or the native VLAN on a trunk.' }
  ],
  project:
  {
    id: 'linux-networking-p',
    title: 'Your own home router',
    instructions: `<p>A home router is a switch, a router and an address translator in one case. Build one from the PC:</p>
<ol><li>Plug <code>eth1</code> and <code>eth2</code> into a bridge, and give the bridge the address <code>192.168.10.1/24</code>.</li><li>Switch on forwarding.</li><li>Add the missing line to <code>/etc/nftables.conf</code>, so that everything that leaves by <code>eth0</code> carries the address of the box. Then load the file.</li></ol>
<p><code>eth0</code> is already connected to the provider. Anna and Ben know that their gateway will be <code>192.168.10.1</code>.</p>`,
    kind: 'net',
    files: {
    'box:/etc/nftables.conf': `# Everything that leaves by eth0 should carry the address of this box.
table ip home {
	chain post {
		type nat hook postrouting priority srcnat; policy accept;
		# one line is missing here
	}
}

`
  },
    net: `server box 50,38 cards=eth0,eth1,eth2 ip=203.0.113.2/30 gw=203.0.113.1 label="box (old PC)"
laptop anna 22,80 ip=192.168.10.11/24 gw=192.168.10.1 label="Anna"
laptop ben 78,80 ip=192.168.10.12/24 gw=192.168.10.1 label="Ben"
router isp 50,10 g0/0=203.0.113.1/30 g0/1=198.51.100.1/24 label="Provider"
server web 85,20 ip=198.51.100.80/24 gw=198.51.100.1 label="A web server"
anna -- box:eth1
ben -- box:eth2
box:eth0 -- isp:g0/0
isp:g0/1 -- web`,
    more: {box:{files:{'/etc/nftables.conf':'# Everything that leaves by eth0 should carry the address of this box.\ntable ip home {\n	chain post {\n		type nat hook postrouting priority srcnat; policy accept;\n		# one line is missing here\n	}\n}\n'}},
web:{serve:{http:{pages:{'/':'<h1>Hello out there</h1>\n'}}}}},
    open: 'box',
    h: 260,
    cap: 'isp',
    goals: [
    { t: 'Anna reaches Ben through the bridge', f: function (n, h) { return (h.ping('anna', 'ben')); } },
    { t: 'Anna reaches her gateway', f: function (n, h) { return (h.ping('anna', '192.168.10.1')); } },
    { t: 'Anna opens the page of the web server', f: function (n, h) { return (h.web('anna', 'http://198.51.100.80/').status === 200); } },
    { t: 'Ben opens it too', f: function (n, h) { return (h.web('ben', 'http://198.51.100.80/').status === 200); } }
  ],
    hint: 'Bridge first: add, two times <code>master</code>, <code>up</code>, then <code>sudo ip addr add 192.168.10.1/24 dev br0</code>.<br><code>sudo sysctl -w net.ipv4.ip_forward=1</code><br>The line is <code>oifname "eth0" masquerade</code>. Load it with <code>sudo nft -f /etc/nftables.conf</code>.',
    solfiles: {
    'box:/etc/nftables.conf': `# Everything that leaves by eth0 should carry the address of this box.
table ip home {
	chain post {
		type nat hook postrouting priority srcnat; policy accept;
		oifname "eth0" masquerade
	}
}

`
  },
    solution: `@box
sudo ip link add br0 type bridge
sudo ip link set eth1 master br0
sudo ip link set eth2 master br0
sudo ip addr add 192.168.10.1/24 dev br0
sudo ip link set br0 up
sudo sysctl -w net.ipv4.ip_forward=1
@write box:/etc/nftables.conf
@box
sudo nft -f /etc/nftables.conf
ip -br addr
@anna
curl http://198.51.100.80/
@ben
curl http://198.51.100.80/
@box
sudo conntrack -L`
  }
});

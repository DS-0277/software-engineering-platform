window.LESSONS.push({
  id: 'dhcp-relay',
  title: 'DHCP across networks',
  summary: 'Relays, scopes, and the 169.254 address that signals failure.',
  sections: [
    {
      heading: 'A shout that stops at the router',
      html: `
<p>A Discover is a broadcast, and a router doesn't pass broadcasts on. So would every VLAN need its own DHCP server? No. The router can help: as a <b>relay</b>, it takes the shout and sends it as a normal packet to the server, wherever the server is.</p>
<p>In the packet, the relay writes down its own address in the network from which the question came. In captures, this field is called <b>relay agent</b> (giaddr). The server reads from it which pool fits: a question over 192.168.20.1 gets an address from 192.168.20.0/24.</p>
`,
      examples: [
        { caption: 'On the interface where the clients are', noRun: true, lang: 'text', code: `R1(config)# interface g0/0.20
R1(config-subif)# ip helper-address 10.0.0.67` }
      ]
    },
    {
      heading: 'When nobody answers',
      html: `
<p>Windows, macOS and many printers give themselves an address from <b>169.254.0.0/16</b> when no server answers. If you see one, you know:</p>
<ol><li>The device is set to automatic.</li><li>It has a cable or Wi-Fi connection.</li><li>Its question didn't reach any server, or the server had no free address.</li></ol>
<p>Then look in this order: right VLAN? Relay set? Pool for this network there? Addresses left?</p>
`,
      tip: 'The server also needs a way <b>back</b> to the network of the clients. If its gateway is missing, questions arrive but the answers get lost.'
    }
  ],
  exercises: [
    {
      id: 'dhcp-relay-1',
      title: 'One server for two networks',
      instructions: `<p>The DHCP server <code>10.0.0.67</code> already has pools for both networks. But R1 doesn't pass the questions on. Set up the relay on both interfaces, <code>g0/0</code> and <code>g0/1</code>. After that, Anna should get an address from 192.168.10.0/24 and Ben one from 192.168.20.0/24.</p>`,
      kind: 'net',
      net: `laptop anna 12,18 dhcp=yes label="Anna, network 10"
pc ben 12,82 dhcp=yes os=windows label="Ben, network 20"
router r1 50,50 g0/0=192.168.10.1/24 g0/1=192.168.20.1/24 g0/2=10.0.0.1/24 host=R1
server dh 88,50 ip=10.0.0.67/24 gw=10.0.0.1 label="DHCP server"
anna -- r1:g0/0
ben -- r1:g0/1
r1:g0/2 -- dh`,
      more: {dh: { serve: { dhcp: { pools: [{ name: 'net10', net: '192.168.10.0/24', from: '192.168.10.100', to: '192.168.10.200', router: '192.168.10.1', dns: ['10.0.0.53'] }, { name: 'net20', net: '192.168.20.0/24', from: '192.168.20.100', to: '192.168.20.200', router: '192.168.20.1', dns: ['10.0.0.53'] }] } } }},
      open: 'r1',
      h: 280,
      cap: 'r1',
      goals: [
      { t: 'Anna has an address from network 10', f: function (n, h) { return (/inet 192\.168\.10\.1\d\d\//.test(h.show('anna', 'ip addr'))); } },
      { t: 'Ben has an address from network 20', f: function (n, h) { return (/192\.168\.20\.1\d\d/.test(h.show('ben', 'ipconfig'))); } },
      { t: 'Both reach each other', f: function (n, h) { return (h.ping('anna', h.addr('ben'))); } },
      { t: 'You have seen a question on its way to the server', f: function (n, h) { return (h.seen('dhcp && ip.dst == 10.0.0.67') > 0); } }
    ],
      hint: '<code>ip helper-address 10.0.0.67</code> belongs on the interface of the clients, not on the one towards the server. Then ask again: <code>sudo dhclient</code> on Linux, <code>ipconfig /renew</code> on Windows.',
      solution: `@r1
configure terminal
interface g0/0
ip helper-address 10.0.0.67
interface g0/1
ip helper-address 10.0.0.67
end
@anna
sudo dhclient
@ben
ipconfig /renew
@wait 5`
    },
    {
      id: 'dhcp-relay-2',
      title: 'An address from the wrong pool?',
      instructions: `<p>Ben is in VLAN 20. How does the central server know that it should give him an address from 192.168.20.0/24?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The switch adds the VLAN number to the packet', why: 'The tag ends at the router.' },
      { text: 'From Ben\'s MAC address', why: 'It says nothing about the network.' },
      { text: 'Ben asks for this network in his Discover', why: 'He doesn\'t know anything about his network yet.' },
      { text: 'The relay has entered its address 192.168.20.1 in the packet', why: 'The server looks for the pool that fits to this address.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Why is a relay necessary?', options: ['To make DHCP faster', 'Because routers don\'t pass broadcasts on', 'Because the server speaks another language', 'To encrypt the addresses'], answer: 1, explain: 'The relay turns the shout into a normal packet to the server.' },
    { q: 'A Windows computer shows 169.254.12.9. Which statement is right?', options: ['It has a fixed address', 'The internet connection is broken, but the network works', 'Its question for an address wasn\'t answered', 'Somebody has attacked it'], answer: 2, explain: 'Look at the VLAN, the relay, the pool and the free addresses.' },
    { q: 'On which interface do you set ip helper-address?', options: ['On the one towards the DHCP server', 'On the one towards the clients', 'On all interfaces of all switches', 'On the loopback interface'], answer: 1, explain: 'That is where the shout arrives.' }
  ],
  project:
  {
    id: 'dhcp-relay-p',
    title: 'A third network',
    instructions: `<p>The cameras come into a network of their own. Everything is missing for it. The central router <code>R2</code> is also the DHCP server.</p>
<ul><li>R1 <code>g0/2</code> gets <code>192.168.30.1/24</code>.</li><li>R1 passes the questions on to <code>10.0.0.2</code> (that is R2).</li><li>R2 gets a pool <code>CAMERAS</code> for <code>192.168.30.0/24</code> with the gateway <code>192.168.30.1</code> and the name server <code>10.0.0.2</code>. The first 50 addresses are never handed out.</li><li>The camera gets an address and reaches <code>10.0.0.2</code>.</li></ul>`,
    kind: 'net',
    net: `laptop anna 10,18 dhcp=yes label=Anna
camera cam 10,82 dhcp=yes label=Camera
router r1 46,50 g0/0=192.168.10.1/24 g0/1=10.0.0.1/24 host=R1
router r2 86,50 g0/0=10.0.0.2/24 host=R2
anna -- r1:g0/0
cam -- r1:g0/2
r1:g0/1 -- r2:g0/0
config r1
interface g0/0
 ip helper-address 10.0.0.2
end
config r2
ip dhcp excluded-address 192.168.10.1 192.168.10.50
ip dhcp pool OFFICE
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 10.0.0.2
ip route 192.168.0.0 255.255.0.0 10.0.0.1
end`,
    open: 'r1',
    h: 280,
    cap: 'r1',
    goals: [
    { t: 'R1 has the new network', f: function (n, h) { return (/192\.168\.30\.1/.test(h.show('r1', 'show ip interface brief')) && h.ping('r1', '192.168.30.1')); } },
    { t: 'The camera has an address from .51 upwards', f: function (n, h) { return (+(/inet 192\.168\.30\.(\d+)\/24/.exec(h.show('cam', 'ip addr')) || [0, 0])[1] > 50); } },
    { t: 'The camera reaches R2', f: function (n, h) { return (h.ping('cam', '10.0.0.2')); } },
    { t: 'Anna still reaches R2', f: function (n, h) { return (h.ping('anna', '10.0.0.2')); }, keep: true }
  ],
    hint: 'R1: address, <code>no shutdown</code>, <code>ip helper-address 10.0.0.2</code> on g0/2. R2: <code>ip dhcp excluded-address 192.168.30.1 192.168.30.50</code>, then the pool.',
    solution: `@r1
configure terminal
interface g0/2
ip address 192.168.30.1 255.255.255.0
ip helper-address 10.0.0.2
no shutdown
end
@r2
configure terminal
ip dhcp excluded-address 192.168.30.1 192.168.30.50
ip dhcp pool CAMERAS
network 192.168.30.0 255.255.255.0
default-router 192.168.30.1
dns-server 10.0.0.2
end
@wait 5
@cam
sudo dhclient
@wait 5`
  }
});

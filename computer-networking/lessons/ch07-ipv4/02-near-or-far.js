window.LESSONS.push({
  id: 'near-or-far',
  title: 'Near or far?',
  summary: 'Same subnet or default gateway: one packet from end to end.',
  sections: [
    {
      heading: 'One question before every packet',
      html: `
<p>Before a computer sends a packet, it asks itself: <b>is the target in my own network?</b> It lays its own mask over both addresses and compares the network parts.</p>
<ul><li><b>Yes, near:</b> it looks for the MAC address of the target with ARP and sends the frame directly.</li><li><b>No, far:</b> it looks for the MAC address of the <b>default gateway</b>, the router, and sends the frame there.</li></ul>
<p>In the packet itself, the target address is the same in both cases. Only the address on the frame is different.</p>
`
    },
    {
      heading: 'What changes on the way',
      html: `
<div class="tbl"><table><tr><th></th><th>On the first piece</th><th>Behind the router</th></tr><tr><td>Source IP</td><td>Anna</td><td>Anna</td></tr><tr><td>Target IP</td><td>the server</td><td>the server</td></tr><tr><td>Source MAC</td><td>Anna</td><td>the router</td></tr><tr><td>Target MAC</td><td>the router</td><td>the server</td></tr><tr><td>TTL</td><td>64</td><td>63</td></tr></table></div>
<p>The IP addresses stay the same from end to end. The MAC addresses are new on every piece of the way. (Only NAT changes IP addresses on the way. You will meet it in Chapter 9.)</p>
`,
      tip: 'The computer doesn\'t ask the other side about its mask. If two devices in the same network have different masks, one of them may think "near" and the other one "far".'
    }
  ],
  exercises: [
    {
      id: 'near-or-far-1',
      title: 'Watch the MAC address',
      instructions: `<p>Anna and Ben are in the same network, the server is behind the router. Send one ping to Ben and one to the server at <code>10.0.0.80</code>, and compare the target MAC addresses in the packets. Then answer the question.</p>`,
      kind: 'net',
      net: `laptop anna 10,24 ip=192.168.10.10/24 gw=192.168.10.1
pc ben 10,80 ip=192.168.10.20/24 gw=192.168.10.1
plain sw 34,50 label=Switch
router r1 60,50 g0/0=192.168.10.1/24 g0/1=10.0.0.1/24 label=R1
server srv 88,50 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- sw
ben -- sw
sw -- r1:g0/0
r1:g0/1 -- srv`,
      open: 'anna',
      h: 280,
      cap: 'anna',
      goals: [
      { t: 'You have pinged Ben', f: function (n, h) { return (h.ran('anna', /ping .*192\.168\.10\.20/)); } },
      { t: 'You have pinged the server', f: function (n, h) { return (h.ran('anna', /ping .*10\.0\.0\.80/)); } }
    ],
      ask: [
      { q: 'Whose MAC address is on the frame when Anna pings the server?', options: [['The one of the router, on Anna\'s side', 'The packet is for the server, but the frame only travels to the router.'], ['The one of the switch', 'A switch never appears as the target. It only passes frames on.'], ['The broadcast address', 'Only the ARP question before it is a broadcast.'], ['The one of the server', 'Anna can\'t find out that MAC address. ARP questions don\'t pass the router.']], answer: 0 }
    ],
      solution: `@anna
ping -c 1 192.168.10.20
ping -c 1 10.0.0.80`
    },
    {
      id: 'near-or-far-2',
      title: 'No way out',
      instructions: `<p>"I can print, but the internet is dead." Lena's laptop reaches the printer, but not the web server at <code>198.51.100.80</code>. Ben next to her has no problem. Find the reason and repair it.</p>`,
      kind: 'net',
      net: `laptop lena 10,20 ip=192.168.10.30/24 gw=192.168.1.1
pc ben 10,50 ip=192.168.10.20/24 gw=192.168.10.1
printer lp 10,82 ip=192.168.10.40/24 gw=192.168.10.1 label=Printer
plain sw 36,50 label=Switch
router r1 62,50 g0/0=192.168.10.1/24 g0/1=198.51.100.1/24 label=R1
server web 88,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
lena -- sw
ben -- sw
lp -- sw
sw -- r1:g0/0
r1:g0/1 -- web`,
      open: 'lena',
      h: 280,
      cap: 'lena',
      goals: [
      { t: 'Lena reaches the printer', f: function (n, h) { return (h.ping('lena', '192.168.10.40')); }, keep: true },
      { t: 'Lena reaches the web server', f: function (n, h) { return (h.ping('lena', '198.51.100.80')); } }
    ],
      hint: 'Compare <code>ip route</code> on Lena\'s laptop with the same command on Ben\'s computer.',
      solution: `@set lena gw=192.168.10.1
@wait 5
@lena
ping -c 1 198.51.100.80`
    }
  ],
  quiz: [
    { q: 'How does a computer decide whether a target is near or far?', options: ['It asks the router', 'It asks the target for its mask', 'It compares the network parts, using its own mask', 'It sends a broadcast and waits'], answer: 2, explain: 'The decision is made before the first packet leaves, and only with its own settings.' },
    { q: 'A packet passes three routers. How often does the target IP address change (without NAT)?', options: ['Never', 'Three times', 'Once, at the first router', 'At every switch'], answer: 0, explain: 'The IP address leads to the final target. The MAC address only leads to the next stop.' },
    { q: 'A device reaches everybody in its own network, but nothing outside. What do you check first?', options: ['The network cable', 'The DNS server', 'The default gateway', 'The MAC address'], answer: 2, explain: 'Near targets don\'t need the gateway. Far targets do.' }
  ],
  project:
  {
    id: 'near-or-far-p',
    title: 'A server in the new building',
    instructions: `<p>The new server is connected to the second port of the router, but nobody has finished the work. Its network is <b>172.16.5.0/24</b>.</p>
<ul><li>The router gets the <b>first</b> usable address on <code>g0/1</code>.</li><li>The server gets <code>172.16.5.10</code> and the right gateway.</li><li>Anna reaches the server.</li></ul>`,
    kind: 'net',
    net: `laptop anna 12,50 ip=192.168.10.10/24 gw=192.168.10.1
router r1 50,50 g0/0=192.168.10.1/24 host=R1
server srv 88,50 label=Server
anna -- r1:g0/0
r1:g0/1 -- srv`,
    open: 'r1',
    h: 260,
    capture: false,
    goals: [
    { t: 'The router has 172.16.5.1/24 on g0/1', f: function (n, h) { return (/GigabitEthernet0\/1\s+172\.16\.5\.1 /.test(h.show('r1', 'show ip interface brief')) && h.ping('r1', '172.16.5.10')); } },
    { t: 'The server has the address 172.16.5.10/24', f: function (n, h) { return (/172\.16\.5\.10\/24/.test(h.show('srv', 'ip addr'))); } },
    { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '172.16.5.10')); } }
  ],
    hint: 'On the router: <code>interface g0/1</code>, <code>ip address 172.16.5.1 255.255.255.0</code>, <code>no shutdown</code>. The server also needs a way back.',
    solution: `@r1
configure terminal
interface g0/1
ip address 172.16.5.1 255.255.255.0
no shutdown
end
@set srv ip=172.16.5.10/24 gw=172.16.5.1
@wait 5
@anna
ping -c 2 172.16.5.10`
  }
});

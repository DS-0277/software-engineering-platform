window.LESSONS.push({
  id: 'pmtud',
  title: 'The packet that is too big',
  summary: 'Path MTU discovery, and why blocking ICMP breaks sites.',
  sections: [
    {
      heading: 'A low tunnel on the way',
      html: `
<p>Your laptop sends packets of up to 1500 bytes, as Ethernet allows. But on the way, there may be a piece where less fits: a VPN, a DSL line (1492), a mobile network. What happens there?</p>
<p>Modern systems set the flag <b>don't fragment</b> in every packet. So the router at the narrow place throws the packet away and reports: "Too big, 1400 at most here." The sender then sends smaller ones. This is called <b>path MTU discovery</b>.</p>
`
    },
    {
      heading: 'The strangest fault of all',
      html: `
<p>Now imagine a firewall whose administrator has blocked "all ICMP, for security". Then the message never arrives. The sender keeps on sending packets that are too big, and waits. This looks very strange:</p>
<ul><li>Ping works. (Small packets)</li><li>The connection is made. (Small packets)</li><li>Short pages load, long ones <b>hang for ever</b>.</li><li>Logging in by SSH works, and after the first long output, the window freezes.</li></ul>
<p>Whenever something small works and something big hangs, think of the MTU.</p>
`
    },
    {
      heading: 'Three ways to repair it',
      html: `
<ol><li>The right way: let the message through. On a Cisco router: <code>permit icmp any any packet-too-big</code>.</li><li>The practical way: tell both sides at the start to send smaller pieces. Routers can change the size announced at the beginning of a TCP connection: <code>ip tcp adjust-mss 1360</code>. Most VPN routers do this.</li><li>On your own computer: lower the MTU of the network card.</li></ol>
<p>MSS is the MTU without the two headers: with 1400 bytes, 1400 - 20 - 20 = <b>1360</b> remain for the data.</p>
`,
      tip: 'Test it with ping: <code>ping -M do -s 1472 server</code> on Linux, <code>ping -f -l 1472 server</code> on Windows. 1472 bytes of data plus 28 bytes of headers are exactly 1500. Make the number smaller until an answer comes.'
    }
  ],
  exercises: [
    {
      id: 'pmtud-1',
      title: 'The page that only half works',
      instructions: `<p>"The start page of our supplier opens, but the price list never does." The line between R1 and R2 only carries 1400 bytes. In front of the web server, there is a firewall with the list <code>WALL</code>.</p>
<ol><li>On Anna's laptop, open <code>http://198.51.100.80/</code> and then <code>http://198.51.100.80/prices</code> (with <code>curl -m 10</code>, so that it gives up after 10 seconds).</li><li>Look at the list on <code>FW</code> with <code>show ip access-lists</code>.</li><li>Add a line <b>in front of</b> the blocking one that lets the important message through: <code>permit icmp any any packet-too-big</code>. A line in front gets a smaller number, for example <code>5</code>.</li></ol>`,
      kind: 'net',
      net: `laptop anna 6,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 26,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 label=R1
router r2 48,50 g0/0=203.0.113.9/30 g0/1=203.0.113.1/30 label=R2
router fw 70,50 g0/0=203.0.113.10/30 g0/1=198.51.100.1/24 host=FW label=Firewall
server web 93,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- fw:g0/0
fw:g0/1 -- web
config r1
interface g0/1
 mtu 1400
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end
config r2
interface g0/1
 mtu 1400
ip route 198.51.100.0 255.255.255.0 203.0.113.10
ip route 0.0.0.0 0.0.0.0 203.0.113.2
end
config fw
ip access-list extended WALL
 deny icmp any any
 permit ip any any
interface g0/0
 ip access-group WALL in
ip route 0.0.0.0 0.0.0.0 203.0.113.9
end`,
      more: {web: { serve: { http: { '/': '<h1>Oak & Sons</h1>', '/prices': ('Oak board, 2 m, 48.00 EUR\n').repeat(300) } } }},
      open: 'anna',
      h: 280,
      cap: 'web',
      goals: [
      { t: 'You have seen the price list hang', f: function (n, h) { return (h.ran('anna', /curl .*prices/) && h.saw('anna', /timed out/)); } },
      { t: 'Anna can open the price list', f: function (n, h) { return (h.web('anna', 'http://198.51.100.80/prices').ok); } },
      { t: 'Ping from outside is still blocked', f: function (n, h) { return (!h.ping('anna', '198.51.100.80')); }, keep: true },
      { t: 'The firewall lets the message through', f: function (n, h) { return (/permit icmp any any packet-too-big/.test(h.show('fw', 'show ip access-lists'))); } }
    ],
      hint: '<code>configure terminal</code>, <code>ip access-list extended WALL</code>, then <code>5 permit icmp any any packet-too-big</code>.',
      solution: `@anna
curl http://198.51.100.80/
curl -m 10 http://198.51.100.80/prices
@fw
show ip access-lists
configure terminal
ip access-list extended WALL
5 permit icmp any any packet-too-big
end
@anna
curl -m 10 http://198.51.100.80/prices | head -n 2`
    },
    {
      id: 'pmtud-2',
      title: 'Small works, big hangs',
      instructions: `<p>Over the VPN, Lena can log in to the server. As soon as she lists a long folder, the window freezes. What do you try first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Change the DNS server', why: 'Names play no part here.' },
      { text: 'A new password', why: 'Logging in works.' },
      { text: 'Restart the server', why: 'It answers perfectly well as long as the packets are small.' },
      { text: 'Smaller packets: set the MSS on the VPN router, or lower the MTU for a test', why: 'Small packets pass, large ones get lost. That is the sign of an MTU problem.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Which sign points to an MTU problem?', options: ['Nothing works at all', 'Small things work, big ones hang', 'Names can\'t be resolved', 'It is slow only in the evening'], answer: 1, explain: 'Small packets fit through the narrow place.' },
    { q: 'What does a router do with a packet that is too big and has the flag "don\'t fragment"?', options: ['It cuts it anyway', 'It sends it on another way', 'It keeps it until the line gets wider', 'It throws it away and tells the sender the size that fits'], answer: 3, explain: 'And that message is ICMP.' },
    { q: 'Why is it a bad idea to block all ICMP?', options: ['Because ping is important for games', 'Because senders no longer learn that their packets are too big', 'Because ICMP carries the DNS answers', 'Because the law forbids it'], answer: 1, explain: 'And in IPv6, nothing works without ICMP anyway.' }
  ],
  project:
  {
    id: 'pmtud-p',
    title: 'Without touching the firewall',
    instructions: `<p>The same supplier, the same fault. But this time the firewall belongs to somebody else, and you can't change it. Solve it on <b>R1</b>, your own router: make sure that TCP connections use smaller pieces from the start.</p>
<p>The line carries 1400 bytes. Which MSS fits? Set it on <code>g0/1</code>.</p>`,
    kind: 'net',
    net: `laptop anna 6,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 26,50 g0/0=192.168.10.1/24 g0/1=203.0.113.2/30 host=R1
router r2 48,50 g0/0=203.0.113.9/30 g0/1=203.0.113.1/30 label=R2
router fw 70,50 g0/0=203.0.113.10/30 g0/1=198.51.100.1/24 host=FW label=Firewall
server web 93,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- fw:g0/0
fw:g0/1 -- web
config r1
interface g0/1
 mtu 1400
ip route 0.0.0.0 0.0.0.0 203.0.113.1
end
config r2
interface g0/1
 mtu 1400
ip route 198.51.100.0 255.255.255.0 203.0.113.10
ip route 0.0.0.0 0.0.0.0 203.0.113.2
end
config fw
ip access-list extended WALL
 deny icmp any any
 permit ip any any
interface g0/0
 ip access-group WALL in
ip route 0.0.0.0 0.0.0.0 203.0.113.9
end`,
    more: {web: { serve: { http: { '/': '<h1>Oak & Sons</h1>', '/prices': ('Oak board, 2 m, 48.00 EUR\n').repeat(300) } } }},
    open: 'r1',
    h: 280,
    cap: 'anna',
    goals: [
    { t: 'Anna can open the price list', f: function (n, h) { return (h.web('anna', 'http://198.51.100.80/prices').ok); } },
    { t: 'The MSS is as large as possible, but not too large', f: function (n, h) { return (/ip tcp adjust-mss 1360/.test(h.show('r1', 'show running-config'))); } },
    { t: 'The firewall is unchanged', f: function (n, h) { return (!/packet-too-big/.test(h.show('fw', 'show ip access-lists'))); }, keep: true }
  ],
    hint: '1400 minus 20 bytes of IP header minus 20 bytes of TCP header.',
    solution: `@r1
configure terminal
interface g0/1
ip tcp adjust-mss 1360
end
@anna
curl -m 10 http://198.51.100.80/prices | head -n 2`
  }
});

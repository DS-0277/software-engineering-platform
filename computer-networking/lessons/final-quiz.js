/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'How many cables are needed to connect 8 computers directly with each other, each with each?', ['8', '16', '28', '64'], 2, '8 × 7 / 2 = 28. With a switch, 8 are enough.');
  ask(1, 'In which order are the headers in a frame that carries a web request, from the outside in?', ['IP, Ethernet, HTTP, TCP', 'Ethernet, IP, TCP, HTTP', 'HTTP, TCP, IP, Ethernet', 'TCP, IP, Ethernet, HTTP'], 1, 'The link layer is on the outside, the application inside.');
  ask(1, 'A connection has 1 Gbit/s, 2% loss and 200 ms round-trip time. What will a single large download probably reach?', ['Almost 1 Gbit/s', 'Exactly 980 Mbit/s', 'Only a few Mbit/s or less', '2 Gbit/s, because it is compressed'], 2, 'Loss together with a long way slows TCP far below the bandwidth.');
  ask(2, 'What is the byte 0xe0 in decimal?', ['14', '192', '224', '240'], 2, 'e is 1110, so the byte is 11100000: 128 + 64 + 32.');
  ask(2, 'You capture on a client. SYN packets leave, no answer comes. What do you do next to learn where they get lost?', ['Capture on the server at the same time', 'Use a smaller display filter', 'Restart the client', 'Send larger packets'], 0, 'Only the second capture tells you whether the SYN arrives there.');
  ask(2, 'Which field stops packets from running in circles for ever?', ['The header checksum', 'The time to live', 'The identification', 'The sequence number'], 1, 'Every router subtracts 1. At 0 the packet is dropped.');
  ask(2, 'You need a capture of a server with a lot of traffic, only for port 5432, written to a file. Which command?', ['<code>tcpdump -n tcp.port == 5432 &gt; file</code>', '<code>tcpdump -n -w db.pcap port 5432</code>', '<code>wireshark port 5432</code>', '<code>ping -p 5432 -w db.pcap</code>'], 1, 'tcpdump uses capture filters, and -w writes a file that Wireshark can open.');
  ask(3, 'A line has to go to another building, 70 m away. Why is fibre the better choice although copper would reach?', ['Copper is slower than 1 Gbit/s', 'Glass conducts no current, so lightning and earth potential can\'t harm the devices', 'Fibre carries power for cameras', 'Copper is not allowed outdoors'], 1, 'Two buildings often have different earth potentials. Glass separates them.');
  ask(3, 'The receiver needs -14 dBm. The sender gives -3 dBm, and the line loses 8 dB. What arrives?', ['-5 dBm, not enough', '-11 dBm, enough with 3 dB in reserve', '-24 dBm, not enough', '11 dBm, too much'], 1, '-3 minus 8 is -11, and that is 3 dB above the need.');
  ask(3, '<code>show interfaces status</code> shows a-half and a-100 for one server. What is most likely?', ['A normal state for servers', 'The server\'s side is fixed by hand, so autonegotiation failed on the switch', 'The cable is a fibre', 'The switch has no power left'], 1, 'The switch could only feel the speed and had to assume half duplex.');
  ask(3, 'A switch gives 30 W per port and 370 W altogether. Which plan works?', ['24 access points with 25 W each', '14 access points with 25 W each', '40 cameras with 12 W each', '1 screen with 60 W'], 1, '14 times 25 W are 350 W. The other plans break the total budget or the limit of one port.');
  ask(4, 'A switch has just started. A sends a frame to B. What does the switch know afterwards, before B answers?', ['Where A and B are', 'Only where A is', 'Only where B is', 'Nothing'], 1, 'It learns from the sender. B is only known after its answer.');
  ask(4, 'Which address does a computer ask for with ARP when it wants to reach a server on the internet?', ['The IP address of the server', 'The IP address of its default gateway', 'The name of the server', 'The broadcast address'], 1, 'The frame goes to the router, so its MAC address is needed.');
  ask(4, 'After a power cut, a switch has lost its new settings. Which command was forgotten?', ['<code>reload</code>', '<code>no shutdown</code>', '<code>copy running-config startup-config</code>', '<code>show running-config</code>'], 2, 'Without it, changes only live in memory.');
  ask(4, 'With <code>ping -M do -s 1472</code> you get answers, with <code>-s 1473</code> you don\'t. What does it tell you?', ['The cable is damaged', 'The path has a normal MTU of 1,500 bytes', 'The server blocks pings', 'Jumbo frames are switched on'], 1, '1472 + 8 + 20 = 1,500. One byte more no longer fits.');
  ask(5, 'You type <code>switchport trunk allowed vlan 40</code> on a trunk that carried 10, 20 and 30. What is the result?', ['10, 20, 30 and 40 are allowed', 'Only 40 is allowed', 'The line is refused', 'All VLANs are allowed'], 1, 'Without <code>add</code>, the list is replaced.');
  ask(5, 'Which ports should have PortFast and BPDU guard?', ['Links to other switches', 'Ports for computers, printers and phones', 'Only the port to the internet', 'All ports of the root bridge'], 1, 'At a desk, no switch should appear. If one does, the port closes.');
  ask(5, 'A bundle of two 1 Gbit/s cables carries one single backup job. How fast can it get?', ['About 1 Gbit/s', 'About 2 Gbit/s', 'Half a Gbit/s', '4 Gbit/s'], 0, 'One flow stays on one cable. Many flows share both.');
  ask(5, 'The oldest switch in the attic is the root of the spanning tree. Why is that a problem?', ['Old switches can\'t be root', 'Much traffic takes a detour through the attic, and better links are blocked', 'The attic is too warm', 'It isn\'t a problem, it saves work'], 1, 'Choose the root yourself: a strong switch in the middle.');
  ask(6, 'Which three channels do you use in the 2.4 GHz band?', ['1, 2, 3', '1, 4, 8', '1, 6, 11', '36, 40, 44'], 2, 'Only these three don\'t overlap.');
  ask(6, 'An employee leaves. With which method do you have to change nothing on the other devices?', ['Open network', 'WPA2-Personal', 'WPA3-Personal', 'WPA3-Enterprise with own accounts'], 3, 'You close one account. With a shared password, everybody needs a new one.');
  ask(6, 'Devices cling to a distant access point although a closer one is there. What helps?', ['More power everywhere', 'Less power, so that the distant signal gets weak sooner', 'A different network name for each access point', 'A longer password'], 1, 'The device decides by the signal. Smaller areas make it change earlier.');
  ask(6, 'Guests should reach the internet but nothing else. What do you set up?', ['An own SSID in its own VLAN, with isolated clients', 'The same SSID with a second password on the wall', 'A hidden SSID in the office VLAN', 'A filter for MAC addresses'], 0, 'Separation is the job of the VLAN, and isolation protects the guests from each other.');
  ask(7, 'A computer has the address 10.4.18.77/20. Which address is in the same network?', ['10.4.32.1', '10.4.15.200', '10.4.30.9', '10.5.18.77'], 2, 'Block size 16 in the third byte. The network goes from 10.4.16.0 to 10.4.31.255.');
  ask(7, 'A packet goes from a PC over one router to a server, without NAT. What is different behind the router?', ['Source and target IP address', 'Source and target MAC address, and the TTL', 'Only the target IP address', 'Nothing'], 1, 'Every router builds a new frame around the packet and lowers the TTL by one.');
  ask(7, 'You need networks for 100, 50 and 25 devices and have one /24. What do you do?', ['That isn\'t possible', 'Three /26 networks', 'A /25, then a /26, then a /27', 'Three /25 networks'], 2, '128 + 64 + 32 = 224 addresses, largest first.');
  ask(7, 'A web server answers on http://127.0.0.1 but not on the computer\'s own network address. What is the reason?', ['The cable is broken', 'The program only listens on the loopback address', 'The default gateway is missing', 'The name server is wrong'], 1, 'It has to listen on the network address or on 0.0.0.0.');
  ask(8, 'Which is a correct short form of 2001:0db8:0a00:0000:0000:0000:0000:0100?', ['2001:db8:a::1', '2001:db8:a00::100', '2001:db8:a00::1', '2001:0db8:a::0100'], 1, 'Only zeros on the left of a group may be left out.');
  ask(8, 'A company network has IPv6 only for some devices. Phones with Android never get an address. The router sets the M flag, and a DHCPv6 server runs. What is the cause?', ['The phones are too old', 'The prefix is too long', 'Android expects SLAAC and doesn\'t get its address from DHCPv6', 'The DNS server is missing'], 2, 'Offer SLAAC as well, and the phones build their own address.');
  ask(8, 'Which ICMPv6 message tells hosts the prefix and the way out?', ['Neighbour solicitation', 'Echo reply', 'Router advertisement', 'Redirect'], 2, 'Routers send it regularly and when a host asks for it.');
  ask(8, 'A provider gives a branch office the prefix /56. How many separate networks can it build?', ['56', '128', '256', '65,536'], 2, 'Eight bits between /56 and /64.');
  ask(9, 'A DHCP server is in another network than the clients. What does the router of the clients need?', ['A second address', 'NAT', 'A relay (ip helper-address) towards the server', 'A static ARP entry'], 2, 'It passes on the Discover as a normal packet.');
  ask(9, 'Ten computers share one public address. How are the answers told apart?', ['By the time', 'By the port number in the translation table', 'By the MAC address', 'By the length of the packets'], 1, 'Port address translation, also called overload.');
  ask(9, 'SSH over a VPN works until a long text is shown. Then the window freezes. What is the likely cause?', ['Wrong password', 'DNS', 'Packets that are too big for the tunnel, and a blocked ICMP message', 'A missing gateway'], 2, 'Small packets pass, big ones get lost.');
  ask(9, 'In a traceroute, line 4 shows only stars, but lines 5 to 8 answer. What does this mean?', ['The connection is broken at hop 4', 'Hop 4 is a switch', 'The router at hop 4 passes packets on but doesn\'t answer such questions', 'The target is hop 4'], 2, 'If later hops answer, the packets got through.');
  ask(10, 'A router knows 10.0.0.0/8, 10.1.0.0/16 and 0.0.0.0/0. Which line does it use for 10.1.4.4?', ['0.0.0.0/0', '10.0.0.0/8', '10.1.0.0/16', 'All three in turn'], 2, 'The longest prefix that fits wins.');
  ask(10, 'What is the administrative distance?', ['The number of routers on the way', 'How much a router trusts the source of a route', 'The length of the cable', 'The time until a route expires'], 1, 'The smaller, the better: connected 0, static 1, OSPF 110, RIP 120.');
  ask(10, 'Two routers share a virtual gateway address with HSRP. What do the computers notice when the active one fails?', ['They need a new address', 'They have to be restarted', 'A short interruption of some seconds, then everything goes on', 'They have to change the gateway'], 2, 'The other router takes over the address and the virtual MAC.');
  ask(10, 'What tells a link-state protocol apart from a distance-vector protocol?', ['It only works with IPv6', 'It counts the routers up to 15', 'Every router knows the whole map and works out the ways itself', 'It doesn\'t need any neighbours'], 2, 'OSPF is the best-known example.');
  ask(11, 'Which protocol uses hellos to 224.0.0.5 and builds a complete map of the network?', ['RIP', 'BGP', 'OSPF', 'HSRP'], 2, 'A link-state protocol.');
  ask(11, 'On one switch, there are five OSPF routers. What is the state between two that are neither DR nor BDR?', ['Down', 'Init', '2-Way', 'Full'], 2, 'That is normal.');
  ask(11, 'How does OSPF choose between two ways to the same network?', ['By the number of routers', 'By the smaller sum of the costs', 'By the higher router ID', 'By the time of day'], 1, 'The cost comes from the bandwidth, or you set it yourself.');
  ask(11, 'Two OSPF routers have a direct link. One has area 0, the other area 1 on it. What happens?', ['They exchange summaries', 'They don\'t become neighbours', 'They elect a DR', 'They use area 0'], 1, 'The area is written in every hello and has to match.');
  ask(12, 'Which protocol do autonomous systems use to tell each other what they can reach?', ['OSPF', 'RIP', 'BGP', 'DNS'], 2, 'Over TCP, port 179.');
  ask(12, 'Two ways to the same network: one with local preference 200 and four networks, the other with 100 and one network. Which one is chosen?', ['The one with local preference 200', 'The one with only one network', 'Both', 'The older one'], 0, 'Local preference comes before the length of the path.');
  ask(12, 'What does RPKI protect against?', ['Against broken cables', 'Against every leak', 'Against announcements from an origin that isn\'t allowed to announce them', 'Against slow lines'], 2, 'It only checks the origin. For the path, there is ASPA.');
  ask(12, 'The same address answers in many cities. What is this technique called?', ['Multicast', 'Anycast', 'Broadcast', 'NAT'], 1, 'Several places announce the same network.');
  ask(13, 'What identifies a TCP connection?', ['Only the destination port', 'The MAC addresses', 'Source address, source port, destination address and destination port together', 'The name of the program'], 2, 'That is why thousands can use port 443 at the same time.');
  ask(13, 'After how many duplicate ACKs does a sender repeat a piece at once?', ['1', '3', '10', 'It never does'], 1, 'One or two could also just be overtaking.');
  ask(13, 'A line has 100 Mbit/s and a travel time of 80 ms. The window is limited to 64 kilobytes. About how fast is one transfer?', ['100 Mbit/s', '50 Mbit/s', '6.5 Mbit/s', '0.1 Mbit/s'], 2, '65,535 bytes × 8 / 0.08 s.');
  ask(13, 'Many connections in CLOSE-WAIT: whose fault is it?', ['The client\'s', 'The network\'s', 'The program\'s on this computer', 'The firewall\'s'], 2, 'The other side has hung up, but the program here hasn\'t closed.');

  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();

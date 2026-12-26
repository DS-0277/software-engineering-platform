/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('two-computers', 'The smallest network', 'first-track-3d', 'The first track', 'Cables are railway tracks in this course. Follow the first message, then try it without common rules.');
  v('packets', 'A big message becomes many small ones', 'junction-3d', 'Wagons at the junction', 'Two people share one line to the internet. Compare it with an old phone line, then add too much traffic.');
  v('layers', 'Wrapping', 'wrap-lab', 'Wrap it and unwrap it', 'Choose a message, wrap it for the journey, and count the bytes that each layer adds.');
  v('speed', '"The internet is slow"', 'spoil-the-call', 'Spoil a video call', 'Four sliders, four kinds of trouble. Try to reach the three goals.');
  v('birch-lab', 'How the lab works', 'journey-3d', 'The journey of one packet', 'The same things as on the map, as a railway. See a packet arrive, get lost, and find its way again.');
  // Chapter 2
  v('binary-hex', 'Eight bits, eight values', 'bits-lab', 'Flip the bits', 'Click a bit to turn it on or off. The same byte appears in binary, decimal and hex.');
  v('packet-bytes', 'One frame, five parts', 'byte-explorer', 'Every byte has a job', 'Click a field on the left, and its bytes light up on the right. Point at a byte to find its field.');
  v('capturing', 'Two kinds of filters', 'filter-lab', 'Write the filter', 'The office was busy for a few seconds. Try the filters one after the other in the field above the packet list.');
  v('capture-detective', 'How to read a capture you know nothing about', 'capture-clues', 'The clues', 'Eight things that you will see in captures, and what each of them tells you.');
  // Chapter 3
  v('copper', 'What is inside', 'copper-3d', 'Inside the cable', 'Follow a bit down a twisted pair, then switch on a motor next to it.');
  v('fibre', 'Light that can\'t get out', 'fibre-3d', 'Light in the glass', 'Send light through a thick core, a thin core, and a bend that is too tight.');
  v('fibre', 'Counting light', 'light-budget', 'Will the light arrive?', 'Build a fibre line and read the level at the other end.');
  v('signals', 'Bits need a clock and a level', 'noise-lab', 'Send bits through noise', 'Choose the number of levels and turn up the noise. How many bits arrive wrong?');
  v('racks-power', 'Power over Ethernet', 'rack-lab', 'Wire the rack', 'Connect every room socket to a fitting switch port. Watch the power.');
  v('bad-cable', 'Clues of a bad line', 'error-triage', 'Which clue, which cause?', 'Six ports, six complaints. Look at the numbers and decide.');
  // Chapter 4
  v('frames', 'Who should take the frame?', 'frame-explorer', 'Three kinds of frames', 'Anna\'s computer has sent a few frames. Open them and compare the destinations.');
  v('how-switches-learn', 'Nobody tells the switch anything', 'switching-yard-3d', 'The switching yard', 'Watch the table fill up, frame by frame.');
  v('arp', 'Two addresses, one question', 'who-has-3d', 'Who has this address?', 'Follow the question, the answer, and an entry that has become wrong.');
  v('switch-console', 'Changes work at once, but they are not saved', 'switch-console-tour', 'Look around', 'This is a real console. Try each command from the list.');
  v('frame-size', 'Bigger wagons', 'mtu-lab', 'The frame that won\'t fit', 'Choose the sizes along the way and send a packet.');
  v('fix-ethernet', 'Work from the bottom up', 'ethernet-check', 'From the lamp to the ping', 'The questions, what they prove, and what usually breaks at each step.');
  // Chapter 5
  v('vlans-why', 'The problem', 'coloured-tracks-3d', 'Coloured tracks', 'One switch, two groups, and what a guest can reach.');
  v('trunks', 'The tag', 'tag-explorer', 'Find the tag', 'Anna (VLAN 10) and Cleo (VLAN 20) have each sent a ping to their partner on the other switch.');
  v('inter-vlan', 'The way out of a VLAN', 'one-arm-3d', 'Up and down the stick', 'Follow one packet from VLAN 10 to VLAN 20.');
  v('loops', 'A good idea with a trap', 'storm-3d', 'The storm in the loop', 'Two paths, no protection. Then the same with spanning tree.');
  v('rapid-stp', 'Guards', 'guard-choice', 'Which guard fits?', 'Six ports, six decisions.');
  v('etherchannel', 'Two cables don\'t make one download twice as fast', 'hash-lab', 'Which cable?', 'Send conversations through a bundle and see how they are shared out.');
  v('neighbours', 'What they tell', 'neighbour-sheet', 'Reading the neighbour table', 'Which column belongs to which side.');
  v('fix-vlans', 'Three commands find most of it', 'vlan-check', 'Along the path', 'Where a frame can get stuck, and which command shows it.');
  // Chapter 6
  v('radio', 'A cable made of air', 'radio-waves-3d', 'Waves through the office', 'The same signal, a wall, and a neighbour on the same channel.');
  v('sharing-air', 'Only one at a time', 'airtime-lab', 'Too many talkers', 'Add devices, let some of them be old and slow, and hide them from each other.');
  v('wifi-generations', 'Names and numbers', 'wifi-generations', 'Five generations', 'What was new, and what you notice of it.');
  v('wifi-security', 'Proving without telling', 'wpa-handshake', 'The four messages', 'The greeting with the right password, with a wrong one, and what a listener can do.');
  v('many-aps', 'One name, many senders', 'walking-3d', 'Walking between lamps', 'A phone on its way through the building.');
  v('planning', 'Plan for people, not for metres', 'planner', 'Place the access points', 'Walls, channels and power. Reach a good signal everywhere, with as little disturbance as possible.');
  v('fix-wifi', 'Three questions first', 'wifi-triage', 'One complaint, one direction', 'Which clue leads where.');
  // Chapter 7
  v('address-mask', 'Two parts in one number', 'mask-slider', 'Slide the mask', 'Move the border and watch which addresses belong together.');
  v('near-or-far', 'One question before every packet', 'near-far-3d', 'The journey of a wagon', 'A near target, a far target, and two mistakes.');
  v('subnetting', 'Four steps', 'subnet-bench', 'Subnet workbench', 'Type any address, choose a prefix, and see all four steps.');
  v('vlsm', 'One size doesn\'t fit all', 'vlsm-plan', 'Plan the new building', 'Choose the sizes and the order. Does everything fit into 256 addresses?');
  v('special-addresses', 'Not every address is a normal one', 'address-map', 'The address map', 'The ranges that you will see again and again.');
  v('set-address', 'Look first', 'three-terminals', 'Three terminals', 'Linux, Windows and macOS side by side. Click a computer and look up its four values.');
  v('subnet-drill', 'Practice beats talent', 'subnet-drill', 'Practice', 'Choose a level. After each answer, you see the working.');
  // Chapter 8
  v('why-ipv6', 'How to read it', 'shorten-v6', 'Shorten it', 'See both rules at work, then try it yourself.');
  v('v6-kinds', 'Look at the beginning', 'five-kinds', 'Five kinds of address', 'Where they are valid, and what they are for.');
  v('v6-neighbours', 'Asked first, then used', 'neighbours-meet', 'Neighbours meet', 'Ping Ben from Anna\'s laptop (it is typed in already, press Enter) and look at the question, the answer, and the group address.');
  v('v6-getting', 'Build it yourself', 'nameplate-3d', 'The self-made nameplate', 'From the question to the finished address, and what happens with a false router.');
  v('v6-getting', 'And DHCPv6?', 'dhcpv6-steps', 'Three ways to an address', 'SLAAC, SLAAC with extra information, and DHCPv6 with a memory.');
  v('v6-plan', 'A plan that explains itself', 'v6-planner', 'Plan with digits', 'Choose the size of your prefix and give the digits a meaning.');
  v('v6-both', 'Two versions that don\'t understand each other', 'two-gauges-3d', 'Two gauges, one station', 'Dual stack, and the station that moves the load from one gauge to the other.');
  // Chapter 9
  v('dhcp', 'An address without typing', 'watch-lease', 'Watch a lease', 'Press Enter to give the address back and ask for a new one. Then open the four messages.');
  v('dhcp-relay', 'A shout that stops at the router', 'relay-steps', 'From shout to letter', 'With a relay, without one, and with a missing pool.');
  v('nat', 'One address for the whole office', 'relabel-desk-3d', 'The relabelling desk', 'Out, back in, and a packet that nobody has asked for.');
  v('nat-traversal', 'Two people behind two routers', 'nat-ways', 'Four ways to each other', 'Which one fits when.');
  v('ping-traceroute', 'How traceroute works', 'trace-steps', 'One step further each time', 'Three packets, three answers, and a router that keeps silent.');
  v('pmtud', 'A low tunnel on the way', 'low-tunnel-3d', 'The low tunnel', 'With a message, without a message, and with smaller wagons from the start.');
  v('fix-internet', 'From the inside to the outside', 'internet-triage', 'Five steps to the outside', 'What each step proves, and what is broken when it fails.');
  // Chapter 10
  v('routing-table', 'The most precise line wins', 'longest-match', 'Which line wins?', 'Type a target, and see bit by bit which lines fit.');
  v('router-console', 'The same levels as on the switch', 'router-look', 'A router without settings', 'Try out: enable, then show ip interface brief. The question mark shows what is possible.');
  v('static-routes', 'There and back', 'there-and-back', 'There and back', 'The same ping, with and without a way back.');
  v('backup-gateway', 'A gateway may fail', 'second-box-3d', 'The second signal box', 'One is on duty, one listens, and the address moves.');
  v('dynamic-routing', 'Two ways of thinking', 'news-3d', 'News along the line', 'Hearsay, the map, and bad news that runs in circles.');
  v('fix-routing', 'Follow the packet', 'route-triage', 'Follow the packet', 'Which sign points to which fault.');
  // Chapter 11
  v('ospf-map', 'Four steps to a full table', 'every-box-draws-3d', 'Every box draws the map', 'From the first hello to the finished map, and what happens when a line breaks.');
  v('ospf-setup', 'Quiet towards the computers', 'ospf-who', 'Which interfaces take part?', 'Change the line, and see what it does on each interface.');
  v('ospf-neighbours', 'From the first hello to full', 'ospf-states', 'Step by step to Full', 'A good start, a one-sided one, and one that gets stuck.');
  v('ospf-costs', 'What does a line cost?', 'cost-map', 'Turn the costs', 'Change the costs, cut a line, and see how the way from R1 to R5 moves.');
  v('fix-ospf', 'What has to match', 'ospf-triage', 'Why no neighbour?', 'From the sign to the setting.');
  // Chapter 12
  v('internet-map', 'Who pays whom?', 'great-map-3d', 'The great map', 'A letter travels from Birch & Co. to a web shop, on two different ways.');
  v('bgp-sessions', 'An announcement', 'bgp-session', 'From the cable to the route', 'How a session starts, and three ways in which it doesn\'t.');
  v('bgp-paths', 'Many ways, one decision', 'path-choice', 'Step by step to the best way', 'Change the values of two ways, and see which step decides.');
  v('bgp-incidents', 'Built on trust', 'false-signpost-3d', 'The false signpost', 'One wrong sign, and everybody follows it.');
  v('bgp-security', 'Step two: who may announce this?', 'roa-check', 'Valid or invalid?', 'Set the statement, change the announcement, and see the verdict.');
  v('anycast-cables', 'At the bottom of the sea', 'sea-floor-3d', 'The sea floor', 'Three ways across the sea, an anchor, and a repair ship.');
  v('fix-bgp', 'Session, route, way', 'bgp-triage', 'Session, route, way', 'Three questions and what they lead to.');
  // Chapter 13
  v('ports-sockets', 'One address, many programs', 'platforms-3d', 'The numbered platforms', 'One station, many platforms. Watch what happens to a wagon with the right number, and to one with the wrong number.');
  v('udp', 'Just send it', 'udp-exchange', 'A UDP exchange', 'Press Enter. A name is looked up: one question, one answer, done. Open the packets and look at the UDP part.');
  v('udp', 'Just send it', 'udp-tcp-heads', 'Two headers side by side', 'What each of the two writes in front of your data.');
  v('handshake', 'First agree, then talk', 'handshake-steps', 'Four ways it can go', 'Each tab is a different answer to the same SYN.');
  v('handshake', 'Why the numbers?', 'open-connection', 'Open a connection', 'Press Enter to fetch a page. The first three packets are the handshake. Open them and look at the flags and numbers.');
  v('reliable', 'Packets do get lost', 'repair-steps', 'How a hole gets repaired', 'Compare the two ways, and see what SACK is good for.');
  v('flow-control', 'Not faster than the other one can read', 'ramp-3d', 'The loading ramp', 'A ramp with four places. Whoever unloads slowly makes the others wait, but nothing gets broken.');
  v('flow-control', 'The product that counts', 'window-calc', 'How large must the window be?', 'Move the sliders. The road shows how much of it is filled.');
  v('congestion', 'Slow start isn\'t slow', 'cc-race', 'The window over time', 'The same line, three methods. This isn\'t a drawing: the simulated network really runs here, for 12 seconds.');
  v('tcp-states', 'Hanging up politely', 'state-walk', 'Walk the states', 'Press the buttons on both sides and watch the states. Try to reach every one of them.');
  v('fix-tcp', 'A short method', 'tcp-sheet', 'The check sheet', 'Keep it open next to the tickets.');
  // Chapter 14
  v('why-quic', '1. One queue for everything', 'one-queue-3d', 'One queue or many', 'Three files travel to Anna. One wagon gets lost. Who has to wait?');
  v('why-quic', '1. One queue for everything', 'lose-one', 'Lose a packet yourself', 'Tap one of the packets. It gets lost, and arrives one round trip later. See which files are held up with TCP, and which with QUIC.');
  v('quic-inside', 'Encryption is built in', 'quic-start', 'A QUIC start', 'Press Enter, then open the packets in the list. Compare the first one with the later ones: how much can still be read?');
  v('quic-inside', '0-RTT: no waiting at all', 'zero-rtt', 'Three ways to start', 'The same page three times: over TCP, over QUIC, and with a ticket from the last visit. The last tab shows the catch.');
  v('quic-migration', 'A number instead of an address', 'leave-house', 'Out of the door', 'The same walk twice, with TCP and with QUIC.');
  v('quic-migration', 'It also happens while you sit still', 'walk-away', 'Leave the house', 'Press Enter to start the download. While it is running, drag the phone away from the access point, down to the mobile mast. Watch the numbers.');
  v('choosing-transport', 'Four questions', 'choose-transport', 'How to choose', 'Four questions, five apps, and the reasons.');
  // Chapter 15
  v('tcp-client', 'A client in eight lines', 'code-wire', 'From line to packet', 'Step through the program. See what each line does, and which packets leave because of it.');
  v('tcp-server', 'Four calls instead of one', 'two-sockets', 'The door and the counters', 'A server has two kinds of sockets. Send customers, let the program accept them, and see which socket does what.');
  v('framing', 'The mistake everybody makes once', 'framing', 'Where does it end?', 'Send three messages, let the network cut them up somewhere, and choose how the receiver finds the ends.');
  v('framing', 'Byte order: which end first?', 'endian', 'Which end first?', 'Move the slider and see the bytes of a number in both orders, and what comes out if somebody reads them the wrong way round.');
  v('udp-retries', 'Ask again', 'backoff', 'A thousand clients come back', 'The server was away for a moment. See how the questions pile up with a fixed waiting time, with doubling, and with a bit of chance.');
  v('udp-retries', 'Which answer belongs to which question?', 'retry-steps', 'What can get lost', 'Go through the three cases: the question gets lost, the answer gets lost, or the answer is only late.');
  v('many-clients', 'One clerk, one window', 'clerk-3d', 'One clerk, many windows', 'Three customers come at the same time. See how the ticket office works alone, with a clerk per customer, and with one clerk who never waits.');
  v('design-protocol', 'The birch chat, version 1', 'chat-check', 'What does the server answer?', 'Send messages to the chat server, good and bad ones, and watch its state. Can you make it throw you out?');
  // Chapter 16
  v('name-tree', 'A name is an address read backwards', 'name-tree-3d', 'The name tree', 'Walk from the root to a name, hand over a branch, and see what happens when a server of a branch is missing.');
  v('dns-lookup', 'Two kinds of questions', 'lookup-steps', 'One question, many answers', 'Play a lookup: with an empty memory, with a full one, and for a name that doesn\'t exist.');
  v('dns-records', 'More than addresses', 'record-types', 'What stands behind the name?', 'Choose a task and see which record solves it, how it is written, and the usual trap.');
  v('dig-nslookup', 'The tool of the trade', 'dig-reader', 'Read the answer', 'Tap on a line of the output to learn what it says, and what it can give away.');
  v('run-a-zone', 'How the copy gets there', 'zone-copy', 'Primary and secondary', 'Change the zone, with and without a new serial number, and watch what the other server does.');
  v('dnssec', 'The chain of trust', 'trust-chain-3d', 'The chain of trust', 'Follow the seals from the root to the answer, and see what happens with a false answer, a changed key and a late signature.');
  v('private-dns', 'A postcard for every website', 'who-sees', 'Who sees your lookups?', 'The same visit to a website, with four kinds of DNS. Who learns what?');
  v('fix-dns', 'From the client to the source', 'dns-triage', 'From the client to the source', 'Five questions, and what the answers tell you.');
  // Chapter 17
  v('http-or-https', 'One letter more', 'http-https', 'What does the owner of the Wi-Fi see?', 'The same visit with HTTP and with HTTPS, through the eyes of the café router.');
  v('tls-tools', 'Four tools', 'two-key-box-3d', 'Two padlocks, one box', 'See why a single key isn\'t enough, how two strangers agree on a secret, and how a signature works the other way round.');
  v('tls-tools', 'Agreeing on a secret in public', 'key-mix', 'A secret in public', 'Choose two secret numbers, and see what travels over the line, and what both have at the end.');
  v('tls-handshake', 'Before the first word', 'handshake-13', 'Message by message', 'Step through the handshake of TLS 1.3, and compare it with the old 1.2, with a second visit, and with a failed one.');
  v('certificates', 'The chain', 'cert-inspector', 'The border control', 'Put different certificates before the browser. It checks name, date, chain and signature, and tells you what it complains about.');
  v('acme', 'Proof of control', 'acme-steps', 'A robot gets a certificate', 'Follow the talk between server and authority, and see at which points it can fail.');
  v('acme', 'Ever shorter', 'cert-life', 'How often must you renew?', 'Move the date, and see how much handwork a year means, and when a failed renewal would be noticed.');
  v('modern-tls', 'When the client shows its card too', 'mtls-3d', 'Both show their card', 'The normal case, a visitor without a card, one with a card from somewhere else, and one whose card was withdrawn.');
  v('modern-tls', 'A computer that doesn\'t exist yet', 'key-sizes', 'What travels in the handshake', 'Compare the sizes of the key parts and signatures, old and new, and count the packets.');
  v('fix-tls', 'Read the message, it is honest', 'tls-triage', 'What does the message mean?', 'The usual messages, and where to look.');
  // Chapter 18
  v('http-1', 'Readable text', 'raw-http', 'Read a request and its answer', 'Tap a line, and see what it is for.');
  v('http-1', 'One after the other', 'conn-reuse', 'Twelve files', 'Compare one connection for each file, one that stays open, and six at once.');
  v('http-2', 'The same words, packed differently', 'one-train-3d', 'Many loads, one train', 'Six small trains against a single long one, and what happens when a wagon falls off the track.');
  v('http-2', 'Streams and frames', 'h2-frames', 'On the line', 'See the same three files with HTTP/1.1 and with HTTP/2, in the order in which the pieces travel.');
  v('http-3', 'Down to the foundation', 'http-race', 'Three versions on the same way', 'Set the distance and the loss, and let the three load a page with thirty files.');
  v('proxies', 'The porter', 'sorting-hall-3d', 'The sorting hall', 'Watch the porter distribute the loads: in turn, by the shortest queue, by the content of the letter, and with a broken platform.');
  v('cdns', 'The speed of light can\'t be bought', 'cdn-map', 'Near or far?', 'Choose where the visitor is, and compare the way to the origin with the way to the nearest edge.');
  v('cdns', 'Two kinds of files', 'cache-clock', 'What does the visitor get?', 'Change the price on the origin, and see when browser and edge notice it.');
  v('long-lived', 'When the server wants to speak first', 'long-lived', 'Who speaks when?', 'Compare polling, Server-Sent Events, WebSocket and gRPC, message by message.');
  v('http-timing', 'Five pieces', 'timing-bars', 'Take a visit apart', 'Choose a complaint, guess the cause, and see the five pieces.');
  // Chapter 19
  v('email', 'Two ways, two languages', 'mail-wagon-3d', 'The mail wagon', 'Follow one letter, then see three ways in which it can go wrong.');
  v('email', 'The envelope and the letter', 'smtp-talk', 'Listen in', 'Go through the talk between two servers, then through the reading of the mailbox.');
  v('email-auth', 'DMARC ties both to what you see', 'mail-checks', 'Six letters', 'Choose a letter, and see how the three checks turn out, one after the other.');
  v('ssh-files', 'Tunnels', 'ssh-ways', 'Three tunnels and a jump', 'Follow the packets, and see who can read what.');
  v('clocks', 'Every clock drifts', 'station-clocks-3d', 'The station clocks', 'One good clock, many followers, and one that lies.');
  v('clocks', 'NTP and its strata', 'four-times', 'Four times, one result', 'Move the clock and the way. When does the calculation go wrong?');
  v('voice-video', 'Late is as bad as lost', 'call-tuner', 'Tune a call', 'Change the line and the buffer, and see which packets come in time.');
  v('voice-video', 'One stream for many', 'one-for-many', 'One film, many screens', 'Compare three ways, and count the copies on each cable.');
  // Chapter 20
  v('attack-surface', 'What you don\'t know, you can\'t protect', 'house-doors-3d', 'A house with many doors', 'Walk around the house once, as a stranger would.');
  v('access-lists', 'A list, read from the top', 'rule-bench', 'The rule bench', 'Choose a packet and watch it going down the list. Then swap two rules.');
  v('stateful-firewalls', 'The gatekeeper with a notebook', 'gatehouse-3d', 'The gatehouse', 'See the notebook at work, then what happens without it.');
  v('stateful-firewalls', 'Zones and "default deny"', 'conn-table', 'Read the notebook', 'Press the buttons, and see which entry appears, and what gets through because of it.');
  v('local-attacks', 'Behind the firewall, everybody trusts everybody', 'liar-3d', 'The liar on the cable', 'Three tricks, and what the switch can do about them.');
  v('zero-trust', 'One hall or many rooms', 'rooms-3d', 'Rooms, not one hall', 'The same break-in, in three buildings.');
  v('zero-trust', 'Zero trust: never trust, always verify', 'zt-gate', 'Would you open the door?', 'Put a request together and see what the gateway decides.');
  v('who-may-connect', 'A login before the first packet', 'dot1x-talk', 'From the cable to the network', 'Follow a login step by step, once with success, and in three other cases.');
  v('ddos', 'Too much of everything', 'flood-3d', 'The flood on the line', 'See where the line gets full, and where you have to stand to stop it.');
  v('ddos', 'Amplification: small question, large answer', 'amp-calc', 'A small question with big consequences', 'Choose a service and see what becomes of the attacker\'s 10 Mbit/s.');
  v('watching', 'Nobody blocks everything', 'watch-sources', 'Four ways of watching', 'What each one sees, and what it misses.');
  v('fix-rules', 'First ask, then change', 'rule-triage', 'Who has blocked it?', 'From the complaint to the rule, in seven questions.');
  // Chapter 21
  v('tunnels', 'Two offices, one provider between them', 'covered-track-3d', 'The covered track', 'A wagon on a wagon. Four journeys from the office to the shop.');
  v('tunnels', 'What it costs', 'overhead-calc', 'How much fits in?', 'Choose a kind of tunnel and a payload, and see what is left of 1500 bytes.');
  v('ipsec', 'The old standard that everybody speaks', 'ike-talk', 'Four messages, then a tunnel', 'Follow the two routers, once with success and in three other cases.');
  v('ipsec', 'What ESP does to a packet', 'esp-anatomy', 'Open the locked packet', 'Click on the parts, and switch between tunnel mode and transport mode.');
  v('wireguard', 'The one line that everybody gets wrong', 'allowed-ips', 'Who may send what?', 'Choose a packet, and see which key it is locked with, or why it is thrown away.');
  v('wireguard', 'It keeps quiet', 'wg-talk', 'One question, one answer, done', 'The handshake, the data, and the silence in between.');
  v('remote-access', 'Which packets go through the tunnel?', 'hotel-view', 'Who sees what?', 'Cleo is in a hotel. Choose her way out, and see what each one on the way learns.');
  v('remote-access', 'Four ways to work from afar', 'remote-ways', 'Which one fits?', 'The four common ways, and three questions that lead you to one.');
  v('fix-vpn', 'Two different illnesses', 'vpn-triage', 'Why does nothing get through?', 'Two paths, one for each illness.');
  // Chapter 22
  v('office-design', 'From a cupboard to a building', 'office-plan', 'Pull the plug', 'Break something in three plans, and see who still works.');
  v('data-centres', 'Spine and leaf', 'spine-hall-3d', 'The spine hall', 'Four journeys through the hall: equal ways, a failure, growth, and an elephant.');
  v('data-centres', 'Growing, and the arithmetic', 'fabric-calc', 'Build a fabric', 'Choose ports and spines, and see how many servers fit and how tight it gets.');
  v('overlays', 'VXLAN: a whole Ethernet frame in a UDP packet', 'vxlan-onion', 'Open the packet', 'Two sets of addresses. Click on the layers from the outside in.');
  v('overlays', 'Who sits where?', 'evpn-talk', 'Who tells whom', 'Flooding, EVPN, and a virtual machine that moves house.');
  v('connecting-sites', 'The old way, and why it no longer fits', 'line-chooser', 'Which line for which program?', 'Choose a program and compare what three lines do to it.');
  v('quality-of-service', 'The bottleneck', 'express-lane-3d', 'The express lane', 'The same junction without rules, with a fast lane, with a limit, and with a narrow bridge behind it.');
  v('quality-of-service', 'Step 3: shape or police', 'shape-police', 'Wait or throw away?', 'The same burst, once shaped and once policed.');
  v('ai-clusters', 'A computer the size of a hall', 'in-step-3d', 'A thousand in step', 'One round of all-reduce, a slow cable, a full switch, and two ways out.');
  v('ai-clusters', 'Ethernet without loss', 'two-brakes', 'Two brakes', 'Several senders, one receiver. Move the marks and see what the queue does.');
  // Chapter 23
  v('linux-networking', 'The switch in the workshop is broken', 'linux-roles', 'One box, five jobs', 'The hardware stays the same. Choose a job and see what a packet meets, and which commands make it.');
  v('linux-networking', 'One command for everything: ip', 'ip-words', 'The words of ip', 'Old and new, side by side.');
  v('network-namespaces', 'A computer with walls', 'linux-rooms-3d', 'Rooms and cables', 'Two rooms, a cable between them, then a switch for many rooms. And what is missing when one of them can\'t get out.');
  v('network-namespaces', 'What "docker run" does', 'docker-by-hand', 'docker run, by hand', 'Go step by step: the command behind each one, and what is still missing until then.');
  v('kernel-path', 'A packet disappears', 'hook-walk', 'Follow the packet', 'Choose a journey and move the packet from station to station.');
  v('kernel-path', 'eBPF: your own program in the kernel', 'ebpf-road', 'From an idea to the kernel', 'What happens to a small program before it may look at packets.');
  v('under-the-cloud', 'Rented rails', 'rented-railway-3d', 'The rented railway', 'Two customers with the same addresses in one hall. Follow a wagon, and see what happens when somebody calls out to everybody.');
  v('under-the-cloud', 'Who is where? Nobody asks, everybody is told', 'cloud-calls', 'Calling and being told', 'The same ping, once in the office and once in the cloud.');
  v('mobile-networks', 'Dan is on the train', 'mast-to-mast-3d', 'From mast to mast', 'A journey through the cells, a gap in the network, and a phone abroad.');
  v('mobile-networks', 'Cells', 'band-chooser', 'Far or fast?', 'Three groups of frequencies, one city, one village, one stadium.');
  v('satellite-networks', 'A boat outside the harbour', 'sky-line-3d', 'The line in the sky', 'Once very high, once very low, and what happens when the satellite sets.');
  v('satellite-networks', 'Physics decides', 'orbit-calc', 'How long is the way?', 'Move the satellite up and down. The numbers follow from the speed of light alone.');
  // Chapter 24
  v('network-records', 'The day Tom is on holiday', 'three-records', 'What has to be written down', 'Three records answer nearly every question on a bad day.');
  v('network-records', 'The address plan', 'address-planner', 'Find the next free network', 'Give out networks until the block is full. The planner takes the first place that fits.');
  v('monitoring', 'Who notices first?', 'four-sources', 'Four ways to know', 'Choose a question. Which source has the answer?');
  v('monitoring', 'Syslog: the diary of the devices', 'severity-ladder', 'From 0 to 7', 'Set the level. Which messages are still sent?');
  v('safe-changes', 'Friday, ten to five', 'change-steps', 'Before, during, after', 'What you do before pressing Enter decides how the evening ends.');
  v('safe-changes', 'Sawing off the branch you sit on', 'parachute', 'The parachute', 'You are logged in from far away, and the line that you type is wrong. What happens then?');
  v('python-automation', 'The twelfth switch', 'by-hand', 'By hand or by program?', 'Move the sliders. When does the program pay off?');
  v('python-automation', 'Data here, form there', 'template-machine', 'The template machine', 'The table on top, the form in the middle, and the configuration comes out at the bottom. Change the table.');
  v('ansible-networks', 'Commands or states?', 'desired-state', 'Describe, compare, change', 'Break something by hand, then let the playbook run. And then once more.');
  v('ansible-networks', 'The network in Git', 'network-as-code', 'The way of a change', 'From the idea to the switch, and what can stop it on the way.');
  v('restconf', 'YANG: the plan of a tree', 'yang-tree', 'Walk through the tree', 'Tap on a branch. The address, the data and the old command change along with it.');
  v('restconf', 'RESTCONF: the device as a website', 'rest-methods', 'Five methods', 'What each of them does with a port, and what the device answers.');
  v('restconf', 'NETCONF: the careful one', 'three-messengers', 'One change, three messengers', 'The same description for the same port.');
  v('sdn-controllers', 'One tower for all', 'one-tower-3d', 'One tower, many signals', 'Three scenes: everybody thinks alone, one thinks for all, and what happens when the tower fails.');
  v('sdn-controllers', 'North and south', 'flow-table', 'OpenFlow in small', 'You are the controller. Write rules into the switch, and see what it does with the packets.');
  v('sdn-controllers', 'North and south', 'sdn-kinds', 'Where you will meet it', 'Four kinds that are sold today.');
  v('ai-network-ops', 'What it is good at', 'good-question', 'A question it can answer', 'Switch the parts on and off, and see how the answer changes.');
  v('ai-network-ops', 'From adviser to agent', 'agent-rights', 'How long is the lead?', 'Choose what the agent may do. Then see what happens on a bad day.');
  // Chapter 25
  v('troubleshooting-method', '"Have you tried restarting it?"', 'method-sheet', 'The method on one page', 'Seven steps, from the call to the entry in the diary.');
  v('troubleshooting-method', 'Three ways to search', 'halve-it', 'Search in halves', 'Sixteen stations, one of them is broken. Tap on a station: do packets still arrive there?');
  v('troubleshooting-toolbox', 'One tool, one question', 'tool-questions', 'Which tool answers what?', 'The questions from the bottom to the top, and how a good answer looks.');
  v('troubleshooting-toolbox', 'One tool, one question', 'right-tool', 'Right tool first', 'Six complaints. Choose the first tool, and see what it tells you.');
  v('troubleshooting-toolbox', 'mtr: the way, with numbers', 'mtr-reader', 'Reading an mtr report', 'Four reports. Is there a problem, and where?');
  v('troubleshooting-slow', 'The most difficult of all complaints', 'slow-causes', 'Four causes, four signs', 'Change one cause at a time, and see what the measuring tools show.');
  v('troubleshooting-now-and-then', '"It\'s working again"', 'fault-diary', 'What fits the rhythm?', 'Four events of a day. Choose a complaint and find the one that always happens at the same time.');
  v('troubleshooting-now-and-then', 'A trap that runs by itself', 'capture-ring', 'How far back?', 'A ring buffer holds only so much. Will it still contain the fault when somebody calls you?');
  v('not-the-network', '"It must be the network"', 'evidence-board', 'Who did it?', 'Four cases with their evidence. Whom do you suspect?');
  v('not-the-network', 'Three questions that settle nearly every case', 'receipt-3d', 'Question, receipt, answer', 'Three scenes, the same waiting time. Only the capture shows who is to blame.');
  v('not-the-network', 'Hand it over so that it isn\'t sent back', 'good-report', 'A report that helps', 'Six lines. If one is missing, a question comes back.');
  v('fix-everything', 'The night before you begin', 'oncall-card', 'The card for your wallet', 'What professionals look at first, when it is 3 am and the telephone rings.');
  // Chapter 26
  v('capstone-office', 'The job', 'capstone-tour-3d', 'Five jobs, one railway', 'A look ahead at the five projects of this chapter.');
  v('capstone-office', 'The plan first', 'new-office-plan', 'The plan on the wall', 'Everything you need for the three stages. Come back here whenever you are unsure.');
  v('capstone-sites', 'The job', 'sites-map', 'Three sites, four ways', 'Cut a line, and see how packets go then.');
  v('capstone-shop', 'The job', 'shop-parts', 'What happens if it breaks?', 'Tap on a part to make it fail, and see whether the shop survives. First with the simple version, then with the finished one.');
  v('capstone-lockdown', 'The job', 'four-rings', 'Four rings around the accounts', 'The same attack from four starting points. Which ring stops it?');
  v('capstone-tool', 'The job', 'tool-loop', 'Plan, check, repair', 'The tool at work. Change something at the switch, and let it find out.');
  // Chapter 27
  v('network-concept-questions', 'The most famous question of all', 'one-click-3d', 'One click, the whole course', 'The famous question as a journey. Each step names the chapter that explains it.');
  v('network-concept-questions', 'The most famous question of all', 'network-question-deck', 'The question deck', 'Twenty questions that come up again and again. Aloud, against the clock.');
  v('network-troubleshooting-interviews', 'How it works', 'network-interview-room', 'The interview room', 'Three conversations. After each answer, you see how it goes down.');
  v('network-design-interviews', 'Ask first', 'design-office-page', 'The answer on one page: an office', '300 people, two floors, a line to the outside.');
  v('network-design-interviews', 'Ask first', 'design-dc-page', 'The answer on one page: a data centre', '40 racks, much traffic between the servers.');
  v('network-design-interviews', 'Ask first', 'design-global-page', 'The answer on one page: a service for the world', 'One name, five continents, and one of them fails.');
  v('network-certifications', 'Is it worth it?', 'network-exam-map', 'Which chapter for which exam?', 'The two best-known exams, their weights, and where this course helps.');
  v('network-review', 'The whole course in twelve sentences', 'network-gap-finder', 'The gap finder', 'Rate yourself honestly, and get a list with links.');
})();

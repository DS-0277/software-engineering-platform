/* Chapter 9: DHCP, NAT and ICMP. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };

  HARBOUR.steps('relay-steps', { tabs: [
    { tab: 'With a relay', intro: 'Ben is in network 20. The server is in network 10.0.0.0.', cols: ['Ben', 'Router', 'DHCP server'], steps: [
      ['Ben', 'Router', 'Discover, to everybody', 'From 0.0.0.0 to 255.255.255.255. The router hears it, because it is in the same network.'], ['Router', 'DHCP server', 'Discover, relay agent: 192.168.20.1', 'Now a normal packet with a target. The router has added its address.'],
      ['DHCP server', 'Router', 'Offer: 192.168.20.100', 'The server has found the pool that fits to 192.168.20.1.'], ['Router', 'Ben', 'Offer: 192.168.20.100', 'The router passes it on into Ben\'s network. Request and ACK go the same way.']] },
    { tab: 'Without one', intro: 'Nobody has set ip helper-address.', cols: ['Ben', 'Router', 'DHCP server'], steps: [
      ['Ben', 'Router', 'Discover, to everybody', 'The router hears it, but it doesn\'t pass broadcasts on.', 'bad'], ['Ben', 'Router', 'Discover, again and again', 'After about a minute, Ben\'s computer gives up and takes 169.254.33.7.', 'bad']] },
    { tab: 'No pool', intro: 'The relay is set. But network 20 is new, and nobody has told the server.', cols: ['Ben', 'Router', 'DHCP server'], steps: [
      ['Ben', 'Router', 'Discover, to everybody', 'As before.'], ['Router', 'DHCP server', 'Discover, relay agent: 192.168.20.1', 'It arrives.'], ['DHCP server', 'DHCP server', 'No pool for 192.168.20.0', 'The server stays silent. For Ben, it looks exactly like a missing relay. Only the log of the server or a capture shows the difference.', 'bad']] }
  ] });

  KT3D.lab('relabel-desk-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -4, 2.1, 'persimmon', 'Anna, .10.10', ['Anna\'s laptop', '192.168.10.10, a private address']), ben: R.at('t_laptop', -4, -0.4, 'plum', 'Ben, .10.11', ['Ben\'s computer', '192.168.10.11, a private address'], { s: 0.88 }), box: R.at('t_sigbox', -0.2, 0.4, 'teal', 'router, 203.0.113.2', ['The router', 'One public address for the whole office']), book: R.at('t_book', -0.4, 3, 'mustard', 'table: empty', ['The translation table', 'Without a line here, nobody gets in.'], { s: 1.15 }), web: R.at('t_server', 4, 0.8, 'lake', 'web server', ['The web server', 'It only ever sees 203.0.113.2.'])
  }, R.line({ a: [-4, 2.1], b: [-4, -0.4], r: [-0.2, 0.4], w: [4, 0.8] }, [['a', 'r', 'persimmon'], ['b', 'r', 'plum'], ['r', 'w', 'teal']]), R.train('w', { x: -2.6, z: 2.5, vis: 0 })), scenes: [
    { tab: 'Out and back', start: ['Anna opens a web page', 'Her address is private. The web server couldn\'t answer it.'], steps: [
      { t: 'Off to the router', p: 'Sender: 192.168.10.10, port 50123.', do: R.go('w', { x: -1.9, z: 2.3 }, { W: { vis: 1 }, P: { vis: 1, tag: 'from .10.10 : 50123', tone: 'persimmon' }, L: { vis: 1 } }) },
      { t: 'A new label', p: 'The router puts its own address on it and writes down who it belongs to.', do: Object.assign({ box: { idle: 'glow' }, book: { tag: '50123 = Anna', tone: 'mustard', idle: 'glow' } }, R.go('w', { x: 1.6, z: 1.9 }, { P: { tag: 'from 203.0.113.2 : 50123', tone: 'teal' } })) },
      { t: 'The answer', p: 'The web server answers the router. It knows nothing about Anna.', do: Object.assign({ box: { idle: '' }, book: { idle: '' }, web: { idle: 'glow' } }, R.go('w', { x: 1.7, z: 1.9 }, { W: { tint: 'lake' }, P: { tag: 'to 203.0.113.2 : 50123', tone: 'lake' } })) },
      { t: 'Look it up', p: 'Port 50123? That is Anna. The label is changed back.', do: Object.assign({ web: { idle: '' }, book: { idle: 'glow' }, anna: { idle: 'glow' } }, R.go('w', { x: -2.3, z: 2.4 }, { P: { tag: 'to .10.10 : 50123', tone: 'persimmon' } })) }
    ] },
    { tab: 'Two with the same port', set: { book: { tag: '50123 = Anna' } }, start: ['Ben happens to use port 50123 too', 'That is no mistake. Every computer chooses its ports on its own.'], steps: [
      { t: 'The same number twice', p: 'Port 50123 is already taken outside.', do: R.go('w', { x: -2, z: 1.2 }, { W: { vis: 1, tint: 'plum' }, P: { vis: 1, tag: 'from .10.11 : 50123', tone: 'plum' }, L: { vis: 1 } }) },
      { t: 'Another number outside', p: 'So the router takes 1024 for Ben and writes that down as well.', do: Object.assign({ book: { tag: '50123 = Anna, 1024 = Ben', tone: 'mustard', idle: 'glow' } }, R.go('w', { x: 1.7, z: 1.9 }, { P: { tag: 'from 203.0.113.2 : 1024', tone: 'teal' } })) }
    ] },
    { tab: 'Uninvited', set: { web: { tag: 'somebody', tint: 'dark' } }, start: ['Somebody on the internet knocks', 'They want to go to the camera in the office.'], steps: [
      { t: 'Port 8080, please', p: 'The packet reaches the router.', do: R.go('w', { x: 1.6, z: 1.9 }, { W: { vis: 1, tint: 'dark' }, P: { vis: 1, tag: 'to 203.0.113.2 : 8080', tone: 'dark' }, L: { vis: 1 } }) },
      { t: 'No line in the table', p: 'Nobody inside has asked for this.', do: { book: { idle: 'shake', tag: '8080 = ?', tone: 'red' }, wP: { tag: 'for whom?', tone: 'red' } }, pop: ['red', 'Flow broken: no translation', 'The router doesn\'t know who is meant and throws the packet away. If it is wanted, you need a fixed line: port forwarding.', 'next', 'Add a fixed line'] },
      { t: 'With port forwarding', p: '8080 outside always belongs to Ben\'s computer, port 80. From now on, everybody gets in there, so it has to be well looked after.', do: Object.assign({ book: { idle: '', tag: '8080 = Ben : 80, fixed', tone: 'moss' }, ben: { idle: 'glow' } }, R.go('w', { x: -2.4, z: 1.2 }, { P: { tag: 'to .10.11 : 80', tone: 'plum' } })) }
    ] }
  ] });

  KTINFO.sheet('nat-ways', { title: 'Four ways to each other', sub: 'Both sides are behind a router with NAT.', c: 'plum', blocks: [
    { cards: [
      { op: 'IPv6', title: 'Directly', text: 'Both have real addresses. Only the firewalls have to agree. The best way, if both have it.', c: 'moss' },
      { op: 'Port forwarding', title: 'A fixed door', text: 'One side opens a port in its router. Good for servers. Needs a public address of its own.', c: 'teal' },
      { op: 'Hole punching', title: 'Both at once', text: 'STUN tells everybody their public address. Then both send. Good for calls and games. Fails with strict routers.', c: 'mustard' },
      { op: 'TURN', title: 'With a helper', text: 'A server on the internet passes everything on. Always works. Costs money and time on the way.', c: 'persimmon' }
    ], n: 2 },
    { title: 'What an app does during a call', path: [
      ['Collect addresses', 'my own, the one from STUN, the one from TURN', '', 'teal'], ['Swap them', 'over the server of the app', '', 'mustard'], ['Try all pairs', 'both sides at the same time', '', 'persimmon'], ['Take the best one', 'directly if possible, otherwise the relay', '', 'moss']
    ] },
    { note: 'This method is called ICE. Every video call in the browser uses it (WebRTC).' }
  ] });

  HARBOUR.steps('trace-steps', { tabs: [
    { tab: 'All answer', intro: 'Anna traces the way to the server. Each packet gets a little further.', cols: ['Anna', 'R1', 'R2', 'Server'], steps: [
      ['Anna', 'R1', 'TTL 1', 'R1 lowers it to 0 and throws the packet away.'], ['R1', 'Anna', 'Time exceeded', 'Line 1: that was R1, 1 ms.'], ['Anna', 'R2', 'TTL 2', 'R1 passes it on with TTL 1. At R2, it ends.'], ['R2', 'Anna', 'Time exceeded', 'Line 2: that was R2, 5 ms.'], ['Anna', 'Server', 'TTL 3', 'This one arrives.'], ['Server', 'Anna', 'Port unreachable', 'Line 3: the target itself. Traceroute deliberately uses a port on which nobody listens. This answer means: I\'m there.']] },
    { tab: 'One keeps silent', intro: 'R2 is set not to answer such questions.', cols: ['Anna', 'R1', 'R2', 'Server'], steps: [
      ['Anna', 'R1', 'TTL 1', 'As before.'], ['R1', 'Anna', 'Time exceeded', 'Line 1: R1.'], ['Anna', 'R2', 'TTL 2', 'R2 throws the packet away and says nothing.'], ['Anna', 'Anna', '* * *', 'Three tries, three stars.'], ['Anna', 'Server', 'TTL 3', 'R2 passes this one on without any problem.'], ['Server', 'Anna', 'Port unreachable', 'Line 3 is there. So the stars in line 2 don\'t matter.']] },
    { tab: 'It really ends', intro: 'The cable between R2 and the server is broken.', cols: ['Anna', 'R1', 'R2', 'Server'], steps: [
      ['Anna', 'R1', 'TTL 1', 'As before.'], ['R1', 'Anna', 'Time exceeded', 'Line 1: R1.'], ['Anna', 'R2', 'TTL 2', 'As before.'], ['R2', 'Anna', 'Time exceeded', 'Line 2: R2.'], ['Anna', 'R2', 'TTL 3', 'R2 looks for the server and finds nobody.', 'bad'], ['R2', 'Anna', 'Host unreachable (!H)', 'The message comes from R2. So that is where you look.', 'bad']] }
  ] });

  KT3D.lab('low-tunnel-3d', { set: 'layout', view: V, actors: Object.assign({
    web: R.at('t_server', -4, 1.4, 'lake', 'web server', ['The web server', 'It sends the price list in pieces of 1500 bytes.']), gate: R.at('t_gate', -1.6, 0.6, 'moss', 'firewall', null, { s: 0.85 }), tun: R.at('t_tunnel', 1.4, 0.8, 'clay', 'tunnel, 1400 bytes', ['A VPN tunnel', 'Every packet gets a wrapper here. So less room is left.'], { s: 1.05 }), anna: R.at('t_laptop', 4.1, 1.7, 'persimmon', 'Anna'), msg: R.at('t_flag', 1, 2.6, 'mustard', 'too big, 1400!', null, { vis: 0, s: 0.95 })
  }, R.line({ a: [-4, 1.4], g: [-1.6, 0.6], t: [1.4, 0.8], b: [4.1, 1.7] }, [['a', 'g'], ['g', 't'], ['t', 'b']]), R.train('w', { x: -2.9, z: 2.3, vis: 0 })), scenes: [
    { tab: 'As it should be', start: ['The price list', '1500 bytes in a wagon, but the tunnel only takes 1400.'], steps: [
      { t: 'It doesn\'t fit', p: 'On the wagon it says: do not cut. So the router at the tunnel throws it away.', do: R.go('w', { x: 0.1, z: 2.2 }, { W: { vis: 1 }, P: { vis: 1, tag: '1500 bytes', tone: 'mustard', s: 1.25 }, L: { vis: 0 } }) },
      { t: 'A message goes back', p: 'An ICMP message: too big, 1400 at most.', do: { msg: { vis: 1, x: -1.4, z: 2.7 }, w: { vis: 0 }, wP: { vis: 0 } } },
      { t: 'Smaller wagons', p: 'The server has understood. From now on, everything for Anna goes in pieces of 1400.', do: Object.assign({ msg: { vis: 0 }, web: { idle: 'glow' }, anna: { idle: 'glow', tag: 'Anna, all there' } }, R.go('w', { x: 3, z: 2.6 }, { W: { vis: 1 }, P: { vis: 1, tag: '1400 bytes', tone: 'moss', s: 0.95 } })) }
    ] },
    { tab: 'ICMP blocked', set: { gate: { tag: 'firewall: no ICMP', tone: 'red' } }, start: ['A strict firewall', 'Somebody has forbidden all ICMP messages.'], steps: [
      { t: 'It doesn\'t fit', p: 'As before.', do: R.go('w', { x: 0.1, z: 2.2 }, { W: { vis: 1 }, P: { vis: 1, tag: '1500 bytes', tone: 'mustard', s: 1.25 }, L: { vis: 0 } }) },
      { t: 'The message gets stuck', p: 'The firewall throws it away. The server learns nothing.', do: { msg: { vis: 1, x: -0.4, z: 2.5, tag: 'blocked', tone: 'red' }, gate: { idle: 'shake' }, w: { vis: 0 }, wP: { vis: 0 } } },
      { t: 'The same again', p: 'It only notices that nothing arrives. So it sends the same big wagon again. And again.', do: Object.assign({ msg: { vis: 0 }, gate: { idle: '' }, anna: { idle: 'shake', tag: 'Anna, still waiting', tone: 'red' } }, R.go('w', { x: 0.1, z: 2.2 }, { W: { vis: 1 }, P: { vis: 1, tag: '1500 bytes', tone: 'red' } })), pop: ['red', 'Flow broken: a black hole', 'The connection stands, short pages open, long ones hang for ever. Let the message "packet too big" through.', 'close', 'I see'] }
    ] },
    { tab: 'Smaller from the start', set: { gate: { tag: 'firewall: no ICMP' }, tun: { tag: 'tunnel, MSS 1360' } }, start: ['Agree beforehand', 'At the start of a TCP connection, each side says how large the pieces may be.'], steps: [
      { t: 'The router joins in', p: 'It changes this number to 1360 as the greeting passes through.', do: { tun: { idle: 'glow' }, msg: { vis: 1, x: -1.4, z: 2.7, tag: 'at most 1360, please', tone: 'moss' } } },
      { t: 'It fits at once', p: '1360 bytes of data plus 40 bytes of headers are 1400.', do: Object.assign({ tun: { idle: '' }, msg: { vis: 0 }, anna: { idle: 'glow' } }, R.go('w', { x: 3, z: 2.6 }, { W: { vis: 1 }, P: { vis: 1, tag: '1400 bytes', tone: 'moss', s: 0.95 }, L: { vis: 0 } })) }
    ] }
  ] });

  KTINFO.sheet('internet-triage', { title: 'Five steps to the outside', sub: 'Stop at the first "no". That is where the fault is.', c: 'persimmon', blocks: [
    { path: [
      ['Do I have a sensible address?', '`ip addr`, `ipconfig`', '169.254 or none: cable, VLAN, DHCP server, relay, free addresses', 'teal'],
      ['Does the gateway answer?', '`ip route`, then `ping`', 'Wrong gateway: DHCP option, or a second DHCP server', 'moss'],
      ['Does an outside address answer?', '`ping 198.51.100.80`', 'Router: default route, NAT inside and outside, the list for NAT', 'mustard'],
      ['Can I find a name?', '`dig shop.example`', 'Wrong or dead name server', 'persimmon'],
      ['Does something big work too?', '`ping -M do -s 1472`', 'MTU: a tunnel, and ICMP blocked', 'plum']
    ] },
    { title: 'Who has the problem?', table: [['One computer', 'Its own settings'], ['A whole network', 'DHCP pool, relay, NAT list'], ['Everybody', 'Router, provider'], ['Changes from day to day', 'A second DHCP server, or an address used twice']], head: ['Who', 'Look here first'] },
    { note: 'Test from the router as well. If the router gets out and the computers don\'t, think of NAT.' }
  ] });
})();

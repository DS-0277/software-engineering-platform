/* Chapter 1: what a network is. */
(function () {
  'use strict';
  var R = RAILWAY;
  KT3D.lab('journey-3d', {
    set: 'layout', view: { dist: 12.6, pitch: 0.55, y: 1, z: 0.8 },
    actors: Object.assign(
      R.line({ pa: [-4.6, 1.5], ps: [-1.9, 1.5], pr: [1.1, 1.5], pw: [4.6, 1.5], pn: [1.1, 3.6] }, [['pa', 'ps'], ['ps', 'pr'], ['pr', 'pw'], ['pr', 'pn']]),
      R.train('w', { x: -4.6, z: 1.5, vis: 0 }), {
        anna: ['t_laptop', { x: -4.8, z: -0.1, tint: 'persimmon', tag: 'Anna\'s laptop', tone: 'persimmon', info: ['Anna\'s laptop', 'Address 192.168.1.10. The programs that want to talk live here, at the edge of the network.'] }],
        yard: ['t_yard', { x: -1.9, z: 0, tint: 'teal', tag: 'switch', tone: 'teal', info: ['A switch', 'A station yard with a bay for every cable. It reads only the wagon\'s plate, the MAC address.'] }],
        box: ['t_sigbox', { x: 1.1, z: 0, tint: 'mustard', tag: 'router', tone: 'mustard', info: ['A router', 'A signal box where lines meet. It reads the label on the crate, the IP address, and picks a line.'] }],
        web: ['t_server', { x: 4.7, z: -0.1, tint: 'lake', tag: 'web server', tone: 'lake', info: ['The web server', 'Address 203.0.113.80, in another network far away.'] }],
        cone: ['t_cone', { x: 1.1, z: 3.4, s: 1.1, tint: 'persimmon', vis: 0 }]
      }),
    scenes: [
      { tab: 'It arrives', start: ['A letter to a web server', 'Anna\'s browser wants a page. Press Next and follow the letter over the railway.'], steps: [
        { t: 'The program writes a message', p: 'The browser asks for a page: <code>GET /menu</code>. That is the letter.', do: { wL: { vis: 1, tag: 'GET /menu' } } },
        { t: 'It is packed into a packet', p: 'The crate gets a label with two <b>IP addresses</b>: from 192.168.1.10, to 203.0.113.80. This label stays the same for the whole journey.', do: { wP: { vis: 1, tag: 'to 203.0.113.80', tone: 'teal' }, wL: { tag: '' } } },
        { t: 'A wagon for the first link', p: 'The crate rides in a <b>frame</b>. The plate on the wagon names only the next stop: the router.', do: { w: { vis: 1 }, wP: { tag: 'next stop: router', tone: 'mustard' } } },
        { t: 'The switch reads the plate', p: 'It knows which bay leads to the router and sends the wagon there. It never opens the crate.', do: R.go('w', { x: -1.9 }, {}) },
        { t: 'The router reads the crate', p: 'The wagon has arrived, so it has done its job. The router looks at the address on the crate and picks a line.', do: R.go('w', { x: 1.1 }, { P: { tag: 'to 203.0.113.80', tone: 'teal' } }) },
        { t: 'A new wagon', p: 'Same crate, new wagon. This happens at <b>every</b> router on the way.', do: { w: { tint: 'rose' }, wP: { hop: 0.7 }, wL: { hop: 0.7 }, box: { idle: 'glow' } } },
        { t: 'Delivered', p: 'The server opens the crate, reads the letter and answers. The answer makes the same journey the other way.', do: Object.assign(R.go('w', { x: 4.6 }, { P: { tag: '' }, L: { tag: 'GET /menu' } }), { box: { idle: '' }, web: { idle: 'glow' } }) }
      ] },
      { tab: 'It gets lost', set: { w: { vis: 1 }, wP: { vis: 1, tag: 'to 198.51.100.7', tone: 'teal' }, wL: { vis: 1 } }, start: ['An address nobody knows', 'This crate has another address on its label. Everything else is the same.'], steps: [
        { t: 'The first part works', p: 'The switch only needs the plate, so the wagon rolls on to the router.', do: R.go('w', { x: 1.1 }, {}) },
        { t: 'No line for this address', p: 'The router looks in its list and finds nothing that fits.', do: { box: { idle: 'shake' }, cone: { vis: 1 }, w: { idle: 'shake' }, wP: { idle: 'shake' }, wL: { idle: 'shake' } }, pop: ['red', 'Flow broken: no route to host', 'The router has no line that leads to 198.51.100.7, so it drops the packet. It does not keep it for later.', 2, 'Teach the router'] },
        { t: 'The packet is gone', p: 'The router sends a short note back to Anna: <i>destination unreachable</i>. Networks may lose packets, and programs must live with that.', do: { w: { vis: 0, idle: '' }, wP: { vis: 0, idle: '', tag: '' }, wL: { x: -4.6, z: 1.5, y: 0.3, hop: 1.5, idle: '', tint: 'red', tag: 'unreachable', tone: 'red' }, box: { idle: '' } } }
      ] },
      { tab: 'With a route', set: { w: { vis: 1 }, wP: { vis: 1, tag: 'to 198.51.100.7', tone: 'teal' }, wL: { vis: 1 } }, start: ['Teach the router', 'One new line in the router\'s list: 198.51.100.0/24 goes down the front track.'], steps: [
        { t: 'To the router', p: 'As before.', do: R.go('w', { x: 1.1 }, {}) },
        { t: 'Now a line fits', p: 'The address is in 198.51.100.0/24, so the crate gets a wagon on the front track.', do: { w: { tint: 'rose', ry: 1.5708 }, wP: { hop: 0.6, ry: 1.5708 }, wL: { hop: 0.6, ry: 1.5708 }, box: { idle: 'glow' } } },
        { t: 'And away', p: 'The router needs no map of the whole world. It only needs to know the next stop.', do: Object.assign(R.go('w', { z: 3.4 }, {}), { box: { idle: '' } }) }
      ] }
    ]
  });
})();

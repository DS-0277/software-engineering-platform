/* Chapter 1: what a network is. */
(function () {
  'use strict';
  var R = RAILWAY;
  KT3D.lab('first-track-3d', {
    set: 'layout', view: { dist: 12.2, pitch: 0.52, y: 0.9, z: 0.7 },
    actors: Object.assign(R.line({ pa: [-4.2, 1.2], pb: [4.2, 1.2], pm: [0, 1.2], pc: [0, 3.6] }, [['pa', 'pm'], ['pm', 'pb'], ['pm', 'pc']]), {
      track_pm_pc: ['rails', { a: 'pm', b: 'pc', vis: 0 }],
      anna: R.at('t_laptop', -4.4, -0.3, 'persimmon', 'Anna', ['Anna\'s computer', 'It stands in the shop at the front.']),
      ben: R.at('t_laptop', 4.4, -0.3, 'teal', 'Ben', ['Ben\'s computer', 'It stands in the workshop at the back.']),
      cleo: R.at('t_laptop', 1.7, 3.2, 'plum', 'Cleo', ['Cleo\'s computer', 'The third one. Now a cable alone is no longer enough.'], { vis: 0 }),
      yard: R.at('t_yard', 0, -0.2, 'mustard', 'switch', ['A switch', 'A box with many sockets. It looks at every message and sends it to the right cable.'], { vis: 0 }),
      cardA: R.at('t_card', -4.4, 0.7, 'persimmon', 'address: 1', null, { vis: 0, s: 1.2 }), cardB: R.at('t_card', 4.4, 0.7, 'teal', 'address: 2', null, { vis: 0, s: 1.2 }),
      msg: R.at('t_letter', -4.2, 1.2, 'cream', '', ['The message', 'A few bytes. On the cable they are only changes of voltage.'], { y: 0.3, vis: 0, s: 1.2 })
    }),
    scenes: [
      { tab: 'Two and a cable', start: ['Two computers, one cable', 'What does it take until Ben can read a message from Anna?'], steps: [
        { t: 'A link', p: 'Something has to connect them: a cable, a glass fibre or radio. It carries only signals, no meaning.', do: { track_pa_pm: { tint: 'gold' }, track_pm_pb: { tint: 'gold' } } },
        { t: 'Names for both ends', p: 'Each computer needs an <b>address</b>, so that a message can say who it is for and who sent it.', do: { cardA: { vis: 1 }, cardB: { vis: 1 } } },
        { t: 'The same rules', p: 'Both must agree on what the signals mean: where a message starts, where the address stands, how it ends. Such an agreement is a <b>protocol</b>.', do: { msg: { vis: 1, tag: 'to 2, from 1: hello' } } },
        { t: 'Delivered', p: 'Ben\'s computer sees its own address, takes the message and hands it to the right program.', do: { msg: { x: 4.2 }, ben: { idle: 'glow' } } }
      ] },
      { tab: 'No agreement', set: { cardA: { vis: 1 }, cardB: { vis: 1 }, msg: { vis: 1, tag: 'to 2, from 1: hello' } }, start: ['One end speaks another language', 'The cable is fine. But Ben\'s computer follows other rules.'], steps: [
        { t: 'The signal arrives', p: 'Every bit gets through the cable.', do: { msg: { x: 4.2 } } },
        { t: 'Nobody understands it', p: 'Ben\'s computer looks for the address in another place, finds nonsense, and throws the message away.', do: { ben: { idle: 'shake' }, msg: { tint: 'red', idle: 'shake', tag: '?????', tone: 'red' } }, pop: ['red', 'Flow broken: no common protocol', 'A good cable is not enough. Both ends must follow the same rules, down to the last bit.', 0, 'Back to common rules'] }
      ] },
      { tab: 'A third computer', set: { cardA: { vis: 1 }, cardB: { vis: 1 } }, start: ['Cleo wants to join', 'A cable has only two ends. Where should the third computer go?'], steps: [
        { t: 'A cable to everybody?', p: 'Three computers would need three cables, ten would need 45, and a hundred would need 4,950. That does not work.', do: { cleo: { vis: 1, idle: 'bob' } } },
        { t: 'A box in the middle', p: 'Instead every computer gets <b>one</b> cable to a <b>switch</b>.', do: { yard: { vis: 1 }, track_pm_pc: { vis: 1 }, cleo: { idle: '' } } },
        { t: 'Now the address matters', p: 'The switch reads who the message is for and chooses the cable. With two computers the address was politeness. From three on it is needed.', do: { msg: { vis: 1, x: 0, tag: 'to 3' }, yard: { idle: 'glow' } } },
        { t: 'Only Cleo gets it', p: 'Ben notices nothing. You will see how the switch learns this in Chapter 4.', do: { msg: { x: 0.2, z: 3.4 }, yard: { idle: '' }, cleo: { idle: 'glow' } } }
      ] }
    ]
  });

  KT3D.lab('junction-3d', {
    set: 'depotyard', view: { dist: 12.5, pitch: 0.55, y: 0.9, z: 0.6 },
    actors: Object.assign(R.line({ a: [-4.6, -0.6], b: [-4.6, 2.2], j: [-0.6, 0.8], e: [4.6, 0.8] }, [['a', 'j'], ['b', 'j'], ['j', 'e']]), {
      anna: R.at('t_laptop', -5.2, -1.6, 'persimmon', 'Anna: a big photo', null, { s: 0.9 }), ben: R.at('t_phone', -5.4, 3, 'teal', 'Ben: a phone call', null, { s: 0.9 }), box: R.at('t_sigbox', -0.6, -0.8, 'mustard', 'router', ['The router', 'Two lines come in, one line goes out. Whatever cannot leave at once waits here in a queue.']), net: R.at('t_cloud', 5.2, -0.6, 'lake', 'the internet', null, { s: 0.9 }),
      p1: ['t_crate', { x: -4.6, z: -0.6, y: 0.1, tint: 'persimmon', vis: 0 }], p2: ['t_crate', { x: -4.6, z: -0.6, y: 0.1, tint: 'persimmon', vis: 0 }], p3: ['t_crate', { x: -4.6, z: -0.6, y: 0.1, tint: 'persimmon', vis: 0 }], p4: ['t_crate', { x: -4.6, z: -0.6, y: 0.1, tint: 'persimmon', vis: 0 }], q1: ['t_crate', { x: -4.6, z: 2.2, y: 0.1, tint: 'teal', vis: 0 }], q2: ['t_crate', { x: -4.6, z: 2.2, y: 0.1, tint: 'teal', vis: 0 }]
    }),
    scenes: [
      { tab: 'Sharing a line', start: ['One line, two users', 'Anna sends a big photo while Ben is on a call. There is only one line to the internet.'], steps: [
        { t: 'Cut into packets', p: 'The photo leaves as many small packets, not as one long train. So does Ben\'s voice.', do: Object.assign(R.all(['p1', 'p2', 'p3', 'p4'], function (n, i) { return { vis: 1, x: -4.6 + i * 1.05, z: -0.6 + i * 0.36 }; }), { q1: { vis: 1, x: -4.2, z: 2.06 } }) },
        { t: 'In turns', p: 'The router sends whatever arrives first. A small packet of Ben slips in between two packets of the photo.', do: { p4: { x: 3.4, z: 0.8 }, q1: { x: 2.2, z: 0.8 }, p3: { x: 1, z: 0.8 }, p2: { x: -1.6, z: 0.45 }, p1: { x: -2.7, z: 0.07 }, q2: { vis: 1, x: -3.4, z: 1.78 } } },
        { t: 'Nobody owns the line', p: 'When Anna is done, Ben gets all of it. When nobody sends, it is free for others. This is <b>packet switching</b>.', do: { p4: { vis: 0 }, q1: { vis: 0 }, p3: { x: 4.4 }, q2: { x: 3.2, z: 0.8 }, p2: { x: 2, z: 0.8 }, p1: { x: 0.8, z: 0.8 } } }
      ] },
      { tab: 'Like an old phone call', start: ['The line is reserved', 'Old telephone networks kept a line for each call, from end to end.'], steps: [
        { t: 'Ben calls', p: 'The whole line belongs to him until he hangs up.', do: { track_j_e: { tint: 'teal' }, track_b_j: { tint: 'teal' }, q1: { vis: 1, x: 1.4, z: 0.8 } } },
        { t: 'He says nothing for a minute', p: 'The line stands empty. But it is still his.', do: { q1: { vis: 0 } } },
        { t: 'Anna must wait', p: 'She gets nothing, although nobody is using the line.', do: { p1: { vis: 1, x: -1.7, z: 0.42, idle: 'shake' }, box: { idle: 'shake' } }, pop: ['red', 'Flow broken: line is taken', 'Reserving is fair to one and wasteful for all. This is why computer networks send packets.', 0, 'Share it instead'] }
      ] },
      { tab: 'Too much at once', start: ['Rush hour', 'What happens if more comes in than can go out?'], steps: [
        { t: 'A queue grows', p: 'The router keeps packets in its memory for a short time. They arrive late, but they arrive.', do: { p1: { vis: 1, x: 2.4, z: 0.8 }, p2: { vis: 1, x: 0.6, z: 0.8 }, p3: { vis: 1, x: 0.5, z: -0.5, y: 0.1 }, p4: { vis: 1, x: 0.5, z: -0.5, y: 0.7 }, q1: { vis: 1, x: 0.5, z: -0.5, y: 1.3 }, box: { tag: 'router: queue almost full', tone: 'mustard' } } },
        { t: 'The queue is full', p: 'The next packet finds no room, and the router drops it. No message goes back.', do: { q2: { vis: 1, x: 1.8, z: -1.6, y: 0.1, rz: 0.5, tint: 'red', tag: 'dropped', tone: 'red', hop: 1.5 }, box: { tag: 'router: queue full', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: packet lost', 'This is normal. Networks promise to try, not to deliver. Whoever needs every byte must notice the gap and send again.', 0, 'Watch it calm down'] }
      ] }
    ]
  });

  // wrap a message in its layers, or unwrap it
  KTLAB.custom('wrap-lab', function (box) {
    var KIND = {
      web: { name: 'A web page', L: [['Application', 'HTTP', 'GET /tables HTTP/1.1', 'What the program wants to say.', 78], ['Transport', 'TCP', 'from port 51812 to port 443, byte 1 of the message', 'Which program on that computer? And did everything arrive?', 20], ['Internet', 'IP', 'from 192.168.1.10 to 203.0.113.80', 'Which computer, anywhere in the world?', 20], ['Link', 'Ethernet', 'from Anna\'s card to the router\'s card', 'Who takes it over the next cable?', 18]] },
      name: { name: 'A name lookup', L: [['Application', 'DNS', 'What is the address of www.birch.example?', 'A short question to a name server.', 35], ['Transport', 'UDP', 'from port 49231 to port 53', 'Only the port numbers. No promise that it arrives.', 8], ['Internet', 'IP', 'from 192.168.1.10 to 192.168.1.1', 'Which computer, anywhere in the world?', 20], ['Link', 'Wi-Fi', 'from Anna\'s card to the access point', 'The same packet may travel by radio.', 34]] },
      ping: { name: 'A ping', L: [['Application', 'none', '', 'No program data. The question is part of the internet layer.', 0], ['Internet', 'ICMP', 'Are you there? Number 1', 'A small helper protocol of IP.', 64], ['Internet', 'IP', 'from 192.168.1.10 to 192.168.1.11', 'Which computer, anywhere in the world?', 20], ['Link', 'Ethernet', 'from Anna\'s card to Ben\'s card', 'Who takes it over the next cable?', 18]] }
    }, COL = ['#a34a61', '#2f6791', '#146b66', '#8f6207'], k = 'web', n = 0;
    var keys = Object.keys(KIND), seg = KTLAB.seg(keys.map(function (x) { return KIND[x].name; }), function (i) { k = keys[i]; n = 0; draw(); }), out = el('div', { class: 'cn-wrap', 'aria-live': 'polite' }), say = el('p', { class: 'hb-note' }), row = el('div', { class: 'kl-row' });
    var add = el('button', { type: 'button', class: 'btn small run', text: 'Wrap it', onclick: function () { if (n < 3) n++; draw(); } }), off = el('button', { type: 'button', class: 'btn small', text: 'Unwrap it', onclick: function () { if (n) n--; draw(); } }); row.appendChild(add); row.appendChild(off);
    box.appendChild(seg); box.appendChild(out); box.appendChild(row); box.appendChild(say); seg.set(0); draw();
    function draw() {
      var L = KIND[k].L, size = 0, h = ''; for (var i = 0; i <= n; i++) { size += L[i][4]; if (!L[i][4]) continue; h = '<div class="cn-lay" style="--c:' + COL[i] + '"><b>' + L[i][1] + '</b><span>' + esc(L[i][2]) + '</span>' + h + '</div>'; }
      out.innerHTML = h || '<p class="hb-intro">Nothing yet. Press Wrap it.</p>'; add.disabled = n === 3; off.disabled = n === 0;
      say.innerHTML = '<b>' + L[n][0] + ' layer.</b> ' + L[n][3] + ' Size so far: <b>' + size + ' bytes</b>.' + (n === 3 ? ' Ready for the cable. At the other end the same boxes come off in the opposite order: press Unwrap it.' : '');
    }
  });

  HARBOUR.dials('spoil-the-call', {
    intro: 'Change one number at a time and see who suffers.',
    controls: [
      { id: 'bw', label: 'Bandwidth', options: [[1, '1 Mbit/s'], [5, '5 Mbit/s'], [20, '20 Mbit/s'], [100, '100 Mbit/s'], [1000, '1,000 Mbit/s']], value: 100 },
      { id: 'lat', label: 'Latency, there and back', min: 5, max: 600, step: 5, value: 20, unit: ' ms' },
      { id: 'jit', label: 'Jitter', min: 0, max: 100, step: 5, value: 0, unit: ' ms' },
      { id: 'loss', label: 'Loss', options: [[0, 'none'], [0.1, '1 in 1,000'], [1, '1 in 100'], [3, '3 in 100'], [10, '1 in 10']], value: 0 }
    ],
    presets: [['Office fibre', { bw: 1000, lat: 10, jit: 0, loss: 0 }], ['Busy home Wi-Fi', { bw: 20, lat: 40, jit: 60, loss: 1 }], ['High satellite', { bw: 100, lat: 600, jit: 10, loss: 0 }]],
    run: function (v) {
      // one TCP connection: the line, or what loss and delay leave of it (Mathis)
      var tcp = v.loss ? Math.min(v.bw, 1460 * 8 / (v.lat / 1000) * 1.22 / Math.sqrt(v.loss / 100) / 1e6) : v.bw, s = 2000 / tcp, call = v.bw < 3 || v.loss >= 3 || v.jit > 50 ? 'bad' : v.lat > 300 || v.jit > 25 || v.loss >= 1 ? 'meh' : 'good', game = v.lat > 150 || v.jit > 40 || v.loss >= 3 ? 'bad' : v.lat > 70 || v.loss >= 1 ? 'meh' : 'good', page = (v.lat * 6 + 2 * 8 / tcp * 1000) / 1000;
      var W = { good: 'Good.', meh: 'Usable, but annoying.', bad: 'Bad.' }, why = v.bw < 3 ? 'The picture does not fit through the line.' : v.loss >= 3 ? 'Pieces of sound and picture are missing.' : v.jit > 50 ? 'Packets come too late to be played.' : v.lat > 300 ? 'People talk over each other.' : v.jit > 25 ? 'The app must wait longer before it plays.' : v.loss >= 1 ? 'Short clicks and blocks.' : 'Clear sound and picture.';
      return { call: call, game: game, dl: s, page: page, text: 'Downloads run at about <b>' + (tcp < 10 ? tcp.toFixed(1) : Math.round(tcp)) + ' Mbit/s</b> on this line.', bad: call === 'bad', cards: [['Video call', W[call] + ' ' + why, call === 'meh' ? '' : call], ['Fast online game', W[game] + (v.lat > 70 ? ' Your moves arrive late.' : ''), game === 'meh' ? '' : game], ['250 MB download', s < 60 ? Math.max(1, Math.round(s)) + ' seconds' : s < 5400 ? Math.round(s / 60) + ' minutes' : (s / 3600).toFixed(1) + ' hours', s > 1200 ? 'bad' : s < 120 ? 'good' : ''], ['A web page of 2 MB', page.toFixed(1) + ' seconds', page > 4 ? 'bad' : page < 1.2 ? 'good' : '']], note: v.loss && tcp < v.bw / 2 ? 'Look at the download: a little loss, and most of the bandwidth stays unused. The longer the way, the worse it gets.' : v.lat >= 300 ? 'More bandwidth does not help here. The signal needs time for the way.' : 'Bandwidth is only one of four numbers.' };
    },
    goals: [['Spoil the video call although the line has 1,000 Mbit/s', function (v, r) { return v.bw === 1000 && r.call === 'bad'; }], ['Make the download fast and the game bad', function (v, r) { return r.dl < 120 && r.game === 'bad'; }], ['Lose no more than 1 packet in 100, and still slow a 1,000 Mbit/s download to over 20 minutes', function (v, r) { return v.bw === 1000 && v.loss <= 1 && r.dl > 1200; }]]
  });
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

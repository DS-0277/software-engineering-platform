/* Chapter 4: Ethernet and switches. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var FOUR = function () {
    return Object.assign(R.line({ a: [-4.5, 0.2], b: [4.5, 0.2], c: [-3.2, 3.6], d: [3.2, 3.6], m: [0, 1.4] }, [['a', 'm'], ['b', 'm'], ['c', 'm'], ['d', 'm']]), {
      anna: R.at('t_laptop', -5, -0.9, 'persimmon', 'Anna: A', ['Anna\'s computer', 'Its MAC address is A here, to keep it short. It hangs on port 1.']), ben: R.at('t_laptop', 5, -0.9, 'teal', 'Ben: B', ['Ben\'s computer', 'MAC address B, on port 2.']),
      cleo: R.at('t_laptop', -4.15, 3.5, 'plum', 'Cleo: C', ['Cleo\'s computer', 'MAC address C, on port 3.'], { s: 0.9 }), prn: R.at('t_printer', 4.15, 3.5, 'rose', 'printer: D', ['The printer', 'MAC address D, on port 4.'], { s: 0.9 })
    });
  };
  KT3D.lab('switching-yard-3d', {
    set: 'layout', view: V,
    actors: Object.assign(FOUR(), {
      yard: R.at('t_yard', 0, -0.1, 'mustard', 'switch', ['The switch', 'It reads two things on every wagon: who sent it, and who it is for.']),
      board: R.at('t_board', 2.7, -2, 'cream', 'table: empty', ['The MAC address table', 'Address, port, and a clock that starts again whenever the address sends something.'], { s: 0.95 })
    }, R.train('w', { x: -4.5, z: 0.2, vis: 0 }), R.each(['f1', 'f2', 'f3'], function () { return ['t_wagon', { x: 0, z: 1.4, y: 0.02, tint: 'mustard', vis: 0 }]; })),
    scenes: [
      { tab: 'Learn and flood', start: ['The table is empty', 'Anna sends the first frame of the day to Ben.'], steps: [
        { t: 'A frame from A to B', p: 'It comes in on port 1.', do: R.go('w', { vis: 1, x: -2.2, z: 0.85 }, { P: { tag: 'A to B', tone: 'teal' } }) },
        { t: 'First: who sent it?', p: 'The sender is A. So <b>A is at port 1</b>. That is worth writing down.', do: { board: { tag: 'A: port 1', tone: 'teal', idle: 'glow' }, yard: { idle: 'glow' } } },
        { t: 'Second: where is B?', p: 'Not in the table. So the switch sends copies out of every other port. This is <b>flooding</b>.', do: Object.assign(R.go('w', { x: 0, z: 1.4 }), { board: { idle: '' }, yard: { idle: '' }, f1: { vis: 1, x: 3, z: 0.6 }, f2: { vis: 1, x: -2, z: 2.75 }, f3: { vis: 1, x: 2, z: 2.75 } }) },
        { t: 'Two of them don\'t care', p: 'Cleo and the printer see that the frame isn\'t for them and ignore it. Ben takes it.', do: Object.assign(R.go('w', { x: 4.5, z: 0.2 }), { f1: { vis: 0 }, f2: { x: -3.2, z: 3.6, tint: 'grey' }, f3: { x: 3.2, z: 3.6, tint: 'grey' }, ben: { idle: 'glow' } }) },
        { t: 'Ben answers', p: 'Now the switch learns <b>B is at port 2</b>. And because it already knows A, the answer goes to port 1 only.', do: Object.assign(R.go('w', { x: -4.5, z: 0.2 }, { P: { tag: 'B to A' } }), { f2: { vis: 0 }, f3: { vis: 0 }, ben: { idle: '' }, board: { tag: 'A: port 1, B: port 2', idle: 'glow' }, anna: { idle: 'glow' } }) }
      ] },
      { tab: 'Forward', set: { board: { tag: 'A: port 1, B: port 2', tone: 'teal' } }, start: ['The table is filled', 'From now on, the talk between Anna and Ben is a private matter.'], steps: [
        { t: 'A to B again', p: 'B is in the table, at port 2.', do: R.go('w', { vis: 1, x: 0, z: 1.4 }, { P: { tag: 'A to B', tone: 'teal' } }) },
        { t: 'One port only', p: 'Cleo and the printer no longer notice anything. Their lines stay free for their own traffic.', do: Object.assign(R.go('w', { x: 4.5, z: 0.2 }), { ben: { idle: 'glow' } }) }
      ] },
      { tab: 'Ben moves away', set: { board: { tag: 'A: port 1, B: port 2', tone: 'teal' }, prn: { vis: 0 }, ben: { x: 4.1, z: 3.6 } }, start: ['Ben sits at another desk', 'His laptop now hangs on port 4. He hasn\'t sent anything yet.'], steps: [
        { t: 'The table is out of date', p: 'The switch still believes: B is at port 2.', do: R.go('w', { vis: 1, x: 0, z: 1.4 }, { P: { tag: 'A to B', tone: 'teal' } }) },
        { t: 'Sent to an empty desk', p: 'The frame goes out of port 2, where nobody sits any more.', do: Object.assign(R.go('w', { x: 4.3, z: 0.25, idle: 'shake' }), { board: { tone: 'red' } }), pop: ['red', 'Flow broken: old entry', 'Until the entry is five minutes old, or Ben sends something himself, his frames go to the wrong place.', 'next', 'Ben sends something'] },
        { t: 'One frame from Ben is enough', p: 'The sender B appears at port 4, and the switch corrects the table at once.', do: Object.assign(R.go('w', { x: 1.6, z: 2.5, idle: '' }, { P: { tag: 'B to A' } }), { board: { tag: 'A: port 1, B: port 4', tone: 'teal', idle: 'glow' } }) }
      ] }
    ]
  });

  KT3D.lab('who-has-3d', {
    set: 'layout', view: V,
    actors: Object.assign(FOUR(), {
      anna: R.at('t_laptop', -5, -0.9, 'persimmon', 'Anna .10', ['Anna\'s computer', '192.168.1.10. It wants to send a packet to 192.168.1.11.']), ben: R.at('t_laptop', 5, -0.9, 'teal', 'Ben .11', ['Ben\'s computer', '192.168.1.11']), cleo: R.at('t_laptop', -4.15, 3.5, 'plum', 'Cleo .13', null, { s: 0.9 }), prn: R.at('t_printer', 4.15, 3.5, 'rose', 'printer .30', null, { s: 0.9 }),
      yard: R.at('t_yard', 0, -0.1, 'mustard', 'switch'), book: R.at('t_book', -2.9, -1.7, 'cream', 'Anna\'s ARP cache: empty', ['The ARP cache', 'A small list in the memory of Anna\'s computer: IP address and MAC address.'], { s: 1.05 }), crate: ['t_crate', { x: -4.6, z: 0.6, y: 0.1, tint: 'teal', vis: 0 }],
      q0: ['t_letter', { x: -4.4, z: 0.2, y: 0.3, tint: 'mustard', vis: 0 }], q1: ['t_letter', { x: 0, z: 1.4, y: 0.3, tint: 'mustard', vis: 0 }], q2: ['t_letter', { x: 0, z: 1.4, y: 0.3, tint: 'mustard', vis: 0 }], ans: ['t_letter', { x: 4.4, z: 0.2, y: 0.3, tint: 'moss', vis: 0 }]
    }),
    scenes: [
      { tab: 'Question and answer', start: ['A packet for 192.168.1.11', 'Anna\'s computer knows the IP address. For the wagon plate it needs a MAC address.'], steps: [
        { t: 'Nothing in the cache', p: 'The packet has to wait for a moment.', do: { crate: { vis: 1, tag: 'to 192.168.1.11', tone: 'teal' }, book: { idle: 'glow' } } },
        { t: 'A question to everybody', p: '<b>Who has 192.168.1.11? Tell 192.168.1.10.</b> The destination is ff:ff:ff:ff:ff:ff.', do: { q0: { vis: 1, x: -0.2, z: 1.4, tag: 'who has .11?', tone: 'mustard' }, book: { idle: '' } } },
        { t: 'Everybody gets it', p: 'The switch floods it. Cleo and the printer read it and stay silent.', do: { q0: { x: 4.3, z: 0.25 }, q1: { vis: 1, x: -3, z: 3.4 }, q2: { vis: 1, x: 3, z: 3.4 } } },
        { t: 'Only Ben answers', p: '<b>192.168.1.11 is at 02:b1:00:00:20:01.</b> Directly to Anna, not to everybody.', do: { q0: { vis: 0 }, q1: { vis: 0 }, q2: { vis: 0 }, ans: { vis: 1, x: -4.2, z: 0.25, tag: 'at 02:b1:…:20:01', tone: 'moss' }, ben: { idle: 'glow' } } },
        { t: 'Written down, and off it goes', p: 'The waiting packet gets its frame. The next thousand packets need no question.', do: { ans: { vis: 0 }, ben: { idle: '' }, book: { tag: '.11 is at …:20:01', tone: 'moss', idle: 'glow' }, crate: { x: 4.2, z: 0.3, tag: '' } } }
      ] },
      { tab: 'Nobody answers', start: ['A packet for 192.168.1.99', 'Nobody in this network has that address.'], steps: [
        { t: 'The same question', p: 'Who has 192.168.1.99?', do: { crate: { vis: 1, tag: 'to 192.168.1.99', tone: 'teal' }, q0: { vis: 1, x: 4.3, z: 0.25, tag: 'who has .99?', tone: 'mustard' }, q1: { vis: 1, x: -3, z: 3.4 }, q2: { vis: 1, x: 3, z: 3.4 } } },
        { t: 'Silence', p: 'After three tries, the computer gives up.', do: { q0: { vis: 0 }, q1: { vis: 0 }, q2: { vis: 0 }, crate: { idle: 'shake', tint: 'red' }, book: { tag: '.99 FAILED', tone: 'red' } }, pop: ['red', 'Flow broken: destination host unreachable', 'This message comes from Anna\'s own computer. The packet has never left it.', 'close', 'Close'] }
      ] },
      { tab: 'An old entry', set: { book: { tag: '.11 is at …:99:99', tone: 'red' } }, start: ['Ben got a new laptop', 'The same IP address, but another network card. Anna\'s cache still knows the old one.'], steps: [
        { t: 'No question', p: 'The cache has an answer, so nobody asks.', do: { crate: { vis: 1, tag: 'to 192.168.1.11', tone: 'teal', x: -2.4, z: 0.8 } } },
        { t: 'A plate that fits nobody', p: 'The switch doesn\'t know the old address and floods the frame. Nobody takes it, not even Ben.', do: { crate: { x: 4, z: 0.4, tint: 'red', idle: 'shake' }, ben: { idle: 'shake' } }, pop: ['red', 'Flow broken: stale ARP entry', 'The IP address is right, the MAC address isn\'t. The new card throws the frame away.', 'next', 'Delete the entry'] },
        { t: 'Ask again', p: 'As soon as the entry is deleted or expires, the computer asks again and gets the new address.', do: { crate: { x: 4.2, z: 0.3, tint: 'teal', idle: '' }, book: { tag: '.11 is at …:20:01', tone: 'moss', idle: 'glow' }, ben: { idle: 'glow' } } }
      ] }
    ]
  });

  KTLAB.custom('mtu-lab', function (box) {
    var SZ = [576, 1400, 1500, 9000], way = [1500, 1500, 1500], data = 1000, ran = null, NAME = ['Anna\'s card', 'Switch', 'Server\'s card'];
    var row = el('div', { class: 'cn-mtu' }), say = el('div', { 'aria-live': 'polite' }), sl = el('input', { type: 'range', min: 100, max: 9000, step: 4, value: 1000, 'aria-label': 'Data of the ping', oninput: function () { data = +sl.value; ran = null; draw(); } }), num = el('b');
    box.appendChild(el('p', { class: 'hb-intro', text: 'Set the largest size of each part. Then send a ping that must not be cut.' })); box.appendChild(row);
    box.appendChild(el('label', { class: 'cn-range' }, [el('span', { text: 'Data of the ping' }), sl, num, el('button', { type: 'button', class: 'btn small run', text: 'Send', onclick: function () { ran = true; draw(); } })])); box.appendChild(say); draw();
    function draw() {
      var size = data + 28, stop = -1; for (var i = 0; i < 3; i++) if (size > way[i]) { stop = i; break; } num.textContent = data + ' bytes'; row.innerHTML = '';
      way.forEach(function (m, i) { var st = ran ? stop === -1 || i < stop ? 'good' : i === stop ? 'bad' : '' : ''; row.appendChild(el('div', { class: 'cn-hop ' + st }, [el('b', { text: NAME[i] }), el('label', {}, [el('span', { text: 'MTU ' }), el('select', { 'aria-label': 'MTU of ' + NAME[i], onchange: function (e) { way[i] = +e.target.value; ran = null; draw(); } }, SZ.map(function (z) { var o = el('option', { value: z, text: z }); if (z === m) o.selected = true; return o; }))]), el('div', { class: 'cn-gate' }, [el('i', { style: 'width:' + Math.max(4, m / 90) + '%' }), el('u', { style: 'width:' + Math.max(3, size / 90.28) + '%' })])])); });
      var W = ['Anna\'s own computer refuses: "message too long". It knows its own limit, so you learn the reason at once.', 'The switch throws the frame away and tells nobody. The ping just waits.', 'The server\'s card doesn\'t accept such a large frame and drops it silently.'];
      say.innerHTML = '<p class="hb-note' + (ran && stop >= 0 ? ' bad' : '') + '">' + data + ' bytes of data + 8 bytes ICMP + 20 bytes IP = <b>' + size + ' bytes</b> in the frame. ' + (ran ? stop < 0 ? '<b>It arrives.</b> Every part of the way allows this size.' : '<b>Lost.</b> ' + W[stop] : 'The upper bar is the limit, the lower bar your packet.') + '</p>';
    }
  });

  KTINFO.sheet('ethernet-check', { title: 'Why can\'t I reach my neighbour?', sub: 'Five questions from the bottom to the top. Stop at the first "no".', c: 'teal', blocks: [
    { path: [
      ['Is the link up?', '`show interfaces status`: connected', 'No: cable, plug, power, or the port is shut down', 'teal'],
      ['Does the switch know the computer?', '`show mac address-table`: its address is there', 'No: the computer sends nothing, or it hangs on another port', 'moss'],
      ['Does ARP get an answer?', '`ip neigh`: REACHABLE', 'No: another VLAN, a wrong address, or the partner is off', 'mustard'],
      ['Do address and mask fit on both sides?', '`ip addr`: same network, same mask', 'No: one side thinks that the other is far away', 'persimmon'],
      ['Do full-size packets get through?', '`ping -M do -s 1472`', 'No: the frame sizes don\'t match', 'rose']
    ] },
    { note: 'If all five say yes and only the ping fails, the neighbour\'s own firewall ignores pings. Try the program itself.' }
  ] });
})();

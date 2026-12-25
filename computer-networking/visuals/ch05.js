/* Chapter 5: VLANs, trunks and loops. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  KT3D.lab('coloured-tracks-3d', {
    set: 'layout', view: V,
    actors: Object.assign(R.line({ a: [-4.4, 0], b: [-3, 3.2], g: [4.4, 0], h: [3, 3.2], ml: [-0.9, 1.2], mr: [0.9, 1.2] }, [['a', 'ml'], ['b', 'ml'], ['g', 'mr'], ['h', 'mr'], ['ml', 'mr']]), {
      anna: R.at('t_laptop', -5, -1, 'teal', 'Anna, office', ['Anna\'s computer', 'Port 1. It holds the accounts of the company.']), prn: R.at('t_printer', -4.1, 3.4, 'teal', 'printer, office', null, { s: 0.9 }),
      gst: R.at('t_laptop', 5, -1, 'persimmon', 'guest', ['A guest', 'Port 3. A visitor who only wants to read mail.']), gph: R.at('t_phone', 4.1, 3.4, 'persimmon', 'guest\'s phone', null, { s: 0.9 }),
      yard: R.at('t_yard', 0, -0.3, 'mustard', 'switch', ['The switch', 'One device, but it can keep several networks apart.']), wall: R.at('t_wall', 0, 1.0, 'cream', '', ['The border between two VLANs', 'It exists only in the settings of the switch. No frame gets across.'], { vis: 0, s: 0.95 }),
      q: ['t_letter', { x: 4.4, z: 0, y: 0.3, tint: 'mustard', vis: 0 }], q2: ['t_letter', { x: 0.5, z: 1.2, y: 0.3, tint: 'mustard', vis: 0 }], q3: ['t_letter', { x: 0.5, z: 1.2, y: 0.3, tint: 'mustard', vis: 0 }]
    }),
    scenes: [
      { tab: 'All in one', start: ['Everybody in the same network', 'The guest\'s laptop has a virus that looks for other computers.'], steps: [
        { t: 'A question to everybody', p: 'Who is here? The switch floods it to every port.', do: { q: { vis: 1, x: 0.6, z: 1.2, tag: 'who is here?', tone: 'mustard' } } },
        { t: 'It reaches the accounts', p: 'Anna\'s computer and the printer answer. Now the virus knows them.', do: { q: { x: -4.2, z: 0.05 }, q2: { vis: 1, x: -2.9, z: 3 }, q3: { vis: 1, x: 2.9, z: 3 }, anna: { idle: 'shake' } }, pop: ['red', 'Flow broken: no border', 'The packets flow, and that is the problem. Nothing stands between a stranger and the accounts.', 0, 'Draw a border'] }
      ] },
      { tab: 'Two VLANs', set: { wall: { vis: 1 }, track_ml_mr: { vis: 0 }, track_a_ml: { tint: 'teal' }, track_b_ml: { tint: 'teal' }, track_g_mr: { tint: 'persimmon' }, track_h_mr: { tint: 'persimmon' }, anna: { tag: 'Anna, VLAN 10' }, prn: { tag: 'printer, VLAN 10' }, gst: { tag: 'guest, VLAN 90' }, gph: { tag: 'phone, VLAN 90' } }, start: ['The same switch, two networks', 'Ports 1 and 2 belong to VLAN 10, ports 3 and 4 to VLAN 90.'], steps: [
        { t: 'The same question', p: 'Who is here?', do: { q: { vis: 1, x: 1, z: 1.15, tag: 'who is here?', tone: 'mustard' } } },
        { t: 'It stays in VLAN 90', p: 'Only the other guest hears it. For the switch, the office ports don\'t exist now.', do: { q: { x: 1.3, z: 1.05 }, q3: { vis: 1, x: 2.9, z: 3 }, wall: { idle: 'glow' } } },
        { t: 'The office works as before', p: 'Anna prints. Inside VLAN 10, nothing has changed.', do: { wall: { idle: '' }, q: { vis: 0 }, q3: { vis: 0 }, q2: { vis: 1, x: -2.9, z: 3, tag: 'print this', tone: 'teal', tint: 'teal' }, prn: { idle: 'glow' } } }
      ] },
      { tab: 'And together again?', set: { wall: { vis: 1 }, track_ml_mr: { vis: 0 }, track_a_ml: { tint: 'teal' }, track_b_ml: { tint: 'teal' }, track_g_mr: { tint: 'persimmon' }, track_h_mr: { tint: 'persimmon' } }, start: ['A guest wants to print a ticket', 'One single thing should be allowed.'], steps: [
        { t: 'Not over the switch', p: 'Two VLANs are like two separate buildings.', do: { q: { vis: 1, x: 1.1, z: 1.12, tag: 'to the printer', tone: 'red', idle: 'shake' } } },
        { t: 'A router with a rule', p: 'A router with one foot in each VLAN can carry packets across. And it can say: only to the printer, nothing else.', do: { yard: { vis: 0 }, wall: { vis: 0 }, track_ml_mr: { vis: 1 }, q: { x: -2.8, z: 2.9, idle: '', tone: 'moss' }, prn: { idle: 'glow' }, anna: { tag: 'Anna: not reachable', tone: 'dark' } } }
      ] }
    ]
  });

  KT3D.lab('one-arm-3d', {
    set: 'layout', view: V,
    actors: Object.assign(R.line({ a: [-4.4, -0.2], s: [-4.4, 2.9], m: [-0.8, 1.3], r: [4, 1.3] }, [['a', 'm', 'teal'], ['s', 'm', 'persimmon'], ['m', 'r']]), {
      anna: R.at('t_laptop', -5.1, -1, 'teal', 'Anna, VLAN 10', ['Anna\'s computer', '192.168.10.10, gateway 192.168.10.1']), saw: R.at('t_server', -5, 3.1, 'persimmon', 'saw, VLAN 20', ['The saw control', '192.168.20.50, gateway 192.168.20.1'], { s: 0.75 }),
      yard: R.at('t_yard', -0.8, -0.2, 'mustard', 'switch'), box: R.at('t_sigbox', 4.4, -0.2, 'lake', 'router', ['The router', 'One cable, two subinterfaces: g0/0.10 is 192.168.10.1, g0/0.20 is 192.168.20.1.']), card: R.at('t_card', 4.6, 2.6, 'cream', '.10 and .20', null, { s: 1.4, vis: 0 })
    }, R.train('w', { x: -4.4, z: -0.2, vis: 0 })),
    scenes: [
      { tab: 'The way', start: ['From VLAN 10 to VLAN 20', 'Anna opens the page of the saw. The saw is in another network, so the packet goes to her gateway.'], steps: [
        { t: 'To the switch, without a tag', p: 'Port 1 belongs to VLAN 10. Anna\'s computer knows nothing about that.', do: R.go('w', { vis: 1, x: -0.9, z: 1.3 }, { P: { tag: 'to 192.168.20.50', tone: 'teal' } }) },
        { t: 'Up the trunk with tag 10', p: 'The switch adds a tag, so that the router knows which VLAN the frame comes from.', do: Object.assign(R.go('w', { x: 3.4 }, { W: { tint: 'teal' }, P: { tag: 'tag 10', tone: 'teal' } }), { card: { vis: 1 } }) },
        { t: 'The router decides', p: '192.168.20.0/24 hangs on g0/0.20. That is the same cable, only with another tag.', do: { box: { idle: 'glow' }, wP: { hop: 0.7 }, wL: { hop: 0.7 }, w: { tint: 'persimmon' } } },
        { t: 'Down again with tag 20', p: 'The packet uses the cable a second time. That is why this design is called <b>router on a stick</b>.', do: Object.assign(R.go('w', { x: -0.9 }, { P: { tag: 'tag 20', tone: 'persimmon' } }), { box: { idle: '' } }) },
        { t: 'Delivered', p: 'The switch removes the tag and sends the frame out of the port of the saw.', do: Object.assign(R.go('w', { x: -4.2, z: 2.8 }, { P: { tag: '' } }), { saw: { idle: 'glow' } }) }
      ] },
      { tab: 'No subinterface', set: { w: { vis: 1, x: 3.4, z: 1.3, tint: 'teal' }, wP: { vis: 1, x: 3.4, z: 1.3, tag: 'tag 10', tone: 'teal' }, wL: { vis: 1, x: 3.4, z: 1.3 } }, start: ['Somebody forgot .20', 'The router only knows g0/0.10.'], steps: [
        { t: 'No way to VLAN 20', p: 'The router has no address in 192.168.20.0/24 and no other route.', do: { box: { idle: 'shake' }, w: { idle: 'shake' }, wP: { idle: 'shake' }, wL: { idle: 'shake' } }, pop: ['red', 'Flow broken: no route to 192.168.20.0', 'Every VLAN needs its own subinterface with a tag number and an address.', 0, 'Add g0/0.20'] }
      ] },
      { tab: 'Layer 3 switch', set: { box: { vis: 0 }, track_m_r: { vis: 0 }, yard: { tag: 'layer 3 switch' } }, start: ['Without the stick', 'This switch can route by itself.'], steps: [
        { t: 'The gateway is in the switch', p: 'Interface vlan 10 is 192.168.10.1, interface vlan 20 is 192.168.20.1.', do: R.go('w', { vis: 1, x: -0.9, z: 1.3 }, { P: { tag: 'to 192.168.20.50', tone: 'teal' } }) },
        { t: 'Straight across', p: 'No trunk, no detour. The packet leaves on the other port at full speed.', do: Object.assign(R.go('w', { x: -4.2, z: 2.8 }, { W: { tint: 'persimmon' }, P: { tag: '' } }), { yard: { idle: 'glow' }, saw: { idle: 'glow' } }) }
      ] }
    ]
  });

  var COPIES = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], RING = [[-1.6, 0.1], [0, 0], [1.6, 0.1], [2.2, 1.4], [1.6, 2.7], [0, 2.9], [-1.6, 2.7], [-2.2, 1.4]];
  KT3D.lab('storm-3d', {
    set: 'layout', view: V,
    actors: Object.assign(R.line({ a: [-5, 1.4], l1: [-2.4, 1.4], u1: [-1.6, 0], u2: [1.6, 0], r1: [2.4, 1.4], d1: [-1.6, 2.8], d2: [1.6, 2.8], b: [5, 1.4] }, [['a', 'l1'], ['l1', 'u1'], ['u1', 'u2'], ['u2', 'r1'], ['l1', 'd1'], ['d1', 'd2'], ['d2', 'r1'], ['r1', 'b']]), {
      s1: R.at('t_yard', -2.6, -1.5, 'mustard', 'switch A', null, { s: 0.85 }), s2: R.at('t_yard', 2.6, -1.5, 'mustard', 'switch B', null, { s: 0.85 }), anna: R.at('t_laptop', -5.1, 0, 'persimmon', 'Anna', null, { s: 0.9 }), ben: R.at('t_laptop', 5.1, 0, 'teal', 'Ben', null, { s: 0.9 }),
      bar: ['t_bar', { x: -0.6, z: 2.8, y: 0.75, tint: 'red', vis: 0 }], post: ['bar_post', { x: -0.75, z: 2.8, vis: 0 }]
    }, R.each(COPIES, function (n, i) { return ['t_wagon', { x: -5, z: 1.4, y: 0.02, s: 0.75, tint: 'mustard', vis: 0 }]; })),
    scenes: [
      { tab: 'No protection', start: ['Two cables, for safety', 'If the upper one breaks, the lower one still works. That was the plan.'], steps: [
        { t: 'One broadcast', p: 'Anna\'s computer asks: who has 192.168.1.11?', do: { c1: { vis: 1, x: -2.6, z: 1.4, tag: 'to everybody', tone: 'mustard' } } },
        { t: 'Switch A sends it twice', p: 'Out of every other port: over the upper <b>and</b> the lower cable.', do: { c1: { x: 0, z: 0, tag: '' }, c2: { vis: 1, x: 0, z: 2.8 } } },
        { t: 'Switch B sends them back', p: 'The copy from above goes down, the copy from below goes up. Ben gets the question twice.', do: { c1: { x: 1.6, z: 2.7 }, c2: { x: 1.6, z: 0.1 }, c3: { vis: 1, x: 4.6, z: 1.4 }, c4: { vis: 1, x: 3.7, z: 1.4 } } },
        { t: 'Round and round', p: 'A frame has no time to live. The copies circle for ever, and each new broadcast joins in.', do: Object.assign(R.all(COPIES, function (n, i) { return { vis: 1, x: RING[i][0], z: RING[i][1], tint: 'red', idle: 'shake' }; }), { s1: { idle: 'shake' }, s2: { idle: 'shake' } }), pop: ['red', 'Flow broken: broadcast storm', 'The lines are full of copies of a single question. Nobody gets through any more.', 0, 'Use spanning tree'] }
      ] },
      { tab: 'Spanning tree', set: { bar: { vis: 1 }, post: { vis: 1 } }, start: ['The same two cables', 'The switches have agreed on a tree. A is the root, and the lower cable is blocked.'], steps: [
        { t: 'One broadcast', p: 'The same question.', do: { c1: { vis: 1, x: -2.6, z: 1.4, tag: 'to everybody', tone: 'mustard' } } },
        { t: 'Only the open way', p: 'The blocked port neither sends nor takes frames. So there is no circle.', do: { c1: { x: 1.4, z: 0.05, tag: '' }, bar: { idle: 'glow' } } },
        { t: 'It arrives once', p: 'Ben gets one question and gives one answer.', do: { c1: { x: 4.7, z: 1.4 }, bar: { idle: '' }, ben: { idle: 'glow' } } }
      ] },
      { tab: 'A cable breaks', set: { bar: { vis: 1 }, post: { vis: 1 } }, start: ['Now the reserve pays off', 'Somebody drills through the upper cable.'], steps: [
        { t: 'The upper cable is dead', p: 'The switches notice it at once, because the link goes down.', do: { track_u1_u2: { vis: 0 }, s1: { idle: 'shake' }, s2: { idle: 'shake' } } },
        { t: 'The barrier opens', p: 'With rapid spanning tree, this takes less than a second.', do: { bar: { rz: 1.35, tint: 'moss' }, s1: { idle: '' }, s2: { idle: '' } } },
        { t: 'Traffic flows below', p: 'Nobody in the office has noticed anything.', do: { c1: { vis: 1, x: 4.7, z: 1.4 }, ben: { idle: 'glow' } } }
      ] }
    ]
  });

  var G = { pf: 'PortFast and BPDU guard', root: 'Root guard', loop: 'Loop guard', none: 'Nothing special' };
  var item = function (t, code, right, why, wrong) { return { title: t, code: code, lang: 'text', q: 'What do you set up on this port?', options: Object.keys(G).map(function (k) { return [G[k], k === right ? why : wrong[k] || 'That protects against another problem.', k === right]; }) }; };
  HARBOUR.pick('guard-choice', { intro: 'You walk along the switch. Decide port by port.', items: [
    item('Port 3', 'Leads to: Anna\'s desk\nOther end: one computer', 'pf', 'It works at once after plugging in, and it closes if somebody brings a switch.', { none: 'Then she waits after each start, and anybody can connect a switch.' }),
    item('Port 24', 'Leads to: SW-Workshop, a switch at the edge\nShould never become the root', 'root', 'If a better root shows up behind this port, the port is blocked until that is over.', { pf: 'BPDU guard would switch the port off at once, because a real switch hangs there.' }),
    item('Port 23', 'Fibre link to SW-Core, normally blocked by spanning tree\nOne of the two fibres may fail alone', 'loop', 'If BPDUs stop because one direction is dead, the port stays closed instead of opening a loop.', { root: 'The root is behind this port. Root guard would cut us off.' }),
    item('Port 7', 'Leads to: a meeting table where guests plug in', 'pf', 'Guests bring everything, even small switches.', { none: 'The meeting table is the classic place for a loop.' }),
    item('Port 22', 'Leads to: SW-Core, the root bridge\nNormal copper link, in use', 'none', 'This is the healthy way to the root. The mode rapid-pvst is enough here.', { root: 'The root IS behind this port. Root guard would block it.', pf: 'Never on a link to another switch.' }),
    item('Port 9', 'Leads to: a printer', 'pf', 'A printer is an end device like a computer.', {})
  ] });

  KTLAB.custom('hash-lab', function (box) {
    var links = 2, mode = 0, L = [], NAMES = ['source and destination IP', 'destination MAC only'], n = 0;
    var a = KTLAB.seg(['2 cables', '4 cables'], function (i) { links = i ? 4 : 2; draw(); }), b = KTLAB.seg(['By IP pair', 'By destination MAC'], function (i) { mode = i; draw(); }), out = el('div', { class: 'cn-lanes', 'aria-live': 'polite' });
    box.appendChild(el('p', { class: 'hb-intro', text: 'Every conversation gets a cable by a calculation with its addresses. Add some and watch.' })); box.appendChild(a); box.appendChild(b);
    box.appendChild(el('div', { class: 'kl-row' }, [el('button', { type: 'button', class: 'btn small run', text: 'Add a conversation', onclick: function () { if (L.length < 12) L.push({ s: 10 + n * 7 % 23, d: [90, 91, 90, 90, 92, 90][n++ % 6], r: 200 }); draw(); } }), el('button', { type: 'button', class: 'btn small', text: 'Add one big copy', onclick: function () { if (L.length < 12) L.push({ s: 40 + n++, d: 90, r: 1000 }); draw(); } }), el('button', { type: 'button', class: 'btn small', text: 'Clear', onclick: function () { L = []; n = 0; draw(); } })])); box.appendChild(out); a.set(0); b.set(0); draw();
    function draw() {
      var lane = []; for (var i = 0; i < links; i++) lane.push([]);
      L.forEach(function (c) { lane[(mode ? c.d : (c.s ^ c.d)) % links].push(c); }); var used = lane.filter(function (x) { return x.length; }).length;
      out.innerHTML = lane.map(function (x, i) { var sum = x.reduce(function (t, c) { return t + c.r; }, 0); return '<div class="cn-lane"><b>Cable ' + (i + 1) + '</b><div class="cn-chips">' + (x.map(function (c) { return '<span class="' + (c.r > 500 ? 'big' : '') + '">.' + c.s + ' to .' + c.d + '</span>'; }).join('') || '<em>idle</em>') + '</div><small class="' + (sum > 1000 ? 'bad' : '') + '">' + (sum > 1000 ? 'full: ' + sum + ' of 1,000 Mbit/s wanted' : sum + ' Mbit/s') + '</small></div>'; }).join('') +
        '<p class="hb-note">Sharing by <b>' + NAMES[mode] + '</b>. ' + (!L.length ? 'Nothing is running yet.' : mode && L.length > 3 ? 'Everything for one server takes the same cable, because only the destination counts. For traffic to a few servers, choose the IP pair.' : used < links && L.length > 4 ? 'Not every cable is used. The calculation is fair only on average.' : 'One conversation always stays on its cable. A big copy can fill one cable while others are idle.') + '</p>';
    }
  });

  KTINFO.sheet('neighbour-sheet', { title: 'Reading a neighbour table', sub: 'You are logged in to SW1 and type `show cdp neighbors`.', c: 'lake', blocks: [
    { table: [['SW2', 'Gig 0/8', '142', 'S I', 'WS-C9200', 'Gig 0/1'], ['R1', 'Gig 0/5', '118', 'R S I', 'ISR1100', 'Gig 0/0']], head: ['Device ID', 'Local Intrfce', 'Holdtme', 'Capability', 'Platform', 'Port ID'] },
    { title: 'What belongs to whom', cards: [
      { op: 'Local Intrfce', title: 'My own port', text: 'The socket on the device where you are typing: port 0/8 of SW1.', c: 'teal' },
      { op: 'Port ID', title: 'The other end', text: 'The socket on the neighbour: port 0/1 of SW2.', c: 'persimmon' },
      { op: 'Holdtme', title: 'Seconds until forgotten', text: 'If the neighbour stays silent that long, the line disappears.', c: 'mustard' },
      { op: 'Capability', title: 'What it is', text: 'R is a router, S a switch, T an access point, P a phone.', c: 'plum' }
    ], n: 2 },
    { note: 'Say it as a sentence: my port 0/8 leads to port 0/1 of SW2.' }
  ] });

  KTINFO.sheet('vlan-check', { title: 'Where does the frame get stuck?', sub: 'Follow one frame of VLAN 20 from the computer to the server.', c: 'moss', blocks: [
    { path: [
      ['Is the computer\'s port in VLAN 20?', '`show vlan brief`', 'No: `switchport access vlan 20`', 'teal'],
      ['Does VLAN 20 exist on this switch?', '`show vlan brief`', 'No: `vlan 20`. Without it, the frame is dropped', 'moss'],
      ['Is the link a trunk that allows VLAN 20?', '`show interfaces trunk` on both ends', 'No: `switchport trunk allowed vlan add 20`', 'mustard'],
      ['Do both ends use the same native VLAN?', '`show interfaces trunk`, `show logging`', 'No: choose the same unused number', 'persimmon'],
      ['Is a port on the way blocked?', '`show spanning-tree vlan 20`', 'Blocked everywhere: look for the wrong root', 'lake'],
      ['Does the last switch know the sender?', '`show mac address-table vlan 20`', 'Yes: the way is fine, look at IP and mask', 'rose']
    ] },
    { note: 'The switch that still knows the sender is fine. The next one is your suspect.' }
  ] });
})();

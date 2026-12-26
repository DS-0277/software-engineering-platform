/* Chapter 20, network security: a house with many doors, the rule bench, the gatehouse and its notebook, the liar on the cable, rooms in place of one hall, a login at the socket, the flood, and four ways of watching. */
(function () {
  'use strict';
  var R = window.RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var air = function () { return el('div', { class: 'cn-air', 'aria-live': 'polite' }); };
  var slide = function (name, a, b, v, f, show, step) { var t = el('b', { text: show(v), style: 'white-space:nowrap;min-width:4.4rem;text-align:right' }), i = el('input', { type: 'range', min: a, max: b, step: step || 1, value: v, 'aria-label': name, oninput: function () { t.textContent = show(+i.value); f(+i.value); } }); return el('label', { class: 'cn-lab' }, [el('span', { text: name, style: 'flex:none' }), i, t]); };
  var C = { teal: '#2f7f79', red: '#b5482f', mustard: '#c2932f', plum: '#75507b', moss: '#6f8a45', lake: '#3f7396', grey: '#a8977a' };
  var opts = function (L, f) { var b = el('div', { class: 'cn-opts' }); function go(i) { [].forEach.call(b.children, function (x, k) { x.setAttribute('aria-pressed', k === i); }); f(i); } L.forEach(function (t, i) { b.appendChild(el('button', { type: 'button', class: 'cn-opt', text: t, 'aria-pressed': i === 0, onclick: function () { go(i); } })); }); return b; };
  var row = function (n, t, c, dim, end) { return '<div style="display:flex;gap:.7rem;align-items:center;margin:.35rem 0;padding:.4rem .6rem;border-radius:.55rem;border-left:.35rem solid ' + (C[c] || 'transparent') + ';background:' + (c ? '#f3e4c6' : '#efe3cd') + (dim ? ';opacity:.5' : '') + '"><b style="flex:none;min-width:1.6rem">' + n + '</b><span style="flex:1 1 0;min-width:0;overflow-wrap:anywhere">' + t + '</span>' + (end ? '<b style="flex:none;color:' + C[c] + '">' + end + '</b>' : '') + '</div>'; };

  KT3D.lab('house-doors-3d', { set: 'depotyard', view: { dist: 12.4, pitch: 0.55, y: 1.3, z: 0.3 }, actors: {
    house: R.at('t_office', 0, -0.6, 'oak', 'network of Birch', ['The company network', 'From outside, it looks like one house.'], { s: 1.15 }), you: R.at('t_cottage', -4.3, 2.6, 'grey', 'a stranger', ['A stranger', 'Anybody on the internet, or somebody in your own office.'], { s: 0.55 }),
    web: R.at('t_gate', -2.9, 0.9, 'moss', '443: the shop', ['Port 443', 'It has to be open: customers come in here.'], { s: 0.75 }), ssh: R.at('t_gate', -0.6, 1.6, 'mustard', '22: administration', ['Port 22, SSH', 'Needed by two people, but open to the whole world.'], { s: 0.75 }), db: R.at('t_gate', 1.7, 1.6, 'red', '3306: database', ['Port 3306', 'Only the shop itself needs it.'], { s: 0.75 }), cam: R.at('t_camera', 4, 0.9, 'plum', 'camera with telnet', ['A camera', 'Password: admin. Nobody has ever changed it.'], { s: 0.9 }),
    look: R.at('t_letter', -4.2, 1.9, 'cream', 'knock, knock', null, { s: 1.2, vis: 0 }), old: R.at('t_rack', 3.4, -0.9, 'dark', 'test shop, 2019', ['A forgotten server', 'It has been running in a corner for years.'], { s: 0.8, vis: 0 })
  }, scenes: [
    { tab: 'One walk around', start: ['Look at the house from outside', 'What would a stranger try first?'], steps: [
      { t: 'The front door', p: 'The shop. It is open, and it has to be. So look after it: updates, and nothing behind it that isn\'t needed.', do: { look: { vis: 1, x: -2.9, z: 1.9 }, web: { idle: 'glow' } } },
      { t: 'The side entrance', p: 'SSH for the administrators. All day long, programs from all over the world try passwords here.', do: { web: { idle: '' }, look: { x: -0.6, z: 2.6 }, ssh: { idle: 'glow' } } },
      { t: 'A door that nobody knows', p: 'The database answers as well. It was opened for one test, and stayed open.', do: { ssh: { idle: '' }, look: { x: 1.7, z: 2.6 }, db: { idle: 'shake' } }, pop: ['red', 'Flow broken: open to all', 'Somebody finds this port within minutes. The whole internet is scanned all the time.', 'next', 'Further'] },
      { t: 'And a window at the back', p: 'The camera speaks telnet with the password from the box. From here, one gets into the network behind.', do: { db: { idle: '' }, look: { x: 4, z: 1.9 }, cam: { idle: 'shake' } } },
      { t: 'What wasn\'t on the list', p: 'A scan from inside shows a fifth thing: a test shop from 2019. Nobody has updated it since.', do: { cam: { idle: '' }, look: { vis: 0 }, old: { vis: 1, hop: 1, idle: 'glow' } } }
    ] },
    { tab: 'Tidied up', set: { old: { vis: 0 } }, start: ['The same house, a week later', 'Tom has closed what nobody needs.'], steps: [
      { t: 'The database only answers inside', p: 'From outside, there is nothing to see here any more.', do: { db: { vis: 0, hop: 1 } } },
      { t: 'The camera lives in a room of its own', p: 'It only reaches the recorder. Telnet is off, the password is new.', do: { cam: { tint: 'moss', tone: 'moss', tag: 'camera, own zone' } } },
      { t: 'SSH through the VPN', p: 'The side entrance is only open to those who are already inside.', do: { ssh: { tint: 'moss', tone: 'moss', tag: '22: only from inside' } } },
      { t: 'One door is left', p: 'What remains can be looked after well. That is the whole trick: a small attack surface.', do: { web: { idle: 'glow' }, look: { vis: 1, x: -2.9, z: 1.9 } } }
    ] }
  ] });

  KTLAB.custom('rule-bench', function (box) {
    var L = [['permit', 'tcp', '10.0.20.0/24', '10.0.30.20 eq 80', function (p) { return p.pr === 'tcp' && p.net === 20 && p.d === '10.0.30.20' && p.port === 80; }], ['deny', 'ip', '10.0.20.0/24', '10.0.30.0/24', function (p) { return p.net === 20 && /^10\.0\.30/.test(p.d); }], ['deny', 'tcp', 'any', 'any eq 23', function (p) { return p.pr === 'tcp' && p.port === 23; }], ['permit', 'ip', '10.0.0.0/16', 'any', function (p) { return p.net !== 0; }]];
    var P = [{ n: 'Ben opens the shop page', pr: 'tcp', net: 20, s: '10.0.20.10', d: '10.0.30.20', port: 80 }, { n: 'Ben opens the file server', pr: 'tcp', net: 20, s: '10.0.20.10', d: '10.0.30.30', port: 445 }, { n: 'Ben opens a page on the internet', pr: 'tcp', net: 20, s: '10.0.20.10', d: '203.0.113.50', port: 443 }, { n: 'Anna uses telnet', pr: 'tcp', net: 10, s: '10.0.10.10', d: '203.0.113.7', port: 23 }, { n: 'A packet with the sender 192.168.7.7', pr: 'udp', net: 0, s: '192.168.7.7', d: '203.0.113.9', port: 9 }], i = 0, out = air();
    function draw() {
      var p = P[i], hit = -1; L.some(function (r, k) { if (r[4](p)) { hit = k; return true; } return false; }); var act = hit < 0 ? 'deny' : L[hit][0], c = act === 'permit' ? 'moss' : 'red';
      out.innerHTML = '<p>' + p.pr.toUpperCase() + ' from <b>' + p.s + '</b> to <b>' + p.d + '</b>, port <b>' + p.port + '</b></p>' + L.map(function (r, k) { return row(k + 1, r.slice(0, 4).join(' '), k === hit ? c : '', hit >= 0 && k > hit, k === hit ? 'fits' : ''); }).join('') + row('', 'deny any any <i>(invisible)</i>', hit < 0 ? 'red' : '', hit >= 0, hit < 0 ? 'fits' : '') + '<p class="hb-note' + (c === 'red' ? ' bad' : '') + '">' + (act === 'permit' ? 'It may pass. ' : 'It is thrown away. ') + (hit < 0 ? 'No rule fits, so the invisible one at the end decides.' : hit < L.length - 1 ? 'The rules after number ' + (hit + 1) + ' aren\'t read any more.' : 'Only the last rule fits.') + '</p>';
    }
    box.appendChild(opts(P.map(function (p) { return p.n; }), function (k) { i = k; draw(); })); var bar = el('div', { class: 'kl-row', style: 'margin:.7rem 0' }); [[0, 1], [2, 3]].forEach(function (s) { bar.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Swap rules ' + (s[0] + 1) + ' and ' + (s[1] + 1), onclick: function () { var t = L[s[0]]; L[s[0]] = L[s[1]]; L[s[1]] = t; draw(); } })); }); box.appendChild(bar); box.appendChild(out); draw();
  });

  KT3D.lab('gatehouse-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -4.2, 0.6, 'teal', 'Anna', ['Anna\'s laptop', 'Inside.'], { s: 0.9 }), gate: R.at('t_gate', 0, 0.6, 'mustard', 'the firewall', ['The gatehouse', 'Everything between inside and outside passes here.'], { s: 1.15 }), web: R.at('t_server', 4.2, 0.6, 'lake', 'a web page', ['A page on the internet', 'Outside.'], { s: 0.9 }),
    book: R.at('t_book', 0, 2.3, 'plum', 'notebook: empty', ['The connection table', 'conntrack in Linux.'], { s: 1.3 }), q: R.at('t_letter', -4.2, 1.7, 'cream', 'SYN', ['A packet'], { s: 1.3, vis: 0 }), bad: R.at('t_letter', 4.2, 2.6, 'dark', 'from a stranger', ['Nobody has asked for this one.'], { s: 1.3, vis: 0 })
  }, R.line({ a: [-4.2, 1.2], g: [0, 1.2], w: [4.2, 1.2] }, [['a', 'g', 'teal'], ['g', 'w', 'lake']])), scenes: [
    { tab: 'With a memory', start: ['One rule: inside may begin', 'Everything else is forbidden. How do the answers get in?'], steps: [
      { t: 'Anna begins', p: 'A SYN to the web page. The gatekeeper reads the rules: from inside to outside, allowed.', do: { q: { vis: 1, x: -1, z: 1.7 }, gate: { idle: 'glow' } } },
      { t: 'He writes it down', p: 'Anna, port 50412, speaks with the page, port 443.', do: { gate: { idle: '' }, book: { tag: 'Anna:50412 to web:443', idle: 'glow' }, q: { x: 3.4, z: 1.7 } } },
      { t: 'The answer', p: 'No rule permits packets from outside. But the notebook knows this conversation.', do: { q: { x: 1, z: 1.7, tag: 'SYN-ACK' } } },
      { t: 'It passes', p: 'All further packets go through without the rules being read again. That is also fast.', do: { book: { idle: '' }, q: { x: -3.4, z: 1.7 }, anna: { idle: 'glow' } } },
      { t: 'And a stranger?', p: 'A packet that looks like an answer, but stands in no line of the notebook.', do: { anna: { idle: '' }, bad: { vis: 1, x: 2, z: 2, idle: 'shake' }, gate: { idle: 'glow' } }, pop: ['red', 'Flow broken: not in the notebook', 'New, and from outside. So the rules count: thrown away.', 'close', 'Good'] }
    ] },
    { tab: 'Without a memory', set: { book: { vis: 0 }, gate: { tag: 'a simple access list' } }, start: ['The same rule, no notebook', 'Every packet is looked at on its own.'], steps: [
      { t: 'The question gets out', p: 'From inside to outside, allowed.', do: { q: { vis: 1, x: 3.4, z: 1.7 } } },
      { t: 'The answer comes back', p: 'From outside to inside. For the list, that is a packet like any other.', do: { q: { x: 1, z: 1.7, tag: 'SYN-ACK', idle: 'shake' } }, pop: ['red', 'Flow broken: no rule fits', 'The page never opens, although "outgoing is allowed".', 'next', 'And now?'] },
      { t: 'The old way out', p: 'One permits everything that carries an ACK flag. But anybody can set a flag.', do: { q: { x: -3.4, z: 1.7, idle: '' }, bad: { vis: 1, x: -1.4, z: 2.6, tag: 'a stranger with ACK', idle: 'glow' } } }
    ] },
    { tab: 'Notebook full', set: { book: { tag: 'notebook: 262,144 lines' } }, start: ['Even a notebook has an end', 'Somebody sends a flood of new connections.'], steps: [
      { t: 'Every one gets a line', p: 'The gatekeeper writes and writes.', do: { bad: { vis: 1, x: 1.4, z: 1.8, tag: '200,000 SYNs' }, book: { idle: 'shake' } } },
      { t: 'No line left', p: 'Now Anna wants to open a page.', do: { q: { vis: 1, x: -1.2, z: 1.7, idle: 'shake' } }, pop: ['red', 'Flow broken: table full', 'In the log: nf_conntrack: table full, dropping packet. The firewall itself has become the bottleneck.', 'next', 'What helps?'] },
      { t: 'Limits', p: 'Only so many new connections per second and sender, and shorter times for half-open ones.', do: { bad: { x: 3.6, tag: 'limited' }, book: { idle: '', tag: 'notebook: 900 lines' }, q: { x: 3, z: 1.7, idle: '' } } }
    ] }
  ] });

  KTLAB.custom('conn-table', function (box) {
    var T = [], out = air(), msg = '', ok = true, port = 50412, B = [
      ['Anna opens a page', function () { T.push(['tcp', '10.0.10.10:' + port++, '198.51.100.50:443', 'SYN_SENT']); msg = 'First packet: rule "lan to wan" fits, a new line is written.'; ok = true; }],
      ['The page answers', function () { var e = T.filter(function (x) { return x[0] === 'tcp' && x[3] === 'SYN_SENT'; })[0]; if (e) { e[3] = 'ESTABLISHED'; msg = 'The answer fits line ' + (T.indexOf(e) + 1) + '. It passes.'; ok = true; } else { msg = 'Nobody is waiting for an answer. Thrown away.'; ok = false; } }],
      ['Anna asks DNS', function () { T.push(['udp', '10.0.10.10:' + port++, '9.9.9.9:53', 'UNREPLIED']); msg = 'UDP knows no connections. The firewall keeps a line all the same, but only for 30 seconds.'; ok = true; }],
      ['A stranger sends an ACK', function () { msg = 'It looks like part of a conversation, but no line fits. Thrown away as invalid.'; ok = false; }],
      ['Anna closes the page', function () { var k = T.findIndex(function (x) { return x[3] === 'ESTABLISHED'; }); if (k >= 0) { T[k][3] = 'TIME_WAIT'; msg = 'FIN on both sides. The line soon disappears.'; ok = true; } else { msg = 'There is no open page.'; ok = false; } }],
      ['Two minutes pass', function () { T = T.filter(function (x) { return x[3] === 'ESTABLISHED'; }); msg = 'Everything that isn\'t in use any more is crossed out. Open TCP connections stay for up to five days.'; ok = true; }]];
    function draw() { var col = { SYN_SENT: 'mustard', UNREPLIED: 'mustard', ESTABLISHED: 'moss', TIME_WAIT: 'grey' }; out.innerHTML = (T.length ? T.map(function (e, i) { return row(i + 1, e[0] + ' ' + e[1] + ' to ' + e[2] + '<br><b style="color:' + C[col[e[3]]] + '">' + e[3] + '</b>', col[e[3]]); }).join('') : row('', 'The table is empty.', '')) + (msg ? '<p class="hb-note' + (ok ? '' : ' bad') + '">' + msg + '</p>' : ''); }
    var bar = el('div', { class: 'cn-opts' }); B.forEach(function (b) { bar.appendChild(el('button', { type: 'button', class: 'cn-opt', text: b[0], onclick: function () { if (T.length > 6) T.shift(); b[1](); draw(); } })); }); box.appendChild(bar); box.appendChild(out); draw();
  });

  KT3D.lab('liar-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -4.2, 0.2, 'teal', 'Anna', ['Anna\'s laptop'], { s: 0.9 }), sw: R.at('t_yard', 0, 0.6, 'mustard', 'the switch', ['The switch', 'It passes on what it gets, and usually asks nothing.'], { s: 1 }), gw: R.at('t_sigbox', 4.2, 0.2, 'lake', 'router 10.0.0.1', ['The real router'], { s: 0.9 }), bad: R.at('t_laptop', 0, 2.9, 'dark', 'unknown laptop', ['The liar', 'Plugged into a free socket.'], { s: 0.9 }),
    l: R.at('t_letter', -3.9, 1.6, 'cream', 'a letter', null, { s: 1.3, vis: 0 }), lie: R.at('t_letter', 0.2, 2.2, 'rose', 'a lie', null, { s: 1.3, vis: 0 })
  }, R.line({ a: [-4.2, 0.7], s: [0, 0.9], g: [4.2, 0.7], b: [0, 2.5] }, [['a', 's', 'teal'], ['s', 'g', 'lake'], ['s', 'b', 'grey']])), scenes: [
    { tab: '"I am the router"', start: ['ARP believes everybody', 'Anna wants to get to the internet, over 10.0.0.1.'], steps: [
      { t: 'The lie', p: '"10.0.0.1? That\'s me!" Nobody has asked, but Anna\'s laptop writes it down all the same.', do: { lie: { vis: 1, x: -3.4, z: 1.9, tag: '10.0.0.1 is me' }, bad: { idle: 'glow' } } },
      { t: 'The detour', p: 'Everything that Anna sends to the internet now goes to the stranger first.', do: { lie: { vis: 0 }, l: { vis: 1, x: -0.9, z: 2.9, tag: 'to the internet' } }, pop: ['red', 'Flow broken: somebody in the middle', 'And Anna notices nothing, because the stranger passes everything on.', 'next', 'What helps?'] },
      { t: 'The switch checks', p: 'ARP inspection: at this port, the address 10.0.0.1 was never given out. The lie is thrown away.', do: { l: { x: 3.4, z: 1.5 }, bad: { idle: 'shake' }, sw: { idle: 'glow' }, lie: { vis: 1, x: 0.9, z: 1.9, tag: 'thrown away', tint: 'red', tone: 'red' } } }
    ] },
    { tab: '"Take this address"', set: { gw: { tag: 'router and DHCP' } }, start: ['Who is the DHCP server here?', 'Anna\'s laptop has just been switched on.'], steps: [
      { t: 'The question to all', p: 'DISCOVER: "Is there anybody who can give me an address?" It also reaches the stranger.', do: { l: { vis: 1, x: 0, z: 1.8, tag: 'DISCOVER' } } },
      { t: 'The faster one wins', p: 'The stranger answers first: "Take this one. The way out leads over me."', do: { l: { vis: 0 }, lie: { vis: 1, x: -3.4, z: 1.9, tag: 'gateway: me' }, anna: { idle: 'shake' } }, pop: ['red', 'Flow broken: false settings', 'False gateway, false DNS server. For the bank, Anna now gets an address that the stranger has chosen.', 'next', 'What helps?'] },
      { t: 'DHCP snooping', p: 'Offers may only come from the port of the real server. From everywhere else, the switch throws them away.', do: { anna: { idle: '' }, lie: { x: 0.9, z: 1.9, tag: 'not from this port', tint: 'red', tone: 'red' }, sw: { idle: 'glow' }, gw: { idle: 'glow' } } }
    ] },
    { tab: 'A full table', start: ['The switch has a small memory', 'It remembers which address is at which port.'], steps: [
      { t: 'Thousands of false addresses', p: 'The stranger sends frames with new senders all the time.', do: { lie: { vis: 1, x: 0.9, z: 1.9, tag: 'a new address, again' }, sw: { idle: 'shake', tag: 'table: full' } } },
      { t: 'Everything to everybody', p: 'The switch no longer finds anybody in its table. So it sends Anna\'s frames to all ports.', do: { lie: { vis: 0 }, l: { vis: 1, x: -0.9, z: 2.9, tag: 'for the router' } }, pop: ['red', 'Flow broken: the switch is now a hub', 'The stranger can read what isn\'t meant for them.', 'next', 'What helps?'] },
      { t: 'Port security', p: 'At most two addresses at this port. The third one is thrown away, or the port switches itself off.', do: { l: { x: 3.4, z: 1.5 }, sw: { idle: 'glow', tag: 'the switch' }, bad: { idle: 'shake', tag: 'cut off' } } }
    ] }
  ] });

  KT3D.lab('rooms-3d', { set: 'depotyard', view: { dist: 12.4, pitch: 0.58, y: 1.2, z: 0.3 }, actors: {
    desk: R.at('t_laptop', -3.9, 1.9, 'teal', 'reception', ['The computer at the reception', 'Somebody has clicked on a false link.'], { s: 0.9 }), files: R.at('t_server', -1.3, -0.4, 'lake', 'files', ['The file server'], { s: 0.8 }), pay: R.at('t_server', 1.3, -0.4, 'moss', 'payment', ['The payment system'], { s: 0.8 }), back: R.at('t_rack', 3.9, -0.4, 'oak', 'backups', ['The backups', 'If they are gone as well, everything is gone.'], { s: 0.8 }),
    bug: R.at('t_spark', -3.9, 2.8, 'red', 'the intruder', null, { s: 1.5, vis: 0 }), w1: R.at('t_wall', -2.7, 1, 'cream', 'firewall', ['A wall with a door', 'Only the port that is needed.'], { s: 0.9, vis: 0 }), w2: R.at('t_wall', 0, 1, 'cream', 'firewall', null, { s: 0.9, vis: 0 }), w3: R.at('t_wall', 2.6, 1, 'cream', 'firewall', null, { s: 0.9, vis: 0 }), key: R.at('t_seal', -1.3, 2.6, 'mustard', 'who are you?', ['The check', 'Login, device, purpose. For every single request.'], { s: 1.2, vis: 0 })
  }, scenes: [
    { tab: 'One hall', start: ['A flat network', 'All computers stand in one large hall.'], steps: [
      { t: 'One wrong click', p: 'At the reception, malware is now running.', do: { bug: { vis: 1 }, desk: { idle: 'shake' } } },
      { t: 'Next to the files', p: 'Nothing stands in the way. It finds the file server within seconds.', do: { bug: { x: -1.3, z: 0.7 }, files: { idle: 'shake', tint: 'red', tone: 'red' } } },
      { t: 'And on', p: 'Payment, backups, everything.', do: { bug: { x: 3.9, z: 0.7 }, pay: { idle: 'shake', tint: 'red', tone: 'red' }, back: { idle: 'shake', tint: 'red', tone: 'red' } }, pop: ['red', 'Flow broken: everything encrypted', 'From one click to a ransom note, often in a single day.', 1, 'And with walls?'] }
    ] },
    { tab: 'Several rooms', set: { w1: { vis: 1 }, w2: { vis: 1 }, w3: { vis: 1 } }, start: ['The same company, with walls', 'Every door only lets through what is needed.'], steps: [
      { t: 'The same click', p: 'Malware at the reception.', do: { bug: { vis: 1 }, desk: { idle: 'shake' } } },
      { t: 'To the files, only port 445', p: 'The reception needs the files. So this door is open a little. The damage reaches as far as the rights of this one person.', do: { bug: { x: -1.3, z: 0.7 }, files: { idle: 'glow' } } },
      { t: 'And here it ends', p: 'From the file server, no door leads to the payment system or to the backups.', do: { bug: { x: -0.6, z: 1.9, idle: 'shake' }, files: { idle: '' }, w2: { idle: 'glow' }, back: { idle: 'glow' } } }
    ] },
    { tab: 'Check every request', set: { key: { vis: 1 } }, start: ['Zero trust', 'It doesn\'t matter where you stand. What counts is who you are.'], steps: [
      { t: 'A genuine colleague', p: 'Login with a security key, known laptop, up to date. For the files: yes.', do: { desk: { idle: 'glow' }, key: { tag: 'yes, for the files' }, files: { idle: 'glow' } } },
      { t: 'The same person, to the payment system', p: 'Known, but not responsible for it. No.', do: { files: { idle: '' }, key: { tag: 'no, not your job', tint: 'red', tone: 'red', idle: 'shake' } } },
      { t: 'The malware', p: 'It stands inside the building. Before, that was enough. Now it has no key to show.', do: { desk: { idle: '' }, bug: { vis: 1, x: -2.4, z: 2.8, idle: 'shake' } } },
      { t: 'A colleague at home', p: 'Outside, but with key and known laptop. That is exactly as good as in the office.', do: { bug: { vis: 0 }, desk: { tag: 'reception, at home', hop: 1 }, key: { tag: 'yes, for the files', tint: 'moss', tone: 'moss', idle: '' }, files: { idle: 'glow' } } }
    ] }
  ] });

  KTLAB.custom('zt-gate', function (box) {
    var Q = [['Login', ['Security key', 'Password and code', 'Only a password']], ['Device', ['Company laptop, up to date', 'Company laptop, updates missing', 'Unknown device']], ['Place', ['In the office', 'At home', 'Another country, 3 at night']], ['Wants to see', ['Lunch menu', 'Customer list', 'Payment system']]], v = [0, 0, 0, 0], out = air();
    function draw() {
      var risk = [0, 1, 3][v[0]] + [0, 2, 4][v[1]] + [0, 0, 2][v[2]], limit = [7, 3, 1][v[3]], res = risk <= limit ? 'yes' : risk <= limit + 2 ? 'ask' : 'no', W = [];
      if (v[0] === 2) W.push('A password alone can be stolen.'); if (v[1] === 1) W.push('The laptop needs its updates first.'); if (v[1] === 2) W.push('Nobody knows what is running on this device.'); if (v[2] === 2) W.push('This place and time are unusual for this person.'); if (v[2] === 0) W.push('Being in the office doesn\'t count for anything here.');
      out.innerHTML = '<div class="cn-verdict ' + (res === 'yes' ? 'ok' : res === 'no' ? 'bad' : '') + '"><b>' + { yes: 'Come in, to this one application', ask: 'One more proof, please', no: 'Not like this' }[res] + '</b><span>' + (W.join(' ') || 'Known person, healthy device, usual time.') + '</span></div>';
    }
    Q.forEach(function (q, k) { box.appendChild(el('p', { text: q[0], style: 'margin:.7rem 0 .3rem;font-weight:700' })); box.appendChild(opts(q[1], function (i) { v[k] = i; draw(); })); }); box.appendChild(out); draw();
  });

  HARBOUR.steps('dot1x-talk', { tabs: [
    { tab: 'Anna logs in', intro: 'The port is closed. Only EAP gets through, and only as far as the switch.', cols: ['Laptop', 'Switch', 'RADIUS'], steps: [
      ['Laptop', 'Switch', 'EAPOL Start', 'The cable is in. "I would like to log in."'], ['Switch', 'Laptop', 'Who are you?', 'EAP Request, Identity.'], ['Laptop', 'Switch', 'anna', 'Only the name, without a password.'], ['Switch', 'RADIUS', 'Access-Request: anna', 'The switch packs it into a RADIUS message, over UDP.'], ['RADIUS', 'Laptop', 'Challenge: a TLS tunnel', 'First the server shows its certificate. The laptop has to check it.'], ['Laptop', 'RADIUS', 'Password, inside the tunnel', 'The switch can\'t read along. It only passes on.'], ['RADIUS', 'Switch', 'Access-Accept, VLAN 10', 'Yes, and into the office network.'], ['Switch', 'Laptop', 'EAP Success', 'The port opens. Now DHCP can begin.']] },
    { tab: 'Wrong password', intro: 'The same way, up to the last step.', cols: ['Laptop', 'Switch', 'RADIUS'], steps: [
      ['Switch', 'RADIUS', 'Access-Request: anna', 'With the wrong password in the tunnel.'], ['RADIUS', 'Switch', 'Access-Reject', 'The server writes "Login incorrect" into its log.', 'bad'], ['Switch', 'Laptop', 'EAP Failure', 'The port stays closed, or opens into a quarantine VLAN, if one was set.', 'bad'], ['Switch', 'Laptop', 'Who are you?', 'After a pause of a minute, it asks again.']] },
    { tab: 'A printer', intro: 'It has never heard of 802.1X. With mab, the switch helps it.', cols: ['Printer', 'Switch', 'RADIUS'], steps: [
      ['Switch', 'Printer', 'Who are you?', 'Three times, without an answer.'], ['Printer', 'Switch', 'DHCP Discover', 'It only wants an address. The switch throws the frame away, but reads the MAC address.'], ['Switch', 'RADIUS', 'Access-Request: 02b1...', 'Name and password are the MAC address.'], ['RADIUS', 'Switch', 'Access-Accept, VLAN 30', 'Into the zone for printers, where there is little to steal.']] },
    { tab: 'Server away', intro: 'The RADIUS server is being restarted.', cols: ['Laptop', 'Switch', 'RADIUS'], steps: [
      ['Laptop', 'Switch', 'anna', 'Everything is as usual.'], ['Switch', 'RADIUS', 'Access-Request', 'No answer.', 'bad'], ['Switch', 'RADIUS', 'Once more', 'Still nothing. In the log: RADIUS server is not responding.', 'bad'], ['Switch', 'Laptop', '(silence)', 'Nobody new gets in. That is why one runs two servers.', 'bad']] }
  ] });

  KT3D.lab('flood-3d', { set: 'layout', view: V, actors: Object.assign({
    a: R.at('t_laptop', -4.3, 0, 'teal', 'a customer', ['A customer', 'Would like to buy a chair.'], { s: 0.8 }), b1: R.at('t_camera', -4.4, 1.6, 'dark', 'hacked camera', null, { s: 0.7, vis: 0 }), b2: R.at('t_camera', -3.6, 2.6, 'dark', 'hacked TV box', null, { s: 0.7, vis: 0 }), isp: R.at('t_sigbox', -0.4, 0.8, 'mustard', 'provider', ['The provider', 'Its lines are thick.'], { s: 0.9 }), fw: R.at('t_gate', 2.4, 0.8, 'moss', 'firewall', ['Your firewall', 'It stands behind the line.'], { s: 0.75 }), shop: R.at('t_server', 4.4, 0.8, 'persimmon', 'the shop', ['The shop', 'Its line can carry 1 Gbit/s.'], { s: 0.8 }),
    o: R.at('t_letter', -3.6, 0.9, 'cream', 'order', null, { s: 1.1, vis: 0 }), f1: R.at('t_drum', -2.6, 1.6, 'red', 'flood', null, { s: 0.7, vis: 0 }), f2: R.at('t_drum', -2.2, 2.4, 'red', 'flood', null, { s: 0.7, vis: 0 }), wash: R.at('t_office', -0.2, 2.8, 'lake', 'scrubbing centre', ['The cleaning centre', 'It has room for far more than the largest flood.'], { s: 0.55, vis: 0 })
  }, R.line({ x: [-4.2, 0.5], i: [-0.4, 1.2], g: [2.4, 1.2], s: [4.4, 1.2], y: [-3.8, 2] }, [['x', 'i', 'teal'], ['i', 'g', 'grey'], ['g', 's', 'grey'], ['y', 'i', 'red']])), scenes: [
    { tab: 'The flood', set: { b1: { vis: 1 }, b2: { vis: 1 } }, start: ['A thousand hired devices', 'Nobody wants to get in. They only want the shop to be full.'], steps: [
      { t: 'An ordinary order', p: 'It gets through without trouble.', do: { o: { vis: 1, x: 4.2, z: 1.9 }, shop: { idle: 'glow' } } },
      { t: 'On command', p: 'All devices send at once, 30 Gbit/s in total.', do: { o: { vis: 0, x: -3.6, z: 0.9 }, shop: { idle: '' }, b1: { idle: 'shake' }, b2: { idle: 'shake' }, f1: { vis: 1 }, f2: { vis: 1 } } },
      { t: 'The line is full', p: 'Between the provider and the firewall, only 1 Gbit/s fits. 29 of 30 parts are lost here, and the order with them.', do: { f1: { x: 0.8, z: 1.6 }, f2: { x: 1.4, z: 2.2 }, o: { vis: 1, x: -1.4, z: 1.7, idle: 'shake' } }, pop: ['red', 'Flow broken: the line is full', 'The firewall works perfectly. It just gets nothing sensible to see any more.', 'next', 'What helps?'] },
      { t: 'Stop it before the line', p: 'Only somebody who stands in front of the narrow place can help.', do: { fw: { idle: 'shake' }, isp: { idle: 'glow' } } }
    ] },
    { tab: 'With a cleaning centre', set: { b1: { vis: 1, idle: 'shake' }, b2: { vis: 1, idle: 'shake' }, wash: { vis: 1 } }, start: ['The same flood', 'This time, the way leads through a cleaning centre.'], steps: [
      { t: 'A new way', p: 'Over BGP, the address of the shop is now announced from the cleaning centre.', do: { wash: { idle: 'glow' }, isp: { idle: 'glow' } } },
      { t: 'The flood arrives there', p: 'It has terabits of room. What is obviously nonsense is thrown away.', do: { isp: { idle: '' }, f1: { vis: 1, x: -1.3, z: 2.6 }, f2: { vis: 1, x: -2.2, z: 2.9 } } },
      { t: 'Only the good part goes on', p: 'Usually through a tunnel, to the real address of the shop.', do: { f1: { vis: 0 }, f2: { vis: 0 }, wash: { idle: '' }, o: { vis: 1, x: 4.2, z: 1.9 }, shop: { idle: 'glow' } } }
    ] },
    { tab: 'SYN flood', set: { b1: { vis: 1 }, shop: { tag: 'waiting list: 0 of 128' } }, start: ['Small packets, great effect', 'The line isn\'t full. The list is.'], steps: [
      { t: 'SYN, and then nothing', p: 'Every SYN has another false sender. The server reserves a place for each of them and waits.', do: { b1: { idle: 'shake' }, f1: { vis: 1, x: 3.4, z: 2, tag: 'SYN, SYN, SYN' }, shop: { tag: 'waiting list: 128 of 128', idle: 'shake' } } },
      { t: 'No place left', p: 'The genuine customer knocks.', do: { o: { vis: 1, x: 3, z: 1.7, tag: 'a real SYN', idle: 'shake' } }, pop: ['red', 'Flow broken: list full', 'The processor is bored, the line is empty, and still nobody gets in.', 'next', 'What helps?'] },
      { t: 'SYN cookies', p: 'The server no longer writes anything down. It hides the data in its sequence number. Only those who answer get a place.', do: { shop: { tag: 'no list needed', idle: 'glow' }, o: { x: 4.2, z: 1.9, idle: '', tag: 'order' } } }
    ] }
  ] });

  KTLAB.custom('amp-calc', function (box) {
    var S = [['DNS', 54, 'An open resolver answers a question of 60 bytes with 3,000 bytes.', 'Only answer your own customers, limit the rate.'], ['NTP, monlist', 556, 'An old command listed the last 600 visitors.', 'Update. The command was removed in 2010.'], ['SSDP', 30, 'Routers and TVs that explain themselves to the whole internet.', 'Block UDP port 1900 at the edge.'], ['memcached', 51000, 'A store without a password. The attacker first puts something large into it.', 'Never reachable from the internet, UDP off.'], ['TCP, SYN-ACK', 1, 'The handshake answers with the same size, a few times over.', 'Not worth it for the attacker, but it happens.']], i = 0, v = 10, out = air();
    function fmt(m) { return m >= 1e6 ? (m / 1e6).toFixed(m < 1e7 ? 1 : 0) + ' Tbit/s' : m >= 1000 ? (m / 1000).toFixed(m < 1e4 ? 1 : 0) + ' Gbit/s' : Math.round(m) + ' Mbit/s'; }
    function draw() { var s = S[i], o = v * s[1], w = Math.max(3, Math.min(100, Math.log10(o) / 7 * 100)); out.innerHTML = '<div class="cn-vals"><div><b>' + fmt(v) + '</b><span>the attacker sends</span></div><div><b>x ' + s[1].toLocaleString('en') + '</b><span>up to</span></div><div><b>' + fmt(o) + '</b><span>reach the victim</span></div></div><div style="height:1.1rem;border-radius:.6rem;background:#e6d6b8;margin:.6rem 0;overflow:hidden"><i style="display:block;height:100%;width:' + w + '%;background:' + C[o > 1000 ? 'red' : 'mustard'] + '"></i></div><p class="hb-note' + (o > 1000 ? ' bad' : '') + '">' + s[2] + ' ' + (o > 1000 ? 'A company line of 1 Gbit/s is full.' : 'A line of 1 Gbit/s still holds.') + '</p><p><b>What the owner of the server can do:</b> ' + s[3] + '</p>'; }
    box.appendChild(opts(S.map(function (s) { return s[0]; }), function (k) { i = k; draw(); })); box.appendChild(slide('The attacker has', 1, 200, v, function (x) { v = x; draw(); }, function (x) { return x + ' Mbit/s'; })); box.appendChild(out); draw();
  });

  KTINFO.sheet('watch-sources', { title: 'Four ways of watching', sub: 'Each one sees something that the others miss.', c: 'lake', blocks: [
    { head: ['Way', 'It sees', 'It misses'], table: [['Packets: IDS such as Suricata, Zeek', 'Known attacks, odd protocols, names in TLS and DNS', 'What is encrypted, and what doesn\'t pass the mirror port'], ['Flow records: NetFlow, IPFIX', 'Who with whom, when, how much. Even for whole months', 'The contents'], ['Logs: servers, firewalls, logins', 'What really happened on the machine', 'What nobody logs, or what the attacker deletes'], ['Decoys: honeypots', 'Everybody who looks around where nobody should', 'Whoever goes straight to the target']] },
    { title: 'A flow record says for example', head: ['Field', 'Value'], table: [['From and to', '10.0.0.12:51044, 203.0.113.99:443'], ['Begin and end', '03:12:07 to 03:41:55'], ['Amount', '41 GB out, 90 MB in'], ['What makes you suspicious', 'So much, at this time, in this direction']] },
    { note: 'Nobody can read everything. Begin with three alarms that you really want to be woken for.' }
  ] });
  KTINFO.sheet('rule-triage', { title: 'Who has blocked it?', sub: 'From the complaint to the rule.', c: 'persimmon', blocks: [
    { path: [
      ['Exactly what doesn\'t work?', 'Who, to where, which port, since when?', 'Try it yourself: `nc -vz ADDRESS PORT`', 'persimmon'], ['Refused, or silence?', '"refused": the target answers. Silence: a firewall', 'Refused: look at the service, not at the rules', 'mustard'], ['Does the question reach the firewall?', '`tcpdump` or the counters', 'No: look at routes and cables', 'teal'], ['Which rule counts up?', '`show access-lists`, `nft list ruleset`', 'The first one that fits. Is it the right one?', 'lake'], ['Does the answer come back?', 'Log: IN and OUT', 'Rule for established connections missing', 'plum'], ['Has the address been translated?', 'NAT table, `conntrack -L`', 'The rule must name the address that the filter sees', 'moss'], ['Now change one line', 'Test, write down why', 'And test that the forbidden is still forbidden', 'rose']
    ] },
    { note: 'Before a change on a distant firewall: `reload in 10`, or a job that restores the old rules after five minutes. Then you can\'t lock yourself out.' }
  ] });
})();

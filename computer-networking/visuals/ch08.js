/* Chapter 8: IPv6. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var hex = function (n) { return n.toString(16); }, rnd = function (n) { return Math.floor(Math.random() * n); };
  function short(g) { var at = -1, len = 1; for (var i = 0; i < 8; i++) { var j = i; while (j < 8 && g[j] === 0) j++; if (j - i > len) { at = i; len = j - i; } } return at < 0 ? g.map(hex).join(':') : g.slice(0, at).map(hex).join(':') + '::' + g.slice(at + len).map(hex).join(':'); }

  KTLAB.custom('shorten-v6', function (box) {
    var g = [0x2001, 0xdb8, 0, 0x10, 0, 0, 0, 0x53], step = 0, right = 0, out = el('div', { 'aria-live': 'polite' }), said = el('p', { class: 'hb-note' }), inp = el('input', { class: 'cn-inp wide', type: 'text', spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Your short form', placeholder: 'your short form', onkeydown: function (e) { if (e.key === 'Enter') check(); } });
    var show = el('button', { type: 'button', class: 'btn small', onclick: function () { step = (step + 1) % 3; draw(); } });
    box.appendChild(out); box.appendChild(el('div', { class: 'kl-row' }, [inp, el('button', { type: 'button', class: 'btn small run', text: 'Check', onclick: check }), show, el('button', { type: 'button', class: 'btn small', text: 'Another address', onclick: function () { make(); } })])); box.appendChild(said);
    function make() { g = [0x2001, 0xdb8, 0, 0, 0, 0, 0, 0]; var n = 1 + rnd(3); for (var i = 0; i < n; i++) g[2 + rnd(6)] = [0x10, 0xa0, 0x1, 0x500, 0xc00, 0xbeef, 0x80, 0x9][rnd(8)]; if (!g[7] && Math.random() < 0.7) g[7] = 1 + rnd(200); step = 0; inp.value = ''; said.className = 'hb-note'; said.textContent = 'Type the shortest form and press Check.'; draw(); }
    function check() { var v = inp.value.trim(), s = short(g), ok = v.toLowerCase() === s, bad = function (t) { said.className = 'hb-note bad'; said.textContent = t; }; if (ok) { right++; step = 2; draw(); said.className = 'hb-note'; said.innerHTML = '<b>Right.</b> ' + right + ' solved so far.'; return; } if (!v) return bad('Type something first.'); if ((v.match(/::/g) || []).length > 1) return bad('The :: may appear only once.'); var p = window.NET && NET.ip.norm(v.toLowerCase()); if (p === s) return bad('This is the same address, but it can still be shorter, or the :: is in the wrong place.'); bad(p ? 'This is a different address: ' + p + '. Did you leave out a zero on the right of a group?' : 'This isn\'t a valid address. Count the groups.'); }
    function draw() {
      var at = -1, len = 1; for (var i = 0; i < 8; i++) { var j = i; while (j < 8 && g[j] === 0) j++; if (j - i > len) { at = i; len = j - i; } } show.textContent = ['Show rule 1', 'Show rule 2', 'Hide'][step];
      out.innerHTML = '<div class="cn-six">' + g.map(function (x, k) { var h = ('000' + hex(x)).slice(-4), z = 4 - hex(x).length; return '<span class="' + (step > 1 && k >= at && k < at + len && at >= 0 ? 'zero' : '') + '">' + (step ? '<s>' + h.slice(0, z) + '</s>' : h.slice(0, z)) + h.slice(z) + '</span>'; }).join('<i>:</i>') + '</div><p>' + ['Eight groups, all digits written.', '<b>Rule 1:</b> leave out the zeros on the left of each group: <code>' + g.map(hex).join(':') + '</code>', '<b>Rule 2:</b> ' + (at < 0 ? 'there is no chain of zero groups here.' : 'the longest chain of zeros becomes a double colon.') + ' Result: <code>' + short(g) + '</code>'][step] + '</p>';
    }
    said.textContent = 'Type the shortest form and press Check.'; draw(); box._test = { short: short };
  });

  KTINFO.sheet('five-kinds', { title: 'Five kinds of IPv6 address', sub: 'Look at the beginning. It tells you how far the address reaches.', c: 'teal', blocks: [
    { title: 'For one device', cards: [
      { op: '2... or 3...', title: 'Global', text: 'Unique in the whole world, like a public IPv4 address. Reachable from the internet if the firewall allows it.', c: 'teal' },
      { op: 'fe80::', title: 'Link-local', text: 'Always there, only valid on this cable. Neighbours and routers use it.', c: 'mustard' },
      { op: 'fd...', title: 'Unique local', text: 'Private. Valid inside the company, never on the internet.', c: 'plum' }
    ] },
    { title: 'For several', cards: [
      { op: 'ff...', title: 'Multicast', text: 'All members of a group receive the packet. ff02::1 is everybody on the cable, ff02::2 all routers.', c: 'persimmon' },
      { op: 'like global', title: 'Anycast', text: 'The same address on several servers. The network leads you to the nearest one. You can\'t see it from the address.', c: 'lake' }
    ], n: 2 },
    { title: 'Also good to know', table: [['::1', 'This computer itself, like 127.0.0.1'], ['::', 'No address yet, or: all addresses'], ['::/0', 'The default route'], ['2001:db8::/32', 'For documentation and courses'], ['64:ff9b::/96', 'An IPv4 address in disguise (NAT64)']], head: ['Address', 'Meaning'] },
    { note: 'One card, several addresses: link-local, one global address for incoming connections, and changing ones for outgoing connections. That is normal.' }
  ] });

  KT3D.lab('nameplate-3d', { set: 'layout', view: V, actors: Object.assign({
    lena: R.at('t_laptop', -3.6, 1.6, 'persimmon', 'Lena, new here', ['Lena\'s laptop', 'It only has a link-local address so far.']), box: R.at('t_sigbox', 3.4, 0.4, 'teal', 'router', ['The router', 'Its interface has the address 2001:db8:10::1/64.']), yard: R.at('t_yard', 0, 0, 'cream', 'switch', null, { s: 0.85 }),
    ask: R.at('t_flag', -2.2, 2.7, 'mustard', 'Is there a router?', null, { vis: 0, s: 0.9 }), ra: R.at('t_board', 1.6, 2.3, 'teal', '2001:db8:10::/64', null, { vis: 0, s: 0.9 }), half: R.at('t_card', -1.9, 3, 'plum', ':65d0:775b:3d6b:8da6', null, { vis: 0, s: 1.3 }), plate: R.at('t_seal', -3.6, 3, 'gold', '', null, { vis: 0, s: 0.9 }), evil: R.at('t_laptop', 3.6, 3, 'dark', 'somebody else', ['A computer that plays router', 'Often it isn\'t even evil, only a badly set up Windows computer that shares its connection.'], { vis: 0 })
  }, R.line({ l: [-3.6, 1.6], s: [0, 0], r: [3.4, 0.4], e: [3.6, 3] }, [['l', 's'], ['s', 'r', 'teal']])), scenes: [
    { tab: 'SLAAC', start: ['A new laptop', 'Nobody has entered anything. Watch how it gets a name of its own.'], steps: [
      { t: 'Is there a router here?', p: 'A router solicitation goes to ff02::2, the group of all routers.', do: { ask: { vis: 1, idle: 'glow' }, lena: { idle: 'glow' } } },
      { t: 'This is the prefix', p: 'The router answers to everybody: the first half of the address, and "I am the way out".', do: { ask: { vis: 0 }, box: { idle: 'glow' }, ra: { vis: 1 } } },
      { t: 'The second half', p: 'The laptop makes up 64 bits. It asks nobody for them.', do: { box: { idle: '' }, ra: { x: -0.5, z: 2.9 }, half: { vis: 1 } } },
      { t: 'Does anybody have this already?', p: 'It asks once for its own address. Silence means: free.', do: { half: { idle: 'glow' }, yard: { idle: 'glow' } } },
      { t: 'Finished', p: 'No server has kept a list. The laptop did it on its own.', do: { yard: { idle: '' }, half: { vis: 0 }, ra: { vis: 0 }, plate: { vis: 1 }, lena: { tag: '2001:db8:10:0:65d0:...', tone: 'moss', idle: 'glow' } } }
    ] },
    { tab: 'A false router', set: { evil: { vis: 1 } }, start: ['Everybody may shout', 'The laptop believes every router advertisement that it hears.'], steps: [
      { t: 'I am a router too', p: 'A computer in the same network announces another prefix and itself as the way out.', do: { evil: { idle: 'shake', tag: 'I am the router!', tone: 'red' }, ra: { vis: 1, x: 1.4, z: 3, tint: 'red', tag: '2001:db8:666::/64', tone: 'red' } } },
      { t: 'And the laptop believes it', p: 'Now its packets go to the wrong machine.', do: { ra: { x: -1.6, z: 2.8 }, lena: { tag: 'way out: ?', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: false router', 'Either nothing works any more, or somebody reads along. Good switches have a remedy: RA guard lets advertisements in only at the port of the real router.', 'next', 'Switch on RA guard'] },
      { t: 'RA guard', p: 'The switch throws the false advertisement away before anybody hears it.', do: { yard: { idle: 'glow', tag: 'switch with RA guard', tone: 'moss' }, ra: { vis: 0 }, evil: { idle: '', tag: 'nobody listens', tone: 'dark' }, lena: { tag: '2001:db8:10:0:65d0:...', tone: 'moss', idle: '' } } }
    ] }
  ] });

  HARBOUR.steps('dhcpv6-steps', { tabs: [
    { tab: 'SLAAC', intro: 'The normal case at home, on phones and in many offices.', cols: ['Laptop', 'Router'], steps: [['Laptop', 'Router', 'Router solicitation', 'Is there a router here?'], ['Router', 'Laptop', 'Router advertisement, M off, O off', 'Prefix 2001:db8:10::/64, name server 2001:db8:20::53. Build the rest yourself.'], ['Laptop', 'Router', 'Finished', 'Nobody has a list of who has which address.']] },
    { tab: 'With extras', intro: 'The address by SLAAC, everything else from a server.', cols: ['Laptop', 'Router', 'DHCPv6'], steps: [['Router', 'Laptop', 'Router advertisement, O on', 'Build your address. For the rest, ask DHCPv6.'], ['Laptop', 'DHCPv6', 'Information request', 'Which name servers and search domains?'], ['DHCPv6', 'Laptop', 'Reply', 'Here they are. The server remembers nothing.']] },
    { tab: 'With a memory', intro: 'The server decides and writes down who gets what.', cols: ['Laptop', 'Router', 'DHCPv6'], steps: [['Router', 'Laptop', 'Router advertisement, M on', 'Ask DHCPv6 for an address. The way out: me.'], ['Laptop', 'DHCPv6', 'Solicit', 'Is there a server?'], ['DHCPv6', 'Laptop', 'Advertise', 'Yes, I would have 2001:db8:10::1f4 for you.'], ['Laptop', 'DHCPv6', 'Request', 'I\'ll take it.'], ['DHCPv6', 'Laptop', 'Reply', 'It is yours for some hours. Written down.'], ['Router', 'Laptop', 'An Android phone in the same network', 'It ignores the M flag and gets no address this way. Offer SLAAC as well.', 'bad']] }
  ] });

  KTLAB.custom('v6-planner', function (box) {
    var len = 48, place = 1, vlan = '10', out = el('div', { 'aria-live': 'polite' }), seg = KTLAB.seg(['/48 company', '/56 small office', '/60 home', '/64 phone'], function (i) { len = [48, 56, 60, 64][i]; draw(); }), pl = el('input', { type: 'range', min: 0, max: 15, value: 1, 'aria-label': 'Place', oninput: function () { place = +pl.value; draw(); } }), lp = el('b'), wp = el('div', { class: 'cn-range' }, [el('label', { class: 'cn-lab' }, [el('span', { text: 'Place' }), lp]), pl]), vs = el('div', { class: 'kl-row' }, [['10', 'Office'], ['20', 'Workshop'], ['30', 'Cameras'], ['90', 'Guests']].map(function (x) { return el('button', { type: 'button', class: 'btn small', 'data-v': x[0], text: x[1] + ', ' + x[0], onclick: function () { vlan = x[0]; draw(); } }); }));
    box.appendChild(seg); box.appendChild(wp); box.appendChild(vs); box.appendChild(out); seg.set(0);
    function draw() {
      if (!out) return; lp.textContent = hex(place); wp.style.display = len === 48 ? '' : 'none'; var four = ({ 48: hex(place) + '0' + vlan, 56: '00' + vlan, 60: '000' + vlan[0], 64: '0000' })[len], fixed = ({ 48: 0, 56: 2, 60: 3, 64: 4 })[len], ty = function (k) { return k < fixed ? 'given' : len === 48 && k === 0 ? 'place' : len === 48 && k === 1 ? 'spare' : 'vlan'; };
      [].forEach.call(vs.children, function (b) { b.classList.toggle('run', b.getAttribute('data-v') === vlan); });
      out.innerHTML = '<div class="cn-six plan"><span class="given">2001</span><i>:</i><span class="given">0db8</span><i>:</i><span class="given">0b1c</span><i>:</i><span>' + four.split('').map(function (c, k) { return '<u class="' + ty(k) + '">' + c + '</u>'; }).join('') + '</span><i>::</i><span class="dev">/64</span></div><div class="cn-key"><span><u class="given"></u>from the provider</span>' + (len === 48 ? '<span><u class="place"></u>place</span><span><u class="spare"></u>free for later</span>' : '') + (len < 64 ? '<span><u class="vlan"></u>VLAN</span>' : '') + '<span><u class="dev"></u>the device part, 64 bits</span></div>' +
        '<div class="cn-vals ip"><div><small>This network</small><b>' + short([0x2001, 0xdb8, 0xb1c, parseInt(four, 16), 0, 0, 0, 0]) + '/64</b></div><div><small>Networks in your prefix</small><b>' + Math.pow(2, 64 - len).toLocaleString('en-US') + '</b></div>' + (len === 48 ? '<div><small>One route for this place</small><b>' + short([0x2001, 0xdb8, 0xb1c, place * 4096, 0, 0, 0, 0]) + '/52</b></div>' : '') + '</div><p class="hb-note' + (len === 64 ? ' bad' : '') + '">' + ({ 48: 'Every digit has a meaning. Anybody can read the address and knows where the device stands.', 56: 'Two digits are left. The VLAN number fits in exactly.', 60: 'Only one digit is left: 16 networks. For office and guests at home, that is enough.', 64: 'No digit is left. You can give IPv6 to one single network only. Ask the provider for a larger prefix.' })[len] + '</p>';
    }
    draw();
  });

  KT3D.lab('two-gauges-3d', { set: 'layout', view: V, actors: Object.assign({
    p6: R.at('t_phone', -4, 2.2, 'teal', 'only IPv6', ['Cleo\'s phone', 'Its provider gives it no IPv4 address.']), both: R.at('t_laptop', -4, -0.3, 'persimmon', 'both', ['Lena\'s laptop', 'It has an IPv4 and an IPv6 address.'], { s: 0.9 }), box: R.at('t_sigbox', 0, 0.5, 'mustard', 'router'), new6: R.at('t_server', 4, 1.9, 'teal', 'only IPv6', null, { s: 0.85 }), old: R.at('t_server', 4, -0.4, 'plum', 'only IPv4', ['The old server', '203.0.113.80 and nothing else'], { s: 0.85 }), turn: R.at('t_turntable', 0, 2.2, 'gold', 'NAT64', ['The transfer station', 'It rebuilds the packet: another gauge, the same load.'], { vis: 0, s: 0.9 })
  }, R.line({ a: [-4, 2.2], b: [-4, -0.3], r: [0, 0.5], n: [4, 1.9], o: [4, -0.4] }, [['a', 'r', 'teal'], ['b', 'r', 'persimmon'], ['r', 'n', 'teal'], ['r', 'o', 'plum']]), R.train('w', { x: -2.7, z: 1.3, vis: 0 })), scenes: [
    { tab: 'Dual stack', start: ['Lena has both', 'For each target, she can choose the fitting gauge.'], steps: [
      { t: 'To the new server', p: 'The name has an AAAA record, so the packet goes over IPv6.', do: Object.assign({ both: { idle: 'glow' } }, R.go('w', { x: 2.7, z: 2.6 }, { W: { vis: 1, tint: 'teal' }, P: { vis: 1, tag: 'IPv6', tone: 'teal' }, L: { vis: 1 } })) },
      { t: 'To the old server', p: 'This name has only an A record. No problem, she takes IPv4.', do: R.go('w', { x: 2.5, z: 0.7 }, { W: { tint: 'plum' }, P: { tag: 'IPv4', tone: 'plum' } }) }
    ] },
    { tab: 'Only IPv6', start: ['Cleo has only IPv6', 'She wants to reach the old server.'], steps: [
      { t: 'It doesn\'t fit', p: 'The server has an address with 32 bits. In an IPv6 packet, there is no place for it.', do: Object.assign({ p6: { idle: 'shake' } }, R.go('w', { x: -1.7, z: 2.2 }, { W: { vis: 1, tint: 'teal' }, P: { vis: 1, tag: 'to 203.0.113.80?', tone: 'red' }, L: { vis: 1 } })), pop: ['red', 'Flow broken: the wrong gauge', 'IPv6 wagons can\'t run on IPv4 rails. Somebody has to move the load.', 2, 'Build a transfer station'] }
    ] },
    { tab: 'With NAT64', set: { turn: { vis: 1 } }, start: ['DNS64 and NAT64', 'Two helpers make it work without the phone noticing.'], steps: [
      { t: 'DNS64 dresses the address up', p: 'The name server answers with 64:ff9b::cb00:7150. The old address is hidden in the last 32 bits.', do: Object.assign({ p6: { idle: 'glow' } }, R.go('w', { x: -2.2, z: 2.6 }, { W: { vis: 1, tint: 'teal' }, P: { vis: 1, tag: 'to 64:ff9b::cb00:7150', tone: 'teal' }, L: { vis: 1 } })) },
      { t: 'The station changes the wagon', p: 'It recognises the prefix, takes the IPv4 address out and builds an IPv4 packet with its own sender address.', do: Object.assign({ turn: { idle: 'glow' } }, R.go('w', { x: 0, z: 2.9 }, { W: { tint: 'plum' }, P: { tag: 'to 203.0.113.80', tone: 'plum' } })) },
      { t: 'There', p: 'The old server has no idea that somebody with IPv6 is asking.', do: Object.assign({ turn: { idle: '' }, old: { idle: 'glow' } }, R.go('w', { x: 2.5, z: 0.9 })) }
    ] }
  ] });
})();

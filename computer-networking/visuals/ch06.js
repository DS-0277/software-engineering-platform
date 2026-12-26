/* Chapter 6: Wi-Fi. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var rings = function (pre, x, z, tint, vis) { return R.each([pre + '1', pre + '2', pre + '3'], function (n, i) { return ['t_ring', { x: x, z: z, y: 0.12 + i * 0.02, s: 0.9 + i * 0.95, tint: tint, vis: vis === undefined ? 0 : vis }]; }); };
  KT3D.lab('radio-waves-3d', {
    set: 'depotyard', view: { dist: 12.4, pitch: 0.6, y: 1.2, z: 0.3 },
    actors: Object.assign({
      ap: R.at('t_mast', -3.4, 0.6, 'mustard', 'access point', ['The access point', 'It sends with about 50 milliwatts, less than a small torch.']),
      near: R.at('t_laptop', -1.1, 1.6, 'teal', 'laptop, 3 m', ['Close by', 'Free air in between.'], { s: 0.85 }), far: R.at('t_phone', 3.9, 1.3, 'plum', 'phone, 15 m', ['Far away', 'The waves spread out over a larger and larger area.'], { s: 0.95 }),
      wall: R.at('t_wall', 1.4, 0.7, 'clay', 'concrete wall', ['A concrete wall', 'It takes 15 to 25 dB, so it leaves less than a hundredth of the power.'], { vis: 0 }), nb: R.at('t_mast', 4.6, -0.4, 'rose', 'neighbour', ['The neighbour\'s access point', 'It belongs to somebody else, but the air belongs to everybody.'], { vis: 0 })
    }, rings('r', -3.4, 0.6, 'gold'), rings('q', 4.6, -0.4, 'rose')),
    scenes: [
      { tab: 'Free air', start: ['Waves in all directions', 'An access point is like a lamp. The light gets weaker the further you walk away.'], steps: [
        { t: 'It sends', p: 'The wave spreads out like a ring on water.', do: { r1: { vis: 1 }, r2: { vis: 1 }, near: { tag: '-48 dBm: excellent', tone: 'moss', idle: 'glow' } } },
        { t: 'Twice as far, a quarter of the power', p: 'At 15 metres, about -66 dBm arrive. That is still enough for a video call.', do: { r3: { vis: 1, s: 6.4 }, near: { idle: '' }, far: { tag: '-66 dBm: good', tone: 'moss', idle: 'glow' } } }
      ] },
      { tab: 'A wall', set: { r1: { vis: 1 }, r2: { vis: 1 }, wall: { vis: 1 } }, start: ['Concrete in the way', 'The same access point, the same phone, the same distance.'], steps: [
        { t: 'Most of it stays in the wall', p: 'The wall takes 20 dB.', do: { r3: { vis: 1, s: 4.4 }, wall: { idle: 'glow' } } },
        { t: 'Hardly anything arrives', p: '-66 minus 20 is -86 dBm.', do: { wall: { idle: '' }, far: { tag: '-86 dBm', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: too weak', 'More power doesn\'t help much, because the phone would have to answer just as loudly. A second access point behind the wall does.', 0, 'Take the wall away'] }
      ] },
      { tab: 'Same channel', set: { r1: { vis: 1 }, r2: { vis: 1 }, nb: { vis: 1 } }, start: ['The neighbour sends too', 'Both access points are on channel 6.'], steps: [
        { t: 'Two at once', p: 'In the middle, both waves arrive with about the same strength.', do: { r3: { vis: 1, s: 5.2 }, q1: { vis: 1 }, q2: { vis: 1 }, q3: { vis: 1, s: 4.4 } } },
        { t: 'Nobody is understood', p: 'It is like two people reading aloud at the same time. So they have to take turns, and each gets half of the time.', do: { far: { tag: 'half the speed', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: shared channel', 'The signal is strong and the speed is poor. Look at the channel, not at the bars.', 'next', 'Change the channel'] },
        { t: 'Channel 1 and channel 11', p: 'Now both can send at the same time. The waves are still there, but the receivers tune them out.', do: { q1: { tint: 'lake' }, q2: { tint: 'lake' }, q3: { tint: 'lake' }, nb: { tag: 'neighbour, channel 11', tone: 'lake' }, ap: { tag: 'channel 1' }, far: { tag: 'full speed', tone: 'moss', idle: 'glow' } } }
      ] }
    ]
  });

  KT3D.lab('walking-3d', {
    set: 'layout', view: V,
    actors: Object.assign({
      a: R.at('t_mast', -3.8, 0.1, 'mustard', 'AP West', ['AP West', 'Network Birch, channel 36']), b: R.at('t_mast', 3.8, 0.1, 'teal', 'AP East', ['AP East', 'The same name, the same password, channel 100']), yard: R.at('t_yard', 0, -2, 'cream', 'switch', null, { s: 0.8 }),
      me: R.at('t_phone', -3.4, 2.7, 'persimmon', 'Lena, on the phone', ['Lena\'s phone', 'It measures the signals all the time and decides on its own.'], { s: 0.9 }), m: R.at('t_mast', 0, 1.1, 'plum', 'mesh node', ['A mesh node', 'It has power, but no network cable.'], { vis: 0 })
    }, rings('r', -3.8, 0.1, 'gold', 1), rings('q', 3.8, 0.1, 'teal', 1), R.line({ c1: [-3.8, 0.1], c2: [3.8, 0.1], cs: [0, -1.2] }, [['c1', 'cs'], ['c2', 'cs']])),
    scenes: [
      { tab: 'A good change', set: { r3: { s: 3.1 }, q3: { s: 3.1 }, r2: { s: 2 }, q2: { s: 2 } }, start: ['Two access points, one name', 'Lena makes a phone call while she walks from the left to the right.'], steps: [
        { t: 'Next to AP West', p: '-50 dBm. There is no reason to change.', do: { me: { tag: 'AP West, -50 dBm', tone: 'mustard' } } },
        { t: 'In the middle', p: 'West is down to -69, East is at -60. The phone already looks around.', do: { me: { x: 0.4, tag: 'West -69, East -60', tone: 'mustard' } } },
        { t: 'It changes', p: 'The phone joins AP East. With 802.11r, this takes about 50 milliseconds, and nobody hears it in the call.', do: { me: { x: 2.2, tag: 'AP East, -54 dBm', tone: 'teal', idle: 'glow' }, yard: { idle: 'glow' } } },
        { t: 'The switch learns', p: 'The first frame over AP East shows the switch that Lena now lives at another port.', do: { me: { x: 3.4, idle: '' } } }
      ] },
      { tab: 'A sticky client', set: { r3: { s: 5.4 }, q3: { s: 5.4 }, r2: { s: 3.2 }, q2: { s: 3.2 } }, start: ['Both send with full power', 'That sounds better. It isn\'t.'], steps: [
        { t: 'Still West', p: 'Even in the middle, the signal from the left looks good enough.', do: { me: { x: 0.4, tag: 'AP West, -63 dBm', tone: 'mustard' } } },
        { t: 'And still West', p: 'Right under AP East, the phone clings to the distant one. It is slow, and it takes airtime from everybody there.', do: { me: { x: 3.4, tag: 'AP West, -72 dBm', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: sticky client', 'The call stutters although an access point hangs right above. Lower the power, so that devices let go in time.', 0, 'Lower the power'] }
      ] },
      { tab: 'Mesh', set: { r3: { vis: 0 }, q1: { vis: 0 }, q2: { vis: 0 }, q3: { vis: 0 }, b: { vis: 0 }, track_c2_cs: { vis: 0 }, r2: { s: 3.4 }, m: { vis: 1 }, me: { x: 2.6 } }, start: ['No cable to the right side', 'A mesh node passes everything on by radio.'], steps: [
        { t: 'First hop', p: 'Lena\'s frame flies to the mesh node.', do: { q1: { vis: 1, x: 0, z: 1.1, tint: 'plum' }, q2: { vis: 1, x: 0, z: 1.1, tint: 'plum', s: 2.6 }, me: { tag: 'to the mesh node', tone: 'plum' } } },
        { t: 'Second hop', p: 'The node sends the same frame again to AP West. The channel is busy twice.', do: { q2: { s: 3.8 }, m: { idle: 'glow' }, a: { idle: 'glow' }, me: { tag: 'half the speed', tone: 'mustard' } } }
      ] }
    ]
  });

  HARBOUR.dials('airtime-lab', {
    intro: 'One access point, one channel. Everybody wants to download at the same time.',
    controls: [
      { id: 'n', label: 'New, fast devices', min: 1, max: 30, step: 1, value: 3, unit: '' }, { id: 'old', label: 'Old devices far away', min: 0, max: 5, step: 1, value: 0, unit: '' },
      { id: 'hid', label: 'Can they hear each other?', options: [[0, 'yes, all of them'], [1, 'no, some are hidden']], value: 0 }, { id: 'rts', label: 'Ask first (RTS and CTS)', options: [[0, 'off'], [1, 'on']], value: 0 }
    ],
    presets: [['A quiet morning', { n: 3, old: 0, hid: 0, rts: 0 }], ['One old scanner', { n: 8, old: 1, hid: 0, rts: 0 }], ['Full meeting', { n: 25, old: 2, hid: 1, rts: 0 }]],
    run: function (v) {
      // everybody gets the same number of turns; a turn is one bundle of 64 kB, or one frame on an old device
      var N = v.n + v.old, coll = 1 - Math.pow(1 - 1 / 24, N - 1); if (v.hid && !v.rts) coll = Math.min(0.75, coll + 0.35); var tf = 64e3 * 8 / 1000 + 90, ts = 12e3 / 11 + 90, ask = v.rts ? 60 : 0, cyc = (v.n * (tf + ask) + v.old * (ts + ask)) / (1 - coll), good = (v.n * 64e3 * 8 + v.old * 12e3) / cyc, per = v.n ? 64e3 * 8 / cyc : 0, useF = v.n * (tf + ask) / cyc * 100, useS = v.old * (ts + ask) / cyc * 100;
      return { coll: coll, good: good, per: per, bad: coll > 0.45, bars: [['Airtime of the fast devices', useF, 100, useF.toFixed(0) + ' %', 'good'], ['Airtime of the old devices', useS, 100, useS.toFixed(0) + ' %', useS > 25 ? 'bad' : ''], ['Lost in collisions', coll * 100, 100, (coll * 100).toFixed(0) + ' %', coll > 0.3 ? 'bad' : '']],
        cards: [['All together', Math.round(good) + ' Mbit/s', good > 400 ? 'good' : 'bad'], ['One fast device', per < 10 ? per.toFixed(1) + ' Mbit/s' : Math.round(per) + ' Mbit/s', per > 25 ? 'good' : 'bad']],
        text: v.hid && !v.rts ? 'Hidden devices start to talk while others are still sending. Let them ask first.' : v.old && useS > 25 ? 'The old devices move almost no data, but they take much of the time.' : coll > 0.4 ? 'So many devices want to begin that they often start at the same moment.' : 'The channel is shared fairly.' };
    },
    goals: [['One old device takes more airtime than one fast one, although it moves less data', function (v) { return v.old > 0; }], ['Lose more than half of the time in collisions', function (v, r) { return r.coll > 0.5; }], ['Hidden devices, but less than 35 % collisions', function (v, r) { return v.hid && r.coll < 0.35 && v.n > 5; }]]
  });

  KTINFO.sheet('wifi-generations', { title: 'Five generations of Wi-Fi', sub: 'The speeds are the best values on paper. A phone in real life reaches a small part of them.', c: 'plum', blocks: [
    { table: [['Wi-Fi 4', '802.11n', '2009', '2.4 and 5', '0.6 Gbit/s'], ['Wi-Fi 5', '802.11ac', '2013', '5', '6.9 Gbit/s'], ['Wi-Fi 6, 6E', '802.11ax', '2021', '2.4, 5, and 6 for 6E', '9.6 Gbit/s'], ['Wi-Fi 7', '802.11be', '2025', '2.4, 5, 6', '46 Gbit/s'], ['Wi-Fi 8', '802.11bn', 'planned for 2028', '2.4, 5, 6', 'no new record planned']], head: ['Name', 'Standard', 'Finished', 'Bands in GHz', 'On paper'] },
    { title: 'What was new', cards: [
      { op: 'Wi-Fi 4', title: 'Several antennas', text: 'Two or more data streams at once (MIMO). Wider channels.', c: 'walnut' },
      { op: 'Wi-Fi 5', title: 'Speed at 5 GHz', text: 'Channels of 80 and 160 MHz, and a beam that points at the device.', c: 'lake' },
      { op: 'Wi-Fi 6', title: 'Order in the crowd', text: 'OFDMA serves several devices at once. Devices sleep longer and save battery.', c: 'teal' },
      { op: 'Wi-Fi 6E', title: 'A new road', text: 'The 6 GHz band, without old and slow devices.', c: 'moss' },
      { op: 'Wi-Fi 7', title: 'Two bands at once', text: 'Multi-link operation, channels of 320 MHz. Less waiting when one band is disturbed.', c: 'persimmon' },
      { op: 'Wi-Fi 8', title: 'Reliability', text: 'Fewer dropouts at the edge and while walking. Access points work together. Still a draft.', c: 'rose' }
    ] },
    { note: 'Good places and free channels bring more than the next generation.' }
  ] });

  HARBOUR.steps('wpa-handshake', { tabs: [
    { tab: 'Right password', intro: 'Both know the password. Nobody says it.', cols: ['Laptop', 'Access point'], steps: [
      ['Access point', 'Laptop', 'My random number: A', 'Everybody may hear it.'], ['Laptop', 'Access point', 'My random number: B, and a proof', 'From the password, A, B and both MAC addresses, the laptop has worked out a key. The proof is a check value made with this key.'],
      ['Access point', 'Laptop', 'My proof, and the key for broadcasts', 'The access point has worked out the same key. The proof fits, so the laptop knows the password. And now the laptop knows that the access point is genuine.'], ['Laptop', 'Access point', 'Done', 'From now on, everything is encrypted with a key that only these two have.']] },
    { tab: 'Wrong password', intro: 'One wrong letter is enough.', cols: ['Laptop', 'Access point'], steps: [
      ['Access point', 'Laptop', 'My random number: A', 'As before.'], ['Laptop', 'Access point', 'My random number: B, and a proof', 'The laptop used another password, so its key is a different one.', 'bad'], ['Access point', 'Laptop', 'Silence, then message 1 again', 'The proof doesn\'t fit. The access point answers nothing useful. After some tries, the laptop asks the user for the password again.', 'bad']] },
    { tab: 'Somebody listens', intro: 'A car in front of the house has recorded all four messages.', cols: ['Laptop', 'Access point', 'Listener'], steps: [
      ['Laptop', 'Listener', 'A, B and the proof', 'With WPA2, this is enough to try out passwords at home: billions per second, without anybody noticing.', 'bad'], ['Listener', 'Access point', '"birch2024" fits', 'Short passwords and words from a dictionary fall quickly. A long one with several words takes longer than a human life.', 'bad'], ['Access point', 'Laptop', 'WPA3: another greeting (SAE)', 'With WPA3, a recording is worthless. An attacker can only test one password per attempt, live, and the access point notices it.']] }
  ] });

  KTINFO.sheet('wifi-triage', { title: '"The Wi-Fi is bad"', sub: 'Who, when, and does the cable work? The answers point to different places.', c: 'lake', blocks: [
    { title: 'Who has the problem?', cards: [
      { op: 'One device', title: 'Look at the device', text: 'Old saved password, only 2.4 GHz, old security, old driver. Forget the network and join again.', c: 'teal' },
      { op: 'One room', title: 'Look at the coverage', text: 'Signal below -70 dBm: move the access point, add another one, find the wall or the metal.', c: 'persimmon' },
      { op: 'Everybody here', title: 'Look at the channel', text: 'Strong signal, low speed: shared channels, slow devices, too many at once.', c: 'mustard' },
      { op: 'The whole house', title: 'Look behind the access point', text: 'Switch, DHCP, DNS, internet line. Does a cable work?', c: 'plum' }
    ], n: 2 },
    { title: 'What the numbers say', table: [['strong', 'high', 'Wi-Fi is fine. Look further behind'], ['strong', 'low', 'Channel busy or disturbed'], ['weak', 'low', 'Too far away, or a wall'], ['changes all the time', 'changes', 'Between two access points, or a sticky client']], head: ['Signal', 'Speed', 'Meaning'] },
    { note: 'Test the same thing with a cable. If it is slow there too, stop looking at the Wi-Fi.' }
  ] });

  // a floor plan of 40 by 22 metres, one value per half metre
  KTLAB.custom('planner', function (box) {
    var MX = 40, MY = 22, WALL = [[14, 0, 14, 9, 5, 'light'], [14, 13, 14, 22, 5, 'light'], [27, 0, 27, 15, 18, 'concrete'], [27, 18, 27, 22, 18, 'concrete'], [14, 13, 23, 13, 5, 'light'], [31, 15, 40, 15, 18, 'concrete']], CH = [1, 6, 11], C = ['#c65f3f', '#1f6f78', '#8f6207', '#74508c'], ap = [{ x: 3, y: 3, ch: 1, p: 14 }], sel = 0, view = 0, grab = false;
    var cv = el('canvas', { class: 'cn-plan', width: 800, height: 440, tabindex: 0, 'aria-label': 'Floor plan. Drag an access point, or move the chosen one with the arrow keys.' }), bar = el('div', { class: 'kl-row' }), edit = el('div', { class: 'cn-range' }), out = el('div', { 'aria-live': 'polite' }), seg = KTLAB.seg(['Signal', 'Disturbance'], function (i) { view = i; draw(); }), g = cv.getContext('2d');
    box.appendChild(el('p', { class: 'hb-intro', text: 'Dark lines are concrete (18 dB), light ones are thin walls (5 dB). Drag the access points. You have up to four.' })); box.appendChild(seg); box.appendChild(cv); box.appendChild(bar); box.appendChild(edit); box.appendChild(out); seg.set(0);
    var cross = function (a, b, c, d) { var o = function (p, q, r, s, t, u) { return (r - p) * (u - q) - (s - q) * (t - p); }; return o(a, b, c, d, this[0], this[1]) * o(a, b, c, d, this[2], this[3]) < 0 && o(this[0], this[1], this[2], this[3], a, b) * o(this[0], this[1], this[2], this[3], c, d) < 0; };
    function sig(a, x, y) { var l = a.p - 47 - 30 * Math.log10(Math.max(1, Math.hypot(a.x - x, a.y - y))); WALL.forEach(function (w) { if (cross.call(w, a.x, a.y, x, y)) l -= w[4]; }); return l; }
    function measure() {
      var n = 0, ok = 0, bad = 0, grid = []; for (var y = 0.5; y < MY; y++) for (var x = 0.5; x < MX; x++) { var L = ap.map(function (a, i) { return [sig(a, x, y), i]; }).sort(function (a, b) { return b[0] - a[0]; }), b = L[0], clash = L.slice(1).some(function (o) { return ap[o[1]].ch === ap[b[1]].ch && o[0] > -82 && o[0] > b[0] - 22; }); n++; if (b[0] >= -67) ok++; if (clash) bad++; grid.push([x, y, b[0], clash]); } return { ok: ok / n * 100, bad: bad / n * 100, grid: grid };
    }
    function draw() {
      var m = measure(), s = 20; g.fillStyle = '#f6ead2'; g.fillRect(0, 0, 800, 440);
      m.grid.forEach(function (q) { var v = q[2]; g.fillStyle = view ? (q[3] ? '#cf7a5c' : '#b9cfa3') : v >= -55 ? '#7fa765' : v >= -67 ? '#b9cfa3' : v >= -75 ? '#ecca7a' : v >= -85 ? '#dd9a72' : '#c9b8a2'; g.fillRect((q[0] - 0.5) * s, (q[1] - 0.5) * s, s, s); });
      WALL.forEach(function (w) { g.strokeStyle = w[5] === 'concrete' ? '#3a2f25' : '#a5825a'; g.lineWidth = w[5] === 'concrete' ? 8 : 4; g.beginPath(); g.moveTo(w[0] * s, w[1] * s); g.lineTo(w[2] * s, w[3] * s); g.stroke(); }); g.strokeStyle = '#3a2f25'; g.lineWidth = 6; g.strokeRect(3, 3, 794, 434);
      ap.forEach(function (a, i) { g.beginPath(); g.arc(a.x * s, a.y * s, i === sel ? 19 : 15, 0, 7); g.fillStyle = C[i]; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fbf0da'; g.stroke(); g.fillStyle = '#fbf0da'; g.font = '700 18px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), a.x * s, a.y * s + 1); });
      bar.innerHTML = ''; ap.forEach(function (a, i) { bar.appendChild(el('button', { type: 'button', class: 'btn small' + (i === sel ? ' run' : ''), text: 'AP ' + (i + 1), onclick: function () { sel = i; draw(); } })); }); if (ap.length < 4) bar.appendChild(el('button', { type: 'button', class: 'btn small', text: '+ Add one', onclick: function () { ap.push({ x: 20, y: 11, ch: 1, p: 14 }); sel = ap.length - 1; draw(); } })); if (ap.length > 1) bar.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Remove AP ' + (sel + 1), onclick: function () { ap.splice(sel, 1); sel = 0; draw(); } }));
      var a = ap[sel], pick = function (label, list, v, f) { var x = el('select', { onchange: function () { f(+x.value); draw(); } }, list.map(function (o) { return el('option', { value: o[0], text: o[1] }); })); x.value = v; return el('label', { class: 'cn-pick' }, [el('span', { text: label }), x]); };
      edit.innerHTML = ''; edit.appendChild(pick('Channel', CH.map(function (c) { return [c, String(c)]; }), a.ch, function (v) { a.ch = v; })); edit.appendChild(pick('Power', [[8, 'low, 8 dBm'], [14, 'medium, 14 dBm'], [20, 'high, 20 dBm']], a.p, function (v) { a.p = v; }));
      var win = m.ok >= 95 && m.bad <= 10; out.innerHTML = '<div class="cn-vals"><div><small>Good signal (-67 dBm or better)</small><b>' + m.ok.toFixed(0) + ' %</b><span>goal: 95 %</span></div><div><small>Disturbed by the same channel</small><b>' + m.bad.toFixed(0) + ' %</b><span>goal: 10 % at most</span></div><div><small>Access points</small><b>' + ap.length + '</b></div></div><p class="hb-note" style="margin-top:10px">' + (win ? '<b>A good plan.</b> ' + (ap.length === 4 ? 'Can you do it with three?' : 'And with few access points.') : m.ok < 95 ? (view ? 'Look at the signal: grey and orange places need help.' : 'Green is good, yellow is weak, orange and grey are too weak. The concrete rooms need their own access point.') : 'Everybody hears something, but neighbours on the same channel disturb each other. Change channels or lower the power.') + '</p>';
    }
    var at = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * MX, (e.clientY - r.top) / r.height * MY]; }, put = function (x, y) { ap[sel].x = Math.max(0.6, Math.min(MX - 0.6, x)); ap[sel].y = Math.max(0.6, Math.min(MY - 0.6, y)); draw(); };
    cv.addEventListener('pointerdown', function (e) { var p = at(e), i = ap.findIndex(function (a) { return Math.hypot(a.x - p[0], a.y - p[1]) < 2.2; }); if (i < 0) return; sel = i; grab = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* not everywhere */ } draw(); }); cv.addEventListener('pointermove', function (e) { if (grab) { var p = at(e); put(p[0], p[1]); } }); cv.addEventListener('pointerup', function () { grab = false; });
    cv.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); put(ap[sel].x + d[0], ap[sel].y + d[1]); } }); box._test = { ap: ap, measure: measure }; draw();
  });
})();

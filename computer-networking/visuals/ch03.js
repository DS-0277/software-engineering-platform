/* Chapter 3: cables, fibre and signals. */
(function () {
  'use strict';
  var R = RAILWAY;
  KT3D.lab('copper-3d', {
    set: 'signalroom', view: { dist: 10.4, pitch: 0.36, y: 1.7, z: 0 },
    actors: {
      cable: ['c_cable', { x: 0, z: 0.4, y: 0.1, info: ['A network cable', 'A jacket, and inside it four pairs of thin copper wires. Each pair has its own number of twists per metre.'] }],
      s1: R.at('t_strand', 0, 0.4, 'teal', '', ['Wire 1 of the pair', 'It carries the signal as it is.'], { vis: 0 }), s2: R.at('t_strandb', 0, 0.4, 'cream', '', ['Wire 2 of the pair', 'It carries the same signal upside down.'], { vis: 0 }),
      p1: R.at('t_spark', -3.5, 1.1, 'gold', '', null, { y: 1.5, vis: 0, s: 1.3 }), p2: R.at('t_spark', -3.5, 1.1, 'lake', '', null, { y: 1.0, vis: 0, s: 1.3 }),
      motor: R.at('t_drum', 0.4, -1.6, 'persimmon', 'electric motor', ['An electric motor', 'Its field reaches the cable next to it and pushes the voltage up and down.'], { vis: 0, s: 1.1 }),
      ear: R.at('t_yard', 4.6, 0.4, 'mustard', 'receiver', ['The receiver', 'It looks only at the difference between the two wires.'], { vis: 0, s: 0.8 })
    },
    scenes: [
      { tab: 'One pair', start: ['Four pairs in one jacket', 'We take out one pair and make it larger.'], steps: [
        { t: 'Two wires, twisted', p: 'They change places again and again, several times per centimetre.', do: { cable: { vis: 0 }, s1: { vis: 1, tag: 'wire 1', tone: 'teal' }, s2: { vis: 1 } } },
        { t: 'The same bit twice', p: 'Wire 1 goes up a little, wire 2 goes <b>down</b> by the same amount. For a one, the difference is +1 volt, for a zero it is -1 volt.', do: { p1: { vis: 1, tag: '+0.5 V', tone: 'mustard' }, p2: { vis: 1, tag: '-0.5 V', tone: 'lake' }, ear: { vis: 1 } } },
        { t: 'The receiver subtracts', p: '+0.5 minus -0.5 makes <b>1</b>. The bit has arrived.', do: { p1: { x: 3.7 }, p2: { x: 3.7 }, ear: { tag: 'difference: 1 V', tone: 'teal', idle: 'glow' } } }
      ] },
      { tab: 'A motor nearby', set: { cable: { vis: 0 }, s1: { vis: 1 }, s2: { vis: 1 }, p1: { vis: 1, tag: '+0.5 V', tone: 'mustard' }, p2: { vis: 1, tag: '-0.5 V', tone: 'lake' }, ear: { vis: 1 }, motor: { vis: 1 } }, start: ['Somebody switches on the saw', 'Its field adds 2 volts to whatever runs past.'], steps: [
        { t: 'Both wires get it', p: 'Because of the twist, both wires are near the motor equally often. So both are lifted by the same 2 volts.', do: { motor: { idle: 'shake' }, p1: { x: 0.3, tag: '+2.5 V' }, p2: { x: 0.3, tag: '+1.5 V' } } },
        { t: 'The difference stays', p: '2.5 minus 1.5 is still <b>1</b>. The disturbance is gone.', do: { p1: { x: 3.7 }, p2: { x: 3.7 }, ear: { tag: 'difference: 1 V', tone: 'teal', idle: 'glow' } } }
      ] },
      { tab: 'Without a twist', set: { cable: { vis: 0 }, s1: { vis: 1 }, p1: { vis: 1, tag: '+0.5 V', tone: 'mustard' }, p2: { vis: 1, tag: '-0.5 V', tone: 'lake' }, ear: { vis: 1 }, motor: { vis: 1 } }, start: ['A plug made in a hurry', 'Somebody untwisted the pair for ten centimetres. One wire lies closer to the motor than the other.'], steps: [
        { t: 'One wire gets more', p: 'The near wire is lifted by 2 volts, the far one only by 0.4.', do: { motor: { idle: 'shake' }, p1: { x: 0.3, tag: '+0.9 V' }, p2: { x: 0.3, tag: '+1.5 V' } } },
        { t: 'The bit flips', p: '0.9 minus 1.5 is -0.6. The receiver reads a zero instead of a one.', do: { p1: { x: 3.7, tint: 'red' }, p2: { x: 3.7, tint: 'red' }, ear: { tag: 'difference: -0.6 V', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: damaged frame', 'One wrong bit ruins the whole frame. The switch counts a CRC error and throws it away. When you make a plug, untwist no more than about one centimetre.', 0, 'Make a better plug'] }
      ] }
    ]
  });

  KT3D.lab('fibre-3d', {
    set: 'signalroom', view: { dist: 10.4, pitch: 0.36, y: 1.7, z: 0 },
    actors: Object.assign({
      shell: R.at('t_shell', 0, 0.3, 'moss', 'cladding', ['The cladding', 'Glass as well, but light moves a little faster in it. That difference makes the border act like a mirror.']),
      wide: R.at('t_core', 0, 0.3, 'cream', '', ['The core', '50 micrometres in a multimode fibre.'], { y: 0.95, s: 1.25 }),
      thin: R.at('t_thin', 0, 0.3, 'gold', '', ['A thin core', 'About 9 micrometres in a single-mode fibre.'], { y: 0.95, vis: 0 }),
      sfp: R.at('t_sfp', -5, 0.3, 'mustard', 'transceiver', ['A transceiver', 'It turns voltage into flashes of light, billions per second.'], { y: 0.5, ry: 1.5708 }), out: R.at('t_sfp', 5, 0.3, 'mustard', 'receiver', null, { y: 0.5, ry: -1.5708 })
    }, R.each(['a', 'b', 'c'], function (n, i) { return ['t_spark', { x: -3.6, z: 1.0, y: 1.15 + (i - 1) * 0.2, tint: ['persimmon', 'teal', 'lake'][i], vis: 0, s: 1.1 }]; })),
    scenes: [
      { tab: 'Multimode', start: ['A wide core', 'There is room for light at many angles.'], steps: [
        { t: 'One flash, many paths', p: 'Some of the light goes straight. Some goes in a zigzag from border to border.', do: { a: { vis: 1, x: -2.6, y: 1.5 }, b: { vis: 1, x: -2.4 }, c: { vis: 1, x: -2.6, y: 0.8 } } },
        { t: 'The zigzag is longer', p: 'After 100 metres, the straight light is a little ahead.', do: { a: { x: 0, y: 0.8 }, b: { x: 0.8 }, c: { x: 0.3, y: 1.5 } } },
        { t: 'The flash is stretched', p: 'After about 400 metres at 10 Gbit/s, one flash runs into the next, and the receiver can\'t tell them apart.', do: { a: { x: 2.3, y: 1.5 }, b: { x: 3.7 }, c: { x: 2.9, y: 0.8 }, out: { tag: 'blurred', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: too far for multimode', 'Multimode is made for one building. For longer ways, take a thinner core.', 0, 'Try single-mode'] }
      ] },
      { tab: 'Single-mode', set: { wide: { vis: 0 }, thin: { vis: 1 } }, start: ['A very thin core', 'So thin that only one path fits.'], steps: [
        { t: 'Only straight ahead', p: 'All light of a flash travels the same way.', do: { b: { vis: 1, x: -1.5, y: 1.05 } } },
        { t: 'Sharp after 10 km', p: 'The flash is weaker, but not blurred. 80 km without any help are possible, and thousands of kilometres with amplifiers.', do: { b: { x: 3.7, s: 0.8 }, out: { idle: 'glow', tag: 'clear', tone: 'teal' } } }
      ] },
      { tab: 'Dirt and bends', set: { wide: { vis: 0 }, thin: { vis: 1 }, b: { vis: 1, y: 1.05 } }, start: ['Two ways to lose light', 'The glass is perfect. The people who install it are not.'], steps: [
        { t: 'A tight bend', p: 'In a bend with a radius of less than about 3 cm, the light hits the border too steeply and part of it leaves the glass.', do: { b: { x: -0.4, s: 0.7 }, a: { vis: 1, x: -0.2, y: 2.1, s: 0.6, tag: 'lost', tone: 'red' } } },
        { t: 'A dirty connector', p: 'A grain of dust sits exactly on the 9 micrometres that matter.', do: { b: { x: 3.4, s: 0.3 }, c: { vis: 1, x: 3.6, y: 1.05, tint: 'walnut', s: 0.9, tag: 'dust', tone: 'red' }, out: { tag: 'almost dark', tone: 'red' } }, pop: ['red', 'Flow broken: too little light', 'The lamp may still be on, but frames arrive damaged. Clean both ends with a fibre cleaner, then measure again.', 0, 'Clean it'] }
      ] }
    ]
  });

  HARBOUR.dials('light-budget', {
    intro: 'Choose a module and a line. The receiver needs a certain level, but too much light is bad as well.',
    controls: [
      { id: 'm', label: 'Module', options: [['sr', '10G short, multimode'], ['lr', '10G long, 1310 nm'], ['er', '10G extra long, 1550 nm']], value: 'lr' },
      { id: 'km', label: 'Length of the fibre', min: 0.1, max: 60, step: 0.1, value: 5, unit: ' km' },
      { id: 'con', label: 'Clean connectors', min: 2, max: 10, step: 1, value: 2, unit: '' },
      { id: 'dirt', label: 'Dirty connectors', min: 0, max: 3, step: 1, value: 0, unit: '' }
    ],
    presets: [['Between two racks', { m: 'lr', km: 0.1, con: 2, dirt: 0 }], ['Across the town', { m: 'lr', km: 9, con: 4, dirt: 0 }], ['After the cleaner was here', { m: 'lr', km: 9, con: 4, dirt: 2 }]],
    run: function (v) {
      var M = { sr: [-4, -9.9, 0.5, 3, 0.4], lr: [-5, -14.4, 0.5, 0.35, 10], er: [1, -15.8, -1, 0.2, 40] }[v.m], fib = v.km * M[3], con = v.con * 0.4, dirt = v.dirt * 5, rx = M[0] - fib - con - dirt, blur = v.m === 'sr' && v.km > 0.4, low = rx < M[1], hot = rx > M[2], ok = !low && !hot && !blur, left = rx - M[1];
      return { ok: ok, rx: rx, left: left, bad: !ok, bars: [['Fibre takes', fib, 25, fib.toFixed(1) + ' dB', ''], ['Clean connectors take', con, 25, con.toFixed(1) + ' dB', ''], ['Dirt takes', dirt, 25, dirt.toFixed(1) + ' dB', dirt ? 'bad' : '']],
        cards: [['Sent', M[0].toFixed(1) + ' dBm', ''], ['Arrives', rx.toFixed(1) + ' dBm', ok ? 'good' : 'bad'], ['Needed', M[1].toFixed(1) + ' dBm at least', '']],
        text: blur ? 'Multimode reaches 400 m at most. The flashes blur, whatever the level says.' : hot ? '<b>Too much light.</b> The receiver is blinded. Put a small damper (attenuator) into the line or take a weaker module.' : low ? '<b>Too little light.</b> The link stays down or loses frames.' : left < 3 ? 'It works today, but with less than 3 dB in reserve. One dirty connector will end it.' : 'A healthy link with ' + left.toFixed(1) + ' dB in reserve.' };
    },
    goals: [['A healthy link over 30 km, with 3 dB or more in reserve', function (v, r) { return v.km >= 30 && r.ok && r.left >= 3; }], ['Blind a receiver', function (v, r) { return r.rx > -1 && v.m === 'er'; }], ['Break a 5 km link with dirt alone', function (v, r) { return v.dirt > 0 && !r.ok && v.km <= 6 && v.m === 'lr'; }]]
  });

  KTLAB.custom('noise-lab', function (box) {
    var BITS = '1101001110100010', lv = 2, noise = 10, seed = 5, NS = 'http://www.w3.org/2000/svg';
    var seg = KTLAB.seg(['Two levels', 'Four levels'], function (i) { lv = i ? 4 : 2; draw(); }), pic = el('div', { class: 'cn-wave' }), sl = el('input', { type: 'range', min: 0, max: 100, value: 10, 'aria-label': 'Noise', oninput: function () { noise = +sl.value; draw(); } }), out = el('div', { class: 'cn-vals', 'aria-live': 'polite' });
    box.appendChild(el('p', { class: 'hb-intro', text: 'The line shows the voltage as it arrives. The receiver measures once per symbol, at the dot.' })); box.appendChild(seg); box.appendChild(pic); box.appendChild(el('label', { class: 'cn-range' }, [el('span', { text: 'Noise' }), sl, el('button', { type: 'button', class: 'btn small', text: 'Send again', onclick: function () { seed += 7; draw(); } })])); box.appendChild(out); seg.set(0); draw();
    function draw() {
      var s = seed * 7919, rnd = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff * 2 - 1; }, per = lv === 2 ? 1 : 2, n = BITS.length / per, W = 720, H = 190, y = function (v) { return 95 - v * 62; }, step = 700 / n, path = '', dots = '', got = '', grid = '';
      for (var g = 0; g < lv; g++) { var gv = lv === 2 ? g * 2 - 1 : g * 2 / 3 - 1; grid += '<line x1="10" x2="710" y1="' + y(gv) + '" y2="' + y(gv) + '" stroke="#c9ad7d" stroke-dasharray="4 5"/>'; }
      for (var i = 0; i < n; i++) {
        var sym = parseInt(BITS.substr(i * per, per), 2), want = lv === 2 ? sym * 2 - 1 : sym * 2 / 3 - 1;
        for (var k = 0; k < 8; k++) { var v = want + rnd() * noise / 100 * 1.25; path += (path ? 'L' : 'M') + (10 + (i + k / 8) * step).toFixed(1) + ' ' + y(Math.max(-1.45, Math.min(1.45, v))).toFixed(1); if (k === 4) { var r = Math.max(0, Math.min(lv - 1, Math.round((v + 1) / 2 * (lv - 1)))); got += ('0' + r.toString(2)).slice(-per); dots += '<circle cx="' + (10 + (i + 0.5) * step).toFixed(1) + '" cy="' + y(Math.max(-1.45, Math.min(1.45, v))).toFixed(1) + '" r="6" fill="' + (r === sym ? '#146b66' : '#b23a2c') + '"/>'; } }
      }
      pic.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The signal on the line">' + grid + '<path d="' + path + '" fill="none" stroke="#7a5a2e" stroke-width="2.5"/>' + dots + '</svg>';
      var bad = 0, mark = ''; for (var b = 0; b < BITS.length; b++) { var w = got[b] !== BITS[b]; bad += w; mark += w ? '<mark>' + got[b] + '</mark>' : got[b]; }
      out.innerHTML = '<div><small>Sent</small><b>' + BITS + '</b></div><div><small>Received</small><b>' + mark + '</b></div><div><small>Wrong bits</small><b>' + bad + ' of 16</b><span>' + (bad ? 'The check value no longer fits. The whole frame is thrown away.' : 'The frame is accepted.') + '</span></div><div><small>Time needed</small><b>' + n + ' symbols</b><span>' + (lv === 4 ? 'half as long as with two levels' : 'one bit per symbol') + '</span></div>';
    }
  });

  KTLAB.custom('rack-lab', function (box) {
    var DEV = [['1.01', 'Access point on the ceiling', 25], ['1.02', 'Anna\'s computer', 0], ['1.03', 'Phone at the counter', 6], ['1.04', 'Camera at the door', 13], ['1.05', 'Camera with heating, yard', 28], ['1.06', 'Printer', 0], ['1.07', 'Phone in the workshop', 6]], PORT = [[30, 'PoE+'], [30, 'PoE+'], [15.4, 'PoE'], [15.4, 'PoE'], [15.4, 'PoE'], [0, 'no power'], [0, 'no power'], [0, 'no power']], BUDGET = 90, link = {}, pick = null;
    var left = el('div', { class: 'cn-col' }), right = el('div', { class: 'cn-col' }), say = el('div', { 'aria-live': 'polite' }), msg = '';
    box.appendChild(el('p', { class: 'hb-intro', text: 'Click a socket on the patch panel, then a port of the switch. Click a connected socket again to pull the cable. The switch can give 90 W altogether.' })); box.appendChild(el('div', { class: 'cn-rack' }, [left, right])); box.appendChild(say); draw();
    function draw() {
      left.innerHTML = '<h4>Patch panel</h4>'; right.innerHTML = '<h4>Switch</h4>';
      DEV.forEach(function (d, i) { var on = link[i] !== undefined; left.appendChild(el('button', { type: 'button', class: 'cn-plug' + (pick === i ? ' pick' : '') + (on ? ' on c' + i : ''), onclick: function () { msg = ''; if (on) { delete link[i]; pick = null; } else pick = i; draw(); } }, [el('b', { text: d[0] }), el('span', { text: d[1] + (d[2] ? ', needs ' + d[2] + ' W' : '') }), el('small', { text: on ? 'port ' + (link[i] + 1) : pick === i ? 'chosen' : 'free' })])); });
      PORT.forEach(function (p, j) { var who = Object.keys(link).filter(function (k) { return link[k] === j; })[0]; right.appendChild(el('button', { type: 'button', class: 'cn-plug' + (who !== undefined ? ' on c' + who : ''), onclick: function () { if (pick === null) { msg = 'First choose a socket on the left.'; return draw(); } if (who !== undefined) { msg = 'This port is taken.'; return draw(); } link[pick] = j; msg = ''; if (DEV[pick][2] > p[0]) msg = 'Port ' + (j + 1) + (p[0] ? ' gives 15.4 W at most.' : ' gives no power.') + ' ' + DEV[pick][1] + ' stays dark.'; pick = null; draw(); } }, [el('b', { text: 'Port ' + (j + 1) }), el('span', { text: p[1] + (p[0] ? ', up to ' + p[0] + ' W' : '') }), el('small', { text: who !== undefined ? DEV[who][0] : 'free' })])); });
      var w = 0, dark = 0, n = 0; Object.keys(link).forEach(function (k) { n++; if (DEV[k][2] > PORT[link[k]][0]) dark++; else w += DEV[k][2]; });
      var done = n === DEV.length && !dark;
      say.innerHTML = '<div class="cn-vals"><div><small>Connected</small><b>' + n + ' of ' + DEV.length + '</b></div><div><small>Power in use</small><b>' + w + ' of ' + BUDGET + ' W</b></div><div><small>Dark devices</small><b>' + dark + '</b></div></div>' + (msg ? '<p class="hb-note bad">' + msg + '</p>' : '') + (done ? '<p class="hb-note"><b>Everything runs.</b> 78 of 90 W are in use, so 12 W are left: enough for two more phones, but not for another camera. Write that into the documents now.</p>' : '');
    }
  });

  var P = function (o) { return 'GigabitEthernet0/' + o.n + ' is up, line protocol is up (connected)\n  ' + o.d + '-duplex, ' + o.s + 'Mb/s\n  Output drops: ' + (o.q || 0) + '\n  ' + (o.c || 0) + ' input errors, ' + (o.c || 0) + ' CRC\n  ' + (o.l || 0) + ' late collision, ' + (o.f || 0) + ' interface resets'; }, WHY = { cable: 'Bad cable or plug', duplex: 'Duplex mismatch', load: 'Too much traffic', plug: 'Loose plug', wire: 'One broken wire', old: 'Nothing is wrong today' };
  var opt = function (right, why, others) { return [[WHY[right], why, true]].concat(others.map(function (o) { return [WHY[o[0]], o[1]]; })).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }); };
  HARBOUR.pick('error-triage', { intro: 'The counters were cleared an hour ago, except in the last case.', items: [
    { title: 'Port 1: files arrive slowly', code: P({ n: 1, d: 'Full', s: 1000, c: 8213 }), lang: 'text', q: 'What is it?', options: opt('cable', 'Thousands of damaged frames in an hour, everything else normal. Change the patch cable first.', [['duplex', 'Then late collisions or half duplex would show up on one side.'], ['load', 'Damaged frames are not a question of traffic.']]) },
    { title: 'Port 2: slow under load', code: P({ n: 2, d: 'Half', s: 100, l: 1904 }), lang: 'text', q: 'What is it?', options: opt('duplex', 'Half duplex with late collisions: the other side was fixed by hand to full duplex.', [['cable', 'No CRC errors here.'], ['load', 'Then you would see output drops.']]) },
    { title: 'Port 3: video calls stutter at noon', code: P({ n: 3, d: 'Full', s: 1000, q: 55120 }), lang: 'text', q: 'What is it?', options: opt('load', 'The frames are fine, but the queue is full. Think about a faster link or priorities.', [['cable', 'There is not a single damaged frame.'], ['plug', 'The port was never reset.']]) },
    { title: 'Port 4: the connection drops when the door opens', code: P({ n: 4, d: 'Full', s: 1000, f: 46 }), lang: 'text', q: 'What is it?', options: opt('plug', '46 resets in an hour: the link goes away and comes back. Look at the plug and the way of the cable.', [['duplex', 'It runs with full duplex.'], ['load', 'No drops at all.']]) },
    { title: 'Port 5: "It used to be faster"', code: P({ n: 5, d: 'Full', s: 100 }), lang: 'text', q: 'The computer can do 1,000 Mbit/s. What is it?', options: opt('wire', '100 Mbit/s need two pairs, 1,000 need four. One broken wire is enough to fall back.', [['duplex', 'Both sides agreed on full duplex.'], ['load', 'Traffic doesn\'t change the agreed speed.']]) },
    { title: 'Port 6: 912 errors, counted since the restart three years ago', code: P({ n: 6, d: 'Full', s: 1000, c: 912 }), lang: 'text', q: 'You clear the counters, wait an hour, and still see 0. What is it?', options: opt('old', 'The errors are history. Perhaps somebody plugged in a cable in a clumsy way once.', [['cable', 'Then the number would grow again.'], ['plug', 'No resets, no new errors.']]) }
  ] });
})();

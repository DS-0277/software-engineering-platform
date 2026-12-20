/*
 * Computer Fundamentals course, chapter 3 widgets (Logic and Circuits).
 */
(function () {
  'use strict';
  var ON = '#d9703c', OFF = '#b9a48a', INK = '#3b2a1a';
  var GATES = {
    AND: function (a, b) { return a & b; }, OR: function (a, b) { return a | b; }, XOR: function (a, b) { return a ^ b; },
    NAND: function (a, b) { return (a & b) ^ 1; }, NOR: function (a, b) { return (a | b) ^ 1; }, NOT: function (a) { return a ^ 1; }
  };
  // a gate symbol drawn at (x, y), about 70 × 50, inputs on the left, output on the right
  function gateSvg(type, x, y, lit) {
    var f = lit ? '#f3d2b3' : '#efe2cb', s = '#6b4a33', body = '', bub = /^N/.test(type) && type !== 'NOT' || type === 'NOT';
    var w = 60;
    if (type === 'AND' || type === 'NAND') body = '<path d="M' + x + ' ' + (y - 25) + ' h30 a25 25 0 0 1 0 50 h-30 z" fill="' + f + '" stroke="' + s + '" stroke-width="2.5"/>';
    else if (type === 'NOT') body = '<path d="M' + x + ' ' + (y - 22) + ' L' + (x + 48) + ' ' + y + ' L' + x + ' ' + (y + 22) + ' z" fill="' + f + '" stroke="' + s + '" stroke-width="2.5"/>';
    else {
      body = '<path d="M' + x + ' ' + (y - 25) + ' q22 0 ' + (w - 5) + ' 25 q' + (-(w - 5) + 22) + ' 25 ' + (-(w - 5)) + ' 25 q14 -25 0 -50 z" fill="' + f + '" stroke="' + s + '" stroke-width="2.5"/>';
      if (type === 'XOR') body += '<path d="M' + (x - 8) + ' ' + (y - 25) + ' q14 25 0 50" fill="none" stroke="' + s + '" stroke-width="2.5"/>';
    }
    var ox = type === 'NOT' ? x + 48 : x + w - 5;
    if (bub) { body += '<circle cx="' + (ox + 5) + '" cy="' + y + '" r="5" fill="' + f + '" stroke="' + s + '" stroke-width="2.5"/>'; ox += 10; }
    return { svg: body + '<text x="' + (x + 22) + '" y="' + (y + 4) + '" text-anchor="middle" style="font:700 11px var(--sans);fill:#6b4a33">' + type + '</text>', out: ox };
  }
  function wire(d, v) { return '<path d="' + d + '" fill="none" stroke="' + (v ? ON : OFF) + '" stroke-width="' + (v ? 4 : 3) + '" stroke-linecap="round"/>'; }
  function lamp(x, y, v, label) { return '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + (v ? '#f2b04a' : '#d9c7a8') + '" stroke="#6b4a33" stroke-width="2"' + (v ? ' style="filter:drop-shadow(0 0 6px #f2b04a)"' : '') + '/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" style="font:800 13px var(--mono);fill:' + INK + '">' + v + '</text>' + (label ? '<text x="' + x + '" y="' + (y - 19) + '" text-anchor="middle" style="font:700 12px var(--sans);fill:#6b4423">' + label + '</text>' : ''); }
  function toggles(host, names, state, onChange) {
    var row = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;justify-content:center;margin:6px 0' });
    var bs = names.map(function (n) {
      var b = el('button', { type: 'button', class: 'ww-choice', onclick: function () { state[n] ^= 1; paint(); onChange(); } });
      function paint() { b.textContent = n + ' = ' + state[n]; b.classList.toggle('on', !!state[n]); }
      b.paint = paint; paint(); row.appendChild(b); return b;
    });
    host.appendChild(row);
    return { repaint: function () { bs.forEach(function (b) { b.paint(); }); } };
  }

  /* -------------------------------------------------- 3.1 gate playground */
  reg('gate-playground', function (host) {
    var tabs = el('div'), st = { A: 0, B: 1 }, type = 'AND', svgBox = el('div'), table = el('div');
    host.appendChild(tabs);
    var tg = toggles(host, ['A', 'B'], st, paint);
    host.appendChild(el('div', { style: 'display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;align-items:center' }, [svgBox, table]));
    var NAMES = ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR', 'De Morgan check'];
    SD.tabs(tabs, NAMES, function (k) { type = NAMES[k]; paint(); });
    function paint() {
      var a = st.A, b = st.B, s = '<svg viewBox="0 0 360 170" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="A logic gate">';
      var rows = [], out;
      if (type === 'De Morgan check') {
        var left = (a & b) ^ 1, right = (a ^ 1) | (b ^ 1);
        var g1 = gateSvg('NAND', 120, 50, left), g2a = gateSvg('NOT', 90, 120, a ^ 1), g2 = gateSvg('OR', 200, 130, right);
        s += lamp(30, 40, a, 'A') + lamp(30, 100, b, 'B');
        s += wire('M43 40 H120', a) + wire('M43 100 H80 V60 H120', b) + g1.svg + wire('M' + g1.out + ' 50 H315', left) + lamp(330, 50, left, 'NOT(A AND B)');
        s += wire('M30 53 V120 H90', a) + g2a.svg + wire('M' + g2a.out + ' 120 H200', a ^ 1) + wire('M43 100 V150 H120', b);
        var g2b = gateSvg('NOT', 120, 150, b ^ 1); s += g2b.svg + wire('M' + g2b.out + ' 150 H185 V140 H200', b ^ 1) + g2.svg + wire('M' + g2.out + ' 130 H315', right) + lamp(330, 130, right, 'NOT A OR NOT B');
        out = left;
        for (var i = 0; i < 4; i++) { var x = i >> 1, y = i & 1; rows.push([x, y, (x & y) ^ 1, (x ^ 1) | (y ^ 1)]); }
        table.innerHTML = tbl(['A', 'B', 'NOT(A AND B)', 'NOT A OR NOT B'], rows, a * 2 + b) + '<div class="w-note">Both columns match on every row, so the two circuits are the same.</div>';
      } else if (type === 'NOT') {
        out = GATES.NOT(a); var g = gateSvg('NOT', 140, 85, out);
        s += lamp(40, 85, a, 'A') + wire('M53 85 H140', a) + g.svg + wire('M' + g.out + ' 85 H295', out) + lamp(310, 85, out, 'out');
        table.innerHTML = tbl(['A', 'NOT A'], [[0, 1], [1, 0]], a);
      } else {
        out = GATES[type](a, b); var gg = gateSvg(type, 150, 85, out);
        s += lamp(40, 55, a, 'A') + lamp(40, 115, b, 'B') + wire('M53 55 H110 V73 H' + (type === 'XOR' ? 145 : 152), a) + wire('M53 115 H110 V97 H' + (type === 'XOR' ? 145 : 152), b) + gg.svg + wire('M' + gg.out + ' 85 H295', out) + lamp(310, 85, out, 'out');
        for (var j = 0; j < 4; j++) rows.push([j >> 1, j & 1, GATES[type](j >> 1, j & 1)]);
        table.innerHTML = tbl(['A', 'B', type], rows, a * 2 + b);
      }
      svgBox.innerHTML = s + '</svg>';
      tg.repaint();
    }
    function tbl(head, rows, hit) {
      return '<table class="tbl" style="margin:0"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r, i) { return '<tr style="' + (i === hit ? 'background:#f3d2b3;font-weight:800' : '') + '">' + r.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    }
  });

  /* -------------------------------------------------- 3.2 a transistor in 3D */
  reg('transistor-3d', function (host) {
    var C = CFV.C, volts = 0, kind = 'n', tabs = el('div');
    host.appendChild(tabs);
    var S = scene3d(host, { distance: 17, lookY: 0.5, height: 360, rotX: 0.5, rotY: -0.55, hint: 'Drag to turn' });
    var sl = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(out);
    var chan = null, electrons = [], gateBox = null;
    if (S) {
      var sub = S.box(9, 1.6, 4, 0xb9a07a); sub.position.y = -0.8;
      var src = S.box(2.2, 0.5, 3.2, C.lake); src.position.set(-3, 0.05, 0);
      var drn = S.box(2.2, 0.5, 3.2, C.lake); drn.position.set(3, 0.05, 0);
      var oxide = S.box(3.6, 0.15, 3, 0xa8916c); oxide.position.set(0, 0.1, 0);
      gateBox = S.box(3.4, 0.6, 2.8, C.persimmon); gateBox.position.set(0, 0.5, 0);
      chan = S.box(3.8, 0.12, 2.6, 0xf2b04a, 0.9); chan.position.set(0, -0.06, 0);
      [[-3, 'Source'], [3, 'Drain']].forEach(function (p) { var pin = CFV.cyl(S, 0.12, 1.6, 0x8a8f98); pin.position.set(p[0], 1.1, 0); S.label(p[1], [p[0], 2.1, 0], 'cf-lab'); });
      var gp = CFV.cyl(S, 0.12, 1.2, 0x8a8f98); gp.position.set(0, 1.4, 0); S.label('Gate', [0, 2.2, 0], 'cf-lab');
      S.label('silicon', [0, -1.4, 2.2], 'cf-lab');
      for (var i = 0; i < 14; i++) { var e = S.sphere(0.13, 0x3f6b8f); e.userData.t = i / 14; e.userData.z = (Math.random() - 0.5) * 2; electrons.push(e); }
      S.onFrame(function (now) {
        var on = isOn(), k = on ? 1 : 0;
        chan.material.opacity = 0.1 + 0.85 * Math.max(0, Math.min(1, kind === 'n' ? (volts - 0.3) / 0.3 : (0.7 - volts) / 0.3));
        electrons.forEach(function (e) {
          if (on) e.userData.t = (e.userData.t + 0.006) % 1;
          var x = -3 + e.userData.t * 6;
          e.position.set(x, on ? (Math.abs(x) < 1.9 ? -0.05 : 0.38) : 0.38 + 0.02 * Math.sin(now / 200 + e.userData.z * 5), e.userData.z * (Math.abs(x) < 1.9 && !on ? 0 : 1));
          e.visible = on || Math.abs(x) > 2;
        });
      });
    }
    function isOn() { return kind === 'n' ? volts >= 0.5 : volts < 0.5; }
    SD.tabs(tabs, ['nMOS (on when the gate is 1)', 'pMOS (on when the gate is 0)'], function (k) { kind = k ? 'p' : 'n'; paint(); });
    var s1 = SD.slider(sl, { label: 'Gate voltage', min: 0, max: 10, value: 0, fmt: function (v) { return (v / 10).toFixed(1) + ' V' + (v >= 5 ? ' (logic 1)' : ' (logic 0)'); } }, function (v) { volts = v / 10; paint(); });
    function paint() {
      var on = isOn();
      if (gateBox) gateBox.material.color.setHex(volts >= 0.5 ? 0xe0874a : 0xb98a63);
      out.innerHTML = on ? '<b style="color:#5b7a4a">ON:</b> the gate\'s electric field opens a thin <b>channel</b> under it, and electrons flow from source to drain. The switch is closed.' : '<b style="color:#a3442f">OFF:</b> no channel, so no current flows between source and drain. The switch is open.';
      out.innerHTML += '<br><small>A ' + kind + 'MOS transistor turns on when its gate is ' + (kind === 'n' ? '1 (high voltage)' : '0 (low voltage)') + '. Real ones are only a few dozen atoms across in places.</small>';
    }
    paint();
  });

  /* -------------------------------------------------- 3.2 CMOS gates */
  reg('cmos-gates', function (host) {
    var tabs = el('div'), st = { A: 0, B: 0 }, type = 'NOT', svgBox = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs);
    var tg = toggles(host, ['A', 'B'], st, paint);
    host.appendChild(svgBox); host.appendChild(note);
    SD.tabs(tabs, ['NOT (2 transistors)', 'NAND (4 transistors)'], function (k) { type = k ? 'NAND' : 'NOT'; paint(); });
    function tr(x, y, kind, on, label) {
      var col = on ? '#5b7a4a' : '#a3442f';
      return '<rect x="' + (x - 22) + '" y="' + (y - 20) + '" width="44" height="40" rx="8" fill="' + (on ? '#dfe8cf' : '#f0d8ca') + '" stroke="' + col + '" stroke-width="2.5"/>' +
        '<text x="' + x + '" y="' + (y - 2) + '" text-anchor="middle" style="font:800 12px var(--mono);fill:' + INK + '">' + kind + '</text><text x="' + x + '" y="' + (y + 13) + '" text-anchor="middle" style="font:700 10.5px var(--sans);fill:' + col + '">' + (on ? 'ON' : 'off') + '</text>' +
        '<text x="' + (x - 30) + '" y="' + (y + 4) + '" text-anchor="end" style="font:700 12px var(--mono);fill:#6b4423">' + label + '</text>';
    }
    function paint() {
      var a = st.A, b = st.B, s = '<svg viewBox="0 0 420 300" style="width:100%;max-width:560px;display:block;margin:0 auto;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="A CMOS circuit">';
      s += '<rect x="20" y="14" width="380" height="16" rx="6" fill="#e9b27a"/><text x="30" y="27" style="font:700 11px var(--sans);fill:' + INK + '">POWER (1)</text>';
      s += '<rect x="20" y="270" width="380" height="16" rx="6" fill="#9c8f80"/><text x="30" y="283" style="font:700 11px var(--sans);fill:#fbf3e4">GROUND (0)</text>';
      var out, up, down;
      if (type === 'NOT') {
        var pOn = !a, nOn = !!a; up = pOn; down = nOn; out = up ? 1 : 0;
        s += wire('M210 30 V75', up) + tr(210, 95, 'pMOS', pOn, 'A') + wire('M210 115 V150', up) + wire('M210 150 V185', down) + tr(210, 205, 'nMOS', nOn, 'A') + wire('M210 225 V270', down);
      } else {
        var p1 = !a, p2 = !b, n1 = !!a, n2 = !!b; up = p1 || p2; down = n1 && n2; out = up ? 1 : 0;
        s += wire('M150 30 V75', p1) + tr(150, 95, 'pMOS', p1, 'A') + wire('M270 30 V75', p2) + tr(270, 95, 'pMOS', p2, 'B') + wire('M150 115 V150 H270 V115', up);
        s += wire('M210 150 V160', down) + tr(210, 180, 'nMOS', n1, 'A') + wire('M210 200 V212', down) + tr(210, 232, 'nMOS', n2, 'B') + wire('M210 252 V270', down);
      }
      s += wire('M210 150 H330', out) + lamp(350, 150, out, 'out');
      svgBox.innerHTML = s + '</svg>';
      note.innerHTML = (type === 'NOT' ? 'Input A = ' + a + ': the ' + (a ? 'nMOS is on, pulling the output down to 0' : 'pMOS is on, pulling the output up to 1') + '.' :
        'The two pMOS are side by side (parallel), so either one being on pulls the output up. The two nMOS are in a row (series), so the output only drops to 0 when <b>both</b> A and B are 1. That is NAND.') +
        ' <small>Exactly one side conducts at a time, so almost no current flows straight from power to ground.</small>';
      tg.repaint();
    }
  });

  /* -------------------------------------------------- 3.3 full adder circuit */
  reg('full-adder-circuit', function (host) {
    var st = { A: 1, B: 1, Cin: 0 }, svgBox = el('div'), note = el('div', { class: 'ww-panel' });
    var tg = toggles(host, ['A', 'B', 'Cin'], st, paint);
    host.appendChild(svgBox); host.appendChild(note);
    function paint() {
      var a = st.A, b = st.B, c = st.Cin, s1 = a ^ b, c1 = a & b, sum = s1 ^ c, c2 = s1 & c, cout = c1 | c2;
      var s = '<svg viewBox="0 0 560 270" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="A full adder">';
      s += '<rect x="95" y="20" width="150" height="190" rx="14" fill="none" stroke="#d6b585" stroke-dasharray="6 5"/><text x="170" y="38" text-anchor="middle" style="font:700 11px var(--sans);fill:#a08463">half adder 1</text>';
      s += '<rect x="265" y="20" width="150" height="230" rx="14" fill="none" stroke="#d6b585" stroke-dasharray="6 5"/><text x="340" y="38" text-anchor="middle" style="font:700 11px var(--sans);fill:#a08463">half adder 2</text>';
      s += lamp(35, 70, a, 'A') + lamp(35, 130, b, 'B') + lamp(35, 220, c, 'carry in');
      var x1 = gateSvg('XOR', 140, 80, s1), a1 = gateSvg('AND', 140, 160, c1);
      s += wire('M48 70 H120 V68 H134', a) + wire('M48 130 H110 V92 H134', b) + wire('M120 70 V148 H140', a) + wire('M110 130 V172 H140', b);
      s += x1.svg + a1.svg;
      var x2 = gateSvg('XOR', 310, 90, sum), a2 = gateSvg('AND', 310, 200, c2);
      s += wire('M' + x1.out + ' 80 H290 V78 H304', s1) + wire('M48 220 H270 V102 H304', c) + wire('M290 80 V188 H310', s1) + wire('M270 212 H310', c);
      s += x2.svg + a2.svg;
      var o = gateSvg('OR', 450, 185, cout);
      s += wire('M' + a1.out + ' 160 H430 V173 H446', c1) + wire('M' + a2.out + ' 200 H446', c2) + o.svg;
      s += wire('M' + x2.out + ' 90 H505', sum) + lamp(522, 90, sum, 'sum') + wire('M' + o.out + ' 185 H505', cout) + lamp(522, 185, cout, 'carry out');
      svgBox.innerHTML = s + '</svg>';
      note.innerHTML = a + ' + ' + b + ' + ' + c + ' = <b>' + (a + b + c) + '</b> = binary <b>' + cout + sum + '</b>: sum ' + sum + ', carry out ' + cout + '. Orange wires carry a 1.';
      tg.repaint();
    }
    paint();
  });

  /* -------------------------------------------------- 3.3 ripple-carry adder in 3D */
  reg('ripple-adder-3d', function (host) {
    var C = CFV.C, N = 8, A = 91, B = 46, step = -1, timer = null;
    var S = scene3d(host, { distance: 17, lookY: 0, height: 340, rotX: 0.62, rotY: 0, sway: false, hint: 'Drag to turn' });
    var sl = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(sl);
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' });
    row.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Add (watch the carry ripple)', onclick: run }));
    host.appendChild(row); host.appendChild(out);
    var blocks = [], la = [], lb = [], ls = [], carries = [];
    function lampMesh(x, z, y) { var m = S.sphere(0.32, 0xd9c7a8); m.position.set(x, y, z); return m; }
    if (S) {
      for (var i = 0; i < N; i++) {
        var x = (N / 2 - 0.5 - i) * 2.2;   // bit 0 on the right
        var b = S.box(1.7, 0.9, 1.7, C.oak); b.position.set(x, 0.45, 0); blocks.push(b);
        la.push(lampMesh(x - 0.45, -1.6, 0.35)); lb.push(lampMesh(x + 0.45, -1.6, 0.35)); ls.push(lampMesh(x, 1.7, 0.35));
        var cs = S.sphere(0.25, 0xf2b04a); cs.visible = false; cs.position.set(x, 1.2, 0); carries.push(cs);
        S.label('bit ' + i, [x, -0.2, 2.9], 'cf-lab');
      }
      S.label('A and B bits', [(N / 2 + 0.4) * 2.2, 0.4, -1.6], 'cf-lab');
      S.label('sum bits', [(N / 2 + 0.4) * 2.2, 0.4, 1.7], 'cf-lab');
    }
    SD.slider(sl, { label: 'A', min: 0, max: 255, value: A, fmt: function (v) { return v + ' = ' + v.toString(2).padStart(8, '0'); } }, function (v) { A = v; reset(); });
    SD.slider(sl, { label: 'B', min: 0, max: 255, value: B, fmt: function (v) { return v + ' = ' + v.toString(2).padStart(8, '0'); } }, function (v) { B = v; reset(); });
    function set(m, v, col) { if (m) m.material.color.setHex(v ? col : 0xd9c7a8); }
    function reset() { clearInterval(timer); step = -1; paint(); }
    function run() { clearInterval(timer); step = 0; paint(); timer = setInterval(function () { if (!host.isConnected) { clearInterval(timer); return; } step++; paint(); if (step >= N) clearInterval(timer); }, 650); }
    function paint() {
      var carry = 0, sum = 0, cs = [];
      for (var i = 0; i < N; i++) {
        var a = (A >> i) & 1, b = (B >> i) & 1, s = a ^ b ^ carry, co = (a & b) | (carry & (a ^ b));
        cs.push({ s: s, c: co }); carry = co;
        if (step >= i) sum |= s << i;
      }
      if (S) for (var k = 0; k < N; k++) {
        set(la[k], (A >> k) & 1, 0xd9703c); set(lb[k], (B >> k) & 1, 0x4f86b8);
        set(ls[k], step >= k ? cs[k].s : 0, 0x6f8f3e);
        blocks[k].material.color.setHex(step === k ? 0xe9a23b : step > k ? 0xd8c09a : 0xc9a06b);
        carries[k].visible = step >= k && cs[k].c === 1 && k < N - 1 || (k === N - 1 && step >= k && cs[k].c === 1);
        if (carries[k].visible) carries[k].position.x = blocks[k].position.x - (step > k ? 1.1 : 0.6);
      }
      var done = step >= N - 1;
      out.innerHTML = step < 0 ? 'Orange lamps are A\'s bits, blue are B\'s. Press <b>Add</b>: each full adder (block) must wait for the carry from the one on its right.' :
        (done ? '<b>' + A + ' + ' + B + ' = ' + (A + B) + '</b>. The 8 sum bits make ' + sum + (carry ? ', and a carry fell off the left end: <b style="color:#a3442f">overflow</b> (the true answer needs 9 bits)' : '') + '. It took ' + N + ' steps, one per column.' :
          'Column ' + step + ': ' + ((A >> step) & 1) + ' + ' + ((B >> step) & 1) + ' + carry in → sum ' + cs[step].s + ', carry ' + cs[step].c + '. The golden ball is a carry moving left.');
    }
    paint();
  });

  /* -------------------------------------------------- 3.4 SR latch */
  reg('sr-latch', function (host) {
    var S = 0, R = 0, q = 0, qn = 1, log = [], svgBox = el('div'), out = el('div', { class: 'ww-panel' });
    var nor = function (a, b) { return (a | b) ^ 1; };
    var row = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0' });
    var bS = el('button', { type: 'button', class: 'ww-choice', onclick: function () { S ^= 1; settle('S'); } });
    var bR = el('button', { type: 'button', class: 'ww-choice', onclick: function () { R ^= 1; settle('R'); } });
    row.appendChild(bS); row.appendChild(bR);
    host.appendChild(row); host.appendChild(svgBox); host.appendChild(out);
    function settle(who) {
      for (var i = 0; i < 10; i++) { var nq = nor(R, qn), nqn = nor(S, nq); if (nq === q && nqn === qn) break; q = nq; qn = nqn; }
      log.push('S=' + S + ' R=' + R + ' → Q=' + q); if (log.length > 6) log.shift();
      paint();
    }
    function paint() {
      bS.textContent = 'S (set) = ' + S; bS.classList.toggle('on', !!S);
      bR.textContent = 'R (reset) = ' + R; bR.classList.toggle('on', !!R);
      var s = '<svg viewBox="0 0 460 230" style="width:100%;max-width:600px;display:block;margin:0 auto;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="An SR latch">';
      var g1 = gateSvg('NOR', 170, 60, q), g2 = gateSvg('NOR', 170, 170, qn);
      s += lamp(40, 48, R, 'R') + lamp(40, 182, S, 'S');
      s += wire('M53 48 H164', R) + wire('M53 182 H164', S);
      s += g1.svg + g2.svg;
      s += wire('M' + g1.out + ' 60 H380', q) + wire('M' + g2.out + ' 170 H380', qn);
      s += wire('M300 60 V95 L140 135 V158 H166', q) + wire('M330 170 V135 L150 95 V72 H166', qn);
      s += lamp(400, 60, q, 'Q') + lamp(400, 170, qn, 'not Q');
      s += '<text x="235" y="108" text-anchor="middle" style="font:700 11px var(--sans);fill:#a08463">feedback</text>';
      svgBox.innerHTML = s + '</svg>';
      var msg = S && R ? '<b style="color:#a3442f">S and R are both 1: "forbidden".</b> Both outputs are 0, which breaks the rule that they are opposites.' : S ? 'Setting: Q is forced to 1.' : R ? 'Resetting: Q is forced to 0.' : '<b>Holding:</b> both inputs are 0, and the loop keeps Q = ' + q + '. This is one bit of memory.';
      out.innerHTML = msg + '<div style="font:600 12.5px var(--mono);margin-top:6px;color:#6b4423">' + log.map(esc).join('<br>') + '</div>';
    }
    settle();
  });

  /* -------------------------------------------------- 3.4 latch vs flip-flop timing */
  reg('clock-timing', function (host) {
    var N = 16, D = [0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 0], svgBox = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { class: 'w-note', text: 'Click the D row to change the data signal. The clock ticks every 2 time steps.' }));
    host.appendChild(svgBox); host.appendChild(out);
    function paint() {
      var CLK = [], L = [], F = [], lq = 0, fq = 0;
      for (var t = 0; t < N; t++) { CLK.push(t % 2); if (CLK[t]) lq = D[t]; if (t > 0 && CLK[t] && !CLK[t - 1]) fq = D[t]; if (t === 0 && CLK[0]) fq = D[0]; L.push(lq); F.push(fq); }
      var W = 620, x0 = 110, cw = (W - x0 - 14) / N, rows = [['Clock', CLK, '#8a5a9a'], ['D (data)', D, '#4f86b8'], ['Latch Q', L, '#3f9a8f'], ['Flip-flop Q', F, '#d9703c']];
      var s = '<svg viewBox="0 0 ' + W + ' 250" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="Timing diagram">';
      for (var t2 = 0; t2 < N; t2++) if (CLK[t2] && (t2 === 0 || !CLK[t2 - 1])) s += '<line x1="' + (x0 + t2 * cw) + '" x2="' + (x0 + t2 * cw) + '" y1="10" y2="240" stroke="#e3c79c" stroke-dasharray="4 4"/>';
      rows.forEach(function (r, k) {
        var y = 30 + k * 58, d = '';
        s += '<text x="10" y="' + (y + 18) + '" style="font:700 12.5px var(--sans);fill:' + r[2] + '">' + r[0] + '</text>';
        r[1].forEach(function (v, t) { var yy = y + (v ? 0 : 28); d += (t ? 'L' : 'M') + (x0 + t * cw).toFixed(1) + ' ' + yy + ' H' + (x0 + (t + 1) * cw).toFixed(1); });
        s += '<path d="' + d + '" fill="none" stroke="' + r[2] + '" stroke-width="3"/>';
        if (k === 1) for (var t3 = 0; t3 < N; t3++) s += '<rect data-t="' + t3 + '" x="' + (x0 + t3 * cw) + '" y="' + (y - 6) + '" width="' + cw + '" height="40" fill="transparent" style="cursor:pointer"/>';
      });
      svgBox.innerHTML = s + '</svg>';
      svgBox.querySelectorAll('rect[data-t]').forEach(function (r) { r.addEventListener('click', function () { var t = +r.getAttribute('data-t'); D[t] ^= 1; paint(); }); });
      out.innerHTML = 'The <b style="color:#3f9a8f">latch</b> follows D the whole time the clock is high, so a wiggle in D during that time gets through. The <b style="color:#d9703c">flip-flop</b> only takes a "photo" of D at each rising edge (dashed lines), and ignores it in between. That is why CPUs use flip-flops.';
    }
    paint();
  });
})();

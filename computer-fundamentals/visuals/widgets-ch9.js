/*
 * Computer Fundamentals course, chapter 9 widgets (Input, output and devices).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label, extra) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px;' + (extra || '') + '" role="img" aria-label="' + label + '">';
  }
  function rgb(r, g, b) { return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')'; }

  /* -------------------------------------------------- 9.1 a scanned key matrix */
  reg('key-matrix', function (host) {
    var ROWS = 4, COLS = 6;
    var KEYS = {
      US: ['qwerty', 'asdfgh', 'zxcvbn', '123456'],
      French: ['azerty', 'qsdfgh', 'wxcvbn', '&é"\'(-']
    };
    var layout = 'US', diodes = true, down = {}, scanRow = -1, typed = '', timer = 0, prevSeen = {};
    var t1 = el('div'), t2 = el('div'), pic = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(t2); host.appendChild(pic); host.appendChild(out);
    function key(r, c) { return r + ',' + c; }
    function seen() {
      var s = {}, k;
      for (k in down) if (down[k]) s[k] = true;
      if (!diodes) {
        // ghosting: three corners of a rectangle make the fourth look pressed
        var list = Object.keys(s).map(function (q) { return q.split(',').map(Number); });
        list.forEach(function (a) { list.forEach(function (b) { list.forEach(function (c) {
          if (a[0] === b[0] && a[1] !== b[1] && c[1] === a[1] && c[0] !== a[0]) s[key(c[0], b[1])] = s[key(c[0], b[1])] || 'ghost';
        }); }); });
      }
      return s;
    }
    function paint() {
      var s = svgOpen(640, 250, 'Keyboard matrix'), S = seen();
      for (var r = 0; r < ROWS; r++) {
        var y = 30 + r * 52, on = r === scanRow;
        s += '<line x1="40" x2="610" y1="' + (y + 20) + '" y2="' + (y + 20) + '" stroke="' + (on ? '#d9703c' : '#d8c6a6') + '" stroke-width="' + (on ? 4 : 2) + '"/>';
        s += '<text x="10" y="' + (y + 25) + '" style="font:700 11px var(--mono);fill:' + (on ? '#d9703c' : '#a08463') + '">R' + (r + 1) + '</text>';
      }
      for (var c = 0; c < COLS; c++) {
        var x = 70 + c * 92;
        s += '<line x1="' + (x + 30) + '" x2="' + (x + 30) + '" y1="20" y2="232" stroke="#d8c6a6" stroke-width="2"/>';
        s += '<text x="' + (x + 30) + '" y="246" text-anchor="middle" style="font:700 11px var(--mono);fill:#a08463">C' + (c + 1) + '</text>';
      }
      for (var rr = 0; rr < ROWS; rr++) for (var cc = 0; cc < COLS; cc++) {
        var kx = 70 + cc * 92, ky = 30 + rr * 52, st = S[key(rr, cc)], hit = st && rr === scanRow;
        var fill = st === 'ghost' ? '#c96f8a' : st ? '#3f9a8f' : '#efe2ca';
        s += '<rect data-k="' + key(rr, cc) + '" x="' + kx + '" y="' + ky + '" width="60" height="40" rx="8" fill="' + fill + '" stroke="' + (hit ? '#d9703c' : '#cdb48c') + '" stroke-width="' + (hit ? 3 : 1.5) + '" style="cursor:pointer"/>';
        s += '<text x="' + (kx + 30) + '" y="' + (ky + 26) + '" text-anchor="middle" style="pointer-events:none;font:700 15px var(--mono);fill:' + (st ? '#fbf3e4' : '#5a4330') + '">' + esc(KEYS[layout][rr][cc]) + '</text>';
      }
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('rect[data-k]').forEach(function (n) { n.addEventListener('click', function () { var k = n.getAttribute('data-k'); down[k] = !down[k]; paint(); }); });
      var ghosts = Object.keys(S).filter(function (k) { return S[k] === 'ghost'; });
      out.innerHTML = 'Click keys to hold them down. The controller powers one row at a time (orange) and reads the columns. ' +
        (ghosts.length ? '<b style="color:#a0402a">Ghost key!</b> With three corners of a rectangle held and no diodes, current sneaks round and the fourth corner looks pressed too (pink). ' : '') +
        '<br>Typed so far: <b style="font-family:var(--mono)">' + esc(typed.slice(-40)) + '</b>';
    }
    function tick() {
      if (!host.isConnected) { clearInterval(timer); return; }
      scanRow = (scanRow + 1) % ROWS;
      var S = seen();
      for (var c = 0; c < COLS; c++) {
        var k = key(scanRow, c);
        if (S[k] && !prevSeen[k]) typed += KEYS[layout][scanRow][c];
        prevSeen[k] = !!S[k];
      }
      paint();
    }
    SD.tabs(t1, ['US layout', 'French layout'], function (i) { layout = i ? 'French' : 'US'; paint(); });
    SD.tabs(t2, ['Diode on every switch', 'No diodes (cheap)'], function (i) { diodes = i === 0; paint(); });
    timer = setInterval(tick, 350);
  });

  /* -------------------------------------------------- 9.2 pixels and subpixels */
  reg('subpixel-zoom', function (host) {
    var col = [217, 112, 60], zoom = 1;
    var t1 = el('div'), sliders = el('div'), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(sliders); host.appendChild(pic); host.appendChild(note);
    var sl = ['Red', 'Green', 'Blue'].map(function (n, i) { return SD.slider(sliders, { label: n + ' subpixel', min: 0, max: 255, step: 1, value: col[i] }, function (v) { col[i] = v; paint(); }); });
    function paint() {
      var s = svgOpen(640, 240, 'Pixels and subpixels', 'background:#2d251e');
      if (zoom === 0) {
        for (var y = 0; y < 12; y++) for (var x = 0; x < 32; x++) {
          var d = Math.hypot(x - 16, (y - 6) * 1.6), f = Math.max(0, 1 - d / 9);
          s += '<rect x="' + (16 + x * 19) + '" y="' + (6 + y * 19) + '" width="19" height="19" fill="' + rgb(col[0] * f + 40 * (1 - f), col[1] * f + 34 * (1 - f), col[2] * f + 28 * (1 - f)) + '"/>';
        }
      } else if (zoom === 1) {
        for (var py = 0; py < 3; py++) for (var px = 0; px < 8; px++) {
          var bx = 20 + px * 76, by = 10 + py * 76;
          s += '<rect x="' + bx + '" y="' + by + '" width="72" height="72" fill="' + rgb(col[0], col[1], col[2]) + '"/>';
        }
      } else {
        for (var q = 0; q < 2; q++) {
          var x0 = 60 + q * 270;
          ['#e5484d', '#46b06a', '#4a7fe0'].forEach(function (c, i) {
            var a = col[i] / 255;
            s += '<rect x="' + (x0 + i * 82) + '" y="14" width="70" height="212" rx="10" fill="' + c + '" opacity="' + (0.08 + 0.92 * a).toFixed(2) + '"/>';
            s += '<text x="' + (x0 + i * 82 + 35) + '" y="122" text-anchor="middle" style="font:700 14px var(--mono);fill:#fbf3e4">' + col[i] + '</text>';
          });
        }
      }
      pic.innerHTML = s + '</svg>';
      note.innerHTML = zoom === 0 ? 'From a normal distance your eye blends everything into a smooth image.' : zoom === 1 ? 'Closer: the image is a grid of square pixels, each one colour.' : 'Closest: each pixel is three stripes, red, green and blue, each set from 0 to 255. Your eye adds the light together. All three at 255 looks white; all at 0 is black.';
      note.innerHTML += ' This colour is <b style="font-family:var(--mono)">rgb(' + col.join(', ') + ')</b> = <b style="font-family:var(--mono)">#' + col.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('').toUpperCase() + '</b>.';
    }
    SD.tabs(t1, ['Normal view', 'Zoom: pixels', 'Zoom: subpixels'], function (i) { zoom = i; paint(); }, 2);
  });

  /* -------------------------------------------------- 9.2 inside LCD and OLED panels */
  reg('panel-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 13, lookY: 1.6, height: 340, rotX: 0.25, rotY: -0.7, hint: 'Drag to turn. Slide to pull the layers apart. Click a layer.' });
    var tabs = el('div'), sl = el('div'), info = el('div');
    host.insertBefore(tabs, host.firstChild); host.appendChild(sl); host.appendChild(info);
    var TYPES = [
      { name: 'LCD (IPS / VA)', layers: [
        ['Backlight (LEDs + diffuser)', 0xd8bf8a, 'White LEDs along the edge or behind the panel, spread evenly by a diffuser sheet. Always on while the screen is on, which is why LCD blacks glow slightly.'],
        ['Rear polariser', 0x8b8378, 'Lets through only light waves vibrating in one direction.'],
        ['Thin-film transistors', C.board, 'One tiny transistor per subpixel sets the voltage on its bit of liquid crystal.'],
        ['Liquid crystal', C.sky, 'Molecules twist by different amounts depending on the voltage, turning the light\'s direction.'],
        ['Colour filter', C.rose, 'Red, green and blue filters over each subpixel.'],
        ['Front polariser', 0x8b8378, 'Blocks light unless the crystal turned it, so each subpixel\'s brightness depends on its twist.'],
        ['Cover glass', 0xbfb6a6, 'Protects the panel; on phones it also carries the touch sensor.']
      ] },
      { name: 'OLED', layers: [
        ['Substrate and transistors', C.board, 'Glass or flexible plastic with a transistor circuit for every subpixel.'],
        ['Organic light-emitting layer', C.persimmon, 'Red, green and blue organic materials that glow when current flows. Off means no light at all: true black.'],
        ['Encapsulation', 0xb08a5a, 'Seals out air and moisture, which damage the organic materials.'],
        ['Polariser and touch layer', 0x8b8378, 'Cuts reflections from room light; the touch grid sits here.'],
        ['Cover glass', 0xbfb6a6, 'Protects the panel.']
      ] }
    ];
    var t = 0, spread = 0.6, goal = 0.6, meshes = [], picks = [];
    function build(k) {
      t = k;
      if (!S) { info.innerHTML = '<div class="ww-panel">' + TYPES[k].layers.map(function (l) { return l[0]; }).join(' → ') + '</div>'; return; }
      S.clear(); meshes = []; picks.length = 0;
      TYPES[k].layers.forEach(function (l, i) {
        var m = S.box(5, 3.2, i === 0 && k === 0 ? 0.3 : 0.12, l[1], l[0].indexOf('Cover') === 0 || l[0].indexOf('Liquid') === 0 ? 0.55 : 1);
        m.userData.i = i; meshes.push(m); picks.push({ obj: m, id: i });
        if (l[0].indexOf('Colour filter') === 0 || l[0].indexOf('Organic') === 0) {
          for (var j = 0; j < 12; j++) { var st = S.box(0.34, 3.0, 0.02, [0xc0504d, 0x5a9a5a, 0x4f6fb0][j % 3]); S.root.remove(st); st.position.set(-2.2 + j * 0.4, 0, 0.07); m.add(st); }
        }
        var lb = S.label(String(i + 1), [0, 0, 0], 'cf-lab'); lb.follow = m; lb.offset = new S.THREE.Vector3(0, 1.95, 0);
      });
      place();
      info.innerHTML = '<div class="ww-panel">' + (k === 0 ? 'Light starts at the back and is filtered away layer by layer: an LCD works by <b>blocking</b> light.' : 'Each subpixel <b>makes</b> its own light, so there is no backlight and far fewer layers.') + '<br><small>' + TYPES[k].layers.map(function (l, i) { return '<b>' + (i + 1) + '</b> ' + l[0]; }).join(' · ') + '</small><br><small>Click a layer for details.</small></div>';
    }
    function place() { meshes.forEach(function (m, i) { m.position.set(0, 1.6, (i - (meshes.length - 1) / 2) * (0.2 + spread * 1.4)); }); }
    if (S) {
      S.onFrame(function () { if (Math.abs(goal - spread) > 0.001) { spread += (goal - spread) * 0.15; place(); } });
      CFV.picker(S, picks, function (i) { var l = TYPES[t].layers[i]; CFV.card(info, { title: (i + 1) + '. ' + l[0], color: CFV.hex(l[1]), html: '<small>' + l[2] + '</small>' }); });
    }
    SD.slider(sl, { label: 'Pull layers apart', min: 0, max: 1, step: 0.05, value: goal, fmt: function (v) { return Math.round(v * 100) + '%'; } }, function (v) { goal = v; });
    SD.tabs(tabs, TYPES.map(function (x) { return x.name; }), build);
  });

  /* -------------------------------------------------- 9.2 screen tearing and sync */
  reg('tearing-sim', function (host) {
    var fps = 90, mode = 0, raf = 0, frameIdx = 0, last = 0;
    var t1 = el('div'), sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    var HZ = 60, SPEED = 600; // px per second of the moving bar
    function draw(n) {
      // n = refresh number; the screen scans top to bottom during [n/HZ, (n+1)/HZ)
      var t0 = n / HZ, dur = 1 / HZ, segs = [], tears = 0;
      function barX(t) { return 60 + ((t * SPEED) % 480); }
      if (mode === 0) {
        // frames finish at k/fps; the frame shown at each scanline is the latest finished
        var y = 0;
        while (y < 1) {
          var ts = t0 + y * dur, k = Math.floor(ts * fps), next = (k + 1) / fps, yEnd = Math.min(1, (next - t0) / dur);
          segs.push([y, yEnd, barX(k / fps)]);
          if (yEnd < 1) tears++;
          y = yEnd + 1e-9;
        }
      } else if (mode === 1) {
        var eff = Math.min(fps, HZ); if (fps < HZ) eff = HZ / Math.ceil(HZ / fps);
        var kk = Math.floor(t0 * eff);
        segs.push([0, 1, barX(kk / eff)]);
      } else {
        var shown = Math.min(fps, 144), k2 = Math.floor(t0 * shown);
        segs.push([0, 1, barX(k2 / shown)]);
      }
      var s = svgOpen(640, 240, 'A moving bar on screen');
      s += '<rect x="40" y="20" width="560" height="200" rx="8" fill="#3b2f25"/>';
      segs.forEach(function (g, i) {
        var y0 = 20 + g[0] * 200, y1 = 20 + g[1] * 200;
        s += '<rect x="' + g[2].toFixed(1) + '" y="' + y0.toFixed(1) + '" width="60" height="' + (y1 - y0).toFixed(1) + '" fill="#d9a53b"/>';
        if (i > 0) s += '<line x1="40" x2="600" y1="' + y0.toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="#c96f8a" stroke-width="1.5" stroke-dasharray="6 4"/>';
      });
      pic.innerHTML = s + '</svg>';
      return tears;
    }
    function loop(now) {
      if (!host.isConnected) return;
      if (now - last > 700) { last = now; frameIdx++; var tears = draw(frameIdx); paintStats(tears); }
      raf = requestAnimationFrame(loop);
    }
    function paintStats(tears) {
      var lat = mode === 0 ? (1000 / fps / 2) : mode === 1 ? (1000 / HZ) + 1000 / Math.min(fps, HZ) / 2 : 1000 / Math.min(fps, 144) / 2;
      SD.stats(stats, [['Game frames per second', fps], ['Screen', mode === 2 ? 'adaptive (up to 144 Hz)' : '60 Hz'], ['Tear lines this refresh', mode === 0 ? tears : 0, mode === 0 && tears ? 'bad' : 'good'], ['Extra delay', '≈ ' + lat.toFixed(1) + ' ms', lat > 15 ? 'amber' : 'good']]);
      note.innerHTML = mode === 0 ? 'No sync: the game swaps in each new frame the moment it is ready, even halfway through the screen\'s top-to-bottom redraw, so the bar is cut where frames change (pink lines). Lowest delay, but ugly.' : mode === 1 ? 'V-Sync: the game waits for the screen to finish before swapping. No tearing, but frames wait in line (more delay), and if the game cannot keep up with 60, it drops to 30.' : 'Adaptive sync (G-Sync / FreeSync): the screen waits for each frame and redraws the moment it arrives, within its range. No tearing and low delay.';
      note.innerHTML += ' <small>Each picture is one screen refresh, slowed down a lot.</small>';
    }
    SD.slider(sl, { label: 'Game frame rate', min: 30, max: 200, step: 5, value: fps, fmt: function (v) { return v + ' fps'; } }, function (v) { fps = v; draw(frameIdx); paintStats(draw(frameIdx)); });
    SD.tabs(t1, ['No sync', 'V-Sync', 'Adaptive sync'], function (i) { mode = i; paintStats(draw(frameIdx)); });
    raf = requestAnimationFrame(loop);
  });

  /* -------------------------------------------------- 9.3 a capacitive touch grid */
  reg('touch-grid', function (host) {
    var R = 8, Cn = 12, fingers = [[3.2, 4.5]];
    var row = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(row); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    row.appendChild(btn('Clear fingers', function () { fingers = []; paint(); }));
    row.appendChild(btn('Two-finger pinch', function () { fingers = [[3, 3], [5, 8.5]]; paint(); }));
    function value(r, c) { var v = 0; fingers.forEach(function (f) { var d = Math.hypot(r - f[0], c - f[1]); v += Math.max(0, 10 * Math.exp(-d * d / 1.2)); }); return v; }
    function blobs() {
      // group crossings above threshold into connected blobs, then weighted centre of each
      var seen = {}, out = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < Cn; c++) {
        if (seen[r + ',' + c] || value(r, c) <= 2) continue;
        var stack = [[r, c]], sw = 0, sr = 0, sc = 0; seen[r + ',' + c] = 1;
        while (stack.length) {
          var p = stack.pop(), v = value(p[0], p[1]); sw += v; sr += p[0] * v; sc += p[1] * v;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var q = [p[0] + d[0], p[1] + d[1]], k = q[0] + ',' + q[1]; if (q[0] >= 0 && q[0] < R && q[1] >= 0 && q[1] < Cn && !seen[k] && value(q[0], q[1]) > 2) { seen[k] = 1; stack.push(q); } });
        }
        out.push([sr / sw, sc / sw]);
      }
      return out;
    }
    function paint() {
      var s = svgOpen(640, 380, 'Touch sensor grid'), X = function (c) { return 50 + c * 48; }, Y = function (r) { return 30 + r * 46; };
      for (var r = 0; r < R; r++) s += '<line x1="30" x2="610" y1="' + Y(r) + '" y2="' + Y(r) + '" stroke="#d8c6a6" stroke-width="2"/>';
      for (var c = 0; c < Cn; c++) s += '<line x1="' + X(c) + '" x2="' + X(c) + '" y1="12" y2="364" stroke="#d8c6a6" stroke-width="2"/>';
      for (var rr = 0; rr < R; rr++) for (var cc = 0; cc < Cn; cc++) {
        var v = value(rr, cc), a = Math.min(1, v / 10);
        s += '<circle cx="' + X(cc) + '" cy="' + Y(rr) + '" r="' + (4 + a * 14).toFixed(1) + '" fill="' + (v > 2 ? '#3f9a8f' : '#cdb48c') + '" opacity="' + (0.35 + a * 0.65).toFixed(2) + '"/>';
        if (v > 2) s += '<text x="' + X(cc) + '" y="' + (Y(rr) + 4) + '" text-anchor="middle" style="pointer-events:none;font:700 10px var(--mono);fill:#fbf3e4">' + Math.round(v) + '</text>';
      }
      var B = blobs();
      B.forEach(function (b) { s += '<circle cx="' + (X(b[1])).toFixed(1) + '" cy="' + Y(b[0]).toFixed(1) + '" r="10" fill="none" stroke="#d9703c" stroke-width="3"/><line x1="' + (X(b[1]) - 16) + '" x2="' + (X(b[1]) + 16) + '" y1="' + Y(b[0]) + '" y2="' + Y(b[0]) + '" stroke="#d9703c" stroke-width="2"/><line x1="' + X(b[1]) + '" x2="' + X(b[1]) + '" y1="' + (Y(b[0]) - 16) + '" y2="' + (Y(b[0]) + 16) + '" stroke="#d9703c" stroke-width="2"/>'; });
      pic.innerHTML = s + '<rect class="hit" x="0" y="0" width="640" height="380" fill="transparent" style="cursor:crosshair"/></svg>';
      var svg = pic.querySelector('svg');
      svg.querySelector('.hit').addEventListener('click', function (e) {
        var rc = svg.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width * 640, y = (e.clientY - rc.top) / rc.height * 380;
        var f = [(y - 30) / 46, (x - 50) / 48];
        var near = fingers.findIndex(function (q) { return Math.hypot(q[0] - f[0], q[1] - f[1]) < 0.8; });
        if (near >= 0) fingers.splice(near, 1); else if (fingers.length < 5) fingers.push(f);
        paint();
      });
      SD.stats(stats, [['Fingers found', B.length], ['Crossings above threshold', (function () { var n = 0; for (var r = 0; r < R; r++) for (var c = 0; c < Cn; c++) if (value(r, c) > 2) n++; return n; })()]].concat(B.slice(0, 2).map(function (b, i) { return ['Touch ' + (i + 1) + ' at', 'row ' + b[0].toFixed(2) + ', col ' + b[1].toFixed(2)]; })));
      note.innerHTML = 'Click the grid to place a finger (click it again to lift it). Each dot is a crossing of a row and a column electrode; the number is how much charge the finger draws away there. The controller groups neighbouring crossings and takes a weighted average (orange cross), so it knows the position far more finely than the electrode spacing.';
    }
    paint();
  });

  /* -------------------------------------------------- 9.3 a Bayer filter and demosaicing */
  reg('bayer-demo', function (host) {
    var W = 24, H = 14, view = 1;
    var tabs = el('div'), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(pic); host.appendChild(note);
    function scene(x, y) {
      // a warm little scene: sky, sun, hill
      var r = 120 + y * 4, g = 165 + y * 2, b = 190 - y * 3;
      if (Math.hypot(x - 17, y - 4) < 3) { r = 235; g = 175; b = 80; }
      if (y > 8 + Math.sin(x / 3) * 1.5) { r = 95; g = 140; b = 70; }
      if (x > 4 && x < 8 && y > 6 && y < 11) { r = 200; g = 100; b = 70; }
      return [r, g, b];
    }
    function filt(x, y) { return y % 2 === 0 ? (x % 2 === 0 ? 1 : 0) : (x % 2 === 0 ? 2 : 1); } // G R / B G
    function sensor(x, y) { var c = filt(x, y); return scene(x, y)[c]; }
    function demosaic(x, y) {
      var out = [0, 0, 0], n = [0, 0, 0];
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        var c = filt(xx, yy); out[c] += sensor(xx, yy); n[c]++;
      }
      return out.map(function (v, i) { return n[i] ? v / n[i] : 0; });
    }
    function paint() {
      var s = svgOpen(640, 380, 'Bayer filter'), cell = 25;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var col;
        if (view === 0) { var c = scene(x, y); col = rgb(c[0], c[1], c[2]); }
        else if (view === 1) { var f = filt(x, y), v = sensor(x, y) / 255 * 0.85 + 0.15, T = [[217, 95, 70], [100, 165, 95], [85, 115, 190]][f]; col = rgb(T[0] * v, T[1] * v, T[2] * v); }
        else if (view === 2) { var g = sensor(x, y); col = rgb(g, g, g); }
        else { var d = demosaic(x, y); col = rgb(d[0], d[1], d[2]); }
        s += '<rect x="' + (20 + x * cell) + '" y="' + (15 + y * cell) + '" width="' + (cell - 1) + '" height="' + (cell - 1) + '" fill="' + col + '"/>';
      }
      pic.innerHTML = s + '</svg>';
      note.innerHTML = ['The scene in front of the lens.', 'The Bayer filter: each photosite sits under a red, green or blue filter (two greens for every red and blue), so it records how much of <b>that one colour</b> arrives.', 'What the sensor actually stores: one brightness number per photosite. No colour at all.', 'Demosaicing: for each pixel, the missing two colours are estimated from neighbouring photosites. Close to the original, with slight fringes at sharp edges.'][view];
    }
    SD.tabs(tabs, ['1. The scene', '2. Through the filter', '3. Raw sensor numbers', '4. Demosaiced photo'], function (i) { view = i; paint(); }, 1);
  });

  /* -------------------------------------------------- 9.4 adding light versus absorbing it */
  reg('cmyk-mixer', function (host) {
    var col = [217, 112, 60];
    var sliders = el('div'), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sliders); host.appendChild(pic); host.appendChild(note);
    ['Red', 'Green', 'Blue'].forEach(function (n, i) { SD.slider(sliders, { label: n, min: 0, max: 255, step: 1, value: col[i] }, function (v) { col[i] = v; paint(); }); });
    function cmyk(r, g, b) {
      var R = r / 255, G = g / 255, B = b / 255, k = 1 - Math.max(R, G, B);
      if (k >= 1) return [0, 0, 0, 100];
      return [(1 - R - k) / (1 - k), (1 - G - k) / (1 - k), (1 - B - k) / (1 - k), k].map(function (v) { return Math.round(v * 100); });
    }
    function paint() {
      var q = cmyk(col[0], col[1], col[2]);
      var s = svgOpen(640, 260, 'Additive and subtractive colour');
      s += '<rect x="14" y="14" width="300" height="232" rx="12" fill="#2d251e"/><g style="mix-blend-mode:screen">';
      [['#e5484d', 120, 105, 0], ['#46b06a', 205, 105, 1], ['#4a7fe0', 162, 170, 2]].forEach(function (c) { s += '<circle cx="' + c[1] + '" cy="' + c[2] + '" r="62" fill="' + c[0] + '" opacity="' + (col[c[3]] / 255).toFixed(2) + '"/>'; });
      s += '</g><text x="164" y="240" text-anchor="middle" style="font:700 12px var(--sans);fill:#e8d8bc">Screen: light adds up (RGB)</text>';
      s += '<rect x="326" y="14" width="300" height="232" rx="12" fill="#f3e9d6"/><g style="mix-blend-mode:multiply">';
      [['#2fb3c9', 432, 105, 0], ['#d0479a', 517, 105, 1], ['#e8c63a', 474, 170, 2]].forEach(function (c) { s += '<circle cx="' + c[1] + '" cy="' + c[2] + '" r="62" fill="' + c[0] + '" opacity="' + (q[c[3]] / 100).toFixed(2) + '"/>'; });
      s += '<circle cx="474" cy="132" r="22" fill="#2d251e" opacity="' + (q[3] / 100).toFixed(2) + '"/>';
      s += '</g><text x="476" y="240" text-anchor="middle" style="font:700 12px var(--sans);fill:#6b4423">Paper: inks absorb light (CMYK)</text>';
      pic.innerHTML = s + '</svg>';
      note.innerHTML = '<span style="display:inline-block;width:18px;height:18px;border-radius:4px;vertical-align:-4px;background:' + rgb(col[0], col[1], col[2]) + '"></span> rgb(' + col.join(', ') + ') becomes roughly <b>C ' + q[0] + '% · M ' + q[1] + '% · Y ' + q[2] + '% · K ' + q[3] + '%</b> in ink. Screens start black and add red, green and blue light; paper starts white and each ink takes a colour away. Black ink (K) handles the darkness.';
    }
    paint();
  });

  /* -------------------------------------------------- 9.5 polling versus interrupts on a timeline */
  reg('interrupt-vs-poll', function (host) {
    var interval = 50, mode = 0, seed = 3;
    var t1 = el('div'), sl = el('div'), row = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(sl); host.appendChild(row); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    row.appendChild(btn('New random events', function () { seed++; paint(); }));
    function events() { var r = DK.rng(seed), ev = []; for (var i = 0; i < 6; i++) ev.push(Math.floor(r.next() * 990)); return ev.sort(function (a, b) { return a - b; }); }
    function paint() {
      var ev = events(), X = function (t) { return 30 + t / 1000 * 580; }, s = svgOpen(640, 190, 'CPU timeline');
      s += '<text x="30" y="22" style="font:700 11px var(--sans);fill:#6b4423">Device events</text><text x="30" y="92" style="font:700 11px var(--sans);fill:#6b4423">CPU work for the device</text>';
      s += '<line x1="30" x2="610" y1="50" y2="50" stroke="#cdb48c" stroke-width="2"/><line x1="30" x2="610" y1="120" y2="120" stroke="#cdb48c" stroke-width="2"/>';
      ev.forEach(function (t) { s += '<path d="M' + X(t) + ' 32 l0 18" stroke="#d9703c" stroke-width="3"/><circle cx="' + X(t) + '" cy="32" r="5" fill="#d9703c"/>'; });
      var checks = 0, delay = 0, useful = 0;
      if (mode === 0) {
        for (var t = 0; t < 1000; t += interval) {
          checks++;
          var has = ev.some(function (e) { return e <= t && e > t - interval; }); if (has) useful++;
          s += '<rect x="' + (X(t) - 2) + '" y="108" width="4" height="24" rx="1" fill="' + (has ? '#3f9a8f' : '#b5a48c') + '"/>';
        }
        ev.forEach(function (e) { var c = Math.ceil(e / interval) * interval; delay += c - e; s += '<path d="M' + X(e) + ' 52 L' + X(Math.min(c, 999)) + ' 106" stroke="#c96f8a" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>'; });
      } else {
        ev.forEach(function (e) { checks++; s += '<rect x="' + (X(e) - 3) + '" y="106" width="6" height="28" rx="2" fill="#3f9a8f"/><path d="M' + X(e) + ' 52 L' + X(e) + ' 104" stroke="#3f9a8f" stroke-width="1.5"/>'; });
      }
      s += '<text x="30" y="160" style="font:600 10.5px var(--sans);fill:#7c5a33">0 ms</text><text x="610" y="160" text-anchor="end" style="font:600 10.5px var(--sans);fill:#7c5a33">1 second</text>';
      s += '<g style="font:600 11px var(--sans);fill:#3b2a1a"><rect x="30" y="170" width="10" height="10" fill="#3f9a8f"/><text x="46" y="179">useful work</text>' + (mode === 0 ? '<rect x="140" y="170" width="10" height="10" fill="#b5a48c"/><text x="156" y="179">wasted check (nothing new)</text><line x1="330" x2="350" y1="175" y2="175" stroke="#c96f8a" stroke-dasharray="4 3"/><text x="356" y="179">waiting to be noticed</text>' : '') + '</g>';
      pic.innerHTML = s + '</svg>';
      var avg = mode === 0 ? delay / ev.length : 0, cost = mode === 0 ? checks * 2000 : checks * 3000;
      SD.stats(stats, [['CPU visits', checks], ['Wasted visits', mode === 0 ? checks - useful : 0, mode === 0 ? 'bad' : 'good'], ['Average delay', avg.toFixed(0) + ' ms', avg > 20 ? 'amber' : 'good'], ['CPU cycles used', SD.fmt(cost)]]);
      note.innerHTML = mode === 0 ? 'Polling: the CPU checks every ' + interval + ' ms whether anything happened. Check often and you waste work (and the CPU can never sleep); check rarely and events wait longer to be noticed.' : 'Interrupts: the device rings the "doorbell" the moment something happens. The CPU only does work when there is work, and the delay is almost zero. Between events it can sleep.';
    }
    SD.slider(sl, { label: 'Polling interval', min: 10, max: 200, step: 10, value: interval, fmt: function (v) { return v + ' ms'; } }, function (v) { interval = v; paint(); });
    SD.tabs(t1, ['Polling', 'Interrupts'], function (i) { mode = i; paint(); });
  });
})();

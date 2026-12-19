/*
 * Computer Fundamentals course, chapter 2 widgets (Binary and Data).
 */
(function () {
  'use strict';
  function bin(n, w) { return (n >>> 0).toString(2).padStart(w, '0'); }
  function hx(n, w) { return n.toString(16).toUpperCase().padStart(w || 2, '0'); }

  /* -------------------------------------------------- 2.1 eight switches */
  reg('byte-switches', function (host) {
    var v = 0b01000001, bits = el('div', { class: 'cf-bits' }), btns = [];
    var big = el('div', { class: 'cf-big' }), rows = el('div', { class: 'cf-cards', style: 'margin-top:8px' });
    var goal = el('div', { class: 'ww-panel', style: 'margin-top:8px' }), target = null, solved = 0;
    host.appendChild(el('div', { class: 'w-note', text: 'Click a switch to flip it. Each one is worth twice the one on its right.' }));
    host.appendChild(bits); host.appendChild(big); host.appendChild(rows);
    for (var i = 7; i >= 0; i--) (function (k) {
      var b = el('button', { type: 'button', 'aria-label': 'bit worth ' + (1 << k), onclick: function () { v ^= 1 << k; paint(); } });
      btns[k] = b;
      bits.appendChild(el('div', { class: 'cf-bit' }, [el('small', { text: String(1 << k) }), b]));
    })(i);
    var ctl = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' });
    [['All off', 0], ['All on', 255], ['+1', 'inc'], ['Shift left (×2)', 'shl'], ['Shift right (÷2)', 'shr']].forEach(function (a) {
      ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: a[0], onclick: function () { v = a[1] === 'inc' ? (v + 1) & 255 : a[1] === 'shl' ? (v << 1) & 255 : a[1] === 'shr' ? v >> 1 : a[1]; paint(); } }));
    });
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: 'Give me a challenge', onclick: function () { target = 1 + Math.floor(Math.random() * 254); paint(); } }));
    host.appendChild(ctl); host.appendChild(goal);
    function card(title, val, col) { return '<div class="cf-card" style="--cfc:' + col + '"><small>' + title + '</small><b>' + val + '</b></div>'; }
    function paint() {
      btns.forEach(function (b, k) { var on = (v >> k) & 1; b.classList.toggle('on', !!on); b.textContent = on; });
      big.textContent = bin(v, 8) + '  =  ' + v;
      var ch = v >= 32 && v < 127 ? '"' + esc(String.fromCharCode(v)) + '"' : v < 32 ? '(control code)' : '(not ASCII)';
      var sum = []; for (var k = 7; k >= 0; k--) if ((v >> k) & 1) sum.push(1 << k);
      rows.innerHTML = card('As a number', v, '#d9703c') + card('As hex', '0x' + hx(v), '#8a5a9a') + card('As an ASCII letter', ch, '#3f9a8f') +
        card('As a signed number', v > 127 ? v - 256 : v, '#4f86b8') +
        '<div class="cf-card" style="--cfc:#6b4a33"><small>As a grey pixel</small><b><span style="display:inline-block;width:56px;height:22px;border-radius:5px;vertical-align:middle;border:1px solid #a08463;background:rgb(' + v + ',' + v + ',' + v + ')"></span> ' + v + '/255</b></div>';
      var how = sum.length ? sum.join(' + ') + ' = ' + v : 'all switches off = 0';
      if (target != null) {
        if (v === target) { solved++; goal.innerHTML = '🎉 <b>' + target + '</b> = ' + bin(target, 8) + '. Solved ' + solved + '! Press the button for another.'; target = null; }
        else goal.innerHTML = 'Challenge: make <b>' + target + '</b>. Right now: ' + how + '.';
      } else if (!solved) goal.innerHTML = how + '. The same byte is shown five ways above: the bits never change, only how we read them.';
    }
    paint();
  });

  /* -------------------------------------------------- 2.2 base converter */
  reg('base-converter', function (host) {
    var tabs = el('div'), inp = el('input', { type: 'text', class: 'cf-input mono', value: '2026', 'aria-label': 'Number to convert', style: 'max-width:260px' });
    var out = el('div', { class: 'ww-panel' }), steps = el('div');
    var base = 10, BASES = [10, 2, 16, 8];
    host.appendChild(el('div', { class: 'w-note', text: 'Choose the base you type in, then type a number (up to 65,535).' }));
    host.appendChild(tabs); host.appendChild(inp); host.appendChild(out); host.appendChild(steps);
    SD.tabs(tabs, ['Type decimal', 'Type binary', 'Type hex', 'Type octal'], function (k) {
      var n = parse(); base = BASES[k]; if (n != null) inp.value = n.toString(base).toUpperCase(); paint();
    });
    inp.addEventListener('input', paint);
    function parse() {
      var t = inp.value.trim().replace(/^0[xbo]/i, '').replace(/[\s_]/g, '');
      if (!t) return null;
      var ok = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i }[base];
      if (!ok.test(t)) return NaN;
      return parseInt(t, base);
    }
    function group(s, n) { var out = ''; while (s.length > n) { out = ' ' + s.slice(-n) + out; s = s.slice(0, -n); } return s + out; }
    function paint() {
      var n = parse();
      if (n == null) { out.innerHTML = 'Type a number.'; steps.innerHTML = ''; return; }
      if (isNaN(n)) { out.innerHTML = '<b style="color:#a3442f">That is not a base-' + base + ' number.</b> Base ' + base + ' digits are ' + { 2: '0 and 1', 8: '0 to 7', 10: '0 to 9', 16: '0 to 9 and A to F' }[base] + '.'; steps.innerHTML = ''; return; }
      if (n > 65535) { out.innerHTML = 'Keep it at 65,535 or less (16 bits) for this widget.'; steps.innerHTML = ''; return; }
      var b = n.toString(2);
      out.innerHTML = '<div class="cf-row"><small>Decimal</small><code>' + n.toLocaleString('en-US') + '</code></div>' +
        '<div class="cf-row"><small>Binary</small><code>' + group(b.padStart(Math.ceil(b.length / 4) * 4, '0'), 4) + '</code></div>' +
        '<div class="cf-row"><small>Hexadecimal</small><code>0x' + n.toString(16).toUpperCase() + '</code></div>' +
        '<div class="cf-row"><small>Octal</small><code>0o' + n.toString(8) + '</code></div>';
      // the method: repeated division by 2, and place values
      var rows = [], m = n;
      if (m === 0) rows.push('<tr><td>0 ÷ 2</td><td>0</td><td><b>0</b></td></tr>');
      while (m > 0 && rows.length < 16) { rows.push('<tr><td>' + m + ' ÷ 2</td><td>' + Math.floor(m / 2) + '</td><td><b style="color:#c8611f">' + (m % 2) + '</b></td></tr>'); m = Math.floor(m / 2); }
      var pv = []; for (var k = b.length - 1; k >= 0; k--) if (b[b.length - 1 - k] === '1') pv.push(2 ** k);
      steps.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:8px">' +
        '<div class="cf-card" style="--cfc:#d9703c"><b>Decimal → binary</b><small>divide by 2; the remainders, read bottom up, are the bits</small><table class="tbl" style="margin-top:6px"><tr><th>step</th><th>result</th><th>remainder</th></tr>' + rows.join('') + '</table></div>' +
        '<div class="cf-card" style="--cfc:#3f9a8f"><b>Binary → decimal</b><small>add the place values that have a 1</small><p style="font:600 14px var(--mono);margin:6px 0 0;word-break:break-word">' + (pv.length ? pv.join(' + ') + ' = ' + n : '0') + '</p></div></div>';
    }
  });

  /* -------------------------------------------------- 2.2 the RGB colour cube (3D) */
  reg('colour-cube-3d', function (host) {
    var col = [200, 97, 31];
    var sw = el('div', { style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:6px 0' });
    var chip = el('div', { style: 'width:84px;height:56px;border-radius:12px;border:2px solid #a08463' });
    var code = el('div', { style: 'font:800 26px var(--mono);color:#3b2a1a' });
    var bytes = el('div', { style: 'font:600 13px var(--mono);color:#6b4423' });
    sw.appendChild(chip); sw.appendChild(el('div', {}, [code, bytes]));
    host.appendChild(sw);
    var S = scene3d(host, { distance: 15, lookY: 0, height: 340, rotX: 0.35, rotY: 0.55, hint: 'Drag to turn the colour cube' });
    var sl = el('div'); host.appendChild(sl);
    var presets = el('div', { class: 'cf-timeline' }); host.appendChild(presets);
    var dot = null, guides = [];
    var K = 5;   // cube size
    function p(r, g, b) { return [(r / 255 - 0.5) * K, (g / 255 - 0.5) * K, (b / 255 - 0.5) * K]; }
    if (S) {
      var T = S.THREE;
      // the cube: coloured corners joined by edges
      var corners = [[0, 0, 0], [255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [0, 255, 255], [255, 255, 255]];
      corners.forEach(function (c) { var s = S.sphere(0.2, (c[0] << 16) | (c[1] << 8) | c[2]); var q = p(c[0], c[1], c[2]); s.position.set(q[0], q[1], q[2]); });
      var E = CFV.edges(S, K, K, K, 0x8a6b48, 0.55);
      [['Red', 255, 0, 0], ['Green', 0, 255, 0], ['Blue', 0, 0, 255], ['Black', 0, 0, 0], ['White', 255, 255, 255]].forEach(function (c) { var q = p(c[1], c[2], c[3]); S.label(c[0], [q[0] * 1.12, q[1] * 1.12, q[2] * 1.12], 'cf-lab'); });
      dot = S.sphere(0.38, 0xc8611f);
      for (var i = 0; i < 3; i++) { var l = S.line([[0, 0, 0], [0, 0, 0]], 0x6b4423); guides.push(l); }
    }
    var sliders = ['Red', 'Green', 'Blue'].map(function (n, i) {
      return SD.slider(sl, { label: n, min: 0, max: 255, value: col[i], fmt: function (v) { return v + '  (0x' + hx(v) + ', ' + bin(v, 8) + ')'; } }, function (v) { col[i] = v; paint(); });
    });
    [['Persimmon', 200, 97, 31], ['Teal', 42, 157, 143], ['Plum', 138, 90, 154], ['Linen', 230, 220, 203], ['Walnut', 61, 46, 35], ['Pure red', 255, 0, 0], ['Yellow', 255, 255, 0], ['Grey 50%', 128, 128, 128]].forEach(function (pr) {
      presets.appendChild(el('button', { type: 'button', text: pr[0], style: '--cfc:rgb(' + pr[1] + ',' + pr[2] + ',' + pr[3] + ')', onclick: function () { col = pr.slice(1); sliders.forEach(function (s, i) { s.set(col[i]); }); paint(); } }));
    });
    function paint() {
      var h = '#' + hx(col[0]) + hx(col[1]) + hx(col[2]);
      chip.style.background = h; code.textContent = h;
      bytes.textContent = 'R ' + bin(col[0], 8) + '  G ' + bin(col[1], 8) + '  B ' + bin(col[2], 8) + '   = 3 bytes, 24 bits';
      if (dot) {
        var q = p(col[0], col[1], col[2]);
        S.moveTo(dot, q[0], q[1], q[2], 250);
        dot.material.color.setRGB(col[0] / 255, col[1] / 255, col[2] / 255);
        var o = p(0, 0, 0);
        guides[0].geometry.setFromPoints([new S.THREE.Vector3(q[0], o[1], o[2]), new S.THREE.Vector3(q[0], o[1], q[2])]);
        guides[1].geometry.setFromPoints([new S.THREE.Vector3(q[0], o[1], q[2]), new S.THREE.Vector3(q[0], q[1], q[2])]);
        guides[2].geometry.setFromPoints([new S.THREE.Vector3(o[0], o[1], q[2]), new S.THREE.Vector3(q[0], o[1], q[2])]);
      }
    }
    paint();
  });

  /* -------------------------------------------------- 2.3 drive sizes: 1000 or 1024 */
  reg('drive-size', function (host) {
    var out = el('div');
    host.appendChild(el('div', { class: 'w-note', text: 'Slide to choose the size printed on the box. The bars show the same bytes counted two ways.' }));
    var s = SD.slider(host, { label: 'Size on the box', min: 0, max: 7, value: 3, fmt: function (v) { return LBL[v]; } }, paint);
    host.appendChild(out);
    var SIZES = [128e9, 256e9, 512e9, 1e12, 2e12, 4e12, 8e12, 16e12], LBL = ['128 GB', '256 GB', '512 GB', '1 TB', '2 TB', '4 TB', '8 TB', '16 TB'];
    s.set(3);
    function paint() {
      var b = SIZES[s.get()], dec = b >= 1e12 ? (b / 1e12) + ' TB' : (b / 1e9) + ' GB';
      var gib = b / 2 ** 30, tib = b / 2 ** 40, win = tib >= 1 ? tib.toFixed(2) + ' TB' : gib.toFixed(0) + ' GB';
      var lost = (1 - b / (b >= 1e12 ? 2 ** 40 * (b / 1e12) : 2 ** 30 * (b / 1e9))) * 100;
      out.innerHTML = '<div class="cf-bar"><span>On the box (decimal)</span><div class="track"><div class="fill" style="width:100%;background:#3f9a8f"></div></div><b>' + dec + '</b></div>' +
        '<div class="cf-bar"><span>macOS / iOS / Linux</span><div class="track"><div class="fill" style="width:100%;background:#4f86b8"></div></div><b>' + dec + '</b></div>' +
        '<div class="cf-bar"><span>Windows says</span><div class="track"><div class="fill" style="width:' + (100 + lost).toFixed(1) + '%;background:#d9703c"></div></div><b>' + win + '</b></div>' +
        '<div class="ww-panel" style="margin-top:6px">Exactly <b>' + b.toLocaleString('en-US') + '</b> bytes either way. Windows divides by 1,024<sup>' + (b >= 1e12 ? 4 : 3) + '</sup> instead of 1,000<sup>' + (b >= 1e12 ? 4 : 3) + '</sup> but keeps the label "' + (b >= 1e12 ? 'TB' : 'GB') + '", so the number looks <b>' + (-lost).toFixed(1) + '%</b> smaller. Nothing is missing. (Formatting the drive also uses a little space for the file system.)</div>';
    }
    paint();
  });

  /* -------------------------------------------------- 2.3 download timer */
  reg('download-timer', function (host) {
    var FILES = [['A song (MP3)', 5e6], ['A phone photo', 4e6], ['An HD film', 4e9], ['A big game', 80e9], ['An app update', 300e6]];
    var NETS = [['Old 3G phone', 3], ['4G phone', 40], ['Home Wi-Fi', 100], ['Fast fibre', 1000], ['Data-centre link', 100000]];
    var f = 2, n = 2, ft = el('div'), nt = el('div'), out = el('div', { class: 'ww-panel' }), barWrap = el('div', { class: 'cf-bar' }), raf = 0;
    host.appendChild(el('small', { text: 'File', style: 'color:#7c5a33' })); host.appendChild(ft);
    host.appendChild(el('small', { text: 'Connection', style: 'color:#7c5a33' })); host.appendChild(nt);
    host.appendChild(barWrap); host.appendChild(out);
    var go = el('button', { type: 'button', class: 'btn small primary', text: '▶ Start the download (sped up)', onclick: run });
    host.appendChild(el('div', { class: 'w-row', style: 'margin-top:6px' }, [go]));
    SD.tabs(ft, FILES.map(function (x) { return x[0]; }), function (k) { f = k; paint(); }, 2);
    SD.tabs(nt, NETS.map(function (x) { return x[0] + ' (' + SD.fmt(x[1]) + ' Mbps)'; }), function (k) { n = k; paint(); }, 2);
    function secs() { return FILES[f][1] * 8 / (NETS[n][1] * 1e6); }
    function human(s) { return s < 1 ? (s * 1000).toFixed(0) + ' ms' : s < 120 ? s.toFixed(1) + ' s' : s < 7200 ? (s / 60).toFixed(1) + ' min' : (s / 3600).toFixed(1) + ' hours'; }
    function paint(p) {
      p = p || 0; var s = secs(), mbps = NETS[n][1];
      barWrap.innerHTML = '<span>Progress</span><div class="track"><div class="fill" style="width:' + (p * 100).toFixed(1) + '%;background:linear-gradient(90deg,#6f8f3e,#3f9a8f)"></div></div><b>' + (p * 100).toFixed(0) + '%</b>';
      out.innerHTML = '<b>' + SD.bytes(FILES[f][1]) + '</b> = ' + SD.bits(FILES[f][1] * 8).replace('bit/s', 'bits').replace('/s', '') + ' (× 8). At <b>' + SD.fmt(mbps) + ' Mbps</b> (= ' + SD.fmt(mbps / 8) + ' MB/s at best) that takes at least <b>' + human(s) + '</b>. Real downloads are usually 5 to 20% slower: some bits carry addresses and error checks, and Wi-Fi and busy servers lose some speed.';
    }
    function run() {
      cancelAnimationFrame(raf);
      var t0 = performance.now(), dur = Math.min(6000, Math.max(800, Math.log10(secs() * 10 + 1) * 1800));
      (function tick(now) { if (!host.isConnected) return; var p = Math.min(1, (now - t0) / dur); paint(p); if (p < 1) raf = requestAnimationFrame(tick); })(t0);
    }
    paint();
  });

  /* -------------------------------------------------- 2.4 UTF-8 inspector */
  reg('utf8-inspector', function (host) {
    var K = window.CFKIT, tabs = el('div'), inp = el('input', { type: 'text', class: 'cf-input', 'aria-label': 'Text to inspect' });
    var box = el('div', { class: 'cf-bytes' }), sum = el('div', { class: 'ww-panel' }), legend = el('div', { class: 'cf-legend' });
    var COL = ['#e4ecd2', '#f3dcc0', '#f1d0d6', '#d7e3ef'];
    legend.innerHTML = ['1 byte (ASCII)', '2 bytes', '3 bytes', '4 bytes'].map(function (t, i) { return '<span><i style="background:' + COL[i] + ';border:1px solid #c9ad84"></i>' + t + '</span>'; }).join('');
    var SAMPLES = ['Hello!', 'café crème', 'Ωmega π', 'អង្គរវត្ត', '中文 日本語', '€100 → £86', 'Hi 👋😀🛕'];
    host.appendChild(tabs); host.appendChild(inp); host.appendChild(legend); host.appendChild(box); host.appendChild(sum);
    var bitsOn = false;
    var tg = el('button', { type: 'button', class: 'ww-choice', text: 'Show bytes in binary', onclick: function () { bitsOn = !bitsOn; tg.classList.toggle('on', bitsOn); paint(); } });
    legend.appendChild(tg);
    SD.tabs(tabs, SAMPLES.concat(['Type your own']), function (k) { if (k < SAMPLES.length) inp.value = SAMPLES[k]; else { inp.value = ''; inp.focus(); } paint(); });
    inp.addEventListener('input', paint);
    function paint() {
      var t = inp.value, chars = Array.from(t), total = 0;
      box.innerHTML = '';
      chars.slice(0, 40).forEach(function (ch) {
        var cp = ch.codePointAt(0), b = K.utf8(ch); total += b.length;
        var node = el('div', { class: 'cf-char', style: 'background:' + COL[b.length - 1], title: b.length + ' byte(s)' });
        node.appendChild(el('span', { class: 'g', text: ch === ' ' ? '␣' : ch }));
        node.appendChild(el('span', { class: 'cp', text: 'U+' + cp.toString(16).toUpperCase().padStart(4, '0') }));
        var bs = el('span', { class: 'bs' });
        b.forEach(function (x) { bs.appendChild(el('span', { text: bitsOn ? bin(x, 8) : hx(x) })); });
        node.appendChild(bs); box.appendChild(node);
      });
      if (chars.length > 40) { total = K.utf8(t).length; box.appendChild(el('div', { class: 'w-note', text: '… and ' + (chars.length - 40) + ' more' })); }
      if (!chars.length) box.appendChild(el('div', { class: 'w-note', text: 'Type something above.' }));
      sum.innerHTML = '<b>' + chars.length + '</b> character' + (chars.length === 1 ? '' : 's') + ' → <b>' + total + '</b> bytes in UTF-8. JavaScript\'s <code>.length</code> says <b>' + t.length + '</b> (it counts 16-bit units, so emoji count twice).' +
        (/[^\x00-\x7f]/.test(t) ? ' Read with the wrong encoding, it would look like: <code>' + esc(K.utf8(t).slice(0, 30).map(function (x) { return x < 128 ? String.fromCharCode(x) : String.fromCharCode(x); }).join('')) + '</code>' : '');
    }
  });

  /* -------------------------------------------------- 2.5 pixels and bit depth */
  reg('pixel-zoom', function (host) {
    var W = 32, H = 20, img = [];
    // a small warm scene: sky gradient, sun, hills, a temple silhouette and water
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var t = y / H, r = 240 - t * 60, g = 170 - t * 70, b = 120 + t * 30;
      var dx = x - 23, dy = y - 6; if (dx * dx + dy * dy < 9) { r = 250; g = 214; b = 120; }
      var hill = 13 + Math.sin(x / 4) * 1.5; if (y > hill) { r = 98 + (x % 3) * 4; g = 112; b = 64; }
      var temple = (x >= 7 && x <= 15 && y >= 10 && y <= 13) || (x >= 10 && x <= 12 && y >= 6 && y < 10) || (x === 11 && y === 5) || ((x === 8 || x === 14) && y >= 8 && y < 10);
      if (temple) { r = 74; g = 52; b = 40; }
      if (y >= 16) { r = 70 + Math.sin(x + y) * 8; g = 120 + (y - 16) * 6; b = 150 + (y - 16) * 8; }
      img.push([Math.round(r), Math.round(g), Math.round(b)]);
    }
    var depth = 24, zoom = 1, pick = null;
    var grid = el('div', { class: 'cf-pixels' }), info = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { class: 'w-note', text: 'A 32 × 20 pixel picture. Zoom in to see the squares, click a pixel to read its numbers, and lower the bit depth.' }));
    var sl = el('div'); host.appendChild(sl);
    var zs = SD.slider(sl, { label: 'Zoom', min: 1, max: 4, value: 1, fmt: function (v) { return ['', 'whole picture', '2×', '3×', '4×'][v]; } }, function (v) { zoom = v; paint(); });
    var ds = SD.slider(sl, { label: 'Bits per pixel', min: 0, max: 4, value: 0, fmt: function (v) { return [24, 12, 6, 3, 1][v] + ' (' + [16777216, 4096, 64, 8, 2][v].toLocaleString('en-US') + ' colours)'; } }, function (v) { depth = [24, 12, 6, 3, 1][v]; paint(); });
    var vp = el('div', { style: 'overflow:auto;max-height:420px;border-radius:10px;padding:4px;background:#efe0c6;text-align:center' });
    vp.appendChild(grid); host.appendChild(vp); host.appendChild(info);
    var cells = img.map(function (c, i) { var s = el('span', { title: '' }); s.addEventListener('click', function () { pick = i; paint(); }); grid.appendChild(s); return s; });
    function q(c) {
      if (depth === 24) return c;
      if (depth === 1) { var l = (c[0] + c[1] + c[2]) / 3; return l > 128 ? [236, 224, 204] : [58, 44, 34]; }
      var lv = depth === 12 ? 16 : depth === 6 ? 4 : 2, st = 255 / (lv - 1);
      return c.map(function (v) { return Math.round(Math.round(v / st) * st); });
    }
    function paint() {
      var px = [14, 14, 24, 34, 46][zoom];
      grid.style.gridTemplateColumns = 'repeat(' + W + ', ' + px + 'px)';
      grid.style.gap = zoom > 1 ? '1px' : '0';
      cells.forEach(function (s, i) { var c = q(img[i]); s.style.background = 'rgb(' + c + ')'; s.style.outline = i === pick ? '2px solid #3b2a1a' : ''; s.style.height = px + 'px'; s.textContent = ''; });
      var raw = W * H * depth / 8;
      var txt = 'This picture is ' + W + ' × ' + H + ' = ' + (W * H) + ' pixels × ' + depth + ' bits = <b>' + raw.toLocaleString('en-US') + ' bytes</b> raw. A 12-megapixel photo at 24 bits is 36,000,000 bytes.';
      if (pick != null) { var c = q(img[pick]); txt = 'Pixel (' + (pick % W) + ', ' + Math.floor(pick / W) + '): red <b>' + c[0] + '</b>, green <b>' + c[1] + '</b>, blue <b>' + c[2] + '</b> = <code>#' + hx(c[0]) + hx(c[1]) + hx(c[2]) + '</code>' + (depth < 24 ? ' (rounded to the nearest of the fewer colours)' : '') + '.<br>' + txt; }
      info.innerHTML = txt;
    }
    paint();
  });

  /* -------------------------------------------------- 2.5 sampling lab */
  reg('sampling-lab', function (host) {
    var rate = 12, depth = 3, freq = 2;
    var sl = el('div'); host.appendChild(sl);
    SD.slider(sl, { label: 'Samples per cycle window', min: 3, max: 60, value: rate, fmt: function (v) { return v + ' samples'; } }, function (v) { rate = v; paint(); });
    SD.slider(sl, { label: 'Bit depth', min: 1, max: 8, value: depth, fmt: function (v) { return v + ' bits (' + (1 << v) + ' levels)'; } }, function (v) { depth = v; paint(); });
    SD.slider(sl, { label: 'Pitch (waves in the window)', min: 1, max: 8, value: freq, fmt: function (v) { return v + (v === 1 ? ' wave' : ' waves'); } }, function (v) { freq = v; paint(); });
    var svgBox = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(svgBox); host.appendChild(out);
    function paint() {
      var Wd = 640, Hd = 220, M = 18, levels = 1 << depth;
      function X(t) { return M + t * (Wd - 2 * M); }
      function Y(v) { return Hd / 2 - v * (Hd / 2 - M); }
      var s = '<svg viewBox="0 0 ' + Wd + ' ' + Hd + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="A sound wave and its samples">';
      for (var l = 0; l < levels && levels <= 64; l++) { var lv = -1 + 2 * l / (levels - 1); s += '<line x1="' + M + '" x2="' + (Wd - M) + '" y1="' + Y(lv) + '" y2="' + Y(lv) + '" stroke="#ead6b4" stroke-width="1"/>'; }
      var d = ''; for (var i = 0; i <= 400; i++) { var t = i / 400; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.sin(2 * Math.PI * freq * t) * 0.92).toFixed(1); }
      s += '<path d="' + d + '" fill="none" stroke="#4f86b8" stroke-width="3" opacity=".75"/>';
      var pts = [], err = 0;
      for (var k = 0; k <= rate; k++) {
        var tt = k / rate, v = Math.sin(2 * Math.PI * freq * tt) * 0.92;
        var qv = -1 + 2 * Math.round((v + 1) / 2 * (levels - 1)) / (levels - 1);
        err += Math.abs(qv - v); pts.push([tt, qv]);
      }
      var step = ''; pts.forEach(function (p, k) { step += (k ? 'L' + X(p[0]).toFixed(1) + ' ' + Y(pts[k - 1][1]).toFixed(1) + ' ' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); });
      s += '<path d="' + step + '" fill="none" stroke="#d9703c" stroke-width="2.5"/>';
      pts.forEach(function (p) { s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="4.5" fill="#c8611f" stroke="#fbf3e4" stroke-width="1.5"/>'; });
      s += '<text x="' + (Wd - M) + '" y="16" text-anchor="end" style="font:700 12px var(--sans);fill:#4f86b8">original sound</text><text x="' + (Wd - M) + '" y="32" text-anchor="end" style="font:700 12px var(--sans);fill:#c8611f">what gets stored</text></svg>';
      svgBox.innerHTML = s;
      var perWave = rate / freq, ok = perWave > 2;
      out.innerHTML = (ok ? '' : '<b style="color:#a3442f">Fewer than 2 samples per wave: the stored sound has the wrong pitch (aliasing).</b> ') +
        '<b>' + perWave.toFixed(1) + '</b> samples per wave, <b>' + levels + '</b> levels per sample. Average rounding error: <b>' + (err / (rate + 1) * 50).toFixed(1) + '%</b> of full volume' + (depth >= 6 && perWave >= 8 ? ': close to the original.' : '.') +
        ' Real CD audio uses 44,100 samples per second and 65,536 levels (16 bits).';
    }
    paint();
  });

  /* -------------------------------------------------- 2.6 the number wheel (two's complement) */
  reg('number-wheel', function (host) {
    var N = 16, v = 5, signed = true, tabs = el('div'), svgBox = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(svgBox);
    var row = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0' });
    [['− 1', -1], ['+ 1', 1], ['+ 4', 4], ['Negate (flip + 1)', 'neg']].forEach(function (a) {
      row.appendChild(el('button', { type: 'button', class: 'btn small' + (a[1] === 1 ? ' primary' : ''), text: a[0], onclick: function () { step(a[1]); } }));
    });
    host.appendChild(row); host.appendChild(out);
    var msg = '';
    SD.tabs(tabs, ['Signed (two\'s complement)', 'Unsigned'], function (k) { signed = k === 0; msg = ''; paint(); });
    function val(p) { return signed && p >= 8 ? p - 16 : p; }
    function step(d) {
      var before = v;
      if (d === 'neg') { v = ((~v) + 1) & 15; msg = 'Flip ' + bin(before, 4) + ' → ' + bin((~before) & 15, 4) + ', add 1 → <b>' + bin(v, 4) + '</b>. ' + val(before) + ' became ' + val(v) + '.' + (signed && before === 8 ? ' (−8 has no positive partner in 4 bits, so it stays −8!)' : ''); }
      else {
        v = (v + d + 16) & 15;
        var crossedU = d > 0 ? v < before : v > before, crossedS = d > 0 ? (before <= 7 && (before + d) > 7) : (before >= 8 && (before + d) < 8);
        msg = (signed ? (d > 0 ? before < 8 && v >= 8 : before >= 8 && v < 8) : crossedU) ? '<b style="color:#a3442f">Overflow!</b> ' + val(before) + (d > 0 ? ' + ' : ' − ') + Math.abs(d) + ' should be ' + (val(before) + d) + ', but 4 bits wrap round to <b>' + val(v) + '</b>.' : val(before) + (d > 0 ? ' + ' : ' − ') + Math.abs(d) + ' = ' + val(v) + '.';
        if (signed && !crossedS && crossedU) msg = val(before) + (d > 0 ? ' + ' : ' − ') + Math.abs(d) + ' = <b>' + val(v) + '</b>. As unsigned bits this wrapped past 1111, but as signed numbers the answer is right: that is the trick of two\'s complement.';
      }
      paint();
    }
    function paint() {
      var R = 150, cx = 210, cy = 185, s = '<svg class="cf-wheel" viewBox="0 0 420 370" role="img" aria-label="A wheel of the 16 four-bit numbers">';
      for (var p = 0; p < N; p++) {
        var a0 = (p - 0.5) / N * 2 * Math.PI - Math.PI / 2, a1 = (p + 0.5) / N * 2 * Math.PI - Math.PI / 2;
        var neg = signed && p >= 8, fill = p === v ? '#c8611f' : neg ? '#efcfc6' : '#dfe8cf';
        s += '<path d="M' + cx + ' ' + cy + ' L' + (cx + R * Math.cos(a0)).toFixed(1) + ' ' + (cy + R * Math.sin(a0)).toFixed(1) + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R * Math.cos(a1)).toFixed(1) + ' ' + (cy + R * Math.sin(a1)).toFixed(1) + ' Z" fill="' + fill + '" stroke="#f6ead6" stroke-width="2"/>';
        var am = p / N * 2 * Math.PI - Math.PI / 2;
        s += '<text x="' + (cx + R * 0.76 * Math.cos(am)).toFixed(1) + '" y="' + (cy + R * 0.76 * Math.sin(am) + 5).toFixed(1) + '" text-anchor="middle" style="font:800 15px var(--mono);fill:' + (p === v ? '#fbf3e4' : '#3b2a1a') + '">' + val(p) + '</text>';
        s += '<text x="' + (cx + (R + 16) * Math.cos(am)).toFixed(1) + '" y="' + (cy + (R + 16) * Math.sin(am) + 4).toFixed(1) + '" text-anchor="middle" style="font:600 11px var(--mono);fill:#7c5a33">' + bin(p, 4) + '</text>';
      }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * 0.45) + '" fill="#f6ead6" stroke="#dfc39a"/>';
      s += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" style="font:800 30px var(--mono);fill:#3b2a1a">' + val(v) + '</text><text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" style="font:600 14px var(--mono);fill:#6b4423">' + bin(v, 4) + '</text>';
      var wrapAt = signed ? 8 : 0, aw = (wrapAt - 0.5) / N * 2 * Math.PI - Math.PI / 2;
      s += '<line x1="' + (cx + R * 0.47 * Math.cos(aw)).toFixed(1) + '" y1="' + (cy + R * 0.47 * Math.sin(aw)).toFixed(1) + '" x2="' + (cx + (R + 4) * Math.cos(aw)).toFixed(1) + '" y2="' + (cy + (R + 4) * Math.sin(aw)).toFixed(1) + '" stroke="#a3442f" stroke-width="4" stroke-dasharray="6 4"/>';
      svgBox.innerHTML = s + '</svg>';
      out.innerHTML = (msg ? msg + '<br>' : '') + '<small>The red dashed line is where ' + (signed ? 'signed numbers overflow: from +7 to −8' : 'unsigned numbers overflow: from 15 back to 0') + '. ' + (signed ? 'Every pattern starting with 1 is negative, and the top bit is worth −8.' : '') + '</small>';
    }
    paint();
  });

  /* -------------------------------------------------- 2.6 floating point explorer */
  reg('float-explorer', function (host) {
    var tabs = el('div'), inp = el('input', { type: 'text', class: 'cf-input mono', value: '0.1', 'aria-label': 'A decimal number', style: 'max-width:260px' });
    var out = el('div'), SAMPLES = ['0.1', '0.5', '0.1 + 0.2', '1/3', '9007199254740993', '-2.75', '1e300 * 10'];
    host.appendChild(tabs); host.appendChild(inp); host.appendChild(out);
    SD.tabs(tabs, SAMPLES, function (k) { inp.value = SAMPLES[k]; paint(); });
    inp.addEventListener('input', paint);
    function ev(t) {
      t = t.replace(/\s+/g, '');
      if (!/^[-+*/().0-9e]+$/i.test(t)) return NaN;
      var m = t.match(/^(-?[0-9.e+]+)(?:([-+*/])(-?[0-9.e+]+))?$/i);
      if (!m) return NaN;
      var a = Number(m[1]); if (!m[2]) return a;
      var b = Number(m[3]);
      return m[2] === '+' ? a + b : m[2] === '-' ? a - b : m[2] === '*' ? a * b : a / b;
    }
    function paint() {
      var x = ev(inp.value);
      if (isNaN(x)) { out.innerHTML = '<div class="ww-panel">Type a number, or two numbers with + − * / between them.</div>'; return; }
      var buf = new DataView(new ArrayBuffer(8)); buf.setFloat64(0, x);
      var bits = ''; for (var i = 0; i < 8; i++) bits += bin(buf.getUint8(i), 8);
      var sign = bits[0], ex = bits.slice(1, 12), man = bits.slice(12);
      var e = parseInt(ex, 2) - 1023;
      var exact = isFinite(x) ? (Math.abs(x) < 1e21 ? x.toFixed(Math.min(60, Math.max(0, 55 - Math.max(0, Math.floor(Math.log10(Math.abs(x) || 1)))))).replace(/\.?0+$/, '') : x.toExponential(20)) : String(x);
      var f32 = Math.fround(x);
      out.innerHTML = '<div style="font:600 13px var(--mono);word-break:break-all;margin:8px 0;padding:8px 10px;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:10px"><span style="background:#f1d0d6;padding:1px 2px;border-radius:3px" title="sign">' + sign + '</span> <span style="background:#d7e3ef;padding:1px 2px;border-radius:3px" title="exponent">' + ex + '</span> <span style="background:#e4ecd2;padding:1px 2px;border-radius:3px" title="mantissa">' + man + '</span></div>' +
        '<div class="cf-legend"><span><i style="background:#f1d0d6"></i>sign (1 bit)</span><span><i style="background:#d7e3ef"></i>exponent (11 bits): 2<sup>' + (isFinite(x) && x !== 0 ? e : '–') + '</sup></span><span><i style="background:#e4ecd2"></i>mantissa (52 bits)</span></div>' +
        '<div class="ww-panel"><div class="cf-row"><small>JavaScript shows</small><code>' + esc(String(x)) + '</code></div>' +
        '<div class="cf-row"><small>Really stored (64-bit)</small><code>' + esc(exact) + '</code></div>' +
        '<div class="cf-row"><small>As a 32-bit float</small><code>' + esc(isFinite(f32) ? String(f32) : String(f32)) + '</code></div></div>' +
        (inp.value.replace(/\s/g, '') === '0.1+0.2' ? '<div class="w-note">0.1 and 0.2 are each stored slightly off; their sum lands on the float just above 0.3, which prints as 0.30000000000000004.</div>' : '') +
        (/9007199254740993/.test(inp.value) ? '<div class="w-note">Above 2<sup>53</sup>, doubles can no longer hold every whole number: 9007199254740993 is stored as …992.</div>' : '') +
        (!isFinite(x) ? '<div class="w-note">Too big for a double: the result overflows to Infinity.</div>' : '');
    }
    paint();
  });
})();

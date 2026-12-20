/*
 * Computer Fundamentals course, chapter 17 widgets (Performance and troubleshooting).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }
  function row() { return el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }); }
  function t(x, y, text, style, anchor) { return '<text x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' style="' + (style || 'font:600 11.5px var(--sans);fill:#3b2a1a') + '">' + esc(String(text)) + '</text>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + fill + '"' + (extra || '') + '/>'; }
  var INK = '#3b2a1a', SOFT = '#7c5a33', OK = '#3f9a8f', BAD = '#c0583a';
  var COLS = { cpu: '#d9703c', mem: '#8a5a9a', disk: '#4f86b8', net: '#3f9a8f', gpu: '#d9a53b' };

  /* -------------------------------------------------- 17.1 the bottleneck, in 3D */
  reg('bottleneck-pipe-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 13, lookY: 0.6, height: 320, rotX: 0.45, rotY: -0.35, hint: 'Drag to turn. Upgrade one stage at a time and watch the flow.' });
    var STAGES = [['Read files (disk)', 15, C.lake], ['Decode (CPU)', 4, C.persimmon], ['Effects (GPU)', 2, C.mustard], ['Upload (network)', 6, C.teal]];
    var mult = [1, 1, 1, 1], pipes = [], tokens = [], ctr = row(), stats = el('div'), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    function sec(i) { return STAGES[i][1] / mult[i]; }
    function worst() { var w = 0; for (var i = 1; i < 4; i++) if (sec(i) > sec(w)) w = i; return w; }
    if (S) {
      var floor = S.box(14, 0.1, 5, C.oak); floor.position.set(0, -0.05, 0);
      STAGES.forEach(function (st, i) {
        var T = S.THREE, m = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 2.6, 28), S.mat(st[2]).clone());
        m.rotation.z = Math.PI / 2; m.position.set(-4.8 + i * 3.2, 1, 0); S.root.add(m); pipes.push(m);
        S.label(st[0], [-4.8 + i * 3.2, 2.2, 0], 'cf-lab');
      });
      for (var k = 0; k < 10; k++) { var b = S.sphere(0.18, C.rose); b.position.set(-6.5, 1, 0); tokens.push({ m: b, x: -6.5 + k * 1.4 }); }
      S.onFrame(function () {
        tokens.forEach(function (tk) {
          var seg = Math.floor((tk.x + 6.4) / 3.2), i = Math.max(0, Math.min(3, seg));
          var speed = 0.05 * (2 / Math.max(0.6, sec(i)));
          tk.x += Math.max(0.006, speed);
          if (tk.x > 7.4) tk.x = -6.5;
          tk.m.position.set(tk.x, 1, 0);
        });
      });
    }
    STAGES.forEach(function (st, i) {
      ctr.appendChild(btn('Make ' + st[0].split(' (')[0].toLowerCase() + ' 4× faster', function () { mult[i] = mult[i] === 1 ? 4 : 1; paint(); }));
    });
    function paint() {
      Array.prototype.forEach.call(ctr.children, function (b, i) { b.classList.toggle('primary', mult[i] > 1); });
      var w = worst(), total = 0;
      for (var i = 0; i < 4; i++) {
        total += sec(i);
        if (pipes[i]) { var r = Math.max(0.22, Math.min(0.9, 0.9 / Math.sqrt(sec(i)))); pipes[i].scale.set(1, 1, 1); pipes[i].scale.x = r / 0.5; pipes[i].scale.z = r / 0.5; pipes[i].material.emissive && pipes[i].material.emissive.setHex(i === w ? 0x3a1408 : 0); }
      }
      SD.stats(stats, [['Total time', total.toFixed(1) + ' s'], ['Slowest stage', STAGES[w][0], 'warn'], ['Its share', Math.round(sec(w) / total * 100) + '%']]);
      CFV.card(out, { title: 'Speed up the bottleneck first', color: '#d9703c', html: '<small>Narrow pipes are slow stages. Making a small stage 4× faster saves little; making the biggest one faster saves the most (Amdahl\'s law).</small>', rows: STAGES.map(function (st, i) { return [st[0], sec(i).toFixed(2) + ' s' + (mult[i] > 1 ? ' (upgraded)' : '')]; }) });
    }
    paint();
  });

  /* -------------------------------------------------- 17.1 how far apart the speeds are */
  reg('latency-ladder', function (host) {
    var ROWS = [['CPU cycle', 0.3e-9, '#d9703c'], ['L1 cache', 1e-9, '#d9a53b'], ['RAM', 100e-9, '#8a5a9a'], ['SSD read', 50e-6, '#4f86b8'], ['Hard drive read', 5e-3, '#6b4a33'], ['Internet round trip', 100e-3, '#3f9a8f']];
    var human = false, pic = el('div'), note = el('div', { class: 'ww-panel' });
    SD.tabs(host, ['Real time (log scale)', 'If a CPU cycle took 1 second'], function (i) { human = i === 1; paint(); }, 0);
    host.appendChild(pic); host.appendChild(note);
    function real(s) { return s < 1e-6 ? (s * 1e9).toFixed(s < 1e-9 ? 1 : 0) + ' ns' : s < 1e-3 ? (s * 1e6) + ' µs' : (s * 1e3) + ' ms'; }
    function scaled(s) {
      var v = s / 0.3e-9, u = [['years', 31557600], ['months', 2629800], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]];
      for (var i = 0; i < u.length; i++) if (v >= u[i][1]) { var n = Math.round(v / u[i][1]); return n + ' ' + (n === 1 ? u[i][0].slice(0, -1) : u[i][0]); }
      return v.toFixed(1) + ' s';
    }
    function paint() {
      var s = svgOpen(640, 40 + ROWS.length * 42, 'Latency ladder'), lo = Math.log10(0.3e-9), hi = Math.log10(0.1);
      ROWS.forEach(function (r, i) {
        var y = 18 + i * 42, w = 20 + (Math.log10(r[1]) - lo) / (hi - lo) * 350;
        s += t(14, y + 20, r[0], 'font:700 12px var(--sans);fill:' + INK) + rect(170, y + 4, w, 26, r[2]) + t(180 + w, y + 22, human ? scaled(r[1]) : real(r[1]), 'font:700 12px var(--mono);fill:' + INK);
      });
      pic.innerHTML = s + '</svg>';
      note.textContent = human ? 'At human scale, waiting for RAM is a coffee break, an SSD is a weekend, a hard drive is half a year and the internet is a decade. That is why caches, SSDs and fewer round trips matter so much.' : 'Each step down the ladder is roughly 100 to 1,000 times slower. Bars use a log scale: each equal step is ten times longer.';
    }
  });

  /* -------------------------------------------------- 17.2 a task manager */
  reg('task-manager-sim', function (host) {
    var SCEN = {
      'Fans roaring': [['Video Export', 92, 1800, 5, 0, false], ['Chrome', 8, 2400, 1, 0.4, false], ['Antimalware Service', 3, 210, 2, 0, true], ['Music', 1, 180, 0, 0.1, false], ['System', 2, 140, 1, 0, true]],
      'Everything sluggish': [['Chrome (60 tabs)', 14, 7900, 3, 0.2, false], ['Teams', 6, 1300, 1, 0.1, false], ['Photos', 1, 2100, 1, 0, false], ['Memory Compression', 9, 1400, 30, 0, true], ['System', 4, 140, 45, 0, true]],
      'Slow internet at home': [['OneDrive', 3, 160, 12, 38, false], ['Steam (updating)', 4, 420, 60, 52, false], ['Chrome', 6, 1100, 1, 1.2, false], ['System', 1, 140, 2, 0, true]],
      'After start-up': [['Windows Update', 22, 300, 70, 8, true], ['Search Indexer', 10, 120, 35, 0, true], ['Antimalware Service', 18, 250, 25, 0, true], ['Spotify', 2, 220, 1, 0.2, false]]
    };
    var names = Object.keys(SCEN), cur = names[0], key = 1, ended = {}, tbl = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var srt = row();
    var KEYS = [['Name', 0], ['CPU %', 1], ['Memory MB', 2], ['Disk %', 3], ['Network Mbps', 4]];
    var sb = KEYS.map(function (k) { var b = btn('Sort by ' + k[0], function () { key = k[1]; paint(); }); srt.appendChild(b); return b; });
    var NOTES = {
      'Fans roaring': 'One program is using almost all the CPU. That is expected during a video export; if it were something you are not using, that would be the culprit.',
      'Everything sluggish': 'Chrome alone holds nearly 8 GB, and "Memory Compression" plus disk activity show RAM has run out and the OS is swapping. Close tabs or enable sleeping tabs.',
      'Slow internet at home': 'Sort by network: a game update and cloud sync are using most of the bandwidth. Pause them or schedule them for the night.',
      'After start-up': 'System jobs (updates, search indexing, a security scan) are busy after start-up. Do not end them; give them a few minutes to finish.'
    };
    function paint() {
      sb.forEach(function (b, i) { b.classList.toggle('primary', KEYS[i][1] === key); });
      var list = SCEN[cur].filter(function (p) { return !ended[p[0]]; }).slice().sort(function (a, b) { return key === 0 ? a[0].localeCompare(b[0]) : b[key] - a[key]; });
      var h = '<table class="tbl" style="width:100%"><tr><th>Process</th><th>CPU</th><th>Memory</th><th>Disk</th><th>Network</th><th></th></tr>';
      list.forEach(function (p) {
        function cell(v, max, col, txt) { var w = Math.min(100, v / max * 100); return '<td style="background:linear-gradient(90deg,' + col + '55 ' + w + '%,transparent ' + w + '%)">' + txt + '</td>'; }
        h += '<tr><td><b>' + esc(p[0]) + '</b>' + (p[5] ? ' <small style="color:#7c5a33">(system)</small>' : '') + '</td>' + cell(p[1], 100, COLS.cpu, p[1] + '%') + cell(p[2], 8000, COLS.mem, p[2].toLocaleString('en-GB') + ' MB') + cell(p[3], 100, COLS.disk, p[3] + '%') + cell(p[4], 60, COLS.net, p[4] + ' Mbps') + '<td data-n="' + esc(p[0]) + '"></td></tr>';
      });
      tbl.innerHTML = h + '</table>';
      Array.prototype.forEach.call(tbl.querySelectorAll('td[data-n]'), function (td) {
        var n = td.getAttribute('data-n'), p = SCEN[cur].filter(function (x) { return x[0] === n; })[0];
        td.appendChild(btn('End task', function () { if (p[5]) { note.textContent = n + ' is part of the system. Ending it could crash Windows or lose data. Leave it alone.'; return; } ended[n] = true; paint(); note.textContent = n + ' ended. Any unsaved work in it is lost. ' + NOTES[cur]; }));
      });
      var sum = function (k) { return list.reduce(function (s, p) { return s + p[k]; }, 0); };
      SD.stats(stats, [['CPU', Math.min(100, sum(1)) + '%', sum(1) > 85 ? 'bad' : 'ok'], ['Memory', (sum(2) / 1000).toFixed(1) + ' of 16 GB', sum(2) > 13000 ? 'bad' : 'ok'], ['Disk', Math.min(100, sum(3)) + '%', sum(3) > 85 ? 'bad' : 'ok'], ['Network', sum(4).toFixed(1) + ' Mbps', sum(4) > 50 ? 'warn' : 'ok']]);
      note.textContent = NOTES[cur];
    }
    SD.tabs(host, names, function (i) { cur = names[i]; ended = {}; paint(); }, 0);
    host.appendChild(srt); host.appendChild(stats); host.appendChild(tbl); host.appendChild(note);
  });

  /* -------------------------------------------------- 17.2 four live graphs */
  reg('activity-graphs', function (host) {
    var SC = [
      ['Idle', [5, 35, 2, 1]], ['Exporting a video', [95, 45, 20, 0]], ['Too many tabs', [30, 97, 80, 3]], ['Cloud backup running', [10, 40, 60, 85]], ['Gaming', [60, 55, 5, 10]]
    ];
    var sel = 0, hist = [[], [], [], []], rng = DK.rng(11), timer = null, pic = el('div'), note = el('div', { class: 'ww-panel' });
    var NAMES = [['CPU', COLS.cpu], ['Memory', COLS.mem], ['Disk', COLS.disk], ['Network', COLS.net]];
    for (var k = 0; k < 40; k++) tick(true);
    SD.tabs(host, SC.map(function (s) { return s[0]; }), function (i) { sel = i; paint(); }, 0);
    host.appendChild(pic); host.appendChild(note);
    function tick(silent) {
      for (var i = 0; i < 4; i++) {
        var target = SC[sel][1][i], v = Math.max(0, Math.min(100, target + (rng.next() - 0.5) * (i === 1 ? 4 : 18)));
        hist[i].push(v); if (hist[i].length > 40) hist[i].shift();
      }
      if (!silent) paint();
    }
    timer = setInterval(function () { if (!host.isConnected) { clearInterval(timer); return; } tick(); }, 500);
    function paint() {
      var s = svgOpen(640, 230, 'Activity graphs');
      NAMES.forEach(function (n, i) {
        var x0 = 14 + (i % 2) * 312, y0 = 12 + Math.floor(i / 2) * 108, w = 300, h = 96;
        s += rect(x0, y0, w, h, '#efdcbf');
        var pts = hist[i].map(function (v, k) { return (x0 + 6 + k * (w - 12) / 39).toFixed(1) + ',' + (y0 + h - 8 - v / 100 * (h - 30)).toFixed(1); }).join(' ');
        s += '<polyline points="' + pts + '" fill="none" stroke="' + n[1] + '" stroke-width="2.5"/>';
        var last = Math.round(hist[i][hist[i].length - 1]);
        s += t(x0 + 10, y0 + 18, n[0], 'font:700 12px var(--sans);fill:' + n[1]) + t(x0 + w - 10, y0 + 18, last + '%', 'font:700 12px var(--mono);fill:' + (last > 85 ? BAD : INK), 'end');
      });
      pic.innerHTML = s + '</svg>';
      note.textContent = ['Everything calm. Memory sits around a third used: some of that is cache.', 'CPU pinned near 100%: the export is CPU-bound. A faster CPU (or more cores) would help this job.', 'Memory full and the disk busy: the OS is swapping. More RAM or fewer tabs would help.', 'Network and disk busy: the backup is uploading. Web browsing will feel slow until it finishes.', 'CPU busy, memory moderate: GPU usage (not shown here) is usually the limit in games.'][sel];
    }
    paint();
  });

  /* -------------------------------------------------- 17.3 trim the start-up list */
  reg('startup-trimmer', function (host) {
    var APPS = [['Antivirus', 900, 120, true], ['Audio driver helper', 300, 30, true], ['Game launcher', 2600, 450, false], ['Chat app', 1400, 380, false], ['Cloud drive', 1100, 210, false], ['Printer updater', 700, 60, false], ['Music app', 900, 180, false], ['PDF helper', 500, 70, false]];
    var on = APPS.map(function () { return true; }), base = 9000, ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var msg = '';
    var ab = APPS.map(function (a, i) { var b = btn(a[0], function () { if (a[3]) { msg = a[0] + ' is important (security or hardware). Leave it at start-up.'; paint(); return; } msg = ''; on[i] = !on[i]; paint(); }); ctr.appendChild(b); return b; });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function paint() {
      ab.forEach(function (b, i) { b.classList.toggle('primary', on[i]); b.textContent = APPS[i][0] + (on[i] ? ': on' : ': off'); });
      var ms = base, mem = 0, x = 14, s = svgOpen(640, 110, 'Boot timeline');
      s += rect(x, 30, base / 30000 * 610, 34, '#8b8378') + t(x + 8, 52, 'Windows itself', 'font:700 11px var(--sans);fill:#fbf0dc');
      x += base / 30000 * 610;
      APPS.forEach(function (a, i) {
        if (!on[i]) return; ms += a[1]; mem += a[2];
        var w = a[1] / 30000 * 610;
        s += rect(x, 30, w - 1, 34, ['#d9703c', '#d9a53b', '#8a5a9a', '#4f86b8', '#3f9a8f', '#c96f8a', '#6f8f3e', '#b08a5a'][i]);
        x += w;
      });
      s += t(14, 20, 'Power button to usable desktop', 'font:700 11px var(--sans);fill:' + SOFT) + t(14, 90, '0 s', 'font:600 10.5px var(--mono);fill:' + SOFT) + t(624, 90, '30 s', 'font:600 10.5px var(--mono);fill:' + SOFT, 'end');
      pic.innerHTML = s + '</svg>';
      var offCount = on.filter(function (v) { return !v; }).length;
      SD.stats(stats, [['Start-up time', (ms / 1000).toFixed(1) + ' s', ms > 16000 ? 'bad' : ms > 12000 ? 'warn' : 'ok'], ['Memory used all day', mem + ' MB'], ['Disabled', offCount]]);
      note.textContent = msg || (offCount ? 'Disabled apps still work: they just start when you open them, not every time the computer boots.' : 'Every app here starts with the computer and keeps running all day. Switch off the ones you do not need immediately.');
    }
    paint();
  });

  /* -------------------------------------------------- 17.3 tabs and RAM */
  reg('browser-tabs-ram', function (host) {
    var tabs = 20, sleeping = false, exts = 4, ram = 8, pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' }), ctr = row();
    var sb = btn('Sleeping tabs: off', function () { sleeping = !sleeping; paint(); });
    ctr.appendChild(sb);
    [8, 16].forEach(function (g) { ctr.appendChild(btn(g + ' GB RAM', function () { ram = g; paint(); })); });
    host.appendChild(ctr);
    SD.slider(host, { label: 'Open tabs', min: 1, max: 80, value: tabs }, function (v) { tabs = v; paint(); });
    SD.slider(host, { label: 'Extensions', min: 0, max: 20, value: exts }, function (v) { exts = v; paint(); });
    host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function paint() {
      sb.textContent = 'Sleeping tabs: ' + (sleeping ? 'on' : 'off'); sb.classList.toggle('primary', sleeping);
      Array.prototype.forEach.call(ctr.children, function (b, i) { if (i > 0) b.classList.toggle('primary', (i === 1 ? 8 : 16) === ram); });
      var active = sleeping ? Math.min(tabs, 5) : tabs, osMB = 3000, otherMB = 1500;
      var tabMB = active * 120 + (tabs - active) * 15, extMB = exts * 60 * (sleeping ? 1 : 1), browser = 400 + tabMB + extMB;
      var total = ram * 1024, used = osMB + otherMB + browser, swap = Math.max(0, used - total);
      var s = svgOpen(640, 90, 'RAM'), x = 14, W = 612, scale = W / Math.max(total, used);
      [['Windows', osMB, '#8b8378'], ['Other apps', otherMB, '#4f86b8'], ['Browser tabs', tabMB + 400, '#d9703c'], ['Extensions', extMB, '#d9a53b']].forEach(function (p) {
        var w = p[1] * scale; s += rect(x, 24, Math.max(w - 1, 1), 34, p[2]) + (w > 70 ? t(x + 6, 46, p[0], 'font:700 11px var(--sans);fill:#fbf0dc') : ''); x += w;
      });
      s += '<line x1="' + (14 + total * scale) + '" y1="14" x2="' + (14 + total * scale) + '" y2="68" stroke="' + BAD + '" stroke-width="3"/>' + t(14 + total * scale - 4, 82, ram + ' GB of RAM', 'font:700 11px var(--sans);fill:' + BAD, 'end');
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Browser uses', (browser / 1024).toFixed(1) + ' GB'], ['RAM in use', Math.min(100, Math.round(used / total * 100)) + '%', used > total ? 'bad' : used > total * 0.85 ? 'warn' : 'ok'], ['Swapping to disk', swap ? (swap / 1024).toFixed(1) + ' GB' : 'no', swap ? 'bad' : 'ok']]);
      note.textContent = swap ? 'Past the red line, the OS swaps to disk and everything slows down. Close tabs, turn on sleeping tabs, remove extensions, or add RAM.' : sleeping ? 'Sleeping tabs keep only the recent ones in memory; the rest reload when you click them.' : 'Each open tab is like a small program with its own memory.';
    }
    paint();
  });

  /* -------------------------------------------------- 17.4 divide and conquer, in 3D */
  reg('divide-conquer-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 14, lookY: 0.5, height: 320, rotX: 0.5, rotY: -0.3, hint: 'Drag to turn. Click a link to test whether everything up to it works.' });
    var LINKS = [['Browser', C.rose], ['Laptop Wi-Fi', C.plum], ['Router', C.persimmon], ['Provider', C.mustard], ['DNS', C.lake], ['Website', C.teal]];
    var fault = 3, known = { good: -1, bad: LINKS.length - 1 }, tests = 0, meshes = [], picks = [], ctr = row(), stats = el('div'), out = el('div'), log = [];
    var rng = DK.rng(5);
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    function newFault() { fault = Math.floor(rng.next() * LINKS.length); known = { good: -1, bad: LINKS.length - 1 }; tests = 0; log = []; colour(); paint(); }
    ctr.appendChild(btn('Hide a new fault', newFault, true));
    ctr.appendChild(btn('Test the middle for me', function () { var m = Math.floor((known.good + known.bad) / 2); if (known.bad - known.good > 1) test(m === known.good ? m + 1 : m); }));
    if (S) {
      var floor = S.box(15, 0.1, 4, C.oak); floor.position.set(0, -0.05, 0);
      LINKS.forEach(function (l, i) {
        var m = S.box(1.4, 1, 1.4, l[1]); m.position.set(-6.25 + i * 2.5, 0.5, 0); meshes.push(m); picks.push({ mesh: m, id: i });
        S.label(l[0], [-6.25 + i * 2.5, 1.55, 0], 'cf-lab');
        if (i) S.line([[-6.25 + (i - 1) * 2.5 + 0.7, 0.5, 0], [-6.25 + i * 2.5 - 0.7, 0.5, 0]], C.walnut);
      });
      CFV.picker(S, picks, function (id) { test(id); });
    }
    LINKS.forEach(function (l, i) { ctr.appendChild(btn('Test up to ' + l[0], function () { test(i); })); });
    function test(i) {
      if (i <= known.good || i >= known.bad) { log.unshift('Testing ' + LINKS[i][0] + ' tells you nothing new.'); paint(); return; }
      tests++;
      var ok = i < fault;
      if (ok) known.good = i; else known.bad = i;
      log.unshift('Up to ' + LINKS[i][0] + ': ' + (ok ? 'works' : 'fails'));
      log = log.slice(0, 4); colour(); paint();
    }
    function colour() {
      meshes.forEach(function (m, i) {
        var st = i <= known.good ? 'good' : i > known.bad ? 'bad' : 'unknown';
        m.position.y = st === 'unknown' ? 0.5 : 0.3;
        CFV.fade(m, st === 'unknown' ? 1 : 0.35);
      });
    }
    function paint() {
      var found = known.bad - known.good === 1;
      SD.stats(stats, [['Tests run', tests], ['Still suspect', (known.bad - known.good) + (known.bad - known.good === 1 ? ' link' : ' links')], ['Fault', found ? LINKS[known.bad][0] : '?', found ? 'bad' : 'warn']]);
      CFV.card(out, { title: found ? 'Found it: ' + LINKS[known.bad][0] : 'Narrow it down', color: found ? '#c0583a' : '#4f86b8', html: '<small>' + (found ? 'Everything up to ' + (known.good >= 0 ? LINKS[known.good][0] : 'the start') + ' works, and ' + LINKS[known.bad][0] + ' fails. With ' + LINKS.length + ' links, halving needs at most 3 tests.' : 'Nothing loads, so the chain fails somewhere. A test checks whether everything from the browser up to that link works. Testing the middle cuts the suspects in half each time; faded blocks are ruled out.') + '</small>', rows: log.map(function (l, i) { return [i ? 'Earlier' : 'Latest', esc(l)]; }) });
    }
    newFault();
  });

  /* -------------------------------------------------- 17.5 no-internet doctor */
  reg('network-doctor', function (host) {
    var Q = {
      start: ['Does any other website load?', [['No', 'dev'], ['Yes, only one site fails', 'END:site']]],
      dev: ['Does the internet work on another device on the same Wi-Fi?', [['Yes', 'wifi'], ['No, nothing works', 'lights']]],
      wifi: ['Is this device connected to the Wi-Fi network?', [['No', 'END:rejoin'], ['Yes', 'END:device']]],
      lights: ['Are the router\'s internet / WAN lights normal?', [['Yes', 'outage'], ['No (red, orange or off)', 'END:router']]],
      outage: ['Does your provider\'s status page (checked on mobile data) show an outage?', [['Yes', 'END:wait'], ['No', 'END:provider']]]
    };
    var END = {
      site: ['The site itself', 'Check its status page or try later. Clear its cookies if only your browser fails.', '#4f86b8'],
      rejoin: ['This device\'s Wi-Fi connection', 'Turn Wi-Fi off and on, forget the network and join again, check aeroplane mode.', '#8a5a9a'],
      device: ['This device', 'Restart it, turn off any VPN, try another browser. Others are fine, so leave the router alone.', '#c96f8a'],
      router: ['Router or cables', 'Unplug the router for 30 seconds, check the cable from the wall, wait 3 minutes for it to start.', '#d9703c'],
      wait: ['The provider (known outage)', 'Nothing to fix at home. Use mobile data and wait.', '#d9a53b'],
      provider: ['The provider\'s line', 'Restart the router once; if still down, call the provider with what you already checked.', '#6f8f3e']
    };
    var path = ['start'], ans = [], pic = el('div'), opts = row(), out = el('div');
    host.appendChild(pic); host.appendChild(opts); host.appendChild(out);
    function paint() {
      var cur = path[path.length - 1], s = svgOpen(640, 40 + path.length * 34, 'Troubleshooting path');
      path.forEach(function (p, i) {
        var y = 14 + i * 34, isEnd = p.indexOf('END:') === 0, txt = isEnd ? '→ ' + END[p.slice(4)][0] : Q[p][0];
        s += rect(14 + i * 16, y, 600 - i * 16, 28, isEnd ? END[p.slice(4)][2] : i === path.length - 1 ? '#d9703c' : '#b08a5a') + t(24 + i * 16, y + 18, txt + (ans[i] ? '   ' + ans[i] : ''), 'font:700 11.5px var(--sans);fill:#fbf0dc');
      });
      pic.innerHTML = s + '</svg>';
      opts.innerHTML = '';
      if (cur.indexOf('END:') === 0) {
        var e = END[cur.slice(4)];
        CFV.card(out, { title: 'Likely fault: ' + e[0], color: e[2], html: '<small>' + esc(e[1]) + '</small>', rows: [['Questions asked', String(path.length - 1)]] });
        opts.appendChild(btn('Start again', function () { path = ['start']; ans = []; paint(); }, true));
        return;
      }
      out.innerHTML = '<div class="ww-panel">Each answer rules out part of the chain from your device to the website.</div>';
      Q[cur][1].forEach(function (a) { opts.appendChild(btn(a[0], function () { ans[path.length - 1] = '→ ' + a[0]; path.push(a[1]); paint(); })); });
      if (path.length > 1) opts.appendChild(btn('Back', function () { path.pop(); ans.length = path.length - 1; paint(); }));
    }
    paint();
  });

  /* -------------------------------------------------- 17.6 a log explorer */
  reg('log-explorer', function (host) {
    var LOG = [
      ['08:59:58', 'INFO', 'boot', 'System started'], ['09:00:02', 'DEBUG', 'net', 'DHCP lease 192.168.1.23'], ['09:00:03', 'INFO', 'backup', 'Scheduled backup started'],
      ['09:00:04', 'WARN', 'audio', 'Default device changed'], ['09:01:10', 'INFO', 'backup', 'Copied 12,400 files'], ['09:14:03', 'WARN', 'backup', 'Disk 97% full'],
      ['09:14:05', 'ERROR', 'backup', 'Write failed: ENOSPC (no space left on device)'], ['09:14:05', 'INFO', 'backup', 'Retrying in 60 s'], ['09:15:05', 'ERROR', 'backup', 'Write failed: ENOSPC (no space left on device)'],
      ['09:15:06', 'FATAL', 'backup', 'Backup aborted after 2 attempts'], ['09:20:44', 'DEBUG', 'ui', 'Window resized'], ['09:21:00', 'INFO', 'update', 'No updates available']
    ];
    var LV = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'], minLv = 0, q = '', ctr = row(), out = el('div'), note = el('div', { class: 'ww-panel' });
    var inp = el('input', { type: 'text', placeholder: 'Search, e.g. backup', 'aria-label': 'Search the log', style: 'flex:1;min-width:180px;font:13px var(--mono);padding:7px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    var lb = LV.map(function (l, i) { var b = btn(l + '+', function () { minLv = i; paint(); }); ctr.appendChild(b); return b; });
    ctr.appendChild(inp); host.appendChild(ctr); host.appendChild(out); host.appendChild(note);
    inp.addEventListener('input', function () { q = inp.value.toLowerCase(); paint(); });
    var LC = { DEBUG: '#8b8378', INFO: '#4f86b8', WARN: '#d9a53b', ERROR: '#c0583a', FATAL: '#8a2f1e' };
    function paint() {
      lb.forEach(function (b, i) { b.classList.toggle('primary', i === minLv); });
      var firstErr = -1; LOG.forEach(function (l, i) { if (firstErr < 0 && (l[1] === 'ERROR' || l[1] === 'FATAL')) firstErr = i; });
      var shown = LOG.map(function (l, i) { return [l, i]; }).filter(function (x) { return LV.indexOf(x[0][1]) >= minLv && (!q || x[0].join(' ').toLowerCase().indexOf(q) >= 0); });
      out.innerHTML = '<div style="background:#3a2c20;border-radius:10px;padding:8px 10px;font:12px/1.7 var(--mono);color:#f1dfc0">' + (shown.length ? shown.map(function (x) {
        var l = x[0], mark = x[1] === firstErr ? 'background:#5a3a26;border-radius:4px' : x[1] === firstErr - 1 ? 'background:#4a3a20;border-radius:4px' : '';
        return '<div style="padding:0 6px;' + mark + '">' + esc(l[0]) + ' <b style="color:' + LC[l[1]] + ';filter:brightness(1.4)">' + esc((l[1] + '     ').slice(0, 5)) + '</b> ' + esc((l[2] + '       ').slice(0, 7)) + ' ' + esc(l[3]) + (x[1] === firstErr ? '  ← first error' : x[1] === firstErr - 1 ? '  ← the clue' : '') + '</div>';
      }).join('') : '<i>No lines match.</i>') + '</div>';
      note.textContent = 'Showing ' + shown.length + ' of ' + LOG.length + ' lines. The first error is "no space left"; the warning just before it ("Disk 97% full") explains why. The fix is to free disk space, not to re-run the backup.';
    }
    paint();
  });

  /* -------------------------------------------------- 17.6 decode an error */
  reg('error-decoder', function (host) {
    var CODES = [
      ['404', 'HTTP', 'Not found', 'The address is wrong or the page was removed. Check spelling; go to the site\'s home page.', '#4f86b8'],
      ['503', 'HTTP', 'Service unavailable', 'The server is overloaded or down for maintenance. Not your fault: try later, check the status page.', '#4f86b8'],
      ['0x80070005', 'Windows', 'Access denied', 'Missing permission: run the installer as an administrator, or check folder permissions.', '#d9703c'],
      ['0x80070070', 'Windows', 'Not enough disk space', 'Free up space (Storage settings) and retry the update.', '#d9703c'],
      ['ENOENT', 'Unix', 'No such file or directory', 'Wrong path, typo, or the file was moved. Check the exact path.', '#3f9a8f'],
      ['EACCES', 'Unix', 'Permission denied', 'Your user cannot read or write it. Check owner and permissions (Chapter 10).', '#3f9a8f'],
      ['ENOSPC', 'Unix', 'No space left on device', 'The disk is full. Delete or move files.', '#3f9a8f'],
      ['127', 'Exit code', 'Command not found', 'The program is not installed or there is a typo in its name.', '#8a5a9a'],
      ['0', 'Exit code', 'Success', 'Not an error at all: the program finished normally.', '#6f8f3e']
    ];
    var inp = el('input', { type: 'text', value: '0x80070005', 'aria-label': 'Error code', style: 'flex:1;min-width:180px;font:14px var(--mono);padding:8px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    var r1 = row(), ex = row(), out = el('div');
    r1.appendChild(inp); host.appendChild(r1);
    CODES.forEach(function (c) { ex.appendChild(btn(c[0], function () { inp.value = c[0]; paint(); })); });
    host.appendChild(ex); host.appendChild(out);
    inp.addEventListener('input', paint);
    function paint() {
      var v = inp.value.trim().toUpperCase().replace(/^0X/, '0x'), c = CODES.filter(function (x) { return x[0].toUpperCase() === v.toUpperCase(); })[0];
      if (!c) {
        var hint = /^0x8007/i.test(v) ? 'A Windows code. The last four hex digits are the underlying error number; search the full code with "Windows".' : /^[45]\d\d$/.test(v) ? (v[0] === '4' ? '4xx: something about your request (address, login, permission).' : '5xx: the server failed. Try later.') : /^E[A-Z]+$/.test(v) ? 'A Unix error name: E + a short abbreviation. Search it with the program name.' : /^\d+$/.test(v) ? 'An exit code: 0 means success, anything else is a failure whose meaning depends on the program.' : 'Not in this list. Search the exact text in quotes with the app and OS name.';
        CFV.card(out, { title: 'Unknown code', color: '#b08a5a', html: '<small>' + esc(hint) + '</small>' });
        return;
      }
      CFV.card(out, { title: c[0] + ': ' + c[2], color: c[4], html: '<small>' + esc(c[3]) + '</small>', rows: [['Kind', esc(c[1])], ['Search for', '<code>"' + esc(c[0]) + '"</code> plus the app and OS']] });
    }
    paint();
  });
})();

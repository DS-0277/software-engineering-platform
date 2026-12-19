/*
 * Computer Fundamentals course, chapter 7 widgets (Storage).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function bar(label, frac, col, text) {
    return '<div class="cf-bar"><span>' + label + '</span><div class="track"><div class="fill" style="width:' + Math.max(0, Math.min(100, frac * 100)).toFixed(1) + '%;background:' + col + '"></div></div><b>' + text + '</b></div>';
  }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }
  var COLS = ['#d9703c', '#3f9a8f', '#c96f8a', '#d9a53b', '#4f86b8', '#6f8f3e', '#8a5a9a', '#b08a5a'];

  /* -------------------------------------------------- 7.1 a hard disk reading data */
  reg('hdd-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 12.5, lookY: -0.4, height: 330, rotX: 0.85, rotY: -0.2, hint: 'Drag to turn. Pick a job and press Read.' });
    var tabs = el('div'), ctr = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.insertBefore(tabs, host.firstChild); host.appendChild(ctr); host.appendChild(stats); host.appendChild(note);
    var mode = 0, busy = false, real = 0, readKB = 0, done = 0, total = 0;
    var R_MIN = 0.9, R_MAX = 2.85, OMEGA = Math.PI * 2 * 0.4, MS_PER_REV = 60000 / 7200;
    var platter, arm, head, markers = [], psi = 0, spinning = true, armA = 0;
    var PX = 4.4, PZ = -2.6, L = Math.sqrt(PX * PX + PZ * PZ), A_C = Math.atan2(-PZ, -PX);
    function angleFor(r) { return A_C + 2 * Math.asin(r / (2 * L)); }
    function headPos() { return [PX + L * Math.cos(armA), PZ + L * Math.sin(armA)]; }
    function headR() { var h = headPos(); return Math.sqrt(h[0] * h[0] + h[1] * h[1]); }
    function build() {
      if (!S) return;
      S.clear(); markers = [];
      var T = S.THREE;
      var base = S.box(9.6, 0.4, 7.6, 0x8b8378); base.position.set(0.6, -0.45, -0.6);
      platter = new T.Group(); S.root.add(platter);
      var disc = CFV.cyl(S, 3.1, 0.1, 0x9c8a74, 64); S.root.remove(disc); platter.add(disc);
      for (var k = 0; k < 6; k++) {
        var rr = R_MIN + k * (R_MAX - R_MIN) / 5;
        var ring = new T.Mesh(new T.RingGeometry(rr - 0.012, rr + 0.012, 96), new T.MeshBasicMaterial({ color: 0x5e4c3a, side: T.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.056; platter.add(ring);
      }
      var hub = CFV.cyl(S, 0.55, 0.3, 0x6b5a48); hub.position.y = 0.1;
      var pivot = CFV.cyl(S, 0.45, 0.7, C.walnut); pivot.position.set(PX, 0.2, PZ);
      arm = new T.Group(); arm.position.set(PX, 0.32, PZ); S.root.add(arm);
      var beam = S.box(L, 0.08, 0.32, C.teal); S.root.remove(beam); beam.position.x = L / 2; arm.add(beam);
      head = S.box(0.3, 0.12, 0.22, C.persimmon); S.root.remove(head); head.position.set(L, -0.2, 0); arm.add(head);
      var rng = DK.rng(7);
      if (mode === 0) {
        for (var i = 0; i < 8; i++) addMarker(R_MIN + Math.floor(rng.next() * 6) * (R_MAX - R_MIN) / 5, rng.next() * Math.PI * 2, 1);
      } else {
        var r0 = R_MIN + 3 * (R_MAX - R_MIN) / 5;
        for (var j = 0; j < 12; j++) addMarker(r0, 1.2 + j * 0.13, 0.7);
      }
      armA = angleFor(R_MAX + 0.15); setArm();
      var l1 = S.label('platter (7,200 rpm)', [0, 0, 0], 'cf-lab'); l1.follow = disc; l1.offset = new T.Vector3(-2.2, 0.4, 2.4);
      var l2 = S.label('read/write head', [0, 0, 0], 'cf-lab'); l2.follow = head; l2.offset = new T.Vector3(0, 0.75, 0);
      var l3 = S.label('actuator arm', [PX, 1.2, PZ], 'cf-lab');
      total = markers.length; done = 0; real = 0; readKB = 0; paint('');
    }
    function addMarker(r, th, w) {
      var m = S.box(0.22 * w + 0.06, 0.06, 0.22, mode === 0 ? C.persimmon : C.lake); S.root.remove(m);
      m.position.set(r * Math.cos(th), 0.07, r * Math.sin(th)); m.rotation.y = -th;
      platter.add(m); markers.push({ m: m, r: r, th: th });
    }
    function setArm() { arm.rotation.y = -armA; }
    if (S) S.onFrame(function () {
      var now = performance.now(), dt = Math.min(0.05, (now - (S._t || now)) / 1000); S._t = now;
      if (spinning) { psi += OMEGA * dt; }
      if (platter) platter.rotation.y = psi;
    });
    function seek(r) {
      var a0 = armA, a1 = angleFor(r), dr = Math.abs(r - headR()) / (R_MAX - R_MIN);
      real += 1 + 8 * dr;
      return S.tween(250 + 900 * dr, function (t) { armA = a0 + (a1 - a0) * t; setArm(); });
    }
    function spinTo(th, extraMs, noCount) {
      var h = headPos(), phi = Math.atan2(h[1], h[0]);
      var rem = ((th - psi - phi) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2);
      real += (noCount ? 0 : rem / (Math.PI * 2) * MS_PER_REV) + (extraMs || 0);
      spinning = false;
      var p0 = psi;
      return S.tween(Math.max(60, rem / OMEGA * 1000), function (t) { psi = p0 + rem * t; }).then(function () { spinning = true; });
    }
    function lit(mk) { mk.m.material.color.setHex(C.moss); mk.m.position.y = 0.1; done++; }
    function run() {
      if (!S || busy) return;
      build(); busy = true;
      var chain = Promise.resolve();
      if (mode === 0) {
        markers.forEach(function (mk) {
          chain = chain.then(function () { return seek(mk.r); }).then(function () { return spinTo(mk.th, 0.02); }).then(function () { lit(mk); readKB += 4; paint(); });
        });
      } else {
        chain = chain.then(function () { return seek(markers[0].r); }).then(function () { return spinTo(markers[0].th); });
        markers.forEach(function (mk, i) {
          chain = chain.then(function () {
            if (i === 0) { lit(mk); readKB += 1024 / 12; real += 5 / 12; paint(); return; }
            return spinTo(mk.th, 5 / 12, true).then(function () { lit(mk); readKB += 1024 / 12; paint(); });
          });
        });
      }
      chain.then(function () { busy = false; paint(mode === 0 ? 'Eight tiny 4 KB files scattered over the disk: almost all the time went on moving the arm and waiting for the platter to turn. That is why hard disks feel slow at booting and opening apps.' : 'One 1 MB file stored in a continuous run on one track: one seek, one wait, then the data streams off as the platter turns. Hard disks are good at this.'); });
    }
    function paint(msg) {
      var mbps = real > 0 ? readKB / 1024 / (real / 1000) : 0;
      SD.stats(stats, [['Pieces read', done + ' / ' + total], ['Real time on a 7,200 rpm disk', real.toFixed(1) + ' ms'], ['Data read', readKB >= 1024 ? (readKB / 1024).toFixed(1) + ' MB' : Math.round(readKB) + ' KB'], ['Speed', mbps.toFixed(mbps < 10 ? 2 : 0) + ' MB/s', mbps < 10 ? 'bad' : 'good']]);
      if (msg !== undefined) note.innerHTML = msg || 'The animation is slowed down a lot: the real platter turns 120 times a second. The real time is counted in the strip above.';
    }
    ctr.appendChild(btn('▶ Read', run, true));
    ctr.appendChild(btn('Reset', function () { if (!busy) build(); }));
    SD.tabs(tabs, ['Random: 8 small files', 'Sequential: 1 big file'], function (i) { if (busy) return; mode = i; build(); });
    if (!S) paint('');
  });

  /* -------------------------------------------------- 7.1 inside an SSD */
  reg('ssd-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 8.5, lookY: 0, height: 300, rotX: 0.75, rotY: -0.3, hint: 'Drag to turn. Click a part.' });
    var tabs = el('div'), info = el('div');
    host.insertBefore(tabs, host.firstChild); host.appendChild(info);
    var KINDS = [
      { name: 'M.2 NVMe SSD', note: 'A stick 22 mm wide and 80 mm long ("2280") that screws flat onto the motherboard and talks NVMe over four PCIe lanes. No cables.' },
      { name: '2.5-inch SATA SSD', note: 'The same kind of parts in a case the size of a laptop hard disk, connected by SATA data and power cables. Capped at about 550 MB/s by SATA.' }
    ];
    var PARTS = {
      ctrl: ['Controller', C.persimmon, 'A small processor that runs the SSD\'s own software: the flash translation layer (mapping addresses to pages), wear levelling, garbage collection and error correction. It reads from all NAND chips in parallel.'],
      nand: ['NAND flash packages', C.walnut, 'Each package stacks several flash dies, each holding hundreds of layers of cells. This is where your data lives.'],
      dram: ['DRAM cache', C.lake, 'Holds the map of where every block lives, so lookups are fast. Cheaper "DRAM-less" drives keep the map in flash or borrow some of your RAM (HMB).'],
      conn: ['Connector', C.brass, 'M.2 with an "M key" notch carries four PCIe lanes. A SATA drive has separate data and power connectors.'],
      pcb: ['Circuit board', C.board, 'Wires everything together.'],
      shell: ['Case', C.slate, 'Protects the board and fits standard 2.5-inch drive bays.']
    };
    var picks = [];
    function build(k) {
      if (!S) return;
      S.clear(); picks.length = 0;
      var add = function (o, id) { picks.push({ obj: o, id: id }); return o; };
      S.setDistance(k === 0 ? 8.5 : 11.5);
      if (k === 0) {
        add(S.box(8, 0.1, 2.2, C.board), 'pcb');
        var con = add(S.box(0.5, 0.11, 1.9, C.brass), 'conn'); con.position.set(-3.75, 0.01, 0);
        var notch = S.box(0.52, 0.13, 0.12, 0x3d3226); notch.position.set(-3.75, 0.01, 0.55);
        var ctrl = add(S.box(1.2, 0.18, 1.2, C.persimmon), 'ctrl'); ctrl.position.set(-2.2, 0.14, 0);
        var dram = add(S.box(0.9, 0.14, 0.7, C.lake), 'dram'); dram.position.set(-0.8, 0.12, 0.4);
        [0.9, 2.8].forEach(function (x) { var n = add(S.box(1.5, 0.2, 1.6, C.walnut), 'nand'); n.position.set(x, 0.15, 0); });
        var screw = CFV.cyl(S, 0.22, 0.14, 0xb9a88f); screw.position.set(3.85, 0.05, 0);
        S.label('controller', [-2.2, 0.9, 0], 'cf-lab'); S.label('NAND flash', [1.85, 0.9, 0], 'cf-lab'); S.label('DRAM', [-0.8, 0.8, 0.8], 'cf-lab'); S.label('M.2 connector', [-3.75, 0.7, -1.2], 'cf-lab');
      } else {
        var shell = add(S.box(7, 0.7, 5, C.slate, 0.35), 'shell'); shell.position.y = 0.35;
        CFV.edges(S, 7, 0.7, 5, 0x6b5a48, 0.8).position.y = 0.35;
        var pcb = add(S.box(5.6, 0.08, 4, C.board), 'pcb'); pcb.position.set(-0.4, 0.15, 0);
        var c2 = add(S.box(1.1, 0.16, 1.1, C.persimmon), 'ctrl'); c2.position.set(-2, 0.27, -0.8);
        var d2 = add(S.box(0.8, 0.12, 0.6, C.lake), 'dram'); d2.position.set(-2, 0.25, 0.9);
        [[0.2, -1], [0.2, 1], [1.9, -1], [1.9, 1]].forEach(function (p) { var n = add(S.box(1.3, 0.18, 1.3, C.walnut), 'nand'); n.position.set(p[0], 0.28, p[1]); });
        var sata = add(S.box(0.4, 0.3, 1.2, C.brass), 'conn'); sata.position.set(-3.4, 0.35, -1.1);
        var pwr = add(S.box(0.4, 0.3, 1.6, C.brass), 'conn'); pwr.position.set(-3.4, 0.35, 0.9);
        S.label('SATA data', [-3.9, 1, -1.1], 'cf-lab'); S.label('SATA power', [-3.9, 1, 0.9], 'cf-lab'); S.label('NAND flash', [1, 1.1, 0], 'cf-lab');
      }
      info.innerHTML = '<div class="ww-panel">' + KINDS[k].note + ' <small>Click a part for details.</small></div>';
    }
    if (S) CFV.picker(S, picks, function (id) { var p = PARTS[id]; CFV.card(info, { title: p[0], color: CFV.hex(p[1]), html: '<small>' + p[2] + '</small>' }); });
    SD.tabs(tabs, KINDS.map(function (k) { return k.name; }), build);
    if (!S) info.innerHTML = '<div class="ww-panel">' + KINDS[0].note + '</div>';
  });

  /* -------------------------------------------------- 7.2 voltage levels in a flash cell */
  reg('cell-levels', function (host) {
    var TYPES = [
      ['SLC', 1, 100000, '#6f8f3e', 'fastest and toughest; used for caches and industrial drives'],
      ['MLC', 2, 10000, '#3f9a8f', 'now rare outside professional drives'],
      ['TLC', 3, 3000, '#4f86b8', 'the normal choice in today\'s laptops and phones'],
      ['QLC', 4, 1000, '#8a5a9a', 'cheapest per GB; big, slower drives for reading more than writing']
    ];
    var t = 2, wear = 0.2;
    var tabs = el('div'), sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function erfc(x) { var z = Math.abs(x), tt = 1 / (1 + 0.5 * z), r = tt * Math.exp(-z * z - 1.26551223 + tt * (1.00002368 + tt * (0.37409196 + tt * (0.09678418 + tt * (-0.18628806 + tt * (0.27886807 + tt * (-1.13520398 + tt * (1.48851587 + tt * (-0.82215223 + tt * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
    function paint() {
      var T = TYPES[t], n = Math.pow(2, T[1]), W = 600, x0 = 20, span = W / n, sigma = span * (0.07 + 0.11 * wear);
      var s = svgOpen(640, 210, 'Voltage levels in a ' + T[0] + ' cell');
      s += '<line x1="20" x2="620" y1="170" y2="170" stroke="#6b4423" stroke-width="1.5"/><text x="620" y="190" text-anchor="end" style="font:600 11px var(--sans);fill:#6b4423">charge stored in the cell (threshold voltage) →</text>';
      for (var i = 0; i < n; i++) {
        var cx = x0 + span * (i + 0.5), d = 'M' + (cx - 4 * sigma) + ' 170';
        for (var k = -40; k <= 40; k++) { var x = cx + k / 10 * sigma; d += ' L' + x.toFixed(1) + ' ' + (170 - 120 * Math.exp(-(k / 10) * (k / 10) / 2)).toFixed(1); }
        s += '<path d="' + d + ' Z" fill="' + COLS[i % COLS.length] + '" opacity="0.7"/>';
        var bits = i.toString(2).padStart(T[1], '0');
        if (n <= 8 || i % 1 === 0) s += '<text x="' + cx.toFixed(1) + '" y="40" text-anchor="middle" style="font:700 ' + (n > 8 ? 10 : 13) + 'px var(--mono);fill:#3b2a1a">' + bits + '</text>';
        if (i > 0) { var bx = x0 + span * i; s += '<line x1="' + bx + '" x2="' + bx + '" y1="48" y2="170" stroke="#3b2a1a" stroke-dasharray="3 4" opacity="0.6"/>'; }
      }
      pic.innerHTML = s + '</svg>';
      var p = erfc(span / 2 / sigma / Math.SQRT2), ppm = p * 1e6 * (n - 1) / n * 2;
      SD.stats(stats, [['Bits per cell', T[1]], ['Levels to tell apart', n], ['Rated endurance', T[2].toLocaleString('en-US') + ' writes per cell'], ['Writes used so far', Math.round(T[2] * wear).toLocaleString('en-US')], ['Raw read errors', ppm < 1 ? 'under 1 per million' : Math.round(ppm).toLocaleString() + ' per million', ppm < 100 ? 'good' : ppm < 3000 ? 'amber' : 'bad']]);
      note.innerHTML = '<b>' + T[0] + '</b>: ' + T[4] + '. Each hump is the spread of charges among cells storing that bit pattern; dashed lines are where the controller decides between them. More bits per cell means narrower gaps, so wear (which widens the humps) causes errors sooner. Error-correcting codes fix a few errors in each page; when there are too many, the block is retired.';
    }
    SD.slider(sl, { label: 'Wear (share of rated life used)', min: 0, max: 1, step: 0.05, value: wear, fmt: function (v) { return Math.round(v * 100) + '%'; } }, function (v) { wear = v; paint(); });
    SD.tabs(tabs, TYPES.map(function (x) { return x[0] + ' (' + x[1] + ' bit' + (x[1] > 1 ? 's' : '') + ')'; }), function (i) { t = i; paint(); }, 2);
  });

  /* -------------------------------------------------- 7.2 pages, blocks, garbage collection and TRIM */
  reg('flash-blocks', function (host) {
    var NB = 6, NP = 8, trim = true;
    var blocks, map, files, nextFile, nextLba, active, hostW, flashW, erases, log;
    function reset() {
      blocks = []; for (var b = 0; b < NB; b++) { var row = []; for (var p = 0; p < NP; p++) row.push({ st: 'free' }); blocks.push(row); }
      map = {}; files = []; nextFile = 0; nextLba = 0; active = 0; hostW = 0; flashW = 0; erases = new Array(NB).fill(0); log = 'An empty drive: 6 blocks of 8 pages. Write some files.';
    }
    var row1 = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), tabs = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(row1); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function freeCount() { var n = 0; blocks.forEach(function (r) { r.forEach(function (c) { if (c.st === 'free') n++; }); }); return n; }
    function findFree() {
      for (var k = 0; k < NB; k++) {
        var b = (active + k) % NB;
        for (var p = 0; p < NP; p++) if (blocks[b][p].st === 'free') { active = b; return [b, p]; }
      }
      return null;
    }
    function gc(quiet) {
      var best = -1, most = 0;
      blocks.forEach(function (r, b) { var st = r.filter(function (c) { return c.st !== 'valid'; }).length; var stale = r.filter(function (c) { return c.st === 'stale'; }).length; if (stale > 0 && st > most && b !== active) { most = st; best = b; } });
      if (best < 0) blocks.forEach(function (r, b) { var stale = r.filter(function (c) { return c.st === 'stale'; }).length; if (stale > most) { most = stale; best = b; } });
      if (best < 0) { if (!quiet) log = 'Nothing to clean: no stale pages.'; return false; }
      var moving = [];
      blocks[best].forEach(function (c) { if (c.st === 'valid') moving.push(c); });
      blocks[best] = blocks[best].map(function () { return { st: 'free' }; }); erases[best]++;
      if (active === best) active = (best + 1) % NB;
      moving.forEach(function (c) { var f = findFree(); blocks[f[0]][f[1]] = c; map[c.lba] = f; flashW++; });
      log = 'Garbage collection: copied ' + moving.length + ' still-valid page' + (moving.length === 1 ? '' : 's') + ' out of block ' + (best + 1) + ', then erased the whole block. Those copies are extra writes the computer never asked for.';
      return true;
    }
    function writeLba(lba, file) {
      if (freeCount() < 2) gc(true);
      var old = map[lba]; if (old) blocks[old[0]][old[1]].st = 'stale';
      var f = findFree(); if (!f) { log = 'The drive is full.'; return false; }
      blocks[f[0]][f[1]] = { st: 'valid', lba: lba, file: file }; map[lba] = f; hostW++; flashW++;
      return true;
    }
    function newFile() {
      var id = nextFile++, lbas = [];
      for (var i = 0; i < 4; i++) lbas.push(nextLba++);
      files.push({ id: id, lbas: lbas, live: true });
      lbas.forEach(function (l) { writeLba(l, id); });
      log = 'Wrote file ' + String.fromCharCode(65 + id % 26) + ' (4 pages) into free pages.';
    }
    function edit() {
      var live = files.filter(function (f) { return f.live; }); if (!live.length) { log = 'No files to edit.'; return; }
      var f = live[live.length - 1];
      f.lbas.slice(0, 2).forEach(function (l) { writeLba(l, f.id); });
      log = 'Edited 2 pages of file ' + String.fromCharCode(65 + f.id % 26) + '. Flash cannot overwrite in place, so the new versions went into free pages and the old ones became stale (striped).';
    }
    function del() {
      var live = files.filter(function (f) { return f.live; }); if (!live.length) { log = 'No files to delete.'; return; }
      var f = live[0]; f.live = false;
      if (trim) { f.lbas.forEach(function (l) { var m = map[l]; if (m) blocks[m[0]][m[1]].st = 'stale'; delete map[l]; }); log = 'Deleted file ' + String.fromCharCode(65 + f.id % 26) + '. TRIM told the drive, so its pages are now stale and will not be copied during cleaning.'; }
      else { f.lbas.forEach(function (l) { var m = map[l]; if (m) blocks[m[0]][m[1]].ghost = true; }); log = 'Deleted file ' + String.fromCharCode(65 + f.id % 26) + ' in the file system, but without TRIM the drive does not know: it still treats those pages as valid and will keep copying them.'; }
    }
    function paint() {
      var s = svgOpen(640, 268, 'Flash blocks and pages');
      for (var b = 0; b < NB; b++) {
        var x = 18 + b * 102;
        s += '<rect x="' + x + '" y="24" width="92" height="196" rx="8" fill="#ecdcc0" stroke="' + (b === active ? '#d9703c' : '#cdb48c') + '" stroke-width="' + (b === active ? 2.5 : 1.5) + '"/>';
        s += '<text x="' + (x + 46) + '" y="17" text-anchor="middle" style="font:700 11.5px var(--sans);fill:#6b4423">block ' + (b + 1) + '</text><text x="' + (x + 46) + '" y="234" text-anchor="middle" style="font:600 10.5px var(--sans);fill:#7c5a33">erased ' + erases[b] + '×</text>';
        for (var p = 0; p < NP; p++) {
          var c = blocks[b][p], y = 30 + p * 23.5, fill = '#f3e8d4', extra = '';
          if (c.st === 'valid') fill = c.ghost ? '#a59886' : COLS[c.file % COLS.length];
          if (c.st === 'stale') { fill = '#d8c6a6'; extra = '<line x1="' + (x + 8) + '" x2="' + (x + 84) + '" y1="' + (y + 18) + '" y2="' + (y + 2) + '" stroke="#9c7b55" stroke-width="1.5"/>'; }
          s += '<rect x="' + (x + 6) + '" y="' + y + '" width="80" height="20" rx="4" fill="' + fill + '" stroke="#cdb48c"/>' + extra;
          if (c.st === 'valid') s += '<text x="' + (x + 46) + '" y="' + (y + 14) + '" text-anchor="middle" style="font:700 11px var(--mono);fill:#fbf3e4">' + String.fromCharCode(65 + c.file % 26) + (c.ghost ? ' (gone?)' : '') + '</text>';
        }
      }
      s += '<g style="font:600 11px var(--sans);fill:#3b2a1a"><rect x="20" y="246" width="12" height="12" rx="2" fill="#3f9a8f"/><text x="38" y="256">valid data</text><rect x="120" y="246" width="12" height="12" rx="2" fill="#d8c6a6"/><text x="138" y="256">stale (old version)</text><rect x="260" y="246" width="12" height="12" rx="2" fill="#f3e8d4" stroke="#cdb48c"/><text x="278" y="256">free (erased)</text><rect x="380" y="246" width="12" height="12" rx="2" fill="#a59886"/><text x="398" y="256">deleted, but the drive was not told</text></g>';
      pic.innerHTML = s + '</svg>';
      var wa = hostW ? flashW / hostW : 1;
      SD.stats(stats, [['Pages the computer wrote', hostW], ['Pages written to flash', flashW], ['Write amplification', wa.toFixed(2) + '×', wa < 1.2 ? 'good' : wa < 1.6 ? 'amber' : 'bad'], ['Free pages', freeCount() + ' / ' + NB * NP]]);
      note.innerHTML = log;
    }
    function act(fn) { return function () { fn(); paint(); }; }
    row1.appendChild(btn('Write a new file', act(newFile), true));
    row1.appendChild(btn('Edit the newest file', act(edit)));
    row1.appendChild(btn('Delete the oldest file', act(del)));
    row1.appendChild(btn('Garbage collect', act(function () { gc(false); })));
    row1.appendChild(btn('Reset', act(reset)));
    function start() { reset(); newFile(); newFile(); newFile(); edit(); log = 'Three files written, then the newest one edited: its old pages are now stale. Try more edits, then garbage collect.'; }
    reset();
    SD.tabs(tabs, ['TRIM on', 'TRIM off'], function (i) { trim = i === 0; start(); paint(); });
  });

  /* -------------------------------------------------- 7.3 the same jobs on five drives */
  reg('drive-compare', function (host) {
    var D = [
      ['Hard disk (7,200 rpm)', 180, 12, '#8a5a9a'],
      ['SATA SSD', 550, 0.1, '#4f86b8'],
      ['NVMe SSD, PCIe 3.0', 3500, 0.07, '#3f9a8f'],
      ['NVMe SSD, PCIe 4.0', 7000, 0.06, '#6f8f3e'],
      ['NVMe SSD, PCIe 5.0', 12000, 0.05, '#d9703c']
    ];
    var JOBS = [
      ['Copy a 10 GB film', 'One big sequential read: the sequential speed on the box decides it. Here the newest drives really are 60 times faster than a hard disk.', function (d) { return 10000 / d[1]; }],
      ['Open a big app (5,000 small files)', 'Thousands of small random reads: latency decides it. All SSDs are close, and the hard disk is in another world.', function (d) { return 5000 * (d[2] / 1000 + 0.064 / d[1]); }],
      ['Start the computer', 'A mix of about 1.5 GB of larger reads and 20,000 small ones. Going from a hard disk to any SSD is the big jump; between SSDs it hardly matters.', function (d) { return 1500 / d[1] + 20000 * d[2] / 1000; }]
    ];
    var job = 0, raf = 0;
    var tabs = el('div'), ctr = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), out = el('div', { class: 'ww-panel' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ctr); host.appendChild(out); host.appendChild(note);
    function fmt(s) { return s >= 60 ? Math.floor(s / 60) + ' min ' + Math.round(s % 60) + ' s' : s >= 10 ? s.toFixed(0) + ' s' : s >= 1 ? s.toFixed(1) + ' s' : s.toFixed(2) + ' s'; }
    function draw(f) {
      var times = D.map(JOBS[job][2]), max = Math.max.apply(null, times);
      out.innerHTML = D.map(function (d, i) {
        var frac = Math.min(1, f * max / times[i]);
        return bar(d[0], frac, d[3], frac >= 1 ? fmt(times[i]) : f > 0 ? '…' : '–');
      }).join('');
      note.innerHTML = JOBS[job][1] + ' <small>The race is sped up so the slowest drive takes 5 seconds; real times are shown at the end of each bar.</small>';
    }
    function run() {
      cancelAnimationFrame(raf);
      var t0 = performance.now();
      (function step(now) { var f = Math.min(1, (now - t0) / 5000); draw(f); if (f < 1 && host.isConnected) raf = requestAnimationFrame(step); })(t0);
    }
    ctr.appendChild(btn('▶ Race', run, true));
    SD.tabs(tabs, JOBS.map(function (j) { return j[0]; }), function (i) { job = i; cancelAnimationFrame(raf); draw(0); });
  });

  /* -------------------------------------------------- 7.3 block size, queue depth and IOPS */
  reg('iops-lab', function (host) {
    var D = [
      { name: 'Hard disk', lat: 8.5, par: 1.6, seq: 190, cap: 250, col: '#8a5a9a' },
      { name: 'SATA SSD', lat: 0.09, par: 8, seq: 550, cap: 98000, col: '#4f86b8' },
      { name: 'NVMe SSD (PCIe 4.0)', lat: 0.06, par: 64, seq: 7000, cap: 1000000, col: '#3f9a8f' }
    ];
    var SIZES = [4, 8, 16, 32, 64, 128, 256, 512, 1024], QD = [1, 2, 4, 8, 16, 32, 64];
    var d = 2, bi = 0, qi = 0;
    var tabs = el('div'), s1 = el('div'), s2 = el('div'), stats = el('div'), chart = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(s1); host.appendChild(s2); host.appendChild(stats); host.appendChild(chart); host.appendChild(note);
    function perf(dv, kb, qd) {
      var service = dv.lat + kb / 1024 / dv.seq * 1000;
      var eff = dv.par === 1.6 ? 1 + 0.6 * (1 - 1 / qd) : Math.min(qd, dv.par);
      var iops = Math.min(dv.cap, eff / service * 1000);
      var mbps = Math.min(dv.seq, iops * kb / 1024);
      iops = mbps * 1024 / kb;
      var latency = qd / iops * 1000;
      return { iops: iops, mbps: mbps, lat: latency };
    }
    function paint() {
      var dv = D[d], kb = SIZES[bi], qd = QD[qi], r = perf(dv, kb, qd);
      SD.stats(stats, [['IOPS', SD.fmt(Math.round(r.iops)), r.iops > 50000 ? 'good' : r.iops < 1000 ? 'bad' : 'amber'], ['Throughput', r.mbps >= 1000 ? (r.mbps / 1000).toFixed(2) + ' GB/s' : r.mbps.toFixed(r.mbps < 10 ? 1 : 0) + ' MB/s'], ['Latency per request', r.lat >= 1 ? r.lat.toFixed(1) + ' ms' : Math.round(r.lat * 1000) + ' µs']]);
      var series = D.map(function (x) { return { pts: SIZES.map(function (k, i) { return [i, perf(x, k, qd).mbps / 1000]; }), color: x.col, label: x === dv || x === D[2] ? x.name : '', dash: x === dv ? null : '5 4' }; });
      chart.innerHTML = SD.chart({ w: 640, h: 240, xmin: 0, xmax: SIZES.length - 1, ymax: 7.5, xticks: SIZES.map(function (k, i) { return i; }), yticks: [0, 1.5, 3, 4.5, 6, 7.5], xfmt: function (i) { var k = SIZES[i]; return k >= 1024 ? '1 MB' : k + ' KB'; }, yfmt: function (v) { return v + ''; }, xlabel: 'block size (queue depth ' + qd + ')', ylabel: 'GB/s', series: series, marks: [{ x: bi, color: dv.col }], label: 'Throughput against block size' });
      note.innerHTML = kb <= 8 && qd === 1 ? 'Small blocks, one request at a time: the everyday "random 4K, queue depth 1" case. Even the fastest SSD manages only a small fraction of its headline speed here, because each request waits for the full latency.' :
        kb >= 256 && qd >= 8 ? 'Big blocks and many requests in flight: this is how the headline sequential speed on the box is measured.' :
        'Bigger blocks move more data per request; a deeper queue lets an SSD work on many requests at once across its flash chips. A hard disk has one head, so a deeper queue barely helps it.';
    }
    SD.slider(s1, { label: 'Block size', min: 0, max: SIZES.length - 1, step: 1, value: bi, fmt: function (i) { var k = SIZES[i]; return k >= 1024 ? '1 MB' : k + ' KB'; } }, function (v) { bi = v; paint(); });
    SD.slider(s2, { label: 'Queue depth (requests in flight)', min: 0, max: QD.length - 1, step: 1, value: qi, fmt: function (i) { return QD[i]; } }, function (v) { qi = v; paint(); });
    SD.tabs(tabs, D.map(function (x) { return x.name; }), function (i) { d = i; paint(); }, 2);
  });

  /* -------------------------------------------------- 7.4 blocks, files and fragmentation */
  reg('fs-blocks', function (host) {
    var N = 48, disk, files, next, hdd = true, log;
    function reset() {
      disk = new Array(N).fill(null); files = []; next = 0;
      [5, 4, 6, 3].forEach(function (n) { save(n); });
      log = 'Four files saved one after another: each sits in one continuous run of blocks.';
    }
    var tabs = el('div'), row = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), pic = el('div'), table = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(row); host.appendChild(pic); host.appendChild(stats); host.appendChild(table); host.appendChild(note);
    function name(id) { return String.fromCharCode(65 + id % 26); }
    function freeBlocks() { var f = []; disk.forEach(function (c, i) { if (c === null) f.push(i); }); return f; }
    function save(n) {
      var free = freeBlocks(); if (free.length < n) { log = 'Not enough free space.'; return; }
      var id = next++, f = { id: id, blocks: free.slice(0, n) };
      f.blocks.forEach(function (b) { disk[b] = id; }); files.push(f);
      log = 'Saved file ' + name(id) + ' (' + n + ' blocks) into the first free blocks.';
    }
    function extents(f) {
      var out = [], s = f.blocks[0], p = s;
      for (var i = 1; i <= f.blocks.length; i++) { var b = f.blocks[i]; if (b !== p + 1) { out.push(s === p ? '' + s : s + '–' + p); s = b; } p = b; }
      return out;
    }
    function grow() {
      if (!files.length) return;
      var f = files[0], free = freeBlocks(); if (free.length < 3) { log = 'Not enough free space.'; return; }
      var add = free.slice(0, 3); add.forEach(function (b) { disk[b] = f.id; }); f.blocks = f.blocks.concat(add);
      log = 'File ' + name(f.id) + ' grew by 3 blocks. The blocks right after it were taken, so the new part went into the first free blocks elsewhere: the file is now in ' + extents(f).length + ' pieces.';
    }
    function delMiddle() {
      if (files.length < 2) { log = 'Save a few more files first.'; return; }
      var f = files.splice(1, 1)[0]; f.blocks.forEach(function (b) { disk[b] = null; });
      log = 'Deleted file ' + name(f.id) + ': its blocks are marked free (the data stays there until reused). That leaves a gap in the middle of the disk.';
    }
    function defrag() {
      disk.fill(null); var p = 0;
      files.forEach(function (f) { var n = f.blocks.length; f.blocks = []; for (var i = 0; i < n; i++) { f.blocks.push(p); disk[p++] = f.id; } });
      log = 'Defragmented: every file rewritten as one continuous run, with all free space at the end. Useful on a hard disk; on an SSD it only adds wear (the OS sends TRIM instead).';
    }
    function paint() {
      files.forEach(function (f) { f.size = f.blocks.length; });
      var s = svgOpen(640, 190, 'Disk blocks');
      for (var i = 0; i < N; i++) {
        var x = 14 + (i % 16) * 38.5, y = 14 + Math.floor(i / 16) * 56, c = disk[i];
        s += '<rect x="' + x + '" y="' + y + '" width="34" height="44" rx="5" fill="' + (c === null ? '#f3e8d4' : COLS[c % COLS.length]) + '" stroke="#cdb48c"/>';
        s += '<text x="' + (x + 17) + '" y="' + (y + 18) + '" text-anchor="middle" style="font:700 13px var(--mono);fill:' + (c === null ? '#b59a76' : '#fbf3e4') + '">' + (c === null ? '' : name(c)) + '</text>';
        s += '<text x="' + (x + 17) + '" y="' + (y + 37) + '" text-anchor="middle" style="font:500 9.5px var(--mono);fill:' + (c === null ? '#b59a76' : '#fbf3e4') + '">' + i + '</text>';
      }
      pic.innerHTML = s + '</svg>';
      var frag = files.filter(function (f) { return extents(f).length > 1; }).length, pieces = 0;
      table.innerHTML = '<div class="ww-panel" style="font:13px var(--mono)">' + files.map(function (f) {
        var ex = extents(f); pieces += ex.length;
        return '<span style="color:' + COLS[f.id % COLS.length] + ';font-weight:700">' + name(f.id) + '</span>: blocks ' + ex.join(', ') + (ex.length > 1 ? ' <small style="color:#a0522d">(' + ex.length + ' pieces)</small>' : '');
      }).join('<br>') + '</div>';
      var readMs = hdd ? pieces * 10 + files.reduce(function (a, f) { return a + f.size; }, 0) * 0.1 : files.reduce(function (a, f) { return a + f.size; }, 0) * 0.02;
      SD.stats(stats, [['Files', files.length], ['Fragmented files', frag, frag ? 'amber' : 'good'], ['Free blocks', freeBlocks().length], ['Time to read every file (' + (hdd ? 'hard disk' : 'SSD') + ')', readMs.toFixed(1) + ' ms', hdd && frag ? 'bad' : 'good']]);
      note.innerHTML = log + (hdd ? '' : ' <small>On an SSD, every block is equally quick to reach, so pieces hardly matter.</small>');
    }
    function act(fn) { return function () { fn(); paint(); }; }
    row.appendChild(btn('Save a new file', act(function () { save(3 + (next * 7) % 4); }), true));
    row.appendChild(btn('Grow file A', act(grow)));
    row.appendChild(btn('Delete the second file', act(delMiddle)));
    row.appendChild(btn('Defragment', act(defrag)));
    row.appendChild(btn('Reset', act(reset)));
    reset();
    SD.tabs(tabs, ['On a hard disk', 'On an SSD'], function (i) { hdd = i === 0; paint(); });
  });

  /* -------------------------------------------------- 7.5 RAID in 3D: fail a drive */
  reg('raid-lab', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 14.5, lookY: 2.1, height: 340, rotX: 0.35, rotY: -0.35, hint: 'Drag to turn. Click a drive to make it fail.' });
    var tabs = el('div'), ctr = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), stats = el('div'), info = el('div');
    host.insertBefore(tabs, host.firstChild); host.appendChild(ctr); host.appendChild(stats); host.appendChild(info);
    var DATA = [C.persimmon, C.teal, C.rose, C.mustard, C.lake, C.moss, 0xb5603a, 0x5d8fa0, 0xa8794a, 0x7a9a5a, 0xc98a4a, 0x6a7fb0];
    var ROWS = 4, TB = 4;
    var LEVELS = [
      { name: 'RAID 0', n: 2, use: function (n) { return n; }, note: 'Striping: blocks alternate between the drives, so reads and writes run on both at once. No copies: lose either drive and every file is broken.' },
      { name: 'RAID 1', n: 2, use: function () { return 1; }, note: 'Mirroring: both drives hold identical copies. Either one can die and nothing is lost, but you get only one drive of space.' },
      { name: 'RAID 5', n: 4, use: function (n) { return n - 1; }, note: 'Striping with parity (P = XOR of the row), rotated across the drives. Any one drive can fail: its blocks are rebuilt from the others.' },
      { name: 'RAID 6', n: 4, use: function (n) { return n - 2; }, note: 'Two different parity blocks (P and Q) per row, so any two drives can fail.' },
      { name: 'RAID 10', n: 4, use: function (n) { return n / 2; }, note: 'Two mirrored pairs, striped together. Survives one failure in each pair, but not both drives of the same pair.' }
    ];
    var lv = 2, failed = [], drives = [], picks = [];
    function layout() {
      var L = LEVELS[lv], n = L.n, rows = [];
      for (var r = 0; r < ROWS; r++) {
        var cells = [];
        if (lv === 0) for (var d = 0; d < n; d++) cells.push({ d: d, k: 'D', id: r * n + d });
        if (lv === 1) for (var d1 = 0; d1 < n; d1++) cells.push({ d: d1, k: 'D', id: r });
        if (lv === 2) { var p = (n - 1 - r % n + n) % n, k = 0; for (var d2 = 0; d2 < n; d2++) cells.push(d2 === p ? { d: d2, k: 'P' } : { d: d2, k: 'D', id: r * 3 + k++ }); }
        if (lv === 3) { var p1 = (n - 1 - r % n + n) % n, q1 = (p1 + 1) % n, k3 = 0; for (var d3 = 0; d3 < n; d3++) cells.push(d3 === p1 ? { d: d3, k: 'P' } : d3 === q1 ? { d: d3, k: 'Q' } : { d: d3, k: 'D', id: r * 2 + k3++ }); }
        if (lv === 4) for (var d4 = 0; d4 < n; d4++) cells.push({ d: d4, k: 'D', id: r * 2 + (d4 >> 1) });
        rows.push(cells);
      }
      return rows;
    }
    function lostRows(rows) {
      var lost = 0;
      rows.forEach(function (cells) {
        var par = cells.filter(function (c) { return c.k !== 'D'; }).length, dead = cells.filter(function (c) { return failed.indexOf(c.d) >= 0; }).length;
        if (par) { if (dead > par) lost++; return; }
        var ids = {}; cells.forEach(function (c) { ids[c.id] = ids[c.id] || failed.indexOf(c.d) < 0; });
        if (Object.keys(ids).some(function (k) { return !ids[k]; })) lost++;
      });
      return lost;
    }
    function build() {
      var L = LEVELS[lv], rows = layout(), lost = lostRows(rows);
      if (S) {
        S.clear(); drives = []; picks.length = 0;
        var T = S.THREE, gap = 2.3, x0 = -(L.n - 1) * gap / 2;
        var base = S.box(L.n * gap + 1.2, 0.3, 3, 0x8b8378); base.position.y = -0.15;
        for (var d = 0; d < L.n; d++) {
          var g = new T.Group(), dead = failed.indexOf(d) >= 0; g.position.set(x0 + d * gap, dead ? -0.6 : 0, 0); S.root.add(g);
          var shell = S.box(1.7, 4.4, 1.9, dead ? 0x7a3b2e : C.walnut, 0.3); S.root.remove(shell); shell.position.y = 2.2; g.add(shell);
          var cap = S.box(1.7, 0.2, 1.9, dead ? 0x7a3b2e : C.walnut); S.root.remove(cap); cap.position.y = 4.5; g.add(cap);
          var lamp = S.box(0.3, 0.1, 0.1, dead ? 0xc0392b : C.moss); S.root.remove(lamp); lamp.position.set(0.5, 4.5, 0.96); g.add(lamp);
          drives.push(g); picks.push({ obj: g, id: d });
          S.label((dead ? '✗ ' : '') + 'Drive ' + (d + 1), [x0 + d * gap, 5.15, 0], 'cf-lab');
        }
        rows.forEach(function (cells, r) {
          cells.forEach(function (c) {
            var dead = failed.indexOf(c.d) >= 0, col = c.k === 'P' ? C.plum : c.k === 'Q' ? C.brass : DATA[c.id % DATA.length];
            var b = S.box(1.3, 0.8, 1.4, dead ? 0x5a4a3c : col, dead ? 0.35 : 1); S.root.remove(b); b.position.set(0, 0.6 + r * 1.0, 0); drives[c.d].add(b);
            if (!dead) { var lb = S.label(c.k === 'D' ? 'A' + (c.id + 1) : c.k, [0, 0, 0], 'cf-lab'); lb.follow = b; lb.offset = new T.Vector3(0, 0, 0.75); }
          });
        });
      }
      var status = !failed.length ? ['Healthy', 'good'] : lost ? ['DATA LOST', 'bad'] : ['Degraded: still working', 'amber'];
      SD.stats(stats, [['Usable space', L.use(L.n) * TB + ' TB of ' + L.n * TB + ' TB'], ['Failed drives', failed.length], ['Array', status[0], status[1]], ['Rows that cannot be read', lost + ' / ' + ROWS, lost ? 'bad' : 'good']]);
      CFV.card(info, { title: L.name + ' with ' + L.n + ' × ' + TB + ' TB drives', color: lost ? '#b5482f' : failed.length ? '#d9a53b' : '#3f9a8f', html: '<small>' + L.note + (failed.length && !lost ? ' Press Rebuild to swap in a new drive and recreate its blocks.' : '') + (lost ? ' Too many drives failed for this level: only a backup can bring the data back.' : '') + '</small>' });
    }
    if (S) CFV.picker(S, picks, function (d) { var i = failed.indexOf(d); if (i >= 0) failed.splice(i, 1); else failed.push(d); build(); });
    ctr.appendChild(btn('Fail a random drive', function () { var alive = []; for (var d = 0; d < LEVELS[lv].n; d++) if (failed.indexOf(d) < 0) alive.push(d); if (alive.length) { failed.push(alive[Math.floor(Math.random() * alive.length)]); build(); } }));
    ctr.appendChild(btn('Rebuild', function () {
      if (!failed.length) return;
      var lost = lostRows(layout());
      failed = [];
      build();
      if (lost) CFV.card(info, { title: 'New drives, empty array', color: '#b5482f', html: '<small>The drives were replaced, but with too many lost there was nothing to rebuild from. The array is empty: restore from your backup.</small>' });
    }, true));
    SD.tabs(tabs, LEVELS.map(function (l) { return l.name; }), function (i) { lv = i; failed = []; build(); }, 2);
  });

  /* -------------------------------------------------- 7.6 which backup survives which disaster */
  reg('backup-scenarios', function (host) {
    var COPIES = {
      L: ['Laptop', 'home', '#d9703c'],
      S: ['iCloud / OneDrive sync', 'cloud', '#4f86b8'],
      E: ['External drive, always plugged in (Time Machine)', 'home', '#3f9a8f'],
      B: ['Cloud backup with locked versions', 'cloud', '#6f8f3e'],
      O: ['Offline drive at a friend\'s house', 'away', '#8a5a9a']
    };
    var SETUPS = [['Laptop only', 'L'], ['Laptop + sync', 'LS'], ['Laptop + external drive', 'LE'], ['3-2-1: + cloud backup', 'LSEB'], ['3-2-1-1: + offline copy', 'LSEBO']];
    var DIS = [
      ['The SSD dies', { L: 'x' }, 'The laptop\'s data is gone. Any other copy saves you.'],
      ['Delete a folder by mistake', { L: 'x', S: '~' }, 'The deletion syncs at once. Sync services keep deleted files for a while (often 30 days), so sync alone might save you if you notice in time. Backups keep their own history.'],
      ['Ransomware', { L: 'x', S: 'x', E: 'x' }, 'It encrypts everything it can reach: the laptop, the synced folder and any drive that is plugged in. Only locked cloud versions and the offline copy are out of reach.'],
      ['Burglary', { L: 'x', E: 'x' }, 'The laptop and the drive on the desk are both taken. Copies in the cloud or at another house survive.'],
      ['House fire', { L: 'x', E: 'x' }, 'Everything in the house is lost. This is why one copy must be off-site.']
    ];
    var setup = 3, dis = 0;
    var t1 = el('div'), t2 = el('div'), pic = el('div'), note = el('div');
    host.appendChild(t1); host.appendChild(t2); host.appendChild(pic); host.appendChild(note);
    function paint() {
      var have = SETUPS[setup][1].split(''), d = DIS[dis], hit = d[1];
      var s = svgOpen(640, 200, 'Copies of your data and the disaster');
      var zones = [['home', 'At home', 14, '#efe0c4'], ['cloud', 'In the cloud', 222, '#e3e3d0'], ['away', 'Somewhere else', 430, '#eadbd2']];
      zones.forEach(function (z) { s += '<rect x="' + z[2] + '" y="12" width="196" height="176" rx="12" fill="' + z[3] + '" stroke="#d6bf98"/><text x="' + (z[2] + 98) + '" y="32" text-anchor="middle" style="font:700 12px var(--sans);fill:#6b4423">' + z[1] + '</text>'; });
      var count = { home: 0, cloud: 0, away: 0 }, safe = 0;
      have.forEach(function (k) {
        var c = COPIES[k], z = zones.filter(function (q) { return q[0] === c[1]; })[0], y = 46 + count[c[1]]++ * 66, st = hit[k] || 'ok';
        if (st === 'ok' && k !== 'L') safe++;
        var fill = st === 'x' ? '#c9b8a6' : c[2];
        s += '<rect x="' + (z[2] + 12) + '" y="' + y + '" width="176" height="54" rx="9" fill="' + fill + '" stroke="' + (st === 'x' ? '#b5482f' : st === '~' ? '#d9a53b' : 'none') + '" stroke-width="2.5"' + (st === 'x' ? ' stroke-dasharray="5 4"' : '') + '/>';
        var words = c[0].split(' '), l1 = '', l2 = '';
        words.forEach(function (w) { if ((l1 + ' ' + w).length < 24 && !l2) l1 = (l1 + ' ' + w).trim(); else l2 = (l2 + ' ' + w).trim(); });
        s += '<text x="' + (z[2] + 100) + '" y="' + (y + (l2 ? 22 : 30)) + '" text-anchor="middle" style="font:700 11.5px var(--sans);fill:#fbf3e4">' + esc(l1) + '</text>';
        if (l2) s += '<text x="' + (z[2] + 100) + '" y="' + (y + 37) + '" text-anchor="middle" style="font:600 10.5px var(--sans);fill:#fbf3e4">' + esc(l2) + '</text>';
        s += '<text x="' + (z[2] + 178) + '" y="' + (y + 17) + '" text-anchor="end" style="font:700 14px var(--sans);fill:' + (st === 'x' ? '#8f2f1c' : '#fbf3e4') + '">' + (st === 'x' ? '✗' : st === '~' ? '?' : '✓') + '</text>';
      });
      pic.innerHTML = s + '</svg>';
      var maybe = have.some(function (k) { return hit[k] === '~'; });
      var verdict = safe ? ['Data recovered', '#3f9a8f'] : maybe ? ['Maybe: only if you notice within the sync service\'s time limit', '#d9a53b'] : ['Data lost', '#b5482f'];
      CFV.card(note, { title: verdict[0], color: verdict[1], html: '<small>' + d[2] + '</small>' });
    }
    SD.tabs(t1, SETUPS.map(function (x) { return x[0]; }), function (i) { setup = i; paint(); }, 3);
    SD.tabs(t2, DIS.map(function (x) { return x[0]; }), function (i) { dis = i; paint(); });
  });
})();

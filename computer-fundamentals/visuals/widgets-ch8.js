/*
 * Computer Fundamentals course, chapter 8 widgets (Motherboard, buses and ports).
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

  /* -------------------------------------------------- 8.1 a motherboard in 3D */
  reg('motherboard-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 15, lookY: 0, height: 360, rotX: 0.95, rotY: -0.25, hint: 'Drag to turn. Click a part.' });
    var tabs = el('div'), info = el('div');
    host.insertBefore(tabs, host.firstChild); host.appendChild(info);
    var SIZES = [
      { name: 'ATX', w: 9.6, d: 7.7, ram: 4, pcie: 3, m2: 3, note: 'ATX, 30.5 × 24.4 cm: room for four memory slots, three or more PCIe slots and several M.2 slots.' },
      { name: 'Micro-ATX', w: 7.7, d: 7.7, ram: 4, pcie: 2, m2: 2, note: 'Micro-ATX, 24.4 × 24.4 cm: shorter, so fewer PCIe slots.' },
      { name: 'Mini-ITX', w: 5.4, d: 5.4, ram: 2, pcie: 1, m2: 1, note: 'Mini-ITX, 17 × 17 cm: one PCIe slot, two memory slots. For small PCs.' }
    ];
    var PARTS = {
      socket: ['CPU socket', C.brass, 'Holds the processor; each socket fits one family (AM5, LGA 1851...). The CPU cooler mounts on top.'],
      vrm: ['VRMs under heatsinks', C.slate, 'Turn 12 V into about 1 V at very high current for the CPU.'],
      ram: ['Memory slots', C.lake, 'DDR4 or DDR5, wired as two channels. Fill the slots the manual recommends first.'],
      pcie: ['PCIe slots', C.walnut, 'The top ×16 slot is wired to the CPU for the graphics card; the others are often fewer lanes from the chipset.'],
      m2: ['M.2 slots', C.teal, 'For NVMe SSDs. The first is usually wired straight to the CPU.'],
      chip: ['Chipset (under heatsink)', C.plum, 'The helper hub: extra USB, SATA, PCIe lanes and networking, linked to the CPU.'],
      io: ['Rear I/O panel', 0x9a8a72, 'USB, Ethernet, audio and video ports that stick out of the back of the case.'],
      atx: ['24-pin power connector', C.persimmon, 'Main power from the PSU. The 8-pin CPU power plug sits at the top near the VRMs.'],
      sata: ['SATA ports', C.rose, 'For 2.5-inch SSDs and hard disks.'],
      bat: ['Coin battery', 0xb9a88f, 'Keeps the real-time clock running when the computer is unplugged.']
    };
    var picks = [];
    function build(k) {
      if (!S) return;
      S.clear(); picks.length = 0;
      var Z = SIZES[k], W = Z.w, D = Z.d, x0 = -W / 2, z0 = -D / 2;
      function add(o, id, x, y, z) { o.position.set(x, y, z); picks.push({ obj: o, id: id }); return o; }
      S.box(W, 0.12, D, C.board).position.set(0, 0, 0);
      var holes = [[0.3, 0.3], [W - 0.3, 0.3], [0.3, D - 0.3], [W - 0.3, D - 0.3]];
      holes.forEach(function (h) { var c = CFV.cyl(S, 0.1, 0.13, 0xb9a88f); c.position.set(x0 + h[0], 0.01, z0 + h[1]); });
      var sx = x0 + (k === 2 ? 2.0 : 3.0), sz = z0 + 1.8;
      add(S.box(1.7, 0.18, 1.7, C.brass), 'socket', sx, 0.15, sz);
      add(S.box(1.6, 0.5, 0.45, C.slate), 'vrm', sx, 0.31, sz - 1.3);
      add(S.box(0.45, 0.5, 1.6, C.slate), 'vrm', sx - 1.3, 0.31, sz);
      for (var r = 0; r < Z.ram; r++) add(S.box(0.16, 0.35, 4.0, C.lake), 'ram', sx + 1.5 + r * 0.32, 0.23, z0 + 2.4);
      add(S.box(1.4, 0.9, (k === 2 ? 2.6 : 4.0), 0x9a8a72), 'io', x0 + 0.5, 0.5, z0 + (k === 2 ? 1.6 : 2.2));
      var py0 = z0 + (k === 2 ? 4.0 : 4.3);
      for (var p = 0; p < Z.pcie; p++) add(S.box(k === 2 ? 4.2 : 4.6, 0.25, 0.22, C.walnut), 'pcie', x0 + 1.4 + (k === 2 ? 2.1 : 2.3), 0.18, py0 + p * 1.05);
      for (var m = 0; m < Z.m2; m++) add(S.box(2.6, 0.08, 0.5, C.teal), 'm2', x0 + 3.3, 0.1, py0 - 0.55 + m * 1.05 + (k === 2 ? 0.9 : 0.5));
      if (k !== 2) add(S.box(1.1, 0.3, 1.1, C.plum), 'chip', x0 + W - 1.6, 0.21, z0 + D - 2.2);
      else add(S.box(0.9, 0.25, 0.9, C.plum), 'chip', x0 + W - 0.9, 0.19, z0 + D - 0.8);
      add(S.box(0.35, 0.45, 1.9, C.persimmon), 'atx', x0 + W - 0.35, 0.28, z0 + 2.4);
      if (k !== 2) for (var s = 0; s < 4; s++) add(S.box(0.3, 0.25, 0.25, C.rose), 'sata', x0 + W - 0.3, 0.18, z0 + D - 3.6 + s * 0.35);
      var bat = CFV.cyl(S, 0.28, 0.08, 0xb9a88f); add(bat, 'bat', x0 + W - (k === 2 ? 2.2 : 3.2), 0.1, z0 + D - 0.7);
      S.label('CPU socket', [sx, 0.9, sz], 'cf-lab');
      S.label('RAM', [sx + 1.5 + (Z.ram - 1) * 0.16, 0.9, z0 + 0.3], 'cf-lab');
      S.label('PCIe ×16', [x0 + 3.8, 0.8, py0], 'cf-lab');
      S.label('rear ports', [x0 + 0.5, 1.4, z0 + 1.2], 'cf-lab');
      S.setDistance(k === 0 ? 15 : k === 1 ? 13 : 10.5);
      info.innerHTML = '<div class="ww-panel">' + Z.note + ' <small>Click a part for details.</small></div>';
    }
    if (S) CFV.picker(S, picks, function (id) { var p = PARTS[id]; CFV.card(info, { title: p[0], color: CFV.hex(p[1]), html: '<small>' + p[2] + '</small>' }); });
    SD.tabs(tabs, SIZES.map(function (z) { return z.name; }), build);
    if (!S) info.innerHTML = '<div class="ww-panel">' + SIZES[0].note + '</div>';
  });

  /* -------------------------------------------------- 8.2 parallel versus serial at speed */
  reg('serial-parallel', function (host) {
    var speed = 1, raf = 0, t0 = performance.now();
    var sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    var SKEW = [0, 0.06, -0.04, 0.09, -0.07, 0.03, 0.08, -0.05];
    function frame(now) {
      if (!host.isConnected) return;
      var t = (now - t0) / 1000, s = svgOpen(640, 250, 'Parallel and serial links');
      var cell = 70 / speed, travel = 400;
      s += '<text x="16" y="20" style="font:700 12px var(--sans);fill:#6b4423">Parallel: 8 wires, one byte per clock tick</text>';
      for (var w = 0; w < 8; w++) {
        var y = 32 + w * 13;
        s += '<line x1="90" x2="530" y1="' + y + '" y2="' + y + '" stroke="#cdb48c" stroke-width="2"/>';
        for (var k = 0; k < 8; k++) {
          var pos = ((t * 60 + k * cell) % (cell * 8)) + SKEW[w] * 60;
          var x = 90 + pos / (cell * 8) * 440;
          if (x < 90 || x > 530) continue;
          s += '<rect x="' + x.toFixed(1) + '" y="' + (y - 4) + '" width="' + Math.max(3, cell * 0.55).toFixed(1) + '" height="8" rx="2" fill="' + ((w + k) % 2 ? '#d9703c' : '#3f9a8f') + '"/>';
        }
      }
      var skewFrac = 0.16 * 60 / cell, ok = skewFrac < 0.5;
      s += '<rect x="540" y="30" width="86" height="100" rx="8" fill="' + (ok ? '#6f8f3e' : '#b5482f') + '"/><text x="583" y="76" text-anchor="middle" style="font:700 12px var(--sans);fill:#fbf3e4">' + (ok ? 'bits line up' : 'bits arrive') + '</text><text x="583" y="92" text-anchor="middle" style="font:700 12px var(--sans);fill:#fbf3e4">' + (ok ? '✓' : 'mixed up ✗') + '</text>';
      s += '<text x="16" y="160" style="font:700 12px var(--sans);fill:#6b4423">Serial: one lane (a pair of wires), clock built into the signal</text>';
      s += '<line x1="90" x2="530" y1="190" y2="190" stroke="#cdb48c" stroke-width="2"/><line x1="90" x2="530" y1="200" y2="200" stroke="#cdb48c" stroke-width="2"/>';
      var sc = 18 / Math.max(1, speed / 3);
      for (var j = 0; j < 40; j++) { var xs = 90 + ((t * 160 * Math.max(1, speed / 2) + j * sc) % 440); s += '<rect x="' + xs.toFixed(1) + '" y="191" width="' + Math.max(2, sc * 0.5).toFixed(1) + '" height="8" rx="2" fill="' + (j % 3 ? '#4f86b8' : '#8a5a9a') + '"/>'; }
      s += '<rect x="540" y="170" width="86" height="50" rx="8" fill="#6f8f3e"/><text x="583" y="200" text-anchor="middle" style="font:700 12px var(--sans);fill:#fbf3e4">no skew ✓</text>';
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Parallel bus', (speed * 33).toFixed(0) + ' MHz × 8 bits = ' + (speed * 33).toFixed(0) + ' MB/s', ok ? 'good' : 'bad'], ['Serial lane', (speed * 2.5).toFixed(1) + ' Gbit/s', 'good']]);
      raf = requestAnimationFrame(frame);
    }
    SD.slider(sl, { label: 'Clock speed', min: 1, max: 10, step: 1, value: speed, fmt: function (v) { return v === 1 ? 'slow' : v < 5 ? 'faster' : v < 8 ? 'fast' : 'very fast'; } }, function (v) { speed = v; paint(); });
    function paint() { note.innerHTML = speed < 4 ? 'At low speeds, the small differences between wire lengths do not matter: all eight bits of each byte arrive together.' : 'At high speeds, a tiny difference in wire length or interference (skew) is a big fraction of each tick, so bits from different bytes get mixed up. A serial lane has only one stream, with the clock recovered from the signal, so it can run far faster. That is why PCIe, USB and SATA are serial.'; }
    paint();
    raf = requestAnimationFrame(frame);
  });

  /* -------------------------------------------------- 8.2 the CPU's lane budget */
  reg('lane-map', function (host) {
    var gen = 1, ssd2 = false, gpu2 = false;
    var PER = [0.985, 1.969, 3.938];
    var t1 = el('div'), row = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(row); host.appendChild(pic); host.appendChild(note);
    var b1 = btn('', function () { ssd2 = !ssd2; paint(); }), b2 = btn('', function () { gpu2 = !gpu2; paint(); });
    row.appendChild(b1); row.appendChild(b2);
    function paint() {
      b1.textContent = (ssd2 ? '✓ ' : '+ ') + 'Second M.2 SSD on the CPU';
      b2.textContent = (gpu2 ? '✓ ' : '+ ') + 'Second graphics card';
      var g = PER[gen], devs = [];
      var gpuL = gpu2 || ssd2 ? 8 : 16;
      devs.push(['Graphics card', gpuL, '#d9703c']);
      if (gpu2) devs.push(['Graphics card 2', 8, '#c96f8a']);
      else if (ssd2) devs.push(['M.2 SSD 2', 4, '#3f9a8f']);
      devs.push(['M.2 SSD 1', 4, '#3f9a8f']);
      devs.push(['Chipset link', 4, '#8a5a9a']);
      var used = devs.reduce(function (a, d) { return a + d[1]; }, 0);
      var s = svgOpen(640, 300, 'CPU lanes');
      s += '<rect x="20" y="100" width="130" height="100" rx="12" fill="#6b4a33"/><text x="85" y="145" text-anchor="middle" style="font:700 14px var(--sans);fill:#fbf3e4">CPU</text><text x="85" y="165" text-anchor="middle" style="font:600 11px var(--sans);fill:#f0dcc0">' + used + ' of 24 lanes</text>';
      devs.forEach(function (d, i) {
        var y = 30 + i * (240 / devs.length) + 20, w = Math.max(2, d[1] * 0.9);
        s += '<path d="M150 150 C 260 150, 260 ' + y + ', 380 ' + y + '" stroke="' + d[2] + '" stroke-width="' + w + '" fill="none" opacity="0.85"/>';
        s += '<rect x="380" y="' + (y - 20) + '" width="240" height="40" rx="9" fill="' + d[2] + '"/>';
        s += '<text x="392" y="' + (y - 3) + '" style="font:700 12.5px var(--sans);fill:#fbf3e4">' + d[0] + ' · ×' + d[1] + '</text><text x="392" y="' + (y + 13) + '" style="font:600 11px var(--mono);fill:#fbf3e4">' + (g * d[1]).toFixed(1) + ' GB/s each way</text>';
      });
      pic.innerHTML = s + '</svg>';
      note.innerHTML = (gpu2 || ssd2 ? 'There are only 24 lanes, so the board splits the graphics slot from ×16 into ×8 + ×8 to make room. A graphics card loses only a few percent at ×8. ' : 'The usual split: ×16 for the graphics card, ×4 for the first SSD and ×4 to the chipset. ') + 'Everything on the chipset (extra SSDs, SATA, USB, Wi-Fi, Ethernet) shares its ×4 link: ' + (g * 4).toFixed(1) + ' GB/s.';
    }
    SD.tabs(t1, ['PCIe 3.0', 'PCIe 4.0', 'PCIe 5.0'], function (i) { gen = i; paint(); }, 1);
  });

  /* -------------------------------------------------- 8.3 the boot sequence, with faults */
  reg('boot-sequence', function (host) {
    var STAGES = [
      ['Power on', 'The PSU reports "power good" and the CPU starts running firmware from the flash chip.', '#d9a53b'],
      ['POST', 'The firmware tests and sets up the CPU, RAM, graphics and USB.', '#d9703c'],
      ['Boot device', 'The firmware walks the boot order: USB stick? Internal SSD?', '#c96f8a'],
      ['Boot loader', 'UEFI checks the signature (Secure Boot), then runs Windows Boot Manager or GRUB from the EFI partition.', '#8a5a9a'],
      ['Kernel', 'The boot loader copies the kernel into RAM and jumps to it. The kernel starts its drivers.', '#4f86b8'],
      ['Services and login', 'System services start, then the login screen.', '#3f9a8f']
    ];
    var FAULTS = [
      ['Everything works', -1, ''],
      ['A RAM stick is loose', 1, 'POST fails at the memory test: beeps or a red DRAM light, and no picture at all.'],
      ['The SSD is not detected', 2, '"No bootable device": the firmware finished POST but found nothing to start in the boot order.'],
      ['An unsigned boot loader with Secure Boot on', 3, 'Secure Boot refuses to run the boot loader because its signature is not trusted: "Secure Boot violation".'],
      ['A storage driver is missing', 4, 'The kernel starts but cannot reach the drive holding the rest of the system: a blue screen or "kernel panic".']
    ];
    var fault = 0, step = 0, timer = 0;
    var tabs = el('div'), ctr = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), pic = el('div'), note = el('div');
    host.appendChild(tabs); host.appendChild(ctr); host.appendChild(pic); host.appendChild(note);
    function paint() {
      var stop = FAULTS[fault][1], s = svgOpen(640, 150, 'Boot sequence');
      STAGES.forEach(function (st, i) {
        var x = 12 + i * 104, state = i < step ? (i === stop ? 'fail' : 'done') : i === step ? 'now' : 'todo';
        if (stop >= 0 && step > stop && i > stop) state = 'todo';
        var fill = state === 'fail' ? '#b5482f' : state === 'todo' ? '#e8d8bc' : st[2];
        s += '<rect x="' + x + '" y="40" width="94" height="64" rx="10" fill="' + fill + '" opacity="' + (state === 'now' ? 1 : state === 'done' ? 0.85 : 1) + '" stroke="' + (state === 'now' ? '#3b2a1a' : 'none') + '" stroke-width="2.5"/>';
        var words = st[0].split(' ');
        s += '<text x="' + (x + 47) + '" y="' + (words.length > 1 ? 68 : 76) + '" text-anchor="middle" style="font:700 12px var(--sans);fill:' + (state === 'todo' ? '#a08463' : '#fbf3e4') + '">' + words[0] + '</text>';
        if (words.length > 1) s += '<text x="' + (x + 47) + '" y="84" text-anchor="middle" style="font:700 12px var(--sans);fill:' + (state === 'todo' ? '#a08463' : '#fbf3e4') + '">' + words.slice(1).join(' ') + '</text>';
        s += '<text x="' + (x + 47) + '" y="28" text-anchor="middle" style="font:700 11px var(--mono);fill:#7c5a33">' + (i + 1) + '</text>';
        if (state === 'fail') s += '<text x="' + (x + 47) + '" y="128" text-anchor="middle" style="font:700 13px var(--sans);fill:#b5482f">✗ stops here</text>';
        if (i < 5) s += '<path d="M' + (x + 96) + ' 72 l8 0" stroke="#9c7b55" stroke-width="2"/>';
      });
      pic.innerHTML = s + '</svg>';
      var cur = Math.min(step, 5), failed = stop >= 0 && step > stop;
      if (failed) CFV.card(note, { title: 'Stopped at ' + STAGES[stop][0], color: '#b5482f', html: '<small>' + FAULTS[fault][2] + '</small>' });
      else if (step > 5) CFV.card(note, { title: 'Login screen', color: '#3f9a8f', html: '<small>The computer started normally. On a modern SSD this whole sequence takes 5 to 15 seconds, with POST taking a good share of it.</small>' });
      else CFV.card(note, { title: (cur + 1) + '. ' + STAGES[cur][0], color: STAGES[cur][2], html: '<small>' + STAGES[cur][1] + '</small>' });
    }
    function next() { var stop = FAULTS[fault][1]; if (stop >= 0 && step > stop) return; if (step <= 5) step++; paint(); }
    function play() { clearInterval(timer); step = 0; paint(); timer = setInterval(function () { if (!host.isConnected) { clearInterval(timer); return; } var stop = FAULTS[fault][1]; if (step > 5 || (stop >= 0 && step > stop)) { clearInterval(timer); return; } next(); }, 900); }
    ctr.appendChild(btn('▶ Press the power button', play, true));
    ctr.appendChild(btn('Next step', function () { clearInterval(timer); next(); }));
    ctr.appendChild(btn('Reset', function () { clearInterval(timer); step = 0; paint(); }));
    SD.tabs(tabs, FAULTS.map(function (f) { return f[0]; }), function (i) { clearInterval(timer); fault = i; step = 0; paint(); });
  });

  /* -------------------------------------------------- 8.4 the slowest link in a USB chain */
  reg('usb-chain', function (host) {
    var SP = [['USB 2.0', 0.48], ['USB 5Gbps', 5], ['USB 10Gbps', 10], ['USB 20Gbps', 20], ['USB4 40Gbps', 40], ['Thunderbolt 5', 80]];
    var COL = ['#a59886', '#4f86b8', '#3f9a8f', '#6f8f3e', '#d9a53b', '#d9703c'];
    var pick = { port: 4, cable: 0, dev: 2 }, gb = 50;
    var t1 = el('div'), t2 = el('div'), t3 = el('div'), sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    function lab(t) { return el('div', { style: 'font:700 12px var(--sans);color:#6b4423;margin:6px 0 2px', text: t }); }
    host.appendChild(lab('Laptop port')); host.appendChild(t1); host.appendChild(lab('Cable')); host.appendChild(t2); host.appendChild(lab('External SSD')); host.appendChild(t3);
    host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function paint() {
      var parts = [['Port', pick.port], ['Cable', pick.cable], ['SSD', pick.dev]], min = Math.min(pick.port, pick.cable, pick.dev);
      var s = svgOpen(640, 110, 'USB chain');
      parts.forEach(function (p, i) {
        var x = 20 + i * 210, weak = p[1] === min;
        s += '<rect x="' + x + '" y="25" width="180" height="60" rx="10" fill="' + COL[p[1]] + '" stroke="' + (weak ? '#b5482f' : 'none') + '" stroke-width="3"/>';
        s += '<text x="' + (x + 90) + '" y="50" text-anchor="middle" style="font:700 12px var(--sans);fill:#fbf3e4">' + p[0] + '</text><text x="' + (x + 90) + '" y="70" text-anchor="middle" style="font:600 12px var(--mono);fill:#fbf3e4">' + SP[p[1]][0] + '</text>';
        if (weak) s += '<text x="' + (x + 90) + '" y="102" text-anchor="middle" style="font:700 11px var(--sans);fill:#b5482f">slowest link</text>';
        if (i < 2) s += '<path d="M' + (x + 182) + ' 55 l26 0" stroke="#9c7b55" stroke-width="3"/>';
      });
      pic.innerHTML = s + '</svg>';
      var g = SP[min][1], mbs = g * 0.8 * 1000 / 8, secs = gb * 8 / (g * 0.8);
      var ssdCap = [40, 450, 1000, 2000, 3800, 6000][pick.dev];
      if (mbs > ssdCap) { mbs = ssdCap; secs = gb * 1000 / ssdCap; }
      SD.stats(stats, [['Link speed', g < 1 ? '480 Mbit/s' : g + ' Gbit/s', g < 1 ? 'bad' : g >= 10 ? 'good' : 'amber'], ['Real copy speed', mbs >= 1000 ? (mbs / 1000).toFixed(1) + ' GB/s' : Math.round(mbs) + ' MB/s'], ['Copy ' + gb + ' GB', secs >= 60 ? Math.floor(secs / 60) + ' min ' + Math.round(secs % 60) + ' s' : Math.round(secs) + ' s', secs > 300 ? 'bad' : 'good']]);
      note.innerHTML = min === pick.cable && pick.cable < Math.min(pick.port, pick.dev) ? 'The cable is holding everything back. Charge-only and USB 2.0 cables look exactly like fast ones.' : min === pick.port && pick.port < pick.dev ? 'The laptop\'s port is the limit: the drive could go faster on a better port.' : 'The SSD itself is the limit here, so a faster port or cable would not help.';
    }
    SD.slider(sl, { label: 'Files to copy', min: 5, max: 500, step: 5, value: gb, fmt: function (v) { return v + ' GB'; } }, function (v) { gb = v; paint(); });
    SD.tabs(t1, SP.map(function (x) { return x[0]; }), function (i) { pick.port = i; paint(); }, 4);
    SD.tabs(t2, SP.map(function (x) { return x[0]; }), function (i) { pick.cable = i; paint(); }, 0);
    SD.tabs(t3, SP.slice(0, 5).map(function (x) { return x[0]; }), function (i) { pick.dev = i; paint(); }, 2);
  });

  /* -------------------------------------------------- 8.4 USB Power Delivery negotiation */
  reg('pd-charger', function (host) {
    var CH = [['20 W phone charger', [[5, 3], [9, 2.22]]], ['65 W laptop charger', [[5, 3], [9, 3], [15, 3], [20, 3.25]]], ['100 W charger', [[5, 3], [9, 3], [15, 3], [20, 5]]], ['240 W charger', [[5, 3], [9, 3], [15, 3], [20, 5], [28, 5], [36, 5], [48, 5]]]];
    var DEV = [['Phone (wants up to 27 W, 19 Wh)', 27, 19], ['Small laptop (wants 60 W, 55 Wh)', 60, 55], ['Big laptop (wants 140 W, 99 Wh)', 140, 99]];
    var ch = 1, dev = 1, cable5 = false;
    var t1 = el('div'), t2 = el('div'), t3 = el('div'), out = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(t2); host.appendChild(t3); host.appendChild(out); host.appendChild(note);
    function paint() {
      var offers = CH[ch][1], want = DEV[dev][1], best = null, rows = [];
      offers.forEach(function (o) {
        var a = Math.min(o[1], cable5 ? 5 : 3), w = o[0] * a, use = Math.min(w, want);
        var ok = !best || use > best.use;
        if (ok) best = { v: o[0], a: a, w: w, use: use };
        rows.push(o);
      });
      var lines = offers.map(function (o) {
        var a = Math.min(o[1], cable5 ? 5 : 3), chosen = best && o[0] === best.v;
        return '<div style="display:flex;gap:10px;align-items:center;padding:3px 8px;border-radius:8px;' + (chosen ? 'background:#d9eadf;font-weight:700' : '') + '"><span style="width:70px;font-family:var(--mono)">' + o[0] + ' V</span><span style="width:140px;font-family:var(--mono)">' + a.toFixed(2).replace(/\.00$/, '') + ' A' + (o[1] > a ? ' <small>(cable)</small>' : '') + '</span><span style="font-family:var(--mono)">= ' + (o[0] * a).toFixed(0) + ' W</span>' + (chosen ? '<span>← the device picks this</span>' : '') + '</div>';
      }).join('');
      var hrs = DEV[dev][2] * 0.8 / (best.use * 0.85);
      out.innerHTML = '<div class="ww-panel"><b>The charger offers:</b>' + lines + '</div>' + bar('Power used', best.use / want, best.use >= want ? '#3f9a8f' : '#d9a53b', Math.round(best.use) + ' / ' + want + ' W');
      note.innerHTML = 'The charger lists the voltages it can supply; the device picks the best one it supports. ' + (best.use < want ? 'This charger (or cable) gives less than the device wants: it still charges, just more slowly' + (dev === 2 ? ', and a big laptop working hard may even drain.' : '.') : 'The device gets all the power it wants.') + ' Charging from 10% to 90% takes roughly <b>' + (hrs < 1 ? Math.round(hrs * 60) + ' minutes' : hrs.toFixed(1) + ' hours') + '</b> (ignoring the slowdown near full).' + (!cable5 && CH[ch][1].some(function (o) { return o[1] > 3; }) ? ' Above 3 A needs a 5 A e-marked cable.' : '');
    }
    SD.tabs(t1, CH.map(function (c) { return c[0]; }), function (i) { ch = i; paint(); }, 1);
    SD.tabs(t2, DEV.map(function (d) { return d[0]; }), function (i) { dev = i; paint(); }, 1);
    SD.tabs(t3, ['Ordinary 3 A cable', '5 A e-marked cable'], function (i) { cable5 = i === 1; paint(); });
  });

  /* -------------------------------------------------- 8.5 how much bandwidth a screen needs */
  reg('display-bandwidth', function (host) {
    var RES = [['1080p', 1920, 1080], ['1440p', 2560, 1440], ['4K', 3840, 2160], ['5K', 5120, 2880], ['8K', 7680, 4320]];
    var HZ = [30, 60, 75, 120, 144, 165, 240];
    var LINKS = [['HDMI 1.4', 8.2, '#a59886'], ['HDMI 2.0', 14.4, '#4f86b8'], ['DP 1.4', 25.9, '#3f9a8f'], ['HDMI 2.1', 42.6, '#6f8f3e'], ['DP 2.1', 77.4, '#d9703c']];
    var r = 2, hi = 1, bpp = 24;
    var t1 = el('div'), sl = el('div'), t2 = el('div'), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(sl); host.appendChild(t2); host.appendChild(pic); host.appendChild(note);
    function paint() {
      var R = RES[r], need = R[1] * R[2] * HZ[hi] * bpp * 1.2 / 1e9, max = 90, X = function (v) { return 30 + Math.min(v, max) / max * 580; };
      var s = svgOpen(640, 200, 'Bandwidth needed against link capacity');
      s += '<rect x="30" y="40" width="' + (X(need) - 30).toFixed(1) + '" height="34" rx="8" fill="' + (need > 77.4 ? '#b5482f' : '#d9a53b') + '"/>';
      s += '<text x="' + Math.min(X(need) + 8, 520) + '" y="62" style="font:700 13px var(--mono);fill:#3b2a1a">' + need.toFixed(1) + ' Gbit/s' + (need > max ? ' →' : '') + '</text>';
      LINKS.forEach(function (l, i) {
        var x = X(l[1]), fits = l[1] >= need;
        s += '<line x1="' + x + '" x2="' + x + '" y1="30" y2="' + (110 + i * 16) + '" stroke="' + l[2] + '" stroke-width="2.5" stroke-dasharray="' + (fits ? '0' : '4 3') + '"/>';
        s += '<text x="' + (x - 4) + '" y="' + (122 + i * 16) + '" text-anchor="end" style="font:700 11.5px var(--sans);fill:' + l[2] + '">' + l[0] + ' ' + (fits ? '✓' : '✗') + '</text>';
      });
      pic.innerHTML = s + '</svg>';
      var first = LINKS.filter(function (l) { return l[1] >= need; })[0];
      note.innerHTML = R[1] + ' × ' + R[2] + ' × ' + HZ[hi] + ' Hz × ' + bpp + ' bits × 1.2 ≈ <b>' + need.toFixed(1) + ' Gbit/s</b>. ' + (first ? 'The slowest link that can carry it uncompressed is <b>' + first[0] + '</b>.' : 'No link carries this uncompressed: it needs DSC compression (about 3:1).') + (need > 42.6 && need < 46 ? ' It is only just over the HDMI 2.1 line, and real monitors use slimmer blanking than our 1.2 estimate, so HDMI 2.1 manages it in practice.' : '') + (bpp === 30 ? ' 10-bit colour (HDR) needs 25% more than 8-bit.' : '');
    }
    SD.slider(sl, { label: 'Refresh rate', min: 0, max: HZ.length - 1, step: 1, value: hi, fmt: function (i) { return HZ[i] + ' Hz'; } }, function (v) { hi = v; paint(); });
    SD.tabs(t1, RES.map(function (x) { return x[0]; }), function (i) { r = i; paint(); }, 2);
    SD.tabs(t2, ['8-bit colour (24 bits per pixel)', '10-bit HDR (30 bits per pixel)'], function (i) { bpp = i ? 30 : 24; paint(); });
  });

  /* -------------------------------------------------- 8.6 build a power budget */
  reg('psu-builder', function (host) {
    var CPU = [['Laptop-class chip', 28, 10], ['Mid-range desktop CPU', 105, 35], ['High-end desktop CPU', 250, 60]];
    var GPU = [['No graphics card', 0, 0], ['Mid-range card', 220, 40], ['High-end card', 450, 70]];
    var RATE = [['80 Plus White', 0.82], ['Bronze', 0.85], ['Gold', 0.9], ['Platinum', 0.92], ['Titanium', 0.94]];
    var c = 1, g = 1, rt = 2, hrs = 6, price = 0.3;
    var t1 = el('div'), t2 = el('div'), t3 = el('div'), s1 = el('div'), stats = el('div'), out = el('div', { class: 'ww-panel' }), note = el('div', { class: 'ww-panel' });
    [t1, t2, t3, s1, stats, out, note].forEach(function (n) { host.appendChild(n); });
    function paint() {
      var rest = [70, 25], peak = CPU[c][1] + GPU[g][1] + rest[0], typ = CPU[c][2] + GPU[g][2] + rest[1];
      var psu = Math.ceil(peak * 1.4 / 50) * 50, eff = RATE[rt][1], wall = typ / eff, peakWall = peak / eff, cost = wall * hrs * 365 / 1000 * price;
      SD.stats(stats, [['Peak draw', peak + ' W', 'amber'], ['Recommended PSU', psu + ' W', 'good'], ['From the wall (typical)', Math.round(wall) + ' W'], ['Electricity a year ($' + price.toFixed(2) + '/kWh)', '$' + cost.toFixed(0)]]);
      out.innerHTML = bar('CPU', CPU[c][1] / 800, '#d9703c', CPU[c][1] + ' W') + bar('Graphics card', GPU[g][1] / 800, '#3f9a8f', GPU[g][1] + ' W') + bar('Rest of the PC', rest[0] / 800, '#8a5a9a', rest[0] + ' W') + bar('Heat lost in the PSU', (peakWall - peak) / 800, '#a59886', Math.round(peakWall - peak) + ' W');
      note.innerHTML = 'The PSU should be about 40% bigger than the peak, so it runs near its most efficient point, stays quiet and copes with brief graphics card spikes. A better efficiency rating wastes less as heat; the money saved matters most for computers that run many hours a day.';
    }
    SD.tabs(t1, CPU.map(function (x) { return x[0]; }), function (i) { c = i; paint(); }, 1);
    SD.tabs(t2, GPU.map(function (x) { return x[0]; }), function (i) { g = i; paint(); }, 1);
    SD.tabs(t3, RATE.map(function (x) { return x[0]; }), function (i) { rt = i; paint(); }, 2);
    SD.slider(s1, { label: 'Hours of use per day', min: 1, max: 24, step: 1, value: hrs, fmt: function (v) { return v + ' h'; } }, function (v) { hrs = v; paint(); });
  });
})();

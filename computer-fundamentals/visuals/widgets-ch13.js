/*
 * Computer Fundamentals course, chapter 13 widgets (Virtualization and containers).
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
  var INK = '#3b2a1a', SOFT = '#7c5a33';

  /* -------------------------------------------------- 13.1 type 1 vs type 2 hypervisors, in 3D */
  reg('hypervisor-stack-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 11.5, lookY: 2.0, height: 340, rotX: 0.32, rotY: -0.5, hint: 'Drag to turn. Click a layer, or pick a type.' });
    var ctr = row(), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(out);
    var TYPES = {
      'Type 1 (bare metal)': [
        ['Hardware', C.walnut, 'The real CPU, RAM, disks and network cards.'],
        ['Hypervisor', C.persimmon, 'Runs straight on the hardware: VMware ESXi, Hyper-V, Xen, KVM. Nothing else underneath.'],
        ['VMs', C.teal, 'Each VM has its own guest OS and apps. Used in data centres and the cloud.']
      ],
      'Type 2 (hosted)': [
        ['Hardware', C.walnut, 'Your laptop or desktop.'],
        ['Host OS', C.lake, 'Windows, macOS or Linux, running as normal.'],
        ['Hypervisor app', C.persimmon, 'An ordinary app on the host: VirtualBox, VMware Workstation or Fusion, Parallels, UTM.'],
        ['VMs', C.teal, 'Guests run in windows on your desktop. Easy to install, a little more overhead.']
      ]
    };
    var type = 'Type 1 (bare metal)', sel = 1, objs = [], pickList = [];
    if (S) CFV.picker(S, pickList, function (i) { sel = i; paint(); });
    function build() {
      if (!S) return;
      S.clear(); objs = [];
      var L = TYPES[type];
      L.forEach(function (l, i) {
        var y = 0.4 + i * 1.05;
        if (l[0] === 'VMs') {
          var grp = new S.THREE.Group();
          for (var k = 0; k < 3; k++) {
            var vm = S.box(1.9, 0.9, 2.6, [C.teal, C.mustard, C.rose][k]); S.root.remove(vm); vm.position.set(-2.2 + k * 2.2, 0, 0); grp.add(vm);
            var os = S.box(1.9, 0.25, 2.6, C.plum); S.root.remove(os); os.position.set(-2.2 + k * 2.2, -0.55, 0); grp.add(os);
          }
          grp.position.y = y + 0.4; S.root.add(grp); objs.push(grp);
          S.label('VMs, each with a guest OS', [-3.3, y + 0.55, 1.6], 'cf-lab');
        } else {
          var b = S.box(7, 0.8, 3, l[1]); b.position.y = y; objs.push(b);
          S.label(l[0], [-3.3, y + 0.15, 1.6], 'cf-lab');
        }
      });
      pickList.length = 0;
      objs.forEach(function (o, i) { pickList.push({ obj: o, id: i }); });
    }
    function paint() {
      var L = TYPES[type];
      objs.forEach(function (o, i) { CFV.fade(o, i === sel ? 1 : 0.5); });
      tb.forEach(function (x) { x[1].classList.toggle('primary', x[0] === type); });
      var hops = type.indexOf('Type 1') === 0 ? 'guest → hypervisor → hardware' : 'guest → hypervisor app → host OS → hardware';
      CFV.card(out, { title: type + ': ' + L[sel][0], color: CFV.hex(L[sel][1]), html: '<small>' + esc(L[sel][2]) + '</small>', rows: [['Layers', L.length], ['A device request goes', hops]] });
    }
    var tb = Object.keys(TYPES).map(function (k) { var b = btn(k, function () { type = k; sel = 1; build(); paint(); }); ctr.appendChild(b); return [k, b]; });
    build(); paint();
  });

  /* -------------------------------------------------- 13.1 consolidation and overcommit */
  reg('consolidation', function (host) {
    var vms = 12, vcpu = 4, busy = 15, cores = 32;
    var sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    SD.slider(sl, { label: 'VMs on one 32-core server', min: 1, max: 40, value: vms }, function (v) { vms = v; paint(); });
    SD.slider(sl, { label: 'vCPUs per VM', min: 1, max: 8, value: vcpu }, function (v) { vcpu = v; paint(); });
    SD.slider(sl, { label: 'How busy each VM is (average %)', min: 5, max: 100, step: 5, value: busy, fmt: function (v) { return v + '%'; } }, function (v) { busy = v; paint(); });
    function paint() {
      var given = vms * vcpu, used = given * busy / 100, util = used / cores * 100, ratio = given / cores;
      var s = svgOpen(640, 150, 'Cores given out and used');
      var W = 430, X0 = 100, mx = Math.max(cores, given) * 1.05;
      function bar(y, val, col, label) { s += t(10, y + 18, label) + rect(X0, y + 4, Math.max(2, val / mx * W), 22, col) + t(X0 + val / mx * W + 6, y + 20, Math.round(val) + ' cores', 'font:700 11px var(--mono);fill:' + INK); }
      bar(14, cores, '#6b4a33', 'Real cores');
      bar(54, given, '#4f86b8', 'vCPUs given');
      bar(94, used, util > 100 ? '#c0583a' : util > 80 ? '#d9a53b' : '#3f9a8f', 'Actually busy');
      var cx = X0 + cores / mx * W;
      s += '<line x1="' + cx + '" x2="' + cx + '" y1="8" y2="132" stroke="#c8611f" stroke-width="2" stroke-dasharray="5 4"/>' + t(cx + 4, 144, 'capacity', 'font:700 10.5px var(--sans);fill:#c8611f');
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Overcommit ratio', ratio.toFixed(1) + ' : 1', ratio > 4 ? 'warn' : 'ok'], ['Real CPU use', Math.round(util) + '%', util > 100 ? 'bad' : util > 80 ? 'warn' : 'ok'], ['Servers saved vs one per VM', Math.max(0, vms - 1)]]);
      note.innerHTML = util > 100 ? '<b>Too busy.</b> The VMs want more CPU time than exists, so every guest slows down (steal time). Move some VMs or lower the load.' :
        util < 20 ? 'Lots of idle capacity: this server could take more VMs. Most real servers idle at 5 to 15%, which is why consolidation pays.' :
        'Good use of the hardware. Giving out more vCPUs than real cores (overcommit) works because VMs are rarely all busy at once.';
    }
    paint();
  });

  /* -------------------------------------------------- 13.2 trap and emulate */
  reg('trap-emulate', function (host) {
    var PROGS = {
      'Number crunching': [['ADD r1, r2', 0], ['MUL r3, r1', 0], ['CMP r3, 100', 0], ['JLT loop', 0], ['ADD r1, 1', 0], ['MOV [x], r1', 0], ['JMP loop', 0], ['HLT (idle)', 1]],
      'Disk heavy': [['MOV r1, buf', 0], ['OUT disk_port, r1 (emulated disk)', 1], ['IN r2, disk_status', 1], ['CMP r2, 0', 0], ['JNE wait', 0], ['OUT disk_port, r1 (emulated disk)', 1], ['IN r2, disk_status', 1], ['RET', 0]],
      'Disk heavy with virtio': [['MOV r1, buf', 0], ['put request in shared queue', 0], ['put request in shared queue', 0], ['put request in shared queue', 0], ['NOTIFY hypervisor (one exit)', 1], ['CMP done, 3', 0], ['JNE wait', 0], ['RET', 0]]
    };
    var prog = 'Number crunching', pc = -1, cycles = 0, exits = 0;
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    var pb = Object.keys(PROGS).map(function (k) { var b = btn(k, function () { prog = k; reset(); }); ctr.appendChild(b); return [k, b]; });
    ctr.appendChild(btn('Step', step, true)); ctr.appendChild(btn('Run all', function () { while (pc < PROGS[prog].length - 1) step(); })); ctr.appendChild(btn('Reset', reset));
    function reset() { pc = -1; cycles = 0; exits = 0; paint(); }
    function step() { var P = PROGS[prog]; if (pc >= P.length - 1) return; pc++; if (P[pc][1]) { exits++; cycles += 1500; } else cycles += 1; paint(); }
    function paint() {
      var P = PROGS[prog];
      pb.forEach(function (x) { x[1].classList.toggle('primary', x[0] === prog); });
      var s = svgOpen(640, 60 + P.length * 26, 'Guest instructions and VM exits');
      s += rect(10, 10, 300, 30, '#3f9a8f') + t(160, 30, 'Guest, running directly on the CPU', 'font:700 12px var(--sans);fill:#fbf0dc', 'middle');
      s += rect(400, 10, 230, 30, '#d9703c') + t(515, 30, 'Hypervisor (VM exit)', 'font:700 12px var(--sans);fill:#fbf0dc', 'middle');
      P.forEach(function (ins, i) {
        var y = 50 + i * 26, done = i <= pc, cur = i === pc;
        var fill = !done ? '#efe0c6' : ins[1] ? '#f3c6a8' : '#cfe3d6';
        s += '<rect x="10" y="' + y + '" width="300" height="22" rx="5" fill="' + fill + '" stroke="' + (cur ? '#c8611f' : 'none') + '" stroke-width="2"/>';
        s += t(18, y + 15, ins[0], 'font:600 11.5px var(--mono);fill:' + INK);
        if (done && ins[1]) {
          s += '<path d="M310 ' + (y + 11) + ' C350 ' + (y + 11) + ' 360 ' + (y + 11) + ' 400 ' + (y + 11) + '" stroke="#d9703c" stroke-width="2.5" fill="none" marker-end="url(#ah13)"/>';
          s += rect(400, y, 230, 22, '#f3c6a8') + t(408, y + 15, ins[0].indexOf('HLT') === 0 ? 'give the core to another VM' : ins[0].indexOf('NOTIFY') === 0 ? 'handle 3 requests at once' : 'pretend to be the disk, resume', 'font:600 11px var(--sans);fill:' + INK);
        }
      });
      s += '<defs><marker id="ah13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d9703c"/></marker></defs>';
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Instructions run', pc + 1], ['VM exits', exits, exits > 2 ? 'warn' : 'ok'], ['Rough cost (cycles)', cycles.toLocaleString()]]);
      note.innerHTML = 'Ordinary instructions cost about 1 cycle here; each VM exit costs roughly 1,500. Compare "Disk heavy" with "Disk heavy with virtio": paravirtual drivers batch work into one exit.';
    }
    reset();
  });

  /* -------------------------------------------------- 13.2 live migration rounds */
  reg('migration-sim', function (host) {
    var mem = 16, dirty = 20, bw = 10;
    var sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    SD.slider(sl, { label: 'VM memory (GB)', min: 2, max: 64, value: mem }, function (v) { mem = v; paint(); });
    SD.slider(sl, { label: 'Pages changed per second (% of link speed)', min: 0, max: 110, step: 5, value: dirty, fmt: function (v) { return v + '%'; } }, function (v) { dirty = v; paint(); });
    SD.slider(sl, { label: 'Network link (Gbit/s)', min: 1, max: 100, value: bw }, function (v) { bw = v; paint(); });
    function paint() {
      var speed = bw / 8, rate = speed * dirty / 100, left = mem, rounds = [], time = 0, maxPause = 0.3, ok = true;
      while (left / speed > maxPause && rounds.length < 12) {
        var tt = left / speed; time += tt; rounds.push([rounds.length + 1, left]);
        var next = Math.min(mem, rate * tt);
        if (next >= left) { ok = false; break; }
        left = next;
      }
      var pause = ok ? left / speed : 0;
      var bars = rounds.map(function (r, i) { return { x0: i + 0.6, x1: i + 1.4, y: r[1], color: ['#4f86b8', '#3f9a8f', '#d9a53b', '#c96f8a', '#8a5a9a', '#6f8f3e'][i % 6] }; });
      if (ok) bars.push({ x0: rounds.length + 0.6, x1: rounds.length + 1.4, y: left, color: '#d9703c' });
      var n = bars.length;
      pic.innerHTML = SD.chart({ w: 640, h: 230, xmax: n + 1, ymax: mem * 1.08, xticks: bars.map(function (b, i) { return i + 1; }), yticks: [0, mem / 2, mem], bars: bars, xlabel: 'Copy round (orange = the final pause)', ylabel: 'GB to copy', yfmt: function (v) { return v.toFixed(v < 10 ? 1 : 0); }, xfmt: function (v) { return v; }, label: 'Memory copied per round' });
      SD.stats(stats, ok ? [['Copy rounds while running', rounds.length], ['Pause (VM frozen)', pause < 1 ? Math.round(pause * 1000) + ' ms' : pause.toFixed(1) + ' s', pause < 0.3 ? 'ok' : 'warn'], ['Total time', (time + pause).toFixed(1) + ' s']] :
        [['Copy rounds', rounds.length], ['Result', 'never converges', 'bad']]);
      note.innerHTML = ok ? 'Each round only re-copies what changed during the previous one, so the rounds shrink until the rest fits in a short pause (here, under 0.3 s).' :
        '<b>The VM changes memory as fast as the link can copy it</b>, so the rounds never shrink. Real hypervisors then slow the guest down ("auto-converge") or fall back to a longer pause.';
    }
    paint();
  });

  /* -------------------------------------------------- 13.3 snapshots as copy-on-write layers */
  reg('snapshot-layers', function (host) {
    var BLOCKS = ['boot', 'system', 'apps', 'home'], layers, names, n;
    var ctr = row(), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(note);
    var WR = [['Install update', 1, 'system v2'], ['Install an app', 2, 'apps + editor'], ['Save a document', 3, 'home + report'], ['Malware!', 1, 'system INFECTED']];
    WR.forEach(function (w) { ctr.appendChild(btn(w[0], function () { layers[layers.length - 1][w[1]] = w[2]; msg = 'Wrote "' + w[2] + '" to the top layer.'; paint(); })); });
    ctr.appendChild(btn('Take snapshot', function () { if (layers.length > 4) { msg = 'Four snapshots is plenty here: each extra layer slows reads.'; } else { layers.push({}); n++; names.push('Snapshot ' + n + ' changes'); msg = 'Snapshot taken: the layers below are now frozen; new writes go to a fresh difference file.'; } paint(); }, true));
    ctr.appendChild(btn('Revert to last snapshot', function () { if (layers.length > 1) { layers[layers.length - 1] = {}; msg = 'Reverted: the newest difference file was thrown away.'; } else msg = 'No snapshot yet: nothing to go back to.'; paint(); }));
    ctr.appendChild(btn('Reset', function () { init(); paint(); }));
    var msg = '';
    function init() { layers = [{ 0: 'boot', 1: 'system v1', 2: 'apps', 3: 'home' }]; names = ['Base disk']; n = 0; msg = 'Click a write, take a snapshot, write again, then revert.'; }
    function read(b) { for (var i = layers.length - 1; i >= 0; i--) if (b in layers[i]) return [layers[i][b], i]; return [null, -1]; }
    var COLS = ['#6b4a33', '#4f86b8', '#3f9a8f', '#8a5a9a', '#c96f8a'];
    function paint() {
      var H = 70 + layers.length * 46, s = svgOpen(640, H + 24, 'Disk layers');
      BLOCKS.forEach(function (b, j) { s += t(217 + j * 112, 24, 'Block ' + j + ' (' + b + ')', 'font:700 11px var(--sans);fill:' + SOFT, 'middle'); });
      for (var i = layers.length - 1; i >= 0; i--) {
        var y = 36 + (layers.length - 1 - i) * 46, top = i === layers.length - 1;
        s += t(10, y + 22, names[i].replace(' changes', '') + (top ? ' (writable)' : ' (frozen)'), 'font:700 11px var(--sans);fill:' + (top ? '#c8611f' : INK));
        BLOCKS.forEach(function (b, j) {
          var v = layers[i][j];
          if (v != null) s += rect(165 + j * 112, y + 4, 104, 28, COLS[i % 5]) + t(217 + j * 112, y + 22, v, 'font:700 10.5px var(--mono);fill:#fbf0dc', 'middle');
          else s += '<rect x="' + (165 + j * 112) + '" y="' + (y + 4) + '" width="104" height="28" rx="7" fill="none" stroke="#dfc39a" stroke-dasharray="4 3"/>';
        });
      }
      var yv = 36 + layers.length * 46 + 8;
      s += t(10, yv + 22, 'What the VM sees', 'font:700 11.5px var(--sans);fill:#c8611f');
      BLOCKS.forEach(function (b, j) { var r = read(j); s += rect(165 + j * 112, yv + 4, 104, 28, r[0] && r[0].indexOf('INFECTED') >= 0 ? '#c0583a' : '#d9a53b') + t(217 + j * 112, yv + 22, r[0], 'font:700 10.5px var(--mono);fill:' + INK, 'middle'); });
      pic.innerHTML = s + '</svg>';
      note.innerHTML = esc(msg) + ' Reads look from the top layer down and use the first copy they find.';
    }
    init(); paint();
  });

  /* -------------------------------------------------- 13.3 network modes */
  reg('net-modes', function (host) {
    var mode = 0, pic = el('div'), out = el('div');
    var M = [
      ['NAT', 'The VM hides behind the host, like the host hides behind the router.', [1, 0, 1, 1], 'VM 10.0.2.15 (private, behind the host)'],
      ['Bridged', 'The VM joins your real network with its own address from the router.', [1, 1, 1, 1], 'VM 192.168.1.42 (on the home network)'],
      ['Host-only', 'A private network between the host and its VMs. No way out.', [0, 0, 1, 1], 'VM 192.168.56.101 (host-only network)']
    ];
    SD.tabs(host, M.map(function (m) { return m[0]; }), function (i) { mode = i; paint(); }, 0);
    host.appendChild(pic); host.appendChild(out);
    function paint() {
      var m = M[mode], s = svgOpen(640, 230, 'Network diagram');
      var ok = '#3f9a8f', no = '#c0583a';
      s += rect(250, 14, 140, 34, '#4f86b8') + t(320, 36, 'Internet', 'font:700 12px var(--sans);fill:#fbf0dc', 'middle');
      s += rect(250, 80, 140, 34, '#8a5a9a') + t(320, 102, 'Home router', 'font:700 12px var(--sans);fill:#fbf0dc', 'middle');
      s += rect(30, 150, 130, 34, '#6f8f3e') + t(95, 172, 'Phone / TV', 'font:700 12px var(--sans);fill:#fbf0dc', 'middle');
      s += rect(250, 150, 140, 64, '#6b4a33') + t(320, 168, 'Your laptop (host)', 'font:700 11.5px var(--sans);fill:#fbf0dc', 'middle');
      s += rect(450, 150, 170, 64, '#d9703c') + t(535, 172, m[0] + ' VM', 'font:700 12px var(--sans);fill:#fbf0dc', 'middle') + t(535, 192, m[3].split(' (')[0].replace('VM ', ''), 'font:600 10.5px var(--mono);fill:#fbf0dc', 'middle');
      s += '<line x1="320" y1="48" x2="320" y2="80" stroke="' + INK + '" stroke-width="2"/><line x1="320" y1="114" x2="320" y2="150" stroke="' + INK + '" stroke-width="2"/><line x1="250" y1="97" x2="95" y2="150" stroke="' + INK + '" stroke-width="2"/>';
      if (mode === 1) s += '<line x1="390" y1="97" x2="535" y2="150" stroke="#d9703c" stroke-width="3"/>' + t(470, 112, 'own address on the LAN', 'font:700 10.5px var(--sans);fill:#d9703c');
      s += '<line x1="390" y1="182" x2="450" y2="182" stroke="#d9703c" stroke-width="3"' + (mode === 1 ? ' stroke-dasharray="5 4"' : '') + '/>';
      if (mode === 0) s += t(420, 140, 'NAT inside the host', 'font:700 10.5px var(--sans);fill:#d9703c', 'middle');
      if (mode === 2) s += t(420, 140, 'host-only link', 'font:700 10.5px var(--sans);fill:#d9703c', 'middle');
      pic.innerHTML = s + '</svg>';
      var Q = ['VM can reach the internet', 'Phone / TV can reach the VM', 'Host can reach the VM', 'VM can reach the host'];
      var r = m[2].map(function (v, i) { return [Q[i], '<span style="color:' + (v ? ok : no) + ';font-weight:700">' + (v ? '✓ yes' : '✗ no') + '</span>' + (mode === 0 && i === 1 ? ' <small>(only with port forwarding)</small>' : '') + (mode === 0 && i === 2 ? ' <small>(through port forwarding)</small>' : '')]; });
      CFV.card(out, { title: m[0], color: '#d9703c', html: '<small>' + esc(m[1]) + '</small>', rows: r });
    }
  });

  /* -------------------------------------------------- 13.4 VMs vs containers, in 3D */
  reg('vm-vs-container-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 16, lookY: 1.9, height: 350, rotX: 0.3, rotY: -0.45, hint: 'Drag to turn. Change how many apps run.' });
    var ctr = row(), stats = el('div'), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    var apps = 3, APPCOL = [C.teal, C.mustard, C.rose, C.moss, C.sky, C.plum];
    function build() {
      if (!S) return;
      S.clear();
      [-4.2, 4.2].forEach(function (x, side) {
        S.box(7.4, 0.6, 3, C.walnut).position.set(x, 0.3, 0);
        S.label('Hardware', [x - 3.5, 0.45, 1.6], 'cf-lab');
        if (side === 0) {
          S.box(7.4, 0.6, 3, C.persimmon).position.set(x, 1.0, 0); S.label('Hypervisor', [x + 3.2, 1.15, 1.6], 'cf-lab');
        } else {
          S.box(7.4, 0.6, 3, C.lake).position.set(x, 1.0, 0); S.label('Shared kernel', [x + 3.2, 1.15, 1.6], 'cf-lab');
          S.box(7.4, 0.45, 3, C.brass).position.set(x, 1.55, 0); S.label('Engine', [x - 3.2, 1.7, 1.6], 'cf-lab');
        }
        var w = 7 / apps;
        for (var i = 0; i < apps; i++) {
          var cx = x - 3.5 + w * (i + 0.5);
          if (side === 0) {
            S.box(w - 0.15, 1.2, 2.6, C.plum).position.set(cx, 1.9, 0);
            S.box(w - 0.15, 0.4, 2.6, C.oak).position.set(cx, 2.7, 0);
            S.box(w - 0.15, 0.7, 2.6, APPCOL[i % 6]).position.set(cx, 3.25, 0);
          } else {
            S.box(w - 0.15, 0.3, 2.6, C.oak).position.set(cx, 1.95, 0);
            S.box(w - 0.15, 0.7, 2.6, APPCOL[i % 6]).position.set(cx, 2.45, 0);
          }
        }
        S.label(side === 0 ? 'Virtual machines' : 'Containers', [x, side === 0 ? 4.2 : 3.4, 0], 'cf-lab');
      });
    }
    function paint() {
      ab.forEach(function (b, i) { b.classList.toggle('primary', [1, 3, 6][i] === apps); });
      SD.stats(stats, [['VMs: memory', (apps * 1.5).toFixed(1) + ' GB'], ['Containers: memory', (apps * 0.15).toFixed(2) + ' GB', 'ok'], ['VMs: start', '≈ 20 s'], ['Containers: start', '≈ 0.5 s', 'ok']]);
      CFV.card(out, { title: apps + ' app' + (apps > 1 ? 's' : '') + ', two ways', color: '#d9703c', html: '<small>Left: each VM boots its own guest OS (plum) and libraries (oak) on a hypervisor. Right: containers share one kernel and carry only their libraries (oak) and app. Rough numbers for a small web app.</small>', rows: [['Isolation', 'VMs: hardware boundary, strongest · Containers: shared kernel'], ['Other OSes', 'VMs: any OS for this CPU · Containers: same kernel type only']] });
    }
    var ab = [1, 3, 6].map(function (k) { var b = btn(k + ' app' + (k > 1 ? 's' : ''), function () { apps = k; build(); paint(); }); ctr.appendChild(b); return b; });
    build(); paint();
  });

  /* -------------------------------------------------- 13.4 namespaces: same machine, different views */
  reg('namespace-view', function (host) {
    var view = 0, out = el('div');
    var PROCS = [
      ['systemd', 1, null, null], ['sshd', 612, null, null], ['dockerd', 880, null, null], ['Xorg', 1033, null, null],
      ['nginx (shop)', 4101, 'shop', 1], ['nginx worker (shop)', 4122, 'shop', 7],
      ['python app.py (blog)', 5230, 'blog', 1], ['redis (blog)', 5251, 'blog', 12]
    ];
    var V = [
      ['Host', 'laptop', '/ (the whole host disk)', '192.168.1.20', null],
      ['Container "shop"', 'shop-7f3c', '/ (built from the nginx image)', '172.17.0.2', 'shop'],
      ['Container "blog"', 'blog-91aa', '/ (built from the python image)', '172.17.0.3', 'blog']
    ];
    SD.tabs(host, V.map(function (v) { return 'View from ' + v[0]; }), function (i) { view = i; paint(); }, 0);
    host.appendChild(out);
    function paint() {
      var v = V[view], who = v[4];
      var list = PROCS.filter(function (p) { return !who || p[2] === who; });
      var s = svgOpen(640, 46 + list.length * 24, 'Processes visible');
      s += t(16, 24, 'ps shows ' + list.length + ' process' + (list.length > 1 ? 'es' : '') + ' (PID namespace)', 'font:700 12px var(--sans);fill:' + INK);
      s += t(420, 24, 'PID', 'font:700 11px var(--sans);fill:' + SOFT) + (who ? t(500, 24, 'same process on host', 'font:700 11px var(--sans);fill:' + SOFT) : '');
      list.forEach(function (p, i) {
        var y = 36 + i * 24, col = p[2] === 'shop' ? '#3f9a8f' : p[2] === 'blog' ? '#c96f8a' : '#8b8378';
        s += rect(16, y, 600, 20, i % 2 ? '#f1e2c8' : '#ead7b6');
        s += '<circle cx="30" cy="' + (y + 10) + '" r="5" fill="' + col + '"/>' + t(42, y + 14, p[0], 'font:600 11.5px var(--mono);fill:' + INK);
        s += t(420, y + 14, who ? p[3] : p[1], 'font:700 11.5px var(--mono);fill:' + INK) + (who ? t(500, y + 14, 'PID ' + p[1], 'font:600 11px var(--mono);fill:' + SOFT) : '');
      });
      out.innerHTML = s + '</svg>';
      var card = el('div'); out.appendChild(card);
      CFV.card(card, { title: v[0], color: who === 'shop' ? '#3f9a8f' : who === 'blog' ? '#c96f8a' : '#6b4a33', rows: [['Host name (UTS)', '<code>' + v[1] + '</code>'], ['Files (mount)', esc(v[2])], ['IP address (network)', '<code>' + v[3] + '</code>'], ['Kernel', 'the same host kernel in every view']] });
    }
  });

  /* -------------------------------------------------- 13.5 image layers and the build cache, in 3D */
  reg('layer-cache-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 15, lookY: 2.6, height: 340, rotX: 0.3, rotY: -0.55, hint: 'Drag to turn. Change a file, then build.' });
    var ctr = row(), stats = el('div'), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    var GOOD = [['FROM node:20-slim', [], 0, C.walnut], ['WORKDIR /app', [], 0.1, C.slate], ['COPY package*.json ./', ['package.json'], 0.2, C.lake], ['RUN npm ci', [], 75, C.plum], ['COPY . .', ['package.json', 'server.js'], 1, C.teal], ['CMD ["node", "server.js"]', [], 0.1, C.mustard]];
    var BAD = [GOOD[0], GOOD[1], ['COPY . .', ['package.json', 'server.js'], 1, C.teal], ['RUN npm ci', [], 75, C.plum], GOOD[5]];
    var order = 'good', changed = 'server.js', blocks = [], hit = [];
    function steps() { return order === 'good' ? GOOD : BAD; }
    function build() {
      if (!S) return;
      S.clear(); blocks = [];
      steps().forEach(function (st, i) {
        var b = S.box(5.2, 0.7, 2.6, st[3]); b.position.set(0, 0.4 + i * 0.85, 0); blocks.push(b);
        S.label(st[0], [-2.5, 0.55 + i * 0.85, 1.4], 'cf-lab');
      });
    }
    function run() {
      var st = steps(), first = st.findIndex(function (s) { return s[1].indexOf(changed) >= 0; });
      hit = st.map(function (s, i) { return first >= 0 && i >= first; });
      var secs = st.reduce(function (a, s, i) { return a + (hit[i] ? s[2] : 0); }, 0) + 0.5;
      blocks.forEach(function (b, i) {
        CFV.fade(b, hit[i] ? 1 : 0.35);
        if (hit[i] && S) { var y = b.position.y; b.position.x = 4; S.moveTo(b, 0, y, 0, 300 + i * 120); }
      });
      SD.stats(stats, [['Layers reused from cache', hit.filter(function (h) { return !h; }).length], ['Layers rebuilt', hit.filter(Boolean).length, hit.filter(Boolean).length > 2 ? 'warn' : 'ok'], ['Build time (rough)', secs.toFixed(1) + ' s', secs > 30 ? 'bad' : 'ok']]);
      CFV.card(out, { title: (order === 'good' ? 'Dependencies first' : 'Source copied first') + ', ' + changed + ' changed', color: secs > 30 ? '#c0583a' : '#3f9a8f', html: '<small>Faded layers came from the cache; bright layers slid in freshly built. Docker reuses layers up to the first step whose inputs changed, and rebuilds everything after it.</small>' });
    }
    [['Change server.js', 'server.js'], ['Change package.json', 'package.json']].forEach(function (c) { ctr.appendChild(btn(c[0], function () { changed = c[1]; run(); })); });
    var ob = btn('Use the slow order', function () { order = order === 'good' ? 'bad' : 'good'; ob.textContent = order === 'good' ? 'Use the slow order' : 'Use the fast order'; build(); run(); });
    ctr.appendChild(ob);
    build(); run();
  });

  /* -------------------------------------------------- 13.6 an orchestrator reconciling desired state */
  reg('reconcile-sim', function (host) {
    var want, version, nodes, pods, log, nextId;
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function init() { want = 4; version = '1.4'; nodes = [true, true, true]; pods = []; log = ['Desired: 4 copies of shop:1.4.']; nextId = 1; reconcile(); }
    function place() { var count = [0, 0, 0]; pods.forEach(function (p) { count[p.node]++; }); var best = -1; nodes.forEach(function (up, i) { if (up && count[i] < 4 && (best < 0 || count[i] < count[best])) best = i; }); return best; }
    function reconcile() {
      var acts = [];
      pods = pods.filter(function (p) { if (!nodes[p.node]) { acts.push('pod ' + p.id + ' lost with its node'); return false; } return true; });
      var old = pods.filter(function (p) { return p.v !== version; });
      if (old.length) { var o = old[0]; pods.splice(pods.indexOf(o), 1); acts.push('rolling update: replaced pod ' + o.id + ' (' + o.v + ')'); }
      while (pods.length > want) { var r = pods.pop(); acts.push('stopped extra pod ' + r.id); }
      while (pods.length < want) { var n = place(); if (n < 0) { acts.push('no room for another pod: waiting'); break; } pods.push({ id: nextId++, node: n, v: version }); acts.push('started pod ' + (nextId - 1) + ' on node ' + (n + 1)); }
      if (!acts.length) acts.push('actual = desired: nothing to do');
      log = acts.reverse().concat(log).slice(0, 6);
      paint();
    }
    ctr.appendChild(btn('Crash a pod', function () { if (pods.length) { var i = Math.floor(pods.length / 2), p = pods.splice(i, 1)[0]; log.unshift('pod ' + p.id + ' crashed'); } paint(); }));
    ctr.appendChild(btn('Kill node 2', function () { nodes[1] = !nodes[1]; log.unshift(nodes[1] ? 'node 2 is back' : 'node 2 died'); paint(); }));
    ctr.appendChild(btn('Scale to 6', function () { want = want === 6 ? 4 : 6; log.unshift('desired copies changed to ' + want); paint(); }));
    ctr.appendChild(btn('Deploy 1.5', function () { version = version === '1.4' ? '1.5' : '1.4'; log.unshift('desired version changed to ' + version); paint(); }));
    ctr.appendChild(btn('Reconcile once', reconcile, true));
    ctr.appendChild(btn('Reset', init));
    function paint() {
      var s = svgOpen(640, 210, 'Nodes and pods');
      s += rect(16, 12, 608, 34, '#4c6b5a') + t(320, 34, 'Desired state: ' + want + ' × shop:' + version, 'font:700 12.5px var(--sans);fill:#fbf0dc', 'middle');
      nodes.forEach(function (up, i) {
        var x = 16 + i * 206;
        s += rect(x, 60, 196, 136, up ? '#e9d6b4' : '#d9c2a4', ' stroke="' + (up ? '#b08a5a' : '#c0583a') + '" stroke-width="2"' + (up ? '' : ' stroke-dasharray="6 4"'));
        s += t(x + 10, 80, 'Node ' + (i + 1) + (up ? '' : ' (down)'), 'font:700 12px var(--sans);fill:' + (up ? INK : '#c0583a'));
        pods.filter(function (p) { return p.node === i; }).forEach(function (p, k) {
          var px = x + 10 + (k % 2) * 92, py = 92 + Math.floor(k / 2) * 50;
          s += rect(px, py, 84, 42, p.v === version ? '#3f9a8f' : '#d9a53b') + t(px + 42, py + 18, 'pod ' + p.id, 'font:700 11.5px var(--sans);fill:#fbf0dc', 'middle') + t(px + 42, py + 34, 'shop:' + p.v, 'font:600 10.5px var(--mono);fill:#fbf0dc', 'middle');
        });
      });
      pic.innerHTML = s + '</svg>';
      var good = pods.filter(function (p) { return p.v === version; }).length;
      SD.stats(stats, [['Running', pods.length + ' of ' + want, pods.length === want ? 'ok' : 'warn'], ['On the desired version', good + ' of ' + pods.length, good === pods.length ? 'ok' : 'warn'], ['Nodes up', nodes.filter(Boolean).length + ' of 3']]);
      note.innerHTML = '<b>Event log (newest first)</b><br>' + log.map(esc).join('<br>') + '<br><small>Break something, then press "Reconcile once" a few times: each pass compares what runs with what you asked for and fixes one step of the difference.</small>';
    }
    init();
  });
})();

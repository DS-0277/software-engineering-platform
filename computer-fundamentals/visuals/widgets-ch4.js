/*
 * Computer Fundamentals course, chapter 4 widgets (The CPU).
 */
(function () {
  'use strict';
  function bar(label, frac, col, text) {
    return '<div class="cf-bar"><span>' + label + '</span><div class="track"><div class="fill" style="width:' + Math.max(0, Math.min(100, frac * 100)).toFixed(1) + '%;background:' + col + '"></div></div><b>' + text + '</b></div>';
  }
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }

  /* -------------------------------------------------- 4.1 a processor die in 3D */
  reg('cpu-die-3d', function (host) {
    var C = CFV.C, T, S = scene3d(host, { distance: 15, lookY: 0, height: 360, rotX: 0.75, rotY: -0.35, hint: 'Drag to turn. Click a block to learn what it does.' });
    var info = el('div'), row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' });
    host.appendChild(row); host.appendChild(info);
    var PARTS = {
      pcore: { title: 'Performance cores (P-cores)', color: C.persimmon, rows: [['Each one has', 'control unit, ALUs, FPU and vector units, registers, L1 and L2 cache'], ['Used for', 'the app you are actively using']], html: '<small>Big, fast and power-hungry. Each can run one or two threads.</small>' },
      ecore: { title: 'Efficiency cores (E-cores)', color: C.teal, rows: [['Size', 'a fraction of a P-core'], ['Used for', 'background tasks and many parallel threads']], html: '<small>Slower but far more power-efficient (lesson 3).</small>' },
      l3: { title: 'Shared L3 cache', color: C.mustard, rows: [['Typical size', '8 to 100+ MB'], ['Time to reach', 'about 10 to 20 ns']], html: '<small>Fast SRAM shared by all cores, so they do not have to wait for RAM (lesson 4).</small>' },
      mem: { title: 'Memory controller', color: C.lake, rows: [['Talks to', 'the RAM sticks or chips (DDR5, LPDDR5)'], ['Trip to RAM', 'about 80 to 100 ns']], html: '<small>Every cache miss ends up here (Chapter 6).</small>' },
      gpu: { title: 'Integrated GPU', color: C.plum, rows: [['Draws', 'the desktop, video playback, light games'], ['Shares', 'system RAM with the CPU']], html: '<small>Hundreds of small cores for parallel graphics work (Chapter 5).</small>' },
      npu: { title: 'NPU (neural processing unit)', color: C.rose, rows: [['Good at', 'matrix maths for AI: blurring video-call backgrounds, voice, image tools'], ['Why', 'far more efficient than the CPU for this work']], html: '<small>Found on most new phone and laptop chips (Chapter 5).</small>' },
      io: { title: 'I/O: PCIe, USB, display', color: C.moss, rows: [['PCIe lanes', 'to the graphics card and NVMe SSD'], ['Also', 'USB, Thunderbolt and display controllers']], html: '<small>How the chip talks to everything else (Chapter 8).</small>' }
    };
    var picks = [], lid = null;
    if (S) {
      T = S.THREE;
      var pkg = S.box(9.2, 0.35, 7.4, C.board); pkg.position.y = -0.2;
      var die = S.box(7.6, 0.18, 5.8, 0x5e5247); die.position.y = 0.06;
      function blk(id, w, d, x, z, col, h) { var m = S.box(w, h || 0.32, d, col); m.position.set(x, 0.3, z); picks.push({ obj: m, id: id }); return m; }
      for (var i = 0; i < 4; i++) blk('pcore', 1.35, 1.6, -3 + i * 1.5, -1.75, C.persimmon, 0.42);
      for (var j = 0; j < 4; j++) blk('ecore', 0.7, 0.75, -3.25 + (j % 2) * 0.8 + 0, 0.15 + Math.floor(j / 2) * 0.82, C.teal);
      blk('l3', 3.2, 1.6, 0.05, 0.5, C.mustard);
      blk('gpu', 1.9, 3.4, 2.75, -0.5, C.plum, 0.38);
      blk('npu', 1.4, 1.0, -2.85, 2.05, C.rose);
      blk('mem', 3.0, 0.7, 0.05, 2.1, C.lake);
      blk('io', 1.9, 0.9, 2.75, 2.05, C.moss);
      S.label('P-cores', [-0.75, 0.9, -1.75], 'cf-lab'); S.label('E-cores', [-2.85, 0.9, 0.55], 'cf-lab');
      S.label('L3 cache', [0.05, 0.9, 0.5], 'cf-lab'); S.label('GPU', [2.75, 0.95, -0.5], 'cf-lab');
      S.label('NPU', [-2.85, 0.9, 2.05], 'cf-lab'); S.label('Memory controller', [0.05, 0.9, 2.1], 'cf-lab'); S.label('I/O', [2.75, 0.9, 2.05], 'cf-lab');
      lid = S.box(8.4, 0.3, 6.6, C.slate); lid.position.y = 0.7;
      CFV.fade(lid, 0.92);
      for (var p = 0; p < 9; p++) for (var q = 0; q < 7; q++) { if ((p + q) % 2) continue; var pin = S.box(0.25, 0.08, 0.25, C.brass); pin.position.set(-4 + p, -0.42, -3 + q); }
      CFV.picker(S, picks, show);
    }
    var lidUp = false;
    row.appendChild(btn('Lift the lid', function () {
      lidUp = !lidUp;
      if (lid) { S.moveTo(lid, 0, lidUp ? 3.6 : 0.7, 0, 600); CFV.fade(lid, lidUp ? 0.25 : 0.92); }
      row.firstChild.textContent = lidUp ? 'Put the lid back' : 'Lift the lid';
      if (lidUp) show('pcore'); else info.innerHTML = '<div class="w-note">The metal lid (heat spreader) carries heat from the die to the cooler. Lift it to see the die.</div>';
    }, true));
    function show(id) { var p = PARTS[id]; CFV.card(info, { title: p.title, color: CFV.hex(p.color), rows: p.rows, html: p.html }); }
    info.innerHTML = '<div class="w-note">The metal lid (heat spreader) carries heat from the die to the cooler. Lift it to see the die.</div>';
  });

  /* -------------------------------------------------- 4.1 a register CPU with flags, step by step */
  var RC_PROGS = [
    { name: 'Count down from 3', prog: [['MOV', 'a', 3], ['OUT', 'a'], ['SUB', 'a', 1], ['JNZ', 1], ['HALT']] },
    { name: 'Multiply 6 × 4', prog: [['MOV', 'a', 6], ['MOV', 'b', 4], ['MOV', 'c', 0], ['ADD', 'c', 'a'], ['SUB', 'b', 1], ['JNZ', 3], ['OUT', 'c'], ['HALT']] },
    { name: 'Larger of 12 and 30', prog: [['MOV', 'a', 12], ['MOV', 'b', 30], ['CMP', 'a', 'b'], ['JLT', 5], ['OUT', 'a'], ['JMP', 7], ['OUT', 'b'], ['HALT']] }
  ];
  reg('register-cpu', function (host) {
    var tabs = el('div'), listEl = el('div', { style: 'font:600 14px var(--mono);background:#f3e4ca;border:1.5px solid #dfc39a;border-radius:12px;padding:8px' });
    var side = el('div', { class: 'cf-regs' }), note = el('div', { class: 'ww-panel', style: 'margin:0;font-size:14px' }), out = el('div', { class: 'cf-out' });
    host.appendChild(tabs);
    host.appendChild(el('div', { class: 'cf-tm', style: 'grid-template-columns:minmax(0,1fr) 240px' }, [listEl, side]));
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' });
    var bStep = btn('Step ▸', step, true), bReset = btn('Reset', reset), bRun = btn('Run to the end', function () { var n = 0; while (!st.halted && n++ < 200) step(true); paint(); });
    [bStep, bRun, bReset].forEach(function (b) { row.appendChild(b); });
    host.appendChild(row); host.appendChild(note);
    var prog, st, regEls = {};
    ['pc', 'a', 'b', 'c', 'd', 'Z', 'N'].forEach(function (r) { var b = el('b', { text: '0' }); var d = el('div', { class: 'cf-reg' }, [el('span', { text: r === 'pc' ? 'PC' : r === 'Z' ? 'Z flag (zero)' : r === 'N' ? 'N flag (negative)' : 'register ' + r }), b]); regEls[r] = { box: d, v: b }; side.appendChild(d); });
    side.appendChild(el('small', { text: 'Output', style: 'color:#7c5a33' })); side.appendChild(out);
    function reset() { st = { pc: 0, regs: { a: 0, b: 0, c: 0, d: 0 }, Z: false, N: false, out: [], halted: false, steps: 0, changed: {} }; note.innerHTML = 'Press <b>Step</b> to run one instruction: fetch it at the PC, decode it, execute it.'; paint(); }
    function val(x) { return typeof x === 'number' ? x : st.regs[x]; }
    function step(quiet) {
      if (st.halted) return;
      var ins = prog[st.pc], op = ins[0], p = ins[1], q = ins[2], at = st.pc, msg = '';
      st.changed = { pc: 1 }; st.pc++; st.steps++;
      function flags(v) { st.Z = v === 0; st.N = v < 0; st.changed.Z = st.changed.N = 1; return ' Flags: Z = ' + (st.Z ? 1 : 0) + ', N = ' + (st.N ? 1 : 0) + '.'; }
      switch (op) {
        case 'MOV': st.regs[p] = val(q); st.changed[p] = 1; msg = p + ' = ' + st.regs[p] + '.'; break;
        case 'ADD': st.regs[p] += val(q); st.changed[p] = 1; msg = p + ' = ' + p + ' + ' + q + ' = ' + st.regs[p] + '.' + flags(st.regs[p]); break;
        case 'SUB': st.regs[p] -= val(q); st.changed[p] = 1; msg = p + ' = ' + p + ' − ' + q + ' = ' + st.regs[p] + '.' + flags(st.regs[p]); break;
        case 'CMP': msg = 'Work out ' + p + ' − ' + q + ' = ' + (st.regs[p] - val(q)) + ', keep only the flags.' + flags(st.regs[p] - val(q)); break;
        case 'JMP': st.pc = p; msg = 'Always jump: PC = ' + p + '.'; break;
        case 'JZ': if (st.Z) { st.pc = p; msg = 'Z is 1, so jump: PC = ' + p + '.'; } else msg = 'Z is 0: no jump.'; break;
        case 'JNZ': if (!st.Z) { st.pc = p; msg = 'Z is 0 (the result was not zero), so jump back: PC = ' + p + '.'; } else msg = 'Z is 1: no jump, carry on.'; break;
        case 'JLT': if (st.N) { st.pc = p; msg = 'N is 1 (less than), so jump: PC = ' + p + '.'; } else msg = 'N is 0: no jump.'; break;
        case 'OUT': st.out.push(st.regs[p]); msg = 'Output ' + st.regs[p] + '.'; break;
        case 'HALT': st.halted = true; msg = 'Stop. ' + st.steps + ' instructions run.'; break;
      }
      note.innerHTML = '<b>' + at + ': ' + esc(fmt(ins)) + '</b> → ' + esc(msg);
      if (!quiet) paint();
    }
    function fmt(ins) { return ins[0] + (ins.length > 1 ? ' ' + ins.slice(1).join(', ') : ''); }
    function paint() {
      listEl.innerHTML = prog.map(function (ins, k) { var on = k === st.pc && !st.halted; return '<div style="padding:3px 8px;border-radius:7px;' + (on ? 'background:#f1dcb8;box-shadow:0 0 0 2px #c8611f inset' : '') + '"><span style="color:#a08463">' + k + '</span>&nbsp; ' + esc(fmt(ins)) + '</div>'; }).join('');
      regEls.pc.v.textContent = st.pc;
      ['a', 'b', 'c', 'd'].forEach(function (r) { regEls[r].v.textContent = st.regs[r]; });
      regEls.Z.v.textContent = st.Z ? 1 : 0; regEls.N.v.textContent = st.N ? 1 : 0;
      Object.keys(regEls).forEach(function (k) { regEls[k].box.classList.toggle('flash', !!st.changed[k]); });
      out.textContent = st.out.join('  ') || ' ';
      bStep.disabled = bRun.disabled = st.halted;
    }
    SD.tabs(tabs, RC_PROGS.map(function (p) { return p.name; }), function (k) { prog = RC_PROGS[k].prog; reset(); });
  });

  /* -------------------------------------------------- 4.2 performance calculator */
  reg('perf-calculator', function (host) {
    var A = { ghz: 5.0, ipc: 3, cores: 8 }, B = { ghz: 3.5, ipc: 6, cores: 10 }, mode = 0;
    var tabs = el('div'), grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px' }), out = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(grid); host.appendChild(out);
    [['Chip A (older design)', A, '#d9703c'], ['Chip B (newer design)', B, '#3f9a8f']].forEach(function (c) {
      var box = el('div', { class: 'cf-card', style: '--cfc:' + c[2] }, [el('b', { text: c[0] })]);
      SD.slider(box, { label: 'Clock', min: 10, max: 60, value: c[1].ghz * 10, fmt: function (v) { return (v / 10).toFixed(1) + ' GHz'; } }, function (v) { c[1].ghz = v / 10; paint(); });
      SD.slider(box, { label: 'IPC', min: 1, max: 8, value: c[1].ipc }, function (v) { c[1].ipc = v; paint(); });
      SD.slider(box, { label: 'Cores', min: 1, max: 24, value: c[1].cores }, function (v) { c[1].cores = v; paint(); });
      grid.appendChild(box);
    });
    var MODES = ['One thread (opening an app)', 'Every core (video export, 95% parallel)'];
    function rate(c) { var one = c.ipc * c.ghz; return mode === 0 ? one : one / ((1 - 0.95) + 0.95 / c.cores); }
    function paint() {
      var job = 60, ra = rate(A), rb = rate(B), ta = job / ra, tb = job / rb, mx = Math.max(ta, tb);
      out.innerHTML = '<div class="w-note">Job: 60 billion instructions. ' + (mode === 0 ? 'Only one core can help.' : 'Amdahl\'s law with 95% parallel work (lesson 3).') + '</div>' +
        bar('Chip A time', ta / mx, '#d9703c', ta.toFixed(2) + ' s') + bar('Chip B time', tb / mx, '#3f9a8f', tb.toFixed(2) + ' s') +
        '<p style="margin:6px 0 0">' + (Math.abs(ta - tb) < 0.005 ? 'A tie.' : '<b>Chip ' + (ta < tb ? 'A' : 'B') + '</b> is ' + (Math.max(ta, tb) / Math.min(ta, tb)).toFixed(2) + '× faster' + ((ta < tb) !== (A.ghz > B.ghz) && A.ghz !== B.ghz ? ', even though its clock is lower.' : '.')) + '</p>';
    }
    SD.tabs(tabs, MODES, function (k) { mode = k; paint(); });
  });

  /* -------------------------------------------------- 4.2 boost and thermal throttling */
  reg('thermal-throttle', function (host) {
    var COOL = [
      { name: 'Fanless tablet-style laptop', h: 0.25 },
      { name: 'Thin laptop with a small fan', h: 0.5 },
      { name: 'Desktop with a tower cooler', h: 2.6 }
    ];
    var tabs = el('div'), chart = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(stats); host.appendChild(chart); host.appendChild(note);
    function sim(h) {
      var T = 40, f = 5.0, clocks = [], temps = [], work = 0, LIMIT = 100, CTH = 60;
      for (var t = 0; t <= 180; t++) {
        var fs = Math.min(5.0, Math.cbrt(h * (LIMIT - 30) / 1.2));   // the clock this cooling can sustain at the limit
        if (T >= LIMIT - 0.5) f += (fs - f) * 0.35;
        var P = 1.2 * f * f * f;
        T += (P - h * (T - 30)) / CTH;
        if (T > LIMIT) T = LIMIT;
        clocks.push([t, f]); temps.push([t, T]); work += f;
      }
      return { clocks: clocks, temps: temps, avg: work / 181, end: f };
    }
    function paint(k) {
      var r = sim(COOL[k].h), first = r.clocks.findIndex(function (p) { return p[1] < 4.99; });
      chart.innerHTML = SD.chart({ w: 640, h: 250, xmax: 180, ymax: 110, xticks: [0, 30, 60, 90, 120, 150, 180], yticks: [0, 25, 50, 75, 100], xlabel: 'seconds of heavy work', ylabel: '°C  /  GHz × 20', label: 'Clock and temperature over time',
        series: [{ pts: r.temps, color: '#c96f8a', label: 'temperature °C (limit 100)' }, { pts: r.clocks.map(function (p) { return [p[0], p[1] * 20]; }), color: '#d9703c', label: 'clock (GHz × 20)' }],
        hlines: [{ y: 100, color: '#a3442f' }] });
      SD.stats(stats, [['Starts at', '5.0 GHz', 'amber'], ['After 3 minutes', r.end.toFixed(1) + ' GHz', r.end < 4 ? 'bad' : 'good'], ['Average', r.avg.toFixed(2) + ' GHz'], ['Cooling removes', '≈ ' + Math.round(COOL[k].h * 70) + ' W at the limit']]);
      note.innerHTML = first < 0 ? 'This cooler removes more heat than the chip makes at full boost, so it holds <b>5.0 GHz</b> for as long as you like.' :
        'Full boost lasts about <b>' + first + ' seconds</b>. Then the chip hits 100 °C and <b>throttles</b> down to about ' + r.end.toFixed(1) + ' GHz, the speed its cooling can sustain. Same chip, different cooling, very different sustained speed.';
    }
    SD.tabs(tabs, COOL.map(function (c) { return c.name; }), paint);
  });

  /* -------------------------------------------------- 4.3 cores and SMT threads in 3D */
  reg('cores-threads-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 15, lookY: 0, height: 330, rotX: 0.7, rotY: -0.3, hint: 'Drag to turn' });
    var tabs = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.insertBefore(tabs, host.firstChild); host.appendChild(stats); host.appendChild(note);
    var smt = false, cores = [], busy = 0, total = 0, timer;
    if (S) {
      for (var i = 0; i < 4; i++) {
        var x = -4.8 + i * 3.2, base = S.box(2.6, 0.4, 2.6, C.oak); base.position.set(x, 0, 0);
        var units = [];
        for (var u = 0; u < 3; u++) { var m = S.box(0.6, 0.6, 0.6, 0xd9c7a8); m.position.set(x - 0.8 + u * 0.8, 0.55, 0.6); units.push(m); }
        var tA = S.sphere(0.3, C.persimmon); tA.position.set(x - 0.6, 0.6, -0.6);
        var tB = S.sphere(0.3, C.lake); tB.position.set(x + 0.6, 0.6, -0.6);
        cores.push({ units: units, tB: tB });
        S.label('core ' + (i + 1), [x, -0.3, 1.9], 'cf-lab');
      }
      S.label('thread A', [-5.4, 1.4, -0.6], 'cf-lab');
    }
    function tick() {
      if (!host.isConnected) { clearInterval(timer); return; }
      var b = 0;
      cores.forEach(function (c, ci) {
        c.tB.visible = smt;
        c.units.forEach(function (m, ui) {
          var r = Math.random(), col = 0xd9c7a8;
          if (r < 0.6) col = C.persimmon; else if (smt && Math.random() < 0.4) col = C.lake;
          if (col !== 0xd9c7a8) b++;
          m.material.color.setHex(col);
          m.position.y = col !== 0xd9c7a8 ? 0.7 : 0.55;
        });
      });
      busy += b; total += 12;
      SD.stats(stats, [['Hardware threads', smt ? '8 (4 cores × 2)' : '4'], ['Execution units busy', Math.round(busy / total * 100) + '%', smt ? 'good' : 'amber'], ['Work done vs no SMT', smt ? (busy / total / 0.6).toFixed(2) + '×' : '1.00× (baseline)']]);
    }
    SD.tabs(tabs, ['SMT off: 1 thread per core', 'SMT on: 2 threads per core'], function (k) {
      smt = k === 1; busy = 0; total = 0;
      note.innerHTML = smt ? 'Each core now holds a second thread (blue). When orange stalls waiting for memory, blue fills the idle units. About <b>25% more work</b>, not double: both share the same three units.' :
        'Each core runs one thread (orange). The three small cubes are execution units. Whenever the thread waits for data, units sit idle (pale).';
      tick();
    });
    timer = setInterval(tick, 600);
  });

  /* -------------------------------------------------- 4.3 Amdahl's law */
  reg('amdahl-lab', function (host) {
    var p = 90, n = 8, sl = el('div'), chart = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(chart); host.appendChild(out);
    SD.slider(sl, { label: 'Parallel part of the job', min: 0, max: 100, value: p, fmt: function (v) { return v + '%'; } }, function (v) { p = v; paint(); });
    SD.slider(sl, { label: 'Cores', min: 1, max: 64, value: n }, function (v) { n = v; paint(); });
    function sp(pp, nn) { return 1 / ((1 - pp) + pp / nn); }
    function paint() {
      var f = p / 100, pts = [], ideal = [];
      for (var k = 1; k <= 64; k++) { pts.push([k, sp(f, k)]); ideal.push([k, k]); }
      var s = sp(f, n), lim = f < 1 ? 1 / (1 - f) : Infinity, ymax = Math.min(64, Math.max(8, Math.ceil(Math.min(lim, 64) * 1.1)));
      chart.innerHTML = SD.chart({ w: 640, h: 240, xmin: 1, xmax: 64, ymax: ymax, xticks: [1, 8, 16, 32, 48, 64], yticks: [0, ymax / 4, ymax / 2, ymax * 3 / 4, ymax].map(Math.round), xlabel: 'cores', ylabel: 'speed-up', label: 'Amdahl speed-up curve',
        series: [{ pts: ideal, color: '#b9a48a', dash: '5 5', label: 'perfect' }, { pts: pts, color: '#3f9a8f', label: p + '% parallel' }], marks: [{ x: n, color: '#d9703c', label: n + ' cores: ' + s.toFixed(1) + '×' }],
        hlines: isFinite(lim) && lim <= ymax ? [{ y: lim, color: '#a3442f', label: 'limit ' + lim.toFixed(1) + '×' }] : [] });
      var serial = (1 - f), par = f / n, tot = serial + par;
      out.innerHTML = bar('Serial part', serial / tot, '#d9703c', (serial * 100).toFixed(0) + ' s') + bar('Parallel part ÷ ' + n, par / tot, '#3f9a8f', (par * 100).toFixed(1) + ' s') +
        '<p style="margin:6px 0 0">A 100-second job now takes <b>' + (tot * 100).toFixed(1) + ' s</b>: <b>' + s.toFixed(2) + '×</b> faster' + (isFinite(lim) ? '. No number of cores can beat <b>' + lim.toFixed(1) + '×</b>, because the serial part never shrinks.' : '. Fully parallel work scales perfectly (in theory).') + '</p>';
    }
    paint();
  });

  /* -------------------------------------------------- 4.4 the memory ladder in 3D */
  reg('cache-ladder-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 17, lookY: 0.3, height: 320, rotX: 0.5, rotY: -0.12, hint: 'Drag to turn' });
    var row = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;margin:6px 0' }), info = el('div');
    host.appendChild(row); host.appendChild(info);
    var LV = [
      { id: 'L1', ns: 1, cyc: 4, human: '4 seconds', size: '48 KB', col: C.persimmon, w: 0.9, x: -4.4 },
      { id: 'L2', ns: 3.5, cyc: 14, human: '14 seconds', size: '2 MB', col: C.mustard, w: 1.2, x: -2.4 },
      { id: 'L3', ns: 12, cyc: 50, human: 'almost a minute', size: '36 MB', col: C.teal, w: 1.6, x: 0.1 },
      { id: 'RAM', ns: 90, cyc: 360, human: '6 minutes', size: '32 GB', col: C.lake, w: 2.1, x: 3.4 },
      { id: 'SSD', ns: 80000, cyc: 320000, human: 'almost 4 days', size: '1 TB', col: C.plum, w: 2.6, x: 7.4 }
    ];
    var ball = null, cpu = null, blocks = {};
    if (S) {
      cpu = S.box(1.4, 1.0, 1.4, C.walnut); cpu.position.set(-6.6, 0.5, 0);
      S.label('core', [-6.6, -0.1, 1.6], 'cf-lab');
      LV.forEach(function (l) { var b = S.box(l.w, l.w * 0.6, l.w, l.col); b.position.set(l.x, l.w * 0.3, l.z || 0); blocks[l.id] = b; S.label(l.id + ' · ' + l.size, [l.x, -0.1, (l.z || 0) + l.w / 2 + 0.9], 'cf-lab'); });
      ball = S.sphere(0.3, 0xf2b04a); ball.position.set(-6.6, 1.2, 0);
    }
    var busy = false;
    LV.forEach(function (l) {
      row.appendChild(btn('Fetch from ' + l.id, function () { go(l); }));
    });
    function go(l) {
      CFV.card(info, { title: 'A trip to ' + l.id, color: CFV.hex(l.col), rows: [['Real time', l.ns >= 1000 ? (l.ns / 1000) + ' µs' : l.ns + ' ns'], ['CPU cycles at 4 GHz', SD.fmt ? SD.fmt(l.cyc) : String(l.cyc)], ['If one cycle were 1 second', '<b>' + l.human + '</b>']],
        html: l.id === 'L1' ? '<small>Almost every access should end here.</small>' : '<small>On the way, the CPU checked ' + LV.slice(0, LV.indexOf(l)).map(function (x) { return x.id; }).join(', ') + ' and missed.</small>' });
      if (!S || busy) return;
      busy = true;
      var tm = Math.min(2600, 350 + Math.log10(l.ns + 1) * 520), y = (l.w * 0.6) + 0.35;
      S.moveTo(ball, l.x, y, l.z || 0, tm).then(function () { return S.moveTo(ball, -6.6, 1.2, 0, tm); }).then(function () { busy = false; });
    }
    info.innerHTML = '<div class="w-note">Press a button to send a request from the core. The further the level, the longer the round trip.</div>';
  });

  /* -------------------------------------------------- 4.4 cache simulator */
  reg('cache-sim', function (host) {
    var SETS = 8, LINE = 16, ways = 1, pat = 0, seq = [], pos = 0, cache, hits = 0, misses = 0, last = null;
    var tabs = el('div'), wtabs = el('div'), grid = el('div', { style: 'display:grid;gap:4px;margin:8px 0' }), stats = el('div'), note = el('div', { class: 'ww-panel' }), strip = el('div', { style: 'display:flex;flex-wrap:wrap;gap:3px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(wtabs); host.appendChild(stats); host.appendChild(grid); host.appendChild(strip);
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' });
    var bStep = btn('Next access ▸', function () { step(); paint(); }, true), bRun = btn('Run all', function () { while (pos < seq.length) step(); paint(); });
    row.appendChild(bStep); row.appendChild(bRun); row.appendChild(btn('Reset', reset));
    host.appendChild(row); host.appendChild(note);
    var PATS = [
      { name: 'Walk an array in order', gen: function () { var s = []; for (var a = 0; a < 256; a += 4) s.push(a); return s; }, why: 'Each miss brings in 16 bytes, so the next 3 reads (4 bytes each) hit: spatial locality.' },
      { name: 'Walk a grid by column', gen: function () { var s = []; for (var c = 0; c < 4; c++) for (var r = 0; r < 16; r++) s.push(r * 128 + c * 4); return s; }, why: 'Each step jumps 128 bytes, landing on a new line in the same few sets. Lines are evicted before their neighbours are used.' },
      { name: 'Reuse a small working set', gen: function () { var s = []; for (var k = 0; k < 6; k++) for (var a = 0; a < 64; a += 8) s.push(a); return s; }, why: 'The same 64 bytes are used again and again: after the first pass everything hits (temporal locality).' },
      { name: 'Two addresses that clash', gen: function () { var s = []; for (var k = 0; k < 16; k++) s.push(k % 2 ? 128 : 0); return s; }, why: 'Addresses 0 and 128 map to the same set. Direct-mapped, they keep evicting each other; with 2 ways both fit.' }
    ];
    function reset() { cache = Array.from({ length: SETS }, function () { return []; }); hits = misses = 0; pos = 0; last = null; seq = PATS[pat].gen(); paint(); }
    function step() {
      if (pos >= seq.length) return;
      var addr = seq[pos++], line = Math.floor(addr / LINE), set = line % SETS, tag = Math.floor(line / SETS), s = cache[set], at = s.indexOf(tag);
      if (at >= 0) { s.splice(at, 1); s.push(tag); hits++; last = { addr: addr, set: set, tag: tag, hit: true }; }
      else { var ev = s.length === ways ? s.shift() : null; s.push(tag); misses++; last = { addr: addr, set: set, tag: tag, hit: false, ev: ev }; }
      last.res = last.hit;
      strip.appendChild(el('span', { title: 'address ' + addr, style: 'width:12px;height:12px;border-radius:3px;background:' + (last.hit ? '#6f8f3e' : '#d9703c') }));
    }
    function paint() {
      if (pos === 0) strip.innerHTML = '';
      grid.style.gridTemplateColumns = '70px repeat(' + ways + ', minmax(0,1fr))';
      var h = '<small style="color:#7c5a33">set</small>';
      for (var w = 0; w < ways; w++) h += '<small style="color:#7c5a33">way ' + w + (w === 0 && ways > 1 ? ' (oldest)' : '') + '</small>';
      for (var s = 0; s < SETS; s++) {
        h += '<b style="font:700 13px var(--mono);align-self:center">' + s + '</b>';
        for (var k = 0; k < ways; k++) {
          var tag = cache[s][k], hot = last && last.set === s && tag === last.tag;
          h += '<div style="font:600 12.5px var(--mono);padding:6px;border-radius:8px;border:1.5px solid #dfc39a;background:' + (hot ? (last.hit ? '#d6e4bf' : '#f6c3b0') : tag == null ? '#f3e4ca' : '#fbf3e4') + '">' + (tag == null ? '–' : 'tag ' + tag + ' <small style="color:#7c5a33">bytes ' + ((tag * SETS + s) * LINE) + '–' + ((tag * SETS + s) * LINE + LINE - 1) + '</small>') + '</div>';
        }
      }
      grid.innerHTML = h;
      var n = hits + misses;
      SD.stats(stats, [['Accesses', n + ' / ' + seq.length], ['Hits', hits, 'good'], ['Misses', misses, 'bad'], ['Hit rate', n ? Math.round(hits / n * 100) + '%' : '–']]);
      note.innerHTML = (last ? '<b>Address ' + last.addr + '</b> → line ' + Math.floor(last.addr / LINE) + ', set ' + last.set + ', tag ' + last.tag + ': <b style="color:' + (last.hit ? '#4f6b2a' : '#a3442f') + '">' + (last.hit ? 'hit' : 'miss') + '</b>' + (last.ev != null ? ', evicting tag ' + last.ev : '') + '.<br>' : '8 sets, 16-byte lines. ') + '<small>' + PATS[pat].why + '</small>';
      bStep.disabled = bRun.disabled = pos >= seq.length;
    }
    SD.tabs(tabs, PATS.map(function (p) { return p.name; }), function (k) { pat = k; if (cache) reset(); });
    SD.tabs(wtabs, ['Direct-mapped (1 way)', '2-way', '4-way'], function (k) { ways = [1, 2, 4][k]; reset(); });
  });

  /* -------------------------------------------------- 4.5 pipeline lab */
  reg('pipeline-lab', function (host) {
    var PROG = [
      { t: 'LW  r1, 0(r9)', dst: 'r1', src: ['r9'], load: true },
      { t: 'ADD r2, r1, r3', dst: 'r2', src: ['r1', 'r3'] },
      { t: 'SUB r4, r2, r5', dst: 'r4', src: ['r2', 'r5'] },
      { t: 'AND r6, r7, r8', dst: 'r6', src: ['r7', 'r8'] },
      { t: 'OR  r3, r6, r4', dst: 'r3', src: ['r6', 'r4'] },
      { t: 'SW  r3, 4(r9)', dst: null, src: ['r3', 'r9'] }
    ];
    var ST = ['IF', 'ID', 'EX', 'MEM', 'WB'], COL = { IF: '#d9a53b', ID: '#3f9a8f', EX: '#d9703c', MEM: '#4f86b8', WB: '#6f8f3e', '··': '#efe0c6' };
    var mode = 1, fwd = true, cyc = 0, timer = null;
    var tabs = el('div'), ftabs = el('div'), table = el('div', { style: 'overflow-x:auto' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ftabs); host.appendChild(stats); host.appendChild(table);
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' });
    row.appendChild(btn('▶ Play', function () { clearInterval(timer); cyc = 0; paint(); timer = setInterval(function () { if (!host.isConnected) return clearInterval(timer); cyc++; paint(); if (cyc >= total()) clearInterval(timer); }, 420); }, true));
    row.appendChild(btn('Next cycle ▸', function () { clearInterval(timer); cyc = Math.min(total(), cyc + 1); paint(); }));
    row.appendChild(btn('Show all', function () { clearInterval(timer); cyc = total(); paint(); }));
    host.appendChild(row); host.appendChild(note);
    var sched;
    function plan() {
      sched = []; var t = 0;
      PROG.forEach(function (ins, i) {
        var cells = [];
        if (mode === 0) { for (var s = 0; s < 5; s++) cells.push([t + s, ST[s]]); t += 5; sched.push(cells); return; }
        var start = i === 0 ? 0 : sched[i - 1].idStart + 1, stall = 0;
        if (i > 0) {
          var prev = PROG[i - 1], prev2 = PROG[i - 2];
          if (prev.dst && ins.src.indexOf(prev.dst) >= 0) stall = fwd ? (prev.load ? 1 : 0) : 2;
          else if (!fwd && prev2 && prev2.dst && ins.src.indexOf(prev2.dst) >= 0) stall = 1;
          start = sched[i - 1].ifStart + 1;
          var minId = sched[i - 1].idStart + 1 + stall;
          cells.push([start, 'IF']);
          for (var b = start + 1; b < minId; b++) cells.push([b, '··']);
          cells.push([minId, 'ID']); cells.push([minId + 1, 'EX']); cells.push([minId + 2, 'MEM']); cells.push([minId + 3, 'WB']);
          cells.ifStart = minId - 1; cells.idStart = minId; cells.stall = stall;
        } else { cells = [[0, 'IF'], [1, 'ID'], [2, 'EX'], [3, 'MEM'], [4, 'WB']]; cells.ifStart = 0; cells.idStart = 1; cells.stall = 0; }
        sched.push(cells);
      });
    }
    function total() { var last = sched[sched.length - 1]; return last[last.length - 1][0] + 1; }
    function paint() {
      plan();
      var N = total(), stalls = sched.reduce(function (s, c) { return s + (c.stall || 0); }, 0);
      var h = '<table class="tbl" style="font:600 12px var(--mono);min-width:560px"><tr><th style="text-align:left">instruction</th>';
      for (var c = 0; c < N; c++) h += '<th style="padding:3px 2px;' + (c === cyc - 1 ? 'background:#f1dcb8' : '') + '">' + (c + 1) + '</th>';
      h += '</tr>';
      PROG.forEach(function (ins, i) {
        h += '<tr><td style="white-space:nowrap">' + esc(ins.t) + (sched[i].stall ? ' <small style="color:#a3442f">needs ' + PROG[i - 1].dst + '</small>' : '') + '</td>';
        var map = {}; sched[i].forEach(function (p) { map[p[0]] = p[1]; });
        for (var c2 = 0; c2 < N; c2++) { var s = map[c2]; h += '<td style="padding:2px;text-align:center">' + (s && c2 < cyc ? '<span style="display:block;border-radius:5px;padding:3px 0;font-size:11px;background:' + COL[s] + ';color:' + (s === '··' ? '#a3442f' : '#fbf3e4') + '">' + (s === '··' ? 'stall' : s) + '</span>' : '') + '</td>'; }
        h += '</tr>';
      });
      table.innerHTML = h + '</table>';
      SD.stats(stats, [['Instructions', PROG.length], ['Cycles', N, mode === 0 ? 'bad' : stalls ? 'amber' : 'good'], ['Stall cycles', mode === 0 ? '–' : stalls], ['Instructions per cycle', (PROG.length / N).toFixed(2)]]);
      note.innerHTML = mode === 0 ? 'Without pipelining each instruction goes through all five stages before the next starts: 6 × 5 = 30 cycles.' :
        (fwd ? 'With <b>forwarding</b>, a result jumps straight from EX to the next instruction. Only the load (LW) still costs one stall, because its data arrives a stage later (MEM).' : 'Without forwarding, an instruction must wait until the one it depends on has written back. Each red "stall" is a bubble where nothing useful happens.') +
        (mode === 0 ? '' : ' Ideal: 5 + 6 − 1 = 10 cycles.');
    }
    SD.tabs(tabs, ['Five-stage pipeline', 'No pipelining'], function (k) { mode = k === 0 ? 1 : 0; cyc = 99; paint(); });
    SD.tabs(ftabs, ['Forwarding on', 'Forwarding off'], function (k) { fwd = k === 0; cyc = 99; paint(); });
  });

  /* -------------------------------------------------- 4.5 branch predictor */
  reg('branch-predictor', function (host) {
    var PATS = [
      { name: 'Loop of 8, run 4 times', gen: function () { var s = []; for (var t = 0; t < 4; t++) { for (var i = 0; i < 7; i++) s.push(1); s.push(0); } return s; } },
      { name: 'if (x > 50) on sorted data', gen: function () { var s = []; for (var i = 0; i < 32; i++) s.push(i * 3 > 50 ? 1 : 0); return s; } },
      { name: 'if (x > 50) on random data', gen: function () { var r = DK.rng(7), s = []; for (var i = 0; i < 32; i++) s.push(r.next() < 0.5 ? 1 : 0); return s; } },
      { name: 'Taken, not taken, alternating', gen: function () { var s = []; for (var i = 0; i < 32; i++) s.push(i % 2 ? 0 : 1); return s; } }
    ];
    var NAMES = ['strongly not taken', 'weakly not taken', 'weakly taken', 'strongly taken'];
    var tabs = el('div'), fsm = el('div'), strip = el('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin:8px 0' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(fsm); host.appendChild(stats); host.appendChild(strip);
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' });
    var bStep = btn('Next branch ▸', function () { step(); paint(); }, true), bRun = btn('Run all', function () { while (pos < seq.length) step(); paint(); });
    row.appendChild(bStep); row.appendChild(bRun); host.appendChild(row); host.appendChild(note);
    var seq, pos, ctr, right, wrong, last;
    function reset(k) { seq = PATS[k].gen(); pos = 0; ctr = 2; right = wrong = 0; last = null; paint(); }
    function step() {
      if (pos >= seq.length) return;
      var guess = ctr >= 2 ? 1 : 0, act = seq[pos++], ok = guess === act;
      if (ok) right++; else wrong++;
      last = { guess: guess, act: act, ok: ok, from: ctr };
      ctr = act ? Math.min(3, ctr + 1) : Math.max(0, ctr - 1);
    }
    function paint() {
      var s = '<svg viewBox="0 0 640 120" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="2-bit counter states">';
      for (var i = 0; i < 4; i++) {
        var x = 90 + i * 153, on = ctr === i, col = i >= 2 ? '#6f8f3e' : '#d9703c';
        if (i < 3) s += '<path d="M' + (x + 52) + ' 50 H' + (x + 101) + '" stroke="#8a6b48" stroke-width="2" marker-end="url(#bpa)"/><text x="' + (x + 76) + '" y="42" text-anchor="middle" style="font:600 11px var(--sans);fill:#6b4423">taken</text><path d="M' + (x + 101) + ' 72 H' + (x + 52) + '" stroke="#8a6b48" stroke-width="2" marker-end="url(#bpa)"/><text x="' + (x + 76) + '" y="88" text-anchor="middle" style="font:600 11px var(--sans);fill:#6b4423">not taken</text>';
        s += '<rect x="' + (x - 50) + '" y="34" width="100" height="54" rx="14" fill="' + (on ? col : '#efe2cb') + '" stroke="' + col + '" stroke-width="2.5"/><text x="' + x + '" y="56" text-anchor="middle" style="font:800 15px var(--mono);fill:' + (on ? '#fbf3e4' : '#3b2a1a') + '">' + i + '</text><text x="' + x + '" y="75" text-anchor="middle" style="font:600 10.5px var(--sans);fill:' + (on ? '#fbf3e4' : '#6b4423') + '">' + NAMES[i] + '</text>';
      }
      s += '<defs><marker id="bpa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#8a6b48"/></marker></defs></svg>';
      fsm.innerHTML = s;
      strip.innerHTML = seq.map(function (a, k) {
        var done = k < pos;
        return '<span title="' + (a ? 'taken' : 'not taken') + '" style="width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;font:700 11px var(--mono);background:' + (!done ? '#efe0c6' : '#efe0c6') + ';color:#3b2a1a;border:2px solid ' + (!done ? '#dfc39a' : (k === pos - 1 && last && !last.ok) || wasWrong[k] ? '#a3442f' : '#6f8f3e') + '">' + (a ? 'T' : 'N') + '</span>';
      }).join('');
      var n = right + wrong;
      SD.stats(stats, [['Branches', n + ' / ' + seq.length], ['Right', right, 'good'], ['Wrong', wrong, 'bad'], ['Accuracy', n ? Math.round(right / n * 100) + '%' : '–'], ['Cycles wasted', wrong * 15]]);
      note.innerHTML = last ? 'Predicted <b>' + (last.guess ? 'taken' : 'not taken') + '</b> (state ' + last.from + '), actually <b>' + (last.act ? 'taken' : 'not taken') + '</b>: ' + (last.ok ? '<b style="color:#4f6b2a">right</b>, no time lost.' : '<b style="color:#a3442f">wrong</b>, the pipeline is flushed (about 15 cycles lost).') + ' Green border: right guess, red: wrong.' : 'T = taken, N = not taken. The counter starts in state 2 (weakly taken). Step through and watch it learn.';
      bStep.disabled = bRun.disabled = pos >= seq.length;
    }
    var wasWrong = {};
    var origStep = step;
    step = function () { var k = pos; origStep(); if (last && !last.ok) wasWrong[k] = true; };
    SD.tabs(tabs, PATS.map(function (p) { return p.name; }), function (k) { wasWrong = {}; reset(k); });
  });

  /* -------------------------------------------------- 4.6 the same function in different ISAs */
  reg('isa-compare', function (host) {
    var SNIPS = [
      { name: 'return a * b + 7', c: 'int f(int a, int b) { return a * b + 7; }', isas: [
        { isa: 'x86-64 (CISC)', col: '#d9703c', ins: [['imul edi, esi', '0F AF FE'], ['lea eax, [rdi+7]', '8D 47 07'], ['ret', 'C3']] },
        { isa: 'ARM64 (RISC)', col: '#3f9a8f', ins: [['mul w0, w0, w1', '1B017C00'], ['add w0, w0, #7', '11001C00'], ['ret', 'D65F03C0']] },
        { isa: 'RISC-V RV64 (RISC)', col: '#8a5a9a', ins: [['mul a0, a0, a1', '02B50533'], ['addi a0, a0, 7', '00750513'], ['ret', '00008067']] }
      ] },
      { name: 'return b + *p (read memory)', c: 'int f(int *p, int b) { return b + *p; }', isas: [
        { isa: 'x86-64 (CISC)', col: '#d9703c', ins: [['mov eax, esi', '89 F0'], ['add eax, [rdi]', '03 07'], ['ret', 'C3']], note: 'One ADD reads memory and adds in a single instruction.' },
        { isa: 'ARM64 (RISC)', col: '#3f9a8f', ins: [['ldr w8, [x0]', 'B9400008'], ['add w0, w8, w1', '0B010100'], ['ret', 'D65F03C0']], note: 'Load first, then add: only loads and stores touch memory.' },
        { isa: 'RISC-V RV64 (RISC)', col: '#8a5a9a', ins: [['lw a2, 0(a0)', '00052603'], ['add a0, a2, a1', '00B60533'], ['ret', '00008067']], note: 'Same load/store pattern as ARM.' }
      ] }
    ];
    var tabs = el('div'), body = el('div');
    host.appendChild(tabs); host.appendChild(body);
    function bytesOf(hex) { return hex.replace(/\s/g, '').length / 2; }
    SD.tabs(tabs, SNIPS.map(function (s) { return s.name; }), function (k) {
      var sn = SNIPS[k];
      body.innerHTML = '<pre class="code-block" style="margin:8px 0">' + esc(sn.c) + '</pre><div class="cf-cards">' + sn.isas.map(function (a) {
        var tot = a.ins.reduce(function (s, i) { return s + bytesOf(i[1]); }, 0);
        return '<div class="cf-card" style="--cfc:' + a.col + '"><b>' + a.isa + '</b>' + a.ins.map(function (i) {
          var n = bytesOf(i[1]);
          return '<div style="margin:5px 0"><code style="font:600 13.5px var(--mono)">' + esc(i[0]) + '</code><div style="display:flex;gap:2px;margin-top:2px">' + (i[1].indexOf(' ') > 0 ? i[1].split(' ') : i[1].match(/../g)).map(function (b) { return '<span style="font:600 11px var(--mono);padding:1px 4px;border-radius:4px;background:' + a.col + '33">' + b + '</span>'; }).join('') + '<small style="color:#7c5a33;margin-left:4px">' + n + ' byte' + (n > 1 ? 's' : '') + '</small></div></div>';
        }).join('') + '<small style="color:#7c5a33">' + a.ins.length + ' instructions, ' + tot + ' bytes' + (a.note ? '. ' + a.note : '') + '</small></div>';
      }).join('') + '</div><div class="w-note">x86 instructions vary in length (1, 2, 3 bytes here, up to 15), so the decoder must find where each one starts. ARM64 and RISC-V instructions are always 4 bytes, which makes decoding many at once easy. The bytes differ completely: machine code for one ISA is gibberish to another.</div>';
    });
  });

  /* -------------------------------------------------- 4.6 RISC-V instruction encoder */
  reg('riscv-encoder', function (host) {
    var OPS = { add: [0, 0], sub: [0, 32], xor: [4, 0], or: [6, 0], and: [7, 0] }, op = 'add', rd = 5, rs1 = 6, rs2 = 7;
    var tabs = el('div'), sl = el('div'), out = el('div');
    host.appendChild(tabs); host.appendChild(sl); host.appendChild(out);
    SD.slider(sl, { label: 'rd (destination)', min: 0, max: 31, value: rd, fmt: function (v) { return 'x' + v; } }, function (v) { rd = v; paint(); });
    SD.slider(sl, { label: 'rs1 (first source)', min: 0, max: 31, value: rs1, fmt: function (v) { return 'x' + v; } }, function (v) { rs1 = v; paint(); });
    SD.slider(sl, { label: 'rs2 (second source)', min: 0, max: 31, value: rs2, fmt: function (v) { return 'x' + v; } }, function (v) { rs2 = v; paint(); });
    function bits(v, n) { return ('0000000' + v.toString(2)).slice(-n); }
    function paint() {
      var f3 = OPS[op][0], f7 = OPS[op][1];
      var word = ((f7 << 25) | (rs2 << 20) | (rs1 << 15) | (f3 << 12) | (rd << 7) | 0x33) >>> 0;
      var F = [['funct7', bits(f7, 7), '#8a5a9a', 'picks ' + (f7 ? 'SUB' : 'the normal op')], ['rs2', bits(rs2, 5), '#4f86b8', 'x' + rs2], ['rs1', bits(rs1, 5), '#3f9a8f', 'x' + rs1], ['funct3', bits(f3, 3), '#d9a53b', 'which operation'], ['rd', bits(rd, 5), '#d9703c', 'x' + rd], ['opcode', '0110011', '#6f8f3e', 'register maths']];
      out.innerHTML = '<div class="cf-big" style="font-size:22px">' + op + ' x' + rd + ', x' + rs1 + ', x' + rs2 + '</div>' +
        '<div style="display:flex;gap:3px;flex-wrap:wrap;justify-content:center;margin:8px 0">' + F.map(function (f) {
          return '<div style="text-align:center;flex:' + f[1].length + ' 0 auto"><div style="font:800 15px var(--mono);letter-spacing:2px;padding:6px 6px;border-radius:8px;background:' + f[2] + '2e;border:2px solid ' + f[2] + '">' + f[1] + '</div><small style="display:block;font:700 11px var(--sans);color:' + f[2] + '">' + f[0] + '</small><small style="color:#7c5a33;font-size:11px">' + f[3] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="ww-panel" style="text-align:center">32-bit word: <b style="font-family:var(--mono)">0x' + word.toString(16).toUpperCase().padStart(8, '0') + '</b> = ' + word.toLocaleString('en-US') + '<br><small>x' + rd + ' = x' + rs1 + ' ' + { add: '+', sub: '−', xor: 'XOR', or: 'OR', and: 'AND' }[op] + ' x' + rs2 + (rd === 0 ? '. Note: x0 is always zero, so writing to it throws the result away.' : '') + '</small></div>';
    }
    SD.tabs(tabs, Object.keys(OPS), function (k) { op = Object.keys(OPS)[k]; paint(); });
  });
})();

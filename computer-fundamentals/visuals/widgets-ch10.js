/*
 * Computer Fundamentals course, chapter 10 widgets (Operating system core concepts).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }

  /* -------------------------------------------------- 10.1 a system call through the layers, in 3D */
  reg('syscall-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 15, lookY: 2.6, height: 360, rotX: 0.32, rotY: -0.5, hint: 'Drag to turn. Pick a request and watch it travel.' });
    var ctr = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(note);
    var LAYERS = [
      ['Hardware: CPU, RAM, SSD, screen', 0x8b8378, 0],
      ['Kernel: scheduler, memory, files, drivers', C.persimmon, 1.3],
      ['Libraries and services', C.teal, 2.6],
      ['Shell: desktop or terminal', C.lake, 3.9],
      ['Apps', C.mustard, 5.2]
    ];
    var ball = null, mode = 'user', busy = false, wall = null;
    if (S) {
      LAYERS.forEach(function (l, i) {
        var b = S.box(8 - i * 0.6, 0.5, 4.2 - i * 0.3, l[1]); b.position.set(0, l[2], 0);
        S.label(l[0], [-(8 - i * 0.6) / 2 + 0.2, l[2] + 0.55, 2.2 - i * 0.15], 'cf-lab');
      });
      wall = S.box(8.6, 0.08, 4.6, C.rose, 0.45); wall.position.set(0, 1.95, 0);
      S.label('the privilege boundary: only system calls get through', [2.4, 2.1, 2.4], 'cf-lab');
      ball = S.sphere(0.3, C.plum); ball.position.set(1.6, 6.4, 2.5);
    }
    function paint(msg) {
      SD.stats(stats, [['CPU mode', mode === 'user' ? 'user mode' : 'kernel mode', mode === 'user' ? 'ok' : 'warn'], ['Who is running', mode === 'user' ? 'the app' : 'the kernel']]);
      if (msg) note.innerHTML = msg;
    }
    function go(kind) {
      if (busy) return; busy = true;
      var steps;
      if (kind === 0) steps = [[5.8, 'user', ''], [3.25, 'user', 'The app calls a library function (open and read a file).'], [1.95, 'kernel', 'The library runs the syscall instruction: the CPU switches to kernel mode and jumps into the kernel.'], [1.3, 'kernel', 'The kernel checks permissions and finds the file\'s blocks.'], [0, 'kernel', 'The driver asks the SSD for the data (DMA, Chapter 9).'], [1.3, 'kernel', 'The data is copied into the app\'s memory.'], [5.8, 'user', 'Back in user mode: the app has its file. About a microsecond of overhead plus the time to read the SSD.']];
      else if (kind === 1) steps = [[5.8, 'user', ''], [3.25, 'user', 'The app asks the graphics library to draw a window.'], [1.95, 'kernel', 'The library makes system calls to the graphics driver.'], [0, 'kernel', 'The GPU draws it into the framebuffer.'], [5.8, 'user', 'Done: the window appears.']];
      else steps = [[5.8, 'user', ''], [2.6, 'user', 'A buggy app tries to talk to the SSD directly with a privileged instruction...'], [2.05, 'user', 'The CPU refuses: user mode cannot run it. It traps into the kernel instead.'], [5.8, 'user', 'The kernel ends the app ("Segmentation fault" or "the app quit unexpectedly"). Everything else keeps running.']];
      var chain = Promise.resolve();
      steps.forEach(function (st, i) {
        chain = chain.then(function () {
          mode = st[1];
          if (st[2]) paint(st[2]); else paint();
          if (!S) return new Promise(function (r) { setTimeout(r, 300); });
          if (ball) ball.material.color.setHex(kind === 2 && i === 2 ? 0xb5482f : mode === 'kernel' ? C.persimmon : C.plum);
          return S.moveTo(ball, 1.6, st[0] + 0.6, 2.5, i === 0 ? 10 : 900).then(function () { return new Promise(function (r) { setTimeout(r, 900); }); });
        });
      });
      chain.then(function () { busy = false; mode = 'user'; paint(); });
    }
    ctr.appendChild(btn('Read a file', function () { go(0); }, true));
    ctr.appendChild(btn('Draw a window', function () { go(1); }));
    ctr.appendChild(btn('Break the rules', function () { go(2); }));
    paint('Pick a request. The ball is the request travelling down through the layers. It turns orange while the CPU is in kernel mode.');
  });

  /* -------------------------------------------------- 10.2 process states */
  reg('process-states', function (host) {
    var NAMES = [['editor', '#d9703c'], ['music', '#3f9a8f'], ['browser', '#4f86b8'], ['compiler', '#8a5a9a']];
    var procs, log, rng, auto = 0;
    function reset() { procs = NAMES.map(function (n) { return { name: n[0], col: n[1], st: 'ready' }; }); log = 'Four processes are ready. One core. Press Step to let the scheduler and the world do their thing.'; rng = DK.rng(5); }
    var row = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(row); host.appendChild(pic); host.appendChild(note);
    var POS = { ready: [140, 130], running: [490, 130], waiting: [300, 290], terminated: [535, 290] };
    function step() {
      var running = procs.filter(function (p) { return p.st === 'running'; })[0];
      var r = rng.next(), msgs = [];
      if (running) {
        if (running.name === 'compiler' && r < 0.12) { running.st = 'terminated'; msgs.push('compiler finished and exited (code 0).'); }
        else if (r < 0.55) { running.st = 'waiting'; msgs.push(running.name + ' asked for something slow (a file or the network) and is now waiting.'); }
        else { running.st = 'ready'; msgs.push(running.name + '\'s time slice ran out: back to ready.'); }
      }
      procs.forEach(function (p) { if (p.st === 'waiting' && p !== running && rng.next() < 0.4) { p.st = 'ready'; msgs.push(p.name + '\'s data arrived: it is ready again.'); } });
      var ready = procs.filter(function (p) { return p.st === 'ready' && p !== running; });
      if (!ready.length) ready = procs.filter(function (p) { return p.st === 'ready'; });
      if (ready.length) { var pick = ready[Math.floor(rng.next() * ready.length)]; pick.st = 'running'; msgs.push('The scheduler picked ' + pick.name + ' to run.'); }
      else msgs.push('Nothing is ready: the core sleeps until an interrupt.');
      log = msgs.join(' ');
      paint();
    }
    function paint() {
      var s = svgOpen(640, 360, 'Process state diagram');
      var arrows = [['ready', 'running', 'scheduled', -18], ['running', 'ready', 'time slice used up', 18], ['running', 'waiting', 'waits for I/O', 0], ['waiting', 'ready', 'I/O done', 0], ['running', 'terminated', 'exits', 0]];
      s += '<defs><marker id="psa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#9c7b55"/></marker></defs>';
      arrows.forEach(function (a) {
        var p = POS[a[0]], q = POS[a[1]], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, off = a[3];
        function ex(u, v) { return Math.min(Math.abs(92 / (u || 1e-9)), Math.abs(52 / (v || 1e-9))); }
        var e = ex(ux, uy), x1 = p[0] + ux * e, y1 = p[1] + uy * e + off, x2 = q[0] - ux * e, y2 = q[1] - uy * e + off;
        s += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#9c7b55" stroke-width="2" marker-end="url(#psa)"/>';
        s += '<text x="' + ((x1 + x2) / 2 - uy * 30) + '" y="' + ((y1 + y2) / 2 + (off ? off * 0.7 : ux * 26) + 4) + '" text-anchor="middle" style="font:600 10.5px var(--sans);fill:#7c5a33">' + a[2] + '</text>';
      });
      Object.keys(POS).forEach(function (k) {
        var p = POS[k];
        s += '<rect x="' + (p[0] - 90) + '" y="' + (p[1] - 50) + '" width="180" height="100" rx="16" fill="' + (k === 'running' ? '#f0d5b8' : '#ecdcc0') + '" stroke="#cdb48c" stroke-width="2"/>';
        s += '<text x="' + p[0] + '" y="' + (p[1] - 30) + '" text-anchor="middle" style="font:700 12px var(--sans);fill:#6b4423">' + k.toUpperCase() + (k === 'running' ? ' (1 core)' : '') + '</text>';
        var here = procs.filter(function (q) { return q.st === k; });
        here.forEach(function (q, i) {
          var x = p[0] + (here.length > 1 ? (i % 2 ? 33 : -33) : 0), y = p[1] - 14 + Math.floor(i / 2) * 30;
          s += '<rect x="' + (x - 31) + '" y="' + y + '" width="62" height="25" rx="12" fill="' + q.col + '"/><text x="' + x + '" y="' + (y + 17) + '" text-anchor="middle" style="font:700 10.5px var(--sans);fill:#fbf3e4">' + q.name + '</text>';
        });
      });
      s += '<text x="140" y="28" text-anchor="middle" style="font:600 11px var(--sans);fill:#7c5a33">new processes start here</text><line x1="140" y1="34" x2="140" y2="78" stroke="#9c7b55" stroke-width="2" marker-end="url(#psa)"/>';
      pic.innerHTML = s + '</svg>';
      note.innerHTML = log;
    }
    row.appendChild(btn('Step', function () { step(); }, true));
    row.appendChild(btn('Play / pause', function () { if (auto) { clearInterval(auto); auto = 0; } else auto = setInterval(function () { if (!host.isConnected) { clearInterval(auto); return; } step(); }, 1100); }));
    row.appendChild(btn('Reset', function () { reset(); paint(); }));
    reset(); paint();
  });

  /* -------------------------------------------------- 10.2 a process tree */
  reg('process-tree', function (host) {
    var BASE = [[1, 0, 'launchd'], [40, 1, 'WindowServer'], [50, 1, 'Finder'], [60, 1, 'Dock'], [80, 1, 'Terminal'], [81, 80, 'zsh'], [90, 81, 'node server.js'], [91, 90, 'node worker'], [92, 90, 'node worker'], [95, 81, 'vim notes.md'], [100, 1, 'Safari'], [101, 100, 'Safari tab: mail'], [102, 100, 'Safari tab: news']];
    var procs, sel = 90, log;
    function reset() { procs = BASE.map(function (p) { return { pid: p[0], ppid: p[1], name: p[2], alive: true }; }); log = 'Click a process to select it, then end it.'; }
    var row = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(row); host.appendChild(pic); host.appendChild(note);
    function kids(pid) { return procs.filter(function (p) { return p.ppid === pid; }); }
    function kill(pid) { var p = procs.filter(function (q) { return q.pid === pid; })[0]; if (!p || !p.alive) return 0; p.alive = false; var n = 1; kids(pid).forEach(function (k) { n += kill(k.pid); }); return n; }
    function paint() {
      var s = svgOpen(640, 360, 'Process tree'), y = 22, rows = [];
      (function walk(pid, depth) { var p = procs.filter(function (q) { return q.pid === pid; })[0]; rows.push([p, depth]); kids(pid).forEach(function (k) { walk(k.pid, depth + 1); }); })(1, 0);
      rows.forEach(function (r, i) {
        var p = r[0], x = 20 + r[1] * 36, yy = 14 + i * 26, isSel = p.pid === sel;
        if (r[1] > 0) s += '<path d="M' + (x - 22) + ' ' + (yy - 8) + ' L' + (x - 22) + ' ' + (yy + 9) + ' L' + (x - 4) + ' ' + (yy + 9) + '" stroke="#cdb48c" stroke-width="1.5" fill="none"/>';
        s += '<g data-pid="' + p.pid + '" style="cursor:pointer"><rect x="' + x + '" y="' + yy + '" width="' + (p.name.length * 7.6 + 70) + '" height="20" rx="10" fill="' + (!p.alive ? '#ddd0b8' : isSel ? '#d9703c' : '#3f9a8f') + '" stroke="' + (isSel ? '#3b2a1a' : 'none') + '" stroke-width="2"/>';
        s += '<text x="' + (x + 10) + '" y="' + (yy + 14) + '" style="font:600 11.5px var(--mono);fill:' + (p.alive ? '#fbf3e4' : '#a08463') + (p.alive ? '' : ';text-decoration:line-through') + '">' + p.pid + '  ' + esc(p.name) + '</text></g>';
      });
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('g[data-pid]').forEach(function (g) { g.addEventListener('click', function () { sel = +g.getAttribute('data-pid'); var p = procs.filter(function (q) { return q.pid === sel; })[0]; log = '<b>' + esc(p.name) + '</b> (PID ' + p.pid + '), parent PID ' + p.ppid + ', ' + kids(p.pid).length + ' child process' + (kids(p.pid).length === 1 ? '' : 'es') + '.'; paint(); }); });
      note.innerHTML = log;
    }
    row.appendChild(btn('End the selected process (and its children)', function () {
      if (sel === 1) { log = 'PID 1 is the first process, started by the kernel at boot. Ending it would shut the whole system down, so the OS refuses.'; paint(); return; }
      var n = kill(sel); log = n ? 'Ended ' + n + ' process' + (n === 1 ? '' : 'es') + '. When a parent goes, its children are usually ended too (closing a terminal stops the programs running in it).' : 'That process has already ended.'; paint();
    }, true));
    row.appendChild(btn('Reset', function () { reset(); paint(); }));
    reset(); paint();
  });

  /* -------------------------------------------------- 10.3 scheduling strategies on a Gantt chart */
  reg('scheduler-sim', function (host) {
    var jobs = [['export', 12, '#d9703c'], ['email', 3, '#3f9a8f'], ['save', 2, '#4f86b8'], ['music', 5, '#8a5a9a']];
    var algo = 2, slice = 2, sw = 0;
    var t1 = el('div'), sliders = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(sliders); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    jobs.forEach(function (j, i) { SD.slider(sliders, { label: j[0] + ' needs', min: 1, max: 15, step: 1, value: j[1], fmt: function (v) { return v + ' ms'; } }, function (v) { jobs[i][1] = v; paint(); }); });
    var sliceS = SD.slider(sliders, { label: 'Round robin time slice', min: 1, max: 8, step: 1, value: slice, fmt: function (v) { return v + ' ms'; } }, function (v) { slice = v; paint(); });
    SD.slider(sliders, { label: 'Cost of each context switch', min: 0, max: 1, step: 0.25, value: sw, fmt: function (v) { return v + ' ms'; } }, function (v) { sw = v; paint(); });
    function simulate() {
      var segs = [], time = 0, finish = {}, switches = 0;
      var list = jobs.map(function (j, i) { return { i: i, left: j[1] }; });
      if (algo === 1) list.sort(function (a, b) { return a.left - b.left || a.i - b.i; });
      if (algo < 2) {
        list.forEach(function (j, k) { if (k > 0) { segs.push([-1, time, time + sw]); time += sw; switches++; } segs.push([j.i, time, time + j.left]); time += j.left; finish[j.i] = time; });
      } else {
        var q = list.slice(), last = -1;
        while (q.length) {
          var j = q.shift(), run = Math.min(slice, j.left);
          if (last !== -1 && last !== j.i) { segs.push([-1, time, time + sw]); time += sw; switches++; }
          segs.push([j.i, time, time + run]); time += run; j.left -= run; last = j.i;
          if (j.left > 0) q.push(j); else finish[j.i] = time;
        }
      }
      return { segs: segs, time: time, finish: finish, switches: switches };
    }
    function paint() {
      var r = simulate(), total = r.time, X = function (t) { return 110 + t / Math.max(total, 1) * 510; };
      var s = svgOpen(640, 70 + jobs.length * 34, 'Scheduling timeline');
      jobs.forEach(function (j, i) {
        var y = 20 + i * 34;
        s += '<text x="100" y="' + (y + 17) + '" text-anchor="end" style="font:700 12px var(--sans);fill:#3b2a1a">' + j[0] + '</text><line x1="110" x2="620" y1="' + (y + 12) + '" y2="' + (y + 12) + '" stroke="#e5d3b3"/>';
      });
      r.segs.forEach(function (g) {
        if (g[0] < 0) { s += '<rect x="' + X(g[1]) + '" y="14" width="' + Math.max(0.5, X(g[2]) - X(g[1])) + '" height="' + (jobs.length * 34) + '" fill="#c96f8a" opacity="0.25"/>'; return; }
        var y = 20 + g[0] * 34;
        s += '<rect x="' + X(g[1]).toFixed(1) + '" y="' + (y + 2) + '" width="' + Math.max(1, X(g[2]) - X(g[1])).toFixed(1) + '" height="20" rx="4" fill="' + jobs[g[0]][2] + '"/>';
      });
      jobs.forEach(function (j, i) { var y = 20 + i * 34, f = r.finish[i]; s += '<text x="' + Math.min(X(f) + 4, 606) + '" y="' + (y + 17) + '" style="font:700 10.5px var(--mono);fill:#3b2a1a">' + f + '</text>'; });
      var H = 70 + jobs.length * 34;
      s += '<text x="110" y="' + (H - 14) + '" style="font:600 10.5px var(--sans);fill:#7c5a33">0 ms</text><text x="620" y="' + (H - 14) + '" text-anchor="end" style="font:600 10.5px var(--sans);fill:#7c5a33">' + total + ' ms</text>';
      pic.innerHTML = s + '</svg>';
      var waits = jobs.map(function (j, i) { return r.finish[i] - j[1]; }), avgW = waits.reduce(function (a, b) { return a + b; }, 0) / jobs.length;
      var avgT = jobs.reduce(function (a, j, i) { return a + r.finish[i]; }, 0) / jobs.length;
      var firstResp = Math.max.apply(null, jobs.map(function (j, i) { return r.segs.filter(function (g) { return g[0] === i; })[0][1]; }));
      SD.stats(stats, [['Average waiting', avgW.toFixed(1) + ' ms'], ['Average turnaround', avgT.toFixed(1) + ' ms'], ['Longest wait for a first turn', firstResp.toFixed(1) + ' ms', firstResp > 10 ? 'bad' : 'ok'], ['Context switches', r.switches]]);
      note.innerHTML = ['First come, first served: each job runs to the end in arrival order. A long job at the front makes everyone else wait (the convoy effect).', 'Shortest job first: the lowest average wait, but only if you know how long jobs take, and long jobs can wait forever if short ones keep arriving.', 'Round robin: everyone gets a turn every few milliseconds, so every app feels responsive, at the cost of more switches (pink) and later finishes for long jobs. Try a 1 ms slice with a switch cost.'][algo];
      sliceS.input.disabled = algo !== 2;
    }
    SD.tabs(t1, ['First come, first served', 'Shortest job first', 'Round robin'], function (i) { algo = i; paint(); }, 2);
  });

  /* -------------------------------------------------- 10.4 Unix permission bits */
  reg('permission-bits', function (host) {
    var bits = [1, 1, 0, 1, 0, 0, 1, 0, 0], isDir = false;
    var t1 = el('div'), pic = el('div'), out = el('div');
    host.appendChild(t1); host.appendChild(pic); host.appendChild(out);
    var WHO = ['Owner (ada)', 'Group (staff: bob)', 'Others (eve)'];
    function paint() {
      var L = isDir ? ['r: list files', 'w: add and delete', 'x: enter the folder'] : ['r: read', 'w: change', 'x: run'];
      var s = svgOpen(640, 210, 'Permission bits');
      WHO.forEach(function (w, i) { s += '<text x="20" y="' + (78 + i * 46) + '" style="font:700 12.5px var(--sans);fill:#3b2a1a">' + w + '</text>'; });
      L.forEach(function (l, j) { s += '<text x="' + (255 + j * 130) + '" y="30" text-anchor="middle" style="font:700 12px var(--sans);fill:#6b4423">' + l + '</text>'; });
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        var on = bits[i * 3 + j], x = 205 + j * 130, y = 52 + i * 46;
        s += '<g data-b="' + (i * 3 + j) + '" style="cursor:pointer"><rect x="' + x + '" y="' + y + '" width="100" height="36" rx="10" fill="' + (on ? ['#d9703c', '#3f9a8f', '#8a5a9a'][j] : '#efe2ca') + '" stroke="#cdb48c"/><text x="' + (x + 50) + '" y="' + (y + 23) + '" text-anchor="middle" style="font:700 14px var(--mono);fill:' + (on ? '#fbf3e4' : '#b59a76') + '">' + (on ? 'rwx'[j] + ' (' + [4, 2, 1][j] + ')' : '–') + '</text></g>';
      }
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('g[data-b]').forEach(function (g) { g.addEventListener('click', function () { var k = +g.getAttribute('data-b'); bits[k] = bits[k] ? 0 : 1; paint(); }); });
      var str = (isDir ? 'd' : '-') + bits.map(function (b, k) { return b ? 'rwx'[k % 3] : '-'; }).join('');
      var oct = [0, 1, 2].map(function (i) { return bits[i * 3] * 4 + bits[i * 3 + 1] * 2 + bits[i * 3 + 2]; }).join('');
      var warn = bits[7] ? ' <b style="color:#a0402a">Others can write: anyone on the computer can change or delete this.</b>' : '';
      var known = { '644': 'the usual setting for normal files', '755': 'the usual setting for programs, scripts and folders', '600': 'private: only the owner can read or write (SSH keys)', '700': 'a private folder or script', '777': 'everyone can do everything: almost always a mistake', '640': 'owner writes, group reads, others nothing' };
      if (isDir) { known = { '755': 'the usual setting for folders: everyone can look in, only the owner can change', '700': 'a private folder', '777': 'everyone can add and delete: almost always a mistake', '750': 'owner and group can enter, others cannot' }; if (!bits[2]) warn += ' <b style="color:#a0402a">Without x, even the owner cannot open this folder.</b>'; }
      CFV.card(out, { title: str + '   =   chmod ' + oct, color: '#3f9a8f', html: '<small>' + (known[oct] ? 'This is ' + known[oct] + '.' : 'Click the boxes to switch permissions on and off.') + warn + '</small>', rows: WHO.map(function (w, i) { var b = bits.slice(i * 3, i * 3 + 3); var can = []; if (b[0]) can.push(isDir ? 'list' : 'read'); if (b[1]) can.push(isDir ? 'add/delete files' : 'change'); if (b[2]) can.push(isDir ? 'enter' : 'run'); return [w, can.length ? can.join(', ') : 'nothing']; }) });
    }
    SD.tabs(t1, ['A file', 'A folder'], function (i) { isDir = i === 1; paint(); });
  });

  /* -------------------------------------------------- 10.5 a race condition, step by step */
  reg('race-sim', function (host) {
    var useLock = false, st;
    var t1 = el('div'), ctr = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' }), hist = el('div');
    host.appendChild(t1); host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note); host.appendChild(hist);
    var STEPS = ['read count into my register', 'add 1 to my register', 'write my register back to count'];
    function reset() { st = { count: 0, lock: -1, th: [{ pc: 0, reg: null, wait: false }, { pc: 0, reg: null, wait: false }], log: [] }; }
    function prog() { return useLock ? ['take the lock'].concat(STEPS, ['give the lock back']) : STEPS; }
    function step(t, s) {
      var th = s.th[t], P = prog(); if (th.pc >= P.length) return false;
      var what = P[th.pc];
      if (what === 'take the lock') { if (s.lock !== -1 && s.lock !== t) { th.wait = true; return 'wait'; } s.lock = t; th.wait = false; }
      else if (what === 'give the lock back') s.lock = -1;
      else if (what === STEPS[0]) th.reg = s.count;
      else if (what === STEPS[1]) th.reg += 1;
      else s.count = th.reg;
      th.pc++; s.log.push(t); return true;
    }
    var bA = btn('Step thread A', function () { var r = step(0, st); if (r === 'wait') st.msg = 'Thread A has to wait: B holds the lock.'; else st.msg = ''; paint(); }, true);
    var bB = btn('Step thread B', function () { var r = step(1, st); if (r === 'wait') st.msg = 'Thread B has to wait: A holds the lock.'; else st.msg = ''; paint(); }, true);
    ctr.appendChild(bA); ctr.appendChild(bB);
    ctr.appendChild(btn('Try the bad order', function () { reset(); if (useLock) { step(0, st); step(0, st); step(1, st); st.msg = 'B tried to start in the middle of A, but had to wait.'; } else { step(0, st); step(1, st); step(0, st); step(1, st); step(0, st); step(1, st); st.msg = 'Both read 0 before either wrote. One update is lost.'; } paint(); }));
    ctr.appendChild(btn('Reset', function () { reset(); paint(); }));
    ctr.appendChild(btn('Run 1,000 random runs', function () { runMany(); }));
    function paint() {
      var P = prog(), s = svgOpen(640, 70 + P.length * 34, 'Two threads adding to one counter');
      ['Thread A', 'Thread B'].forEach(function (n, t) {
        var x = t ? 420 : 20, th = st.th[t];
        s += '<text x="' + (x + 100) + '" y="24" text-anchor="middle" style="font:700 13px var(--sans);fill:' + (t ? '#3f9a8f' : '#d9703c') + '">' + n + '   register: ' + (th.reg === null ? '–' : th.reg) + '</text>';
        P.forEach(function (p, k) {
          var y = 38 + k * 34, done = k < th.pc, now = k === th.pc, col = t ? '#3f9a8f' : '#d9703c';
          s += '<rect x="' + x + '" y="' + y + '" width="200" height="28" rx="8" fill="' + (done ? col : now ? (th.wait ? '#e8c3cd' : '#f3dfbd') : '#efe2ca') + '" stroke="' + (now ? col : '#d9c3a0') + '" stroke-width="' + (now ? 2 : 1) + '"/><text x="' + (x + 100) + '" y="' + (y + 18) + '" text-anchor="middle" style="font:600 10.5px var(--sans);fill:' + (done ? '#fbf3e4' : '#3b2a1a') + '">' + p + '</text>';
        });
      });
      s += '<rect x="250" y="50" width="140" height="70" rx="14" fill="#f3dfbd" stroke="#c8a46e" stroke-width="2"/><text x="320" y="74" text-anchor="middle" style="font:700 11px var(--sans);fill:#7c5a33">shared count</text><text x="320" y="106" text-anchor="middle" style="font:700 26px var(--mono);fill:#3b2a1a">' + st.count + '</text>';
      if (useLock) s += '<text x="320" y="146" text-anchor="middle" style="font:700 12px var(--sans);fill:' + (st.lock < 0 ? '#3f7a4a' : '#a0402a') + '">lock: ' + (st.lock < 0 ? 'free' : 'held by ' + 'AB'[st.lock]) + '</text>';
      pic.innerHTML = s + '</svg>';
      var P2 = prog(), done = st.th[0].pc >= P2.length && st.th[1].pc >= P2.length;
      SD.stats(stats, [['Count now', st.count], ['Expected at the end', 2], ['Result', done ? (st.count === 2 ? 'correct' : 'lost update') : 'running', done ? (st.count === 2 ? 'ok' : 'bad') : null]]);
      note.innerHTML = (st.msg ? '<b>' + esc(st.msg) + '</b> ' : '') + (useLock ? 'With a lock, only one thread can be between "take" and "give back", so the read, add and write happen as one unbroken step.' : 'count = count + 1 is really three steps. If the other thread runs between your read and your write, its update is overwritten.');
    }
    function runMany() {
      var R = DK.rng(Date.now() % 100000), N = 5, buckets = {}, P = prog();
      for (var r = 0; r < 1000; r++) {
        var s = { count: 0, lock: -1, th: [{ pc: 0, reg: null }, { pc: 0, reg: null }], log: [] };
        var reps = [0, 0];
        while (reps[0] < N || reps[1] < N) {
          var t = R.next() < 0.5 ? 0 : 1; if (reps[t] >= N) t = 1 - t;
          step(t, s);
          if (s.th[t].pc >= P.length) { s.th[t].pc = 0; reps[t]++; }
        }
        buckets[s.count] = (buckets[s.count] || 0) + 1;
      }
      var keys = []; for (var v = 2; v <= 2 * N; v++) keys.push(v);
      var mx = Math.max.apply(null, keys.map(function (k) { return buckets[k] || 0; }));
      var sv = svgOpen(640, 190, 'Results of 1,000 random runs');
      keys.forEach(function (k, i) { var c = buckets[k] || 0, h = c / mx * 110, x = 28 + i * 66; sv += '<rect x="' + x + '" y="' + (140 - h) + '" width="50" height="' + h + '" rx="5" fill="' + (k === 2 * N ? '#3f9a5a' : '#c96f8a') + '"/><text x="' + (x + 25) + '" y="' + (134 - h) + '" text-anchor="middle" style="font:700 11px var(--mono);fill:#3b2a1a">' + c + '</text><text x="' + (x + 25) + '" y="158" text-anchor="middle" style="font:700 12px var(--mono);fill:#3b2a1a">' + k + '</text>'; });
      sv += '<text x="320" y="180" text-anchor="middle" style="font:600 11px var(--sans);fill:#7c5a33">final count when each thread adds 1 five times (correct answer: 10)</text>';
      hist.innerHTML = sv + '</svg>';
    }
    SD.tabs(t1, ['No lock', 'With a lock'], function (i) { useLock = i === 1; reset(); hist.innerHTML = ''; paint(); });
  });

  /* -------------------------------------------------- 10.5 deadlock with two locks */
  reg('deadlock-sim', function (host) {
    var same = false, st;
    var t1 = el('div'), ctr = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function plan(t) { var a = same || t === 0 ? ['file', 'printer'] : ['printer', 'file']; return ['lock ' + a[0], 'lock ' + a[1], 'print the file', 'unlock both']; }
    function reset() { st = { owner: { file: -1, printer: -1 }, pc: [0, 0], wait: [null, null] }; }
    function step(t, s) {
      var P = plan(t), k = s.pc[t]; if (k >= P.length) return;
      if (k < 2) { var L = P[k].slice(5); if (s.owner[L] !== -1 && s.owner[L] !== t) { s.wait[t] = L; return; } s.owner[L] = t; s.wait[t] = null; }
      if (k === 3) { ['file', 'printer'].forEach(function (L) { if (s.owner[L] === t) s.owner[L] = -1; }); }
      s.pc[t]++;
    }
    function stuck(s) { return s.wait[0] && s.wait[1] && s.owner[s.wait[0]] === 1 && s.owner[s.wait[1]] === 0; }
    var runs = null;
    ctr.appendChild(btn('Step thread A', function () { step(0, st); paint(); }, true));
    ctr.appendChild(btn('Step thread B', function () { step(1, st); paint(); }, true));
    ctr.appendChild(btn('Try A, B, A, B', function () { reset(); step(0, st); step(1, st); step(0, st); step(1, st); paint(); }));
    ctr.appendChild(btn('Reset', function () { reset(); paint(); }));
    ctr.appendChild(btn('Run 500 random runs', function () {
      var R = DK.rng(Date.now() % 100000), dead = 0;
      for (var r = 0; r < 500; r++) { var s = { owner: { file: -1, printer: -1 }, pc: [0, 0], wait: [null, null] }; for (var g = 0; g < 40 && (s.pc[0] < 4 || s.pc[1] < 4); g++) { var t = R.next() < 0.5 ? 0 : 1; if (s.pc[t] >= 4) t = 1 - t; step(t, s); if (stuck(s)) { dead++; break; } } }
      runs = dead; paint();
    }));
    function paint() {
      var s = svgOpen(640, 230, 'Two threads and two locks'), d = stuck(st);
      var LK = { file: [320, 60, '#4f86b8'], printer: [320, 165, '#8a5a9a'] }, TH = [[90, 112, '#d9703c', 'Thread A'], [550, 112, '#3f9a8f', 'Thread B']];
      Object.keys(LK).forEach(function (L) {
        var p = LK[L], o = st.owner[L];
        if (o >= 0) s += '<line x1="' + TH[o][0] + '" y1="' + TH[o][1] + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="' + TH[o][2] + '" stroke-width="5" stroke-linecap="round"/>';
      });
      [0, 1].forEach(function (t) { var L = st.wait[t]; if (L) s += '<line x1="' + TH[t][0] + '" y1="' + TH[t][1] + '" x2="' + LK[L][0] + '" y2="' + LK[L][1] + '" stroke="' + (d ? '#a0402a' : TH[t][2]) + '" stroke-width="3" stroke-dasharray="7 6"/>'; });
      Object.keys(LK).forEach(function (L) { var p = LK[L]; s += '<rect x="' + (p[0] - 62) + '" y="' + (p[1] - 22) + '" width="124" height="44" rx="12" fill="' + p[2] + '"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" style="font:700 13px var(--sans);fill:#fbf3e4">' + L + ' lock</text>'; });
      TH.forEach(function (h, t) {
        var P = plan(t), k = st.pc[t];
        s += '<circle cx="' + h[0] + '" cy="' + h[1] + '" r="40" fill="' + h[2] + '"/><text x="' + h[0] + '" y="' + (h[1] + 5) + '" text-anchor="middle" style="font:700 13px var(--sans);fill:#fbf3e4">' + h[3] + '</text>';
        s += '<text x="' + h[0] + '" y="' + (h[1] + 62) + '" text-anchor="middle" style="font:600 11px var(--sans);fill:#3b2a1a">' + (k >= P.length ? 'finished' : st.wait[t] ? 'waiting for ' + st.wait[t] : 'next: ' + P[k]) + '</text>';
      });
      if (d) s += '<text x="320" y="122" text-anchor="middle" style="font:800 15px var(--sans);fill:#a0402a">DEADLOCK</text>';
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Thread A order', plan(0).slice(0, 2).map(function (x) { return x.slice(5); }).join(' then ')], ['Thread B order', plan(1).slice(0, 2).map(function (x) { return x.slice(5); }).join(' then ')], ['State', d ? 'stuck forever' : st.pc[0] >= 4 && st.pc[1] >= 4 ? 'both finished' : 'running', d ? 'bad' : st.pc[0] >= 4 && st.pc[1] >= 4 ? 'ok' : null], ['Deadlocks in random runs', runs === null ? 'not run yet' : runs + ' of 500', runs ? 'bad' : runs === 0 ? 'ok' : null]]);
      note.innerHTML = same ? 'Both threads take the locks in the same order: file, then printer. Whoever gets the file lock first also gets the printer, so a circle of waiting can never form.' : 'Each thread holds one lock and waits for the other one. Neither will ever let go, so both wait forever. A solid line means "holds", a dashed line means "waiting for".';
    }
    SD.tabs(t1, ['Opposite order', 'Same order for everyone'], function (i) { same = i === 1; runs = null; reset(); paint(); });
  });

  /* -------------------------------------------------- 10.6 a small pretend terminal */
  reg('terminal-sim', function (host) {
    var FS, cwd;
    function fresh() {
      FS = { '/': ['home'], '/home': ['ada'], '/home/ada': ['notes.txt', 'shopping.txt', 'projects'], '/home/ada/projects': ['todo.txt'] };
      FS.files = { '/home/ada/notes.txt': 'buy milk\ncall mum\nfix the bike\nmilk the cows', '/home/ada/shopping.txt': 'milk\nbread\neggs\napples', '/home/ada/projects/todo.txt': 'write report\nbackup photos' };
      cwd = '/home/ada';
    }
    fresh();
    var term = el('div', { style: 'background:#3a2c20;color:#f1dfc0;font:13px/1.5 var(--mono);border-radius:12px;padding:12px 14px;height:280px;overflow:auto;border:2px solid #6b4f36' });
    var row = el('div', { class: 'w-row', style: 'gap:8px;margin:8px 0;align-items:center' });
    var inp = el('input', { type: 'text', 'aria-label': 'Type a command', placeholder: 'type a command, then press Enter (try: help)', style: 'flex:1;font:13px var(--mono);padding:8px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    var chips = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap' });
    row.appendChild(inp); row.appendChild(btn('Run', function () { run(inp.value); }, true));
    host.appendChild(term); host.appendChild(row); host.appendChild(chips);
    ['pwd', 'ls', 'cat notes.txt', 'grep milk notes.txt', 'cat shopping.txt | wc -l', 'cd projects', 'cd ..', 'echo hello > hi.txt', 'mkdir photos', 'ls /'].forEach(function (c) { chips.appendChild(btn(c, function () { run(c); })); });
    function abs(p) {
      if (!p || p === '~') return '/home/ada';
      var parts = (p[0] === '/' ? p : cwd + '/' + p).split('/'), out = [];
      parts.forEach(function (x) { if (!x || x === '.') return; if (x === '..') out.pop(); else out.push(x); });
      return '/' + out.join('/');
    }
    function isDir(p) { return !!FS[p]; }
    function parent(p) { var i = p.lastIndexOf('/'); return i <= 0 ? '/' : p.slice(0, i); }
    function base(p) { return p.slice(p.lastIndexOf('/') + 1); }
    function print(html) { term.insertAdjacentHTML('beforeend', '<div>' + html + '</div>'); term.scrollTop = term.scrollHeight; }
    function cmd(words, stdin) {
      var c = words[0], a = words.slice(1);
      if (c === 'help') return 'pwd  ls  cd  mkdir  cat  echo  grep  wc -l  clear\nUse | to pipe and > to save output to a file.';
      if (c === 'pwd') return cwd;
      if (c === 'ls') { var d = abs(a[0] || '.'); if (!isDir(d)) return { err: 'ls: ' + (a[0] || '.') + ': No such file or directory' }; return FS[d].slice().sort().map(function (n) { return isDir(d === '/' ? '/' + n : d + '/' + n) ? n + '/' : n; }).join('  '); }
      if (c === 'cd') { var t = abs(a[0]); if (!isDir(t)) return { err: 'cd: ' + a[0] + ': No such directory' }; cwd = t; return ''; }
      if (c === 'mkdir') { if (!a[0]) return { err: 'mkdir: missing folder name' }; var m = abs(a[0]); if (isDir(m) || FS.files[m] !== undefined) return { err: 'mkdir: ' + a[0] + ': File exists' }; if (!isDir(parent(m))) return { err: 'mkdir: no such parent folder' }; FS[m] = []; FS[parent(m)].push(base(m)); return ''; }
      if (c === 'cat') { if (!a[0]) return stdin || ''; var f = abs(a[0]); if (FS.files[f] === undefined) return { err: 'cat: ' + a[0] + ': ' + (isDir(f) ? 'Is a directory' : 'No such file or directory') }; return FS.files[f]; }
      if (c === 'echo') return a.join(' ');
      if (c === 'grep') { if (!a[0]) return { err: 'usage: grep word [file]' }; var src = a[1] ? FS.files[abs(a[1])] : stdin; if (src === undefined) return { err: 'grep: ' + a[1] + ': No such file or directory' }; return (src || '').split('\n').filter(function (l) { return l.indexOf(a[0]) >= 0; }).join('\n'); }
      if (c === 'wc') { var src2 = a[1] ? FS.files[abs(a[1])] : a[0] && a[0] !== '-l' ? FS.files[abs(a[0])] : stdin; if (src2 === undefined) return { err: 'wc: no such file' }; return String(src2 ? src2.split('\n').length : 0); }
      return { err: c + ': command not found (try help)' };
    }
    function run(line) {
      line = (line || '').trim(); inp.value = ''; if (!line) return;
      print('<span style="color:#9fd3c7">ada@computer</span>:<span style="color:#f0b77e">' + esc(cwd.replace('/home/ada', '~')) + '</span>$ ' + esc(line));
      if (line === 'clear') { term.innerHTML = ''; return; }
      var target = null, m = line.match(/^(.*?)\s*>\s*(\S+)\s*$/);
      if (m) { line = m[1]; target = m[2]; }
      var out = null;
      var parts = line.split('|');
      for (var i = 0; i < parts.length; i++) {
        var words = parts[i].trim().split(/\s+/).filter(Boolean);
        if (!words.length) { print('<span style="color:#f2a7a0">syntax error near |</span>'); return; }
        var r = cmd(words, out);
        if (r && r.err) { print('<span style="color:#f2a7a0">' + esc(r.err) + '</span>'); return; }
        out = r;
      }
      if (target) {
        var f = abs(target);
        if (isDir(f)) { print('<span style="color:#f2a7a0">' + esc(target) + ': Is a directory</span>'); return; }
        if (FS.files[f] === undefined) { if (!isDir(parent(f))) { print('<span style="color:#f2a7a0">no such folder</span>'); return; } FS[parent(f)].push(base(f)); }
        FS.files[f] = out; return;
      }
      if (out) print(esc(out).replace(/\n/g, '<br>'));
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(inp.value); });
    print('<span style="color:#d8c3a0">A pretend terminal. Nothing here touches your real computer. Type <b>help</b> or press a button below.</span>');
  });
})();

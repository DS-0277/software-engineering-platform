/*
 * Computer Fundamentals course, chapter 6 widgets (Memory).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function bar(label, frac, col, text) {
    return '<div class="cf-bar"><span>' + label + '</span><div class="track"><div class="fill" style="width:' + Math.max(0, Math.min(100, frac * 100)).toFixed(1) + '%;background:' + col + '"></div></div><b>' + text + '</b></div>';
  }

  /* -------------------------------------------------- 6.1 RAM speed and channels */
  reg('ram-bandwidth', function (host) {
    var KITS = [['DDR4-2666 CL19', 2666, 19], ['DDR4-3200 CL16', 3200, 16], ['DDR5-4800 CL40', 4800, 40], ['DDR5-6000 CL30', 6000, 30], ['LPDDR5X-8533 (laptop, soldered)', 8533, 0]];
    var kit = 3, ch = 2;
    var t1 = el('div'), t2 = el('div'), slots = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(t1); host.appendChild(t2); host.appendChild(slots); host.appendChild(out);
    function paint() {
      var k = KITS[kit], bw = k[1] * 8 * ch / 1000, lat = k[2] ? k[2] * 2000 / k[1] : null;
      var s = '<svg viewBox="0 0 640 120" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="Memory channels"><rect x="20" y="30" width="120" height="60" rx="10" fill="#d9703c"/><text x="80" y="58" text-anchor="middle" style="font:700 13px var(--sans);fill:#fbf3e4">CPU</text><text x="80" y="75" text-anchor="middle" style="font:600 10.5px var(--sans);fill:#fbf3e4">memory controller</text>';
      for (var c = 0; c < 4; c++) {
        var y = 18 + c * 24, on = c < ch;
        s += '<line x1="140" x2="420" y1="' + (y + 6) + '" y2="' + (y + 6) + '" stroke="' + (on ? '#3f9a8f' : '#d8c6a6') + '" stroke-width="' + (on ? 5 : 2) + '"' + (on ? '' : ' stroke-dasharray="4 4"') + '/>';
        s += '<rect x="430" y="' + y + '" width="180" height="13" rx="3" fill="' + (on ? '#4c6b5a' : '#e6d6b8') + '"/>';
        if (on) for (var j = 0; j < 8; j++) s += '<rect x="' + (438 + j * 21) + '" y="' + (y + 2) + '" width="16" height="9" rx="1.5" fill="#2d251e"/>';
        s += '<text x="280" y="' + (y + 2) + '" text-anchor="middle" style="font:600 10.5px var(--mono);fill:' + (on ? '#2f6b62' : '#a08463') + '">channel ' + (c + 1) + (on ? ' · ' + (k[1] * 8 / 1000).toFixed(1) + ' GB/s' : ' (empty)') + '</text>';
      }
      slots.innerHTML = s + '</svg>';
      out.innerHTML = bar('Bandwidth', bw / 140, '#3f9a8f', bw.toFixed(1) + ' GB/s') + (lat ? bar('True latency', lat / 20, '#d9703c', lat.toFixed(1) + ' ns') : '') +
        '<p style="margin:6px 0 0">' + k[1] + ' MT/s × 8 bytes × ' + ch + ' channel' + (ch > 1 ? 's' : '') + ' = <b>' + bw.toFixed(1) + ' GB/s</b>.' + (lat ? ' Latency: CL' + k[2] + ' × 2000 ÷ ' + k[1] + ' = <b>' + lat.toFixed(1) + ' ns</b>. Notice how latency hardly changes between generations, while bandwidth climbs.' : ' Soldered LPDDR trades upgradability for speed and low power.') + '</p>';
    }
    SD.tabs(t1, KITS.map(function (k) { return k[0]; }), function (i) { kit = i; paint(); }, 3);
    SD.tabs(t2, ['1 stick (single channel)', '2 sticks (dual channel)', '4 channels (workstation)'], function (i) { ch = [1, 2, 4][i]; paint(); }, 1);
  });

  /* -------------------------------------------------- 6.1 memory modules in 3D */
  reg('dimm-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 13, lookY: 0.4, height: 320, rotX: 0.5, rotY: -0.35, hint: 'Drag to turn. Click a part.' });
    var tabs = el('div'), info = el('div');
    host.insertBefore(tabs, host.firstChild); host.appendChild(info);
    var KINDS = [
      { name: 'DIMM (desktop)', w: 9, h: 2.2, chips: 8, note: 'About 13 cm long, 288 pins on DDR4 and DDR5. Pushes into a motherboard slot; you can add or swap sticks.' },
      { name: 'SO-DIMM (some laptops)', w: 4.6, h: 2.0, chips: 4, note: 'About 7 cm long. Clips in at an angle. Becoming rarer as laptops get thinner.' },
      { name: 'Soldered LPDDR (thin laptops, phones)', w: 0, h: 0, chips: 4, note: 'Chips soldered straight onto the board next to the processor, or into its package. Lower power, faster, but you cannot upgrade it.' }
    ];
    var picks = [];
    var PARTS = {
      chip: ['DRAM chip', C.walnut, 'Billions of capacitor cells, each one bit. Several chips together supply the 64 bits of one transfer.'],
      pcb: ['Circuit board', C.board, 'Wires every chip to the contacts.'],
      pins: ['Gold contacts', C.brass, 'Carry data, addresses, commands and power to and from the memory controller. A notch stops you inserting the wrong generation.'],
      pmic: ['Power chip (PMIC)', C.mustard, 'New in DDR5: the stick regulates its own voltage.'],
      cpu: ['Processor', C.persimmon, 'With soldered LPDDR, the memory sits millimetres away: shorter wires mean less power and higher speed.']
    };
    function build(k) {
      if (!S) return;
      S.clear(); picks.length = 0;
      var K = KINDS[k];
      if (K.w) {
        var pcb = S.box(K.w, K.h, 0.12, C.board); pcb.position.set(0, K.h / 2, 0); picks.push({ obj: pcb, id: 'pcb' });
        var pins = S.box(K.w - 0.4, 0.3, 0.13, C.brass); pins.position.set(0, 0.15, 0); picks.push({ obj: pins, id: 'pins' });
        var notch = S.box(0.15, 0.35, 0.16, 0xe8dcc6); notch.position.set(K.w * 0.08, 0.15, 0);
        for (var i = 0; i < K.chips; i++) { var ch = S.box(0.8, 1.0, 0.12, C.walnut); ch.position.set(-K.w / 2 + 0.7 + i * (K.w - 1.4) / Math.max(1, K.chips - 1), K.h / 2 + 0.15, 0.12); picks.push({ obj: ch, id: 'chip' }); }
        if (k === 0) { var pm = S.box(0.45, 0.45, 0.1, C.mustard); pm.position.set(0.1, K.h - 0.35, 0.12); picks.push({ obj: pm, id: 'pmic' }); }
        S.label(K.name, [0, K.h + 0.9, 0], 'cf-lab');
      } else {
        var board = S.box(9, 0.15, 5, C.board); board.position.set(0, 0, 0); picks.push({ obj: board, id: 'pcb' });
        var cpu = S.box(2.4, 0.3, 2.4, C.persimmon); cpu.position.set(0, 0.22, 0); picks.push({ obj: cpu, id: 'cpu' });
        [[-2.2, -1.2], [-2.2, 1.2], [2.2, -1.2], [2.2, 1.2]].forEach(function (p) { var m = S.box(1.3, 0.22, 1.0, C.walnut); m.position.set(p[0], 0.18, p[1]); picks.push({ obj: m, id: 'chip' }); });
        S.label('processor', [0, 0.9, 0], 'cf-lab'); S.label('LPDDR chips', [-2.2, 0.8, -1.2], 'cf-lab');
      }
      info.innerHTML = '<div class="ww-panel">' + K.note + ' <small>Click a part for details.</small></div>';
    }
    if (S) CFV.picker(S, picks, function (id) { var p = PARTS[id]; CFV.card(info, { title: p[0], color: CFV.hex(p[1]), html: '<small>' + p[2] + '</small>' }); });
    SD.tabs(tabs, KINDS.map(function (k) { return k.name; }), build);
  });

  /* -------------------------------------------------- 6.2 the memory pyramid */
  reg('memory-pyramid', function (host) {
    var L = [
      ['Registers', 0.3, '~1 KB', 'part of the CPU', 'no', '1 second', '#d9703c'],
      ['CPU cache', 4, 'up to ~100 MB', 'part of the CPU', 'no', '13 seconds', '#d9a53b'],
      ['RAM', 100, '8 to 128 GB', 'a few $ per GB', 'no', '5½ minutes', '#3f9a8f'],
      ['NVMe SSD', 50000, '0.5 to 4 TB', '~5 to 10 ¢ per GB', 'yes', 'almost 2 days', '#4f86b8'],
      ['Hard disk', 8e6, '2 to 24 TB', '~1 to 3 ¢ per GB', 'yes', '10 months', '#8a5a9a'],
      ['Cloud storage', 8e7, 'unlimited', 'monthly fee', 'yes', 'about 8½ years', '#8b8378']
    ];
    var tabs = el('div'), pic = el('div'), info = el('div'), sel = 2, mode = 0;
    host.appendChild(tabs); host.appendChild(pic); host.appendChild(info);
    function fmtNs(ns) { return ns < 1000 ? ns + ' ns' : ns < 1e6 ? (ns / 1000) + ' µs' : (ns / 1e6) + ' ms'; }
    function paint() {
      var s = '<svg viewBox="0 0 640 300" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="Memory hierarchy pyramid">';
      L.forEach(function (l, i) {
        var y = 20 + i * 44, top = 40 + i * 38, bot = 40 + (i + 1) * 38, cx = 290;
        s += '<path data-i="' + i + '" style="cursor:pointer" d="M' + (cx - top) + ' ' + y + ' H' + (cx + top) + ' L' + (cx + bot) + ' ' + (y + 40) + ' H' + (cx - bot) + ' Z" fill="' + l[6] + '" opacity="' + (i === sel ? 1 : 0.72) + '" stroke="' + (i === sel ? '#3b2a1a' : 'none') + '" stroke-width="2.5"/>';
        s += '<text x="' + cx + '" y="' + (y + 25) + '" text-anchor="middle" style="pointer-events:none;font:700 13px var(--sans);fill:#fbf3e4">' + l[0] + '</text>';
        var val = mode === 0 ? fmtNs(l[1]) : mode === 1 ? l[2] : mode === 2 ? l[3] : (l[4] === 'yes' ? 'keeps data ✓' : 'forgets ✗');
        s += '<text x="' + (cx + bot + 14) + '" y="' + (y + 25) + '" style="font:600 12.5px var(--mono);fill:#3b2a1a">' + val + '</text>';
      });
      s += '<text x="18" y="20" style="font:700 11px var(--sans);fill:#6b4423">faster, smaller, pricier ↑</text><text x="18" y="292" style="font:700 11px var(--sans);fill:#6b4423">slower, bigger, cheaper ↓</text>';
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('path').forEach(function (p) { p.addEventListener('click', function () { sel = +p.getAttribute('data-i'); paint(); }); });
      var l = L[sel];
      CFV.card(info, { title: l[0], color: l[6], rows: [['Time to reach', fmtNs(l[1])], ['If a register took 1 second', '<b>' + l[5] + '</b>'], ['Typical size', l[2]], ['Cost', l[3]], ['Keeps data without power', l[4]]] });
    }
    SD.tabs(tabs, ['Speed', 'Size', 'Cost', 'Power off?'], function (k) { mode = k; paint(); });
  });

  /* -------------------------------------------------- 6.3 page tables for two processes */
  reg('page-table-sim', function (host) {
    var P = { A: { 0: 5, 1: 2, 2: 7, 3: null }, B: { 0: 1, 1: 6, 2: 3, 3: 5 } };
    var COLS = { A: '#d9703c', B: '#4f86b8' }, proc = 'A', addr = 0x1A2C, tlb = [];
    var tabs = el('div'), sl = el('div'), pic = el('div'), note = el('div', { class: 'ww-panel' }), stats = el('div');
    host.appendChild(tabs); host.appendChild(sl); host.appendChild(stats); host.appendChild(pic); host.appendChild(note);
    SD.slider(sl, { label: 'Virtual address', min: 0, max: 16383, step: 4, value: addr, fmt: function (v) { return '0x' + v.toString(16).toUpperCase().padStart(4, '0') + ' (page ' + Math.floor(v / 4096) + ', offset ' + (v % 4096) + ')'; } }, function (v) { addr = v; paint(true); });
    var hits = 0, misses = 0;
    function paint(access) {
      var page = Math.floor(addr / 4096), off = addr % 4096, frame = P[proc][page], key = proc + page, hit = tlb.indexOf(key) >= 0;
      if (access && frame != null) { if (hit) hits++; else { misses++; tlb.push(key); if (tlb.length > 3) tlb.shift(); } }
      var s = '<svg viewBox="0 0 640 260" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="Virtual pages mapped to physical frames">';
      ['A', 'B'].forEach(function (pr, k) {
        var x = k ? 530 : 20;
        s += '<text x="' + (x + 45) + '" y="20" text-anchor="middle" style="font:700 12px var(--sans);fill:' + COLS[pr] + '">process ' + pr + '</text>';
        for (var pg = 0; pg < 4; pg++) {
          var y = 30 + pg * 52, f = P[pr][pg], cur = pr === proc && pg === page;
          s += '<rect x="' + x + '" y="' + y + '" width="90" height="42" rx="8" fill="' + (cur ? COLS[pr] : '#fbf3e4') + '" stroke="' + COLS[pr] + '" stroke-width="2"/><text x="' + (x + 45) + '" y="' + (y + 26) + '" text-anchor="middle" style="font:600 12px var(--mono);fill:' + (cur ? '#fbf3e4' : '#3b2a1a') + '">page ' + pg + '</text>';
          if (f != null) {
            var fy = 22 + f * 29 + 12, x0 = k ? x : x + 90, x1 = k ? 385 : 255, mid = (x0 + x1) / 2;
            s += '<path d="M' + x0 + ' ' + (y + 21) + ' C' + mid + ' ' + (y + 21) + ', ' + mid + ' ' + fy + ', ' + x1 + ' ' + fy + '" fill="none" stroke="' + COLS[pr] + '" stroke-width="' + (cur ? 3.5 : 1.3) + '" opacity="' + (cur ? 1 : 0.45) + '"/>';
          } else s += '<text x="' + (k ? x - 6 : x + 98) + '" y="' + (y + 26) + '" text-anchor="' + (k ? 'end' : 'start') + '" style="font:600 10.5px var(--sans);fill:#a3442f">on disk</text>';
        }
      });
      s += '<text x="320" y="16" text-anchor="middle" style="font:700 12px var(--sans);fill:#3b2a1a">physical RAM</text>';
      for (var fr = 0; fr < 8; fr++) {
        var owner = null; ['A', 'B'].forEach(function (pr) { for (var g in P[pr]) if (P[pr][g] === fr) owner = owner ? 'shared' : pr; });
        var curF = frame === fr;
        s += '<rect x="255" y="' + (22 + fr * 29) + '" width="130" height="24" rx="5" fill="' + (curF ? COLS[proc] : owner === 'shared' ? '#e7d3ee' : owner ? '#f1e4cf' : '#efe6d6') + '" stroke="#c9ad84"/><text x="320" y="' + (38 + fr * 29) + '" text-anchor="middle" style="font:600 11.5px var(--mono);fill:' + (curF ? '#fbf3e4' : '#3b2a1a') + '">frame ' + fr + (owner === 'shared' ? ' (shared)' : '') + '</text>';
      }
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['TLB (last 3 translations)', tlb.join(' ') || '–'], ['TLB hits', hits, 'good'], ['TLB misses', misses, 'amber']]);
      var phys = frame != null ? frame * 4096 + off : null;
      note.innerHTML = frame == null ? '<b style="color:#a3442f">Page fault!</b> Page ' + page + ' of process ' + proc + ' is not in RAM. The OS pauses the process, reads the page from storage into a free frame, updates the page table, and lets it continue.' :
        '<b>Process ' + proc + '</b>: page ' + page + ' → frame ' + frame + '. Physical address = ' + frame + ' × 4096 + ' + off + ' = <b>0x' + phys.toString(16).toUpperCase() + '</b>. ' + (hit ? 'The TLB already knew this page: no table lookup needed.' : 'TLB miss: the MMU read the page table, then cached the answer in the TLB.') +
        (frame === 5 ? ' Frame 5 is <b>shared</b> by both processes, like a shared library.' : '');
    }
    SD.tabs(tabs, ['Process A', 'Process B'], function (k) { proc = k ? 'B' : 'A'; paint(true); });
  });

  /* -------------------------------------------------- 6.4 memory pressure */
  reg('memory-pressure', function (host) {
    var RAM = 8, APPS = [['Browser, 20 tabs', 3.2, '#d9703c'], ['Video call', 1.5, '#3f9a8f'], ['Photo editor', 2.6, '#8a5a9a'], ['Music', 0.6, '#d9a53b'], ['Chat app', 0.9, '#c96f8a'], ['Code editor', 1.4, '#4f86b8'], ['Game', 4.5, '#6f8f3e']];
    var open = [], active = null;
    var row = el('div', { class: 'ww-choices', style: 'margin:6px 0' }), ramEl = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { class: 'w-note', text: 'Click apps to open or close them (8 GB laptop). The app you opened last is the one you are using.' }));
    host.appendChild(row); host.appendChild(stats); host.appendChild(ramEl); host.appendChild(note);
    var btns = APPS.map(function (a, i) { var b = el('button', { type: 'button', class: 'ww-choice', text: a[0] + ' (' + a[1] + ' GB)', onclick: function () { toggle(i); } }); row.appendChild(b); return b; });
    function toggle(i) { var k = open.indexOf(i); if (k >= 0) { open.splice(k, 1); if (active === i) active = open[open.length - 1] == null ? null : open[open.length - 1]; } else { open.push(i); active = i; } paint(); }
    function paint() {
      btns.forEach(function (b, i) { b.classList.toggle('on', open.indexOf(i) >= 0); });
      var sys = 1.5, free = RAM - sys, segs = [], comp = 0, swap = 0;
      var order = open.slice().sort(function (a, b) { return (b === active) - (a === active); });   // active app first, then most recently opened
      order = [order[0]].concat(open.slice().reverse().filter(function (x) { return x !== order[0]; })).filter(function (x) { return x != null; });
      order.forEach(function (i) {
        var gb = APPS[i][1];
        if (gb <= free) { segs.push([APPS[i][0], gb, APPS[i][2], 'ram']); free -= gb; }
        else if (i !== active && gb / 2.2 <= free) { segs.push([APPS[i][0] + ' (compressed)', gb / 2.2, APPS[i][2], 'comp']); free -= gb / 2.2; comp += gb; }
        else { var part = Math.max(0, free); if (part > 0.05) { segs.push([APPS[i][0], part, APPS[i][2], 'ram']); free -= part; } swap += gb - part; segs.push([APPS[i][0] + ' (swapped)', gb - part, APPS[i][2], 'swap']); }
      });
      var cache = Math.max(0, free);
      var ram = '<div style="display:flex;height:40px;border-radius:9px;overflow:hidden;border:2px solid #c9ad84;background:#efe0c6"><div title="System" style="width:' + (sys / RAM * 100) + '%;background:#8b8378"></div>' +
        segs.filter(function (s) { return s[3] !== 'swap'; }).map(function (s) { return '<div title="' + esc(s[0]) + '" style="width:' + (s[1] / RAM * 100) + '%;background:' + s[2] + (s[3] === 'comp' ? ';background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.35) 0 4px,transparent 4px 9px)' : '') + '"></div>'; }).join('') +
        '<div title="File cache" style="width:' + (cache / RAM * 100) + '%;background:repeating-linear-gradient(90deg,#e8dcc6 0 6px,#efe6d6 6px 12px)"></div></div>';
      var sw = segs.filter(function (s) { return s[3] === 'swap'; });
      ram += '<div style="margin:6px 0 0;font-size:13px;color:#6b4423">Swap file on SSD: ' + (sw.length ? sw.map(function (s) { return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;margin:2px;background:' + s[2] + '55;border:1.5px dashed ' + s[2] + '">' + esc(s[0]) + ' ' + s[1].toFixed(1) + ' GB</span>'; }).join('') : 'empty') + '</div>';
      ramEl.innerHTML = ram;
      var activeSwapped = active != null && sw.some(function (s) { return s[0].indexOf(APPS[active][0]) === 0; });
      var lvl = activeSwapped || swap > 4 ? ['red', 'Red: thrashing', '#a3442f'] : comp || swap ? ['yellow', 'Yellow: compressing and swapping idle apps', '#b9741c'] : ['green', 'Green: everything fits', '#4f6b2a'];
      SD.stats(stats, [['Memory pressure', lvl[1], lvl[2]], ['Compressed', comp.toFixed(1) + ' GB'], ['Swap used', swap.toFixed(1) + ' GB', swap ? 'amber' : 'good'], ['File cache', cache.toFixed(1) + ' GB']]);
      note.innerHTML = { green: 'All open apps fit in RAM. Spare RAM is used as file cache, so "used" looks high, but that is good.', yellow: 'RAM is full. Idle apps are compressed (striped) or moved to swap. Switching to them takes a moment, but what you are using now is fast.', red: 'The app you are using does not fit in RAM. Pages are constantly swapped in and out: thrashing. Close apps, or this laptop needs more memory.' }[lvl[0]] + (active != null ? ' <small>In use: <b>' + esc(APPS[active][0]) + '</b>.</small>' : '');
    }
    toggle(0); toggle(1);
  });

  /* -------------------------------------------------- 6.5 stack and heap */
  reg('stack-heap-viz', function (host) {
    var CODE = ['function makeUser(name) {', '  const user = { name, tags: [] };', '  return user;', '}', 'function main() {', '  let count = 1;', '  const u = makeUser("Ada");', '  makeUser("temp");', '  count = count + 1;', '}', 'main();'];
    var STEPS = [
      { line: 10, stack: [], heap: [], note: 'The program starts. The stack is empty; the heap is empty.' },
      { line: 4, stack: [['main', ['count = 1']]], heap: [], note: '<b>main()</b> is called: a stack frame is pushed holding its local variable count.' },
      { line: 0, stack: [['main', ['count = 1', 'u = ?']], ['makeUser', ['name = "Ada"']]], heap: [], note: 'main calls <b>makeUser("Ada")</b>: a second frame is pushed on top, with its argument.' },
      { line: 1, stack: [['main', ['count = 1', 'u = ?']], ['makeUser', ['name = "Ada"', 'user → #1']]], heap: [['#1', '{ name: "Ada", tags: #2 }', 1], ['#2', '[]', 1]], note: 'The object and its array are created on the <b>heap</b>. The local variable user only holds a <i>reference</i> to it.' },
      { line: 6, stack: [['main', ['count = 1', 'u → #1']]], heap: [['#1', '{ name: "Ada", tags: #2 }', 1], ['#2', '[]', 1]], note: 'makeUser returns: its frame is popped and gone. The heap object survives, because main\'s u now refers to it.' },
      { line: 7, stack: [['main', ['count = 1', 'u → #1']]], heap: [['#1', '{ name: "Ada", tags: #2 }', 1], ['#2', '[]', 1], ['#3', '{ name: "temp", tags: #4 }', 0], ['#4', '[]', 0]], note: 'makeUser("temp") runs and returns, but nobody keeps the result. Objects #3 and #4 are now <b>unreachable</b>: garbage.' },
      { line: 8, stack: [['main', ['count = 2', 'u → #1']]], heap: [['#1', '{ name: "Ada", tags: #2 }', 1], ['#2', '[]', 1]], note: 'The <b>garbage collector</b> marks everything reachable from the stack (#1, and #2 through it) and frees the rest.' },
      { line: 10, stack: [], heap: [], note: 'main returns. Its frame is popped, nothing refers to #1 any more, and the next collection frees it too.' }
    ];
    var k = 0, code = el('pre', { class: 'code-block', style: 'margin:0;font-size:12.5px;overflow-x:auto' }), stackEl = el('div'), heapEl = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { style: 'display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr);gap:10px' }, [code, el('div', {}, [el('b', { text: 'Stack (newest on top)' }), stackEl]), el('div', {}, [el('b', { text: 'Heap' }), heapEl])]));
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' }), bBack = btn('◂ Back', function () { k = Math.max(0, k - 1); paint(); }), bNext = btn('Next ▸', function () { k = Math.min(STEPS.length - 1, k + 1); paint(); }, true);
    row.appendChild(bBack); row.appendChild(bNext); host.appendChild(row); host.appendChild(note);
    function paint() {
      var s = STEPS[k];
      code.innerHTML = CODE.map(function (l, i) { return '<div style="padding:0 6px;border-radius:5px;' + (i === s.line ? 'background:#f1dcb8;box-shadow:0 0 0 2px #c8611f inset' : '') + '">' + esc(l) + '</div>'; }).join('');
      stackEl.innerHTML = s.stack.length ? s.stack.slice().reverse().map(function (f, i) { return '<div class="cf-card" style="--cfc:' + (i === 0 ? '#d9703c' : '#d9a53b') + ';margin:6px 0"><b>' + f[0] + '()</b>' + f[1].map(function (v) { return '<code style="display:block;font:600 12.5px var(--mono)">' + esc(v) + '</code>'; }).join('') + '</div>'; }).join('') : '<div class="w-note">empty</div>';
      heapEl.innerHTML = s.heap.length ? s.heap.map(function (h) { return '<div class="cf-card" style="--cfc:' + (h[2] ? '#3f9a8f' : '#a3442f') + ';margin:6px 0;' + (h[2] ? '' : 'opacity:.75;border-style:dashed') + '"><b>' + h[0] + (h[2] ? '' : ' (garbage)') + '</b><code style="font:600 12.5px var(--mono)">' + esc(h[1]) + '</code></div>'; }).join('') : '<div class="w-note">empty</div>';
      note.innerHTML = '<small>Step ' + (k + 1) + ' of ' + STEPS.length + '.</small> ' + s.note;
      bBack.disabled = k === 0; bNext.disabled = k === STEPS.length - 1;
    }
    paint();
  });
})();

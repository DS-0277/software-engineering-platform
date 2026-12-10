/* Python course, Chapter 7 widgets: timelines (async / GIL), Big-O chart */
(function () {
  'use strict';

  /* ---- shared: an animated lane timeline ---- */
  // modes: { label: { lanes: [[{name, from, to, kind}]], note } }  kind: 'run' | 'wait'
  function timeline(host, modes, first) {
    var row = el('div', { class: 'w-row' });
    var btns = {};
    Object.keys(modes).forEach(function (k) { btns[k] = el('button', { class: 'btn small', type: 'button', text: k, onclick: function () { show(k); } }); row.appendChild(btns[k]); });
    var board = el('div', { style: 'position:relative;margin:10px 0 4px;padding:8px 0;border-radius:12px;background:#f6f7fb;overflow:hidden' });
    var axis = el('div', { class: 'w-note', style: 'display:flex;justify-content:space-between;margin:0 10px 0 96px' });
    var note = el('div', { class: 'w-out' });
    var legend = el('div', { class: 'w-note', html: '<span style="display:inline-block;width:14px;height:10px;background:#4f46e5;border-radius:3px"></span> running Python &nbsp; <span style="display:inline-block;width:14px;height:10px;background:repeating-linear-gradient(45deg,#c9cdf0,#c9cdf0 4px,#eef0fb 4px,#eef0fb 8px);border-radius:3px"></span> waiting (network, disk, sleep)' });
    host.appendChild(row); host.appendChild(legend); host.appendChild(board); host.appendChild(axis); host.appendChild(note);
    var run = 0;
    function show(k) {
      var my = ++run, m = modes[k];
      Object.keys(btns).forEach(function (x) { btns[x].className = 'btn small' + (x === k ? ' primary' : ''); });
      board.innerHTML = ''; axis.innerHTML = '';
      var max = 0;
      m.lanes.forEach(function (lane) { lane.forEach(function (b) { max = Math.max(max, b.to); }); });
      var scale = Math.max(max, m.scale || 0);
      for (var t = 0; t <= scale; t += scale > 8 ? 2 : 1) axis.appendChild(el('span', { text: t + 's' }));
      var bars = [];
      m.lanes.forEach(function (lane, i) {
        var line = el('div', { style: 'position:relative;height:34px;margin:4px 10px' });
        line.appendChild(el('div', { style: 'position:absolute;left:0;top:7px;width:84px;font:700 13px var(--mono);color:var(--ink)', text: m.names ? m.names[i] : 'lane ' + (i + 1) }));
        var track = el('div', { style: 'position:absolute;left:86px;right:0;top:0;bottom:0' });
        lane.forEach(function (b) {
          var bar = el('div', { style: 'position:absolute;top:4px;height:26px;border-radius:6px;font:600 12px var(--mono);display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;width:0;transition:width .25s linear;' +
            'left:' + (b.from / scale * 100) + '%;' + (b.kind === 'run' ? 'background:#4f46e5;color:#fff' : 'background:repeating-linear-gradient(45deg,#c9cdf0,#c9cdf0 6px,#eef0fb 6px,#eef0fb 12px);color:#2a2f45'), text: b.name });
          bar._b = b; bars.push(bar); track.appendChild(bar);
        });
        line.appendChild(track); board.appendChild(line);
      });
      note.textContent = '';
      var t0 = performance.now(), dur = 2200;
      (function tick() {
        if (my !== run) return;
        var now = Math.min(scale, (performance.now() - t0) / dur * scale);
        bars.forEach(function (bar) {
          var b = bar._b, shown = Math.max(0, Math.min(now, b.to) - b.from);
          bar.style.width = (shown / scale * 100) + '%';
        });
        if (now < scale) requestAnimationFrame(tick);
        else note.textContent = 'Finished at ' + max + 's.\n' + m.note;
      })();
    }
    show(first || Object.keys(modes)[0]);
  }
  window.pyTimeline = timeline;

  /* ---- 7.2 sequential awaits vs gather ---- */
  reg('async-timeline', function (host) {
    function seq() { var t = 0, lane = []; [['tea', 1, 3], ['toast', 1, 2], ['eggs', 1, 2]].forEach(function (j) { lane.push({ name: '', from: t, to: t + 0.3, kind: 'run' }); lane.push({ name: j[0] + ': waiting…', from: t + 0.3, to: t + j[2], kind: 'wait' }); t += j[2]; }); return [lane]; }
    timeline(host, {
      'await one by one': { names: ['main'], lanes: seq(), scale: 7, note: 'Each await waits for its task to finish before the next one even starts. 3 + 2 + 2 = 7 seconds.' },
      'asyncio.gather': {
        names: ['tea', 'toast', 'eggs'],
        lanes: [[{ name: 'start', from: 0, to: 0.3, kind: 'run' }, { name: 'boiling…', from: 0.3, to: 3, kind: 'wait' }],
                [{ name: 'start', from: 0.3, to: 0.6, kind: 'run' }, { name: 'toasting…', from: 0.6, to: 2.3, kind: 'wait' }],
                [{ name: 'start', from: 0.6, to: 0.9, kind: 'run' }, { name: 'frying…', from: 0.9, to: 2.6, kind: 'wait' }]],
        scale: 7,
        note: 'The event loop starts each coroutine; at every await it switches to another. The waits overlap, so it all takes about 3 seconds, and only one thread was used.'
      }
    });
  });

  /* ---- 7.6 threads vs processes with the GIL ---- */
  reg('gil-timeline', function (host) {
    function gilLanes() {
      var lanes = [[], [], []], t = 0, slice = 0.5, left = [2, 2, 2];
      while (left.some(function (x) { return x > 0; })) {
        for (var i = 0; i < 3; i++) {
          if (left[i] <= 0) continue;
          var d = Math.min(slice, left[i]);
          lanes[i].push({ name: '', from: t, to: t + d, kind: 'run' });
          left[i] -= d; t += d;
        }
      }
      return lanes;
    }
    timeline(host, {
      'CPU work, 3 threads': { names: ['thread 1', 'thread 2', 'thread 3'], lanes: gilLanes(), scale: 6, note: 'With the GIL only one thread runs Python at a time; they take turns. Three 2-second calculations still take 6 seconds.' },
      'CPU work, 3 processes': { names: ['process 1', 'process 2', 'process 3'], lanes: [[{ name: 'compute', from: 0, to: 2, kind: 'run' }], [{ name: 'compute', from: 0, to: 2, kind: 'run' }], [{ name: 'compute', from: 0, to: 2, kind: 'run' }]], scale: 6, note: 'Each process has its own interpreter and its own GIL, so they run truly in parallel on separate cores: 2 seconds.' },
      'Downloads, 3 threads': { names: ['thread 1', 'thread 2', 'thread 3'], lanes: [0, 1, 2].map(function (i) { return [{ name: 'req', from: i * 0.2, to: i * 0.2 + 0.2, kind: 'run' }, { name: 'waiting for server…', from: i * 0.2 + 0.2, to: i * 0.2 + 2, kind: 'wait' }]; }), scale: 6, note: 'A waiting thread releases the GIL, so threads are great for I/O: the waits overlap and three 2-second downloads take about 2 seconds.' }
    });
  });

  /* ---- 7.5 how Big-O curves grow ---- */
  reg('bigo-chart', function (host) {
    var curves = [
      ['O(1)', function () { return 1; }, '#0f7b55'],
      ['O(log n)', function (n) { return Math.log2(Math.max(n, 1)); }, '#0b8bb5'],
      ['O(n)', function (n) { return n; }, '#4f46e5'],
      ['O(n log n)', function (n) { return n * Math.log2(Math.max(n, 1)); }, '#c98a00'],
      ['O(n²)', function (n) { return n * n; }, '#c0352b'],
      ['O(2ⁿ)', function (n) { return Math.pow(2, n); }, '#8a3fd1']
    ];
    var on = { 'O(1)': true, 'O(log n)': true, 'O(n)': true, 'O(n log n)': true, 'O(n²)': true, 'O(2ⁿ)': false };
    var nIn = el('input', { type: 'range', min: '5', max: '60', value: '20', class: 'w-range', style: 'max-width:220px' });
    var nLbl = el('b');
    var row = el('div', { class: 'w-row' });
    curves.forEach(function (c) {
      var cb = el('input', { type: 'checkbox' }); cb.checked = on[c[0]];
      cb.addEventListener('change', function () { on[c[0]] = cb.checked; draw(); });
      row.appendChild(el('label', { style: 'color:' + c[2] + ';font-weight:700' }, [cb, ' ' + c[0]]));
    });
    var svgHost = el('div');
    var table = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { text: 'n up to' }), nIn, nLbl]));
    host.appendChild(svgHost);
    host.appendChild(table);
    function fmt(v) { return v >= 1e12 ? v.toExponential(1) : Math.round(v).toLocaleString(); }
    function draw() {
      var N = +nIn.value; nLbl.textContent = N;
      var W = 700, H = 280, P = 40;
      var ymax = 1;
      curves.forEach(function (c) { if (on[c[0]]) ymax = Math.max(ymax, c[1](N)); });
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:720px;display:block" role="img" aria-label="Big-O growth curves">';
      s += '<line x1="' + P + '" y1="' + (H - P) + '" x2="' + (W - 10) + '" y2="' + (H - P) + '" stroke="#b7bccd"/><line x1="' + P + '" y1="10" x2="' + P + '" y2="' + (H - P) + '" stroke="#b7bccd"/>';
      s += '<text x="' + (W - 12) + '" y="' + (H - P + 18) + '" text-anchor="end" font-size="13" fill="#5b6178">n = ' + N + '</text><text x="' + (P + 4) + '" y="20" font-size="13" fill="#5b6178">steps (up to ' + fmt(ymax) + ')</text>';
      curves.forEach(function (c) {
        if (!on[c[0]]) return;
        var pts = [];
        for (var i = 0; i <= 60; i++) {
          var n = 1 + (N - 1) * i / 60, v = c[1](n);
          pts.push((P + (n - 1) / (N - 1) * (W - P - 14)).toFixed(1) + ',' + (H - P - Math.min(v, ymax) / ymax * (H - P - 14)).toFixed(1));
        }
        s += '<polyline fill="none" stroke="' + c[2] + '" stroke-width="3" points="' + pts.join(' ') + '"/>';
      });
      s += '</svg>';
      svgHost.innerHTML = s;
      table.textContent = 'Steps when n = ' + N + ':\n' + curves.map(function (c) { return '  ' + (c[0] + '          ').slice(0, 11) + fmt(c[1](N)); }).join('\n') +
        '\nAt n = 1,000,000: O(n) ≈ a million steps, O(n²) ≈ a trillion.';
    }
    nIn.addEventListener('input', draw);
    draw();
  });
})();

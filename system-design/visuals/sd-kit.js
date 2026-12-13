/*
 * Small helpers shared by the System Design course's 2D widgets (warm style, .ww-* classes).
 *   SD.tabs(host, names, onPick)            a row of warm tabs; returns pick(i)
 *   SD.slider(host, opts, onInput)          a labelled range input; returns { get, set }
 *   SD.stats(node, [[label, value, tone]])  fills a .ww-stats strip (tone: 'ok' | 'warn' | 'bad')
 *   SD.chart(opts)                          an SVG line chart as a string
 *   SD.fmt(n)                               short numbers: 1.2k, 3.4M, 5.6B
 */
(function () {
  'use strict';
  var SD = window.SD = {};
  SD.WARM = { ink: '#3b2a1a', soft: '#7c5a33', grid: '#e6cfa8', panel: '#f8ead2', orange: '#c8611f', teal: '#2a9d8f', green: '#3f9a5a', red: '#c2453a', amber: '#d99a2b', violet: '#8b6bbf', blue: '#3f7fb8', pink: '#c75b8a' };
  var TONE = { ok: '#3f9a5a', warn: '#c8811f', bad: '#c2453a' };

  SD.tabs = function (host, names, onPick, start) {
    var row = el('div', { class: 'aw-tabs ww-tabs', role: 'tablist' });
    var btns = names.map(function (n, i) { return el('button', { type: 'button', class: 'aw-tab', role: 'tab', text: n, onclick: function () { pick(i); } }); });
    btns.forEach(function (b) { row.appendChild(b); });
    host.appendChild(row);
    function pick(i) {
      btns.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      onPick(i);
    }
    pick(start || 0);
    return pick;
  };

  SD.slider = function (host, o, onInput) {
    var row = el('div', { class: 'w-row', style: 'align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0' });
    var lab = el('span', { class: 'w-label', style: 'min-width:210px' });
    var inp = el('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1, value: o.value, class: 'dk-range', 'aria-label': o.label, style: 'flex:1;min-width:160px;accent-color:#c8611f' });
    function paint() { lab.innerHTML = esc(o.label) + ': <b>' + esc(o.fmt ? o.fmt(+inp.value) : inp.value) + '</b>'; }
    inp.addEventListener('input', function () { paint(); if (onInput) onInput(+inp.value); });
    row.appendChild(lab); row.appendChild(inp); host.appendChild(row); paint();
    return { get: function () { return +inp.value; }, set: function (v) { inp.value = v; paint(); }, input: inp };
  };

  SD.stats = function (node, items) {
    node.className = 'ww-stats';
    node.innerHTML = items.map(function (it) {
      var c = it[2] ? TONE[it[2]] || it[2] : null;
      return '<span' + (c ? ' style="border-left-color:' + c + '"' : '') + '><small>' + esc(it[0]) + '</small><b' + (c ? ' style="color:' + c + '"' : '') + '>' + esc(String(it[1])) + '</b></span>';
    }).join('');
  };

  SD.fmt = function (n) {
    var a = Math.abs(n);
    if (a >= 1e12) return (n / 1e12).toFixed(a >= 1e13 ? 0 : 1) + 'T';
    if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 0 : 1) + 'B';
    if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M';
    if (a >= 1e3) return (n / 1e3).toFixed(a >= 1e4 ? 0 : 1) + 'k';
    return a >= 10 || n === Math.round(n) ? String(Math.round(n)) : n.toFixed(1);
  };
  SD.bits = function (b) {
    var u = ['bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s', 'Tbit/s', 'Pbit/s'], i = 0;
    while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; }
    return (b >= 100 ? Math.round(b) : b >= 10 ? b.toFixed(0) : b.toFixed(1)) + ' ' + u[i];
  };
  SD.bytes = function (b) {
    var u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'], i = 0;
    while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; }
    return (b >= 100 ? Math.round(b) : b >= 10 ? b.toFixed(0) : b.toFixed(1)) + ' ' + u[i];
  };

  // opts: { w, h, xmax, ymax, xmin, ymin, series: [{ pts: [[x, y]], color, dash, width, label }], xlabel, ylabel,
  //         xticks: [v], yticks: [v], xfmt, yfmt, marks: [{ x, color, label }], hlines: [{ y, color, label }], bars: [{ x0, x1, y, color }] }
  SD.chart = function (o) {
    var W = o.w || 620, H = o.h || 240, L = 54, R = 16, T = 14, B = 40;
    var xmin = o.xmin || 0, ymin = o.ymin || 0;
    function X(v) { return L + (v - xmin) / (o.xmax - xmin) * (W - L - R); }
    function Y(v) { return H - B - (v - ymin) / (o.ymax - ymin) * (H - T - B); }
    var xf = o.xfmt || SD.fmt, yf = o.yfmt || SD.fmt;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:' + W + 'px;display:block;margin:6px auto;background:#fbf0dc;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + esc(o.label || 'chart') + '">';
    (o.yticks || []).forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + SD.WARM.grid + '"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" style="font:11px var(--mono);fill:' + SD.WARM.soft + '">' + esc(yf(v)) + '</text>'; });
    (o.xticks || []).forEach(function (v) { s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + SD.WARM.grid + '"/><text x="' + X(v) + '" y="' + (H - B + 15) + '" text-anchor="middle" style="font:11px var(--mono);fill:' + SD.WARM.soft + '">' + esc(xf(v)) + '</text>'; });
    s += '<line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + SD.WARM.soft + '"/><line x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" stroke="' + SD.WARM.soft + '"/>';
    (o.bars || []).forEach(function (b) { var y = Y(Math.min(b.y, o.ymax)); s += '<rect x="' + X(b.x0) + '" y="' + y + '" width="' + Math.max(1, X(b.x1) - X(b.x0) - 1) + '" height="' + Math.max(0, H - B - y) + '" rx="2" fill="' + (b.color || SD.WARM.amber) + '"/>'; });
    (o.series || []).forEach(function (se) {
      var d = se.pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(Math.max(ymin, Math.min(o.ymax, p[1]))).toFixed(1); }).join(' ');
      s += '<path d="' + d + '" fill="none" stroke="' + se.color + '" stroke-width="' + (se.width || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (se.dash ? ' stroke-dasharray="' + se.dash + '"' : '') + '/>';
      if (se.label) { var p = se.pts[se.pts.length - 1]; s += '<text x="' + (X(p[0]) - 4) + '" y="' + (Y(Math.min(o.ymax, p[1])) - 7) + '" text-anchor="end" style="font:700 12px var(--sans);fill:' + se.color + '">' + esc(se.label) + '</text>'; }
    });
    (o.hlines || []).forEach(function (h) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(h.y) + '" y2="' + Y(h.y) + '" stroke="' + h.color + '" stroke-width="2" stroke-dasharray="6 4"/>' + (h.label ? '<text x="' + (W - R - 4) + '" y="' + (Y(h.y) - 5) + '" text-anchor="end" style="font:700 11.5px var(--sans);fill:' + h.color + '">' + esc(h.label) + '</text>' : ''); });
    (o.marks || []).forEach(function (m) { s += '<line x1="' + X(m.x) + '" x2="' + X(m.x) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + m.color + '" stroke-width="2.5"/>' + (m.label ? '<text x="' + (X(m.x) + 4) + '" y="' + (T + 12 + (m.row || 0) * 14) + '" style="font:700 11.5px var(--sans);fill:' + m.color + '">' + esc(m.label) + '</text>' : ''); });
    if (o.xlabel) s += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" style="font:600 12px var(--sans);fill:' + SD.WARM.ink + '">' + esc(o.xlabel) + '</text>';
    if (o.ylabel) s += '<text transform="translate(13 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" style="font:600 12px var(--sans);fill:' + SD.WARM.ink + '">' + esc(o.ylabel) + '</text>';
    return s + '</svg>';
  };

  // a card sorter: click a card, then a bucket. opts: { buckets: [name], cards: [{ text, bucket, why }] }
  SD.sorter = function (host, o) {
    var placed = {}, sel = null;
    var pool = el('div', { class: 'ww-choices', style: 'margin:8px 0' }), grid = el('div', { style: 'display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))' }), out = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { class: 'w-note', text: 'Click a card, then click the box it belongs in.' }));
    [pool, grid, out].forEach(function (n) { host.appendChild(n); });
    var row = el('div', { class: 'w-row', style: 'margin-top:8px' });
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Check', onclick: function () { check(true); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { placed = {}; sel = null; draw(); out.innerHTML = ''; out.style.display = 'none'; } }));
    host.appendChild(row);
    out.style.display = 'none';
    function draw() {
      pool.innerHTML = '';
      o.cards.forEach(function (c, i) { if (placed[i] == null) pool.appendChild(el('button', { type: 'button', class: 'ww-choice' + (sel === i ? ' on' : ''), text: c.text, onclick: function () { sel = sel === i ? null : i; draw(); } })); });
      if (!pool.children.length) pool.appendChild(el('span', { class: 'w-note', text: 'All cards placed. Press Check.' }));
      grid.innerHTML = '';
      o.buckets.forEach(function (b) {
        var box = el('div', { class: 'ww-panel', style: 'margin:0;cursor:pointer;min-height:90px', onclick: function () { if (sel != null) { placed[sel] = b; sel = null; draw(); } } });
        box.appendChild(el('b', { text: b }));
        o.cards.forEach(function (c, i) {
          if (placed[i] !== b) return;
          box.appendChild(el('div', { class: 'ww-line', style: 'font-size:13.5px', text: '• ' + c.text, onclick: function (e) { e.stopPropagation(); delete placed[i]; draw(); } }));
        });
        grid.appendChild(box);
      });
    }
    function check() {
      var right = 0, wrong = [];
      o.cards.forEach(function (c, i) { if (placed[i] === c.bucket) right++; else wrong.push(c); });
      out.style.display = '';
      out.innerHTML = '<b>' + right + ' of ' + o.cards.length + ' right.</b>' + (wrong.length ? '<ul style="margin:6px 0 0">' + wrong.map(function (c) { return '<li><b>' + esc(c.text) + '</b> → ' + esc(c.bucket) + ': ' + esc(c.why) + '</li>'; }).join('') + '</ul>' : ' Every card is in the right place.');
    }
    draw();
  };
})();

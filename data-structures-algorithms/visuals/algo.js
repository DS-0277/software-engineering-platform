/*
 * ALGO: the algorithm player of the Data Structures & Algorithms course. An algorithm runs once on the
 * learner's own input and leaves a list of frames; the player moves through them, forward and back.
 *
 *   ALGO.player('name', {
 *     code: py`...`,                                  // shown beside it; lines are counted from 1
 *     inputs: [['nums', 'Numbers', '5 3 8'], ['t', 'Look for', 3]],   // a list, a number, or 'text' for words
 *     presets: [['Already sorted', { nums: '1 2 3' }]],
 *     run: function (T, v) { T.count('comparisons'); T.at(3, 'What happens', [views]); T.done(answer); },
 *     call: 'find({nums}, {t})'                       // Python for the same answer: tests/verify-dsa.js compares them
 *   });
 *   tabs: [{ tab, code, run, call, inputs }] shows several algorithms in one player.
 *   An input is [id, label, start, options]; options: { kind: 'text'|'grid'|'pick', pick: [...], max, min, sorted, len }
 *
 * Views (plain data, drawn here):
 *   { arr: [..], label, at: { lo: 0 }, hot, ok, bad, dim, look: [indexes], win: [from, to], idx: false, small }    { bars: same }
 *   { list: [..], arrows: ['→', '←', '✕'], end: 'None', at }    { stack: [..], label }    { bins: { name: [..] }, hot: [name] }
 *   { grid: [[..]], rows, cols, hot: [[r, c]], ok, bad, dim, look, edit: input id }    { map: { key: value }, hot: [key] }
 *   { tree: { v, l, r } or { v, kids: [] } or a heap array, hot: [ids], notes: { id: text } }    { vars: { name: value } }
 *   { graph: { n: { A: [x, y] }, e: [['A', 'B', weight]], dir }, hot, ok, dim, eh: ['A-B'], eok, notes }    { text: '...' }
 * Every colour also shows in the words beside it, so nothing depends on seeing colour.
 */
(function () {
  'use strict';
  var PLAYERS = {}, MAX = 900, NS = 'http://www.w3.org/2000/svg';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function has(list, x) { return !!list && list.indexOf(x) >= 0; }
  function hasRC(list, r, c) { return !!list && list.some(function (p) { return p[0] === r && p[1] === c; }); }
  function tone(v, x) { return ['bad', 'hot', 'look', 'ok', 'dim'].filter(function (t) { return has(v[t], x); })[0] || ''; }
  function show(x) { return x === null || x === undefined ? 'None' : x === true ? 'True' : x === false ? 'False' : x === Infinity ? '∞' : x === -Infinity ? '-∞' : Array.isArray(x) ? '[' + x.map(show).join(', ') + ']' : String(x); }
  function svg(tag, a, text) { var e = document.createElementNS(NS, tag); Object.keys(a || {}).forEach(function (k) { e.setAttribute(k, a[k]); }); if (text != null) e.textContent = text; return e; }

  /* ---- views ---- */
  function cells(v, bars) {
    var list = v.arr || v.bars, max = Math.max.apply(null, list.concat(1)), marks = {};
    Object.keys(v.at || {}).forEach(function (k) { var i = v.at[k]; (marks[i] = marks[i] || []).push(k); });
    var row = el('div', { class: 'al-row' + (v.small ? ' small' : '') });
    list.concat(marks[list.length] ? ['\u00a0'] : []).forEach(function (x, i) {
      var ghost = i === list.length, box = el('div', { class: 'al-box ' + tone(v, i), text: ghost ? ' ' : show(x) });
      var cell = el('div', { class: 'al-cell' + (v.win && i >= v.win[0] && i <= v.win[1] ? ' win' : '') + (ghost ? ' ghost' : '') });
      if (bars) cell.appendChild(el('div', { class: 'al-bar ' + tone(v, i), style: 'height:' + (ghost ? 0 : Math.max(3, Math.round(x / max * 110))) + 'px' }));
      cell.appendChild(box);
      if (v.idx !== false) cell.appendChild(el('small', { text: ghost ? '\u00a0' : v.heads ? v.heads[i] : i }));
      (marks[i] || []).forEach(function (m) { cell.appendChild(el('i', { text: m })); });
      row.appendChild(cell);
    });
    if (!list.length) row.appendChild(el('span', { class: 'al-empty', text: 'empty' }));
    return row;
  }
  function listView(v) {
    var row = el('div', { class: 'al-row al-list' }), marks = {};
    Object.keys(v.at || {}).forEach(function (k) { (marks[v.at[k]] = marks[v.at[k]] || []).push(k); });
    v.list.concat([null]).forEach(function (x, i) {
      var end = i === v.list.length, cell = el('div', { class: 'al-cell' });
      cell.appendChild(el('div', { class: 'al-box ' + (end ? 'none' : tone(v, i)), text: end ? v.end || 'None' : show(x) }));
      (marks[i] || []).forEach(function (m) { cell.appendChild(el('i', { text: m })); });
      row.appendChild(cell);
      if (!end) row.appendChild(el('span', { class: 'al-arrow' + ((v.arrows || [])[i] === '✕' ? ' cut' : ''), text: (v.arrows || [])[i] || (v.double && i < v.list.length - 1 ? '⇄' : '→') }));
    });
    return row;
  }
  function stackView(v) {
    var s = el('div', { class: 'al-stack' });
    v.stack.slice().reverse().forEach(function (x, i) { s.appendChild(el('div', { class: 'al-box ' + (tone(v, v.stack.length - 1 - i) || (i ? '' : 'top')), text: show(x) })); });
    if (!v.stack.length) s.appendChild(el('span', { class: 'al-empty', text: 'empty' }));
    return s;
  }
  function gridView(v, api) {
    var t = el('table', { class: 'al-grid' + (v.small ? ' small' : '') });
    if (v.cols) t.appendChild(el('tr', {}, (v.rows ? [el('th', { text: '' })] : []).concat(v.cols.map(function (c) { return el('th', { text: show(c) }); }))));
    v.grid.forEach(function (row, r) {
      t.appendChild(el('tr', {}, (v.rows ? [el('th', { text: show(v.rows[r]) })] : []).concat(row.map(function (x, c) {
        var tn = ['bad', 'hot', 'look', 'ok', 'dim'].filter(function (k) { return hasRC(v[k], r, c); })[0] || '';
        var td = el('td', { class: tn + (x === '#' ? ' wall' : ''), text: x === '#' || x === '.' ? '' : x === null || x === undefined ? '' : show(x) });
        if (v.edit) { td.tabIndex = 0; td.setAttribute('role', 'button'); td.setAttribute('aria-label', 'Row ' + r + ', column ' + c + (x === '#' ? ', wall' : '')); td.onclick = function () { api.toggle(v.edit, r, c); }; td.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.toggle(v.edit, r, c); } }; }
        return td;
      }))));
    });
    return el('div', { class: 'al-scroll' }, [t]);
  }
  function mapView(v) {
    var ks = Object.keys(v.map), box = el('div', { class: 'al-map' });
    ks.forEach(function (k) { box.appendChild(el('div', { class: tone(v, k) }, [el('b', { text: k }), el('span', { text: show(v.map[k]) })])); });
    if (!ks.length) box.appendChild(el('span', { class: 'al-empty', text: 'empty' }));
    return box;
  }
  function binsView(v) {
    return el('div', { class: 'al-bins' }, Object.keys(v.bins).map(function (k) {
      return el('div', { class: 'al-bin ' + tone(v, k) }, [el('b', { text: k }), el('div', { class: 'al-row small' }, v.bins[k].map(function (x) { return el('div', { class: 'al-box', text: show(x) }); }))]);
    }));
  }
  function heapTree(a, i) { i = i || 0; return i >= a.length ? null : { v: a[i], id: i, l: heapTree(a, 2 * i + 1), r: heapTree(a, 2 * i + 2) }; }
  function treeView(v, width) {
    var root = Array.isArray(v.tree) ? heapTree(v.tree) : v.tree;
    if (!root) return el('span', { class: 'al-empty', text: 'empty tree' });
    var nodes = [], edges = [], slot = 0, deep = 0, notes = v.notes || {}, longest = 1;
    (function place(n, d) {
      var id = n.id !== undefined ? n.id : n.v, me = { n: n, id: id, d: d }; deep = Math.max(deep, d);
      longest = Math.max(longest, show(n.v).length, String(notes[id] || '').length * 0.85);
      if (n.kids) {
        var ks = n.kids.filter(Boolean).map(function (k) { return place(k, d + 1); });
        me.x = ks.length ? (ks[0].x + ks[ks.length - 1].x) / 2 : slot++; ks.forEach(function (k) { edges.push([me, k]); });
      } else {
        var a = n.l && place(n.l, d + 1); me.x = slot++; var b = n.r && place(n.r, d + 1);
        if (a) edges.push([me, a]); if (b) edges.push([me, b]);
      }
      nodes.push(me); return me;
    })(root, 0);
    var step = Math.max(34, longest * 9 + 16), W = Math.max(slot * step + 8, Math.min(width, slot * Math.min(70, step * 1.7))), any = Object.keys(notes).length, lh = any ? 74 : 58, H = deep * lh + (any ? 62 : 44);
    step = (W - 8) / slot; var nw = Math.max(32, Math.min(step - 4, longest * 9 + 14));
    var s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Tree with ' + nodes.length + ' nodes' });
    var X = function (n) { return 4 + (n.x + 0.5) * step; }, Y = function (n) { return 20 + n.d * lh; };
    edges.forEach(function (e) { s.appendChild(svg('line', { x1: X(e[0]), y1: Y(e[0]), x2: X(e[1]), y2: Y(e[1]), class: 'al-edge' + (has(v.eh, e[0].id + '-' + e[1].id) ? ' hot' : '') })); });
    nodes.forEach(function (n) {
      var t = tone(v, n.id) || n.n.c || '';
      s.appendChild(svg('rect', { x: X(n) - nw / 2, y: Y(n) - 16, width: nw, height: 32, rx: 16, class: 'al-node ' + t }));
      s.appendChild(svg('text', { x: X(n), y: Y(n) + 5, class: 'al-nt ' + t }, show(n.n.v)));
      if (notes[n.id] != null) s.appendChild(svg('text', { x: X(n), y: Y(n) + 32, class: 'al-note' }, notes[n.id]));
    });
    return el('div', { class: 'al-scroll' }, [s]);
  }
  function graphView(v, width) {
    var g = v.graph, W = Math.max(300, Math.min(width, 660)), H = Math.round(W * (g.ratio || 0.56)) + 24, names = Object.keys(g.n), any = v.notes;
    var s = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Graph with ' + names.length + ' places' });
    var long = Math.max.apply(null, names.map(function (n) { return n.length; })), nw = Math.max(34, long * 8.6 + 14);
    var P = function (n) { return [nw / 2 + 6 + g.n[n][0] / 100 * (W - nw - 12), 24 + g.n[n][1] / 100 * (H - (any ? 66 : 48))]; };
    var tags = [];
    g.e.forEach(function (e) {
      var a = P(e[0]), b = P(e[1]), k = e[0] + '-' + e[1], k2 = e[1] + '-' + e[0], c = has(v.eh, k) || !g.dir && has(v.eh, k2) ? ' hot' : has(v.eok, k) || !g.dir && has(v.eok, k2) ? ' ok' : has(v.edim, k) || !g.dir && has(v.edim, k2) ? ' dim' : '';
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, two = g.dir && g.e.some(function (f) { return f[0] === e[1] && f[1] === e[0]; }), ox = two ? -dy / L * 7 : 0, oy = two ? dx / L * 7 : 0;
      s.appendChild(svg('line', { x1: a[0] + ox, y1: a[1] + oy, x2: b[0] + ox, y2: b[1] + oy, class: 'al-edge' + c }));
      if (g.dir) { var cut = Math.min(nw / 2 / Math.max(0.01, Math.abs(dx / L)), 17 / Math.max(0.01, Math.abs(dy / L))) + 2, tx = b[0] + ox - dx / L * cut, ty = b[1] + oy - dy / L * cut, an = Math.atan2(dy, dx) * 180 / Math.PI; s.appendChild(svg('path', { d: 'M0 0L-11 -5.5L-11 5.5Z', transform: 'translate(' + tx + ' ' + ty + ') rotate(' + an + ')', class: 'al-tip' + c })); }
      if (e[2] != null) tags.push([a[0] + dx * (two ? 0.4 : 0.5) + ox * 1.6, a[1] + dy * (two ? 0.4 : 0.5) + oy * 1.6, String(e[2]), c]);
    });
    tags.forEach(function (t) { var w = t[2].length * 8 + 10; s.appendChild(svg('rect', { x: t[0] - w / 2, y: t[1] - 10, width: w, height: 20, rx: 6, class: 'al-wt' + t[3] })); s.appendChild(svg('text', { x: t[0], y: t[1] + 5, class: 'al-wn' + t[3] }, t[2])); });
    names.forEach(function (n) {
      var p = P(n), t = tone(v, n) || (v.colour || {})[n] || '';
      s.appendChild(svg('rect', { x: p[0] - nw / 2, y: p[1] - 17, width: nw, height: 34, rx: 17, class: 'al-node ' + t })); s.appendChild(svg('text', { x: p[0], y: p[1] + 5, class: 'al-nt ' + t }, n));
      if (any && v.notes[n] != null) { var nt = show(v.notes[n]), w = nt.length * 7.4 + 10; s.appendChild(svg('rect', { x: p[0] - w / 2, y: p[1] + 19, width: w, height: 18, rx: 5, class: 'al-nb' })); s.appendChild(svg('text', { x: p[0], y: p[1] + 32, class: 'al-note' }, nt)); }
    });
    return el('div', { class: 'al-scroll' }, [s]);
  }
  function draw(v, width, api) {
    var body = v.arr ? cells(v) : v.bars ? cells(v, true) : v.list ? listView(v) : v.stack ? stackView(v) : v.grid ? gridView(v, api) : v.map ? mapView(v) : v.bins ? binsView(v) : v.tree !== undefined ? treeView(v, width) : v.graph ? graphView(v, width) :
      v.vars ? KTLAB.vars(Object.keys(v.vars).reduce(function (o, k) { o[k] = show(v.vars[k]); return o; }, {})) : el('p', { class: 'al-text', text: v.text });
    return el('div', { class: 'al-view' + (v.half ? ' half' : '') }, [v.label ? el('div', { class: 'al-label', text: v.label }) : null, body].filter(Boolean));
  }

  /* ---- input ---- */
  function kindOf(i) { var o = i[3] || {}; return o.kind || (o.pick ? 'pick' : typeof i[2] === 'number' ? 'num' : 'nums'); }
  function parse(i, raw) {
    var o = i[3] || {}, k = kindOf(i); raw = String(raw);
    if (k === 'text' || k === 'pick') { if (k === 'text' && raw.length > (o.max || 40)) throw i[1] + ': at most ' + (o.max || 40) + ' characters, so that it fits on the screen.'; if (o.need && !raw) throw i[1] + ': type something.'; return typeof (o.pick || [])[0] === 'number' ? +raw : raw; }
    if (k === 'grid') return raw.trim().split(/[\s/]+/).map(function (r) { return r.split(''); });
    if (k === 'words') { var w = raw.split(/[\s,]+/).filter(Boolean); if (!w.length || w.length > (o.len || 12)) throw i[1] + ': one to ' + (o.len || 12) + ' words.'; return w; }
    var p = raw.split(/[\s,]+/).filter(Boolean), nums = p.map(Number);
    if (nums.some(function (n) { return !isFinite(n); })) throw i[1] + ': only numbers, please.';
    if (nums.some(function (n) { return n !== Math.floor(n); }) && !o.real) throw i[1] + ': whole numbers only.';
    var lo = o.min !== undefined ? o.min : -999, hi = o.max !== undefined ? o.max : 999, bad = nums.filter(function (n) { return n < lo || n > hi; })[0];
    if (bad !== undefined) throw i[1] + ': ' + bad + ' is outside ' + lo + ' to ' + hi + '.';
    if (k === 'num') { if (nums.length !== 1) throw i[1] + ': one number, please.'; return nums[0]; }
    if (nums.length < (o.few || 1) || nums.length > (o.len || 16)) throw i[1] + ': ' + (o.few || 1) + ' to ' + (o.len || 16) + ' numbers, please.';
    if (o.sorted) nums.sort(function (a, b) { return a - b; });
    if (o.distinct) nums = nums.filter(function (x, j) { return nums.indexOf(x) === j; });
    return nums;
  }
  function record(algo, raw, inputs) {
    var v = {}, frames = [], counts = {}, T = {
      count: function (n, k) { counts[n] = (counts[n] || 0) + (k === undefined ? 1 : k); return counts[n]; },
      at: function (line, note, views, o) {
        if (frames.length >= MAX) throw 'That needs more than ' + MAX + ' steps. Try something smaller.';
        // a frame is a photograph: later changes to the same lists must not show in it
        frames.push(Object.assign({ line: [].concat(line || []), note: note, views: JSON.parse(JSON.stringify((views || []).filter(Boolean), function (k, x) { return x === Infinity ? '∞' : x === -Infinity ? '-∞' : x === undefined ? null : x; })), counts: Object.assign({}, counts) }, o));
      },
      done: function (x) { T.answer = x; }
    };
    (inputs || []).forEach(function (i) { v[i[0]] = parse(i, raw[i[0]]); });
    algo.run(T, v);
    return { frames: frames, answer: T.answer, values: v, counts: counts };
  }

  function player(name, spec) {
    PLAYERS[name] = spec;
    KTLAB.custom(name, function (box, host) {
      var algos = spec.tabs || [spec], cur = 0, n = 0, rec = null, timer = 0, speed = 1, raw = {}, inputs, pre, fields = {};
      box.classList.add('al');
      var form = el('form', { class: 'al-form' }), err = el('p', { class: 'al-err', role: 'alert' }), stage = el('div', { class: 'al-stage' }), codeBox = el('div'), note = el('div', { class: 'kl-card al-notebox', 'aria-live': 'polite' }), count = el('div', { class: 'al-counts' });
      var first = KTLAB.btn('⏮', function () { stop(); go(0); }), back = KTLAB.btn('← Back', function () { stop(); go(n - 1); }), play = KTLAB.btn('Play', function () { if (timer) stop(); else { if (n >= rec.frames.length - 1) go(0); run(); } }), next = KTLAB.btn('Next →', function () { stop(); go(n + 1); }, 'run'), last = KTLAB.btn('⏭', function () { stop(); go(1e9); });
      first.setAttribute('aria-label', 'First step'); last.setAttribute('aria-label', 'Last step');
      var slide = el('input', { type: 'range', min: '0', value: '0', class: 'al-slide', 'aria-label': 'Step' }), where = el('span', { class: 'al-where' });
      slide.addEventListener('input', function () { stop(); go(+slide.value); });
      var fast = el('select', { class: 'al-speed', 'aria-label': 'Speed' }, [['0.5', 'Slow'], ['1', 'Normal'], ['3', 'Fast']].map(function (o) { return el('option', { value: o[0], text: o[1] }); })); fast.value = '1'; fast.addEventListener('change', function () { speed = +fast.value; });
      if (algos.length > 1) { var tabs = KTLAB.seg(algos.map(function (a) { return a.tab; }), function (i) { cur = i; setup(); }); tabs.set(0); box.appendChild(tabs); }
      [form, err, stage, el('div', { class: 'al-bar-ctl' }, [first, back, play, next, last, slide, where, fast]), el('div', { class: 'kl-two' }, [codeBox, el('div', { style: 'display:grid;gap:10px' }, [note, count])])].forEach(function (e) { box.appendChild(e); });
      form.addEventListener('submit', function (e) { e.preventDefault(); start(); });

      function setup() {
        inputs = algos[cur].inputs || spec.inputs || []; form.innerHTML = ''; fields = {};
        inputs.forEach(function (i) {
          var k = kindOf(i), o = i[3] || {}, f; if (raw[i[0]] === undefined || spec.tabs && algos[cur].inputs) raw[i[0]] = String(i[2]);
          if (k === 'grid') { fields[i[0]] = { set value(x) {}, get value() { return raw[i[0]]; } }; return; }
          if (k === 'pick') { f = el('select', {}, o.pick.map(function (x) { return el('option', { value: String(x), text: String(x) }); })); f.addEventListener('change', start); }
          else f = el('input', { type: 'text', inputmode: k === 'text' || k === 'words' ? 'text' : 'numeric', spellcheck: 'false', autocomplete: 'off', class: k === 'num' ? 'num' : '' });
          f.value = raw[i[0]]; fields[i[0]] = f; form.appendChild(el('label', {}, [el('span', { text: i[1] }), f]));
        });
        if (inputs.some(function (i) { return kindOf(i) !== 'grid' && kindOf(i) !== 'pick'; })) form.appendChild(el('button', { type: 'submit', class: 'btn small', text: 'Use my input' }));
        if (inputs.some(function (i) { return kindOf(i) === 'nums' && !(i[3] || {}).noshuffle; })) form.appendChild(KTLAB.btn('Shuffle', function () {
          inputs.forEach(function (i) { if (kindOf(i) !== 'nums' || (i[3] || {}).noshuffle) return; var o = i[3] || {}, c = Math.max(1, String(fields[i[0]].value).split(/[\s,]+/).filter(Boolean).length), lo = Math.max(o.min !== undefined ? o.min : 1, -9), hi = Math.min(o.max !== undefined ? o.max : 60, 60), a = []; for (var j = 0; j < c; j++) a.push(lo + Math.floor(Math.random() * (hi - lo + 1))); if (o.sorted) a.sort(function (x, y) { return x - y; }); fields[i[0]].value = a.join(' '); });
          start();
        }));
        (algos[cur].presets || spec.presets || []).forEach(function (p) { form.appendChild(KTLAB.btn(p[0], function () { Object.keys(p[1]).forEach(function (k) { raw[k] = String(p[1][k]); if (fields[k]) fields[k].value = p[1][k]; }); start(); }, 'al-preset')); });
        form.hidden = !form.children.length;
        codeBox.innerHTML = ''; pre = algos[cur].code ? KTLAB.code(algos[cur].code.replace(/^\n/, '').replace(/\s+$/, '')) : null; if (pre) codeBox.appendChild(pre); codeBox.hidden = !pre;
        start();
      }
      var api = { toggle: function (id, r, c) { var g = raw[id].trim().split(/[\s/]+/).map(function (x) { return x.split(''); }); if (g[r][c] !== '#' && g[r][c] !== '.') return; g[r][c] = g[r][c] === '#' ? '.' : '#'; raw[id] = g.map(function (x) { return x.join(''); }).join('/'); start(); } };
      function start() {
        stop(); var now = {}; Object.keys(fields).forEach(function (k) { now[k] = fields[k].value; });
        try { rec = record(algos[cur], now, inputs); Object.assign(raw, now); err.textContent = ''; err.hidden = true; }
        catch (e) { if (typeof e !== 'string') throw e; err.textContent = e; err.hidden = false; if (!rec) return; return; }
        slide.max = rec.frames.length - 1; go(0);
      }
      function go(i) {
        n = Math.max(0, Math.min(rec.frames.length - 1, i)); var f = rec.frames[n];
        paint(); if (pre) KTLAB.mark(pre, f.bad ? [] : f.line, f.bad ? f.line : []);
        var lit = pre && pre.querySelector('.on, .bad'); if (lit) pre.scrollTop = Math.max(0, lit.offsetTop - pre.clientHeight / 2);
        note.innerHTML = '<p>' + f.note + '</p>'; note.classList.toggle('bad', !!f.bad); note.classList.toggle('good', !!f.good);
        count.innerHTML = ''; Object.keys(rec.counts).forEach(function (k) { count.appendChild(el('span', {}, [el('b', { text: String(f.counts[k] || 0) }), document.createTextNode(' ' + k)])); }); count.hidden = !count.children.length;
        slide.value = n; where.textContent = 'Step ' + (n + 1) + ' of ' + rec.frames.length;
        first.disabled = back.disabled = !n; next.disabled = last.disabled = n === rec.frames.length - 1;
      }
      function paint() { var w = Math.max(280, stage.clientWidth - 28); stage.innerHTML = ''; rec.frames[n].views.forEach(function (v) { stage.appendChild(draw(v, w, api)); }); stage._w = stage.clientWidth; }
      function run() { play.textContent = 'Pause'; timer = setTimeout(function tick() { if (!host.isConnected) return stop(); if (n >= rec.frames.length - 1) return stop(); go(n + 1); timer = setTimeout(tick, wait()); }, 250); }
      function wait() { return Math.min(4200, 500 + rec.frames[n].note.length * 24) / speed; }
      function stop() { clearTimeout(timer); timer = 0; play.textContent = 'Play'; }
      if (window.ResizeObserver) new ResizeObserver(function () { if (rec && Math.abs(stage.clientWidth - stage._w) > 2) paint(); }).observe(stage);
      host.algo = { go: function (i) { stop(); go(i); }, rec: function () { return rec; } };
      setup();
    });
  }

  window.ALGO = { player: player, players: PLAYERS, record: record, parse: parse, draw: draw, show: show };
})();

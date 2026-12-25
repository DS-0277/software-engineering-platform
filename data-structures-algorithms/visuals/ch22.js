/* Chapter 22: the finished capstones, to play with */
(function () {
  function paint(st, views) { st.innerHTML = ''; views.forEach(function (v) { st.appendChild(ALGO.draw(v, st.clientWidth || 600)); }); }
  function stage() { return el('div', { class: 'al-stage' }); } function card() { return el('div', { class: 'kl-card' }); } function add(box, list) { box.classList.add('al'); list.forEach(function (e) { box.appendChild(e); }); }
  function toggle(text, on, fn) { return el('button', { type: 'button', class: 'btn small' + (on ? ' run' : ''), 'aria-pressed': String(on), text: text, onclick: fn }); }

  /* 22.1 */
  KTLAB.custom('play-routes', function (box) {
    var N = { D: [8, 50], A: [28, 14], B: [30, 86], C: [50, 50], E: [70, 12], F: [72, 84], G: [93, 48] }, E = [['D', 'A', 5], ['D', 'B', 6], ['A', 'C', 4], ['B', 'C', 5], ['A', 'E', 7], ['C', 'E', 3], ['C', 'F', 6], ['B', 'F', 8], ['E', 'G', 4], ['F', 'G', 3]], stops, closed, st = stage(), note = card(), r1 = el('div', { class: 'kl-row' }), r2 = el('div', { class: 'kl-row' });
    add(box, [el('div', { class: 'al-label', text: 'Stops' }), r1, el('div', { class: 'al-label', text: 'Close a road' }), r2, st, note]);
    function ways(s) { var km = {}, before = {}, open = Object.keys(N); km[s] = 0; while (open.length) { open.sort(function (a, b) { return (km[a] === undefined ? 1e9 : km[a]) - (km[b] === undefined ? 1e9 : km[b]); }); var p = open.shift(); if (km[p] === undefined) break; E.forEach(function (e, i) { if (closed === i) return; var q = e[0] === p ? e[1] : e[1] === p ? e[0] : null; if (q && (km[q] === undefined || km[p] + e[2] < km[q])) { km[q] = km[p] + e[2]; before[q] = p; } }); } return { km: km, before: before }; }
    function draw() {
      r1.innerHTML = r2.innerHTML = ''; Object.keys(N).slice(1).forEach(function (k) { var on = stops.indexOf(k) >= 0; r1.appendChild(toggle(k, on, function () { if (on) stops.splice(stops.indexOf(k), 1); else stops.push(k); draw(); })); });
      [['none', -1]].concat(E.map(function (e, i) { return [e[0] + '-' + e[1], i]; })).forEach(function (x) { r2.appendChild(toggle(x[0], closed === x[1], function () { closed = x[1]; draw(); })); });
      var W = {}, best = [1e9, []]; ['D'].concat(stops).forEach(function (k) { W[k] = ways(k); });
      (function go(here, left, km, way) { if (km >= best[0]) return; if (!left.length) { if (km + W[here].km.D < best[0]) best = [km + W[here].km.D, way]; return; } left.forEach(function (k) { go(k, left.filter(function (x) { return x !== k; }), km + W[here].km[k], way.concat(k)); }); })('D', stops, 0, []);
      var route = ['D'], from = 'D', used = []; best[1].concat('D').forEach(function (to) { var leg = [], p = to; while (p !== from) { leg.unshift(p); p = W[from].before[p]; } leg.forEach(function (q) { var a = route[route.length - 1]; E.forEach(function (e) { if (e[0] === a && e[1] === q || e[1] === a && e[0] === q) used.push(e[0] + '-' + e[1]); }); route.push(q); }); from = to; });
      paint(st, [{ graph: { n: N, e: E, ratio: 0.5 }, hot: ['D'], ok: stops.slice(), eok: used, edim: closed >= 0 ? [E[closed][0] + '-' + E[closed][1]] : [], label: 'D is the depot. The numbers are kilometres.' }]);
      note.innerHTML = stops.length ? '<p><b>' + route.join(' &gt; ') + '</b><br>' + best[0] + ' km' + (closed >= 0 ? '. The road ' + E[closed][0] + '-' + E[closed][1] + ' is closed today.' : '. Close one of the green roads and see what happens.') + '</p>' : '<p>Choose at least one stop.</p>';
    }
    stops = ['A', 'F', 'G']; closed = -1; draw(); setTimeout(draw, 0);
  });

  /* 22.2 */
  KTLAB.custom('play-search', function (box) {
    var W, inp = el('input', { type: 'text', maxlength: '14', value: 'par', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false' }), res = el('div', { class: 'al-stage' }), note = card();
    add(box, [el('div', { class: 'al-form' }, [el('label', {}, [el('span', { text: 'Search' }), inp]), KTLAB.btn('pracel', function () { inp.value = 'pracel'; draw(); }), KTLAB.btn('stmap', function () { inp.value = 'stmap'; draw(); }), resetBtn(start)]), res, note]); inp.addEventListener('input', draw);
    function dist(a, b) { var d = [], i, j; for (i = 0; i <= a.length; i++) { d.push([]); for (j = 0; j <= b.length; j++) { d[i][j] = !i || !j ? i + j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } } return d[a.length][b.length]; }
    function pick(w) { W[w]++; inp.value = w; draw(); } function by(a, b) { return W[b] - W[a] || (a < b ? -1 : 1); }
    function draw() {
      var t = inp.value.trim().toLowerCase(), hits = Object.keys(W).filter(function (w) { return t && w.indexOf(t) === 0; }).sort(by).slice(0, 3); res.innerHTML = '';
      if (hits.length) { hits.forEach(function (w) { res.appendChild(el('button', { type: 'button', class: 'kl-pick', html: '<b>' + esc(t) + '</b>' + esc(w.slice(t.length)) + ' <small>searched ' + W[w] + ' times</small>', onclick: function () { pick(w); } })); }); note.innerHTML = '<p>The trie walked ' + t.length + (t.length === 1 ? ' step' : ' steps') + ' and found the best words waiting in the node. Click one: its number grows.</p>'; return; }
      var lim = t.length <= 3 ? 1 : 2, near = t ? Object.keys(W).map(function (w) { return [dist(t, w), w]; }).filter(function (x) { return x[0] <= lim; }).sort(function (a, b) { return a[0] - b[0] || by(a[1], b[1]); }) : [];
      if (near.length) { res.appendChild(el('div', { class: 'al-text', text: 'Did you mean' })); res.appendChild(el('button', { type: 'button', class: 'kl-pick', html: '<b>' + near[0][1] + '</b>?', onclick: function () { pick(near[0][1]); } })); note.innerHTML = '<p>No word begins like this. "' + near[0][1] + '" is only ' + near[0][0] + (near[0][0] === 1 ? ' mistake' : ' mistakes') + ' away.</p>'; } else { res.appendChild(el('div', { class: 'al-empty', text: 'nothing' })); note.innerHTML = '<p>' + (t ? 'No word begins like this, and none is close enough.' : 'Type something. Try: ' + Object.keys(W).slice(0, 5).join(', ') + '.') + '</p>'; }
    }
    function start() { W = { parcel: 90, paper: 70, park: 50, party: 49, post: 45, postman: 30, postcard: 28, stamp: 60, station: 40, street: 35, map: 20, market: 33, mill: 12, letter: 55, lamp: 18, lake: 16 }; inp.value = 'par'; draw(); } start();
  });

  /* 22.3 */
  KTLAB.custom('play-huffman', function (box) {
    var inp = el('input', { type: 'text', maxlength: '60', value: 'the letters in the test', 'aria-label': 'Your text' }), st = stage(), note = card();
    add(box, [el('div', { class: 'al-form' }, [el('label', { style: 'flex:1 1 260px' }, [el('span', { text: 'Your text' }), inp]), KTLAB.btn('One letter', function () { inp.value = 'aaaaaaaaaaaaaaaa'; draw(); }), KTLAB.btn('All different', function () { inp.value = 'abcdefghijklmnop'; draw(); }), resetBtn(function () { inp.value = 'the letters in the test'; draw(); })]), st, note]); inp.addEventListener('input', draw);
    function codes(t) { var n = {}, h, L = {}; t.split('').forEach(function (c) { n[c] = (n[c] || 0) + 1; }); h = Object.keys(n).sort().map(function (c) { L[c] = 0; return [n[c], [c]]; }); if (h.length === 1) L[h[0][1][0]] = 1; while (h.length > 1) { h.sort(function (a, b) { return a[0] - b[0]; }); var a = h.shift(), b = h.shift(); a[1].concat(b[1]).forEach(function (c) { L[c]++; }); h.push([a[0] + b[0], a[1].concat(b[1])]); } var code = -1, last = 0; return Object.keys(L).sort(function (a, b) { return L[a] - L[b] || (a < b ? -1 : 1); }).map(function (c) { code = (code + 1) * Math.pow(2, L[c] - last); last = L[c]; return [c, n[c], ('000000000000' + code.toString(2)).slice(-L[c])]; }); }
    function draw() { var t = inp.value; if (!t) { st.innerHTML = ''; note.innerHTML = '<p>Type a text.</p>'; return; } var C = codes(t), M = {}, bits; C.forEach(function (c) { M[c[0]] = c[2]; }); bits = t.split('').map(function (c) { return M[c]; });
      var len = bits.join('').length; paint(st, [{ grid: [C.map(function (c) { return c[1]; }), C.map(function (c) { return c[2]; })], rows: ['how often', 'code'], cols: C.map(function (c) { return c[0] === ' ' ? '␣' : c[0]; }), label: 'canonical codes' }, { arr: bits, heads: t.split('').map(function (c) { return c === ' ' ? '␣' : c; }), small: 1, label: 'the text as bits' }]);
      var plain = t.length * 8; note.innerHTML = '<p><b>' + len + ' bits instead of ' + plain + '</b> (' + Math.round(len / plain * 100) + ' percent), without the header. The header with ' + C.length + (C.length === 1 ? ' letter' : ' letters') + ' needs ' + (6 + 4 * C.length) + ' bytes more. ' + (6 + 4 * C.length + Math.ceil(len / 8) > t.length ? 'For such a short text the file would even grow. Compression pays for long texts.' : 'Even with the header it is smaller.') + '</p>'; }
    draw(); setTimeout(draw, 0);
  });

  /* 22.4 */
  KTLAB.custom('play-diff', function (box) {
    function area(v, l) { return el('textarea', { rows: '6', 'aria-label': l, spellcheck: 'false', class: 'df-in' }, [v]); } var a = area('milk\nred tea\neggs\nbutter\nrice', 'Old'), b = area('milk\ngreen tea\neggs\nbutter\njam', 'New'), out = el('div', { class: 'df-out' }), note = card();
    add(box, [el('div', { class: 'df-two' }, [el('label', {}, [el('span', { text: 'Old' }), a]), el('label', {}, [el('span', { text: 'New' }), b])]), out, note]); a.addEventListener('input', draw); b.addEventListener('input', draw);
    function cmp(x, y) { var n = x.length, m = y.length, d = [], i, j, o = []; for (i = 0; i <= n; i++) d.push(Array(m + 1).fill(0)); for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) d[i][j] = x[i] === y[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]); i = j = 0; while (i < n || j < m) { if (i < n && j < m && x[i] === y[j]) { o.push([' ', x[i]]); i++; j++; } else if (j === m || i < n && d[i + 1][j] >= d[i][j + 1]) o.push(['-', x[i++]]); else o.push(['+', y[j++]]); } return o; }
    function line(s, kids) { return el('div', { class: 'df-l ' + ({ ' ': '', '-': 'out', '+': 'in', '~': 'mix' })[s] }, [el('b', { text: s === ' ' ? '\u00a0' : s }), el('span', {}, kids)]); }
    function draw() { var x = a.value ? a.value.split('\n').slice(0, 40) : [], y = b.value ? b.value.split('\n').slice(0, 40) : [], S = cmp(x, y), n = { '+': 0, '-': 0, '~': 0 }, g = []; out.innerHTML = '';
      function flush() { if (g.length === 2 && g[0][0] === '-' && g[1][0] === '+') { var w = cmp(g[0][1].split(' '), g[1][1].split(' ')); if (w.some(function (q) { return q[0] === ' '; })) { n['~']++; out.appendChild(line('~', w.map(function (q) { return el(q[0] === '-' ? 'del' : q[0] === '+' ? 'ins' : 'span', { text: q[1] + ' ' }); }))); g = []; return; } } g.forEach(function (q) { n[q[0]]++; out.appendChild(line(q[0], [q[1]])); }); g = []; }
      S.forEach(function (s) { if (s[0] !== ' ') g.push(s); else { flush(); out.appendChild(line(' ', [s[1]])); } }); flush(); note.innerHTML = '<p>' + (n['+'] + n['-'] + n['~'] ? n['+'] + ' in, ' + n['-'] + ' out, ' + n['~'] + ' changed' : 'no changes') + '</p>'; }
    draw();
  });

  /* 22.5 */
  KTLAB.custom('play-build', function (box) {
    var R = { app: ['logic', 'pictures'], logic: ['logic.src', 'rules.txt'], pictures: ['logo.png'] }, ORDER = ['logic', 'pictures', 'app'], F, cache, content, state, made, g = el('div', { class: 'bs-grid' }), note = card(), POS = { 'logic.src': [1, 1], 'rules.txt': [1, 2], 'logo.png': [1, 3], logic: [2, 1], pictures: [2, 3], app: [3, 2] };
    function change(f, comment) { return function () { if (comment) F[f] = F[f].split('#')[0] + '#' + (Number(F[f].split('#')[1] || 0) + 1); else F[f] = f + ' v' + (Number(/v(\d+)/.exec(F[f])[1]) + 1); state = { }; state[f] = 'changed'; mark(); note.innerHTML = '<p>' + (comment ? 'Only a comment changed in <b>' + f + '</b>.' : '<b>' + f + '</b> has new content.') + ' The striped parts depend on it. Now press Build.</p>'; draw(); }; }
    function mark() { ORDER.forEach(function (t) { if (R[t].some(function (n) { return state[n] === 'changed' || state[n] === 'maybe'; })) state[t] = 'maybe'; }); }
    function build() { made = []; state = {}; var same = []; ORDER.forEach(function (t) { var parts = R[t].map(function (n) { return R[n] ? content[n] : F[n]; }), key = t + '|' + parts.join('|'); if (!(key in cache)) { cache[key] = t + '(' + parts.map(function (p) { return p.split('#')[0]; }).join(',') + ')'; made.push(t); state[t] = 'made'; if (content[t] === cache[key]) same.push(t); } else state[t] = 'skip'; content[t] = cache[key]; });
      note.innerHTML = '<p>' + (made.length ? 'Made: <b>' + made.join(', ') + '</b>. ' : '<b>Nothing to do.</b> ') + (same.length ? 'The result of ' + same.join(', ') + ' is the same as before, so nothing above it was made. That is early cutoff.' : made.length === 3 ? 'The first time everything must be made.' : made.length ? 'The other parts were taken from the cache.' : 'All contents are known.') + '</p>'; draw(); }
    function draw() { g.innerHTML = ''; Object.keys(POS).forEach(function (k) { var s = state[k] || '', w = { made: 'made now', skip: 'from the cache', maybe: 'perhaps old', changed: 'changed' }[s]; g.appendChild(el('div', { class: 'bs-box ' + (R[k] ? 'target ' : 'file ') + s, style: 'grid-column:' + POS[k][0] + ';grid-row:' + POS[k][1] }, [el('b', { text: k }), el('small', { text: w || (R[k] ? 'target' : 'file') }), R[k] ? el('small', { text: 'needs ' + R[k].join(', ') }) : el('small', { text: F[k].replace('#', ', note ').replace(k + ' ', '') })])); }); }
    function start() { F = { 'logic.src': 'logic.src v1', 'rules.txt': 'rules.txt v1', 'logo.png': 'logo.png v1' }; cache = {}; content = {}; state = {}; note.innerHTML = '<p>Files on the left, the finished app on the right. Press Build.</p>'; draw(); }
    add(box, [el('div', { class: 'kl-row' }, [KTLAB.btn('Build', build, 'run'), KTLAB.btn('Change logic.src', change('logic.src')), KTLAB.btn('Add only a comment', change('logic.src', 1)), KTLAB.btn('Change logo.png', change('logo.png')), resetBtn(start)]), g, note]); start();
  });

  /* 22.6 */
  KTLAB.custom('play-maze', function (box) {
    var NS = 'http://www.w3.org/2000/svg', SIZE = [[8, 6], [14, 10], [22, 15]], size = 0, how = 0, cols, rows, open, at, trail, show, won, st = el('div', { class: 'al-stage mz', tabindex: '0', role: 'application', 'aria-label': 'Maze. Use the arrow keys.' }), note = card();
    var s1 = KTLAB.seg(['Small', 'Medium', 'Big'], function (i) { size = i; make(); }), s2 = KTLAB.seg(['Union-find', 'Depth-first'], function (i) { how = i; make(); }); s1.set(0); s2.set(0);
    function go(d) { return function () { step(d); }; } var pad = el('div', { class: 'kl-row' }, [KTLAB.btn('←', go(-1)), KTLAB.btn('↑', go('u')), KTLAB.btn('↓', go('d')), KTLAB.btn('→', go(1)), KTLAB.btn('New maze', function () { make(); }, 'run'), KTLAB.btn('Show the way', function () { show = true; draw(); })]);
    ['Left', 'Up', 'Down', 'Right'].forEach(function (n, i) { pad.children[i].setAttribute('aria-label', n); });
    add(box, [el('div', { class: 'kl-row' }, [s1, s2]), pad, st, note]); st.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (d) { e.preventDefault(); step(d); } });
    function key(a, b) { return Math.min(a, b) + '-' + Math.max(a, b); } function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function near(n) { var o = []; if (n % cols) o.push(n - 1); if ((n + 1) % cols) o.push(n + 1); if (n >= cols) o.push(n - cols); if (n < cols * (rows - 1)) o.push(n + cols); return o; }
    function make() { cols = SIZE[size][0]; rows = SIZE[size][1]; open = {}; at = 0; trail = [0]; show = won = false; var n = cols * rows, i;
      if (how) { var seen = { 0: 1 }, stack = [0]; while (stack.length) { var h = stack[stack.length - 1], f = near(h).filter(function (q) { return !seen[q]; }); if (!f.length) { stack.pop(); continue; } var q = f[Math.floor(Math.random() * f.length)]; seen[q] = 1; open[key(h, q)] = 1; stack.push(q); } }
      else { var walls = [], boss = []; for (i = 0; i < n; i++) { boss.push(i); near(i).forEach(function (q) { if (q > i) walls.push([i, q]); }); } var find = function (x) { while (boss[x] !== x) x = boss[x] = boss[boss[x]]; return x; }; shuffle(walls).forEach(function (w) { var a = find(w[0]), b = find(w[1]); if (a !== b) { boss[a] = b; open[key(w[0], w[1])] = 1; } }); } draw(); }
    function step(d) { var to = d === 'u' ? at - cols : d === 'd' ? at + cols : at + d; if (won || !open[key(at, to)] || near(at).indexOf(to) < 0) return; at = to; if (trail[trail.length - 2] === to) trail.pop(); else trail.push(to); if (at === cols * rows - 1) won = true; draw(); }
    function way() { var came = { 0: null }, st = [0], goal = cols * rows - 1; while (!(goal in came)) { var h = st.pop(); near(h).forEach(function (q) { if (open[key(h, q)] && !(q in came)) { came[q] = h; st.push(q); } }); } var w = [], p = goal; while (p !== null) { w.push(p); p = came[p]; } return w; }
    function draw() { var S = 20, s = document.createElementNS(NS, 'svg'), d = '', n, W = way(); s.setAttribute('viewBox', '-3 -3 ' + (cols * S + 6) + ' ' + (rows * S + 6)); function put(tag, a) { var e = document.createElementNS(NS, tag); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); s.appendChild(e); } function pt(p) { return (p % cols * S + S / 2) + ',' + (Math.floor(p / cols) * S + S / 2); }
      if (show) put('polyline', { points: W.map(pt).join(' '), class: 'mz-way' }); put('polyline', { points: trail.map(pt).join(' '), class: 'mz-trail' });
      for (n = 0; n < cols * rows; n++) { var x = n % cols * S, y = Math.floor(n / cols) * S; if ((n + 1) % cols === 0 ? n !== cols * rows - 1 : !open[key(n, n + 1)]) d += 'M' + (x + S) + ' ' + y + 'v' + S; if (n >= cols * (rows - 1) || !open[key(n, n + cols)]) d += 'M' + x + ' ' + (y + S) + 'h' + S; } d += 'M0 0h' + cols * S + 'M0 ' + S + 'v' + (rows - 1) * S; put('path', { d: d, class: 'mz-wall' });
      put('circle', { cx: pt(at).split(',')[0], cy: pt(at).split(',')[1], r: 5.5, class: 'mz-me' }); st.innerHTML = ''; st.appendChild(s);
      note.innerHTML = '<p>' + (won ? '<b>Out!</b> ' + (trail.length - 1) + ' steps, and there was only this one way.' : show ? 'The only way has ' + (W.length - 1) + ' steps.' : 'From the top left to the bottom right. Use the buttons, or click the maze and use the arrow keys. ' + (cols * rows - 1) + ' of ' + (2 * cols * rows - cols - rows) + ' inner walls are open.') + '</p>'; }
    make();
  });
})();

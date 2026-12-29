/*
 * AI Engineering course, chapter 5 widgets (Embeddings and Vector Search).
 * Uses window.AIKIT (the same toy kit learners use as AI in code).
 */
(function () {
  'use strict';
  function NAME(w) { return window.LANGUAGES ? window.LANGUAGES.word(w) : w; }   // a kit name as the chosen language writes it
  var DIMC = ['#e07a3f', '#2a9d8f', '#3a9bd9', '#d9a52b', '#8b6bbf', '#9c6b3c', '#6fa35a', '#d9608a', '#b9a58a', '#b9a58a', '#b9a58a', '#b9a58a'];
  function hex(n) { return '#' + ('00000' + n.toString(16)).slice(-6); }
  function animator(host) {
    var run = 0;
    return { start: function () { return ++run; }, alive: function (id) { return id === run && host.isConnected; }, stop: function () { run++; } };
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function doc(id) { return window.AIKIT.docs.filter(function (d) { return d.id === id; })[0]; }
  function input(label, value) { return el('input', { type: 'text', class: 'ai-textarea', style: 'min-height:0', 'aria-label': label, value: value }); }

  /* -------------------------------------------------- 5.1 embedding bars (2D) */
  reg('embedding-bars', function (host) {
    var K = window.AIKIT;
    var PAIRS = [
      ['Same meaning, no shared words', 'I want my money back', 'How do I get a refund?'],
      ['Shared word, different meaning', 'Refund times', 'Delivery times'],
      ['Close topics', 'my sofa arrived broken', 'the couch came damaged'],
      ['Unrelated', 'forgot my password', 'how to oil an oak table']
    ];
    var tabs = el('div'), a = input('First text', ''), b = input('Second text', ''), out = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs);
    var row = el('div', { class: 'ai-cards' });
    var ca = el('div', { class: 'ai-card' }), cb = el('div', { class: 'ai-card' });
    ca.appendChild(el('b', { text: 'Text A' })); ca.appendChild(a); cb.appendChild(el('b', { text: 'Text B' })); cb.appendChild(b);
    row.appendChild(ca); row.appendChild(cb); host.appendChild(row);
    host.appendChild(el('div', { class: 'w-label', text: 'The 12 numbers of each vector (A on top, B below). Grey columns only reflect the exact words.' }));
    host.appendChild(out); host.appendChild(stats); host.appendChild(note);
    function shared(x, y) {
      var tx = K.terms(x), ty = K.terms(y);
      return tx.filter(function (w, i) { return ty.indexOf(w) !== -1 && tx.indexOf(w) === i; });
    }
    function draw() {
      var va = K.embedText(a.value), vb = K.embedText(b.value), cos = K.cosine(va, vb), sw = shared(a.value, b.value);
      out.innerHTML = '<div class="ai-emb">' + K.dims.map(function (d, i) {
        return '<div class="col"><div class="h"><span style="height:' + Math.round(Math.max(0, va[i]) * 100) + '%;background:' + DIMC[i] + '"></span></div><div class="h b"><span style="height:' + Math.round(Math.max(0, vb[i]) * 100) + '%;background:' + DIMC[i] + '"></span></div><small>' + d + '</small></div>';
      }).join('') + '</div>';
      SD.stats(stats, [['Cosine similarity', cos.toFixed(3), cos > 0.65 ? 'ok' : cos > 0.4 ? 'warn' : 'bad'], ['Shared words', sw.length ? sw.join(', ') : 'none'], ['Vector length', K.norm(va).toFixed(2) + ' and ' + K.norm(vb).toFixed(2)]]);
      note.innerHTML = cos > 0.65 && !sw.length ? '<b>Close in meaning with no shared words.</b> This is what keyword search cannot do: the vectors point the same way because the words mean similar things.'
        : cos < 0.5 && sw.length ? '<b>A shared word, but far apart.</b> The shared word carries little meaning here, so the vectors point different ways.'
          : cos > 0.65 ? 'Close: the same meaning dimensions light up in both.' : 'Far apart: different meaning dimensions light up. Both vectors have length 1, so only their direction matters.';
    }
    SD.tabs(tabs, PAIRS.map(function (p) { return p[0]; }), function (i) { a.value = PAIRS[i][1]; b.value = PAIRS[i][2]; draw(); });
    a.addEventListener('input', draw); b.addEventListener('input', draw);
  });

  /* -------------------------------------------------- 5.2 similarity compass (2D) */
  reg('similarity-compass', function (host) {
    var cfg = { ang: 40, la: 1, lb: 1, norm: false };
    var ctl = el('div'), opts = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    var svgWrap = el('div', { class: 'ai-compass' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(opts); host.appendChild(svgWrap); host.appendChild(stats); host.appendChild(note);
    SD.slider(ctl, { label: 'Angle between A and B', min: 0, max: 180, value: cfg.ang, fmt: function (v) { return v + '°'; } }, function (v) { cfg.ang = v; draw(); });
    SD.slider(ctl, { label: 'Length of A', min: 0.2, max: 2, step: 0.1, value: cfg.la, fmt: function (v) { return (+v).toFixed(1); } }, function (v) { cfg.la = +v; draw(); });
    SD.slider(ctl, { label: 'Length of B', min: 0.2, max: 2, step: 0.1, value: cfg.lb, fmt: function (v) { return (+v).toFixed(1); } }, function (v) { cfg.lb = +v; draw(); });
    var nb = el('button', { type: 'button', class: 'ww-choice', text: 'Normalise both to length 1', onclick: function () { cfg.norm = !cfg.norm; nb.classList.toggle('on', cfg.norm); draw(); } });
    opts.appendChild(nb);
    function draw() {
      var la = cfg.norm ? 1 : cfg.la, lb = cfg.norm ? 1 : cfg.lb, r = cfg.ang * Math.PI / 180;
      var A = [la, 0], B = [lb * Math.cos(r), lb * Math.sin(r)];
      var dot = A[0] * B[0] + A[1] * B[1], cos = Math.cos(r), dist = Math.hypot(A[0] - B[0], A[1] - B[1]);
      var S = 80, cx = 210, cy = 190;
      function P(v) { return [cx + v[0] * S, cy - v[1] * S]; }
      var pa = P(A), pb = P(B), arcR = 34;
      svgWrap.innerHTML = '<svg viewBox="0 0 420 230" role="img" aria-label="Two vectors A and B">' +
        '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="context-stroke"/></marker></defs>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + S + '" fill="none" stroke="#d6b585" stroke-dasharray="4 4"/>' +
        '<line x1="20" y1="' + cy + '" x2="400" y2="' + cy + '" stroke="#e5cfa8"/><line x1="' + cx + '" y1="20" x2="' + cx + '" y2="' + (cy + 30) + '" stroke="#e5cfa8"/>' +
        '<path d="M' + (cx + arcR) + ',' + cy + ' A' + arcR + ',' + arcR + ' 0 0 0 ' + (cx + arcR * Math.cos(r)) + ',' + (cy - arcR * Math.sin(r)) + '" fill="none" stroke="#8b6bbf" stroke-width="2"/>' +
        '<line x1="' + pa[0] + '" y1="' + pa[1] + '" x2="' + pb[0] + '" y2="' + pb[1] + '" stroke="#d9608a" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + pa[0] + '" y2="' + pa[1] + '" stroke="#c8611f" stroke-width="4" marker-end="url(#ah)"/>' +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + pb[0] + '" y2="' + pb[1] + '" stroke="#2a9d8f" stroke-width="4" marker-end="url(#ah)"/>' +
        '<text x="' + (pa[0] + 6) + '" y="' + (pa[1] + 18) + '" font-weight="700" fill="#c8611f">A</text>' +
        '<text x="' + (pb[0] + 6) + '" y="' + (pb[1] - 6) + '" font-weight="700" fill="#2a9d8f">B</text>' +
        '<text x="' + (cx + arcR + 6) + '" y="' + (cy - 8) + '" font-size="12" fill="#8b6bbf">' + cfg.ang + '°</text>' +
        '<text x="' + ((pa[0] + pb[0]) / 2 + 6) + '" y="' + ((pa[1] + pb[1]) / 2) + '" font-size="12" fill="#d9608a">distance</text>' +
        '<text x="' + (cx - S + 4) + '" y="' + (cy + S - 64) + '" font-size="11" fill="#9a7a50">length 1</text></svg>';
      SD.stats(stats, [['Cosine', cos.toFixed(3), cos > 0.7 ? 'ok' : cos > 0.2 ? 'warn' : 'bad'], ['Dot product', dot.toFixed(3)], ['Euclidean distance', dist.toFixed(3)]]);
      note.innerHTML = cfg.norm || (Math.abs(la - 1) < 0.05 && Math.abs(lb - 1) < 0.05)
        ? 'Both vectors have length 1, so <b>dot product = cosine</b>, and distance = √(2 − 2 × cosine). All three rank neighbours the same way. Move the angle and watch them move together.'
        : 'The lengths differ from 1, so the <b>dot product</b> grows or shrinks with them while <b>cosine</b> stays the same. Make B longer: the dot product rises though the angle, and so the meaning, has not changed.';
    }
    draw();
  });

  /* -------------------------------------------------- 5.3 HNSW graph search (3D) */
  reg('hnsw-3d', function (host) {
    var K = window.AIKIT;
    var QUERIES = [['Query in the far corner', [6.2, -4.1]], ['Query near the middle', [0.8, 1.2]], ['Query on the left edge', [-6.6, 3.6]]];
    var N = 64, LAYERS = 3, GAP = 4.4;
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 25, lookY: 4.2, height: 480, rotY: -0.38, rotX: 0.36, hint: 'Drag to turn · three layers of the same points: dense at the bottom, sparse express lanes on top' });
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(note);
    if (!S) return;
    var rnd = K.rng(7), pts = [], level = [];
    for (var i = 0; i < N; i++) {
      pts.push([(rnd() * 2 - 1) * 7.5, (rnd() * 2 - 1) * 5]);
      var r = rnd(); level.push(i === 0 ? 2 : r < 0.07 ? 2 : r < 0.3 ? 1 : 0);
    }
    function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }
    var M = [4, 3, 2], graph = [];
    for (var L = 0; L < LAYERS; L++) {
      var ids = []; for (i = 0; i < N; i++) if (level[i] >= L) ids.push(i);
      var g = {};
      ids.forEach(function (a) {
        var near = ids.filter(function (b) { return b !== a; }).sort(function (x, y) { return d2(pts[a], pts[x]) - d2(pts[a], pts[y]); }).slice(0, M[L]);
        g[a] = g[a] || []; near.forEach(function (b) { if (g[a].indexOf(b) === -1) g[a].push(b); g[b] = g[b] || []; if (g[b].indexOf(a) === -1) g[b].push(a); });
      });
      graph.push({ ids: ids, g: g });
    }
    var COLS = [0xe9b872, 0x9fc6e6, 0xd8a7c9];
    var meshes = [], edges = [];
    for (L = 0; L < LAYERS; L++) {
      var plate = S.box(17, 0.06, 11.5, [0xe9d3ad, 0xdfe9ee, 0xf1dde8][L], 0.45); plate.position.set(0, L * GAP - 0.1, 0);
      S.label(['LAYER 0 · every point', 'LAYER 1 · 1 in 4', 'LAYER 2 · express lanes'][L], [-8.4, L * GAP + 0.5, -5.6], 'ai-pt grp');
      meshes.push({});
      graph[L].ids.forEach(function (a) {
        var s = S.sphere(L === 0 ? 0.16 : 0.22, COLS[L]); s.position.set(pts[a][0], L * GAP + 0.15, pts[a][1]); meshes[L][a] = s;
      });
      var seen = {};
      Object.keys(graph[L].g).forEach(function (a) {
        graph[L].g[a].forEach(function (b) {
          var key = Math.min(a, b) + '-' + Math.max(a, b); if (seen[key]) return; seen[key] = 1;
          var ln = S.line([[pts[a][0], L * GAP + 0.15, pts[a][1]], [pts[b][0], L * GAP + 0.15, pts[b][1]]], 0xb59a74);
          ln.material.transparent = true; ln.material.opacity = 0.35; edges.push(ln);
        });
      });
    }
    var q = [0, 0], qPins = [], walker = S.sphere(0.4, 0xc8611f), trail = [], anim = animator(host), visitedMesh = [];
    var qLab = S.label('query', [0, 0, 0], 'ai-pt q');
    for (L = 0; L < LAYERS; L++) { var pin = S.box(0.12, 0.6, 0.12, 0x2a9d8f); qPins.push(pin); }
    function placeQuery() {
      qPins.forEach(function (p, L2) { p.position.set(q[0], L2 * GAP + 0.3, q[1]); });
      qLab.pos.set(q[0], LAYERS * GAP - GAP + 1.1, q[1]);
    }
    function reset() {
      anim.stop();
      trail.forEach(function (t) { S.root.remove(t); }); trail = [];
      visitedMesh.forEach(function (m) { m.scale.set(1, 1, 1); m.material.emissive && m.material.emissive.setHex(0); }); visitedMesh = [];
      var top = graph[LAYERS - 1].ids[0];
      walker.position.set(pts[top][0], (LAYERS - 1) * GAP + 0.5, pts[top][1]);
    }
    function mark(m, color) { m.scale.set(1.7, 1.7, 1.7); if (m.material.emissive) m.material.emissive.setHex(color); visitedMesh.push(m); }
    async function run() {
      reset();
      var id = anim.start(), cur = graph[LAYERS - 1].ids[0], dists = 1, hops = 0;
      SD.stats(stats, [['Distance checks', '…'], ['Hops', '0'], ['Found', '…']]);
      for (var L2 = LAYERS - 1; L2 >= 0; L2--) {
        if (L2 < LAYERS - 1) {
          var from = walker.position.clone();
          await S.moveTo(walker, pts[cur][0], L2 * GAP + 0.5, pts[cur][1], 500);
          if (!anim.alive(id)) return;
          var drop = S.line([from, walker.position.clone()], 0x2a9d8f); trail.push(drop);
        }
        mark(meshes[L2][cur], 0x7a3a10);
        note.innerHTML = 'Layer <b>' + L2 + '</b>: from the current point, check every neighbour and hop to the one closest to the query. Stop when none is closer' + (L2 ? ', then drop a layer.' : '.');
        while (true) {
          var best = cur, bd = d2(pts[cur], q);
          graph[L2].g[cur].forEach(function (n) { dists++; var dd = d2(pts[n], q); if (dd < bd) { bd = dd; best = n; } });
          SD.stats(stats, [['Distance checks', String(dists)], ['Hops', String(hops)], ['Layer', String(L2)]]);
          if (best === cur) break;
          var p0 = walker.position.clone();
          await S.moveTo(walker, pts[best][0], L2 * GAP + 0.5, pts[best][1], 420);
          if (!anim.alive(id)) return;
          var seg = S.line([p0, walker.position.clone()], 0xc8611f); trail.push(seg);
          cur = best; hops++; mark(meshes[L2][cur], 0x7a3a10);
          await wait(120);
        }
        await wait(300);
      }
      var truth = 0; for (var j = 1; j < N; j++) if (d2(pts[j], q) < d2(pts[truth], q)) truth = j;
      var ok = truth === cur;
      if (!ok) mark(meshes[0][truth], 0x1f6f66);
      SD.stats(stats, [['Distance checks', dists + ' of ' + N, 'ok'], ['Hops', String(hops)], ['Found the true nearest', ok ? 'yes' : 'no, a close one', ok ? 'ok' : 'warn']]);
      note.innerHTML = (ok ? '<b>Found the true nearest point</b>' : '<b>Found a near point, not the nearest</b> (the true one glows teal). A larger search list, ' + NAME('efSearch') + ', would usually catch it.') +
        ' It needed <b>' + dists + '</b> distance checks; flat search needs all <b>' + N + '</b>. With millions of points the gap is thousands of times.';
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Search', onclick: run }));
    ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reset', onclick: function () { reset(); note.innerHTML = 'Press Search to walk the layers.'; } }));
    SD.tabs(tabs, QUERIES.map(function (x) { return x[0]; }), function (i2) {
      q = QUERIES[i2][1].slice(); placeQuery(); reset();
      SD.stats(stats, [['Distance checks', '0'], ['Hops', '0'], ['Points', String(N)]]);
      note.innerHTML = 'The teal pins mark the query on every layer. Search starts at the entry point on the top layer. Press <b>Search</b>.';
    });
  });

  /* -------------------------------------------------- 5.4 filtered search (2D) */
  reg('filter-search', function (host) {
    var K = window.AIKIT;
    var Q = ['How long do I have to return something?', 'How much does delivery cost?', 'I was charged twice', 'my sofa arrived broken'];
    var REG = [['Any region', null], ['Ireland', ['ie', 'all']], ['UK', ['uk', 'all']]];
    var CAT = [['Any topic', null], ['returns', 'returns'], ['delivery', 'delivery'], ['payment', 'payment'], ['warranty', 'warranty']];
    var cfg = { q: Q[3], reg: 1, cat: 4, k: 3 };
    var tabs = el('div'), regRow = el('div', { class: 'ww-choices', style: 'margin:6px 0' }), catRow = el('div', { class: 'ww-choices', style: 'margin:6px 0' }), ctl = el('div');
    var cols = el('div', { class: 'ai-cards' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs);
    host.appendChild(el('div', { class: 'w-label', text: 'Filter: region' })); host.appendChild(regRow);
    host.appendChild(el('div', { class: 'w-label', text: 'Filter: topic' })); host.appendChild(catRow);
    host.appendChild(ctl); host.appendChild(cols); host.appendChild(stats); host.appendChild(note);
    function chips(row, list, key) {
      row.innerHTML = '';
      list.forEach(function (it, i) { row.appendChild(el('button', { type: 'button', class: 'ww-choice' + (cfg[key] === i ? ' on' : ''), text: it[0], onclick: function () { cfg[key] = i; chips(row, list, key); draw(); } })); });
    }
    SD.slider(ctl, { label: 'Results wanted (k)', min: 1, max: 6, value: cfg.k }, function (v) { cfg.k = v; draw(); });
    function ok(d) {
      var r = REG[cfg.reg][1], c = CAT[cfg.cat][1];
      return (!r || r.indexOf(d.region) !== -1) && (!c || d.category === c);
    }
    function card(title, ids, all, cls) {
      return '<div class="ai-card ' + cls + '"><b>' + title + '</b>' + (ids.length ? '<ol class="ai-list">' + ids.map(function (r) { var d = doc(r.id); return '<li><code>' + r.id + '</code> ' + esc(d.title) + ' <small>' + r.score.toFixed(2) + ' · ' + d.region + '</small></li>'; }).join('') + '</ol>' : '<p><i>No results.</i></p>') + (all ? '<small>' + all + '</small>' : '') + '</div>';
    }
    function draw() {
      var ranked = K.vectorSearch(K.docs, cfg.q, K.docs.length);
      var post = ranked.slice(0, cfg.k).filter(function (r) { return ok(doc(r.id)); });
      var pre = ranked.filter(function (r) { return ok(doc(r.id)); }).slice(0, cfg.k);
      var dropped = ranked.slice(0, cfg.k).filter(function (r) { return !ok(doc(r.id)); }).map(function (r) { return r.id; });
      var matching = K.docs.filter(ok).length;
      cols.innerHTML = card('Post-filter: top ' + cfg.k + ', then filter', post, dropped.length ? 'Removed after searching: ' + dropped.join(', ') : '', post.length < Math.min(cfg.k, matching) ? 'bad' : 'ok') +
        card('Pre-filter: filter, then top ' + cfg.k, pre, matching + ' of ' + K.docs.length + ' articles match the filter', 'ok');
      SD.stats(stats, [['Post-filter results', post.length + ' of ' + cfg.k, post.length < Math.min(cfg.k, matching) ? 'bad' : 'ok'], ['Pre-filter results', pre.length + ' of ' + cfg.k, 'ok'], ['Articles passing the filter', matching + ' / ' + K.docs.length]]);
      note.innerHTML = post.length < pre.length
        ? '<b>Post-filtering came back short.</b> The nearest ' + cfg.k + ' articles were mostly the wrong region or topic, so filtering afterwards threw them away, although matching articles existed further down. Pre-filtering searches only matching articles.'
        : 'Here both give the same results, because the nearest articles already pass the filter. Make the filter stricter (Ireland plus a topic) and watch post-filtering fall short.';
    }
    chips(regRow, REG, 'reg'); chips(catRow, CAT, 'cat');
    SD.tabs(tabs, Q, function (i) { cfg.q = Q[i]; draw(); }, 3);
  });

  /* -------------------------------------------------- 5.5 hybrid fusion (2D) */
  reg('hybrid-fusion', function (host) {
    var K = window.AIKIT;
    var Q = [['VAT invoice', 'PAY-03'], ['I want my money back', 'RET-04'], ['the couch arrived ripped', 'WAR-02'], ['express delivery cost', 'SHP-04'], ['Custom…', null]];
    var cfg = { q: Q[0][0], want: Q[0][1] };
    var tabs = el('div'), inp = input('Query', ''), cols = el('div', { class: 'ai-cards ai-three' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(inp); host.appendChild(cols); host.appendChild(stats); host.appendChild(note);
    function list(title, rows, fmt, cls) {
      return '<div class="ai-card ' + (cls || '') + '"><b>' + title + '</b>' + (rows.length ? '<ol class="ai-list">' + rows.map(function (r) {
        return '<li class="' + (r.id === cfg.want ? 'want' : '') + '"><code>' + r.id + '</code> ' + esc(doc(r.id).title) + ' <small>' + fmt(r) + '</small></li>';
      }).join('') + '</ol>' : '<p><i>No document shares a word with the query.</i></p>') + '</div>';
    }
    function rank(rows, id) { for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return i + 1; return 0; }
    function draw() {
      var q = inp.value, kw = K.bm25(K.docs, q).slice(0, 10), vec = K.vectorSearch(K.docs, q, 10);
      var tot = {};
      [kw, vec].forEach(function (l) { l.forEach(function (r, i) { tot[r.id] = (tot[r.id] || 0) + 1 / (61 + i); }); });
      var fused = Object.keys(tot).map(function (id) { return { id: id, score: tot[id], kw: rank(kw, id), vec: rank(vec, id) }; }).sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
      cols.innerHTML = list('Keyword (BM25)', kw.slice(0, 5), function (r) { return r.score.toFixed(2); }) +
        list('Vector (cosine)', vec.slice(0, 5), function (r) { return r.score.toFixed(2); }) +
        list('Fused (RRF)', fused.slice(0, 5), function (r) { return r.score.toFixed(4) + ' · ' + (r.kw ? 'kw #' + r.kw : 'kw –') + ', ' + (r.vec ? 'vec #' + r.vec : 'vec –'); }, 'pick');
      if (!cfg.want) { SD.stats(stats, [['Keyword hits', String(kw.length)], ['Fused top result', fused[0] ? fused[0].id : '–']]); note.innerHTML = 'Type any question about the shop. Compare where keyword and vector search agree and disagree.'; return; }
      var rk = rank(kw.slice(0, 5), cfg.want), rv = rank(vec.slice(0, 5), cfg.want), rf = rank(fused.slice(0, 5), cfg.want);
      function t(r) { return r ? '#' + r : 'missed'; }
      SD.stats(stats, [['Right answer: ' + cfg.want, doc(cfg.want).title], ['Keyword', t(rk), rk ? 'ok' : 'bad'], ['Vector', t(rv), rv && rv <= 2 ? 'ok' : rv ? 'warn' : 'bad'], ['Fused', t(rf), rf && rf <= 2 ? 'ok' : 'warn']]);
      note.innerHTML = !rk ? '<b>Keyword search finds nothing useful</b>: the query shares no words with the right article. Vector search catches the meaning, and fusion keeps it near the top.'
        : rv > 2 || !rv ? '<b>Vector search is fuzzy here</b>: exact terms like "' + esc(q) + '" matter more than general meaning. Keyword search nails it, and fusion keeps it on top.'
          : 'Both lists find it, so fusion puts it firmly first. Documents found by only one list still make the fused list, just lower.';
    }
    SD.tabs(tabs, Q.map(function (x) { return x[0]; }), function (i) {
      cfg.want = Q[i][1];
      if (Q[i][1]) inp.value = Q[i][0]; else { inp.value = ''; inp.focus(); }
      draw();
    });
    inp.addEventListener('input', function () { cfg.want = null; draw(); });
  });
})();

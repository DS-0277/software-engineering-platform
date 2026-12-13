/*
 * Software Architecture course, chapter 4 widgets (single-deployment styles).
 */
(function () {
  'use strict';
  var tabs = function (host, names, onPick, start) { return window.awTabs(host, names, onPick, start); };

  /* -------------------------------------------------- 4.1 the layer cake (3D) */
  reg('layer-cake-3d', function (host) {
    var LAYERS = [['Presentation', 0x2563eb], ['Business', 0x7c3aed], ['Persistence', 0xd97706], ['Database', 0x059669]];
    var REQS = [
      { name: 'Place an order', path: [0, 1, 2, 3], work: [1, 1, 1, 1], text: 'Every layer does real work: the page takes input, business checks stock and prices, persistence saves, the database stores. This is the style working as intended.' },
      { name: 'Get customer by ID (sinkhole)', path: [0, 1, 2, 3], work: [1, 0, 1, 1], text: 'The business layer only passes the request on. A few of these are normal; if most requests look like this, the layers are costing more than they give.' },
      { name: 'Shortcut: page reads the database code directly', path: [0, 2, 3], work: [1, 0, 1, 1], skip: true, text: 'The page skips the closed business layer. It is faster to write, but any rule added to the business layer (permissions, hiding blocked customers) is silently bypassed.' }
    ];
    var top = el('div');
    host.appendChild(top);
    var S = window.scene3d ? window.scene3d(host, { height: 340, distance: 13, rotX: 0.38, rotY: -0.6, sway: false, hint: 'Drag to turn' }) : null;
    var info = el('div', { class: 'aw-panel' });
    var go = el('button', { type: 'button', class: 'btn small primary', text: 'Send the request ▶' });
    host.appendChild(el('div', { class: 'w-row' }, [go]));
    host.appendChild(info);
    var slabs = [], ball = null, T = S && S.THREE, cur = 0, running = false;
    function yOf(i) { return 3 - i * 1.35; }
    if (S) {
      LAYERS.forEach(function (L, i) {
        var m = i === 3 ? new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 0.9, 40), S.mat(L[1]).clone()) : new T.Mesh(new T.BoxGeometry(6, 0.9, 3.4), S.mat(L[1], 0.88).clone());
        m.position.set(0, yOf(i), 0); S.root.add(m); slabs.push(m);
        S.label(L[0], [3.9, yOf(i), 0], 'small');
      });
      ball = S.sphere(0.32, 0xfacc15); ball.position.set(-4, 4.6, 0);
      S.setTarget(0, 1, 0);
    }
    function reset() {
      slabs.forEach(function (m, i) { m.material.color.setHex(LAYERS[i][1]); m.material.emissive && m.material.emissive.setHex(0); });
      if (ball) ball.position.set(-4, 4.6, 0);
    }
    function run() {
      if (running) return;
      var R = REQS[cur];
      reset();
      if (!S) { info.innerHTML = R.text; return; }
      running = true;
      var steps = R.path.concat(R.path.slice(0, -1).reverse());
      var p = Promise.resolve();
      p = p.then(function () { return S.moveTo(ball, R.skip ? -1.2 : 0, yOf(0) + 0.75, 1.9, 400); });
      steps.forEach(function (li, k) {
        p = p.then(function () {
          var x = R.skip && li === 2 ? 0 : 0;
          return S.moveTo(ball, x, yOf(li) + (k === 0 ? 0.75 : 0), 1.9, 420);
        }).then(function () {
          var did = R.work[li];
          slabs[li].material.emissive.setHex(did ? 0x1f7a3a : 0x555555);
          if (!did) slabs[li].material.color.setHex(0x9ca3af);
          return S.tween(180, function () {});
        });
      });
      if (R.skip) {
        p = p.then(function () { slabs[1].material.color.setHex(0xfca5a5); });
      }
      p.then(function () { return S.moveTo(ball, 4, 4.6, 0, 450); }).then(function () {
        running = false;
        var used = R.path.length, worked = R.path.filter(function (i) { return R.work[i]; }).length;
        info.innerHTML = '<b>' + esc(R.name) + '</b>: passed ' + used + ' of 4 layers; ' + worked + ' did real work.' + (R.skip ? ' <span class="aw-pill bad">Business layer skipped</span>' : '') + '<br>' + R.text;
      });
    }
    go.addEventListener('click', run);
    tabs(top, REQS.map(function (r) { return r.name; }), function (i) { cur = i; reset(); info.innerHTML = 'Press <b>Send the request</b> and watch which layers light up green (real work) or grey (pass-through).'; });
    if (!S) host.insertBefore(el('p', { class: 'w-note', text: '(3D is not available in this browser; the explanations still work.)' }), info);
  });

  /* -------------------------------------------------- 4.2 modular monolith: allowed and blocked calls */
  reg('mono-explorer', function (host) {
    var MODS = [['catalogue', 'Catalogue', '#2563eb'], ['cart', 'Cart', '#7c3aed'], ['checkout', 'Checkout', '#db2777'], ['shipping', 'Shipping', '#059669']];
    var CALLS = [
      { name: 'Checkout → Cart public API: getItems(cartId)', from: 'checkout', to: 'cart', part: 'api', ok: true, why: 'Through the published API. Cart can change its insides freely.' },
      { name: 'Checkout → Shipping public API: quote(address)', from: 'checkout', to: 'shipping', part: 'api', ok: true, why: 'A normal cross-module call through the API.' },
      { name: 'Cart → Catalogue internal PriceCache class', from: 'cart', to: 'catalogue', part: 'internal', ok: false, why: 'Blocked by the architecture test: only catalogue/api may be imported from outside Catalogue.' },
      { name: 'Shipping → SQL join on checkout_orders table', from: 'shipping', to: 'checkout', part: 'data', ok: false, why: 'Blocked: Shipping\'s database user has no rights on Checkout\'s schema. Ask Checkout\'s API, or listen to its OrderPlaced event.' },
      { name: 'Checkout → its own internal tax helper', from: 'checkout', to: 'checkout', part: 'internal', ok: true, why: 'Anything inside your own module is allowed.' }
    ];
    var pick = 0;
    var row = el('div', { class: 'aw-tabs' }), pic = el('div'), info = el('div', { class: 'aw-panel' });
    host.appendChild(row); host.appendChild(pic); host.appendChild(info);
    function draw() {
      row.innerHTML = '';
      CALLS.forEach(function (c, i) { row.appendChild(el('button', { type: 'button', class: 'aw-tab' + (i === pick ? ' on' : ''), text: c.name, onclick: function () { pick = i; draw(); } })); });
      var C = CALLS[pick], W = 700, mw = 150, gap = 17;
      var s = '<svg class="aw-svg" viewBox="0 0 ' + W + ' 300" role="img" aria-label="Modules in one deployable">';
      s += '<rect x="4" y="4" width="692" height="292" rx="18" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6"/>';
      s += '<text x="350" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="#61697f">One deployable (shop.jar / shop-app)</text>';
      var X = {};
      MODS.forEach(function (m, i) {
        var x = 20 + i * (mw + gap); X[m[0]] = x;
        s += '<rect x="' + x + '" y="40" width="' + mw + '" height="244" rx="12" fill="#fff" stroke="' + m[2] + '" stroke-width="2.5"/>';
        s += '<text x="' + (x + mw / 2) + '" y="62" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2233">' + m[1] + '</text>';
        s += '<rect x="' + (x + 12) + '" y="74" width="' + (mw - 24) + '" height="40" rx="8" fill="' + m[2] + '"/><text x="' + (x + mw / 2) + '" y="99" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">public API</text>';
        s += '<rect x="' + (x + 12) + '" y="124" width="' + (mw - 24) + '" height="80" rx="8" fill="#f1f5f9" stroke="#cbd5e1"/><text x="' + (x + mw / 2) + '" y="168" text-anchor="middle" font-size="13" fill="#475569">internal code</text>';
        s += '<path d="M' + (x + 30) + ' 222 v40 a' + (mw / 2 - 30) + ' 8 0 0 0 ' + (mw - 60) + ' 0 v-40" fill="#e4f6ee" stroke="#059669" stroke-width="2"/><ellipse cx="' + (x + mw / 2) + '" cy="222" rx="' + (mw / 2 - 30) + '" ry="8" fill="#e4f6ee" stroke="#059669" stroke-width="2"/>';
        s += '<text x="' + (x + mw / 2) + '" y="250" text-anchor="middle" font-size="12" fill="#1d2233">own tables</text>';
      });
      var fx = X[C.from] + mw / 2, tx = X[C.to] + mw / 2;
      var ty = C.part === 'api' ? 94 : C.part === 'internal' ? 164 : 244;
      var col = C.ok ? '#059669' : '#dc2626';
      if (C.from === C.to) {
        s += '<path d="M' + (fx + 50) + ' 94 C ' + (fx + 95) + ' 110, ' + (fx + 95) + ' 150, ' + (fx + 50) + ' 164" fill="none" stroke="' + col + '" stroke-width="3.5"/>';
      } else {
        var dir = tx > fx ? 1 : -1;
        s += '<path d="M' + (fx + dir * 60) + ' 150 C ' + ((fx + tx) / 2) + ' 136, ' + ((fx + tx) / 2) + ' ' + ty + ', ' + (tx - dir * 60) + ' ' + ty + '" fill="none" stroke="' + col + '" stroke-width="3.5" stroke-dasharray="' + (C.ok ? '0' : '8 6') + '"/>';
        s += '<circle cx="' + (tx - dir * 60) + '" cy="' + ty + '" r="6" fill="' + col + '"/>';
        if (!C.ok) s += '<text x="' + ((fx + tx) / 2) + '" y="' + (ty - 14) + '" text-anchor="middle" font-size="26" font-weight="800" fill="#dc2626">✕</text>';
      }
      s += '</svg>';
      pic.innerHTML = s;
      info.innerHTML = '<span class="aw-pill ' + (C.ok ? 'ok' : 'bad') + '">' + (C.ok ? 'Allowed' : 'Blocked') + '</span> ' + C.why;
    }
    draw();
  });

  /* -------------------------------------------------- 4.3 hexagon: swap adapters, the core stays */
  reg('hexagon-swap', function (host) {
    var DRIVING = [['Web UI', 'POST /orders {"items":["book"]}'], ['Command line', '$ shop place-order book'], ['Automated test', 'test("places an order")']];
    var DRIVEN = [['PostgreSQL', 'INSERT INTO orders ...'], ['In-memory store', 'orders.push({...}) (in memory)'], ['MongoDB', 'db.orders.insertOne({...})']];
    var di = 0, dd = 0, changes = 0;
    var rowA = el('div', { class: 'aw-tabs' }), rowB = el('div', { class: 'aw-tabs' }), pic = el('div'), log = el('div', { class: 'aw-log' });
    var run = el('button', { type: 'button', class: 'btn small primary', text: 'Place an order ▶' });
    host.appendChild(el('p', { class: 'w-note', text: 'Driving adapter (left):' })); host.appendChild(rowA);
    host.appendChild(el('p', { class: 'w-note', text: 'Driven adapter for the OrderRepository port (right):' })); host.appendChild(rowB);
    host.appendChild(pic); host.appendChild(el('div', { class: 'w-row' }, [run])); host.appendChild(log);
    var W = 700, H = 280, cx = 350, cy = 140;
    function hex(r) { var p = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i; p.push((cx + r * Math.cos(a)) + ',' + (cy + r * Math.sin(a))); } return p.join(' '); }
    pic.innerHTML = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Hexagonal architecture with swappable adapters">' +
      '<polygon points="' + hex(125) + '" fill="#eef2ff" stroke="#4f46e5" stroke-width="3"/>' +
      '<polygon points="' + hex(68) + '" fill="#4f46e5"/>' +
      '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">Order rules</text><text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="12" fill="#e0e7ff">(the core)</text>' +
      '<rect x="218" y="122" width="22" height="36" rx="4" fill="#fff" stroke="#4f46e5" stroke-width="2"/><text x="229" y="200" text-anchor="middle" font-size="11" fill="#4f46e5">PlaceOrder</text>' +
      '<rect x="460" y="122" width="22" height="36" rx="4" fill="#fff" stroke="#4f46e5" stroke-width="2"/><text x="471" y="200" text-anchor="middle" font-size="11" fill="#4f46e5">OrderRepository</text>' +
      '<g class="hx-a" style="transition: transform .5s, opacity .5s"><rect x="20" y="110" width="170" height="60" rx="12" fill="#fff" stroke="#2563eb" stroke-width="3"/><text class="hx-at" x="105" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2233"></text></g>' +
      '<line x1="190" y1="140" x2="216" y2="140" stroke="#2563eb" stroke-width="3"/>' +
      '<g class="hx-b" style="transition: transform .5s, opacity .5s"><rect x="510" y="110" width="170" height="60" rx="12" fill="#fff" stroke="#059669" stroke-width="3"/><text class="hx-bt" x="595" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2233"></text></g>' +
      '<line x1="484" y1="140" x2="510" y2="140" stroke="#059669" stroke-width="3"/>' +
      '<text class="hx-c" x="350" y="268" text-anchor="middle" font-size="14" font-weight="700" fill="#059669"></text></svg>';
    var svg = pic.querySelector('svg');
    function swap(g, txt, label) {
      g.style.opacity = '0'; g.style.transform = 'translateY(30px)';
      setTimeout(function () { svg.querySelector(txt).textContent = label; g.style.transform = 'translateY(0)'; g.style.opacity = '1'; }, 260);
    }
    function caption() { svg.querySelector('.hx-c').textContent = 'Adapter swaps so far: ' + changes + '   ·   Lines changed in the core: 0'; }
    function draw(which) {
      rowA.innerHTML = ''; rowB.innerHTML = '';
      DRIVING.forEach(function (d, i) { rowA.appendChild(el('button', { type: 'button', class: 'aw-tab' + (i === di ? ' on' : ''), text: d[0], onclick: function () { if (i !== di) { di = i; changes++; draw('a'); } } })); });
      DRIVEN.forEach(function (d, i) { rowB.appendChild(el('button', { type: 'button', class: 'aw-tab' + (i === dd ? ' on' : ''), text: d[0], onclick: function () { if (i !== dd) { dd = i; changes++; draw('b'); } } })); });
      if (which !== 'b') swap(svg.querySelector('.hx-a'), '.hx-at', DRIVING[di][0]);
      if (which !== 'a') swap(svg.querySelector('.hx-b'), '.hx-bt', DRIVEN[dd][0]);
      caption();
    }
    run.addEventListener('click', function () {
      log.innerHTML = '';
      var lines = [
        ['', DRIVING[di][0] + ':  ' + DRIVING[di][1]],
        ['', '→ PlaceOrder port → core checks the items and the total'],
        ['', '→ core calls OrderRepository.save(order)'],
        ['', DRIVEN[dd][0] + ':  ' + DRIVEN[dd][1]],
        ['ok', '✓ Order 1042 placed. Core code used: identical every time.']
      ];
      lines.forEach(function (l, i) { setTimeout(function () { log.appendChild(el('div', { class: l[0], text: l[1] })); }, i * 280); });
    });
    draw();
  });

  /* -------------------------------------------------- 4.4 a log pipeline you can reorder */
  reg('pipeline-run', function (host) {
    var F = {
      parse: { name: 'Parse into fields', ms: 1, keep: 1 },
      mask: { name: 'Mask email addresses', ms: 0.5, keep: 1 },
      errors: { name: 'Keep only error lines', ms: 0.2, keep: 0.08 },
      geo: { name: 'Look up IP country (slow)', ms: 6, keep: 1 }
    };
    var order = ['geo', 'mask', 'errors', 'parse'];
    var N = 100000;
    var list = el('div'), chart = el('div'), info = el('div', { class: 'aw-panel' });
    host.appendChild(el('p', { class: 'w-note', text: 'Source: 100,000 raw log lines per minute → your filters → Sink: dashboard. Use the arrows to reorder the filters.' }));
    host.appendChild(list); host.appendChild(chart); host.appendChild(info);
    function draw() {
      list.innerHTML = '';
      order.forEach(function (k, i) {
        var up = el('button', { type: 'button', class: 'btn small', text: '↑', 'aria-label': 'Move up', onclick: function () { if (i > 0) { order.splice(i - 1, 0, order.splice(i, 1)[0]); draw(); } } });
        var dn = el('button', { type: 'button', class: 'btn small', text: '↓', 'aria-label': 'Move down', onclick: function () { if (i < order.length - 1) { order.splice(i + 1, 0, order.splice(i, 1)[0]); draw(); } } });
        list.appendChild(el('div', { style: 'display:flex;align-items:center;gap:6px;margin:4px 0' }, [el('b', { text: (i + 1) + '.' }), el('span', { text: F[k].name, style: 'flex:0 1 260px' }), up, dn]));
      });
      // simulate
      var n = N, parsed = false, masked = false, issues = [], total = 0, rows = [];
      order.forEach(function (k) {
        var f = F[k], inN = n, ms = inN * f.ms / 1000;
        var broken = (k === 'errors' || k === 'geo' || k === 'mask') && !parsed;
        if (broken) issues.push('"' + f.name + '" runs before parsing, so it has no fields to work with: it must guess from raw text (or fails).');
        if (k === 'geo' && !masked) issues.push('The IP look-up service receives lines that still contain email addresses.');
        if (k === 'parse') parsed = true;
        if (k === 'mask') masked = true;
        if (k === 'errors') n = Math.round(n * f.keep);
        total += ms;
        rows.push({ name: f.name, inN: inN, out: n, ms: ms });
      });
      if (!masked) issues.push('Emails are never masked.');
      var max = Math.max.apply(null, rows.map(function (r) { return r.ms; }));
      var s = '<svg class="aw-svg" viewBox="0 0 700 ' + (rows.length * 46 + 10) + '" role="img" aria-label="Time spent per filter">';
      rows.forEach(function (r, i) {
        var y = 6 + i * 46, w = Math.max(4, r.ms / max * 380);
        s += '<text x="0" y="' + (y + 18) + '" font-size="13" font-weight="700" fill="#1d2233">' + r.name + '</text>';
        s += '<text x="0" y="' + (y + 36) + '" font-size="11.5" fill="#61697f">' + r.inN.toLocaleString() + ' in → ' + r.out.toLocaleString() + ' out</text>';
        s += '<rect x="230" y="' + (y + 8) + '" width="' + w + '" height="24" rx="6" fill="' + (r.ms > 100 ? '#dc2626' : '#4f46e5') + '"/>';
        s += '<text x="' + (236 + w) + '" y="' + (y + 25) + '" font-size="12.5" font-weight="700" fill="#1d2233">' + Math.round(r.ms) + ' s CPU</text>';
      });
      s += '</svg>';
      chart.innerHTML = s;
      var ok = !issues.length;
      info.innerHTML = '<b>Total: ' + Math.round(total) + ' seconds of CPU per minute of logs</b> ' + (ok ? (total < 40 ? '<span class="aw-pill ok">Correct and cheap</span>' : '<span class="aw-pill warn">Correct, but expensive</span>') : '<span class="aw-pill bad">' + issues.length + ' problem' + (issues.length > 1 ? 's' : '') + '</span>') +
        (issues.length ? '<ul>' + issues.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        (ok && total >= 40 ? '<br>The slow look-up runs on every line. Could a cheaper filter drop lines before it?' : '');
    }
    draw();
  });

  /* -------------------------------------------------- 4.5 a tiny editor core with plug-ins */
  reg('plugin-editor', function (host) {
    var TEXT = 'Teh team shiped the new **search** feature today. It is reely fast.';
    var PLUGS = [
      { id: 'count', name: 'Word count', on: true },
      { id: 'spell', name: 'Spell check', on: false },
      { id: 'md', name: 'Markdown preview', on: false },
      { id: 'dark', name: 'Dark theme', on: false },
      { id: 'bad', name: 'Buggy plug-in (throws an error)', on: false }
    ];
    var FIX = { Teh: 'The', shiped: 'shipped', reely: 'really' };
    var row = el('div', { class: 'w-row' }), view = el('div'), reg2 = el('div', { class: 'aw-panel' });
    host.appendChild(row); host.appendChild(view); host.appendChild(reg2);
    PLUGS.forEach(function (p) {
      var cb = el('input', { type: 'checkbox' }); cb.checked = p.on;
      cb.addEventListener('change', function () { p.on = cb.checked; draw(); });
      row.appendChild(el('label', { style: 'margin-right:12px' }, [cb, document.createTextNode(' ' + p.name)]));
    });
    // each plug-in implements part of a small contract: decorate(html), status(text), theme()
    var IMPL = {
      count: { status: function (t) { return t.split(/\s+/).filter(Boolean).length + ' words'; } },
      spell: { decorate: function (h) { return h.replace(/\b(Teh|shiped|reely)\b/g, function (w) { return '<u style="text-decoration: wavy underline #dc2626" title="Did you mean ' + FIX[w] + '?">' + w + '</u>'; }); }, status: function () { return '3 spelling issues'; } },
      md: { decorate: function (h) { return h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); } },
      dark: { theme: function () { return 'background:#1e1e2e;color:#e5e7eb'; } },
      bad: { decorate: function () { throw new Error('ChartWidget is not defined'); } }
    };
    function draw() {
      var html = esc(TEXT), status = [], style = 'background:#fff;color:#1d2233', errors = [];
      PLUGS.forEach(function (p) {
        if (!p.on) return;
        var I = IMPL[p.id];
        try {   // the core protects itself: a failing plug-in is reported and skipped
          if (I.decorate) html = I.decorate(html);
          if (I.status) status.push(I.status(TEXT));
          if (I.theme) style = I.theme();
        } catch (e) { errors.push(p.name + ': ' + e.message); }
      });
      view.innerHTML = '';
      view.appendChild(el('div', { style: 'border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-top:8px' }, [
        el('div', { style: 'padding:6px 12px;background:#e5e7f2;font:600 13px var(--sans);color:#475569', text: 'notes.md · core editor' }),
        el('div', { style: style + ';padding:16px;font:16px/1.6 var(--mono);min-height:70px', html: html }),
        el('div', { style: 'padding:5px 12px;font:12.5px var(--sans);background:#4f46e5;color:#fff', text: status.length ? status.join('  ·  ') : 'No status from plug-ins' })
      ]));
      var on = PLUGS.filter(function (p) { return p.on; });
      reg2.innerHTML = '<b>Registry</b>: ' + (on.length ? on.map(function (p) { return '<span class="aw-pill">' + esc(p.name) + '</span>'; }).join('') : 'no plug-ins loaded') +
        '<br><span class="w-note">The core only opens files, edits text and calls the contract (decorate, status, theme) on each loaded plug-in.</span>' +
        (errors.length ? '<br><span class="aw-pill bad">Plug-in failed</span> ' + esc(errors.join('; ')) + '. The core caught it and kept running.' : '');
    }
    draw();
  });

  /* -------------------------------------------------- 4.6 re-rank styles by your priorities */
  reg('style-ranker', function (host) {
    var ATTR = [['simplicity', 'Simplicity'], ['cost', 'Low cost'], ['maint', 'Maintainability'], ['test', 'Testability'], ['ext', 'Extensibility'], ['perf', 'Performance']];
    var STY = [
      ['Layered', '#64748b', { simplicity: 5, cost: 5, maint: 1, test: 2, ext: 1, perf: 2 }],
      ['Modular monolith', '#2563eb', { simplicity: 4, cost: 5, maint: 4, test: 3, ext: 3, perf: 3 }],
      ['Hexagonal / clean', '#4f46e5', { simplicity: 3, cost: 4, maint: 4, test: 5, ext: 3, perf: 3 }],
      ['Pipeline', '#059669', { simplicity: 5, cost: 5, maint: 3, test: 4, ext: 3, perf: 2 }],
      ['Microkernel', '#d97706', { simplicity: 4, cost: 5, maint: 3, test: 3, ext: 5, perf: 3 }]
    ];
    var w = { simplicity: 2, cost: 2, maint: 2, test: 2, ext: 2, perf: 2 };
    var LBL = ['ignore', 'low', 'medium', 'high', 'critical'];
    ATTR.forEach(function (a) {
      var out = el('b', { text: LBL[w[a[0]]] });
      var input = el('input', { type: 'range', min: 0, max: 4, step: 1, value: w[a[0]], class: 'dk-range', 'aria-label': a[1] + ' priority' });
      input.addEventListener('input', function () { w[a[0]] = +input.value; out.textContent = LBL[w[a[0]]]; draw(); });
      host.appendChild(el('div', { class: 'aw-row' }, [el('span', { text: a[1] }), input, out]));
    });
    var chart = el('div'), note = el('p', { class: 'w-note' });
    host.appendChild(chart); host.appendChild(note);
    function draw() {
      var tw = ATTR.reduce(function (s, a) { return s + w[a[0]]; }, 0) || 1;
      var sc = STY.map(function (s) { return { s: s, v: ATTR.reduce(function (t, a) { return t + w[a[0]] * s[2][a[0]]; }, 0) / tw }; });
      sc.sort(function (a, b) { return b.v - a.v; });
      var svg = '<svg class="aw-svg" viewBox="0 0 700 ' + (sc.length * 44 + 8) + '" role="img" aria-label="Styles ranked by your priorities">';
      sc.forEach(function (r, i) {
        var y = 4 + i * 44, bw = r.v / 5 * 470;
        svg += '<text x="0" y="' + (y + 26) + '" font-size="14" font-weight="700" fill="#1d2233">' + (i + 1) + '. ' + r.s[0] + '</text>';
        svg += '<rect x="190" y="' + (y + 8) + '" width="' + bw + '" height="26" rx="7" fill="' + r.s[1] + '" style="transition: width .3s"/>';
        svg += '<text x="' + (196 + bw) + '" y="' + (y + 26) + '" font-size="13" font-weight="700" fill="#1d2233">' + r.v.toFixed(1) + '</text>';
      });
      svg += '</svg>';
      chart.innerHTML = svg;
      var gap = sc[0].v - sc[1].v;
      note.textContent = gap < 0.15 ? 'The top two are almost tied: let the details of your system, the team and the budget decide, and consider combining them.' :
        sc[0].s[0] + ' fits these priorities best. Ratings are rough guides, not measurements.';
    }
    draw();
  });
})();

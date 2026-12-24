// Chapter 29 · widgets: a library scorecard, a source-code navigator, hook slots in a mini React,
// and a request tracer for a mini Express
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- 27.1 scorecard
  var CRITERIA = [
    { k: 'health', label: 'Health (releases, maintainers, issues)' },
    { k: 'size', label: 'Size and dependencies' },
    { k: 'types', label: 'Types and docs' },
    { k: 'licence', label: 'Licence fit' },
    { k: 'security', label: 'Security signals' },
    { k: 'fit', label: 'Fits React 19 + a11y' }
  ];
  var LIBS = [
    { name: 'react-day-picker', note: '3 maintainers, 12 kB, built-in types, MIT, no install scripts', s: { health: 5, size: 5, types: 5, licence: 5, security: 5, fit: 5 } },
    { name: 'fancy-dates', note: '1 maintainer, 71 kB, 23 deps, AGPL, postinstall script', s: { health: 3, size: 1, types: 4, licence: 1, security: 2, fit: 3 } },
    { name: 'old-picker', note: 'last release 2021, needs Moment, peer React ≤ 17, no keyboard support', s: { health: 1, size: 2, types: 2, licence: 5, security: 3, fit: 1 } }
  ];
  add('evallibs', 'fw-lib-scorecard', 'Score three date pickers', 'How it works', function (host) {
    var w = box(host, '<p style="margin:0 0 6px">Set how much each criterion matters to your team, then compare the weighted scores.</p><div class="sc-weights" style="display:grid;grid-template-columns:1fr 160px 30px;gap:4px 10px;align-items:center;font-size:13.5px"></div><div class="sc-bars" style="margin-top:12px;display:grid;gap:8px"></div><p class="sc-sum" style="margin:8px 0 0"></p>');
    var weights = { health: 3, size: 2, types: 2, licence: 3, security: 3, fit: 3 };
    w.querySelector('.sc-weights').innerHTML = CRITERIA.map(function (c) { return '<span>' + c.label + '</span><input type="range" min="0" max="3" step="1" value="' + weights[c.k] + '" data-k="' + c.k + '"><b data-v="' + c.k + '">' + weights[c.k] + '</b>'; }).join('');
    var COL = ['#17807a', '#d99a12', '#b8432f'];
    function draw() {
      var max = 0; CRITERIA.forEach(function (c) { max += weights[c.k] * 5; });
      var scored = LIBS.map(function (l) { var t = 0; CRITERIA.forEach(function (c) { t += weights[c.k] * l.s[c.k]; }); return { l: l, pct: max ? Math.round(100 * t / max) : 0 }; });
      w.querySelector('.sc-bars').innerHTML = scored.map(function (x, i) {
        return '<div><div style="display:flex;justify-content:space-between;font-size:13.5px"><b>' + esc(x.l.name) + '</b><span>' + x.pct + ' / 100</span></div><div style="background:#eadcc4;border-radius:7px;height:14px"><div style="width:' + x.pct + '%;height:14px;border-radius:7px;background:' + COL[i] + '"></div></div><div class="muted" style="font-size:12.5px">' + esc(x.l.note) + '</div></div>';
      }).join('');
      var best = scored.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
      w.querySelector('.sc-sum').innerHTML = max ? 'Top choice with these weights: <b>' + esc(best.l.name) + '</b>. Whatever the weights, write the reasons in the pull request.' : 'Every weight is zero: nothing to compare.';
    }
    w.querySelectorAll('[data-k]').forEach(function (r) { r.addEventListener('input', function () { weights[r.getAttribute('data-k')] = +r.value; w.querySelector('[data-v="' + r.getAttribute('data-k') + '"]').textContent = r.value; draw(); }); });
    draw();
  });

  // ---- 27.3 source navigator
  var SRC = [
    { file: 'node_modules/express/package.json', code: '{\n  "name": "express",\n  "version": "4.21.2",\n  "main": "index.js"\n}', why: 'Start here: "main" names the entry file.', next: 'Open index.js' },
    { file: 'index.js', code: "'use strict';\nmodule.exports = require('./lib/express');", why: 'The entry just re-exports lib/express.', next: 'Go to lib/express.js' },
    { file: 'lib/express.js', code: "function createApplication() {\n  var app = function(req, res, next) { app.handle(req, res, next); };\n  mixin(app, proto, false);     // proto = require('./application')\n  app.init();\n  return app;\n}", why: 'express() returns a function; its methods come from lib/application.js.', next: 'Find app.get in lib/application.js' },
    { file: 'lib/application.js', code: "methods.forEach(function(method){\n  app[method] = function(path){\n    this.lazyrouter();\n    var route = this._router.route(path);\n    route[method].apply(route, slice.call(arguments, 1));\n    return this;\n  };\n});", why: 'app.get(path, fn) creates a Route on the router and adds fn to it.', next: 'Follow route.get into lib/router/route.js' },
    { file: 'lib/router/route.js', code: "Route.prototype.dispatch = function dispatch(req, res, done) {\n  var idx = 0, stack = this.stack;\n  next();\n  function next(err) {\n    var layer = stack[idx++];\n    if (!layer) return done(err);\n    if (layer.method && layer.method !== method) return next(err);\n    if (err) layer.handle_error(err, req, res, next);\n    else layer.handle_request(req, res, next);\n  }\n};", why: 'next() is just an index into a stack: the same idea as the mini Express in 26.5.', next: 'Open layer.handle_request in lib/router/layer.js' },
    { file: 'lib/router/layer.js', code: "Layer.prototype.handle_request = function handle(req, res, next) {\n  var fn = this.handle;\n  if (fn.length > 3) return next();   // not a request handler\n  try {\n    fn(req, res, next);\n  } catch (err) {\n    next(err);\n  }\n};", why: 'Answer: only synchronous throws are caught. A rejected promise from an async handler escapes in Express 4. And fn.length > 3 is how error handlers are told apart.', next: '' }
  ];
  add('readsource', 'fw-source-nav', 'Follow app.get into Express 4', 'How it works', function (host) {
    var w = box(host, '<p style="margin:0 0 6px"><b>Question:</b> why doesn\'t my error handler see a rejected promise from an async route?</p><div class="row sn-crumbs" style="font:12px ui-monospace,Menlo,monospace"></div><div class="be-h sn-file"></div><pre class="be-raw sn-code"></pre><p class="sn-why" style="margin:8px 0"></p><div class="row"><button type="button" class="be-chip sn-back">Back</button><button type="button" class="be-chip on sn-next"></button></div>');
    var i = 0;
    function draw() {
      var s = SRC[i];
      w.querySelector('.sn-crumbs').innerHTML = SRC.slice(0, i + 1).map(function (x, k) { return '<span class="pill' + (k === i ? ' ok' : '') + '">' + esc(x.file.replace('node_modules/express/', '')) + '</span>'; }).join('<span>→</span>');
      w.querySelector('.sn-file').textContent = s.file;
      w.querySelector('.sn-code').textContent = s.code;
      w.querySelector('.sn-why').textContent = s.why;
      var nb = w.querySelector('.sn-next'); nb.textContent = s.next ? s.next + ' (F12)' : 'Start again';
      w.querySelector('.sn-back').disabled = i === 0;
    }
    w.querySelector('.sn-next').addEventListener('click', function () { i = SRC[i].next ? i + 1 : 0; draw(); });
    w.querySelector('.sn-back').addEventListener('click', function () { if (i > 0) i--; draw(); });
    draw();
  });

  // ---- 27.4 hook slots
  add('minireact', 'fw-hook-slots', 'Hook slots, by call order', 'How it works', function (host) {
    var w = box(host,
      '<div class="be-cols"><div><div class="be-h">Component</div><pre class="be-raw hs-code"></pre>' +
      '<div class="row"><button type="button" class="be-chip hs-toggle">Toggle showNote</button><button type="button" class="be-chip hs-inc">setQty(q + 1)</button><label><input type="checkbox" class="hs-bad"> put the note hook inside if (showNote)</label><button type="button" class="be-chip hs-reset">Reset</button></div></div>' +
      '<div><div class="be-h">Hook slots on this component · render <span class="hs-n"></span></div><div class="hs-slots" style="display:grid;gap:6px"></div><p class="hs-msg" style="margin:8px 0 0"></p></div></div>');
    var slots, renders, showNote, bad, msg;
    function reset() { slots = []; renders = 0; showNote = true; msg = ''; render(); }
    function render() {
      renders++;
      var cursor = 0, calls = [];
      function useState(init, label) { var i = cursor++; if (i >= slots.length) slots.push({ v: init, owner: label }); calls.push({ i: i, label: label }); return slots[i].v; }
      var item = useState('Croissant', 'item');
      if (!bad || showNote) useState('Extra butter', 'note');
      var qty = useState(1, 'qty');
      var mismatch = calls.filter(function (c) { return slots[c.i].owner !== c.label; });
      w.querySelector('.hs-n').textContent = '#' + renders;
      w.querySelector('.hs-code').textContent = 'function Order({ showNote }) {\n  const [item, setItem] = useState("Croissant");   // slot 0\n' +
        (bad ? '  if (showNote) {\n    const [note, setNote] = useState("Extra butter");   // slot 1 … sometimes\n  }\n' : '  const [note, setNote] = useState("Extra butter");   // slot 1\n') +
        '  const [qty, setQty] = useState(1);   // slot ' + (bad && !showNote ? '1 (!)' : '2') + '\n  return …;\n}\n\nshowNote = ' + showNote;
      w.querySelector('.hs-slots').innerHTML = slots.map(function (s, i) {
        var call = calls.filter(function (c) { return c.i === i; })[0];
        var wrong = call && call.label !== s.owner;
        return '<div style="border-radius:10px;padding:8px 12px;background:' + (wrong ? '#f6d4cd' : call ? '#dcefe3' : '#eadcc4') + ';border-left:6px solid ' + (wrong ? '#b8432f' : call ? '#17807a' : '#a8957a') + '"><b>slot ' + i + '</b> = ' + esc(JSON.stringify(s.v)) + ' <span class="muted">(created for ' + s.owner + ')</span>' + (call ? (wrong ? ' · read by <b>' + call.label + '</b> ✗' : ' · read by ' + call.label) : ' · not read this render') + '</div>';
      }).join('');
      w.querySelector('.hs-msg').innerHTML = mismatch.length ? '<b style="color:#8a2219">' + mismatch.map(function (c) { return c.label; }).join(', ') + ' read another hook\'s slot.</b> qty is now "' + esc(String(qty)) + '". React would warn: "Rendered fewer hooks than expected".' : msg || 'Every call finds its own slot because the order never changes.';
      w._setQty = function () { var c = calls.filter(function (x) { return x.label === 'qty'; })[0]; if (typeof slots[c.i].v === 'number') { slots[c.i].v++; msg = 'setQty stored a new value in slot ' + c.i + ' and re-rendered.'; } else { msg = ''; } render(); };
    }
    w.querySelector('.hs-toggle').addEventListener('click', function () { showNote = !showNote; msg = ''; render(); });
    w.querySelector('.hs-inc').addEventListener('click', function () { w._setQty(); });
    w.querySelector('.hs-bad').addEventListener('change', function (e) { bad = e.target.checked; reset(); });
    w.querySelector('.hs-reset').addEventListener('click', reset);
    bad = false; reset();
  });

  // ---- 27.5 mini express trace
  var LAYERS = [
    { id: 'log', code: 'app.use(logger)', kind: 'mw' },
    { id: 'json', code: 'app.use(express.json())', kind: 'mw' },
    { id: 'admin', code: "app.use('/admin', staffOnly)", kind: 'mw', prefix: '/admin' },
    { id: 'getOrder', code: "app.get('/orders/:id', getOrder)", kind: 'route', method: 'GET', path: '/orders/:id' },
    { id: 'postOrder', code: "app.post('/orders', validate, createOrder)", kind: 'route', method: 'POST', path: '/orders' },
    { id: 'menu', code: "app.post('/admin/menu', updateMenu)", kind: 'route', method: 'POST', path: '/admin/menu' },
    { id: 'err', code: 'app.use((err, req, res, next) => …)', kind: 'err' }
  ];
  var REQS = {
    'GET /orders/981': { visit: { log: 'next()', json: 'next()', getOrder: 'res.json({ id: 981 })' }, skip: { admin: 'prefix /admin does not match', postOrder: 'method POST ≠ GET', menu: 'method POST ≠ GET', err: 'response already sent' }, res: '200 · { "id": 981 }' },
    'POST /orders (qty "12")': { visit: { log: 'next()', json: 'next()', postOrder: 'validate → next(err 422)', err: 'res.status(422).json(…)' }, skip: { admin: 'prefix does not match', getOrder: 'method GET ≠ POST', menu: 'path /admin/menu ≠ /orders' }, res: '422 · { "error": "qty must be a number" }', bad: true },
    'POST /admin/menu (not staff)': { visit: { log: 'next()', json: 'next()', admin: 'next(err 403)', err: 'res.status(403).json(…)' }, skip: { getOrder: 'skipped: in error mode', postOrder: 'skipped: in error mode', menu: 'skipped: in error mode' }, res: '403 · { "error": "Staff only" }', bad: true },
    'GET /nope': { visit: { log: 'next()', json: 'next()' }, skip: { admin: 'prefix does not match', getOrder: 'path does not match', postOrder: 'method POST ≠ GET', menu: 'method POST ≠ GET', err: 'no error: error handlers are skipped' }, res: '404 · Cannot GET /nope (end of stack)', bad: true }
  };
  add('miniexpress', 'fw-mini-express', 'Trace a request through the stack', 'How it works', function (host) {
    var w = box(host, '<div class="row">' + Object.keys(REQS).map(function (k, i) { return '<button type="button" class="be-chip' + (i ? '' : ' on') + '" data-r="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') + '</div><ol class="be-mwlist me-list" style="list-style:none;padding-left:0"></ol><p class="me-res" style="margin:6px 0 0"></p>');
    function show(k) {
      var r = REQS[k];
      w.querySelectorAll('[data-r]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-r') === k); });
      w.querySelector('.me-list').innerHTML = LAYERS.map(function (l, i) {
        var v = r.visit[l.id], s = r.skip[l.id];
        return '<li style="display:grid;grid-template-columns:24px 1fr 1fr;gap:8px;align-items:center;padding:4px 8px;border-radius:9px;margin:3px 0;background:' + (v ? '#dcefe3' : '#f2e7d5') + ';opacity:' + (v ? 1 : 0.75) + '"><b>' + i + '</b><code>' + esc(l.code) + '</code><span style="font-size:12.5px">' + (v ? '▶ ' + esc(v) : '· ' + esc(s || '')) + '</span></li>';
      }).join('');
      w.querySelector('.me-res').innerHTML = '<span class="pill ' + (r.bad ? 'no' : 'ok') + '">' + esc(r.res) + '</span>';
    }
    w.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-r')); }); });
    show('GET /orders/981');
  });
})();

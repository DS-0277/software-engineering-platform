// Chapter 11 · widgets (Angular simulations: change detection, control flow, signals, router, forms, NgRx)
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- change detection: Default vs OnPush + signals
  var TREE = [
    { id: 'app', label: 'AppComponent', depth: 0 },
    { id: 'header', label: 'Header', depth: 1, reads: ['count'] },
    { id: 'list', label: 'ProductList', depth: 1 },
    { id: 'card1', label: 'ProductCard (Mug)', depth: 2, card: true },
    { id: 'card2', label: 'ProductCard (Lamp)', depth: 2, card: true },
    { id: 'card3', label: 'ProductCard (Pen)', depth: 2, card: true },
    { id: 'footer', label: 'Footer', depth: 1 }
  ];
  add('ngcomponents', 'fw-ng-cd', 'Which components does Angular check?', 'Under the hood', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Strategy <select class="fw-cdmode"><option value="default">Default + Zone.js</option><option value="onpush">OnPush + signals (zoneless)</option></select></label><button type="button" class="primary fw-cdadd">Click "Add" on the Mug card</button><button type="button" class="fw-cdtimer">A 1 s timer fires somewhere</button></div><div class="fw-two"><div class="fw-ngtree"></div><pre class="fw-code fw-ops fw-cdlog"></pre></div>');
    var tree = w.querySelector('.fw-ngtree'), log = w.querySelector('.fw-cdlog'), mode = w.querySelector('.fw-cdmode');
    function draw(checked, why) {
      tree.innerHTML = TREE.map(function (n) { var c = checked.indexOf(n.id) >= 0; return '<div class="fw-ngnode' + (c ? ' on' : '') + '" style="margin-left:' + n.depth * 22 + 'px"><span>' + n.label + '</span>' + (c ? '<em>checked</em>' : '<em class="muted">skipped</em>') + '</div>'; }).join('');
      log.textContent = why;
    }
    draw([], 'Pick a strategy and trigger something.');
    w.querySelector('.fw-cdadd').addEventListener('click', function () {
      if (mode.value === 'default') draw(TREE.map(function (n) { return n.id; }), 'Zone.js saw a click → check the WHOLE tree.\n7 components checked, every binding compared.\nOnly Header\'s count actually changed.');
      else draw(['app', 'header', 'card1'], 'The click happened inside card1 → card1 is marked for check.\ncart.add() wrote the count signal → Header read count() in its template,\nso Header (and its ancestors on the path) are checked.\nProductList, other cards and Footer are skipped.');
    });
    w.querySelector('.fw-cdtimer').addEventListener('click', function () {
      if (mode.value === 'default') draw(TREE.map(function (n) { return n.id; }), 'Zone.js patched setTimeout → after ANY timer, check the whole tree.\n7 components checked for a timer that changed nothing.');
      else draw([], 'Zoneless: a timer that writes no signal triggers no check at all.\n0 components checked.');
    });
  });

  // ---- control flow simulator
  add('ngdirectives', 'fw-ng-flow', 'Control flow, live', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label><input type="checkbox" class="fw-nfload"> loading()</label><label>orders <select class="fw-nfcount"><option value="0">0 orders</option><option value="3" selected>3 orders</option></select></label><button type="button" class="fw-nfshuffle">Reorder list</button><label>track by <select class="fw-nftrack"><option value="id">o.id</option><option value="index">$index</option></select></label></div><div class="fw-two"><pre class="fw-code fw-nftpl"></pre><div><div class="fw-nfout"></div><pre class="fw-code fw-ops fw-nflog"></pre></div></div>');
    var tpl = w.querySelector('.fw-nftpl'), out = w.querySelector('.fw-nfout'), logEl = w.querySelector('.fw-nflog');
    var all = [{ id: 7, total: 42, status: 'paid' }, { id: 8, total: 15.5, status: 'refunded' }, { id: 9, total: 88, status: 'pending' }], list = all.slice(), prev = list.slice();
    function money(n) { return '€' + n.toFixed(2); }
    function render() {
      var loading = w.querySelector('.fw-nfload').checked, count = +w.querySelector('.fw-nfcount').value, trackBy = w.querySelector('.fw-nftrack').value;
      var items = count ? list : [];
      var active = loading ? 'if' : items.length ? 'for' : 'empty';
      var L = ['@if (loading()) {', '  <app-spinner />', '} @else {', '  @for (o of orders(); track ' + (trackBy === 'id' ? 'o.id' : '$index') + ') {', '    <tr>{{ o.total | currency:\'EUR\' }} @switch (o.status) {...}</tr>', '  } @empty {', '    <tr>No orders yet</tr>', '  }', '}'];
      var hi = { 'if': [0, 1], 'for': [2, 3, 4], 'empty': [2, 5, 6] }[active];
      tpl.innerHTML = L.map(function (l, i) { return hi.indexOf(i) >= 0 ? '<span class="fw-srchl">' + esc(l) + '</span>' : esc(l); }).join('\n');
      if (loading) out.innerHTML = '<p class="fw-spin">⏳ Loading…</p>';
      else if (!items.length) out.innerHTML = '<p class="muted">No orders yet</p>';
      else out.innerHTML = '<table class="fw-ngtable">' + items.map(function (o) { var b = o.status === 'paid' ? 'ok' : o.status === 'refunded' ? 'meh' : 'no'; return '<tr><td>#' + o.id + '</td><td>' + money(o.total) + '</td><td><span class="pill ' + b + '">' + o.status.charAt(0).toUpperCase() + o.status.slice(1) + '</span></td></tr>'; }).join('') + '</table>';
      return trackBy;
    }
    function shuffle() {
      prev = list.slice(); list = [list[2], list[0], list[1]];
      var trackBy = render();
      if (trackBy === 'id') logEl.textContent = 'track o.id: keys ' + prev.map(function (o) { return o.id; }).join(',') + ' → ' + list.map(function (o) { return o.id; }).join(',') + '\n3 rows MOVED, 0 created, 0 destroyed.\nRow state (focus, animations, child components) moves with its order.';
      else logEl.textContent = 'track $index: keys 0,1,2 → 0,1,2 (same!)\n0 rows moved; all 3 rows UPDATED in place with new data.\nAny row state stays at its position and now belongs to a different order.';
    }
    w.querySelectorAll('input,select').forEach(function (e) { e.addEventListener('change', function () { render(); logEl.textContent = ''; }); });
    w.querySelector('.fw-nfshuffle').addEventListener('click', shuffle);
    render(); logEl.textContent = 'Toggle loading, empty the list or reorder it.';
  });

  // ---- signal graph
  add('ngsignals', 'fw-ng-signals', 'A live signal graph', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>price <input type="number" class="win fw-sgp" value="10" style="width:70px"></label><label>qty <input type="number" class="win fw-sgq" value="2" style="width:60px"></label><label>coupon <select class="fw-sgc"><option value="">none</option><option>SAVE10</option></select></label><button type="button" class="fw-sgsame">set qty to the same value</button></div><div class="fw-two"><svg class="fw-sggraph" viewBox="0 0 420 220"></svg><pre class="fw-code fw-ops fw-sglog"></pre></div>');
    var svg = w.querySelector('svg'), logEl = w.querySelector('.fw-sglog'), lines = [];
    function log(t) { lines.push(t); logEl.textContent = lines.slice(-12).join('\n'); }
    var active = null, flash = {};
    function signal(v, name) { var subs = new Set(); var s = function () { if (active) subs.add(active); return v; }; s.set = function (n) { if (Object.is(n, v)) { log('  ' + name + '.set(' + n + ') → equal, nothing happens'); return; } v = n; flash[name] = 'w'; log('✎ ' + name + '.set(' + n + ')'); Array.from(subs).forEach(function (f) { f(); }); }; return s; }
    function computed(fn, name) { var c, dirty = true, subs = new Set(); var mark = function () { if (!dirty) { dirty = true; flash[name] = flash[name] || 'd'; Array.from(subs).forEach(function (f) { f(); }); } }; return function () { if (active) subs.add(active); if (dirty) { var p = active; active = mark; c = fn(); active = p; dirty = false; flash[name] = 'r'; log('  ↻ ' + name + ' recomputed = ' + c); } return c; }; }
    var price = signal(10, 'price'), qty = signal(2, 'qty'), coupon = signal('', 'coupon');
    var subtotal = computed(function () { return price() * qty(); }, 'subtotal');
    var discount = computed(function () { return coupon() === 'SAVE10' ? subtotal() * 0.1 : 0; }, 'discount');
    var total = computed(function () { return subtotal() - discount(); }, 'total');
    var runEffect = function () { var p = active; active = runEffect; var t = total(); active = p; flash.template = 'r'; log('  ▶ template renders total = ' + t); };
    var N = { price: [20, 20], qty: [20, 90], coupon: [20, 160], subtotal: [160, 55], discount: [160, 150], total: [290, 100], template: [290, 175] };
    var E = [['price', 'subtotal'], ['qty', 'subtotal'], ['subtotal', 'discount'], ['coupon', 'discount'], ['subtotal', 'total'], ['discount', 'total'], ['total', 'template']];
    function draw() {
      var col = { w: '#d99a12', r: '#17807a', d: '#7a4a8c' };
      svg.innerHTML = E.map(function (e) { var a = N[e[0]], b = N[e[1]]; return '<line x1="' + (a[0] + 110) + '" y1="' + (a[1] + 16) + '" x2="' + b[0] + '" y2="' + (b[1] + 16) + '" stroke="#b9a487" stroke-width="2"/>'; }).join('') +
        Object.keys(N).map(function (k) { var p = N[k], f = flash[k]; return '<g><rect x="' + p[0] + '" y="' + p[1] + '" width="110" height="32" rx="10" fill="' + (f ? col[f] : '#efe2cf') + '" stroke="#c9b18c"/><text x="' + (p[0] + 55) + '" y="' + (p[1] + 21) + '" text-anchor="middle" style="font:600 12px system-ui;fill:' + (f ? '#fbf6ee' : '#2b2219') + '">' + k + '</text></g>'; }).join('') +
        '<text x="410" y="214" text-anchor="end" style="font:10.5px system-ui;fill:#6d5d4b">amber written · teal recomputed · plum dirty</text>';
    }
    function act(fn) { flash = {}; fn(); draw(); }
    act(runEffect);
    w.querySelector('.fw-sgp').addEventListener('change', function (e) { act(function () { price.set(+e.target.value); }); });
    w.querySelector('.fw-sgq').addEventListener('change', function (e) { act(function () { qty.set(+e.target.value); }); });
    w.querySelector('.fw-sgc').addEventListener('change', function (e) { act(function () { coupon.set(e.target.value); }); });
    w.querySelector('.fw-sgsame').addEventListener('click', function () { act(function () { qty.set(qty()); }); });
  });

  // ---- router simulator
  var ROUTES = [
    { path: '', name: 'Home' }, { path: 'products', name: 'ProductList' }, { path: 'products/:id', name: 'ProductDetail', resolve: true },
    { path: 'account', name: 'Account (lazy)', auth: true, lazy: true }, { path: 'admin', name: 'Admin (lazy)', role: 'admin', lazy: true }, { path: 'login', name: 'Login' }, { path: '**', name: 'NotFound' }
  ];
  add('ngrouting', 'fw-ng-router', 'Navigate and watch the router events', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>User <select class="fw-rtu"><option value="">guest</option><option value="user">logged in</option><option value="admin">admin</option></select></label><label>URL <select class="fw-rturl"><option>/products/42</option><option>/account</option><option>/admin</option><option>/nope</option><option>/</option></select></label><button type="button" class="primary fw-rtgo">router.navigateByUrl()</button></div><div class="fw-two"><pre class="fw-code fw-ops fw-rtlog"></pre><div><div class="fw-shop fw-rtout"><b>&lt;router-outlet&gt;</b><p class="muted">(nothing yet)</p></div></div></div>');
    var logEl = w.querySelector('.fw-rtlog'), outEl = w.querySelector('.fw-rtout');
    function match(url) {
      var segs = url.split('/').filter(Boolean);
      for (var i = 0; i < ROUTES.length; i++) {
        var r = ROUTES[i]; if (r.path === '**') return { r: r, params: {} };
        var rs = r.path.split('/').filter(Boolean); if (rs.length !== segs.length) continue;
        var params = {}, ok = rs.every(function (s, j) { if (s.charAt(0) === ':') { params[s.slice(1)] = segs[j]; return true; } return s === segs[j]; });
        if (ok) return { r: r, params: params };
      }
    }
    function go(url, role, lines, depth) {
      lines.push('NavigationStart        ' + url);
      if (ROUTES[4] && url === '/admin' && role !== 'admin') lines.push('canMatch(adminMatch)   false → skip the admin route, keep matching');
      var m = url === '/admin' && role !== 'admin' ? { r: ROUTES[6], params: {} } : match(url);
      lines.push('RoutesRecognized       ' + (m.r.path || '(empty)') + (Object.keys(m.params).length ? '  params ' + JSON.stringify(m.params) : ''));
      if (m.r.lazy) lines.push('RouteConfigLoadEnd     loaded chunk for ' + m.r.path);
      if (m.r.auth) {
        lines.push('GuardsCheckStart       canActivate: [authGuard]');
        if (!role) { lines.push('GuardsCheckEnd         → UrlTree /login (redirect)'); lines.push('NavigationCancel'); if (depth < 2) return go('/login', role, lines, depth + 1); }
        lines.push('GuardsCheckEnd         allowed');
      }
      if (m.r.resolve) lines.push('ResolveStart           productResolver → GET /api/products/' + m.params.id + '\nResolveEnd             product loaded');
      lines.push('ActivationEnd          ' + m.r.name);
      lines.push('NavigationEnd          ' + url);
      return { m: m, url: url };
    }
    w.querySelector('.fw-rtgo').addEventListener('click', function () {
      var lines = [], res = go(w.querySelector('.fw-rturl').value, w.querySelector('.fw-rtu').value, lines, 0);
      logEl.textContent = lines.join('\n');
      outEl.innerHTML = '<b>&lt;router-outlet&gt;</b> <code>' + esc(res.url) + '</code><p>' + esc(res.m.r.name) + (res.m.params.id ? ' with input id = "' + esc(res.m.params.id) + '"' : '') + '</p>';
    });
    logEl.textContent = 'Pick a user and a URL, then navigate.';
  });

  // ---- reactive form state
  add('ngforms', 'fw-ng-form', 'Control state as you type', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><form class="fw-ngform" novalidate><label>Email <input class="win" name="email" autocomplete="off"></label><small class="fw-err" data-for="email"></small><label>Password <input class="win" name="password" type="password"></label><small class="fw-err" data-for="password"></small><label>Confirm <input class="win" name="confirm" type="password"></label><small class="fw-err" data-for="_group"></small><button type="submit" class="primary">Sign up</button></form><pre class="fw-code fw-ops fw-ngstate"></pre></div>');
    var form = w.querySelector('form'), stateEl = w.querySelector('.fw-ngstate'), submitted = false;
    var taken = ['ana@shop.io'];
    var ctl = { email: { touched: false, dirty: false }, password: { touched: false, dirty: false }, confirm: { touched: false, dirty: false } };
    var V = { email: function (v) { if (!v) return { required: true }; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return { email: true }; if (taken.indexOf(v) >= 0) return { taken: true }; return null; },
      password: function (v) { var e = {}; if (!v) e.required = true; else { if (v.length < 8) e.minlength = { requiredLength: 8, actualLength: v.length }; if (!/\d/.test(v)) e.digit = true; } return Object.keys(e).length ? e : null; },
      confirm: function () { return null; } };
    var MSG = { required: 'Required', email: 'Enter a valid email', taken: 'That email is already registered (async validator)', minlength: 'At least 8 characters', digit: 'Include a number', mismatch: 'Passwords do not match' };
    function update() {
      var val = {}; ['email', 'password', 'confirm'].forEach(function (k) { val[k] = form.elements[k].value; });
      var errs = {}; ['email', 'password', 'confirm'].forEach(function (k) { errs[k] = V[k](val[k]); });
      var g = val.password !== val.confirm ? { mismatch: true } : null;
      var valid = !errs.email && !errs.password && !g;
      var out = ['form.status   ' + (valid ? 'VALID' : 'INVALID') + (submitted ? '   (submit attempted)' : '')];
      ['email', 'password', 'confirm'].forEach(function (k) {
        var c = ctl[k], e = errs[k];
        out.push(k + ':\n  value    ' + JSON.stringify(k === 'email' ? val[k] : val[k].replace(/./g, '•')) + '\n  ' + (c.touched ? 'touched  ' : 'untouched') + ' · ' + (c.dirty ? 'dirty' : 'pristine') + ' · ' + (e ? 'invalid' : 'valid') + '\n  errors   ' + JSON.stringify(e) + '\n  classes  ng-' + (e ? 'invalid' : 'valid') + ' ng-' + (c.touched ? 'touched' : 'untouched') + ' ng-' + (c.dirty ? 'dirty' : 'pristine'));
        var input = form.elements[k]; input.classList.toggle('fw-bad', !!(e && (c.touched || submitted)));
      });
      out.push('group errors  ' + JSON.stringify(g));
      stateEl.textContent = out.join('\n');
      w.querySelectorAll('.fw-err').forEach(function (s) {
        var k = s.dataset.for, show = k === '_group' ? (g && (ctl.confirm.touched || submitted)) : (errs[k] && (ctl[k].touched || submitted));
        var e = k === '_group' ? g : errs[k];
        s.textContent = show ? Object.keys(e).map(function (x) { return MSG[x]; }).join(' · ') : '';
      });
    }
    form.addEventListener('input', function (e) { if (ctl[e.target.name]) ctl[e.target.name].dirty = true; update(); });
    form.addEventListener('focusout', function (e) { if (ctl[e.target.name]) ctl[e.target.name].touched = true; update(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); submitted = true; update(); });
    update();
  });

  // ---- NgRx devtools
  add('ngstate', 'fw-ngrx-devtools', 'Dispatch actions, watch the store (like Redux DevTools)', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><button type="button" data-a="mug">Item Added (mug €12)</button><button type="button" data-a="lamp">Item Added (lamp €40)</button><button type="button" data-a="rm">Item Removed (mug)</button><button type="button" data-a="clear">Cleared</button><button type="button" data-a="load" class="primary">Load Products (effect)</button></div><div class="fw-two"><div><h5 class="fw-h5">Action log (click one to time-travel)</h5><ol class="fw-ngrxlog"></ol></div><div><h5 class="fw-h5">State at the selected action</h5><pre class="fw-code fw-ops fw-ngrxstate"></pre><p class="muted fw-ngrxsel"></p></div></div>');
    var logEl = w.querySelector('.fw-ngrxlog'), stateEl = w.querySelector('.fw-ngrxstate'), selEl = w.querySelector('.fw-ngrxsel');
    var init = { cart: { lines: [] }, products: { loading: false, items: [] } };
    var history = [{ action: { type: '@ngrx/store/init' }, state: init }], cursor = 0, selRuns = 0, lastLines = null, lastCount = 0;
    function reducer(s, a) {
      switch (a.type) {
        case '[Cart] Item Added': var has = s.cart.lines.some(function (l) { return l.id === a.product.id; });
          return Object.assign({}, s, { cart: { lines: has ? s.cart.lines.map(function (l) { return l.id === a.product.id ? Object.assign({}, l, { qty: l.qty + 1 }) : l; }) : s.cart.lines.concat([{ id: a.product.id, price: a.product.price, qty: 1 }]) } });
        case '[Cart] Item Removed': return Object.assign({}, s, { cart: { lines: s.cart.lines.filter(function (l) { return l.id !== a.id; }) } });
        case '[Cart] Cleared': return Object.assign({}, s, { cart: { lines: [] } });
        case '[Products Page] Load': return Object.assign({}, s, { products: { loading: true, items: s.products.items } });
        case '[Products API] Load Success': return Object.assign({}, s, { products: { loading: false, items: a.items } });
        default: return s;
      }
    }
    function selectCount(state) { if (state.cart.lines !== lastLines) { lastLines = state.cart.lines; selRuns++; lastCount = lastLines.reduce(function (n, l) { return n + l.qty; }, 0); } return lastCount; }
    function show() {
      logEl.innerHTML = history.map(function (h, i) { return '<li class="' + (i === cursor ? 'on' : '') + (i > cursor ? ' muted' : '') + '" data-i="' + i + '"><code>' + esc(h.action.type) + '</code>' + (h.action.product ? ' ' + h.action.product.id : h.action.id ? ' ' + h.action.id : '') + '</li>'; }).join('');
      var st = history[cursor].state;
      stateEl.textContent = '{\n  cart: {\n    lines: [' + st.cart.lines.map(function (l) { return '\n      ' + JSON.stringify(l); }).join(',') + (st.cart.lines.length ? '\n    ' : '') + ']\n  },\n  products: { loading: ' + st.products.loading + ', items: ' + JSON.stringify(st.products.items) + ' }\n}';
      selEl.textContent = 'selectCount = ' + selectCount(st) + ' · the selector projector has run ' + selRuns + ' time(s); it reruns only when state.cart.lines is a new array.';
    }
    function dispatch(a) {
      if (cursor < history.length - 1) history = history.slice(0, cursor + 1);
      history.push({ action: a, state: reducer(history[history.length - 1].state, a) }); cursor = history.length - 1; show();
    }
    w.querySelector('.fw-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var k = b.dataset.a;
      if (k === 'mug' || k === 'lamp') dispatch({ type: '[Cart] Item Added', product: k === 'mug' ? { id: 'mug', price: 12 } : { id: 'lamp', price: 40 } });
      else if (k === 'rm') dispatch({ type: '[Cart] Item Removed', id: 'mug' });
      else if (k === 'clear') dispatch({ type: '[Cart] Cleared' });
      else { dispatch({ type: '[Products Page] Load' }); setTimeout(function () { dispatch({ type: '[Products API] Load Success', items: ['mug', 'lamp', 'pen'] }); }, 700); }
    });
    logEl.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) { cursor = +li.dataset.i; show(); } });
    show();
  });
})();

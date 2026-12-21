// Chapter 14 · widgets: a route matcher, context vs store render counts (real React), a query cache playground,
// a schema-driven form, and a polling / SSE / WebSocket timeline
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- route matcher with ranking and nested outlets
  var ROUTES = [
    { path: '/', el: 'Shell', kids: [
      { path: '', el: 'Home', index: true },
      { path: 'products', el: 'ProductList' },
      { path: 'products/new', el: 'NewProduct' },
      { path: 'products/:id', el: 'ProductPage' },
      { path: 'w/:workspaceId', el: 'WorkspaceLayout', kids: [
        { path: '', el: 'Overview', index: true },
        { path: 'projects/:projectId', el: 'Project' }
      ] },
      { path: '*', el: 'NotFound' }
    ] }
  ];
  function score(segs) { return segs.reduce(function (s, x) { return s + (x === '*' ? 1 : x[0] === ':' ? 3 : 10); }, 0); }
  function matchAll(routes, segs, base) {
    var best = null;
    routes.forEach(function (r) {
      var rs = r.path.split('/').filter(Boolean), params = {}, ok = true, i;
      if (r.path === '/') rs = [];
      for (i = 0; i < rs.length; i++) {
        if (rs[i] === '*') { params['*'] = segs.slice(i).join('/'); i = segs.length; break; }
        if (i >= segs.length) { ok = false; break; }
        if (rs[i][0] === ':') params[rs[i].slice(1)] = segs[i];
        else if (rs[i] !== segs[i]) { ok = false; break; }
      }
      if (!ok) return;
      var rest = rs.indexOf('*') >= 0 ? [] : segs.slice(rs.length), chain;
      if (r.kids) { var sub = matchAll(r.kids, rest); if (!sub) return; chain = { list: [{ r: r, params: params }].concat(sub.list), s: score(rs) + sub.s }; }
      else if (rest.length) return;
      else chain = { list: [{ r: r, params: params }], s: score(rs) };
      if (!best || chain.s > best.s) best = chain;
    });
    return best;
  }
  add('reactrouter', 'fw-route-match', 'Type a URL: which routes match, and what renders in each Outlet?', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><input class="win fw-rmin" spellcheck="false" value="/products/42?tab=reviews"></div><div class="row fw-tabs fw-rmquick"></div><div class="fw-two"><div class="fw-rmtree"></div><pre class="fw-code fw-ops fw-rmout"></pre></div><p class="muted">Static segments score higher than <code>:params</code>, which beat <code>*</code>: that is why <code>/products/new</code> wins over <code>/products/:id</code>. Search params never affect matching; the page reads them with <code>useSearchParams()</code>.</p>');
    var input = w.querySelector('.fw-rmin'), tree = w.querySelector('.fw-rmtree'), out = w.querySelector('.fw-rmout');
    ['/', '/products/42?tab=reviews', '/products/new', '/w/3/projects/7', '/w/3', '/about/team'].forEach(function (u) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = u; b.addEventListener('click', function () { input.value = u; run(); }); w.querySelector('.fw-rmquick').appendChild(b);
    });
    function run() {
      var url = input.value.trim(), q = url.split('?'), segs = q[0].split('/').filter(Boolean);
      var m = matchAll(ROUTES, segs), chain = m ? m.list : [];
      var params = {}; chain.forEach(function (c) { Object.keys(c.params).forEach(function (k) { params[k] = c.params[k]; }); });
      var search = new URLSearchParams(q[1] || ''), sp = {}; search.forEach(function (v, k) { sp[k] = v; });
      var nest = '', ind = '';
      chain.forEach(function (c, i) { nest += ind + '<div class="fw-rmlvl" style="margin-left:' + (i * 16) + 'px"><b>&lt;' + c.r.el + ' /&gt;</b> <span class="muted">' + esc(c.r.index ? '(index)' : c.r.path) + '</span>' + (c.r.kids ? ' <span class="pill meh">renders &lt;Outlet/&gt;</span>' : '') + '</div>'; });
      tree.innerHTML = nest || '<p class="fw-err">No match</p>';
      out.textContent = 'matches: ' + chain.map(function (c) { return c.r.el; }).join(' › ') + '\nuseParams()       → ' + JSON.stringify(params) + '\nuseSearchParams() → ' + JSON.stringify(sp) + '\n\nlayouts render top-down; each Outlet\nrenders the next match in the chain.';
    }
    input.addEventListener('input', run); run();
  });

  // ---- context vs store selectors, counting renders in real React
  add('appstate', 'fw-render-count', 'Context vs a store with selectors: count the re-renders (real React)', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><button type="button" class="fw-rcadd">Add to cart</button><button type="button" class="fw-rctheme">Toggle theme</button><button type="button" class="fw-rcreset">Reset counts</button></div><div class="fw-two"><div><h5 class="fw-h5">React context (one value)</h5><div class="fw-rcctx"></div></div><div><h5 class="fw-h5">Store + selectors (useSyncExternalStore)</h5><div class="fw-rcstore"></div></div></div><p class="muted">Both sides show the same four components, and both buttons update both sides. The numbers are how many times each component function has run.</p>');
    var loaded = window.FWENG && FWENG.load('react'), R = window.React, RD = window.ReactDOM;
    if (!loaded || !R || !RD) { w.querySelector('.fw-rcctx').textContent = 'React is not loaded.'; return; }
    var h = R.createElement, counts = { ctx: {}, st: {} };
    function bump(side, name) { counts[side][name] = (counts[side][name] || 0) + 1; return counts[side][name]; }
    function Row(props) { return h('div', { className: 'fw-rcrow' + (props.n > 1 ? ' hot' : '') }, h('span', null, props.name), h('code', null, props.value), h('b', null, props.n + ' render' + (props.n === 1 ? '' : 's'))); }
    // context side
    var Ctx = R.createContext(null), setCtx;
    function CBadge() { var v = R.useContext(Ctx); return h(Row, { name: 'CartBadge', value: v.count + ' items', n: bump('ctx', 'badge') }); }
    function CTheme() { var v = R.useContext(Ctx); return h(Row, { name: 'ThemeSwitch', value: v.theme, n: bump('ctx', 'theme') }); }
    function CFooter() { var v = R.useContext(Ctx); return h(Row, { name: 'Footer (reads user)', value: v.user, n: bump('ctx', 'footer') }); }
    function CList() { R.useContext(Ctx); return h(Row, { name: 'ProductList (reads add)', value: 'add()', n: bump('ctx', 'list') }); }
    var CMemoBadge = R.memo(CBadge), CMemoTheme = R.memo(CTheme), CMemoFooter = R.memo(CFooter), CMemoList = R.memo(CList);
    function CtxApp() {
      var st = R.useState({ count: 0, theme: 'oak', user: 'Dara' }); setCtx = st[1];
      return h(Ctx.Provider, { value: st[0] }, h(CMemoBadge), h(CMemoTheme), h(CMemoFooter), h(CMemoList));
    }
    // store side
    var state = { count: 0, theme: 'oak', user: 'Dara', add: function () { set({ count: state.count + 1 }); } }, listeners = new Set();
    function set(p) { state = Object.assign({}, state, p); listeners.forEach(function (l) { l(); }); }
    function sub(l) { listeners.add(l); return function () { listeners.delete(l); }; }
    function use(sel) { return R.useSyncExternalStore(sub, function () { return sel(state); }); }
    function SBadge() { var c = use(function (s) { return s.count; }); return h(Row, { name: 'CartBadge', value: c + ' items', n: bump('st', 'badge') }); }
    function STheme() { var t = use(function (s) { return s.theme; }); return h(Row, { name: 'ThemeSwitch', value: t, n: bump('st', 'theme') }); }
    function SFooter() { var u = use(function (s) { return s.user; }); return h(Row, { name: 'Footer (reads user)', value: u, n: bump('st', 'footer') }); }
    function SList() { use(function (s) { return s.add; }); return h(Row, { name: 'ProductList (reads add)', value: 'add()', n: bump('st', 'list') }); }
    function StoreApp() { return h(R.Fragment, null, h(SBadge), h(STheme), h(SFooter), h(SList)); }
    var r1 = RD.createRoot(w.querySelector('.fw-rcctx')), r2 = RD.createRoot(w.querySelector('.fw-rcstore'));
    var sync = RD.flushSync || function (f) { f(); };
    sync(function () { r1.render(h(CtxApp)); r2.render(h(StoreApp)); });
    w.querySelector('.fw-rcadd').addEventListener('click', function () { sync(function () { setCtx(function (s) { return Object.assign({}, s, { count: s.count + 1 }); }); state.add(); }); });
    w.querySelector('.fw-rctheme').addEventListener('click', function () { sync(function () { setCtx(function (s) { return Object.assign({}, s, { theme: s.theme === 'oak' ? 'fjord' : 'oak' }); }); set({ theme: state.theme === 'oak' ? 'fjord' : 'oak' }); }); });
    w.querySelector('.fw-rcreset').addEventListener('click', function () { sync(function () { r1.render(h('div')); r2.render(h('div')); }); counts = { ctx: {}, st: {} }; sync(function () { r1.render(h(CtxApp)); r2.render(h(StoreApp)); }); });
  });

  // ---- query cache playground
  add('serverstate', 'fw-query-play', 'A query cache you can poke: mount, wait, focus, mutate', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>staleTime <select class="fw-qpstale"><option value="0">0 s</option><option value="30" selected>30 s</option><option value="120">2 min</option></select></label><button type="button" data-a="mount">Mount &lt;ProductPage id=42&gt;</button><button type="button" data-a="mount2">Mount &lt;Header&gt; (same key)</button><button type="button" data-a="wait">Wait 40 s</button><button type="button" data-a="focus">Window focus</button><button type="button" data-a="mutate">Rename (mutation + invalidate)</button><button type="button" data-a="unmount">Unmount all</button><button type="button" data-a="wait5">Wait 5 min</button></div><div class="fw-two"><div class="fw-qpcache"></div><pre class="fw-code fw-ops fw-qplog"></pre></div>');
    var cacheEl = w.querySelector('.fw-qpcache'), logEl = w.querySelector('.fw-qplog'), staleSel = w.querySelector('.fw-qpstale');
    var now = 0, server = { name: 'Oak bowl', v: 1 }, requests = 0, entry = null, lines = [];
    function log(t) { lines.push('[' + fmt(now) + '] ' + t); logEl.textContent = lines.slice(-14).join('\n'); }
    function fmt(s) { return s >= 60 ? Math.floor(s / 60) + 'm' + (s % 60 ? (s % 60) + 's' : '') : s + 's'; }
    function stale() { return !entry || entry.invalid || now - entry.at >= +staleSel.value; }
    function fetchIt(why) {
      requests++; log('→ GET /products/42 (' + why + ')  · request #' + requests);
      entry.fetching = true; draw();
      setTimeout(function () { entry.data = Object.assign({}, server); entry.at = now; entry.invalid = false; entry.fetching = false; log('← 200 ' + JSON.stringify(entry.data.name) + ' · observers re-render'); draw(); }, 450);
    }
    function draw() {
      if (!entry) { cacheEl.innerHTML = '<p class="muted">Cache is empty.</p>'; return; }
      var st = entry.gone ? 'removed' : entry.fetching ? 'fetching' : !entry.data ? 'pending' : stale() ? 'stale' : 'fresh';
      var cls = { fresh: 'ok', stale: 'meh', fetching: 'meh', pending: 'meh', removed: 'no' }[st];
      cacheEl.innerHTML = '<div class="fw-qpentry"><code>[\'product\', 42]</code> <span class="pill ' + cls + '">' + st + '</span><div>data: <b>' + (entry.data ? esc(entry.data.name) : '—') + '</b></div><div>observers: ' + entry.obs + (entry.obs === 0 && !entry.gone && entry.data ? ' · gc in ' + fmt(Math.max(0, 300 - (now - entry.idleAt))) : '') + '</div><div>updated: ' + (entry.data ? fmt(now - entry.at) + ' ago' : '—') + '</div><div>requests so far: ' + requests + '</div></div>';
    }
    function mount(name) {
      if (!entry || entry.gone) { entry = { obs: 0, data: null, at: 0 }; }
      entry.obs++; log(name + ' mounts · observers: ' + entry.obs);
      if (entry.fetching) log('  a fetch is already in flight: shared (deduplicated)');
      else if (!entry.data) fetchIt('no data');
      else if (stale()) { log('  shows cached "' + entry.data.name + '" at once'); fetchIt('stale on mount'); }
      else log('  fresh cache hit: no request');
      draw();
    }
    w.querySelectorAll('button[data-a]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.a;
        if (a === 'mount') mount('ProductPage');
        if (a === 'mount2') mount('Header');
        if (a === 'wait') { now += 40; log('… 40 s pass' + (entry && entry.data ? (stale() ? ' → data is now stale (nothing refetches by itself)' : ' → still fresh') : '')); }
        if (a === 'focus') { log('window regains focus'); if (entry && entry.obs && stale() && !entry.fetching) fetchIt('refetchOnWindowFocus'); else log('  nothing to do (' + (!entry || !entry.obs ? 'no observers' : 'data fresh') + ')'); }
        if (a === 'mutate') { server = { name: server.name === 'Oak bowl' ? 'Oak bowl, large' : 'Oak bowl', v: server.v + 1 }; requests++; log('→ PATCH /products/42 · request #' + requests); log('← 200 · invalidateQueries([\'product\'])'); if (entry && !entry.gone) { entry.invalid = true; if (entry.obs) fetchIt('invalidated + active'); else log('  marked stale; refetches when next used'); } }
        if (a === 'unmount') { if (entry) { entry.obs = 0; entry.idleAt = now; log('all observers unmount · gc timer starts (5 min)'); } }
        if (a === 'wait5') { now += 300; log('… 5 min pass'); if (entry && entry.obs === 0 && entry.data && now - entry.idleAt >= 300) { entry.gone = true; log('  gc: unused entry removed from the cache'); } }
        draw();
      });
    });
    staleSel.addEventListener('change', draw);
    log('Press "Mount" to start.'); draw();
  });

  // ---- schema-driven form
  add('formsval', 'fw-schema-form', 'A form validated by a schema, with the errors object you get back', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><form class="fw-sform" novalidate><label>Email <input name="email" autocomplete="off"></label><label>Password <input name="password" type="password"></label><label>Confirm <input name="confirm" type="password"></label><label>Age <input name="age" inputmode="numeric"></label><label class="row"><input type="checkbox" name="live"> validate on change (after first submit)</label><button type="submit">Sign up</button><p class="fw-sfok muted"></p></form><div><h5 class="fw-h5">schema.safeParse(values)</h5><pre class="fw-code fw-ops fw-sfout"></pre></div></div><p class="muted">The same schema object would also run on the server. Errors are linked to inputs with <code>aria-invalid</code> and <code>aria-describedby</code>, and the first invalid field gets focus.</p>');
    var form = w.querySelector('.fw-sform'), out = w.querySelector('.fw-sfout'), ok = w.querySelector('.fw-sfok'), submitted = false;
    var rules = {
      email: [function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? null : 'Enter a valid email'; }],
      password: [function (v) { return v.length >= 8 ? null : 'At least 8 characters'; }, function (v) { return /\d/.test(v) ? null : 'Include a number'; }],
      confirm: [],
      age: [function (v) { return /^\d+$/.test(v) ? null : 'Expected number'; }, function (v) { return +v >= 18 ? null : 'Must be 18+'; }]
    };
    function parse() {
      var vals = {}, issues = [];
      Object.keys(rules).forEach(function (k) { vals[k] = form.elements[k].value; });
      Object.keys(rules).forEach(function (k) { for (var i = 0; i < rules[k].length; i++) { var m = rules[k][i](vals[k]); if (m) { issues.push({ path: [k], message: m }); break; } } });
      if (vals.password !== vals.confirm && !issues.some(function (i) { return i.path[0] === 'password'; })) issues.push({ path: ['confirm'], message: 'Passwords do not match' });
      return issues.length ? { success: false, issues: issues } : { success: true, data: { email: vals.email, password: '••••••••', age: +vals.age } };
    }
    function show(focus) {
      var r = parse();
      out.textContent = JSON.stringify(r, null, 2);
      Object.keys(rules).forEach(function (k) {
        var el = form.elements[k], issue = r.success ? null : r.issues.filter(function (i) { return i.path[0] === k; })[0], id = 'sf-err-' + k, msg = form.querySelector('#' + id);
        if (msg) msg.remove();
        el.setAttribute('aria-invalid', issue ? 'true' : 'false');
        if (issue) { msg = document.createElement('span'); msg.id = id; msg.className = 'fw-err'; msg.setAttribute('role', 'alert'); msg.textContent = issue.message; el.parentNode.appendChild(msg); el.setAttribute('aria-describedby', id); }
        else el.removeAttribute('aria-describedby');
      });
      if (focus && !r.success) form.elements[r.issues[0].path[0]].focus();
      ok.textContent = r.success ? '✓ handleSubmit would now call your function with typed data.' : '';
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); submitted = true; show(true); });
    form.addEventListener('input', function (e) { if (e.target.name === 'live') return; if (submitted && form.elements.live.checked) show(false); else out.textContent = JSON.stringify(parse(), null, 2); });
    form.elements.email.value = 'ana@'; form.elements.age.value = '16';
    out.textContent = JSON.stringify(parse(), null, 2);
  });

  // ---- polling vs SSE vs WebSocket timeline
  add('realtime', 'fw-channels', 'Polling, Server-Sent Events and WebSockets on one timeline', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Poll every <select class="fw-chpoll"><option value="2">2 s</option><option value="5" selected>5 s</option><option value="10">10 s</option></select></label><button type="button" class="fw-chrun">Run 30 s of events</button></div><svg class="fw-chsvg" viewBox="0 0 900 230" role="img" aria-label="Timeline of three channels"></svg><pre class="fw-code fw-ops fw-chsum"></pre>');
    var svg = w.querySelector('.fw-chsvg'), sum = w.querySelector('.fw-chsum');
    var EVENTS = [1.2, 3.1, 3.4, 9.8, 15.5, 16.0, 22.7, 27.9], SENDS = [6.5, 18.2, 24.0];
    function draw() {
      var poll = +w.querySelector('.fw-chpoll').value, X = function (t) { return 140 + t * 24; }, s = '';
      var lanes = [['Polling', 40, '#d99a12'], ['SSE', 110, '#17807a'], ['WebSocket', 180, '#7a4a8c']];
      lanes.forEach(function (l) { s += '<text x="10" y="' + (l[1] + 5) + '" class="fw-chlab">' + l[0] + '</text><line x1="140" x2="860" y1="' + l[1] + '" y2="' + l[1] + '" stroke="#c9b493" stroke-width="2"/>'; });
      for (var t = 0; t <= 30; t += 5) s += '<text x="' + X(t) + '" y="222" class="fw-chtick" text-anchor="middle">' + t + 's</text>';
      EVENTS.forEach(function (e) { s += '<line x1="' + X(e) + '" x2="' + X(e) + '" y1="14" y2="200" stroke="#c4677a" stroke-dasharray="3 4" opacity=".55"/>'; });
      var reqs = 0, empty = 0, delays = [];
      for (var p = poll; p <= 30; p += poll) {
        var got = EVENTS.filter(function (e) { return e > p - poll && e <= p; });
        reqs++; if (!got.length) empty++; got.forEach(function (e) { delays.push(p - e); });
        s += '<rect x="' + (X(p) - 6) + '" y="28" width="12" height="24" rx="3" fill="' + (got.length ? '#d99a12' : '#e8d9bf') + '" stroke="#a87b1c"/>';
      }
      s += '<rect x="' + X(0) + '" y="102" width="' + (X(30) - X(0)) + '" height="16" rx="8" fill="#17807a22" stroke="#17807a"/>';
      EVENTS.forEach(function (e) { s += '<circle cx="' + X(e + 0.05) + '" cy="110" r="6" fill="#17807a"/><circle cx="' + X(e + 0.05) + '" cy="180" r="6" fill="#7a4a8c"/>'; });
      SENDS.forEach(function (e) { s += '<path d="M' + X(e) + ' 196 l0 -26 l-6 8 m6 -8 l6 8" stroke="#5a3f2a" stroke-width="2" fill="none"/>'; });
      s += '<rect x="' + X(0) + '" y="172" width="' + (X(30) - X(0)) + '" height="16" rx="8" fill="#7a4b7818" stroke="#7a4a8c"/>';
      svg.innerHTML = s;
      var avg = delays.reduce(function (a, b) { return a + b; }, 0) / delays.length;
      sum.textContent = 'Polling every ' + poll + ' s: ' + reqs + ' requests, ' + empty + ' came back empty, average delay ' + avg.toFixed(1) + ' s.\nSSE: 1 long HTTP response, ' + EVENTS.length + ' events pushed with ~0 s delay. One way only: the 3 user messages (↑) still need normal POSTs.\nWebSocket: 1 upgraded connection, ' + EVENTS.length + ' events down and ' + SENDS.length + ' messages up on the same socket.';
    }
    w.querySelector('.fw-chpoll').addEventListener('change', draw);
    w.querySelector('.fw-chrun').addEventListener('click', function () {
      svg.classList.remove('fw-chanim'); void svg.getBoundingClientRect(); svg.classList.add('fw-chanim'); draw();
    });
    draw();
  });
})();

// Chapter 19 · widgets: a retrying HTTP client on a timeline, an OpenAPI generator, REST vs GraphQL fetching,
// a queue with workers, retries and a dead-letter queue, and one query in six data libraries
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // ---- 19.1 retrying client on a timeline
  var PATTERNS = {
    blip: { label: 'One 503, then fine', seq: [503, 200] },
    deploy: { label: 'Partner deploy: 503 × 3', seq: [503, 503, 503, 200] },
    slow: { label: 'Hangs for 10 s once', seq: ['hang', 200] },
    limit: { label: '429, Retry-After: 2', seq: [429, 200] },
    bad: { label: '422 invalid card', seq: [422] },
    down: { label: 'Down for minutes', seq: ['conn', 'conn', 'conn', 'conn', 'conn', 'conn', 'conn', 'conn'] }
  };
  add('httpclients', 'fw-retry-timeline', 'A client calling a flaky partner: timeouts, retries, backoff', 'How it works', function (host) {
    var w = box(host, '<div class="row">' + Object.keys(PATTERNS).map(function (k, i) { return '<button type="button" class="be-chip' + (i === 1 ? ' on' : '') + '" data-p="' + k + '">' + esc(PATTERNS[k].label) + '</button>'; }).join('') + '</div>' +
      '<div class="be-sliders"><label>Timeout <input type="range" class="be-to" min="0" max="5000" step="500" value="2000"><b class="be-tov"></b></label><label>Max retries <input type="range" class="be-rt" min="0" max="5" value="3"><b class="be-rtv"></b></label></div>' +
      '<div class="row"><label><input type="checkbox" class="be-bo" checked> exponential backoff</label><label><input type="checkbox" class="be-ji" checked> jitter</label><label><input type="checkbox" class="be-ra" checked> honour Retry-After</label></div>' +
      '<table><thead><tr><th>Attempt</th><th>Starts at</th><th>Partner</th><th>Client decides</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    var pat = 'deploy';
    function run() {
      var to = +w.querySelector('.be-to').value, max = +w.querySelector('.be-rt').value, bo = w.querySelector('.be-bo').checked, ji = w.querySelector('.be-ji').checked, ra = w.querySelector('.be-ra').checked;
      w.querySelector('.be-tov').textContent = to ? to + ' ms' : 'none'; w.querySelector('.be-rtv').textContent = max;
      var seq = PATTERNS[pat].seq, t = 0, rows = [], r = rng(7), outcome = '';
      for (var a = 0; ; a++) {
        var resp = seq[Math.min(a, seq.length - 1)], took, what, cls, retry = false, wait = 0;
        if (resp === 'hang') { if (!to) { rows.push([a + 1, t, 'no answer…', pill('no', 'waits forever: no timeout set')]); outcome = 'The request hangs, and so does your user. Always set a timeout.'; break; } took = to; what = 'no answer'; cls = 'meh'; retry = true; }
        else if (resp === 'conn') { took = 30; what = 'connection refused'; retry = true; }
        else { took = 180; what = String(resp); retry = resp === 503 || resp === 429; }
        if (resp === 200) { rows.push([a + 1, t, '200 OK', pill('ok', 'done')]); outcome = 'Success after ' + (t + took) + ' ms and ' + (a + 1) + ' attempt' + (a ? 's' : '') + '.'; break; }
        if (!retry) { rows.push([a + 1, t, what, pill('no', 'not retryable: throw HttpError(' + resp + ')')]); outcome = '4xx means the request itself is wrong; retrying would give the same answer.'; break; }
        if (a >= max) { rows.push([a + 1, t, what, pill('no', 'retries used up: fail')]); outcome = 'Gave up after ' + (t + took) + ' ms. A circuit breaker would stop the next requests from waiting at all.'; break; }
        wait = resp === 429 && ra ? 2000 : bo ? 100 * Math.pow(2, a) : 100;
        if (ji && !(resp === 429 && ra)) wait += Math.round(r() * 100);
        rows.push([a + 1, t, what + (resp === 'hang' ? ' (timed out at ' + to + ' ms)' : ''), pill('meh', 'retry in ' + wait + ' ms' + (resp === 429 && ra ? ' (Retry-After)' : ''))]);
        t += took + wait;
      }
      w.querySelector('tbody').innerHTML = rows.map(function (x) { return '<tr><td>#' + x[0] + '</td><td>' + x[1] + ' ms</td><td><code>' + esc(x[2]) + '</code></td><td>' + x[3] + '</td></tr>'; }).join('');
      var note = !bo ? ' Without backoff, every client retries at the same fast pace and a recovering partner gets hammered.' : !ji ? ' Without jitter, thousands of clients retry at exactly the same moments.' : '';
      w.querySelector('.be-sum').textContent = outcome + note;
    }
    w.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { pat = b.getAttribute('data-p'); w.querySelectorAll('[data-p]').forEach(function (x) { x.classList.toggle('on', x === b); }); run(); }); });
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', run); }); run();
  });

  // ---- 19.2 OpenAPI generator
  add('openapi', 'fw-openapi-gen', 'Describe a route, get OpenAPI and a typed client', 'How it works', function (host) {
    var w = box(host, '<div class="row"><select class="be-m"><option>GET</option><option>POST</option><option>PATCH</option><option>DELETE</option></select><input type="text" class="be-p" value="/orders/:orderId" size="22"><label>query <input type="text" class="be-q" value="" size="10" placeholder="e.g. expand"></label></div>' +
      '<div class="row"><span class="muted">Response fields:</span>' + ['id:integer', 'status:string', 'total:number', 'createdAt:string', 'costPrice:number'].map(function (f, i) { return '<label><input type="checkbox" data-f="' + f + '"' + (i < 3 ? ' checked' : '') + '> ' + f.split(':')[0] + '</label>'; }).join('') + '</div>' +
      '<div class="be-needs"><div><b>openapi.yaml</b><pre class="fw-code be-y"></pre></div><div><b>Generated TypeScript client</b><pre class="fw-code be-ts"></pre></div></div><p class="be-sum muted"></p>');
    function run() {
      var m = w.querySelector('.be-m').value, p = w.querySelector('.be-p').value.trim() || '/', q = w.querySelector('.be-q').value.trim();
      var names = []; var op = p.replace(/:(\w+)/g, function (_, n) { names.push(n); return '{' + n + '}'; });
      var fields = [].slice.call(w.querySelectorAll('[data-f]:checked')).map(function (c) { return c.getAttribute('data-f').split(':'); });
      var opId = m.toLowerCase() + p.split('/').filter(function (s) { return s && s[0] !== ':'; }).map(function (s) { return s[0].toUpperCase() + s.slice(1); }).join('') + (names.length ? 'ById' : '');
      var y = 'paths:\n  ' + op + ':\n    ' + m.toLowerCase() + ':\n      operationId: ' + opId + '\n';
      if (names.length || q) { y += '      parameters:\n'; names.forEach(function (n) { y += '        - { name: ' + n + ', in: path, required: true, schema: { type: integer } }\n'; }); if (q) y += '        - { name: ' + q + ', in: query, required: false, schema: { type: string } }\n'; }
      if (m === 'POST' || m === 'PATCH') y += '      requestBody:\n        content: { application/json: { schema: { $ref: \'#/components/schemas/OrderIn\' } } }\n';
      y += '      responses:\n';
      if (m === 'DELETE') y += "        '204': { description: Deleted }\n";
      else y += "        '" + (m === 'POST' ? 201 : 200) + "':\n          content: { application/json: { schema: { $ref: '#/components/schemas/Order' } } }\n";
      if (names.length) y += "        '404': { description: Not found }\n";
      y += 'components:\n  schemas:\n    Order:\n      type: object\n      required: [' + fields.map(function (f) { return f[0]; }).join(', ') + ']\n      properties:\n' + fields.map(function (f) { return '        ' + f[0] + ': { type: ' + f[1] + ' }'; }).join('\n');
      var tsType = { integer: 'number', number: 'number', string: 'string' };
      var ts = 'export interface Order {\n' + fields.map(function (f) { return '  ' + f[0] + ': ' + tsType[f[1]] + ';'; }).join('\n') + '\n}\n\n';
      var args = names.map(function (n) { return n + ': number'; }); if (q) args.push(q + '?: string'); if (m === 'POST' || m === 'PATCH') args.push('body: OrderIn');
      ts += 'export function ' + opId + '(' + (args.length ? '{ ' + args.map(function (a) { return a.split(/\??:/)[0]; }).join(', ') + ' }: { ' + args.join('; ') + ' }' : '') + '): Promise<' + (m === 'DELETE' ? 'void' : 'Order') + '>\n\n// usage\nconst o = await ' + opId + '(' + (names.length ? '{ ' + names[0] + ': 42 }' : args.length ? '{ … }' : '') + ');\n' + (m === 'DELETE' ? '' : fields.length ? 'o.' + fields[fields.length - 1][0] + '   // typed: ' + tsType[fields[fields.length - 1][1]] : '');
      w.querySelector('.be-y').textContent = y; w.querySelector('.be-ts').textContent = ts;
      var leak = fields.some(function (f) { return f[0] === 'costPrice'; });
      w.querySelector('.be-sum').textContent = leak ? 'costPrice is now part of the public contract: every client can read it, and removing it later is a breaking change. Keep internal fields out of response schemas.' : 'Untick a field and the client type loses it: code that read it fails to compile instead of failing in production.';
    }
    w.querySelectorAll('input,select').forEach(function (x) { x.addEventListener('input', run); x.addEventListener('change', run); }); run();
  });

  // ---- 19.3 REST vs GraphQL fetching for one screen
  var FIELDS = [
    { k: 'order.status', rest: '/orders/981', size: 40 }, { k: 'order.total', rest: '/orders/981', size: 20 },
    { k: 'items.quantity', rest: '/orders/981/items', size: 30 }, { k: 'product.name', rest: '/products/:id', size: 60 },
    { k: 'product.imageUrl', rest: '/products/:id', size: 80 }, { k: 'customer.name', rest: '/users/7', size: 30 }
  ];
  var FULL = { '/orders/981': 900, '/orders/981/items': 1400, '/products/:id': 1800, '/users/7': 1200 };
  add('graphqltrpc', 'fw-rest-vs-gql', 'One phone screen: how many requests, how many bytes?', 'How it works', function (host) {
    var w = box(host, '<div class="row"><span class="muted">The screen shows:</span>' + FIELDS.map(function (f, i) { return '<label><input type="checkbox" data-k="' + i + '"' + (i !== 5 ? ' checked' : '') + '> ' + f.k + '</label>'; }).join('') + '</div><div class="row"><label>Items in the order <input type="range" class="be-n" min="1" max="10" value="3"> <b class="be-nv"></b></label><label><input type="checkbox" class="be-dl" checked> DataLoader on the server</label></div>' +
      '<div class="be-needs"><div><b>REST</b><pre class="fw-code be-r"></pre></div><div><b>GraphQL</b><pre class="fw-code be-g"></pre></div></div><table class="be-rt"><thead><tr><th></th><th>Requests from the phone</th><th>Bytes downloaded</th><th>Database queries</th></tr></thead><tbody></tbody></table>');
    function run() {
      var n = +w.querySelector('.be-n').value, dl = w.querySelector('.be-dl').checked; w.querySelector('.be-nv').textContent = n;
      var sel = FIELDS.filter(function (f, i) { return w.querySelector('[data-k="' + i + '"]').checked; });
      var eps = {}; sel.forEach(function (f) { eps[f.rest] = true; });
      var calls = [], bytes = 0;
      Object.keys(eps).forEach(function (e) { if (e === '/products/:id') { for (var i = 1; i <= n; i++) calls.push('GET /products/' + (100 + i)); bytes += FULL[e] * n; } else { calls.push('GET ' + e); bytes += FULL[e]; } });
      w.querySelector('.be-r').textContent = calls.length ? calls.join('\n') + (eps['/products/:id'] ? '\n# one request per product (or a new /order-screen endpoint)' : '') : '# nothing selected';
      var has = function (p) { return sel.some(function (f) { return f.k.indexOf(p) === 0; }); };
      var q = 'query OrderScreen {\n  order(id: "981") {\n';
      sel.filter(function (f) { return f.k.indexOf('order.') === 0; }).forEach(function (f) { q += '    ' + f.k.split('.')[1] + '\n'; });
      if (has('items') || has('product')) { q += '    items {\n'; if (has('items')) q += '      quantity\n'; if (has('product')) q += '      product { ' + sel.filter(function (f) { return f.k.indexOf('product.') === 0; }).map(function (f) { return f.k.split('.')[1]; }).join(' ') + ' }\n'; q += '    }\n'; }
      if (has('customer')) q += '    customer { name }\n';
      q += '  }\n}';
      w.querySelector('.be-g').textContent = sel.length ? q : '# nothing selected';
      var gBytes = sel.reduce(function (s, f) { return s + (f.k.indexOf('product') === 0 || f.k.indexOf('items') === 0 ? f.size * n : f.size); }, 60);
      var dbR = Object.keys(eps).reduce(function (s, e) { return s + (e === '/products/:id' ? n : 1); }, 0);
      var dbG = (has('order') || sel.length ? 1 : 0) + (has('items') || has('product') ? 1 : 0) + (has('product') ? (dl ? 1 : n) : 0) + (has('customer') ? 1 : 0);
      w.querySelector('tbody').innerHTML = '<tr><td><b>REST</b></td><td class="' + (calls.length > 3 ? 'be-c0' : 'be-c2') + '">' + calls.length + '</td><td>' + (bytes / 1000).toFixed(1) + ' kB</td><td>' + dbR + '</td></tr>' +
        '<tr><td><b>GraphQL</b></td><td class="be-c2">' + (sel.length ? 1 : 0) + '</td><td>' + (gBytes / 1000).toFixed(1) + ' kB</td><td class="' + (has('product') && !dl ? 'be-c0' : 'be-c2') + '">' + dbG + (has('product') && !dl ? ' (N+1!)' : '') + '</td></tr>';
    }
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', run); }); run();
  });

  // ---- 19.4 queue simulator
  add('grpcqueues', 'fw-queue-sim', 'A job queue under load: workers, retries and the dead-letter queue', 'How it works', function (host) {
    var w = box(host, '<div class="be-sliders"><label>Jobs per second in <input type="range" class="be-in" min="1" max="30" value="12"><b class="be-inv"></b></label><label>Workers <input type="range" class="be-wk" min="1" max="10" value="3"><b class="be-wkv"></b></label><label>Fail rate <input type="range" class="be-fr" min="0" max="60" step="5" value="10"><b class="be-frv"></b></label><label>Max attempts <input type="range" class="be-ma" min="1" max="6" value="3"><b class="be-mav"></b></label></div>' +
      '<div class="row"><label><input type="checkbox" class="be-idem" checked> idempotent consumer</label><label><input type="checkbox" class="be-poison"> one poison message (always fails)</label></div>' +
      '<div class="be-qbars"></div><table class="be-rt"><thead><tr><th>After 60 s</th><th>Done</th><th>Waiting</th><th>Retries</th><th>Dead-letter</th><th>Duplicate side effects</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    function run() {
      var rate = +w.querySelector('.be-in').value, wk = +w.querySelector('.be-wk').value, fr = +w.querySelector('.be-fr').value / 100, ma = +w.querySelector('.be-ma').value, idem = w.querySelector('.be-idem').checked, poison = w.querySelector('.be-poison').checked;
      w.querySelector('.be-inv').textContent = rate; w.querySelector('.be-wkv').textContent = wk + ' (' + (wk * 4) + ' jobs/s)'; w.querySelector('.be-frv').textContent = Math.round(fr * 100) + '%'; w.querySelector('.be-mav').textContent = ma;
      var r = rng(11), q = [], done = 0, retries = 0, dlq = 0, dup = 0, hist = [], id = 0;
      for (var s = 0; s < 60; s++) {
        for (var i = 0; i < rate; i++) q.push({ id: id++, a: 1, p: poison && id === 5 });
        for (var c = 0; c < wk * 4 && q.length; c++) {
          var j = q.shift(), fail = j.p || r() < fr;
          if (!fail) { done++; continue; }
          if (!j.p && r() < 0.3 && !idem) dup++;    // failed after the side effect (email sent, then crash)
          if (j.a < ma) { j.a++; retries++; q.push(j); } else dlq++;
        }
        if (s % 5 === 4) hist.push(q.length);
      }
      var max = Math.max.apply(null, hist.concat([10]));
      w.querySelector('.be-qbars').innerHTML = '<div class="muted">Queue length every 5 s</div><div class="be-qrow">' + hist.map(function (h, k) { return '<div class="be-qcol" title="' + ((k + 1) * 5) + ' s: ' + h + ' waiting"><span style="height:' + Math.max(2, Math.round(h / max * 90)) + 'px;background:' + (h > rate * 10 ? '#c8372d' : h > rate * 2 ? '#d99a12' : '#17807a') + '"></span><small>' + h + '</small></div>'; }).join('') + '</div>';
      w.querySelector('tbody').innerHTML = '<tr><td></td><td class="be-c2">' + done + '</td><td class="' + (q.length > rate * 10 ? 'be-c0' : '') + '">' + q.length + '</td><td>' + retries + '</td><td class="' + (dlq ? 'be-c1' : '') + '">' + dlq + '</td><td class="' + (dup ? 'be-c0' : 'be-c2') + '">' + dup + '</td></tr>';
      var cap = wk * 4, need = rate * (1 + fr * (ma - 1));
      w.querySelector('.be-sum').textContent = (need > cap ? 'Workers handle ' + cap + ' jobs/s but about ' + need.toFixed(1) + ' arrive (including retries): the backlog grows without limit. Add workers or slow the producers. ' : 'Workers keep up: the queue stays short. ') + (dup ? dup + ' jobs failed after their side effect and ran again: customers got duplicate emails. Make the consumer idempotent (dedupe by job id). ' : '') + (poison ? 'The poison message ended in the dead-letter queue after ' + ma + ' attempts instead of retrying forever.' : '');
    }
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', run); }); run();
  });

  // ---- 19.5 one query in six libraries
  var LIBS = {
    'Prisma': function (o) { return 'await prisma.order.findMany({\n  where: { userId: 7' + (o.paid ? ", status: 'paid'" : '') + ' },\n' + (o.items ? '  include: { items: true },\n' : '') + "  orderBy: { createdAt: 'desc' },\n  take: " + o.n + ',\n});'; },
    'Drizzle': function (o) { return (o.items ? 'await db.query.orders.findMany({\n  where: ' + (o.paid ? "and(eq(orders.userId, 7), eq(orders.status, 'paid'))" : 'eq(orders.userId, 7)') + ',\n  with: { items: true },\n  orderBy: desc(orders.createdAt),\n  limit: ' + o.n + ',\n});' : 'await db.select().from(orders)\n  .where(' + (o.paid ? "and(eq(orders.userId, 7), eq(orders.status, 'paid'))" : 'eq(orders.userId, 7)') + ')\n  .orderBy(desc(orders.createdAt))\n  .limit(' + o.n + ');'); },
    'Kysely': function (o) { return "await db.selectFrom('orders')\n  .selectAll()\n  .where('userId', '=', 7)\n" + (o.paid ? "  .where('status', '=', 'paid')\n" : '') + "  .orderBy('createdAt', 'desc')\n  .limit(" + o.n + ')\n  .execute();' + (o.items ? '\n// items: a second query with where("orderId", "in", ids), or a json_agg subquery' : ''); },
    'TypeORM': function (o) { return 'await orderRepo.find({\n  where: { userId: 7' + (o.paid ? ", status: 'paid'" : '') + ' },\n' + (o.items ? '  relations: { items: true },\n' : '') + "  order: { createdAt: 'DESC' },\n  take: " + o.n + ',\n});'; },
    'SQLAlchemy': function (o) { return 'stmt = (\n    select(Order)\n    .where(Order.user_id == 7' + (o.paid ? ", Order.status == 'paid'" : '') + ')\n' + (o.items ? '    .options(selectinload(Order.items))\n' : '') + '    .order_by(Order.created_at.desc())\n    .limit(' + o.n + ')\n)\norders = (await session.scalars(stmt)).all()'; },
    'Django ORM': function (o) { return 'Order.objects.filter(user_id=7' + (o.paid ? ", status='paid'" : '') + ')' + (o.items ? "\n    .prefetch_related('items')" : '') + "\n    .order_by('-created_at')[:" + o.n + ']'; }
  };
  add('orms', 'fw-orm-compare', 'The same query in six data libraries, and the SQL they send', 'How it works', function (host) {
    var w = box(host, '<div class="row be-libs">' + Object.keys(LIBS).map(function (k, i) { return '<button type="button" class="be-chip' + (i === 0 ? ' on' : '') + '" data-l="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="row"><label><input type="checkbox" class="be-paid" checked> only paid</label><label><input type="checkbox" class="be-items"> load items too</label><label>limit <select class="be-lim"><option>10</option><option selected>20</option><option>50</option></select></label></div>' +
      '<div class="be-needs"><div><b class="be-ln"></b><pre class="fw-code be-code"></pre></div><div><b>SQL sent to Postgres</b><pre class="fw-code be-sqlout"></pre></div></div><p class="be-sum muted"></p>');
    var lib = 'Prisma';
    function run() {
      var o = { paid: w.querySelector('.be-paid').checked, items: w.querySelector('.be-items').checked, n: +w.querySelector('.be-lim').value };
      w.querySelector('.be-ln').textContent = lib; w.querySelector('.be-code').textContent = LIBS[lib](o);
      var sql = 'SELECT "id", "userId", "status", "total", "createdAt"\nFROM "orders"\nWHERE "userId" = $1' + (o.paid ? ' AND "status" = $2' : '') + '\nORDER BY "createdAt" DESC\nLIMIT $' + (o.paid ? 3 : 2) + ';\n-- params: [7' + (o.paid ? ", 'paid'" : '') + ', ' + o.n + ']';
      if (o.items) sql += '\n\nSELECT * FROM "order_items"\nWHERE "orderId" IN ($1, $2, … $' + o.n + ');\n-- one extra query for all orders, not one per order';
      w.querySelector('.be-sqlout').textContent = sql;
      w.querySelector('.be-sum').textContent = o.items ? 'Every library has a way to load relations up front (include, with, relations, selectinload, prefetch_related). Forget it, then touch order.items in a loop, and you get N+1 queries.' : 'Different syntax, the same parameterised SQL: values travel as $1, $2… so user input can never become SQL.';
    }
    w.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { lib = b.getAttribute('data-l'); w.querySelectorAll('[data-l]').forEach(function (x) { x.classList.toggle('on', x === b); }); run(); }); });
    w.querySelectorAll('input,select').forEach(function (x) { x.addEventListener('change', run); }); run();
  });
})();

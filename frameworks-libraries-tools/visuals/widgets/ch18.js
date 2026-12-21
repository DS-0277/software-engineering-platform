// Chapter 18 · widgets: Flask URL rules, a Django request walk-through, a DRF-style browsable endpoint,
// FastAPI docs generated from a signature, and a WSGI vs ASGI worker calculator
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }

  // ---- 18.1 Flask URL rules
  var RULES = [['/orders/<int:order_id>', 'orders.get_order'], ['/orders/<name>', 'orders.by_name'], ['/orders/latest', 'orders.latest'], ['/files/<path:filename>', 'files.download'], ['/price/<float:amount>', 'shop.price'], ['/u/<uuid:user_id>', 'users.profile']];
  var CONV = { string: '([^/]+)', int: '(\\d+)', float: '(\\d+\\.\\d+)', path: '(.+)', uuid: '([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})' };
  add('flask', 'fw-flask-rules', 'Which Flask rule matches? Converters in action', 'How it works', function (host) {
    var w = box(host, '<div class="row"><input type="text" class="be-u" value="/orders/42" size="34"></div><div class="row">' + ['/orders/42', '/orders/latest', '/orders/oak', '/files/img/2026/oak.png', '/price/2.5', '/price/two', '/u/3f2a9c10-5b1e-4c2d-9a8b-0c1d2e3f4a5b'].map(function (u) { return '<button type="button" data-u="' + esc(u) + '">' + esc(u.length > 22 ? u.slice(0, 20) + '…' : u) + '</button>'; }).join('') + '</div><table class="be-fr"><thead><tr><th>Rule (sorted: fewer converters first)</th><th>Endpoint</th><th>Result</th></tr></thead><tbody></tbody></table>');
    var compiled = RULES.map(function (r, i) {
      var names = [], types = [];
      var src = r[0].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/<(?:(\w+):)?(\w+)>/g, function (_, t, n) { t = t || 'string'; names.push(n); types.push(t); return CONV[t]; });
      return { rule: r[0], ep: r[1], re: new RegExp('^' + src + '$'), names: names, types: types, i: i };
    }).sort(function (a, b) { return a.names.length - b.names.length || a.i - b.i; });
    function run() {
      var u = w.querySelector('.be-u').value, done = false;
      w.querySelector('tbody').innerHTML = compiled.map(function (r) {
        var res;
        if (done) res = '<span class="muted">not tried</span>';
        else {
          var m = r.re.exec(u);
          if (m) {
            done = true;
            var args = r.names.map(function (n, k) { var v = m[k + 1]; return n + '=' + (r.types[k] === 'int' || r.types[k] === 'float' ? Number(v) : "'" + v + "'"); });
            res = pill('ok', 'match') + ' <code>' + esc(r.ep + '(' + args.join(', ') + ')') + '</code>';
          } else res = pill('', 'no');
        }
        return '<tr><td><code>' + esc(r.rule) + '</code></td><td>' + esc(r.ep) + '</td><td>' + res + '</td></tr>';
      }).join('') + (done ? '' : '<tr><td colspan="3">' + pill('no', '404 Not Found') + ' no rule matched</td></tr>');
    }
    w.querySelectorAll('[data-u]').forEach(function (b) { b.addEventListener('click', function () { w.querySelector('.be-u').value = b.getAttribute('data-u'); run(); }); });
    w.querySelector('.be-u').addEventListener('input', run); run();
  });

  // ---- 18.2 Django request walk-through
  add('django', 'fw-django-walk', 'Follow GET /orders/ through Django', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label><input type="checkbox" class="be-login" checked> logged in</label><label><input type="checkbox" class="be-sr"> select_related(\'product\')</label><label>orders shown <select class="be-n"><option>5</option><option selected>25</option><option>100</option></select></label><label><input type="checkbox" class="be-swap"> AuthenticationMiddleware placed before SessionMiddleware</label></div><ol class="be-steps"></ol><p class="be-sum"></p>');
    function run() {
      var login = w.querySelector('.be-login').checked, sr = w.querySelector('.be-sr').checked, n = +w.querySelector('.be-n').value, swap = w.querySelector('.be-swap').checked, s = [];
      s.push(['ok', 'WSGI server (Gunicorn)', 'builds a WSGIRequest from environ and calls the Django handler']);
      if (swap) { s.push(['no', 'System check', 'admin.E410 / ImproperlyConfigured: AuthenticationMiddleware needs SessionMiddleware before it. Django refuses to start: order in MIDDLEWARE matters.']); return show(s, 'Fix the order and try again.'); }
      s.push(['ok', 'SecurityMiddleware', 'HSTS, secure redirects']);
      s.push(['ok', 'SessionMiddleware', 'loads the session from the sessionid cookie']);
      s.push(['ok', 'CsrfViewMiddleware', 'GET is safe; POSTs need the CSRF token']);
      s.push(['ok', 'AuthenticationMiddleware', login ? 'request.user = ana (from the session)' : 'request.user = AnonymousUser']);
      s.push(['ok', 'URL resolver', "shop/urls.py → include('orders.urls') → path('', views.order_list)"]);
      if (!login) { s.push(['meh', '@login_required', 'redirect 302 → /accounts/login/?next=/orders/']); return show(s, 'The view never ran; on the way out each middleware still got the response.'); }
      var q = sr ? 1 : 1 + n;
      s.push(['ok', 'View order_list', 'request.user.orders' + (sr ? ".select_related('product')" : '') + ".order_by('-created_at')  (lazy QuerySet)"]);
      s.push([sr ? 'ok' : 'no', 'Template orders/list.html', 'iterating the QuerySet runs SQL; {{ order.product.name }} ' + (sr ? 'is already loaded (JOIN)' : 'runs 1 query per order') + ' → ' + q + ' quer' + (q === 1 ? 'y' : 'ies')]);
      s.push(['ok', 'Response', '200 text/html; middlewares process it on the way out (session cookie, security headers)']);
      show(s, sr ? 'One query with a JOIN. Good.' : n + ' extra queries: the N+1 problem. Tick select_related.');
    }
    function show(s, sum) { w.querySelector('.be-steps').innerHTML = s.map(function (x) { return '<li>' + pill(x[0], x[0] === 'ok' ? '✓' : x[0] === 'meh' ? '↪' : '✗') + ' <b>' + esc(x[1]) + '</b>: ' + esc(x[2]) + '</li>'; }).join(''); w.querySelector('.be-sum').textContent = sum; }
    w.querySelectorAll('input,select').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 18.3 DRF browsable endpoint
  add('drf', 'fw-drf-browse', 'A DRF-style browsable endpoint: POST to /api/orders/', 'How it works', function (host) {
    var w = box(host, '<div class="be-drf"><div class="be-drfbar">Django REST framework · Order List</div><div class="be-drfbody"><div class="row"><code>GET /api/orders/</code> <code>POST /api/orders/</code> <span class="muted">Allow: GET, POST, HEAD, OPTIONS</span></div><pre class="be-raw be-out"></pre><div class="be-h">Content (application/json)</div><textarea class="be-body" rows="4" spellcheck="false">{ "product": "oak-bowl", "quantity": 2 }</textarea><div class="row"><button type="button" class="primary be-post">POST</button><button type="button" data-b=\'{ "quantity": "two" }\'>missing product, text quantity</button><button type="button" data-b=\'{ "product": "oak-bowl", "quantity": 50 }\'>50 bowls</button><button type="button" data-b=\'{ "product": "gift-card", "quantity": 3 }\'>3 gift cards</button><button type="button" data-b=\'{ "id": 1, "product": "cup", "quantity": 1, "customer": 99 }\'>try to set id and customer</button></div></div></div>');
    var orders = [{ id: 1, product: 'linen-cloth', quantity: 1, customer: 'ana' }], nextId = 2;
    function show(status, data) { w.querySelector('.be-out').textContent = 'HTTP ' + status + '\nContent-Type: application/json\nVary: Accept\n\n' + JSON.stringify(data, null, 4); }
    function post() {
      var d; try { d = JSON.parse(w.querySelector('.be-body').value); } catch (e) { return show('400 Bad Request', { detail: 'JSON parse error - Expecting property name enclosed in double quotes' }); }
      var err = {};
      if (d.product === undefined) err.product = ['This field is required.']; else if (typeof d.product !== 'string' || !d.product.trim()) err.product = ['This field may not be blank.'];
      if (d.quantity === undefined) err.quantity = ['This field is required.']; else if (!Number.isInteger(d.quantity)) err.quantity = ['A valid integer is required.']; else if (d.quantity < 1) err.quantity = ['Ensure this value is greater than or equal to 1.']; else if (d.quantity > 20) err.quantity = ['At most 20 per order.'];
      if (!Object.keys(err).length && d.product === 'gift-card' && d.quantity > 1) err.non_field_errors = ['Only one gift card per order.'];
      if (Object.keys(err).length) return show('400 Bad Request', err);
      var o = { id: nextId++, product: d.product, quantity: d.quantity, customer: 'ana' }; orders.push(o);
      show('201 Created', { id: o.id, product: o.product, quantity: o.quantity, total: o.quantity * 48 + '.00', created_at: '2026-12-21T23:05:00Z' });
      w.querySelector('.be-out').textContent += '\n\n# id and customer are read-only: perform_create set customer = request.user';
    }
    w.querySelector('.be-post').addEventListener('click', post);
    w.querySelectorAll('[data-b]').forEach(function (b) { b.addEventListener('click', function () { w.querySelector('.be-body').value = b.getAttribute('data-b'); post(); }); });
    show('200 OK', { count: 1, next: null, previous: null, results: orders.map(function (o) { return { id: o.id, product: o.product, quantity: o.quantity }; }) });
  });

  // ---- 18.4 FastAPI docs from a signature
  var PRESETS = [
    ['get_order(order_id: int, include_items: bool = False)', '/orders/{order_id}', 'GET'],
    ['search(q: str, limit: int = 10, max_price: float | None = None)', '/search', 'GET'],
    ['create_order(body: OrderIn)', '/orders', 'POST']
  ];
  add('fastapi', 'fw-fastapi-docs', 'From a function signature to docs and validation', 'How it works', function (host) {
    var w = box(host, '<div class="row be-pre"></div><pre class="be-raw be-sig"></pre><div class="be-cols"><div><div class="be-h">Generated /docs</div><table class="be-params"><thead><tr><th>Name</th><th>In</th><th>Type</th><th>Required</th></tr></thead><tbody></tbody></table></div><div><div class="be-h">Try it out</div><div class="be-try"></div><pre class="be-raw be-res"></pre></div></div><p class="muted">OrderIn = BaseModel with product_id: str and quantity: int = Field(ge=1, le=20).</p>');
    var cur = 0;
    PRESETS.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p[0].split('(')[0]; b.addEventListener('click', function () { cur = i; draw(); }); w.querySelector('.be-pre').appendChild(b); });
    function params() {
      var p = PRESETS[cur], inside = p[0].slice(p[0].indexOf('(') + 1, -1);
      return inside.split(/,\s*(?![^\[]*\])/).map(function (x) {
        var m = /^(\w+): ([\w |]+?)(?: = (.+))?$/.exec(x.trim());
        var name = m[1], type = m[2], def = m[3];
        var where = p[1].indexOf('{' + name + '}') >= 0 ? 'path' : /^[A-Z]/.test(type) ? 'body' : 'query';
        return { name: name, type: type, def: def, where: where, required: def === undefined };
      });
    }
    function draw() {
      w.querySelectorAll('.be-pre button').forEach(function (b, i) { b.classList.toggle('primary', i === cur); });
      var p = PRESETS[cur], ps = params();
      w.querySelector('.be-sig').textContent = '@app.' + p[2].toLowerCase() + '("' + p[1] + '")\ndef ' + p[0] + ': ...';
      w.querySelector('tbody').innerHTML = ps.map(function (x) { return '<tr><td><code>' + esc(x.name) + '</code></td><td>' + x.where + '</td><td>' + esc(x.type) + '</td><td>' + (x.required ? pill('meh', 'required') : 'default ' + esc(x.def)) + '</td></tr>'; }).join('');
      w.querySelector('.be-try').innerHTML = ps.map(function (x) { return '<div class="row"><label><code>' + esc(x.name) + '</code> <input type="text" data-p="' + x.name + '" value="' + (x.where === 'body' ? esc('{"product_id": "oak", "quantity": 0}') : x.name === 'order_id' ? '42' : x.name === 'q' ? 'bowl' : '') + '" size="' + (x.where === 'body' ? 34 : 10) + '"></label></div>'; }).join('') + '<button type="button" class="primary be-exec">Execute</button>';
      w.querySelector('.be-exec').addEventListener('click', exec);
      exec();
    }
    function exec() {
      var ps = params(), errs = [], vals = {};
      ps.forEach(function (x) {
        var raw = w.querySelector('[data-p="' + x.name + '"]').value;
        if (x.where === 'body') {
          var b; try { b = JSON.parse(raw); } catch (e) { errs.push({ loc: ['body'], msg: 'JSON decode error', type: 'json_invalid' }); return; }
          if (typeof b.product_id !== 'string') errs.push({ loc: ['body', 'product_id'], msg: 'Field required', type: 'missing' });
          if (b.quantity === undefined) errs.push({ loc: ['body', 'quantity'], msg: 'Field required', type: 'missing' });
          else if (!Number.isInteger(b.quantity)) errs.push({ loc: ['body', 'quantity'], msg: 'Input should be a valid integer', type: 'int_parsing' });
          else if (b.quantity < 1) errs.push({ loc: ['body', 'quantity'], msg: 'Input should be greater than or equal to 1', type: 'greater_than_equal' });
          else if (b.quantity > 20) errs.push({ loc: ['body', 'quantity'], msg: 'Input should be less than or equal to 20', type: 'less_than_equal' });
          vals[x.name] = b; return;
        }
        if (raw === '') { if (x.required) errs.push({ loc: [x.where, x.name], msg: 'Field required', type: 'missing' }); else vals[x.name] = x.def === 'None' ? null : x.def === 'False' ? false : Number(x.def) || x.def; return; }
        if (/int/.test(x.type) && !/^-?\d+$/.test(raw)) errs.push({ loc: [x.where, x.name], msg: 'Input should be a valid integer, unable to parse string as an integer', type: 'int_parsing' });
        else if (/float/.test(x.type) && isNaN(Number(raw))) errs.push({ loc: [x.where, x.name], msg: 'Input should be a valid number, unable to parse string as a number', type: 'float_parsing' });
        else if (/bool/.test(x.type) && !/^(true|false|1|0|yes|no|on|off)$/i.test(raw)) errs.push({ loc: [x.where, x.name], msg: 'Input should be a valid boolean, unable to interpret input', type: 'bool_parsing' });
        else vals[x.name] = /int|float/.test(x.type) ? Number(raw) : /bool/.test(x.type) ? /^(true|1|yes|on)$/i.test(raw) : raw;
      });
      w.querySelector('.be-res').textContent = errs.length ? '422 Unprocessable Entity\n\n' + JSON.stringify({ detail: errs }, null, 2) : '200 OK\n\n# your function is called with converted values:\n' + JSON.stringify(vals, null, 2);
    }
    draw();
  });

  // ---- 18.5 WSGI vs ASGI worker calculator
  add('wsgiasgi', 'fw-worker-calc', 'How many requests can your Python server handle?', 'How it works', function (host) {
    var w = box(host, '<div class="be-sliders"><label>CPU cores <input type="range" class="be-cores" min="1" max="16" value="4"> <b></b></label><label>CPU time per request (ms) <input type="range" class="be-cpu" min="2" max="200" value="20"> <b></b></label><label>Waiting on DB/APIs per request (ms) <input type="range" class="be-io" min="0" max="2000" step="10" value="60"> <b></b></label><label>Incoming requests per second <input type="range" class="be-rps" min="10" max="2000" step="10" value="150"> <b></b></label></div><table class="be-wk"><thead><tr><th>Setup</th><th>Concurrent slots</th><th>Max req/s</th><th>Load</th></tr></thead><tbody></tbody></table><p class="muted">A simple model: CPU work is capped by cores (the GIL means one core per process for Python code); waiting time only uses up a slot. Real numbers need a load test.</p>');
    function run() {
      var cores = +w.querySelector('.be-cores').value, cpu = +w.querySelector('.be-cpu').value, io = +w.querySelector('.be-io').value, rps = +w.querySelector('.be-rps').value;
      w.querySelectorAll('.be-sliders b').forEach(function (b, i) { b.textContent = [cores, cpu, io, rps][i]; });
      var cpuCap = cores * 1000 / cpu;
      var setups = [
        ['WSGI sync, 1 worker (flask run)', 1],
        ['WSGI sync, 2×cores+1 workers', 2 * cores + 1],
        ['WSGI gthread, cores workers × 8 threads', cores * 8],
        ['ASGI (Uvicorn), cores workers, async I/O', cores * 1000]
      ];
      w.querySelector('tbody').innerHTML = setups.map(function (s) {
        var slotCap = s[1] * 1000 / (cpu + io), cap = Math.min(slotCap, s[0].indexOf('1 worker') >= 0 ? 1000 / cpu : cpuCap), load = rps / cap;
        var cls = load < 0.7 ? 'ok' : load < 1 ? 'meh' : 'no';
        return '<tr><td>' + esc(s[0]) + '</td><td>' + (s[1] >= 1000 ? 'thousands' : s[1]) + '</td><td>' + Math.round(cap) + '</td><td>' + pill(cls, load >= 1 ? 'overloaded (' + Math.round(load * 100) + '%)' : Math.round(load * 100) + '%') + '</td></tr>';
      }).join('');
    }
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', run); }); run();
  });
})();

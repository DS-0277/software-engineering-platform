// Chapter 17 · widgets: predict the event-loop order, a live Express CRUD console, Fastify schema tester with
// Express/Fastify/Hono side by side, the NestJS request pipeline, a JWT inspector and a runtime chooser
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }

  // ---- 17.1 predict the event loop order
  var PROGS = [
    { name: 'Timers vs promises', code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nprocess.nextTick(() => console.log('D'));\nconsole.log('E');", order: ['A', 'E', 'D', 'C', 'B'], why: { A: 'synchronous', E: 'synchronous', D: 'nextTick queue: right after the current operation', C: 'promise microtask: after nextTick', B: 'timers phase of the next loop turn' } },
    { name: 'An async handler', code: "async function handler() {\n  console.log('1 start');\n  await db.query();          // I/O: resolves later\n  console.log('4 after query');\n}\nhandler();\nconsole.log('2 handler yielded');\nsetTimeout(() => console.log('3 timer'), 0);   // query takes 5 ms", order: ['1 start', '2 handler yielded', '3 timer', '4 after query'], why: { '1 start': 'runs synchronously until the first await', '2 handler yielded': 'await gave control back to the caller', '3 timer': '0 ms timer fires before a 5 ms query', '4 after query': 'I/O finished, the promise resolved, the handler resumes' } },
    { name: 'Two requests, one blocking', code: "// request X arrives at 0 ms, request Y at 1 ms\napp.get('/x', (req, res) => { busyLoop(300); res.send('X'); });\napp.get('/y', (req, res) => res.send('Y'));", order: ['X sent at 300 ms', 'Y sent at 300 ms'], why: { 'X sent at 300 ms': 'the busy loop holds the only JavaScript thread', 'Y sent at 300 ms': 'Y waited 299 ms for a 0 ms job: blocked event loop' } }
  ];
  add('nodebasics', 'fw-loop-order', 'Predict the order: click the logs in the order you think they print', 'How it works', function (host) {
    var w = box(host, '<div class="row be-progs"></div><pre class="be-raw be-code"></pre><div class="row be-opts"></div><div class="be-out"></div>');
    var cur = 0, picked = [];
    PROGS.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.addEventListener('click', function () { cur = i; picked = []; draw(); }); w.querySelector('.be-progs').appendChild(b); });
    function draw() {
      var p = PROGS[cur];
      w.querySelectorAll('.be-progs button').forEach(function (b, i) { b.classList.toggle('primary', i === cur); });
      w.querySelector('.be-code').textContent = p.code;
      var opts = w.querySelector('.be-opts'); opts.innerHTML = '';
      p.order.slice().sort().forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.disabled = picked.indexOf(o) >= 0;
        b.addEventListener('click', function () { picked.push(o); draw(); }); opts.appendChild(b);
      });
      var r = document.createElement('button'); r.type = 'button'; r.textContent = 'Reset'; r.addEventListener('click', function () { picked = []; draw(); }); opts.appendChild(r);
      var out = '<p>Your order: ' + (picked.length ? picked.map(function (x) { return '<code>' + esc(x) + '</code>'; }).join(' → ') : '<span class="muted">click the logs above</span>') + '</p>';
      if (picked.length === p.order.length) {
        var ok = picked.join('|') === p.order.join('|');
        out += '<p>' + pill(ok ? 'ok' : 'no', ok ? 'Correct' : 'Not quite') + ' Actual: ' + p.order.map(function (x) { return '<code>' + esc(x) + '</code>'; }).join(' → ') + '</p><ol>' + p.order.map(function (x) { return '<li><code>' + esc(x) + '</code>: ' + esc(p.why[x]) + '</li>'; }).join('') + '</ol>';
      }
      w.querySelector('.be-out').innerHTML = out;
    }
    draw();
  });

  // ---- 17.2 live Express CRUD console
  add('expressdepth', 'fw-express-console', 'A live Express API: send requests and read every status code', 'How it works', function (host) {
    var w = box(host, '<div class="row"><select class="be-m"><option>GET</option><option>POST</option><option>PATCH</option><option>DELETE</option></select><input type="text" class="be-u" value="/api/notes" size="18"><input type="text" class="be-b" value=\'{"text":"Oil the oak table"}\' size="30"><button type="button" class="primary be-go">Send</button></div><div class="row"><button type="button" data-q=\'GET|/api/notes|\'>list</button><button type="button" data-q=\'POST|/api/notes|{"text":"Sand the stool"}\'>create</button><button type="button" data-q=\'POST|/api/notes|{}\'>create without text</button><button type="button" data-q=\'PATCH|/api/notes/1|{"text":"Oil twice"}\'>edit #1</button><button type="button" data-q=\'DELETE|/api/notes/1|\'>delete #1</button><button type="button" data-q=\'GET|/api/notes/1|\'>get #1</button><button type="button" data-q=\'GET|/api/notes?q=stool|\'>search</button></div><div class="be-log"></div><p class="muted">The API runs on the course\'s Express look-alike with the code from the worked example (Router, route(), a load middleware with res.locals).</p>');
    var express = window.FWKIT.express, app = express(), db = [], nextId = 1, notes = express.Router();
    function load(req, res, next) { var n = db.filter(function (x) { return x.id === Number(req.params.id); })[0]; if (!n) return res.status(404).json({ error: 'Note not found' }); res.locals.note = n; next(); }
    notes.route('/').get(function (req, res) { var q = req.query.q || ''; res.json(db.filter(function (n) { return n.text.indexOf(q) >= 0; })); })
      .post(function (req, res) { if (!req.body || !req.body.text) return res.status(400).json({ error: 'text is required' }); var n = { id: nextId++, text: req.body.text }; db.push(n); res.status(201).set('Location', '/api/notes/' + n.id).json(n); });
    notes.route('/:id').get(load, function (req, res) { res.json(res.locals.note); })
      .patch(load, function (req, res) { if (req.body && req.body.text) res.locals.note.text = req.body.text; res.json(res.locals.note); })
      .delete(load, function (req, res) { db = db.filter(function (n) { return n !== res.locals.note; }); res.sendStatus(204); });
    app.use(express.json()); app.use('/api/notes', notes);
    var log = w.querySelector('.be-log');
    function send(m, u, b) {
      var opts = {}; if (b && m !== 'GET' && m !== 'DELETE') { opts.body = b; opts.headers = { 'content-type': 'application/json' }; }
      window.FWKIT.inject(app, m, u, opts).then(function (r) {
        var cls = r.status < 300 ? 'ok' : r.status < 500 ? 'meh' : 'no', meaning = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found' }[r.status] || '';
        var row = document.createElement('div'); row.className = 'be-logrow';
        row.innerHTML = '<code>' + esc(m + ' ' + u) + '</code> ' + pill(cls, r.status + ' ' + meaning) + (r.headers.location ? ' <span class="muted">Location: ' + esc(r.headers.location) + '</span>' : '') + ' <code>' + esc(r.text || '(no body)') + '</code>';
        log.insertBefore(row, log.firstChild);
        while (log.children.length > 8) log.removeChild(log.lastChild);
      });
    }
    w.querySelector('.be-go').addEventListener('click', function () { send(w.querySelector('.be-m').value, w.querySelector('.be-u').value, w.querySelector('.be-b').value); });
    w.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-q').split('|'); w.querySelector('.be-m').value = p[0]; w.querySelector('.be-u').value = p[1]; w.querySelector('.be-b').value = p[2]; send(p[0], p[1], p[2]); }); });
    send('POST', '/api/notes', '{"text":"Oil the oak table"}');
  });

  // ---- 17.3 Fastify schema tester + side by side
  var SCHEMA = { type: 'object', required: ['text', 'quantity'], additionalProperties: false, properties: { text: { type: 'string', minLength: 1 }, quantity: { type: 'integer', minimum: 1 } } };
  function validate(schema, data, path) {
    path = path || 'body'; var t = schema.type;
    var ok = t === 'object' ? data !== null && typeof data === 'object' && !Array.isArray(data) : t === 'integer' ? Number.isInteger(data) : typeof data === t;
    if (!ok) return path + ' must be ' + t;
    if (t === 'object') {
      for (var i = 0; i < (schema.required || []).length; i++) if (!(schema.required[i] in data)) return path + " must have required property '" + schema.required[i] + "'";
      var props = schema.properties || {};
      if (schema.additionalProperties === false && Object.keys(data).some(function (k) { return !(k in props); })) return path + ' must NOT have additional properties';
      for (var k in props) if (k in data) { var e = validate(props[k], data[k], path + '/' + k); if (e) return e; }
    }
    if (typeof data === 'string' && schema.minLength !== undefined && data.length < schema.minLength) return path + ' must NOT have fewer than ' + schema.minLength + ' characters';
    if (typeof data === 'number' && schema.minimum !== undefined && data < schema.minimum) return path + ' must be >= ' + schema.minimum;
    return null;
  }
  var SIDE = {
    Express: "app.post('/api/orders', (req, res) => {\n  // validation is up to you (Zod, express-validator…)\n  const order = orders.create(req.body);\n  res.status(201).json(order);       // every field leaves, incl. internal ones\n});",
    Fastify: "app.post('/api/orders', { schema: { body: orderSchema, response: { 201: orderOut } } },\n  async (request, reply) => {\n    reply.code(201);\n    return orders.create(request.body); // validated in, filtered out\n  });",
    Hono: "app.post('/api/orders', zValidator('json', OrderZod), async (c) => {\n  const order = await orders.create(c.req.valid('json'));\n  return c.json(order, 201);         // web-standard Response\n});"
  };
  add('fastifyhono', 'fw-fastify-schema', 'Send bodies to a Fastify-style route, and compare the three frameworks', 'How it works', function (host) {
    var w = box(host, '<div class="be-cols"><div><div class="be-h">POST /api/orders · body</div><textarea class="be-body" rows="4" spellcheck="false">{ "text": "Oak bowl", "quantity": 2 }</textarea><div class="row"><button type="button" data-b=\'{ "quantity": 2 }\'>missing text</button><button type="button" data-b=\'{ "text": "Oak bowl", "quantity": 1.5 }\'>1.5 bowls</button><button type="button" data-b=\'{ "text": "Oak bowl", "quantity": 0 }\'>zero</button><button type="button" data-b=\'{ "text": "Oak bowl", "quantity": 1, "isAdmin": true }\'>extra field</button></div><pre class="be-raw be-res"></pre></div><div><div class="be-h">The same route in</div><div class="row be-tabs"></div><pre class="be-raw be-side"></pre></div></div>');
    function run() {
      var raw = w.querySelector('.be-body').value, out;
      try { var data = JSON.parse(raw); var e = validate(SCHEMA, data); out = e ? 'HTTP/1.1 400 Bad Request\n\n' + JSON.stringify({ statusCode: 400, code: 'FST_ERR_VALIDATION', error: 'Bad Request', message: e }, null, 2) : 'HTTP/1.1 201 Created\n\n' + JSON.stringify({ id: 981, text: data.text, quantity: data.quantity }, null, 2) + '\n// costPrice and supplierId dropped by the response schema'; }
      catch (x) { out = 'HTTP/1.1 400 Bad Request\n\n' + JSON.stringify({ statusCode: 400, code: 'FST_ERR_CTP_INVALID_JSON_BODY', error: 'Bad Request', message: 'Body is not valid JSON' }, null, 2); }
      w.querySelector('.be-res').textContent = out;
    }
    Object.keys(SIDE).forEach(function (k, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.addEventListener('click', function () { w.querySelectorAll('.be-tabs button').forEach(function (x) { x.classList.toggle('primary', x === b); }); w.querySelector('.be-side').textContent = SIDE[k]; }); w.querySelector('.be-tabs').appendChild(b); if (i === 1) b.click(); });
    w.querySelectorAll('[data-b]').forEach(function (b) { b.addEventListener('click', function () { w.querySelector('.be-body').value = b.getAttribute('data-b'); run(); }); });
    w.querySelector('.be-body').addEventListener('input', run); run();
  });

  // ---- 17.4 NestJS pipeline
  var STAGES = ['Middleware', 'Guard', 'Interceptor (before)', 'Pipe', 'Handler', 'Interceptor (after)', 'Exception filter'];
  var CASES = [
    ['OK: GET /orders/42 with token', [1, 1, 1, 1, 1, 1, 0], '200 { "data": { "id": 42, "total": 96 }, "ms": 14 }', 'The interceptor wrapped the result in { data, ms }.'],
    ['No token', [1, 2, 0, 0, 0, 0, 1], '403 { "statusCode": 403, "message": "Forbidden resource" }', 'AuthGuard returned false, so nothing after it ran.'],
    ['GET /orders/abc', [1, 1, 1, 2, 0, 0, 1], '400 { "statusCode": 400, "message": "Validation failed (numeric string is expected)" }', 'ParseIntPipe threw BadRequestException before the handler.'],
    ['Body fails CreateOrderDto', [1, 1, 1, 2, 0, 0, 1], '400 { "message": ["quantity must not be less than 1"] }', 'ValidationPipe with class-validator lists every failed rule.'],
    ['Order 9 does not exist', [1, 1, 1, 1, 2, 0, 1], '404 { "statusCode": 404, "message": "Order not found" }', 'The service threw NotFoundException; the built-in filter mapped it.']
  ];
  add('nestjs', 'fw-nest-pipeline', 'Send a request through the NestJS pipeline', 'How it works', function (host) {
    var w = box(host, '<div class="row be-cases"></div><div class="be-pipe"></div><pre class="be-raw be-res"></pre><p class="be-why"></p>');
    CASES.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.addEventListener('click', function () { show(i); }); w.querySelector('.be-cases').appendChild(b); });
    function show(i) {
      var c = CASES[i];
      w.querySelectorAll('.be-cases button').forEach(function (b, j) { b.classList.toggle('primary', i === j); });
      w.querySelector('.be-pipe').innerHTML = STAGES.map(function (s, j) { var st = c[1][j]; return '<div class="be-stage ' + (st === 1 ? 'ran' : st === 2 ? 'stop' : 'skip') + '">' + esc(s) + '<small>' + (st === 1 ? 'ran' : st === 2 ? 'stopped here' : 'skipped') + '</small></div>'; }).join('<span class="be-arrow">→</span>');
      w.querySelector('.be-res').textContent = c[2];
      w.querySelector('.be-why').textContent = c[3];
    }
    show(0);
  });

  // ---- 17.5 JWT inspector
  function b64u(s) { return btoa(unescape(encodeURIComponent(s))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }
  function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function fakeSig(data) { var h = 2166136261; for (var i = 0; i < data.length; i++) { h ^= data.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return b64u('sig' + h.toString(36) + 'oak'); }
  add('authlibs', 'fw-jwt-inspect', 'Inside a JWT: decode it, tamper with it, let it expire', 'Under the hood', function (host) {
    var now = 1766357000;
    var w = box(host, '<div class="row"><label>role <select class="be-role"><option>customer</option><option>support</option></select></label><label>expires in <select class="be-exp"><option value="900">15 min</option><option value="-60">expired 1 min ago</option></select></label><label><input type="checkbox" class="be-tamper"> attacker edits the payload to role "admin"</label><label><input type="checkbox" class="be-none"> header says alg "none"</label></div><pre class="be-raw be-tok"></pre><div class="be-cols"><div><div class="be-h">Decoded (anyone can read this)</div><pre class="be-raw be-dec"></pre></div><div><div class="be-h">Server verification</div><ol class="be-steps"></ol></div></div><p class="muted">The signature here is a toy stand-in for HMAC-SHA256, so you can see what changes. Real code uses a library such as jose.</p>');
    function run() {
      var role = w.querySelector('.be-role').value, exp = now + +w.querySelector('.be-exp').value, tamper = w.querySelector('.be-tamper').checked, none = w.querySelector('.be-none').checked;
      var header = { alg: 'HS256', typ: 'JWT' }, payload = { sub: 'u-ana', roles: [role], iat: now - 60, exp: exp, iss: 'shop-auth' };
      var h = b64u(JSON.stringify(header)), p = b64u(JSON.stringify(payload)), sig = fakeSig(h + '.' + p);
      if (tamper) { payload.roles = ['admin']; p = b64u(JSON.stringify(payload)); }
      if (none) { header.alg = 'none'; h = b64u(JSON.stringify(header)); }
      var token = h + '.' + p + '.' + (none ? '' : sig);
      w.querySelector('.be-tok').innerHTML = '<span style="color:#f4a582">' + h + '</span>.<span style="color:#b8d98a">' + p + '</span>.<span style="color:#8ec5ff">' + (none ? '' : sig) + '</span>';
      w.querySelector('.be-dec').textContent = 'header  ' + unb64u(h) + '\npayload ' + JSON.stringify(JSON.parse(unb64u(p)), null, 2);
      var steps = [], fail = false;
      function step(ok, t) { if (fail) return; steps.push([ok, t]); if (!ok) fail = true; }
      step(header.alg === 'HS256', header.alg === 'HS256' ? 'algorithm is HS256 (the only one we accept)' : 'alg "none" rejected: never accept unsigned tokens');
      step(fakeSig(h + '.' + p) === sig, fakeSig(h + '.' + p) === sig ? 'signature matches header + payload' : 'signature does not match: the payload was changed');
      step(exp > now, exp > now ? 'exp is in the future' : 'token expired');
      step(payload.iss === 'shop-auth', 'issuer is shop-auth');
      w.querySelector('.be-steps').innerHTML = steps.map(function (s) { return '<li>' + pill(s[0] ? 'ok' : 'no', s[0] ? '✓' : '✗') + ' ' + esc(s[1]) + '</li>'; }).join('') + '<li>' + (fail ? pill('no', '401') + ' Unauthorized' : pill('ok', 'req.user') + ' = { id: "u-ana", roles: ["' + esc(role) + '"] }') + '</li>';
    }
    w.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 17.6 runtime chooser
  var RT = ['Node', 'Bun', 'Deno', 'Edge (Workers)'];
  var NEEDS = [
    ['Run most npm packages unchanged', [2, 2, 1, 0]],
    ['Raw TCP database drivers (pg, mysql2)', [2, 2, 1, 0]],
    ['Read and write local files', [2, 2, 1, 0]],
    ['TypeScript without a build step', [1, 2, 2, 1]],
    ['Permission sandbox (deny network/files by default)', [1, 0, 2, 2]],
    ['Millisecond cold starts near every user', [0, 1, 1, 2]],
    ['Long CPU-heavy jobs', [2, 2, 2, 0]],
    ['Built-in test runner and package manager', [1, 2, 2, 0]]
  ];
  add('bundeno', 'fw-runtime-pick', 'Tick what your service needs and see which runtimes fit', 'How it works', function (host) {
    var w = box(host, '<div class="be-needs"></div><table class="be-rt"><thead><tr><th>Need</th>' + RT.map(function (r) { return '<th>' + r + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table><p class="be-sum"></p><p class="muted">✓ good · ~ partly or with work · ✗ not really. A simplified guide for late 2026; check current docs for your exact packages.</p>');
    NEEDS.forEach(function (n, i) { var l = document.createElement('label'); l.innerHTML = '<input type="checkbox" data-i="' + i + '"' + (i < 2 ? ' checked' : '') + '> ' + esc(n[0]); w.querySelector('.be-needs').appendChild(l); });
    function run() {
      var on = [].slice.call(w.querySelectorAll('[data-i]')).filter(function (c) { return c.checked; }).map(function (c) { return +c.getAttribute('data-i'); });
      var score = RT.map(function () { return 0; }), worst = RT.map(function () { return 2; });
      w.querySelector('tbody').innerHTML = on.map(function (i) { var n = NEEDS[i]; n[1].forEach(function (v, j) { score[j] += v; worst[j] = Math.min(worst[j], v); }); return '<tr><td>' + esc(n[0]) + '</td>' + n[1].map(function (v) { return '<td class="be-c' + v + '">' + ['✗', '~', '✓'][v] + '</td>'; }).join('') + '</tr>'; }).join('');
      var fits = RT.filter(function (r, j) { return worst[j] === 2; });
      w.querySelector('.be-sum').innerHTML = on.length ? (fits.length ? 'Fully fits: <b>' + fits.join(', ') + '</b>.' : 'No runtime fits every need fully; the best partial fit is <b>' + RT[score.indexOf(Math.max.apply(null, score))] + '</b>. Consider splitting the service (edge for the light part, a server for the rest).') : 'Tick at least one need.';
    }
    w.querySelectorAll('[data-i]').forEach(function (c) { c.addEventListener('change', run); }); run();
  });
})();

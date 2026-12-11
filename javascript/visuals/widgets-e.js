/* Interactive widgets, part E: added in the visuals review (chapters 5 to 8) */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }
  function selectOf(options, label) {
    var s = el('select', { class: 'w-input', 'aria-label': label || 'choose' });
    options.forEach(function (o, i) { s.appendChild(el('option', { value: String(i), text: o })); });
    return s;
  }

  /* ---- 5.2 promises: all, allSettled, race and any on the same three jobs ---- */
  reg('promise-combinators', function (host) {
    var jobs = [{ name: 'A', ms: 1200, ok: true }, { name: 'B', ms: 600, ok: true }, { name: 'C', ms: 1800, ok: true }];
    var rows = el('div');
    var method = selectOf(['Promise.all', 'Promise.allSettled', 'Promise.race', 'Promise.any'], 'method');
    var out = el('div', { class: 'w-out' });
    var run = 0;
    function controls() {
      rows.innerHTML = '';
      jobs.forEach(function (j) {
        var ms = el('input', { type: 'range', class: 'w-range', min: '200', max: '2400', step: '200', value: String(j.ms), style: 'max-width:200px', 'aria-label': 'job ' + j.name + ' time' });
        var lab = el('span', { class: 'w-note', text: j.ms + ' ms' });
        var ok = el('select', { class: 'w-input', style: 'width:auto;flex:0 0 auto', 'aria-label': 'job ' + j.name + ' result' }, [el('option', { value: '1', text: 'resolves' }), el('option', { value: '0', text: 'rejects' })]);
        ok.value = j.ok ? '1' : '0';
        ms.addEventListener('input', function () { j.ms = +ms.value; lab.textContent = j.ms + ' ms'; });
        ok.addEventListener('change', function () { j.ok = ok.value === '1'; });
        var bar = el('div', { style: 'height:12px;border-radius:6px;background:#e6e9f8;flex:1;min-width:120px;position:relative;overflow:hidden' }, [el('div', { class: 'fill', style: 'position:absolute;left:0;top:0;bottom:0;width:0;background:#4f46e5;border-radius:6px' })]);
        j.bar = bar.firstChild;
        rows.appendChild(el('div', { class: 'w-row' }, [el('b', { text: 'job ' + j.name, style: 'min-width:52px' }), ms, lab, ok, bar]));
      });
    }
    function go() {
      var my = ++run, t0 = performance.now();
      out.textContent = 'Waiting...';
      var ps = jobs.map(function (j) {
        j.bar.style.transition = 'none'; j.bar.style.width = '0'; j.bar.style.background = '#4f46e5';
        void j.bar.offsetWidth;
        j.bar.style.transition = 'width ' + j.ms + 'ms linear'; j.bar.style.width = '100%';
        return new Promise(function (res, rej) {
          setTimeout(function () {
            j.bar.style.background = j.ok ? '#0f7b55' : '#c0352b';
            if (j.ok) res('result ' + j.name); else rej(new Error('job ' + j.name + ' failed'));
          }, j.ms);
        });
      });
      var m = method.value;
      var p = m === '0' ? Promise.all(ps) : m === '1' ? Promise.allSettled(ps) : m === '2' ? Promise.race(ps) : Promise.any(ps);
      function done(kind, v) {
        if (my !== run) return;
        var t = Math.round((performance.now() - t0) / 100) * 100;
        out.textContent = 'Settled after about ' + t + ' ms: ' + kind + '\n' + JSON.stringify(v, function (k, x) { return x instanceof Error ? 'Error: ' + x.message : x; }, 1).replace(/\n\s*/g, ' ');
        var why = ['all: waits for every job, but fails FAST on the first rejection.', 'allSettled: always waits for every job and never rejects. You get a status for each.', 'race: settles with whichever job finishes first, success or failure.', 'any: the first SUCCESS wins. It only rejects (AggregateError) if all of them fail.'][+m];
        out.textContent += '\n\n' + why;
      }
      p.then(function (v) { done('fulfilled', v); }, function (e) { done('rejected', e instanceof Error ? (e.name + ': ' + e.message) : e); });
    }
    controls();
    host.appendChild(el('p', { class: 'w-note', text: 'Three jobs run at the same time. Set how long each takes and whether it fails, pick a combinator, and press Run.' }));
    host.appendChild(rows);
    host.appendChild(el('div', { class: 'w-row' }, [method, btn('▶ Run', go, true)]));
    host.appendChild(out);
  });

  /* ---- 5.3 async/await: where a function pauses and what runs meanwhile ---- */
  reg('await-timeline', function (host) {
    stepper(host, {
      code: ['async function load() {', '  console.log("1. start load");', '  const user = await getUser();   // takes 1 s', '  console.log("4. got " + user);', '  return user;', '}', '', 'load().then(u => console.log("5. done"));', 'console.log("2. load() returned a promise");', 'console.log("3. the page stays responsive");'],
      steps: [
        { line: 8, note: 'Calling <code>load()</code> starts running its body right away, like a normal function.', lanes: { load: 'running', main: 'waiting for load() to pause' }, out: [] },
        { line: 2, note: 'The first line runs.', lanes: { load: 'running', main: 'waiting' }, out: ['1. start load'] },
        { line: 3, note: '<code>await</code> PAUSES <code>load</code> here and hands back a pending promise. The rest of the program carries on.', lanes: { load: 'paused at await', main: 'running' }, out: ['1. start load'] },
        { line: 9, note: 'Back in the main code. <code>load()</code> has already returned (a promise), so this runs next.', lanes: { load: 'paused', main: 'running' }, out: ['1. start load', '2. load() returned a promise'] },
        { line: 10, note: 'Still not waiting. Clicks, animations and other code can run while getUser is busy.', lanes: { load: 'paused', main: 'finished' }, out: ['1. start load', '2. load() returned a promise', '3. the page stays responsive'] },
        { line: 3, note: 'One second later getUser resolves with "Ada". <code>load</code> RESUMES right where it paused, with <code>user = "Ada"</code>.', lanes: { load: 'running again', main: 'finished' }, out: ['1. start load', '2. load() returned a promise', '3. the page stays responsive'] },
        { line: 4, note: 'The line after await runs.', lanes: { load: 'running', main: 'finished' }, out: ['1. start load', '2. load() returned a promise', '3. the page stays responsive', '4. got Ada'] },
        { line: 5, note: '<code>return user</code> resolves the promise from step 3...', lanes: { load: 'done', main: 'finished' }, out: ['1. start load', '2. load() returned a promise', '3. the page stays responsive', '4. got Ada'] },
        { line: 8, note: '...so the <code>.then</code> callback runs last. <b>await pauses one function, never the whole program.</b>', lanes: { load: 'done', main: 'finished' }, out: ['1. start load', '2. load() returned a promise', '3. the page stays responsive', '4. got Ada', '5. done'] }
      ],
      render: function (box, st) {
        ['load', 'main'].forEach(function (k) {
          var s = st.lanes[k], on = /running/.test(s), paused = /paused/.test(s);
          box.appendChild(el('div', { class: 'w-row' }, [el('b', { text: k === 'load' ? 'load()' : 'main code', style: 'min-width:90px' }),
            el('span', { class: 'w-cell' + (on ? ' on' : paused ? ' dim' : ''), text: s, style: 'padding:0 10px' })]));
        });
        box.appendChild(el('div', { class: 'w-out', text: st.out.join('\n') || '(console is empty)' }));
      }
    });
  });

  /* ---- 5.4 fetch: what a request and a response contain ---- */
  reg('fetch-inspector', function (host) {
    var cases = [
      { label: 'GET /api/users/1', req: 'GET /api/users/1 HTTP/1.1\nAccept: application/json', status: 200, text: 'OK', headers: 'Content-Type: application/json', body: '{ "id": 1, "name": "Ada" }' },
      { label: 'POST /api/users', req: 'POST /api/users HTTP/1.1\nContent-Type: application/json\n\n{ "name": "Grace" }', status: 201, text: 'Created', headers: 'Content-Type: application/json\nLocation: /api/users/2', body: '{ "id": 2, "name": "Grace" }' },
      { label: 'GET /api/users/99', req: 'GET /api/users/99 HTTP/1.1', status: 404, text: 'Not Found', headers: 'Content-Type: application/json', body: '{ "error": "No user 99" }' },
      { label: 'GET /api/report (server bug)', req: 'GET /api/report HTTP/1.1', status: 500, text: 'Internal Server Error', headers: 'Content-Type: text/plain', body: 'Something broke' },
      { label: 'Offline (no network)', req: 'GET /api/users/1 HTTP/1.1', status: null }
    ];
    var pick = selectOf(cases.map(function (c) { return c.label; }), 'request');
    var req = el('pre', { class: 'w-code' });
    var res = el('pre', { class: 'w-code' });
    var verdict = el('div', { class: 'w-out' });
    function draw() {
      var c = cases[+pick.value];
      req.textContent = '→ REQUEST\n' + c.req;
      if (c.status == null) {
        res.textContent = '← RESPONSE\n(none: the request never reached a server)';
        verdict.textContent = 'fetch(...) REJECTS with TypeError: Failed to fetch\nThis is the only case that lands in catch on its own.';
        return;
      }
      res.textContent = '← RESPONSE\nHTTP/1.1 ' + c.status + ' ' + c.text + '\n' + c.headers + '\n\n' + c.body;
      var ok = c.status >= 200 && c.status < 300;
      verdict.textContent = 'fetch(...) RESOLVES (even for ' + c.status + '!)\nres.status = ' + c.status + '\nres.ok     = ' + ok + (ok ? '' : '\n\nThe promise did not reject. You must check res.ok yourself:\nif (!res.ok) throw new Error("HTTP " + res.status);');
    }
    pick.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Request:' }), pick]));
    host.appendChild(el('div', { class: 'w-split' }, [req, res]));
    host.appendChild(verdict);
    draw();
  });

  /* ---- 6.2 iterators: what for...of really does ---- */
  reg('iterator-protocol', function (host) {
    var src = el('select', { class: 'w-input', 'aria-label': 'iterable' }, [
      el('option', { value: 'arr', text: '["a", "b", "c"]' }),
      el('option', { value: 'str', text: '"hi👋"' }),
      el('option', { value: 'map', text: 'new Map([["x", 1], ["y", 2]])' }),
      el('option', { value: 'range', text: 'range(1, 4)  (your own iterable)' })
    ]);
    var out = el('div', { class: 'w-out' });
    var it, count;
    function make() {
      var v = { arr: ['a', 'b', 'c'], str: 'hi👋', map: new Map([['x', 1], ['y', 2]]), range: { from: 1, to: 4, [Symbol.iterator]: function () { var n = this.from, end = this.to; return { next: function () { return n <= end ? { value: n++, done: false } : { value: undefined, done: true }; } }; } } }[src.value];
      it = v[Symbol.iterator]();
      count = 0;
      out.textContent = 'const it = value[Symbol.iterator]();   // ask for an iterator\nPress next() to pull values one at a time.';
    }
    function next() {
      if (!it) make();
      var r = it.next();
      count++;
      out.textContent += '\nit.next()  →  { value: ' + (typeof r.value === 'string' ? JSON.stringify(r.value) : Array.isArray(r.value) ? JSON.stringify(r.value) : String(r.value)) + ', done: ' + r.done + ' }' + (r.done ? '    ← for...of stops here' : '');
    }
    src.addEventListener('change', make);
    host.appendChild(el('p', { class: 'w-note', html: '<code>for (const x of value)</code> is shorthand for: get an iterator, call <code>next()</code> until <code>done</code> is true. Do it by hand here.' }));
    host.appendChild(el('div', { class: 'w-row' }, [src, btn('it.next()', next, true), resetBtn(make)]));
    host.appendChild(out);
    make();
  });

  /* ---- 6.4 Intl: one value, many locales ---- */
  reg('intl-lab', function (host) {
    var locales = ['en-US', 'en-GB', 'de-DE', 'fr-FR', 'ja-JP', 'ar-EG', 'hi-IN', 'pt-BR'];
    var pick = selectOf(locales, 'locale');
    var out = el('div', { class: 'w-out' });
    var when = new Date(Date.UTC(2025, 2, 14, 15, 30));
    function draw() {
      var L = locales[+pick.value];
      function f(label, code, val) { return label.padEnd(16) + code + '\n'.padEnd(17) + '→ ' + val; }
      out.textContent = [
        f('number', 'new Intl.NumberFormat(L).format(1234567.891)', new Intl.NumberFormat(L).format(1234567.891)),
        f('currency', '{ style: "currency", currency: "EUR" }', new Intl.NumberFormat(L, { style: 'currency', currency: 'EUR' }).format(1234.5)),
        f('percent', '{ style: "percent" }', new Intl.NumberFormat(L, { style: 'percent' }).format(0.256)),
        f('date', '{ dateStyle: "full", timeZone: "UTC" }', new Intl.DateTimeFormat(L, { dateStyle: 'full', timeZone: 'UTC' }).format(when)),
        f('time', '{ timeStyle: "short", timeZone: "UTC" }', new Intl.DateTimeFormat(L, { timeStyle: 'short', timeZone: 'UTC' }).format(when)),
        f('relative', 'new Intl.RelativeTimeFormat(L).format(-3, "day")', new Intl.RelativeTimeFormat(L, { numeric: 'auto' }).format(-3, 'day')),
        f('list', 'new Intl.ListFormat(L).format(["red","green","blue"])', new Intl.ListFormat ? new Intl.ListFormat(L).format(['red', 'green', 'blue']) : '(not supported here)')
      ].join('\n');
    }
    pick.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'const L =' }), pick]));
    host.appendChild(out);
    host.appendChild(el('p', { class: 'w-note', text: 'The data never changes, only how it is shown. Store numbers and dates as plain values, and format them for people at the very end.' }));
    draw();
  });

  /* ---- 6.6 Proxy: log every trap as you use the object ---- */
  reg('proxy-logger', function (host) {
    var target, proxy;
    var log = el('div', { class: 'w-out', style: 'max-height:180px;overflow:auto' });
    var state = el('div', { class: 'w-out' });
    function reset() {
      target = { name: 'Ada', age: 36 };
      proxy = new Proxy(target, {
        get: function (t, k, r) { if (typeof k === 'string') write('get  "' + k + '"'); return Reflect.get(t, k, r); },
        set: function (t, k, v, r) {
          if (k === 'age' && (typeof v !== 'number' || v < 0)) { write('set  "' + k + '" = ' + JSON.stringify(v) + '   ✗ refused by the validator'); return true; }
          write('set  "' + k + '" = ' + JSON.stringify(v)); return Reflect.set(t, k, v, r);
        },
        has: function (t, k) { write('has  "' + String(k) + '"'); return Reflect.has(t, k); },
        deleteProperty: function (t, k) { write('deleteProperty "' + String(k) + '"'); return Reflect.deleteProperty(t, k); },
        ownKeys: function (t) { write('ownKeys'); return Reflect.ownKeys(t); }
      });
      log.textContent = '';
      showTarget();
    }
    function write(s) { log.textContent += (log.textContent ? '\n' : '') + 'trap: ' + s; log.scrollTop = log.scrollHeight; }
    function showTarget() { state.textContent = 'target is now: ' + JSON.stringify(target); }
    var ops = [
      ['proxy.name', function () { return proxy.name; }],
      ['proxy.age = 37', function () { proxy.age = 37; }],
      ['proxy.age = -5', function () { proxy.age = -5; }],
      ['proxy.city = "Rome"', function () { proxy.city = 'Rome'; }],
      ['"age" in proxy', function () { return 'age' in proxy; }],
      ['delete proxy.city', function () { return delete proxy.city; }],
      ['Object.keys(proxy)', function () { return Object.keys(proxy); }]
    ];
    var row = el('div', { class: 'w-row' });
    ops.forEach(function (o) {
      row.appendChild(btn(o[0], function () {
        var r = o[1]();
        log.textContent += (log.textContent ? '\n' : '') + '> ' + o[0] + (r !== undefined ? '   → ' + JSON.stringify(r) : '');
        log.scrollTop = log.scrollHeight;
        showTarget();
      }));
    });
    row.appendChild(resetBtn(reset));
    host.appendChild(codeBox('const proxy = new Proxy(target, {\n  get(t, key, r) { log("get", key); return Reflect.get(t, key, r); },\n  set(t, key, v, r) {\n    if (key === "age" && (typeof v !== "number" || v < 0)) return true; // refuse quietly\n    return Reflect.set(t, key, v, r);\n  },\n  has, deleteProperty, ownKeys ...\n});'));
    host.appendChild(row);
    host.appendChild(log);
    host.appendChild(state);
    reset();
  });

  /* ---- 7.3 canvas: the coordinate grid, and drawing commands ---- */
  reg('canvas-grid', function (host) {
    var cv = el('canvas', { width: '400', height: '260', style: 'max-width:100%;border:1px solid #c9cdf0;border-radius:10px;background:#fff;touch-action:none' });
    var pos = el('div', { class: 'w-note', text: 'Move over the canvas to see coordinates.' });
    var code = el('pre', { class: 'w-code' });
    var shapes = [];
    var ctx = cv.getContext && cv.getContext('2d');
    var cmds = [
      ['fillRect', function () { var x = 20 + shapes.length * 25 % 300, y = 30; shapes.push({ t: 'rect', x: x, y: y }); return 'ctx.fillStyle = "#4f46e5";\nctx.fillRect(' + x + ', ' + y + ', 60, 40);   // x, y, width, height'; }],
      ['arc (circle)', function () { var x = 60 + shapes.length * 30 % 280, y = 150; shapes.push({ t: 'arc', x: x, y: y }); return 'ctx.beginPath();\nctx.arc(' + x + ', ' + y + ', 25, 0, Math.PI * 2);   // centre x, y, radius\nctx.fillStyle = "#0f7b55";\nctx.fill();'; }],
      ['line', function () { shapes.push({ t: 'line' }); return 'ctx.beginPath();\nctx.moveTo(10, 250);\nctx.lineTo(390, 10);\nctx.stroke();'; }],
      ['fillText', function () { shapes.push({ t: 'text' }); return 'ctx.font = "20px sans-serif";\nctx.fillText("Hello", 280, 230);'; }]
    ];
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, 400, 260);
      ctx.strokeStyle = '#eef0fb'; ctx.lineWidth = 1; ctx.fillStyle = '#9aa3c7'; ctx.font = '10px monospace';
      for (var x = 0; x <= 400; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 260); ctx.stroke(); ctx.fillText(String(x), x + 2, 10); }
      for (var y = 50; y <= 260; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(400, y); ctx.stroke(); ctx.fillText(String(y), 2, y - 2); }
      shapes.forEach(function (s) {
        if (s.t === 'rect') { ctx.fillStyle = '#4f46e5'; ctx.fillRect(s.x, s.y, 60, 40); }
        if (s.t === 'arc') { ctx.beginPath(); ctx.arc(s.x, s.y, 25, 0, Math.PI * 2); ctx.fillStyle = '#0f7b55'; ctx.fill(); }
        if (s.t === 'line') { ctx.strokeStyle = '#c0352b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 250); ctx.lineTo(390, 10); ctx.stroke(); }
        if (s.t === 'text') { ctx.fillStyle = '#1d2233'; ctx.font = '20px sans-serif'; ctx.fillText('Hello', 280, 230); }
      });
    }
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      pos.textContent = 'x = ' + Math.round((e.clientX - r.left) * 400 / r.width) + ', y = ' + Math.round((e.clientY - r.top) * 260 / r.height) + '   (y grows DOWNWARD, starting at the top-left corner)';
    });
    var row = el('div', { class: 'w-row' });
    cmds.forEach(function (c) { row.appendChild(btn(c[0], function () { code.textContent = c[1](); draw(); })); });
    row.appendChild(resetBtn(function () { shapes = []; code.textContent = 'ctx.clearRect(0, 0, 400, 260);'; draw(); }));
    host.appendChild(row);
    host.appendChild(cv);
    host.appendChild(pos);
    host.appendChild(code);
    code.textContent = 'const ctx = canvas.getContext("2d");';
    draw();
  });

  /* ---- 7.3 localStorage: strings in, strings out ---- */
  reg('storage-inspector', function (host) {
    var store = new Map();
    var table = el('div', { class: 'w-out' });
    var log = el('div', { class: 'w-out', style: 'max-height:140px;overflow:auto' });
    function show() {
      table.textContent = 'localStorage (' + store.size + ' item' + (store.size === 1 ? '' : 's') + ')\n' + (store.size ? Array.from(store).map(function (kv) { return '  ' + JSON.stringify(kv[0]) + ' → ' + JSON.stringify(kv[1]); }).join('\n') : '  (empty)');
    }
    function say(code, result) { log.textContent = code + (result !== undefined ? '\n→ ' + result : '') + (log.textContent ? '\n\n' + log.textContent : ''); }
    var ops = [
      ['setItem("theme", "dark")', function () { store.set('theme', 'dark'); say('localStorage.setItem("theme", "dark")'); }],
      ['setItem("count", 5)', function () { store.set('count', '5'); say('localStorage.setItem("count", 5)', 'stored as the STRING "5"'); }],
      ['getItem("count") + 1', function () { var v = store.has('count') ? store.get('count') : null; say('localStorage.getItem("count") + 1', JSON.stringify(v === null ? null + 1 : v + 1) + (v !== null ? '   (string + number joins text! Use Number(...) first)' : '')); }],
      ['setItem("user", {name:"Ada"})', function () { store.set('user', '[object Object]'); say('localStorage.setItem("user", { name: "Ada" })', 'stored "[object Object]". The data is lost! Use JSON.stringify'); }],
      ['setItem("user", JSON.stringify(...))', function () { store.set('user', JSON.stringify({ name: 'Ada' })); say('localStorage.setItem("user", JSON.stringify({ name: "Ada" }))'); }],
      ['JSON.parse(getItem("user"))', function () { var v = store.get('user'); var r; try { r = JSON.stringify(JSON.parse(v === undefined ? 'null' : v)); } catch (e) { r = 'SyntaxError: ' + e.message; } say('JSON.parse(localStorage.getItem("user"))', r); }],
      ['getItem("missing")', function () { say('localStorage.getItem("missing")', 'null'); }],
      ['removeItem("theme")', function () { store.delete('theme'); say('localStorage.removeItem("theme")'); }]
    ];
    var row = el('div', { class: 'w-row' });
    ops.forEach(function (o) { row.appendChild(btn(o[0], function () { o[1](); show(); })); });
    row.appendChild(resetBtn(function () { store.clear(); log.textContent = ''; say('localStorage.clear()'); show(); }));
    host.appendChild(el('p', { class: 'w-note', text: 'A pretend localStorage that behaves like the real one (your real storage is not touched). Remember: it only stores strings.' }));
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-split' }, [table, log]));
    show();
  });

  /* ---- 8.2 bank: an atomic transfer rolls back when a step fails ---- */
  reg('bank-rollback', function (host) {
    var fail = el('input', { type: 'checkbox', 'aria-label': 'make the deposit fail' });
    var balances = el('div', { class: 'w-row', style: 'font:700 18px var(--mono)' });
    var log = el('div', { class: 'w-out' });
    var go = btn('▶ transfer(alice, bob, 30)', null, true);
    var acct;
    function reset() { acct = { alice: 100, bob: 50 }; show(); log.textContent = 'Total money in the bank: 150. It must still be 150 after any transfer.'; }
    function show(hot) {
      balances.innerHTML = '';
      Object.keys(acct).forEach(function (k) { balances.appendChild(el('span', { class: 'w-cell' + (hot === k ? ' on' : ''), text: k + ': ' + acct[k], style: 'padding:0 14px' })); });
      balances.appendChild(el('span', { class: 'w-note', text: 'total = ' + (acct.alice + acct.bob) }));
    }
    var busy = false;
    go.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      var snap = { alice: acct.alice, bob: acct.bob };
      var lines = ['1. snapshot = { alice: ' + snap.alice + ', bob: ' + snap.bob + ' }'];
      log.textContent = lines.join('\n');
      setTimeout(function () {
        if (acct.alice < 30) { lines.push('2. alice has only ' + acct.alice + ': throw "Insufficient funds". Nothing changed.'); log.textContent = lines.join('\n'); busy = false; return; }
        acct.alice -= 30; show('alice');
        lines.push('2. withdraw 30 from alice  → total is now ' + (acct.alice + acct.bob) + ' (money is "in flight")');
        log.textContent = lines.join('\n');
        setTimeout(function () {
          if (fail.checked) {
            lines.push('3. deposit to bob FAILED (throw)');
            log.textContent = lines.join('\n');
            setTimeout(function () {
              acct = snap; show();
              lines.push('4. catch: restore the snapshot → alice ' + acct.alice + ', bob ' + acct.bob + '. All or nothing: no money vanished.');
              log.textContent = lines.join('\n'); busy = false;
            }, 700);
          } else {
            acct.bob += 30; show('bob');
            lines.push('3. deposit 30 to bob  → total is ' + (acct.alice + acct.bob) + ' again. Commit.');
            log.textContent = lines.join('\n'); busy = false;
          }
        }, 700);
      }, 500);
    });
    host.appendChild(el('div', { class: 'w-row' }, [go, el('label', { class: 'w-note' }, [fail, ' make the deposit fail']), resetBtn(reset)]));
    host.appendChild(balances);
    host.appendChild(log);
    reset();
  });

  /* ---- 8.3 dashboard: change the state, render everything from it ---- */
  reg('state-render-loop', function (host) {
    var state = { items: [{ name: 'Coffee', amount: 4 }, { name: 'Lunch', amount: 12 }], filter: 'all' };
    var stateBox = el('div', { class: 'w-out' });
    var view = el('div', { style: 'border:1px solid #c9cdf0;border-radius:10px;padding:10px;background:#fff;min-height:120px' });
    var log = el('div', { class: 'w-note' });
    var renders = 0;
    function render(action) {
      renders++;
      stateBox.textContent = 'state = ' + JSON.stringify(state, null, 2);
      view.innerHTML = '';
      var shown = state.items.filter(function (it) { return state.filter === 'all' || (state.filter === 'big' ? it.amount >= 10 : it.amount < 10); });
      view.appendChild(el('div', { class: 'w-label', text: 'Expenses (' + state.filter + ')' }));
      shown.forEach(function (it) { view.appendChild(el('div', { class: 'w-row', style: 'margin:4px 0;animation:none' }, [el('span', { text: it.name, style: 'flex:1' }), el('b', { text: '$' + it.amount })])); });
      var total = shown.reduce(function (s, it) { return s + it.amount; }, 0);
      view.appendChild(el('div', { class: 'w-row', style: 'border-top:1px solid #e6e9f8;padding-top:6px' }, [el('span', { text: 'Total', style: 'flex:1' }), el('b', { text: '$' + total })]));
      view.style.boxShadow = '0 0 0 3px #4f46e5';
      setTimeout(function () { view.style.boxShadow = ''; }, 300);
      log.textContent = 'Render #' + renders + (action ? ' after: ' + action : '') + '. The view is rebuilt from state, never edited by hand.';
    }
    var adds = [['Taxi', 18], ['Snack', 3], ['Book', 15], ['Tea', 2]], k = 0;
    var row = el('div', { class: 'w-row' }, [
      btn('add expense', function () { var a = adds[k++ % adds.length]; state.items.push({ name: a[0], amount: a[1] }); render('state.items.push(...)'); }),
      btn('remove last', function () { state.items.pop(); render('state.items.pop()'); }),
      btn('filter: all', function () { state.filter = 'all'; render('state.filter = "all"'); }),
      btn('filter: big (≥ $10)', function () { state.filter = 'big'; render('state.filter = "big"'); }),
      btn('filter: small', function () { state.filter = 'small'; render('state.filter = "small"'); })
    ]);
    host.appendChild(el('p', { class: 'w-note', text: 'Every button does the same two things: 1) change the state object, 2) call render(). Watch the state on the left and the page on the right.' }));
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-split' }, [stateBox, view]));
    host.appendChild(log);
    render();
  });
})();

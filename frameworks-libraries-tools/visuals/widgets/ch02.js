// Chapter 2 · small widgets: a step-through debugger and a config layering explorer
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- a pretend debugger stepping through the buggy cartTotal
  var SRC = [
    'function cartTotal(items) {',
    '  let total = 0;',
    '  for (let i = 0; i < items.length - 1; i++) {',
    '    total += items[i].price * items[i].qty;',
    '  }',
    '  return total;',
    '}',
    '',
    'const cart = loadCart(); // 5 × 2, 3 × 1, 4 × 2',
    'console.log(cartTotal(cart)); // expected 21'
  ];
  function trace() {
    var t = [], cart = [{ price: 5, qty: 2 }, { price: 3, qty: 1 }, { price: 4, qty: 2 }];
    t.push({ line: 9, stack: ['(top level)'], vars: { cart: '[3 items]' } });
    t.push({ line: 10, stack: ['(top level)'], vars: { cart: '[3 items]' } });
    t.push({ line: 2, stack: ['cartTotal', '(top level)'], vars: { items: '[3 items]', total: '–' } });
    var total = 0, i = 0;
    t.push({ line: 3, stack: ['cartTotal', '(top level)'], vars: { items: '[3 items]', total: total } });
    for (i = 0; i < cart.length - 1; i++) {
      t.push({ line: 3, stack: ['cartTotal', '(top level)'], vars: { items: '[3 items]', total: total, i: i, 'i < items.length - 1': (i < cart.length - 1) + ' (' + i + ' < 2)' } });
      t.push({ line: 4, stack: ['cartTotal', '(top level)'], vars: { items: '[3 items]', total: total, i: i, 'items[i]': '{ price: ' + cart[i].price + ', qty: ' + cart[i].qty + ' }' } });
      total += cart[i].price * cart[i].qty;
    }
    t.push({ line: 3, stack: ['cartTotal', '(top level)'], vars: { items: '[3 items]', total: total, i: i, 'i < items.length - 1': 'false (2 < 2)' }, note: 'The loop stops with i = 2, so items[2] (price 4, qty 2) is never added. The condition should be i < items.length.' });
    t.push({ line: 6, stack: ['cartTotal', '(top level)'], vars: { items: '[3 items]', total: total, i: '(out of scope)' } });
    t.push({ line: 10, stack: ['(top level)'], vars: { cart: '[3 items]', 'return value': total }, note: 'Printed 13, but the cart is worth 21.' });
    return t;
  }
  add('debuggers', 'fw-debugger', 'Step through a bug', 'How it works', function (host) {
    var T = trace(), at = 0, bp = { 4: true };
    var w = document.createElement('div'); w.className = 'fw-w fw-dbg'; host.appendChild(w);
    w.innerHTML = '<div class="row"><button type="button" data-a="cont" class="primary">▶ Continue</button><button type="button" data-a="over">Step over</button><button type="button" data-a="restart">Restart</button><span class="muted">Click a line number to toggle a breakpoint.</span></div>' +
      '<div class="fw-dbg-grid"><ol class="fw-dbg-src"></ol><div><h5>Variables</h5><table class="vars"></table><h5>Call stack</h5><ul class="stack"></ul></div></div><p class="fw-dbg-note"></p>';
    var src = w.querySelector('.fw-dbg-src'), vars = w.querySelector('.vars'), stack = w.querySelector('.stack'), note = w.querySelector('.fw-dbg-note');
    function draw() {
      var s = T[at];
      src.innerHTML = SRC.map(function (l, i) { var n = i + 1; return '<li class="' + (n === s.line ? 'cur ' : '') + (bp[n] ? 'bp' : '') + '"><button type="button" data-n="' + n + '" aria-label="Toggle breakpoint on line ' + n + '">' + n + '</button><code>' + esc(l) + '</code></li>'; }).join('');
      vars.innerHTML = Object.keys(s.vars).map(function (k) { return '<tr><td><code>' + esc(k) + '</code></td><td><code>' + esc(s.vars[k]) + '</code></td></tr>'; }).join('');
      stack.innerHTML = s.stack.map(function (f, i) { return '<li' + (i === 0 ? ' class="top"' : '') + '>' + esc(f) + '</li>'; }).join('');
      note.innerHTML = s.note ? '<b>Look:</b> ' + esc(s.note) : at === T.length - 1 ? '' : 'Paused on line ' + s.line + '.';
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.n) { var n = +b.dataset.n; bp[n] = !bp[n]; draw(); return; }
      if (b.dataset.a === 'restart') at = 0;
      else if (b.dataset.a === 'over') at = Math.min(T.length - 1, at + 1);
      else if (b.dataset.a === 'cont') { var j = at + 1; while (j < T.length - 1 && !bp[T[j].line]) j++; at = Math.min(j, T.length - 1); }
      draw();
    });
    draw();
  });

  // ---- config layering
  var KEYS = ['port', 'logLevel', 'debug', 'databaseUrl'];
  var LAYERS = [
    { id: 'def', name: 'Built-in defaults', where: 'in the code', vals: { port: '3000', logLevel: 'info', debug: 'false', databaseUrl: '' } },
    { id: 'file', name: 'Config file', where: 'config/default.json', vals: { port: '4000', logLevel: 'info', debug: '', databaseUrl: '' } },
    { id: 'env', name: 'Environment variables', where: '.env or the platform', vals: { port: '', logLevel: 'debug', debug: '', databaseUrl: 'postgres://localhost/shop' } },
    { id: 'flag', name: 'Command-line flags', where: 'npm start -- --port 5000', vals: { port: '5000', logLevel: '', debug: '', databaseUrl: '' } }
  ];
  add('configfiles', 'fw-config-layers', 'Which setting wins?', 'How it works', function (host) {
    var on = { def: true, file: true, env: true, flag: true };
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<p class="muted">Each layer can set a value; a later layer wins when it sets one. Edit any cell or switch a layer off.</p><div class="fw-scroll"><table><thead><tr><th>Layer (lowest first)</th>' + KEYS.map(function (k) { return '<th><code>' + k + '</code></th>'; }).join('') + '</tr></thead><tbody></tbody><tfoot></tfoot></table></div>';
    var tb = w.querySelector('tbody'), tf = w.querySelector('tfoot');
    tb.innerHTML = LAYERS.map(function (L) {
      return '<tr data-l="' + L.id + '"><td><label><input type="checkbox" checked data-on="' + L.id + '"> <b>' + L.name + '</b></label><br><small class="muted">' + esc(L.where) + '</small></td>' +
        KEYS.map(function (k) { return '<td><input type="text" size="10" data-k="' + k + '" value="' + esc(L.vals[k]) + '" placeholder="(not set)"></td>'; }).join('') + '</tr>';
    }).join('');
    function draw() {
      var cells = KEYS.map(function (k) {
        var v = '', from = 'nobody';
        LAYERS.forEach(function (L) { if (!on[L.id]) return; var inp = tb.querySelector('tr[data-l=' + L.id + '] input[data-k=' + k + ']'); if (inp.value !== '') { v = inp.value; from = L.name; } });
        tb.querySelectorAll('input[data-k=' + k + ']').forEach(function (inp) { inp.classList.toggle('win', inp.closest('tr').querySelector('input[data-on]').checked && inp.value === v && v !== '' && from === LAYERS.filter(function (L) { return L.id === inp.closest('tr').dataset.l; })[0].name); });
        return '<td>' + (v === '' ? '<span class="pill no">missing</span>' : '<span class="pill ok">' + esc(v) + '</span>') + '<br><small class="muted">from ' + esc(from) + '</small></td>';
      });
      tf.innerHTML = '<tr><th>Final value</th>' + cells.join('') + '</tr>';
    }
    w.addEventListener('input', function (e) { if (e.target.dataset.on) on[e.target.dataset.on] = e.target.checked; draw(); });
    draw();
  });
})();

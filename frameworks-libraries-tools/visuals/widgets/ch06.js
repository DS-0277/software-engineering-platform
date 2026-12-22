// Chapter 6 · widgets: a live mini linter, formatter diff noise, and fixing type errors one by one
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- a mini linter (line-based approximations of real rules)
  var RULES = [
    { id: 'eqeqeq', desc: 'Require === and !==', check: function (line) { var l = line.split('//')[0]; return /[^=!<>]==[^=]|!=[^=]/.test(l) ? "Expected '===' and instead saw '=='" : null; } },
    { id: 'no-console', desc: 'Disallow console.log', check: function (line) { return /console\.log\(/.test(line) ? 'Unexpected console statement.' : null; } },
    { id: 'no-var', desc: 'Require let or const', check: function (line) { return /(^|\s)var\s/.test(line) ? 'Unexpected var, use let or const instead.' : null; } },
    { id: 'no-debugger', desc: 'Disallow debugger', check: function (line) { return /\bdebugger\b/.test(line) ? "Unexpected 'debugger' statement." : null; } },
    { id: 'no-unused-vars', desc: 'Disallow unused variables', whole: true }
  ];
  var START = "function applyCoupon(cart, code) {\n  var discount = 0;\n  const unused = 42;\n  if (code == 'SAVE10') {\n    discount = 0.1;\n  }\n  console.log('coupon', code);\n  debugger;\n  return cart.total * (1 - discount);\n}";
  add('linters', 'fw-lint', 'A linter, live', 'How it works', function (host) {
    var on = { eqeqeq: true, 'no-console': true, 'no-var': true, 'no-debugger': true, 'no-unused-vars': true };
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row fw-rules"></div><div class="fw-eco"><textarea rows="11" spellcheck="false" aria-label="Code to lint"></textarea><div><h5 class="fw-h5">Problems</h5><ul class="fw-problems"></ul></div></div>';
    var ta = w.querySelector('textarea'), ul = w.querySelector('.fw-problems'), rb = w.querySelector('.fw-rules');
    ta.value = START;
    RULES.forEach(function (r) { var l = document.createElement('label'); l.innerHTML = '<input type="checkbox" checked data-r="' + r.id + '"> <code>' + r.id + '</code>'; l.title = r.desc; rb.appendChild(l); });
    function lint() {
      var lines = ta.value.split('\n'), out = [];
      RULES.forEach(function (r) {
        if (!on[r.id]) return;
        if (r.whole) {
          lines.forEach(function (line, i) { var m = line.match(/(?:const|let|var)\s+(\w+)/); if (!m) return; var re = new RegExp('\\b' + m[1] + '\\b', 'g'); var count = (ta.value.match(re) || []).length; if (count < 2) out.push({ line: i + 1, rule: r.id, msg: "'" + m[1] + "' is assigned a value but never used." }); });
        } else lines.forEach(function (line, i) { var msg = r.check(line); if (msg) out.push({ line: i + 1, rule: r.id, msg: msg }); });
      });
      out.sort(function (a, b) { return a.line - b.line; });
      ul.innerHTML = out.length ? out.map(function (p) { return '<li><span class="pill no">' + p.line + '</span> ' + esc(p.msg) + ' <small class="muted">' + p.rule + '</small></li>'; }).join('') : '<li><span class="pill ok">0 problems</span> Clean.</li>';
    }
    rb.addEventListener('change', function (e) { on[e.target.dataset.r] = e.target.checked; lint(); });
    ta.addEventListener('input', lint); lint();
  });

  // ---- formatter diff noise
  var DIFF_NO = [
    ['-', 'export function total(items){'], ['+', 'export function total( items ) {'],
    ['-', '    return items.reduce((s,i)=>s+i.price*i.qty,0)'], ['+', '  return items.reduce((s, i) => s + i.price * i.qty * (1 - i.discount), 0);'],
    ['-', '}'], ['+', '}'],
    ['-', "const label = \"Total\""], ['+', "const label = 'Total';"],
    ['-', 'const opts = {a:1,b:2}'], ['+', 'const opts = { a: 1, b: 2 }']
  ];
  var DIFF_YES = [
    [' ', 'export function total(items) {'],
    ['-', '  return items.reduce((s, i) => s + i.price * i.qty, 0);'], ['+', '  return items.reduce((s, i) => s + i.price * i.qty * (1 - i.discount), 0);'],
    [' ', '}'], [' ', "const label = 'Total';"], [' ', 'const opts = { a: 1, b: 2 };']
  ];
  add('formatters', 'fw-format-diff', 'The same pull request, with and without a formatter', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row"><label><input type="checkbox" data-f> Team uses a shared formatter (format on save + CI check)</label></div><pre class="fw-code fw-diff"></pre><p class="fw-dbg-note"></p>';
    var pre = w.querySelector('pre'), note = w.querySelector('.fw-dbg-note'), cb = w.querySelector('[data-f]');
    function draw() {
      var d = cb.checked ? DIFF_YES : DIFF_NO;
      pre.innerHTML = d.map(function (l) { return '<span class="d' + (l[0] === '+' ? 'a' : l[0] === '-' ? 'r' : 'c') + '">' + esc(l[0] + ' ' + l[1]) + '</span>'; }).join('\n');
      var changed = d.filter(function (l) { return l[0] !== ' '; }).length;
      note.innerHTML = cb.checked ? '<b>' + changed + ' changed lines</b>: exactly the one real change (the discount). The reviewer sees the logic at once.' : '<b>' + changed + ' changed lines</b> for one real change. Indentation, quotes, spaces and semicolons all moved because two editors disagreed. Can you spot the actual fix?';
    }
    cb.addEventListener('change', draw); draw();
  });

  // ---- type errors, fixed one by one
  var TCODE = [
    { t: 'type Item = { price: number; qty: number };' },
    { t: 'function total(items: Item[]): number {' },
    { t: '  return items.reduce((s, i) => s + i.price * i.qty, 0);' },
    { t: '}' },
    { t: '' },
    { t: "const cart = [{ price: '12', qty: 1 }];", e: 'a', fix: 'const cart = [{ price: 12, qty: 1 }];' },
    { t: 'console.log(total(cart));' },
    { t: '' },
    { t: 'const user = users.find((u) => u.id === 7);' },
    { t: 'console.log(user.name.toUpperCase());', e: 'b', fix: "console.log(user?.name.toUpperCase() ?? 'guest');" },
    { t: '' },
    { t: 'function greet(name) {', e: 'c', fix: 'function greet(name: string) {' },
    { t: "  return 'Hi ' + name;" },
    { t: '}' }
  ];
  var TERR = {
    a: { line: 7, code: 'TS2345', msg: "Argument of type '{ price: string; qty: number; }[]' is not assignable to parameter of type 'Item[]'. Type 'string' is not assignable to type 'number'." },
    b: { line: 10, code: 'TS18048', msg: "'user' is possibly 'undefined'." },
    c: { line: 12, code: 'TS7006', msg: "Parameter 'name' implicitly has an 'any' type. (strict)" }
  };
  add('typecheck', 'fw-typecheck', 'npx tsc --noEmit, then fix', 'How it works', function (host) {
    var fixed = {};
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="fw-eco"><pre class="fw-code"></pre><div><h5 class="fw-h5">$ npx tsc --noEmit</h5><ul class="fw-problems"></ul><div class="row"><button type="button" data-reset>Start over</button></div></div></div>';
    var pre = w.querySelector('pre'), ul = w.querySelector('.fw-problems');
    function draw() {
      pre.innerHTML = TCODE.map(function (l, i) { var bad = l.e && !fixed[l.e]; return '<span class="' + (bad ? 'dr' : l.e ? 'da' : 'dc') + '">' + String(i + 1).padStart(2, ' ') + '  ' + esc(l.e && fixed[l.e] ? l.fix : l.t) + '</span>'; }).join('\n');
      var left = Object.keys(TERR).filter(function (k) { return !fixed[k]; });
      ul.innerHTML = left.length ? left.map(function (k) { var e = TERR[k]; return '<li><span class="pill no">src/cart.ts:' + e.line + '</span> <small class="muted">' + e.code + '</small><br>' + esc(e.msg) + '<br><button type="button" data-fix="' + k + '">Apply the fix</button></li>'; }).join('') + '<li class="muted">Found ' + left.length + ' error' + (left.length > 1 ? 's' : '') + '.</li>' : '<li><span class="pill ok">0 errors</span> The checker is happy. Note: it never ran the code, it only reasoned about types.</li>';
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.fix) fixed[b.dataset.fix] = true; if (b.hasAttribute('data-reset')) fixed = {}; draw(); });
    draw();
  });
})();

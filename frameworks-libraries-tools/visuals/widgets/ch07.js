// Chapter 7 · widgets: matcher playground, query robustness, coverage map
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- matcher playground
  var CASES = [
    { code: 'expect(cart.count()).toBe(3)', actual: 3, pass: true, msg: '' },
    { code: "expect(getUser()).toBe({ id: 1, name: 'Ana' })", pass: false, msg: "AssertionError: expected { id: 1, name: 'Ana' } to be { id: 1, name: 'Ana' } // Object.is equality\n\nIf it should pass with deep equality, replace \"toBe\" with \"toStrictEqual\"", better: 'toEqual' },
    { code: "expect(getUser()).toEqual({ id: 1, name: 'Ana' })", pass: true, msg: '' },
    { code: "expect(getUser()).toEqual({ id: 1, name: 'Anna' })", pass: false, msg: "AssertionError: expected { id: 1, name: 'Ana' } to deeply equal { id: 1, name: 'Anna' }\n\n  {\n    \"id\": 1,\n-   \"name\": \"Anna\",\n+   \"name\": \"Ana\",\n  }" },
    { code: 'expect(0.1 + 0.2).toBe(0.3)', pass: false, msg: 'AssertionError: expected 0.30000000000000004 to be 0.3 // Object.is equality', better: 'toBeCloseTo' },
    { code: 'expect(0.1 + 0.2).toBeCloseTo(0.3)', pass: true, msg: '' },
    { code: "expect(parsePrice('abc')).toThrow()", pass: false, msg: "Error: 'abc' is not a number\n ❯ parsePrice src/money.ts:4:11\n\n(The error was thrown while evaluating the argument, before expect could catch it.)", better: 'wrap in () =>' },
    { code: "expect(() => parsePrice('abc')).toThrow(/not a number/)", pass: true, msg: '' },
    { code: "expect(fetchUser(9)).resolves.toEqual({ id: 9 })   // no await", pass: true, msg: '(passes, but the check never ran: the test ended before the promise settled)', warn: true },
    { code: "await expect(fetchUser(9)).rejects.toThrow('404')", pass: true, msg: '' }
  ];
  add('assertions', 'fw-assert', 'Run a matcher, read the message', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<p class="muted"><code>getUser()</code> returns <code>{ id: 1, name: \'Ana\' }</code>; <code>parsePrice(\'abc\')</code> throws; <code>fetchUser(9)</code> rejects with a 404. Pick an assertion.</p><div class="fw-asserts"></div><pre class="fw-code"></pre>';
    var list = w.querySelector('.fw-asserts'), pre = w.querySelector('pre');
    CASES.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.innerHTML = '<code></code>'; b.querySelector('code').textContent = c.code; list.appendChild(b); });
    function show(i) {
      var c = CASES[i];
      list.querySelectorAll('button').forEach(function (b) { b.classList.toggle('primary', +b.dataset.i === i); });
      pre.innerHTML = (c.warn ? '<span class="dr">⚠ PASS (but meaningless)</span>' : c.pass ? '<span class="da">✓ PASS</span>' : '<span class="dr">× FAIL</span>') + (c.msg ? '\n\n' + esc(c.msg) : '') + (c.better ? '\n\n<span class="da">Fix: ' + esc(c.better) + '</span>' : '');
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    show(1);
  });

  // ---- query robustness
  var QUERIES = [
    { q: "screen.getByRole('button', { name: 'Add to cart' })", find: function (v) { return v.text === 'Add to cart'; }, why: 'Finds it the way a user or screen reader does.' },
    { q: "screen.getByText('Add to cart')", find: function (v) { return v.text === 'Add to cart'; }, why: 'Good, but would also match a heading with the same words.' },
    { q: "screen.getByTestId('add-btn')", find: function (v) { return v.testid; }, why: 'Survives text and styling, but users never see test IDs, and it says nothing about accessibility.' },
    { q: "container.querySelector('.btn.btn-primary')", find: function (v) { return v.cls === 'btn btn-primary'; }, why: 'Tied to CSS classes that designers change all the time.' },
    { q: "container.querySelector('div > div:nth-child(2) > button')", find: function (v) { return v.nested; }, why: 'Tied to the exact DOM structure: any wrapper breaks it.' }
  ];
  var VERSIONS = [
    { label: 'Original markup', html: '<div><div>Mug · €12</div><div><button class="btn btn-primary" data-testid="add-btn">Add to cart</button></div></div>', text: 'Add to cart', cls: 'btn btn-primary', nested: true, testid: true },
    { label: 'Designer switches to Tailwind classes', html: '<div><div>Mug · €12</div><div><button class="rounded bg-teal-700 px-4" data-testid="add-btn">Add to cart</button></div></div>', text: 'Add to cart', cls: 'rounded bg-teal-700 px-4', nested: true, testid: true },
    { label: 'A tooltip wrapper is added', html: '<div><div>Mug · €12</div><div><span class="tooltip"><button class="btn btn-primary">Add to cart</button></span></div></div>', text: 'Add to cart', cls: 'btn btn-primary', nested: false, testid: false },
    { label: 'Copy changes to "Add to bag"', html: '<div><div>Mug · €12</div><div><button class="btn btn-primary" data-testid="add-btn">Add to bag</button></div></div>', text: 'Add to bag', cls: 'btn btn-primary', nested: true, testid: true }
  ];
  add('componenttests', 'fw-queries', 'Which queries survive a redesign?', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row"><label>Markup change <select></select></label></div><pre class="fw-code" style="white-space:pre-wrap;min-height:0"></pre><table><tbody></tbody></table><p class="muted">When the visible text changes, the role query should fail: the user-facing behaviour changed, so updating the test is correct.</p>';
    var sel = w.querySelector('select'), pre = w.querySelector('pre'), tb = w.querySelector('tbody');
    VERSIONS.forEach(function (v, i) { var o = document.createElement('option'); o.value = i; o.textContent = v.label; sel.appendChild(o); });
    function draw() {
      var v = VERSIONS[+sel.value]; pre.textContent = v.html.replace(/<div><div>/, '<div>\n  <div>').replace(/<\/div><div>/, '</div>\n  <div>\n    ').replace(/<\/div><\/div>$/, '\n  </div>\n</div>');
      tb.innerHTML = QUERIES.map(function (q) { var ok = q.find(v); return '<tr><td><code>' + esc(q.q) + '</code><br><small class="muted">' + esc(q.why) + '</small></td><td><span class="pill ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'found' : 'broken') + '</span></td></tr>'; }).join('');
    }
    sel.addEventListener('change', draw); draw();
  });

  // ---- coverage map
  var SRC = [
    { t: 'export function shipping(total, country, express) {', exe: false },
    { t: '  if (total >= 50 && !express) return 0;', exe: true, br: ['free', 'paid'] },
    { t: "  const base = country === 'IS' ? 15 : 5;", exe: true, br: ['iceland', 'other'] },
    { t: '  if (express) {', exe: true, br: ['express', 'standard'] },
    { t: '    return base + 10;', exe: true },
    { t: '  }', exe: false },
    { t: '  return base;', exe: true },
    { t: '}', exe: false }
  ];
  var TESTS = [
    { id: 'a', label: "shipping(60, 'FR', false) → 0", lines: [1], br: ['free'] },
    { id: 'b', label: "shipping(20, 'FR', false) → 5", lines: [1, 2, 3, 6], br: ['paid', 'other', 'standard'] },
    { id: 'c', label: "shipping(20, 'IS', true) → 25", lines: [1, 2, 3, 4], br: ['paid', 'iceland', 'express'] }
  ];
  add('coverage', 'fw-coverage', 'Turn tests on and watch coverage', 'How it works', function (host) {
    var on = { a: true, b: true, c: false };
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="fw-checks"></div><pre class="fw-code" style="overflow-x:auto"></pre><div class="fw-covstats"></div>';
    var box = w.querySelector('.fw-checks'), pre = w.querySelector('pre'), stats = w.querySelector('.fw-covstats');
    TESTS.forEach(function (t) { var l = document.createElement('label'); l.innerHTML = '<input type="checkbox" data-t="' + t.id + '"' + (on[t.id] ? ' checked' : '') + '> <code></code>'; l.querySelector('code').textContent = t.label; box.appendChild(l); });
    function draw() {
      var hitL = {}, hitB = {};
      TESTS.forEach(function (t) { if (!on[t.id]) return; t.lines.forEach(function (l) { hitL[l] = 1; }); t.br.forEach(function (b) { hitB[b] = 1; }); });
      var exe = 0, cov = 0, allB = 0, covB = 0;
      pre.innerHTML = SRC.map(function (l, i) {
        var cls = 'dc'; if (l.exe) { exe++; if (hitL[i]) { cov++; cls = 'da'; } else cls = 'dr'; }
        var tag = ''; if (l.br) { var miss = l.br.filter(function (b) { allB++; if (hitB[b]) covB++; return !hitB[b]; }); if (miss.length && hitL[i]) { tag = '  ◐ branch not taken: ' + miss.join(', '); cls = 'dm'; } }
        return '<span class="' + cls + '">' + String(i + 1).padStart(2, ' ') + '  ' + esc(l.t) + esc(tag) + '</span>';
      }).join('\n');
      var lp = exe ? Math.round(cov / exe * 100) : 100, bp = allB ? Math.round(covB / allB * 100) : 100;
      stats.innerHTML = '<div class="row"><span class="pill ' + (lp === 100 ? 'ok' : 'meh') + '">Lines ' + lp + '%</span><span class="pill ' + (bp === 100 ? 'ok' : 'meh') + '">Branches ' + bp + '%</span></div><p class="muted">' +
        (lp === 100 && bp < 100 ? 'Every line ran, yet some decisions were never tested. This is why branch coverage is the more honest number.' : lp < 100 ? 'Red lines never ran in any test.' : 'Everything ran. Coverage still cannot tell you whether the tests assert the right results.') + '</p>';
    }
    box.addEventListener('change', function (e) { on[e.target.dataset.t] = e.target.checked; draw(); });
    draw();
  });
})();

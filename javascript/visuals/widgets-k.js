/* Interactive widgets, part K: chapter 11, testing and tooling */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 11.1 mutation testing: do your test cases catch broken versions? ---- */
  reg('mutation-tester', function (host) {
    var real = function (s) { return s >= 90 ? 'A' : s >= 75 ? 'B' : s >= 50 ? 'C' : 'F'; };
    var mutants = [
      { name: 's >= 90 became s > 90', fn: function (s) { return s > 90 ? 'A' : s >= 75 ? 'B' : s >= 50 ? 'C' : 'F'; } },
      { name: 's >= 75 became s >= 70', fn: function (s) { return s >= 90 ? 'A' : s >= 70 ? 'B' : s >= 50 ? 'C' : 'F'; } },
      { name: '"C" and "F" swapped', fn: function (s) { return s >= 90 ? 'A' : s >= 75 ? 'B' : s >= 50 ? 'F' : 'C'; } },
      { name: 's >= 50 became s > 50', fn: function (s) { return s >= 90 ? 'A' : s >= 75 ? 'B' : s > 50 ? 'C' : 'F'; } }
    ];
    var pool = [95, 90, 89, 80, 75, 72, 60, 50, 49, 10];
    var chosen = { 95: true, 60: true, 10: true };
    var cases = el('div', { class: 'w-row', style: 'gap:6px' });
    var out = el('div');
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      cases.innerHTML = '';
      cases.appendChild(el('span', { class: 'w-label', text: 'Your test cases:' }));
      pool.forEach(function (n) {
        cases.appendChild(el('span', { class: 'w-chip' + (chosen[n] ? ' on' : ''), text: 'grade(' + n + ') = ' + real(n), onclick: function () { chosen[n] = !chosen[n]; draw(); } }));
      });
      var picked = pool.filter(function (n) { return chosen[n]; });
      out.innerHTML = '';
      var killed = 0;
      mutants.forEach(function (m) {
        var catcher = picked.filter(function (n) { return m.fn(n) !== real(n); })[0];
        if (catcher !== undefined) killed++;
        out.appendChild(el('div', { class: 'w-row', style: 'gap:8px;margin:3px 0' }, [
          el('span', { class: 'w-chip small', style: 'min-width:80px;text-align:center;background:' + (catcher !== undefined ? '#e4f6ee' : '#fde2df'), text: catcher !== undefined ? 'caught ✓' : 'survived ✗' }),
          el('code', { text: m.name }),
          el('span', { class: 'w-label', text: catcher !== undefined ? '(by grade(' + catcher + '))' : '' })
        ]));
      });
      msg.className = 'w-msg ' + (killed === mutants.length ? 'ok' : 'bad');
      msg.textContent = killed === mutants.length ? 'All 4 broken versions are caught with ' + picked.length + ' cases. Notice which cases did the work: the boundaries.' : killed + ' of 4 broken versions caught. A bug that survives your tests would reach users. Add cases at the boundaries.';
    }
    host.appendChild(el('pre', { class: 'w-code', text: 'const grade = (s) => s >= 90 ? "A" : s >= 75 ? "B" : s >= 50 ? "C" : "F";' }));
    host.appendChild(cases);
    host.appendChild(el('div', { class: 'w-label', text: 'Four broken copies of grade (mutants):' }));
    host.appendChild(out);
    host.appendChild(msg);
    draw();
  });

  /* ---- 11.2 one TDD cycle, red → green → refactor ---- */
  reg('tdd-cycle', function (host) {
    var steps = [
      { phase: 'red', title: 'RED: write a test for behavior that does not exist yet', test: 'expect(slugify("Hello World")).toBe("hello-world");', code: 'function slugify(text) {\n  // nothing yet\n}', result: '✗ expected "hello-world" but got undefined' },
      { phase: 'green', title: 'GREEN: the simplest code that passes', code: 'function slugify(text) {\n  return text.toLowerCase().replace(" ", "-");\n}', test: 'expect(slugify("Hello World")).toBe("hello-world");', result: '✓ 1 passed' },
      { phase: 'red', title: 'RED: the next test finds a gap', test: 'expect(slugify("  Learn   JavaScript now ")).toBe("learn-javascript-now");', code: 'function slugify(text) {\n  return text.toLowerCase().replace(" ", "-");\n}', result: '✗ expected "learn-javascript-now" but got "- learn   javascript now "' },
      { phase: 'green', title: 'GREEN: handle spaces properly', test: 'expect(slugify("  Learn   JavaScript now ")).toBe("learn-javascript-now");', code: 'function slugify(text) {\n  return text.trim().toLowerCase().split(/\\s+/).join("-");\n}', result: '✓ 2 passed' },
      { phase: 'refactor', title: 'REFACTOR: clearer code, tests stay green', test: '(both tests)', code: 'const WHITESPACE = /\\s+/g;\n\nfunction slugify(text) {\n  return text.trim().toLowerCase().replace(WHITESPACE, "-");\n}', result: '✓ 2 passed' }
    ];
    var colors = { red: '#c0352b', green: '#0f7b55', refactor: '#4f46e5' };
    var at = 0;
    var ring = el('div', { class: 'w-row', style: 'gap:6px' });
    var title = el('div', { class: 'w-label', style: 'font-weight:700' });
    var test = el('pre', { class: 'w-code' });
    var code = el('pre', { class: 'w-code' });
    var result = el('div', { class: 'w-out' });
    function draw() {
      var s = steps[at];
      ring.innerHTML = '';
      ['red', 'green', 'refactor'].forEach(function (p) {
        ring.appendChild(el('span', { class: 'w-chip', style: 'border-color:' + colors[p] + ';' + (p === s.phase ? 'background:' + colors[p] + ';color:#fff' : 'color:' + colors[p]), text: p.toUpperCase() }));
        if (p !== 'refactor') ring.appendChild(el('span', { text: '→' }));
      });
      ring.appendChild(el('span', { text: '↺' }));
      title.textContent = s.title + '  (' + (at + 1) + '/' + steps.length + ')';
      title.style.color = colors[s.phase];
      test.textContent = '// test\n' + s.test;
      code.textContent = '// code\n' + s.code;
      result.textContent = s.result;
      result.className = 'w-out' + (s.result[0] === '✗' ? ' err' : '');
    }
    host.appendChild(el('div', { class: 'w-row' }, [btn('◀ Back', function () { if (at > 0) { at--; draw(); } }), btn('Next ▶', function () { if (at < steps.length - 1) { at++; draw(); } }, true)]));
    host.appendChild(ring);
    host.appendChild(title);
    host.appendChild(test);
    host.appendChild(code);
    host.appendChild(result);
    draw();
  });

  /* ---- 11.3 semver: which versions does a range allow? ---- */
  reg('semver-range', function (host) {
    var versions = ['1.4.2', '1.5.0', '1.5.3', '1.5.9', '1.6.0', '1.9.4', '2.0.0', '2.1.0'];
    var input = el('input', { class: 'w-input', value: '^1.5.3', style: 'min-width:120px;max-width:160px', 'aria-label': 'range' });
    var row = el('div', { class: 'w-row', style: 'gap:6px' });
    var msg = el('div', { class: 'w-msg' });
    function parse(v) { return v.split('.').map(Number); }
    function ok(v, range) {
      var op = range[0] === '^' || range[0] === '~' ? range[0] : '';
      var r = parse(range.slice(op.length)), x = parse(v);
      if (r.length !== 3 || r.some(isNaN)) return null;
      var notOlder = x[0] > r[0] || (x[0] === r[0] && (x[1] > r[1] || (x[1] === r[1] && x[2] >= r[2])));
      if (op === '^') return x[0] === r[0] && notOlder;
      if (op === '~') return x[0] === r[0] && x[1] === r[1] && x[2] >= r[2];
      return x.join('.') === r.join('.');
    }
    function draw() {
      var range = input.value.trim();
      row.innerHTML = '';
      var allowed = [];
      versions.forEach(function (v) {
        var res = ok(v, range);
        if (res) allowed.push(v);
        row.appendChild(el('span', { class: 'w-cell' + (res ? ' ok' : ' dim'), style: 'min-width:64px;font-size:14px', text: v }));
      });
      if (ok('1.0.0', range) === null) { msg.className = 'w-msg bad'; msg.textContent = 'Type a range like 1.5.3, ~1.5.3 or ^1.5.3.'; return; }
      msg.className = 'w-msg';
      msg.textContent = allowed.length ? 'npm install would pick the newest allowed: ' + allowed[allowed.length - 1] + '. The lockfile then pins that exact version.' : 'No published version fits this range: npm install would fail.';
    }
    input.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('span', { class: 'w-label', text: 'Range:' }), input,
      btn('^1.5.3', function () { input.value = '^1.5.3'; draw(); }),
      btn('~1.5.3', function () { input.value = '~1.5.3'; draw(); }),
      btn('1.5.3', function () { input.value = '1.5.3'; draw(); }),
      btn('^2.0.0', function () { input.value = '^2.0.0'; draw(); })
    ]));
    host.appendChild(el('div', { class: 'w-label', text: 'Published versions of a package:' }));
    host.appendChild(row);
    host.appendChild(msg);
    draw();
  });
})();

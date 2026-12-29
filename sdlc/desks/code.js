/*
 * code.js: a small JavaScript workbench: one or more files, a run button, tests and checks.
 *
 *   spec: { kind: 'code', files: { 'price.js': text, 'price.test.js': text }, lock: ['price.js'] files that can only be read, h: lines }
 *     All files share one page: a function from the first file can be used in the second. Ready to use: test(name, fn), expect(x).toBe / toEqual / toThrow / toContain / toBeCloseTo / toBeGreaterThan / toBeTruthy / not, console.log
 *   checks (goals with js, in the sources: @check text, then statements that return true): they run after the files and may use everything in them, and
 *     T (list of tests: { name, ok, err }), logs, src('price.js'), swap('price.js', 'old text', 'new text') -> the tests again with changed code, same(a, b), throws(fn)
 *   solution: === name of the file, then its whole new text
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js');
  // runs in a worker in the page, and directly in Node. It must not use anything from outside.
  function codeRun(p) {
    function show(v) { if (typeof v === 'string') return v; if (v instanceof Error) return v.name + ': ' + v.message; if (typeof v === 'function') return '[function ' + (v.name || '') + ']'; try { var s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch (e) { return String(v); } }
    function same(a, b) { if (Object.is(a, b)) return true; if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false; var x = Object.keys(a), y = Object.keys(b); return x.length === y.length && x.every(function (k) { return same(a[k], b[k]); }); }
    function throws(f) { try { f(); return false; } catch (e) { return e || true; } }
    function run(files, extra) {
      var logs = [], T = [], out = { logs: logs, T: T };
      function log() { if (logs.length < 200) logs.push([].map.call(arguments, show).join(' ')); }
      function test(name, fn) { try { fn(); T.push({ name: name, ok: true }); } catch (e) { T.push({ name: name, ok: false, err: e && e.message ? e.message : String(e) }); } }
      function expect(x) { function make(no) { function must(ok, text) { if (ok === no) throw Error('expected ' + show(x) + (no ? ' not' : '') + ' ' + text); } return { toBe: function (y) { must(Object.is(x, y), 'to be ' + show(y)); }, toEqual: function (y) { must(same(x, y), 'to equal ' + show(y)); }, toBeCloseTo: function (y) { must(Math.abs(x - y) < 0.005, 'to be close to ' + show(y)); }, toBeGreaterThan: function (y) { must(x > y, 'to be greater than ' + show(y)); }, toBeLessThan: function (y) { must(x < y, 'to be less than ' + show(y)); }, toContain: function (y) { must(x.indexOf(y) >= 0, 'to contain ' + show(y)); }, toHaveLength: function (y) { must(x.length === y, 'to have the length ' + y); }, toBeTruthy: function () { must(!!x, 'to be truthy'); }, toBeNull: function () { must(x === null, 'to be null'); }, toThrow: function (y) { var e = throws(x); must(!!e && (!y || String(e.message).indexOf(y) >= 0), 'to throw an error' + (y ? ' with "' + y + '"' : '')); } }; } var r = make(false); r.not = make(true); return r; }
      try { out.value = new Function('console', 'test', 'it', 'describe', 'expect', 'T', 'logs', 'src', 'swap', 'same', 'throws', '"use strict";\n' + files.map(function (f) { return f[1]; }).join('\n;\n') + '\n;' + (extra || ''))({ log: log, error: log, warn: log, info: log }, test, test, function (n, f) { f(); }, expect, T, logs, function (n) { return files.filter(function (f) { return f[0] === n; })[0][1]; }, function (n, a, b) { var hit = false, F = files.map(function (f) { if (f[0] !== n) return f; hit = f[1].indexOf(a) >= 0; return [f[0], f[1].split(a).join(b)]; }); if (!hit) return []; var r = run(F); return r.err ? [{ name: 'start', ok: false, err: r.err }] : r.T; }, same, throws); } catch (e) { out.err = (e && e.name ? e.name + ': ' + e.message : String(e)); }
      return out;
    }
    var first = run(p.files), checks = p.checks.map(function (c) { if (first.err) return { ok: false, err: first.err }; var r = run(p.files, c); return { ok: r.value === true, err: r.err }; });
    return { logs: first.logs, T: first.T, err: first.err, checks: checks };
  }
  var TIME = 2500, busy = null;
  function inWorker(p, done) {
    if (busy) { busy.end(); busy = null; }
    var url = URL.createObjectURL(new Blob(['var f = ' + codeRun.toString() + ';\nonmessage = function (e) { var r; try { r = f(e.data); } catch (x) { r = { logs: [], T: [], err: String(x), checks: [] }; } postMessage(r); };'], { type: 'text/javascript' })), w = new Worker(url), over = false;
    function end() { if (over) return; over = true; clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); }
    var t = setTimeout(function () { end(); done({ logs: [], T: [], err: 'Stopped after ' + TIME / 1000 + ' seconds. Is there a loop that never ends?', checks: [] }); }, TIME); w.onmessage = function (e) { end(); done(e.data); }; w.postMessage(p); busy = { end: end };
  }
  function State(spec) { var s = this; this.spec = spec; this.files = {}; Object.keys(spec.files).forEach(function (k) { s.files[k] = spec.files[k].replace(/\s+$/, '') + '\n'; }); this.res = null; this.checks = (spec.goals || []).filter(function (g) { return g.js; }); this.checks.forEach(function (g, i) { g.f = function (st) { return !!(st.res && st.res.checks[i] && st.res.checks[i].ok); }; if (root.document && root.document.createElement) g.keep = true; }); if (!this.page()) this.run(); }
  State.prototype.page = function () { return typeof Worker !== 'undefined' && root.document && root.document.createElement; };
  State.prototype.run = function (after) { var s = this, p = { files: Object.keys(this.files).map(function (k) { return [k, s.files[k]]; }), checks: this.checks.map(function (g) { return g.js; }) }; function done(r) { s.res = r; s.why = r.checks.map(function (c) { return c.err; }); if (s.on) s.on(); if (after) after(); } if (this.page()) inWorker(p, done); else done(codeRun(p)); return this; };
  State.prototype.play = function (text) { var s = this, cur = null, T = {}; String(text).split('\n').forEach(function (l) { var m = /^=== (.+)$/.exec(l); if (m) { cur = m[1].trim(); if (!(cur in s.files)) throw Error('no file ' + cur); T[cur] = []; } else if (cur) T[cur].push(l); }); Object.keys(T).forEach(function (k) { s.files[k] = T[k].join('\n').replace(/\s+$/, '') + '\n'; }); return this.run(this.shown); };
  function view(host, s, spec) {
    var el = D.el, eds = {}, out = el('div', { class: 'cd-out', 'aria-live': 'polite' }), box = el('div', { class: 'cd' }), timer = 0; host.appendChild(box);
    function draw() { var r = s.res; if (!r) return; var kids = []; if (r.err) kids.push(el('div', { class: 'cd-err', text: r.err })); r.T.forEach(function (t) { kids.push(el('div', { class: 'cd-t ' + (t.ok ? 'ok' : 'no') }, [el('b', { text: t.ok ? '✓ ' : '✗ ' }), el('span', { text: t.name + (t.ok ? '' : ': ' + t.err) })])); }); if (r.logs.length) kids.push(el('pre', { text: r.logs.join('\n') })); if (!kids.length) kids.push(el('span', { text: 'It ran without an error and printed nothing.' })); out.replaceChildren.apply(out, kids); }
    s.shown = draw;
    Object.keys(s.files).forEach(function (k) { var lock = (spec.lock || []).indexOf(k) >= 0, h = el('div', { class: 'cd-file' }, [el('div', { class: 'cd-name' }, [el('b', { text: k }), lock ? el('span', { text: 'read only' }) : null])]); box.appendChild(h); var n = s.files[k].split('\n').length; eds[k] = root.createEditor(h, { value: s.files[k], lang: 'js', readOnly: lock, minLines: Math.min(n, 4), maxLines: Math.max(n + 3, 16), label: k, onChange: function (v) { s.files[k] = v; clearTimeout(timer); timer = setTimeout(function () { s.run(draw); }, 700); } }); });
    box.appendChild(el('div', { class: 'cd-bar' }, [D.btn('▶ Run', function () { clearTimeout(timer); s.run(draw); }, { class: 'btn small cd-run' }), el('small', { text: 'Runs by itself when you stop typing.' })])); box.appendChild(out); s.run(draw);
    return { show: function () { Object.keys(eds).forEach(function (k) { eds[k].setValue ? eds[k].setValue(s.files[k]) : (eds[k].value = s.files[k]); }); draw(); } };
  }
  D.codeRun = codeRun;
  D.kind('code', { build: function (spec) { return new State(spec); }, helpers: function (s) { return { tests: s.res ? s.res.T : [], logs: s.res ? s.res.logs : [], src: function (n) { return s.files[n]; } }; }, view: view });
})(typeof window !== 'undefined' ? window : globalThis);

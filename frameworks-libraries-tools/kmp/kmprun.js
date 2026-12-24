/*
 * kmprun.js: a Kotlin editor with two phones next to it, for the shared code of the Kotlin Multiplatform chapter.
 *
 *   exercise kind 'kmp'   { id, kind: 'kmp', title, instructions, starter, solution, tests, hint }
 *                         tests: Kotlin, as in the Kotlin course: test("name") { assertEquals(...) }. They run once for each phone;
 *                         `thisPhone` is "android" or "ios", `output` is what main() printed, `source` is the learner's code,
 *                         allTests() gives the @Test functions that the learner wrote in commonTest.
 *   lesson.shared         live examples: [{ id, title, brief, code, after?, tryit? }], placed by visuals/visuals.js
 *
 * Files of a project: "// === commonMain/Price.kt ===" (commonMain, androidMain, iosMain, commonTest). kmpjoin.js joins them.
 * The compiler is the one of the Kotlin course (../kotlin/), loaded on the first run.
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href, BASE = here.replace(/kmp\/[^\/]*$/, '');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, cls, fn) { var b = el('button', 'btn small' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function joinFiles(parts) { return parts.map(function (p) { return '// === ' + p.name + ' ===\n' + p.text.replace(/\s*$/, '\n'); }).join('\n'); }
  var PHONES = [['android', 'Android'], ['ios', 'iPhone']];

  /* the Kotlin course's runner sets window.runCode; this course keeps its own */
  var engine = null, loading = null;
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = BASE + src; s.onload = ok; s.onerror = function () { no(new Error('Could not load ' + src + '.')); }; document.head.appendChild(s); }); }
  function kotlin() {
    if (engine) return Promise.resolve(engine);
    if (loading) return loading;
    loading = load('../kotlin/ktengine.js').then(function () {
      var run = window.runCode, lang = window.LANG_ENGINE;
      return load('../kotlin/ktrunner.js').then(function () { engine = { run: window.runCode, info: window.LANG_ENGINE }; window.runCode = run; if (lang === undefined) delete window.LANG_ENGINE; else window.LANG_ENGINE = lang; return engine; });
    });
    loading.catch(function () { loading = null; });
    return loading;
  }
  function runFor(code, phone, tests) {
    var b = window.KMPJOIN.join(code, phone, { tests: !!tests });
    if (b.error) return Promise.resolve({ logs: [], results: [], error: b.error });
    return kotlin().then(function (k) { return k.run(b.source, tests || ''); }).then(function (r) {
      if (r.error) r.error = window.KMPJOIN.explain(r.error, b);
      r.logs.forEach(function (l) { l.text = window.KMPJOIN.explain(l.text, b); });
      return r;
    }, function (e) { return { logs: [], results: [], error: e.message }; });
  }

  function workspace(parent, o) {
    var parts = window.KMPJOIN.split(o.value), at = 0, busy = false, editor, buttons = [];
    var root = el('div', 'fl-ws km-ws'), left = el('div', 'fl-left'), right = el('div', 'fl-right km-pair');
    var tabs = el('div', 'rn-tabs'), edWrap = el('div'), bar = el('div', 'toolbar fl-bar'), say = el('div', 'fl-note');
    say.setAttribute('role', 'status'); tabs.setAttribute('role', 'tablist');
    left.appendChild(tabs); left.appendChild(edWrap); left.appendChild(bar); left.appendChild(say); root.appendChild(left); root.appendChild(right); parent.appendChild(root);
    var screens = {};
    PHONES.forEach(function (p) {
      var ph = el('div', 'km-phone km-' + p[0]), head = el('div', 'km-head'), out = el('div', 'km-out', 'Press Run.');
      head.appendChild(el('b', '', p[1])); head.appendChild(el('span', '', p[0] === 'ios' ? 'commonMain + iosMain' : 'commonMain + androidMain'));
      ph.appendChild(head); ph.appendChild(out); right.appendChild(ph); screens[p[0]] = { box: ph, out: out };
    });
    function show(id, r) {
      var s = screens[id]; s.out.innerHTML = ''; s.box.classList.toggle('bad', !!r.error);
      r.logs.forEach(function (l) { s.out.appendChild(el('pre', 'fl-line ' + l.type, l.text)); });
      if (r.error) s.out.appendChild(el('pre', 'fl-line error', r.error));
      if (!s.out.firstChild) s.out.appendChild(el('span', 'km-quiet', 'It ran and printed nothing.'));
    }
    function text() { return joinFiles(parts); }
    function draw() {
      tabs.innerHTML = '';
      parts.forEach(function (p, i) { var b = el('button', (i === at ? 'on ' : '') + 'km-' + p.set, p.name); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === at)); b.addEventListener('click', function () { at = i; editor.setValue(parts[at].text); draw(); }); tabs.appendChild(b); });
    }
    function setCode(code) { parts = window.KMPJOIN.split(code); if (at >= parts.length) at = 0; editor.setValue(parts[at].text); draw(); }
    editor = window.createEditor(edWrap, { value: parts[0].text, lang: 'kotlin', minLines: o.minLines || 10, maxLines: 30, label: 'Shared Kotlin code', onRun: function () { start(); },
      onChange: function (v) { parts[at].text = v; if (o.onChange) o.onChange(text()); } });
    draw();
    function start(tests) {
      if (busy) return Promise.resolve(null);
      busy = true; buttons.forEach(function (b) { b.disabled = true; });
      say.textContent = engine && engine.info.isReady() ? 'Compiling…' : 'Starting the Kotlin compiler. The first run takes about 10 seconds, and longer if it still has to download (35 MB, once).';
      var code = text(), two = window.KMPJOIN.differs(code) || /\bthisPhone\b/.test(tests || ''), got = {};
      PHONES.forEach(function (p) { screens[p[0]].out.innerHTML = ''; screens[p[0]].out.appendChild(el('span', 'km-quiet', '…')); });
      return runFor(code, 'android', tests).then(function (r) { got.android = r; show('android', r); return two ? runFor(code, 'ios', tests) : r; }).then(function (r) {
        got.ios = r; show('ios', r); got.two = two;
        busy = false; buttons.forEach(function (b) { b.disabled = false; }); say.textContent = '';
        if (o.onDone) o.onDone(!!tests, got);
        return got;
      });
    }
    buttons.push(button('▶ Run on both phones', 'run', function () { start(); })); bar.appendChild(buttons[0]);
    return { bar: bar, left: left, start: start, buttons: buttons, setCode: setCode, code: text, clear: function () { PHONES.forEach(function (p) { screens[p[0]].out.innerHTML = 'Press Run.'; screens[p[0]].box.classList.remove('bad'); }); } };
  }

  window.KMP = window.KMP || {};
  window.KMP.demo = function (host, d) {
    var card = el('div', 'fl-demo');
    if (d.brief) { var p = el('p', 'fl-brief'); p.innerHTML = d.brief; card.appendChild(p); }
    host.appendChild(card);
    var ws = workspace(card, { value: d.code });
    ws.bar.appendChild(el('span', 'spacer'));
    ws.bar.appendChild(button('Reset', '', function () { ws.setCode(d.code); ws.clear(); }));
    if (d.tryit) { var t = el('div', 'fl-try'); t.innerHTML = '<b>Try this</b><ul>' + d.tryit.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; card.appendChild(t); }
  };

  window.EXERCISE_KINDS = window.EXERCISE_KINDS || {};
  window.EXERCISE_KINDS.kmp = function (ex, body, ui) {
    var out = el('div', 'fl-checks');
    var ws = workspace(body, { value: ui.draft() != null ? ui.draft() : ex.starter,
      onChange: function (v) { ui.setDraft(v === ex.starter ? null : v); },
      onDone: function (check, got) { if (check) show(got); else out.innerHTML = ''; } });
    var check = button('✓ Check my answer', 'check', function () { out.innerHTML = ''; ws.start(ex.tests); });
    ws.buttons.push(check); ws.bar.appendChild(check); ws.bar.appendChild(el('span', 'spacer')); ws.left.appendChild(out);
    var hint = el('div', 'hint-box'); hint.innerHTML = '<b>Hint:</b> '; hint.appendChild(el('span', '', ex.hint)); hint.hidden = true;
    var sol = el('div', 'solution-box'); sol.hidden = true;
    var hb = button('Hint', '', function () { hint.hidden = !hint.hidden; hb.textContent = hint.hidden ? 'Hint' : 'Hide hint'; });
    var sb = button('Show solution', '', function () {
      if (!sol.hidden) { sol.hidden = true; sb.textContent = 'Show solution'; return; }
      if (!confirm('Peek at the solution? You learn more by trying first (the hint can help).')) return;
      sol.innerHTML = ''; var pre = el('pre'); pre.innerHTML = window.highlightCode(ex.solution, 'kotlin'); sol.appendChild(pre);
      sol.appendChild(button('Copy it into my editor', '', function () { ws.setCode(ex.solution); ui.setDraft(ex.solution); }));
      sol.hidden = false; sb.textContent = 'Hide solution';
    });
    var rb = button('Reset', '', function () { if (ws.code() === ex.starter || confirm('Put the starting code back? Your current code will be replaced.')) { ws.setCode(ex.starter); ui.setDraft(null); ws.clear(); out.innerHTML = ''; } });
    [hb, sb, rb].forEach(function (b) { ws.bar.appendChild(b); });
    body.appendChild(hint); body.appendChild(sol);
    function show(got) {
      out.innerHTML = '';
      var list = el('div', 'checks'), pass = 0, all = 0, broken = got.android.error || got.ios.error;
      (got.two ? PHONES : [['android', '']]).forEach(function (p) {
        got[p[0]].results.forEach(function (c) {
          all++; if (c.pass) pass++;
          var row = el('div', 'check ' + (c.pass ? 'pass' : 'fail')); row.appendChild(el('span', 'ico', c.pass ? '✓' : '✕'));
          var t = el('span', '', (p[1] ? p[1] + ': ' : '') + c.name); if (!c.pass && c.message) t.appendChild(el('span', 'msg', c.message)); row.appendChild(t); list.appendChild(row);
        });
      });
      out.appendChild(list);
      var ok = !broken && all && pass === all;
      var b = el('div', 'banner ' + (ok ? 'ok' : 'no'), ok ? '✓ All ' + all + ' checks passed. Great work!  ' : broken ? 'The build has an error. Read the red message on the phone, fix it, then check again.' : pass + ' of ' + all + ' checks passed. Read the red notes above and try again. You can do it!');
      if (ok) { ui.markDone(); b.appendChild(ui.successLink()); }
      out.appendChild(b);
    }
  };
})();

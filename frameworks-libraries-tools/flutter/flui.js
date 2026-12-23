/*
 * flui.js: the code editor with a phone next to it, used all over the Flutter chapter.
 *
 *   exercise kind 'flutter'   { id, kind: 'flutter', title, instructions, starter, solution, tests, hint, device? }
 *                             tests: Dart, one line per check:  check('name', (tester) async { ... });
 *   lesson.phones             live examples: [{ id, title, brief, code, after?, device?, sizes?, hint? }]
 *                             placed in the lesson by visuals/visuals.js, after the section `after`
 *
 * device: 'phone' (default), 'tablet' or 'desktop'; sizes: true lets the learner switch between them.
 * The picture on a phone that is still off is flutter/shots/<id>.jpg, made by tests/verify-flutter.js.
 */
(function () {
  'use strict';
  var SIZES = { phone: [360, 660, 'Phone'], tablet: [820, 620, 'Tablet'], desktop: [1180, 700, 'Desktop'] };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, cls, fn) { var b = el('button', 'btn small' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; }

  // o: { id, value, reset, device, sizes, minLines, onChange, onRun(kind) } -> workspace
  function workspace(parent, o) {
    var size = o.device || 'phone', off = true, watching = null;
    var root = el('div', 'fl-ws'), left = el('div', 'fl-left'), right = el('div', 'fl-right');
    var bar = el('div', 'toolbar fl-bar'), edWrap = el('div'), log = el('div', 'fl-log');
    var dev = el('div', 'fl-dev'), glass = el('div', 'fl-glass'), cover = el('div', 'fl-cover'), hostEl = el('div', 'fl-host'), note = el('div', 'fl-note');
    note.setAttribute('role', 'status');
    glass.appendChild(hostEl); glass.appendChild(cover); dev.appendChild(glass);
    if (o.sizes) {
      var sw = el('div', 'fl-sizes');
      Object.keys(SIZES).forEach(function (k) { var b = button(SIZES[k][2], '', function () { size = k; fit(); }); b.setAttribute('data-size', k); sw.appendChild(b); });
      right.appendChild(sw);
    }
    right.appendChild(dev); right.appendChild(note);
    left.appendChild(edWrap); left.appendChild(bar); left.appendChild(log);
    root.appendChild(left); root.appendChild(right); parent.appendChild(root);

    function fit() {
      var s = SIZES[size];
      root.className = 'fl-ws fl-' + size + (off ? ' fl-off' : '');
      var room = right.clientWidth || 300, k = Math.min(size === 'phone' ? 0.86 : 1, (room - 22) / s[0]);
      hostEl.style.width = s[0] + 'px'; hostEl.style.height = s[1] + 'px'; hostEl.style.transform = 'scale(' + k + ')';
      glass.style.width = Math.round(s[0] * k) + 'px'; glass.style.height = Math.round(s[1] * k) + 'px';
      right.querySelectorAll('[data-size]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-size') === size); });
    }
    function drawCover(textNow, picture) {
      cover.innerHTML = ''; cover.hidden = false;
      if (picture && o.id) {
        var img = new Image(); img.alt = 'What the app looks like when it runs'; img.className = 'fl-shot';
        img.onerror = function () { img.remove(); }; img.src = 'flutter/shots/' + o.id + '.jpg';
        cover.appendChild(img);
      }
      cover.appendChild(el('span', 'fl-msg', textNow));
    }
    var phone = window.FLUTTER.phone(hostEl, {
      onFirstFrame: function () { cover.hidden = true; },
      onStart: function () { off = false; cover.hidden = true; fit(); },
      onStop: function () { off = true; drawCover('Switched off. Press Run to start it again.', true); fit(); },
      onLog: function (e) { addLog(e); }
    });
    function addLog(e) {
      if (!log.firstChild) log.appendChild(el('div', 'fl-logh', 'Console'));
      log.appendChild(el('pre', 'fl-line ' + e.type, e.text));
      log.scrollTop = log.scrollHeight;
    }
    var editor = window.createEditor(edWrap, {
      value: o.value, lang: 'dart', minLines: o.minLines || 12, maxLines: 30, label: 'Flutter code', onRun: function () { start('run'); },
      onChange: function (v) { if (o.onChange) o.onChange(v); }
    });
    window.FLUTTER.onStatus(function (t) {
      if (watching && t && t !== 'ready' && t !== 'failed') { note.textContent = t; if (off) drawCover(t, false); }
      if (t === 'ready') note.textContent = '';
    });
    var buttons = [];
    function busy(b) { buttons.forEach(function (x) { x.disabled = b; }); watching = b; if (!b) note.textContent = ''; }
    function start(kind, tests) {
      if (watching) return Promise.resolve(null);
      busy(true); log.innerHTML = '';
      if (off) drawCover('Starting…', false);
      dev.scrollIntoView && kind === 'check' && dev.scrollIntoView({ block: 'nearest', behavior: 'smooth' });   // a hidden phone draws nothing
      var p = kind === 'check' ? phone.check(editor.getValue(), tests) : kind === 'reload' ? phone.reload(editor.getValue()) : phone.run(editor.getValue());
      return p.then(function (r) {
        busy(false);
        if (r.error) { log.innerHTML = ''; r.logs.forEach(addLog); addLog({ type: 'error', text: r.error }); }
        if (off) drawCover(r.error ? 'The app did not start. See the message in the console.' : 'Press Run to switch it on.', !r.error);
        if (o.onDone) o.onDone(kind, r);
        return r;
      });
    }
    var runB = button('▶ Run', 'run', function () { start('run'); });
    var hotB = button('⚡ Hot reload', '', function () { start('reload'); });
    hotB.title = 'Put your changes into the running app and keep its state';
    buttons.push(runB, hotB);
    bar.appendChild(runB); bar.appendChild(hotB);
    drawCover('Press Run to switch it on.', true);
    fit(); setTimeout(fit, 0);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(right);
    // leaving the page of a lesson switches its phone off
    if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!document.contains(root)) { mo.disconnect(); if (!off) phone.stop(); } }); mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true }); }
    return { root: root, bar: bar, log: log, left: left, editor: editor, start: start, buttons: buttons, clear: function () { log.innerHTML = ''; }, phone: phone };
  }

  /* ------------------------------------------------------------- live examples */
  window.FLUTTER.demo = function (host, d) {
    var card = el('div', 'fl-demo');
    if (d.brief) { var p = el('p', 'fl-brief'); p.innerHTML = d.brief; card.appendChild(p); }
    host.appendChild(card);
    var ws = workspace(card, { id: d.id, value: d.code, device: d.device, sizes: d.sizes, minLines: 10 });
    var reset = button('Reset', '', function () { ws.editor.setValue(d.code); ws.clear(); });
    ws.bar.appendChild(el('span', 'spacer')); ws.bar.appendChild(reset);
    if (d.tryit) {
      var t = el('div', 'fl-try'); t.innerHTML = '<b>Try this</b><ul>' + d.tryit.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      card.appendChild(t);
    }
  };

  /* ----------------------------------------------------------------- exercises */
  window.EXERCISE_KINDS = window.EXERCISE_KINDS || {};
  window.EXERCISE_KINDS.flutter = function (ex, body, ui) {
    var out = el('div', 'fl-checks');
    var ws = workspace(body, {
      id: ex.id, value: ui.draft() != null ? ui.draft() : ex.starter, device: ex.device, sizes: ex.sizes, minLines: 14,
      onChange: function (v) { ui.setDraft(v === ex.starter ? null : v); },
      onDone: function (kind, r) { if (kind === 'check') show(r); else out.innerHTML = ''; }
    });
    var check = button('✓ Check my answer', 'check', function () { out.innerHTML = ''; ws.start('check', ex.tests); });
    ws.buttons.push(check);
    ws.bar.appendChild(check); ws.bar.appendChild(el('span', 'spacer'));
    ws.left.appendChild(out);
    var hint = el('div', 'hint-box'); hint.innerHTML = '<b>Hint:</b> '; hint.appendChild(el('span', '', ex.hint)); hint.hidden = true;
    var sol = el('div', 'solution-box'); sol.hidden = true;
    var hb = button('Hint', '', function () { hint.hidden = !hint.hidden; hb.textContent = hint.hidden ? 'Hint' : 'Hide hint'; });
    var sb = button('Show solution', '', function () {
      if (!sol.hidden) { sol.hidden = true; sb.textContent = 'Show solution'; return; }
      if (!confirm('Peek at the solution? You learn more by trying first (the hint can help).')) return;
      sol.innerHTML = '';
      var pre = el('pre'); pre.innerHTML = window.highlightCode(ex.solution, 'dart'); sol.appendChild(pre);
      sol.appendChild(button('Copy it into my editor', '', function () { ws.editor.setValue(ex.solution); }));
      sol.hidden = false; sb.textContent = 'Hide solution';
    });
    var rb = button('Reset', '', function () { if (ws.editor.getValue() === ex.starter || confirm('Put the starting code back? Your current code will be replaced.')) { ws.editor.setValue(ex.starter); ws.clear(); out.innerHTML = ''; } });
    [hb, sb, rb].forEach(function (b) { ws.bar.appendChild(b); });
    body.appendChild(hint); body.appendChild(sol);
    function show(r) {
      out.innerHTML = '';
      if (!r) return;
      var list = el('div', 'checks'), pass = 0;
      r.results.forEach(function (c) {
        if (c.pass) pass++;
        var row = el('div', 'check ' + (c.pass ? 'pass' : 'fail')); row.appendChild(el('span', 'ico', c.pass ? '✓' : '✕'));
        var t = el('span', '', c.name); if (c.message) t.appendChild(el('span', 'msg', c.message)); row.appendChild(t); list.appendChild(row);
      });
      out.appendChild(list);
      var all = r.results.length, ok = !r.error && all && pass === all;
      var b = el('div', 'banner ' + (ok ? 'ok' : 'no'), ok ? '✓ All ' + all + ' checks passed. Great work!  ' : r.error ? 'Your app has an error. Read the message in the console, fix it, then check again.' : pass + ' of ' + all + ' checks passed. Read the red notes above and try again. You can do it!');
      if (ok) { ui.markDone(); b.appendChild(ui.successLink()); }
      out.appendChild(b);
    }
  };
})();

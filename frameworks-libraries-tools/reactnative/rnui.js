/*
 * rnui.js: the code editor with a phone next to it, used all over the React Native chapter.
 *
 *   exercise kind 'native'   { id, kind: 'native', title, instructions, starter, solution, tests, hint, knobs?, os?, keyboard?, start? }
 *                            tests: JavaScript, with the names of React Native Testing Library (see rnframe.js):
 *                            test('name', async () => { fireEvent.press(screen.getByText('Add')); expect(...).toBeOnTheScreen(); });
 *   lesson.apps              live examples: [{ id, title, brief, code, after?, knobs?, os?, keyboard?, start?, tryit?, expect? }]
 *                            placed in the lesson by visuals/visuals.js, after the section `after`
 *
 * knobs: which switches the phone gets: 'os' (iPhone or Android), 'dark', 'text' (large text), 'lang' (English, German, Arabic), 'net' (good, slow, off),
 * 'size' (phone or tablet), 'fold' (open and close a foldable phone, while the app runs), 'home' (go to the home screen), 'back' (Android's back), 'wipe' (delete the app's data), 'push' (the server sends a message),
 * 'walk' (change the place), 'lock' (lock screen), 'task' (run background tasks), 'ai' (is there a model on the phone?), 'publish' (this code as an update), 'test' (run the *.test.tsx files).
 * A code with several files, "// === name.tsx ===", gets a tab for each file, and "＋ file" for one more.
 */
(function () {
  'use strict';
  var SIZES = { phone: [360, 700], tablet: [820, 620], fold: [660, 700] };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, cls, fn) { var b = el('button', 'btn small' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function join(parts) { return parts.length === 1 && parts[0].name === 'App.tsx' ? parts[0].text : parts.map(function (p) { return '// === ' + p.name + ' ===\n' + p.text.replace(/\s*$/, '\n'); }).join('\n'); }

  function workspace(parent, o) {
    var size = 'phone', off = true, knobs = o.knobs || [], parts = [], at = 0, busy = false;
    var root = el('div', 'fl-ws'), left = el('div', 'fl-left'), right = el('div', 'fl-right');
    var tabs = el('div', 'rn-tabs'), edWrap = el('div'), bar = el('div', 'toolbar fl-bar'), log = el('div', 'fl-log');
    var dev = el('div', 'fl-dev rn-dev'), glass = el('div', 'fl-glass'), cover = el('div', 'fl-cover'), hostEl = el('div', 'fl-host'), kn = el('div', 'rn-knobs'), note = el('div', 'fl-note');
    note.setAttribute('role', 'status'); tabs.setAttribute('role', 'tablist');
    cover.appendChild(el('span', 'fl-msg', 'Press Run to start the app.'));
    glass.appendChild(hostEl); glass.appendChild(cover); dev.appendChild(glass);
    right.appendChild(dev); right.appendChild(kn); right.appendChild(note);
    left.appendChild(tabs); left.appendChild(edWrap); left.appendChild(bar); left.appendChild(log);
    root.appendChild(left); root.appendChild(right); parent.appendChild(root);
    function fit() {
      var s = SIZES[size]; root.className = 'fl-ws fl-' + size;
      var room = right.clientWidth || 300, k = Math.min(size === 'phone' ? 0.84 : 1, (room - 22) / s[0]);
      hostEl.style.width = s[0] + 'px'; hostEl.style.height = s[1] + 'px'; hostEl.style.transform = 'scale(' + k + ')';
      glass.style.width = Math.round(s[0] * k) + 'px'; glass.style.height = Math.round(s[1] * k) + 'px';
    }
    function line(e) {
      if (!log.firstChild) log.appendChild(el('div', 'fl-logh', 'Console'));
      log.appendChild(el('pre', 'fl-line ' + e.type, e.text)); log.scrollTop = log.scrollHeight;
    }
    var phone = window.RNPHONE.phone(hostEl, {
      env: { os: o.os || 'ios' }, keyboard: o.keyboard, start: o.start, size: function () { return SIZES.phone; }, onLog: line,
      onBuzz: function (t) { note.textContent = '📳 The phone vibrates: ' + t; dev.classList.remove('buzz'); void dev.offsetWidth; dev.classList.add('buzz'); },
      onStop: function () { off = true; cover.hidden = false; }
    });

    /* files as tabs, one editor */
    var editor;
    function text() { return join(parts); }
    function drawTabs() {
      tabs.hidden = parts.length < 2; tabs.innerHTML = '';
      parts.forEach(function (p, i) { var b = el('button', i === at ? 'on' : '', p.name); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === at)); b.addEventListener('click', function () { at = i; editor.setValue(parts[at].text); drawTabs(); }); tabs.appendChild(b); });
      if (parts.length > 1) {
        var plus = el('button', '', '＋ file'); plus.type = 'button'; tabs.appendChild(plus);
        plus.addEventListener('click', function () {
          var f = el('input'); f.value = 'src/'; f.setAttribute('aria-label', 'Name of the new file'); f.style.cssText = 'font:12px ui-monospace,monospace;width:190px;padding:5px 8px;border:1px solid #8a7763;border-radius:7px 7px 0 0;background:#fbf4e8;color:#3a2a1c';
          tabs.replaceChild(f, plus); f.focus();
          f.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawTabs(); if (e.key === 'Enter' && /\.[jt]sx?$/.test(f.value) && !parts.some(function (p) { return p.name === f.value; })) { parts.push({ name: f.value.trim(), text: '\n' }); at = parts.length - 1; editor.setValue(parts[at].text); drawTabs(); } });
        });
      }
    }
    function setCode(code) { parts = window.RNPHONE.split(code); if (at >= parts.length) at = 0; if (editor) editor.setValue(parts[at].text); drawTabs(); }
    parts = window.RNPHONE.split(o.value);
    editor = window.createEditor(edWrap, { value: parts[0].text, lang: 'js', minLines: o.minLines || 12, maxLines: 30, label: 'React Native code', onRun: function () { start('run'); },
      onChange: function (v) { parts[at].text = v; if (o.onChange) o.onChange(text()); } });
    drawTabs();

    var buttons = [];
    function start(kind, tests) {
      if (busy) return Promise.resolve(null);
      busy = true; buttons.forEach(function (b) { b.disabled = true; }); log.innerHTML = ''; note.textContent = kind === 'check' ? 'Checking on a fresh phone…' : '';
      var p = kind === 'check' ? phone.check(text(), tests) : phone.run(text());
      if (kind !== 'check') { off = false; cover.hidden = true; }
      return p.then(function (r) {
        busy = false; buttons.forEach(function (b) { b.disabled = false; }); if (!/^📳/.test(note.textContent)) note.textContent = '';
        if (r.error && !log.querySelector('.error')) line({ type: 'error', text: r.error });
        if (kind === 'check') { r.logs.forEach(line); if (!phone.running() && !r.error) phone.run(text()).then(function () { cover.hidden = true; }); }
        else if (r.error && !phone.running()) cover.hidden = false;
        if (o.onDone) o.onDone(kind, r);
        return r;
      });
    }
    buttons.push(button('▶ Run', 'run', function () { start('run'); })); bar.appendChild(buttons[0]);

    function pick(label, options, now, fn) {
      var w = el('label', 'rn-knob', label + ' '), s = el('select');
      options.forEach(function (x) { var op = el('option', '', x[1]); op.value = x[0]; if (x[0] === String(now)) op.selected = true; s.appendChild(op); });
      s.addEventListener('change', function () { fn(s.value); }); w.appendChild(s); kn.appendChild(w);
    }
    if (knobs.indexOf('os') >= 0) pick('Phone', [['ios', 'iPhone'], ['android', 'Android']], phone.env.os, function (v) { phone.env.os = v; if (phone.running()) start('run'); });
    if (knobs.indexOf('size') >= 0) pick('Size', [['phone', 'Phone'], ['tablet', 'Tablet']], size, function (v) { size = v; fit(); if (phone.running()) start('run'); });
    if (knobs.indexOf('fold') >= 0) kn.appendChild(button('📖 Fold / unfold', '', function () { size = size === 'fold' ? 'phone' : 'fold'; fit(); })); // the app goes on running
    if (knobs.indexOf('dark') >= 0) pick('Mode', [['light', 'Light'], ['dark', 'Dark']], 'light', function (v) { phone.set('scheme', v); });
    if (knobs.indexOf('text') >= 0) pick('Text', [['1', 'Normal'], ['1.35', 'Large'], ['2', 'Largest']], '1', function (v) { phone.set('text', +v); });
    if (knobs.indexOf('lang') >= 0) pick('Language', [['en-GB', 'English'], ['de-DE', 'Deutsch'], ['ar-EG', 'العربية']], 'en-GB', function (v) { phone.set('lang', v); });
    if (knobs.indexOf('net') >= 0) pick('Network', [['good', 'Good'], ['slow', 'Slow'], ['off', 'None']], 'good', function (v) { phone.set('net', v); });
    if (knobs.indexOf('ai') >= 0) pick('Model on this phone', [['yes', 'Ready'], ['load', 'Not loaded yet'], ['no', 'None']], 'yes', function (v) { phone.env.ai = v; if (phone.running()) start('run'); });
    [['test', '✓ Run the tests'], ['push', '✉ Push from the bakery'], ['walk', '🚶 Walk on'], ['lock', '🔒 Lock / unlock'], ['task', '⏰ A background moment']].forEach(function (x) { if (knobs.indexOf(x[0]) >= 0) kn.appendChild(button(x[1], '', function () { phone.send({ do: x[0] }); })); });
    if (knobs.indexOf('publish') >= 0) kn.appendChild(button('☁ Publish this code as an update', '', function () { var bad = phone.publish(text()); if (bad) line({ type: 'error', text: bad }); }));
    if (knobs.indexOf('back') >= 0) kn.appendChild(button('◁ Back', '', function () { phone.send({ do: 'back' }); }));
    if (knobs.indexOf('home') >= 0) kn.appendChild(button('⌂ Home', '', function () { phone.send({ do: 'home' }); }));
    if (knobs.indexOf('home') >= 0 || knobs.indexOf('wipe') >= 0) kn.appendChild(button('✕ Close and reopen', '', function () { start('run'); }));
    if (knobs.indexOf('wipe') >= 0) kn.appendChild(button('Delete app data', '', function () { phone.forget(); start('run'); }));
    (o.links || []).forEach(function (u) { kn.appendChild(button('🔗 ' + u, '', function () { phone.send({ do: 'link', value: u }); })); });

    fit(); setTimeout(fit, 0);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(right);
    // the phone starts by itself when it comes into view, once
    if (o.auto && window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); if (off && !busy) start('run'); } }, { threshold: 0.3 }); io.observe(dev); }
    if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!document.contains(root)) { mo.disconnect(); phone.stop(); } }); mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true }); }
    return { root: root, bar: bar, left: left, start: start, buttons: buttons, setCode: setCode, code: text, clear: function () { log.innerHTML = ''; }, phone: phone };
  }

  /* ------------------------------------------------------------- live examples */
  window.RNPHONE.demo = function (host, d) {
    var card = el('div', 'fl-demo');
    if (d.brief) { var p = el('p', 'fl-brief'); p.innerHTML = d.brief; card.appendChild(p); }
    host.appendChild(card);
    var ws = workspace(card, { value: d.code, knobs: d.knobs, os: d.os, keyboard: d.keyboard, start: d.start, links: d.links, minLines: 10, auto: true });
    ws.bar.appendChild(el('span', 'spacer'));
    ws.bar.appendChild(button('Reset', '', function () { ws.setCode(d.code); ws.clear(); ws.phone.forget(); ws.start('run'); }));
    if (d.tryit) { var t = el('div', 'fl-try'); t.innerHTML = '<b>Try this</b><ul>' + d.tryit.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; card.appendChild(t); }
  };

  /* ----------------------------------------------------------------- exercises */
  window.EXERCISE_KINDS = window.EXERCISE_KINDS || {};
  window.EXERCISE_KINDS.native = function (ex, body, ui) {
    var out = el('div', 'fl-checks');
    var ws = workspace(body, {
      value: ui.draft() != null ? ui.draft() : ex.starter, knobs: ex.knobs, os: ex.os, keyboard: ex.keyboard, start: ex.start, minLines: 14,
      onChange: function (v) { ui.setDraft(v === ex.starter ? null : v); },
      onDone: function (kind, r) { if (kind === 'check') show(r); else out.innerHTML = ''; }
    });
    var check = button('✓ Check my answer', 'check', function () { out.innerHTML = ''; ws.start('check', ex.tests); });
    ws.buttons.push(check); ws.bar.appendChild(check); ws.bar.appendChild(el('span', 'spacer')); ws.left.appendChild(out);
    var hint = el('div', 'hint-box'); hint.innerHTML = '<b>Hint:</b> '; hint.appendChild(el('span', '', ex.hint)); hint.hidden = true;
    var sol = el('div', 'solution-box'); sol.hidden = true;
    var hb = button('Hint', '', function () { hint.hidden = !hint.hidden; hb.textContent = hint.hidden ? 'Hint' : 'Hide hint'; });
    var sb = button('Show solution', '', function () {
      if (!sol.hidden) { sol.hidden = true; sb.textContent = 'Show solution'; return; }
      if (!confirm('Peek at the solution? You learn more by trying first (the hint can help).')) return;
      sol.innerHTML = ''; var pre = el('pre'); pre.innerHTML = window.highlightCode(ex.solution, 'js'); sol.appendChild(pre);
      sol.appendChild(button('Copy it into my editor', '', function () { ws.setCode(ex.solution); ui.setDraft(ex.solution); }));
      sol.hidden = false; sb.textContent = 'Hide solution';
    });
    var rb = button('Reset', '', function () { if (ws.code() === ex.starter || confirm('Put the starting code back? Your current code will be replaced.')) { ws.setCode(ex.starter); ui.setDraft(null); ws.clear(); out.innerHTML = ''; } });
    [hb, sb, rb].forEach(function (b) { ws.bar.appendChild(b); });
    body.appendChild(hint); body.appendChild(sol);
    function show(r) {
      out.innerHTML = ''; if (!r) return;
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

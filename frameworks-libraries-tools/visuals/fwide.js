/*
 * Frameworks, Libraries & Tools · simulated IDE labs (Xcode, Android Studio, VS Code).
 *
 * Swift, Kotlin and Dart can't run in a browser, so these labs imitate the real tools closely: a toolbar with the
 * Run button, scheme or device picker and build status; a file navigator; an editor with line numbers and syntax
 * colours; the issue list or Build window; and a phone (canvas preview, Simulator or Emulator) that redraws as the
 * learner changes the code. The editable parts of the code are "slots": inline pickers inside the real-looking
 * code. Each lab describes what each choice builds to (errors, or a screen), and missions to reach.
 *
 *   FWIDE.labs                 every IDE lab:
 *     { id, lesson, after, kicker, title, brief, ide: 'xcode'|'studio'|'vscode', project, device,
 *       files: [{ name, code? }]       files with code open in the editor (click in the navigator); {{slot}} marks a picker;
 *                                      the first file opens first; files without code are just listed
 *       slots: { name: { options: [...], value } }
 *       init(): extra state            build(s): [{ line, msg, file? }] errors (empty = builds; file defaults to the first)
 *       onRun(s), onChange(s, slot): optional hooks
 *       screen(s): phone HTML          tap(s, action): change state when a data-tap element is tapped
 *       log(s): optional console lines missions: [{ text, done(s) }]
 *       solution: [{ set: { slot: value } } | { run: true } | { tap: 'action' }],   (Android Studio has more: see fwstudio.js)
 *       labels?: { preview, sim, issues, nav } overrides the IDE's panel names (e.g. Flutter in VS Code) }
 *   FWIDE.run(lab, steps)      run steps headless: { state, problems: [...] }
 *   FWIDE.validate(lab)        list of problems (used by tests/verify-fw.js)
 *   FWIDE.mount(host, lab)     draw it
 *
 * Phone screens use small helper classes (.ph-nav, .ph-list, .ph-row, .ph-btn, .ph-card, .ph-field, .ph-tabs,
 * .ph-alert, .ph-fab, .ph-toggle…), styled as iOS or Android depending on the IDE.
 */
(function () {
  'use strict';
  var I = window.FWIDE = window.FWIDE || {};
  I.labs = I.labs || [];

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  I.esc = esc;

  function fresh(lab) {
    var s = lab.init ? lab.init() : {};
    s.v = {}; Object.keys(lab.slots || {}).forEach(function (k) { s.v[k] = lab.slots[k].value; });
    s.ran = false; s.running = false; s.runs = 0; s.errorsSeen = false; s.taps = {};
    s.synced = true; s.form = 'phone'; s.land = s.dark = s.big = false; s.asked = {}; s.accepted = {};   // Android Studio only
    return s;
  }
  function errorsOf(lab, s) { try { return lab.build ? lab.build(s) || [] : []; } catch (e) { return [{ line: 1, msg: 'internal: ' + e.message }]; } }
  function setSlot(lab, s, k, val) {
    s.v[k] = val; s.running = false; s.tested = false; if (lab.slots[k].sync) s.synced = false; if (lab.onChange) lab.onChange(s, k);
    if (errorsOf(lab, s).length) s.errorsSeen = true;
  }
  function run(lab, s) {
    var errs = errorsOf(lab, s);
    if (errs.length) { s.errorsSeen = true; s.running = false; return false; }
    s.ran = true; s.running = true; s.runs++; if (lab.onRun) lab.onRun(s); return true;
  }
  function tap(lab, s, a) {
    if (errorsOf(lab, s).length) return false;
    s.taps[a] = (s.taps[a] || 0) + 1; if (lab.tap) lab.tap(s, a); return true;
  }
  function sync(lab, s) { s.synced = true; s.syncs = (s.syncs || 0) + 1; if (lab.onSync) lab.onSync(s); }
  function agent(lab, s, i) { var a = lab.agent[i]; s.asked[i] = true; s.accepted[i] = 'yes'; Object.keys(a.set || {}).forEach(function (k) { setSlot(lab, s, k, a.set[k]); }); }
  I.core = { fresh: fresh, errorsOf: errorsOf, setSlot: setSlot, run: run, tap: tap, sync: sync, agent: agent };
  I.run = function (lab, steps) {
    var s = fresh(lab), problems = [];
    (steps || []).forEach(function (st, i) {
      if (st.set) Object.keys(st.set).forEach(function (k) {
        if (!lab.slots[k]) problems.push('step ' + (i + 1) + ': no slot ' + k);
        else if (lab.slots[k].options.indexOf(st.set[k]) < 0) problems.push('step ' + (i + 1) + ': "' + st.set[k] + '" is not an option of ' + k);
        else setSlot(lab, s, k, st.set[k]);
      });
      if (st.sync) sync(lab, s);
      if (st.agent !== undefined) agent(lab, s, st.agent);
      if (st.env || st.rotate) { Object.assign(s, st.env || { land: !s.land }); if (lab.onEnv) lab.onEnv(s, st.rotate ? 'land' : Object.keys(st.env)[0]); }
      if (st.debug) s.debugged = true;
      if ((st.run || st.debug) && !run(lab, s)) problems.push('step ' + (i + 1) + ': Run failed: ' + errorsOf(lab, s).map(function (e) { return e.msg; }).join('; '));
      if (st.test) { if (errorsOf(lab, s).length) problems.push('step ' + (i + 1) + ': tests on a broken build'); else { s.tested = true; if (lab.onTest) lab.onTest(s); } }
      if (st.tap) {
        var html = lab.screen(s);
        if (html.indexOf('data-tap="' + st.tap + '"') < 0) problems.push('step ' + (i + 1) + ': nothing to tap called ' + st.tap);
        else if (!tap(lab, s, st.tap)) problems.push('step ' + (i + 1) + ': tap ' + st.tap + ' while the build is broken');
      }
    });
    return { state: s, problems: problems };
  };
  I.validate = function (lab) {
    var errs = [], id = lab.id || '?';
    if (!lab.id || !lab.title || !lab.brief) errs.push(id + ': needs id, title and brief');
    if (['xcode', 'studio', 'vscode'].indexOf(lab.ide) < 0) errs.push(id + ': ide must be xcode, studio or vscode');
    if (!lab.files || !lab.files.length) { errs.push(id + ': needs files'); return errs; }
    if (!lab.missions || !lab.missions.length) errs.push(id + ': needs missions');
    var used = {};
    lab.files.map(function (f) { return f.code || (f.view ? f.view(fresh(lab)) : ''); }).join('\n').replace(/\{\{(\w+)\}\}/g, function (_, k) { used[k] = 1; if (!lab.slots || !lab.slots[k]) errs.push(id + ': code uses unknown slot ' + k); });
    Object.keys(lab.slots || {}).forEach(function (k) {
      var sl = lab.slots[k];
      if (!used[k]) errs.push(id + ': slot ' + k + ' is not in the code');
      if (!sl.options || sl.options.length < 2 || sl.options.indexOf(sl.value) < 0) errs.push(id + ': slot ' + k + ' needs 2+ options including its value');
      (sl.options || []).forEach(function (o) {
        var s = fresh(lab); s.v[k] = o;
        try { var h = lab.screen(s); if (/undefined|NaN/.test(h)) errs.push(id + ': screen shows undefined/NaN when ' + k + ' = ' + o); errorsOf(lab, s).forEach(function (e) { if (!e.msg || !(e.line >= 1)) errs.push(id + ': bad error object when ' + k + ' = ' + o); if (e.file && !lab.files.some(function (f) { return f.name === e.file; })) errs.push(id + ': error names unknown file ' + e.file); }); }
        catch (e) { errs.push(id + ': screen throws when ' + k + ' = ' + o + ': ' + e.message); }
      });
    });
    var top = (lab.files[0].code || '').split('\n').length;
    [].concat.apply((lab.stops || {}).run || [], Object.keys((lab.stops || {}).tap || {}).map(function (k) { return lab.stops.tap[k]; })).forEach(function (n) { if (!(n >= 1 && n <= top)) errs.push(id + ': stop at line ' + n + ' is outside the first file'); });
    try {
      var start = fresh(lab);
      if (errorsOf(lab, start).length && !lab.startsBroken) errs.push(id + ': starts with build errors (set startsBroken: true if on purpose)');
      if (lab.missions.every(function (m) { return m.done(start); })) errs.push(id + ': missions are already done at the start');
      var r = I.run(lab, lab.solution);
      r.problems.forEach(function (p) { errs.push(id + ': solution ' + p); });
      lab.missions.forEach(function (m) { if (!m.done(r.state)) errs.push(id + ': the solution does not reach mission "' + m.text + '"'); });
    } catch (e) { errs.push(id + ': ' + e.message); }
    return errs;
  };

  /* ------------------------------------------------------------ syntax colours */
  var KW = {
    swift: 'import struct class enum protocol extension func var let some return if else guard for in while switch case default private public static self Self true false nil try await async throws init deinit where inout mutating override final',
    kotlin: 'package import class data object interface fun val var return if else when for in while is as by private public internal override open suspend true false null this companion sealed enum lateinit',
    dart: 'import class extends with implements final const var void return if else for in while switch case default true false null this super new async await Future Widget override required late',
    js: 'import export from const let var function return if else for of in while switch case default true false null undefined new async await class extends this',
    ts: 'import export from const let var function return if else for of in while switch case default true false null undefined new async await class extends this type interface'
  };
  function langOf(name) { return /\.(plist|xml)$/.test(name) ? 'xml' : /\.toml$/.test(name) ? 'toml' : /\.swift$/.test(name) ? 'swift' : /\.kts?$/.test(name) ? 'kotlin' : /\.dart$/.test(name) ? 'dart' : /\.tsx?$/.test(name) ? 'ts' : 'js'; }
  function hl(text, lang) {
    var kw = {}; (KW[lang] || '').split(' ').forEach(function (w) { kw[w] = 1; });
    var out = '', re = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@\w+)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|([\s\S])/g, m;
    while ((m = re.exec(text))) {
      if (m[1]) out += '<span class="c">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="s">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="a">' + esc(m[3]) + '</span>';
      else if (m[4]) out += '<span class="n">' + m[4] + '</span>';
      else if (m[5]) out += kw[m[5]] ? '<span class="k">' + m[5] + '</span>' : /^[A-Z]/.test(m[5]) ? '<span class="t">' + m[5] + '</span>' : esc(m[5]);
      else out += esc(m[6]);
    }
    return out;
  }
  I.hl = hl; I.langOf = langOf;

  /* ------------------------------------------------------------ mount */
  var LOOK = {
    xcode: { phone: 'ios', run: '▶', nav: 'Project navigator', issues: 'Issue navigator', preview: 'Canvas · Preview', sim: 'Simulator · running' },
    studio: { phone: 'and', run: '▶', nav: 'Project', issues: 'Build · Build Output', preview: 'Split · Preview', sim: 'Running Devices · Emulator' },
    vscode: { phone: 'ios', run: '▶', nav: 'Explorer', issues: 'Problems', preview: 'Expo Go · preview', sim: 'Device · running' }
  };
  I.mount = function (host, lab) {
    if (lab.ide === 'xcode' && I.mountXcode) return I.mountXcode(host, lab);   // visuals/fwxcode.js
    if (lab.ide === 'studio' && I.mountStudio) return I.mountStudio(host, lab);   // visuals/fwstudio.js
    var L = Object.assign({}, LOOK[lab.ide] || LOOK.xcode, lab.labels || {}), file = lab.files[0], lang = langOf(file.name);
    function openFile(i) { file = lab.files[i]; lang = langOf(file.name); root.querySelectorAll('.ide-nav li').forEach(function (li, j) { li.classList.toggle('on', j === i); }); root.querySelector('.ide-tab').textContent = file.name; refresh(); }
    var root = document.createElement('div'); root.className = 'fw-ide-lab'; host.appendChild(root);
    root.innerHTML = '<div class="fw-head"><div class="fw-kicker"></div><h3></h3><p></p></div><ul class="fw-missions"></ul>' +
      '<div class="ide ' + lab.ide + '"><div class="ide-bar"><span class="lights"><i></i><i></i><i></i></span><button type="button" class="ide-run" title="Run">' + L.run + '</button><button type="button" class="ide-stop" title="Stop">■</button>' +
      '<span class="ide-scheme"></span><span class="ide-status"></span></div>' +
      '<div class="ide-main"><div class="ide-nav"><h6>' + esc(L.nav) + '</h6><ul></ul></div><div class="ide-ed"><div class="ide-tab"></div><div class="ide-code"></div></div>' +
      '<div class="ide-dev"><h6 class="ide-devt"></h6><div class="phone ' + L.phone + '"><div class="ph-screen"></div></div></div></div>' +
      '<div class="ide-issues"><h6>' + esc(L.issues) + '</h6><div class="ide-msgs"></div></div></div>' +
      '<div class="fw-term-foot"><button type="button" data-a="reset">Start over</button><button type="button" data-a="hint">Show a hint</button><span class="tip">Change the highlighted parts of the code, press ' + L.run + ' Run, and tap the phone.</span></div>';
    root.querySelector('.fw-kicker').textContent = lab.kicker || 'IDE lab';
    root.querySelector('h3').textContent = lab.title; root.querySelector('.fw-head p').innerHTML = lab.brief;
    root.querySelector('.ide-scheme').textContent = lab.ide === 'studio' ? (lab.project || 'app') + '  ·  ' + (lab.device || 'Pixel 11 API 37') : lab.ide === 'vscode' ? (lab.project || 'app') + '  ·  ' + (lab.device || 'Expo Go') : (lab.project || 'App') + '  ›  ' + (lab.device || 'iPhone 17');
    root.querySelector('.ide-nav ul').innerHTML = lab.files.map(function (f, i) { var edits = /\{\{/.test(f.code || ''); return '<li class="' + (i === 0 ? 'on' : '') + (f.code ? ' open' : '') + '" data-i="' + i + '">' + esc(f.name) + (edits ? ' <span class="ide-dot" title="has parts you can change">●</span>' : '') + '</li>'; }).join('');
    root.querySelectorAll('.ide-nav li').forEach(function (li) { li.addEventListener('click', function () { var i = +li.getAttribute('data-i'); if (lab.files[i].code) openFile(i); }); });
    root.querySelector('.ide-tab').textContent = file.name;
    var state, hintAt = 0, codeEl = root.querySelector('.ide-code');

    function drawCode(errs) {
      var byLine = {}; errs.forEach(function (e) { if ((e.file || lab.files[0].name) === file.name) (byLine[e.line] = byLine[e.line] || []).push(e.msg); });
      var lines = file.code.split('\n');
      codeEl.innerHTML = lines.map(function (ln, i) {
        var n = i + 1, html = '', last = 0;
        ln.replace(/\{\{(\w+)\}\}/g, function (all, k, at) {
          html += hl(ln.slice(last, at), lang);
          html += '<select class="ide-slot" data-k="' + k + '" aria-label="' + esc(k) + '">' + lab.slots[k].options.map(function (o) { return '<option' + (o === state.v[k] ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
          last = at + all.length; return all;
        });
        html += hl(ln.slice(last), lang);
        var bad = byLine[n];
        return '<div class="ln' + (bad ? ' bad' : '') + '"><b>' + n + '</b><code>' + (html || ' ') + '</code>' + (bad ? '<em>' + esc(bad.join(' · ')) + '</em>' : '') + '</div>';
      }).join('');
      codeEl.querySelectorAll('.ide-slot').forEach(function (sel) {
        sel.addEventListener('change', function () { setSlot(lab, state, sel.getAttribute('data-k'), sel.value); refresh(); });
      });
    }
    function refresh() {
      var errs = errorsOf(lab, state), ok = !errs.length;
      drawCode(errs);
      var st = root.querySelector('.ide-status');
      st.className = 'ide-status ' + (ok ? 'ok' : 'bad');
      st.textContent = ok ? (state.running ? (lab.ide === 'xcode' ? 'Running ' + (lab.project || 'App') + ' on ' + (lab.device || 'iPhone 17') : 'App running') : lab.ide === 'xcode' ? 'Build Succeeded' : lab.ide === 'vscode' ? 'No problems' : 'BUILD SUCCESSFUL') : (lab.ide === 'xcode' ? 'Build Failed · ' + errs.length + ' error' + (errs.length > 1 ? 's' : '') : lab.ide === 'vscode' ? errs.length + ' problem' + (errs.length > 1 ? 's' : '') : 'BUILD FAILED · ' + errs.length + ' error' + (errs.length > 1 ? 's' : ''));
      root.querySelector('.ide-devt').textContent = state.running && ok ? L.sim : L.preview;
      var scr = root.querySelector('.ph-screen');
      if (ok) {
        scr.innerHTML = lab.screen(state);
        scr.querySelectorAll('[data-tap]').forEach(function (el) { el.addEventListener('click', function () { tap(lab, state, el.getAttribute('data-tap')); refresh(); }); });
      } else scr.innerHTML = '<div class="ph-paused"><b>' + (lab.ide === 'xcode' ? 'Preview paused' : 'Render problem') + '</b><span>' + (lab.ide === 'xcode' ? 'Fix the build errors to resume the preview.' : 'The preview can\'t render until the project builds.') + '</span></div>';
      var msgs = errs.map(function (e) {
        if (lab.ide === 'studio') return '<div class="err">e: file:///…/' + esc(e.file || lab.files[0].name) + ':' + e.line + ':5 ' + esc(e.msg) + '</div>';
        if (lab.ide === 'vscode') return '<div class="err">⛔ ' + esc(e.file || lab.files[0].name) + ' [' + e.line + ']: ' + esc(e.msg) + '</div>';
        return '<div class="err">⛔ ' + esc(e.file || lab.files[0].name) + ':' + e.line + '  ' + esc(e.msg) + '</div>';
      });
      if (ok) {
        msgs.push('<div class="okm">' + (lab.ide === 'studio' ? 'BUILD SUCCESSFUL in 2s · 34 actionable tasks: 3 executed, 31 up-to-date' : lab.ide === 'vscode' ? 'No problems have been detected in the workspace.' : 'Build Succeeded · No issues') + '</div>');
        if (lab.log) (lab.log(state) || []).forEach(function (l) { msgs.push('<div class="log">' + esc(l) + '</div>'); });
      }
      root.querySelector('.ide-msgs').innerHTML = msgs.join('');
      var ml = root.querySelector('.fw-missions'); ml.innerHTML = '';
      lab.missions.forEach(function (m, i) { var li = document.createElement('li'), done = false; try { done = m.done(state); } catch (e) { done = false; } li.className = done ? 'done' : ''; li.innerHTML = '<i>' + (done ? '✓' : i + 1) + '</i>'; li.appendChild(document.createTextNode(m.text)); ml.appendChild(li); });
    }
    function reset() { state = fresh(lab); hintAt = 0; refresh(); }
    root.querySelector('.ide-run').addEventListener('click', function () {
      var b = root.querySelector('.ide-run'); b.classList.add('busy');
      setTimeout(function () { b.classList.remove('busy'); run(lab, state); refresh(); }, 450);
    });
    root.querySelector('.ide-stop').addEventListener('click', function () { state.running = false; refresh(); });
    root.querySelector('[data-a=reset]').addEventListener('click', reset);
    root.querySelector('[data-a=hint]').addEventListener('click', function () {
      var st = (lab.solution || [])[hintAt], msg;
      if (!st) msg = 'You have seen every step of one solution.';
      else if (st.set) msg = 'Change ' + Object.keys(st.set).map(function (k) { return k + ' to ' + st.set[k]; }).join(', ') + '.';
      else if (st.run) msg = 'Press ' + L.run + ' Run.';
      else msg = 'Tap "' + st.tap + '" on the phone.';
      if (st) hintAt++;
      var d = document.createElement('div'); d.className = 'hint'; d.textContent = 'Hint: ' + msg; root.querySelector('.ide-msgs').prepend(d);
    });
    reset();
    return root;
  };
})();

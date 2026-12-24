/*
 * Frameworks, Libraries & Tools · the simulated Android Studio window, for every FWIDE lab with ide: 'studio'.
 *
 * It follows the new UI of Android Studio Rabbit (2026.2): a toolbar with device picker, Run, Debug, Stop and Sync; tool
 * windows on the left edge (Project, Find, Gemini, Layout Inspector) and at the bottom (Build, Logcat, Debug, Tests);
 * breakpoints in the gutter; errors in the editor; a Compose preview that becomes Running Devices while the app runs,
 * with buttons to rotate, go dark and enlarge the text. "Fill the page" makes the window use the whole page.
 * Shortcuts while the window has the focus: Ctrl R or Shift F10 run, Ctrl D or Shift F9 debug, Ctrl F2 stop.
 *
 * On top of the lab format in fwide.js, a lab may have:
 *   vars(s): { name: value }            shown in the Debug window; a name can be evaluated there while the app is paused
 *   stops: { run: [lines], tap: { action: [lines] } }   lines of the first file that run then; breakpoints work there (Debug only)
 *   crash(s): null | { line, file?, msg, stack: [frames] }   the app closes and Logcat shows a FATAL EXCEPTION
 *   tests(s): [{ name, ok, msg? }]      fills the Tests window; s.tested is true after a test run; onTest(s) runs after each
 *   files: [{ name, view(s) }]          a page (HTML, may use {{slot}}) in place of code
 *   log(s): ['D/Tag: words']            Logcat lines; the level letter and the tag are optional
 *   slots: { k: { sync: true } }        a Gradle file changed: the editor offers "Sync Now", s.synced is false until then; onSync(s)
 *   forms: ['phone','foldable','tablet','watch']   devices in the picker, s.form tells screen(s) which one is used
 *   tree(s): [{ d, name, n?, skip?, bad? }]        Layout Inspector: depth, composable, recompositions and skips
 *   agent: [{ ask, say, set?, done? }]  prompts for the Gemini agent; "Accept" applies `set`; s.asked[i] and s.accepted[i]
 *   onEnv(s, what)                      after a rotation (s.land), dark theme (s.dark), text size (s.big) or device change (s.form)
 *   kmp: true                           a Kotlin Multiplatform project: the device picker offers an Android phone and an iPhone (s.form is 'iphone' then),
 *                                       and files say where they live: { name, dir: 'shared/src/commonMain', code }
 *   steps { test: true }, { sync: true }, { rotate: true }, { debug: true }, { agent: i } and { env: { form, dark, big } } in `solution`
 */
(function () {
  'use strict';
  var I = window.FWIDE, K = I.core, esc = I.esc;

  var ICON = {
    project: 'M2 4h5l1.5 2H14v7H2z', find: 'M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9M10.5 10.5L14 14', gemini: 'M8 1.5c.6 4 2.5 5.9 6.5 6.5-4 .6-5.900 2.5-6.500 6.500-.6-4-2.500-5.900-6.500-6.500 4-.6 5.900-2.500 6.500-6.500z',
    inspect: 'M2 2.500h8v7H2zM11.500 8.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M13.300 12.800L15 14.500', build: 'M3 13l5.500-5.500M7.500 3.500l5 5 1.500-1.500-5-5z', logcat: 'M3 6l1-3.500 2 1.500h4l2-1.500L13 6v5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM6 8v1M10 8v1',
    debug: 'M5 6a3 3 0 0 1 6 0v4a3 3 0 0 1-6 0zM2 5l3 2M14 5l-3 2M1.500 9H5M11 9h3.500M2 13l3-2M14 13l-3-2', tests: 'M2 8h7M6 5l3 3-3 3M11 3h3v10h-3',
    sync: 'M13 8a5 5 0 0 1-9 3M3 8a5 5 0 0 1 9-3M12 2v3H9M4 14v-3h3', zoom: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4', rotate: 'M5 2.500h6v11H5zM2 6v4M14 6v4'
  };
  function icon(k) { return '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>'; }
  function badge(o) { return /^@/.test(o) ? '@' : /^\.?[a-z]\w*\s*[({]/.test(o) ? 'f' : /^[A-Z]\w*\s*[({]/.test(o) ? 'C' : /^[A-Z]/.test(o) ? 'K' : 'v'; }
  function show(v) {
    if (v === null || v === undefined) return 'null';
    if (Array.isArray(v)) return '{ArrayList}  size = ' + v.length;
    if (typeof v === 'object') return '{' + (v.type || 'Object') + '} ' + v.value;
    return typeof v === 'string' ? '"' + v + '"' : String(v);
  }
  var FORM = { phone: 'Pixel 11 API 37', foldable: 'Pixel 11 Pro Fold API 37', tablet: 'Pixel Tablet API 37', watch: 'Wear OS Large Round', iphone: 'iPhone 18 (iOS 27.2)' };
  var KIND = { kt: 'kt', kts: 'gr', toml: 'gr', xml: 'xm', java: 'ja' };
  function kind(name) { return KIND[(/\.(\w+)$/.exec(name) || [])[1]] || 'ot'; }

  I.mountStudio = function (host, lab) {
    var app = lab.project || 'Bakery', first = lab.files[0].name, forms = lab.forms || (lab.kmp ? ['phone', 'iphone'] : ['phone']), labels = lab.labels || {};
    var S, file = 0, nav = 'project', tool = 'build', busy = '', out, buildLog, bps = {}, paused = null, query = '', filter = 'package:mine', hintAt = 0, timer = 0, openSlot = null, panes = { left: true, dev: true, bottom: true };
    var root = document.createElement('div'); root.className = 'fw-ide-lab'; host.appendChild(root);
    root.innerHTML = '<div class="fw-head"><div class="fw-kicker"></div><h3></h3><p></p></div><ul class="fw-missions"></ul>' +
      '<div class="xc as" tabindex="-1"><div class="xc-bar"><span class="as-app"><i>' + esc(app.slice(0, 2).toUpperCase()) + '</i><b>' + esc(app) + '</b></span><span class="as-git">main</span><span class="xc-act" aria-live="polite"></span>' +
      '<label class="as-dev"><select aria-label="Device"></select></label><span class="as-cfg">app</span>' +
      '<button type="button" class="xc-b as-run" data-x="run" title="Run app (Shift F10, or Ctrl R on a Mac)" aria-label="Run app">▶</button><button type="button" class="xc-b as-bug" data-x="debug" title="Debug app (Shift F9)" aria-label="Debug app">' + icon('debug') + '</button><button type="button" class="xc-b" data-x="stop" title="Stop app" aria-label="Stop app">■</button>' +
      '<button type="button" class="xc-b" data-x="sync" title="Sync project with Gradle files" aria-label="Sync project with Gradle files">' + icon('sync') + '</button><button type="button" class="xc-b" data-x="zoom" title="Fill the page" aria-label="Fill the page with the Android Studio window">' + icon('zoom') + '</button></div>' +
      '<div class="xc-main"><div class="as-stripe" role="toolbar" aria-label="Tool windows"></div><div class="xc-left"><div class="as-title"></div><div class="xc-nav"></div></div><div class="xc-ed"><div class="xc-files" role="tablist"></div><div class="as-sync" hidden></div><div class="xc-code"></div></div>' +
      '<div class="xc-can"><div class="xc-canbar"></div><div class="xc-stage"><div class="phone and"><div class="ph-screen"></div></div></div><div class="xc-canfoot"></div></div></div>' +
      '<div class="xc-dbg"><div class="xc-dbar"></div><div class="as-tool"></div></div><div class="as-status"></div></div>' +
      '<div class="fw-term-foot"><button type="button" data-a="reset">Start over</button><button type="button" data-a="hint">Show a hint</button><span class="tip">Click the underlined code to choose something else, press ▶ and use the phone. The arrows at the top right fill the page.</span></div><p class="xc-hint" aria-live="polite"></p>';
    var win = root.querySelector('.xc'), codeEl = root.querySelector('.xc-code'), shell = null, spot = null;
    function $(q) { return win.querySelector(q) || root.querySelector(q); }
    $('.fw-kicker').textContent = lab.kicker || 'Simulated Android Studio';
    $('h3').textContent = lab.title; $('.fw-head p').innerHTML = lab.brief;
    $('.as-dev select').innerHTML = forms.map(function (f) { return '<option value="' + f + '">' + esc(f === 'phone' && lab.device ? lab.device : FORM[f]) + '</option>'; }).join('');

    function errs() { return K.errorsOf(lab, S); }
    function crash() { return S.running && lab.crash ? lab.crash(S) : null; }
    function fileOf(e) { return e.file || first; }
    function device() { return S.form === 'phone' && lab.device ? lab.device : FORM[S.form]; }
    function goto(name, line) { lab.files.forEach(function (f, i) { if (f.name === name) file = i; }); draw(); var el = codeEl.querySelector('[data-l="' + line + '"]'); if (el) { codeEl.scrollTop = el.offsetTop - codeEl.offsetTop - 80; el.classList.add('flash'); } }
    function stopLines() { var all = {}, st = lab.stops || {}; (st.run || []).forEach(function (l) { all[l] = 1; }); Object.keys(st.tap || {}).forEach(function (k) { st.tap[k].forEach(function (l) { all[l] = 1; }); }); return all; }

    /* ------------------------------------------------ building, running, pausing */
    function later(text, then) { clearTimeout(timer); busy = text[0]; draw(); var i = 0; (function step() { timer = setTimeout(function () { if (++i < text.length) { busy = text[i]; draw(); step(); } else { busy = ''; then(); } }, 260); })(); }
    function build(then) {
      paused = null; S.running = false; tool = 'build'; panes.bottom = true; buildLog = null;
      var T = lab.kmp ? S.form === 'iphone' ? [':shared:compileKotlinIosSimulatorArm64', ':shared:linkDebugFrameworkIosSimulatorArm64', ':shared:embedAndSignAppleFrameworkForXcode'] : [':shared:compileAndroidMain', ':androidApp:compileDebugKotlin', ':androidApp:packageDebug'] : null;
      later(T ? ['Gradle: preparing tasks', 'Gradle: ' + T[0], S.form === 'iphone' ? 'Xcode: building iosApp' : 'Gradle: ' + T[2]] : ['Gradle: preparing tasks', 'Gradle: :app:compileDebugKotlin', 'Gradle: :app:packageDebug'], function () {
        var es = errs(), secs = 2 + (S.runs % 4);
        buildLog = ['Executing tasks: [:app:assembleDebug] in project ' + app, '', '> Task :app:preBuild UP-TO-DATE'].concat(es.length ? ['> Task :app:compileDebugKotlin FAILED'] : ['> Task :app:compileDebugKotlin', '> Task :app:dexBuilderDebug', '> Task :app:packageDebug', '> Task :app:assembleDebug', '', 'BUILD SUCCESSFUL in ' + secs + 's', '34 actionable tasks: 5 executed, 29 up-to-date']);
        if (T) buildLog = ['Executing tasks: [' + T[T.length - 1] + '] in project ' + app, ''].concat(es.length ? ['> Task ' + T[0] + ' FAILED'] : T.map(function (t) { return '> Task ' + t; }), es.length ? [] : ['', 'BUILD SUCCESSFUL in ' + (S.form === 'iphone' ? 41 + secs : secs) + 's']);
        if (es.length) { S.errorsSeen = true; draw(); } else { if (then) then(); draw(); }
      });
    }
    function hits(lines) { return S.debugging ? (lines || []).filter(function (l) { return bps[l]; }) : []; }
    function stopAt(lines, then) { var h = hits(lines); if (!h.length) { then(); return; } paused = { lines: lines, at: h[0], then: then }; tool = 'debug'; file = 0; panes.bottom = true; }
    function go() { var p = paused; paused = null; if (p) p.then(); if (crash()) tool = 'logcat'; draw(); }
    function stepOver() { var i = paused.lines.indexOf(paused.at); if (i + 1 < paused.lines.length) paused.at = paused.lines[i + 1]; else return go(); draw(); }
    function doRun(debug) { build(function () { out = []; K.run(lab, S); S.debugging = debug === true; if (S.debugging) S.debugged = true; if (debug === true) tool = 'debug'; else if (lab.log) tool = 'logcat'; stopAt((lab.stops || {}).run, function () { if (crash()) tool = 'logcat'; }); }); }
    function doTest() { build(function () { later(['Gradle: :app:testDebugUnitTest'], function () { S.tested = true; if (lab.onTest) lab.onTest(S); tool = 'tests'; draw(); }); }); }
    function doSync() { later(['Gradle: syncing', 'Gradle: building model'], function () { K.sync(lab, S); tool = 'build'; panes.bottom = true; buildLog = errs().length ? ['> Configure project :app'] : ['> Configure project :app', '', 'BUILD SUCCESSFUL in 3s', 'Sync finished']; draw(); }); }
    function doTap(a) { if (paused || busy) return; stopAt(((lab.stops || {}).tap || {})[a], function () { K.tap(lab, S, a); if (crash()) { tool = 'logcat'; panes.bottom = true; } }); draw(); }
    function env(k, v) { S[k] = v; if (lab.kmp && k === 'form') { S.running = false; buildLog = null; } if (lab.onEnv) lab.onEnv(S, k); draw(); }
    function evaluate(line) {
      line = line.trim(); if (!line) return; out.push('> ' + line);
      var vars = lab.vars ? lab.vars(S) : {};
      if (!S.running) out.push('error: the app is not running');
      else if (!paused && !crash()) out.push('error: the app is running. Add a breakpoint in the gutter and press Debug to pause it.');
      else if (Object.prototype.hasOwnProperty.call(vars, line)) out.push('result = ' + show(vars[line]));
      else out.push('error: unresolved reference \'' + line.split(/[.( ]/)[0] + '\'');
      draw(); $('.xc-in input').focus({ preventScroll: true });
    }
    function stack() { var c = crash(); if (c) return c.stack || ['com.example.bakery.' + first.replace('.', '') + '(' + first + ':' + c.line + ')']; return [first.replace('.kt', 'Kt') + '.' + first.replace('.kt', '') + '(' + first + ':' + paused.at + ')', 'ComposableLambdaImpl.invoke(ComposableLambda.kt)', 'Recomposer.performRecompose(Recomposer.kt)']; }

    /* ------------------------------------------------ drawing */
    function slotHtml(k) { return '<button type="button" class="xc-slot" data-k="' + k + '" aria-haspopup="listbox" title="Choose the code">' + I.hl(S.v[k], I.langOf(lab.files[file].name)) + '</button>'; }
    function fill(text, lang) {
      var html = '', last = 0;
      text.replace(/\{\{(\w+)\}\}/g, function (all, k, at) { html += (lang ? I.hl(text.slice(last, at), lang) : text.slice(last, at)) + slotHtml(k); last = at + all.length; return all; });
      return html + (lang ? I.hl(text.slice(last), lang) : text.slice(last));
    }
    function drawCode(es) {
      var f = lab.files[file], c = crash(), can = file === 0 ? stopLines() : {}, by = {}, top = codeEl.scrollTop;
      if (f.view) codeEl.innerHTML = '<div class="xc-page">' + fill(f.view(S)) + '</div>';
      else {
        es.forEach(function (e) { if (fileOf(e) === f.name) (by[e.line] = by[e.line] || []).push(e.msg); });
        codeEl.innerHTML = f.code.split('\n').map(function (ln, i) {
          var n = i + 1, bad = by[n], boom = c && n === c.line && (c.file || first) === f.name, here = paused && file === 0 && paused.at === n;
          var g = can[n] ? '<button type="button" class="xc-ln' + (bps[n] ? ' bp' : '') + '" data-b="' + n + '" title="Toggle a breakpoint" aria-pressed="' + !!bps[n] + '">' + n + '</button>' : '<span class="xc-ln">' + n + '</span>';
          return '<div class="xl' + (bad || boom ? ' bad' : '') + (here ? ' here' : '') + '" data-l="' + n + '">' + g + '<code style="--in:' + Math.max(0, ln.search(/\S/)) + '">' + (fill(ln, I.langOf(f.name)) || ' ') + '</code>' +
            (bad ? '<em>' + esc(bad.join(' · ')) + '</em>' : boom ? '<em>' + esc(c.msg) + '</em>' : here ? '<em class="g">paused here</em>' : '') + '</div>';
        }).join('');
      }
      codeEl.scrollTop = top;
    }
    if (lab.kmp) $('.as-cfg').textContent = 'androidApp';
    function drawLeft(es) {
      var top = [['project', 'Project'], ['find', 'Find in files']].concat(lab.agent ? [['gemini', 'Gemini']] : [], lab.tree ? [['inspect', 'Layout Inspector']] : []), c = crash(), h = '';
      var low = [['build', 'Build'], ['logcat', 'Logcat'], ['debug', 'Debug']].concat(lab.tests ? [['tests', 'Tests']] : []);
      function btn(attr, t, on, sup) { return '<button type="button" data-' + attr + '="' + t[0] + '" title="' + t[1] + '" aria-label="' + t[1] + '" aria-pressed="' + on + '">' + icon(t[0]) + (sup ? '<sup>' + sup + '</sup>' : '') + '</button>'; }
      $('.as-stripe').innerHTML = top.map(function (t) { return btn('n', t, panes.left && nav === t[0]); }).join('') + '<span></span>' + low.map(function (t) { return btn('t', t, panes.bottom && tool === t[0], t[0] === 'build' && es.length ? es.length : t[0] === 'logcat' && c ? '!' : ''); }).join('');
      $('.as-title').textContent = nav === 'project' ? lab.kmp ? 'Project' : 'Android' : nav === 'find' ? 'Find in files' : nav === 'gemini' ? 'Gemini · Agent' : 'Layout Inspector';
      if (nav === 'project') {
        var group = function (f) { return f.dir ? f.dir.replace('/src/', ' › ').replace(/\/.*/, '') : /^AndroidManifest/.test(f.name) ? 'manifests' : /\.(kts|toml|properties|pro)$/.test(f.name) ? 'Gradle Scripts' : /\.xml$/.test(f.name) ? 'res' : /Test\.kt$/.test(f.name) ? 'com.example.bakery (test)' : 'com.example.bakery'; }, seen = [];
        lab.files.forEach(function (f) { var g = group(f); if (seen.indexOf(g) < 0) seen.push(g); });
        seen.sort(function (a, b) { return (a === 'Gradle Scripts') - (b === 'Gradle Scripts'); });
        h = '<div class="xt p">▾ ' + (lab.kmp ? app.toLowerCase() : 'app') + '</div>' + seen.map(function (g) {
          return '<div class="xt ' + (g === 'Gradle Scripts' ? 'p' : 'f') + '">▾ ' + esc(g) + '</div>' + lab.files.map(function (f, i) {
            if (group(f) !== g) return '';
            var open = f.code || f.view, tag = '<' + (open ? 'button type="button" data-f="' + i + '"' : 'div') + ' class="xt i' + (i === file ? ' on' : '') + (open ? '' : ' off') + '">';
            return tag + '<i class="' + kind(f.name) + '"></i><span>' + esc(f.name) + '</span>' + (/\{\{/.test((f.code || '') + (f.view ? f.view(S) : '')) ? '<u title="has parts you can change">M</u>' : '') + '</' + (open ? 'button' : 'div') + '>';
          }).join('');
        }).join('');
      }
      if (nav === 'find') {
        var q = query.toLowerCase(), res = q ? [].concat.apply([], lab.files.map(function (f) { return (f.code || '').split('\n').map(function (l, i) { l = l.replace(/\{\{(\w+)\}\}/g, function (_, k) { return S.v[k]; }); return { f: f.name, n: i + 1, l: l }; }).filter(function (r) { return r.l.toLowerCase().indexOf(q) >= 0; }); })) : [];
        h = '<input class="xc-find" type="search" placeholder="Text to find" aria-label="Find in files" value="' + esc(query) + '"><div class="xt h">' + (q ? res.length + ' match' + (res.length === 1 ? '' : 'es') : 'In project') + '</div>' + res.slice(0, 40).map(function (r) { return '<button type="button" class="xt r" data-go="' + esc(r.f) + '|' + r.n + '"><b>' + esc(r.f) + ' ' + r.n + '</b>' + esc(r.l.trim()) + '</button>'; }).join('');
      }
      if (nav === 'gemini') h = lab.agent.map(function (a, i) {
        var asked = S.asked[i], keys = Object.keys(a.set || {});
        return '<button type="button" class="as-ask" data-ask="' + i + '"' + (asked ? ' disabled' : '') + '>' + esc(a.ask) + '</button>' + (!asked ? '' : '<div class="as-say"><p>' + a.say + '</p>' + keys.map(function (k) { return '<pre>+ ' + esc(a.set[k]) + '</pre>'; }).join('') +
          (keys.length ? S.accepted[i] ? '<b>' + (S.accepted[i] === 'yes' ? 'Change accepted' : 'Change rejected') + '</b>' : '<button type="button" data-acc="' + i + '">Accept</button><button type="button" data-rej="' + i + '">Reject</button>' : '') + '</div>');
      }).join('');
      if (nav === 'inspect') h = !S.running ? '<p class="xc-empty">Run the app to inspect its layout</p>' : '<div class="as-tree"><div class="hd"><span>Component tree</span><span title="recompositions">recomp.</span><span title="skipped">skips</span></div>' + lab.tree(S).map(function (t) { return '<div class="' + (t.bad ? 'bad' : '') + '"><span style="padding-left:' + t.d * 9 + 'px">' + esc(t.name) + '</span><span>' + (t.n === undefined ? '' : t.n) + '</span><span>' + (t.skip === undefined ? '' : t.skip) + '</span></div>'; }).join('') + '</div>';
      $('.xc-nav').innerHTML = h;
    }
    function logLines(c) {
      var raw = S.ran && !errs().length && lab.log ? (lab.log(S) || []).slice() : [];
      if (c) raw = raw.concat(['E/AndroidRuntime: FATAL EXCEPTION: main', 'E/AndroidRuntime: Process: com.example.bakery, PID: 9214', 'E/AndroidRuntime: ' + c.msg], stack().map(function (f) { return 'E/AndroidRuntime:     at ' + f; }));
      return raw.map(function (l, i) { var m = /^(?:([VDIWE])\/)?(?:([\w.$-]+): )?([\s\S]*)$/.exec(l); return { lv: m[1] || 'D', tag: m[1] || m[2] ? m[2] || 'Bakery' : 'Bakery', msg: m[3], t: '09:41:' + ('0' + (7 + i) % 60).slice(-2) + '.' + (112 + i * 37 % 800) }; });
    }
    function matches(l) {
      return filter.trim().split(/\s+/).every(function (w) {
        var m = /^(level|tag|package|is):(.*)$/i.exec(w), order = 'VDIWE';
        if (!w || (m && m[1] === 'package')) return true;
        if (m && m[1] === 'level') return !m[2] || order.indexOf(l.lv) >= order.indexOf(m[2].charAt(0).toUpperCase());
        if (m && m[1] === 'is') return m[2] !== 'crash' || l.tag === 'AndroidRuntime';
        if (m && m[1] === 'tag') return l.tag.toLowerCase().indexOf(m[2].toLowerCase()) >= 0;
        return (l.tag + ' ' + l.msg).toLowerCase().indexOf(w.toLowerCase()) >= 0;
      });
    }
    function linkify(t) { return esc(t).replace(/\((\w+\.kts?):(\d+)\)/g, function (all, f, n) { return lab.files.some(function (x) { return x.name === f && x.code; }) ? '(<button type="button" class="as-link" data-go="' + f + '|' + n + '">' + f + ':' + n + '</button>)' : all; }); }
    function drawLog(c) { var ls = logLines(c), some = ls.filter(matches); $('.as-lines').innerHTML = some.map(function (l) { return '<div class="' + l.lv + '"><i>' + l.t + '</i><b>' + esc(l.tag) + '</b><u>' + l.lv + '</u><span>' + linkify(l.msg) + '</span></div>'; }).join('') || '<p class="xc-empty">' + (ls.length ? 'No line matches the filter' : S.ran ? 'No messages from the app' : 'Run the app to see its messages') + '</p>'; var o = $('.as-lines'); o.scrollTop = c ? 0 : o.scrollHeight; }
    function drawTool(es) {
      var c = crash(), live = S.running && !es.length, el = $('.as-tool'), bar = '<b>' + { build: 'Build', logcat: 'Logcat', debug: 'Debug', tests: 'Tests' }[tool] + '</b>';
      if (tool === 'build') {
        bar += '<span>' + (busy ? 'running…' : es.length ? app + ': failed' : buildLog ? app + ': finished' : 'Build Output') + '</span>';
        el.className = 'as-tool two';
        el.innerHTML = '<div class="as-list">' + (es.length ? '<p class="e">✕ ' + (S.synced === false ? 'Sync or build' : 'Build') + ' failed · ' + es.length + ' error' + (es.length > 1 ? 's' : '') + '</p>' + es.map(function (e) { return '<button type="button" data-go="' + esc(fileOf(e)) + '|' + e.line + '"><b>' + esc(fileOf(e)) + ':' + e.line + '</b> ' + esc(e.msg) + '</button>'; }).join('') : '<p class="k">' + (buildLog && !busy ? '✓ Build successful' : 'No errors') + '</p>') + '</div>' +
          '<div class="xc-out">' + (busy ? esc(busy) + '…' : (buildLog || ['Press ▶ to build and run the app.']).concat(es.length && buildLog ? es.map(function (e) { return 'e: file:///' + fileOf(e) + ':' + e.line + ' ' + e.msg; }).concat(['', 'BUILD FAILED in 1s']) : []).map(function (l) { return '<div class="' + (/^e:|FAILED/.test(l) ? 'e' : /SUCCESSFUL/.test(l) ? 'k' : '') + '">' + (esc(l) || '&nbsp;') + '</div>'; }).join('')) + '</div>';
      } else if (tool === 'logcat') {
        bar += '<label class="as-filter"><input type="text" spellcheck="false" autocomplete="off" aria-label="Logcat filter" value="' + esc(filter) + '"></label><button type="button" data-x="onlyerr">level:error</button><button type="button" data-x="all">all</button>';
        el.className = 'as-tool log'; el.innerHTML = '<div class="as-lines"></div>';
      } else if (tool === 'debug') {
        bar += '<button type="button" data-x="go" title="Resume" aria-label="Resume"' + (paused ? '' : ' disabled') + '>▶‖</button><button type="button" data-x="over" title="Step over" aria-label="Step over"' + (paused ? '' : ' disabled') + '>↷</button><span>' + (!live ? 'not running' : paused ? 'paused at line ' + paused.at : c ? 'stopped by a crash' : S.debugging ? 'connected, running' : 'running without the debugger') + '</span>';
        var vars = live && (paused || c) && lab.vars ? lab.vars(S) : {}, names = Object.keys(vars);
        el.className = 'as-tool two';
        el.innerHTML = '<div class="xc-vars">' + (paused || c ? stack().slice(0, 3).map(function (f, i) { return '<div class="' + (i ? 'dim' : '') + '">' + linkify(f) + '</div>'; }).join('') + '<hr>' : '') + (names.map(function (k) { return '<div><b>' + esc(k) + '</b> = ' + esc(show(vars[k])) + '</div>'; }).join('') || '<p class="xc-empty">' + (!live ? 'Click a line number to add a breakpoint, then press the bug button' : 'The app is running') + '</p>') + '</div>' +
          '<div class="xc-con"><div class="xc-out">' + out.map(function (l) { return '<div class="' + (/^error/.test(l) ? 'e' : '') + '">' + esc(l) + '</div>'; }).join('') + '</div><label class="xc-in"><span>Evaluate</span><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Evaluate an expression"></label></div>';
      } else {
        var ts = lab.tests(S), good = ts.filter(function (t) { return t.ok; }).length;
        bar += '<button type="button" data-x="test">▶ Run tests</button><span>' + (S.tested ? good + ' of ' + ts.length + ' passed' : ts.length + ' tests') + '</span>';
        el.className = 'as-tool'; el.innerHTML = '<div class="as-list wide">' + ts.map(function (t) { return '<p class="' + (S.tested ? t.ok ? 'k' : 'e' : '') + '">' + (S.tested ? t.ok ? '✓' : '✕' : '○') + ' ' + esc(t.name) + (S.tested && !t.ok && t.msg ? '<small>' + esc(t.msg) + '</small>' : '') + '</p>'; }).join('') + '</div>';
      }
      $('.xc-dbar').innerHTML = bar + '<button type="button" class="as-min" data-x="bottom" title="Hide" aria-label="Hide this tool window">—</button>';
      if (tool === 'logcat') drawLog(c);
      var o = win.querySelector('.as-tool .xc-out'); if (o) o.scrollTop = o.scrollHeight;
    }
    function draw() {
      var es = errs(), ok = !es.length, c = ok && crash(), live = S.running && ok, f = lab.files[file];
      closeList();
      win.className = 'xc as' + (win.classList.contains('full') ? ' full' : '') + (panes.left ? '' : ' no-left') + (panes.dev ? '' : ' no-canvas') + (panes.bottom ? '' : ' no-bottom');
      drawLeft(es); drawCode(es); drawTool(es);
      $('.xc-files').innerHTML = lab.files.map(function (x, i) { return x.code || x.view ? '<button type="button" role="tab" data-f="' + i + '" aria-selected="' + (i === file) + '"><i class="' + kind(x.name) + '"></i>' + esc(x.name) + '</button>' : ''; }).join('');
      var sy = $('.as-sync'); sy.hidden = S.synced !== false; sy.innerHTML = 'Gradle files have changed since the last project sync.<button type="button" data-x="sync">Sync Now</button>';
      $('.xc-act').className = 'xc-act' + (busy ? ' busy' : ok ? '' : ' bad');
      $('.xc-act').innerHTML = busy ? esc(busy) : !ok ? '<span>✕ ' + es.length + ' problem' + (es.length > 1 ? 's' : '') + '</span>' : c ? 'app crashed' : paused ? 'app paused' : live ? 'app is running' : 'Ready';
      $('[data-x=stop]').disabled = !live; $('.as-dev select').value = S.form; if (lab.kmp) $('.as-cfg').textContent = S.form === 'iphone' ? 'iosApp' : 'androidApp';
      // preview or Running Devices
      $('.xc-can').classList.toggle('hub', live);
      $('.xc-canbar').innerHTML = '<b>' + esc(live ? labels.sim || 'Running Devices' : labels.preview || 'Preview') + '</b><span>' + esc(live ? device() : ok ? '✓ Up-to-date' : 'out of date') + '</span>';
      $('.xc-canfoot').innerHTML = (forms.length > 1 || lab.onEnv || lab.rotates ? '<button type="button" data-x="rotate" title="Rotate the device" aria-label="Rotate the device">' + icon('rotate') + '</button>' : '') + '<button type="button" data-x="dark" aria-pressed="' + !!S.dark + '">' + (S.dark ? 'Dark' : 'Light') + '</button><button type="button" data-x="big" aria-pressed="' + !!S.big + '">' + (S.big ? 'Large text' : 'Normal text') + '</button>';
      var ph = $('.phone'); ph.className = 'phone ' + (S.form === 'iphone' ? 'ios' : 'and form-' + S.form) + (S.land ? ' land' : '') + (S.dark ? ' dark' : '') + (S.big ? ' big' : '');
      $('.ph-screen').innerHTML = busy ? '<div class="ph-paused"><span>' + esc(busy) + '</span></div>' : !ok ? '<div class="ph-paused"><b>Preview not available</b><span>Some issues were found while building. Fix the errors to see the preview.</span></div>' :
        c ? '<div class="as-home"><i></i><i></i><i></i><i></i></div><div class="ph-alert"><div><p><b>' + esc(app) + ' keeps stopping</b>Read the reason in Logcat.</p><button type="button" data-x="stop">Close app</button></div></div>' : lab.screen(S);
      $('.as-status').innerHTML = '<span>' + (lab.kmp ? [app].concat((f.dir || '').split('/'), f.name) : [app, 'app', /\.kt$/.test(f.name) ? 'java' : '', f.name]).filter(Boolean).map(esc).join(' › ') + '</span><span>' + (/\.kt$/.test(f.name) ? 'Kotlin' : kind(f.name) === 'gr' ? 'Gradle' : 'XML') + '</span><span>UTF-8</span><span>4 spaces</span>';
      var ml = $('.fw-missions'); ml.innerHTML = '';
      lab.missions.forEach(function (m, i) { var li = document.createElement('li'), d = false; try { d = m.done(S); } catch (e) { d = false; } li.className = d ? 'done' : ''; li.innerHTML = '<i>' + (d ? '✓' : i + 1) + '</i>'; li.appendChild(document.createTextNode(m.text)); ml.appendChild(li); });
    }

    /* ------------------------------------------------ code completion */
    function closeList() { var l = win.querySelector('.xc-list'); if (l) l.remove(); if (openSlot) openSlot.setAttribute('aria-expanded', 'false'); openSlot = null; }
    function openList(b) {
      var was = openSlot === b; closeList(); if (was) return;
      openSlot = b; b.setAttribute('aria-expanded', 'true');
      var k = b.getAttribute('data-k'), l = document.createElement('div'), lang = I.langOf(lab.files[file].name); l.className = 'xc-list'; l.setAttribute('role', 'listbox');
      l.innerHTML = lab.slots[k].options.map(function (o, i) { return '<button type="button" role="option" data-o="' + i + '" aria-selected="' + (o === S.v[k]) + '"><i>' + badge(o) + '</i><code>' + I.hl(o, lang) + '</code></button>'; }).join('');
      win.appendChild(l);
      var w = win.getBoundingClientRect(), r = b.getBoundingClientRect(), x = Math.max(8, Math.min(r.left - w.left, w.width - l.offsetWidth - 8)), y = r.bottom - w.top + 4;
      if (y + l.offsetHeight > w.height - 6) y = Math.max(6, r.top - w.top - l.offsetHeight - 4);
      l.style.left = x + 'px'; l.style.top = y + 'px';
      (l.querySelector('[aria-selected=true]') || l.firstChild).focus({ preventScroll: true });
    }
    function change(k, v) { paused = null; buildLog = null; K.setSlot(lab, S, k, v); }
    function choose(i) { var k = openSlot.getAttribute('data-k'); closeList(); change(k, lab.slots[k].options[i]); if (errs().length) { tool = 'build'; } draw(); var b = codeEl.querySelector('[data-k="' + k + '"]'); if (b) b.focus({ preventScroll: true }); }

    var ACT = {
      run: function () { doRun(false); }, debug: function () { doRun(true); }, test: doTest, sync: doSync, go: go, over: stepOver,
      stop: function () { clearTimeout(timer); busy = ''; paused = null; S.running = false; draw(); },
      zoom: function () {   // the full-size window moves to the end of the page, so nothing on the page can cover it
        var full = !shell;
        if (full) { spot = document.createComment('studio'); win.parentNode.insertBefore(spot, win); shell = document.createElement('div'); shell.className = 'fw-ide-lab xc-shell'; document.body.appendChild(shell); shell.appendChild(win); window.addEventListener('hashchange', ACT.zoom); }
        else { spot.parentNode.replaceChild(win, spot); shell.remove(); shell = null; window.removeEventListener('hashchange', ACT.zoom); }
        win.classList.toggle('full', full); document.documentElement.classList.toggle('xc-lock', full); draw(); win.focus({ preventScroll: true });
      },
      bottom: function () { panes.bottom = false; draw(); },
      onlyerr: function () { filter = 'package:mine level:error'; draw(); }, all: function () { filter = 'package:mine'; draw(); },
      rotate: function () { env('land', !S.land); }, dark: function () { env('dark', !S.dark); }, big: function () { env('big', !S.big); }
    };
    win.addEventListener('click', function (e) {
      var b = e.target.closest('button,[data-tap]'), a;
      if (!b) { closeList(); return; }
      if (b.hasAttribute('data-o')) return choose(+b.getAttribute('data-o'));
      if (b.hasAttribute('data-k')) return openList(b);
      closeList();
      if ((a = b.getAttribute('data-x'))) ACT[a]();
      else if ((a = b.getAttribute('data-n'))) { if (nav === a && panes.left) panes.left = false; else { nav = a; panes.left = true; } draw(); if (a === 'find' && panes.left) $('.xc-find').focus({ preventScroll: true }); }
      else if ((a = b.getAttribute('data-t'))) { if (tool === a && panes.bottom) panes.bottom = false; else { tool = a; panes.bottom = true; } draw(); }
      else if ((a = b.getAttribute('data-f'))) { file = +a; draw(); codeEl.scrollTop = 0; }
      else if ((a = b.getAttribute('data-go'))) { a = a.split('|'); goto(a[0], a[1]); }
      else if ((a = b.getAttribute('data-b'))) { bps[a] = !bps[a]; draw(); }
      else if ((a = b.getAttribute('data-ask'))) { S.asked[a] = true; draw(); }
      else if ((a = b.getAttribute('data-acc'))) { K.agent(lab, S, +a); buildLog = null; paused = null; draw(); }
      else if ((a = b.getAttribute('data-rej'))) { S.accepted[a] = 'no'; draw(); }
      else if ((a = b.getAttribute('data-tap'))) doTap(a);
    });
    win.addEventListener('change', function (e) { if (e.target.closest('.as-dev')) { S.running = false; env('form', e.target.value); } });
    win.addEventListener('input', function (e) {
      if (e.target.closest('.as-filter')) { filter = e.target.value; drawLog(crash()); return; }
      if (!e.target.classList.contains('xc-find')) return;
      query = e.target.value; drawLeft(errs()); var q = $('.xc-find'); q.focus({ preventScroll: true }); q.setSelectionRange(query.length, query.length);
    });
    win.addEventListener('keydown', function (e) {
      var k = e.key;
      if (openSlot && (k === 'ArrowDown' || k === 'ArrowUp')) { e.preventDefault(); var os = [].slice.call(win.querySelector('.xc-list').children), i = os.indexOf(document.activeElement) + (k === 'ArrowDown' ? 1 : -1); os[(i + os.length) % os.length].focus({ preventScroll: true }); return; }
      if (k === 'Escape') { if (openSlot) { var s = openSlot; closeList(); s.focus({ preventScroll: true }); } else if (win.classList.contains('full')) ACT.zoom(); return; }
      if (k === 'Enter' && e.target.closest('.xc-in')) { var v = e.target.value; e.target.value = ''; evaluate(v); return; }
      var ctrl = e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey, shift = e.shiftKey && !e.ctrlKey;
      if ((ctrl && k === 'r') || (shift && k === 'F10')) { e.preventDefault(); doRun(false); }
      else if ((ctrl && k === 'd') || (shift && k === 'F9')) { e.preventDefault(); doRun(true); }
      else if ((ctrl || e.metaKey) && k === 'F2') { e.preventDefault(); ACT.stop(); }
    });
    function reset() { clearTimeout(timer); S = K.fresh(lab); busy = ''; out = []; buildLog = null; bps = {}; paused = null; hintAt = 0; file = 0; nav = lab.nav || 'project'; tool = lab.tool || 'build'; filter = 'package:mine'; $('.xc-hint').textContent = ''; draw(); }
    $('[data-a=reset]').addEventListener('click', reset);
    $('[data-a=hint]').addEventListener('click', function () {
      var st = (lab.solution || [])[hintAt], el = st && st.tap && win.querySelector('[data-tap="' + st.tap + '"]'), e = st && st.env;
      $('.xc-hint').textContent = 'Hint: ' + (!st ? 'You have seen every step of one solution.' : st.set ? Object.keys(st.set).map(function (k) { return 'choose  ' + st.set[k]; }).join('  and  ') + '.' : st.run ? 'press ▶ Run.' : st.debug ? 'press the bug button to run with the debugger.' : st.sync ? 'press Sync Now.' : st.rotate ? 'rotate the device with the button under it.' :
        st.agent !== undefined ? 'open Gemini on the left edge, ask "' + lab.agent[st.agent].ask + '"' + (lab.agent[st.agent].set ? ' and accept the change.' : '.') : e ? (e.form ? 'pick the ' + e.form + ' in the device list.' : 'use the buttons under the device to change its settings.') : st.test ? 'open Tests at the bottom left and run them.' : 'tap "' + ((el && el.textContent.trim()) || st.tap) + '" on the phone.');
      if (st) hintAt++;
    });
    panes.left = root.clientWidth > 700 || root.clientWidth === 0;
    reset();
    return root;
  };
})();

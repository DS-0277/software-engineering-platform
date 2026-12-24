/*
 * Frameworks, Libraries & Tools · the simulated Xcode window, for every FWIDE lab with ide: 'xcode'.
 *
 * It follows Xcode 27: toolbar (Run, Stop, scheme, activity view), navigators (project, find, issues, tests, debug,
 * breakpoints), a jump bar, breakpoints in the gutter, inline errors, code completion for the parts that can be
 * changed, a preview canvas with appearance and text size, Device Hub while the app runs, and a debug area with
 * variables and an (lldb) console. The green light makes the window fill the page.
 * Shortcuts while the window has the focus: ⌘B build, ⌘R run, ⌘. stop, ⌘U test.
 *
 * On top of the lab format in fwide.js, a lab may have:
 *   vars(s): { name: value }            shown in the variables view; p name and po name answer in the console
 *   stops: { run: [lines], tap: { action: [lines] } }   lines of the first file that run then; breakpoints work there
 *   crash(s): null | { line, file?, msg, stack: [names] }
 *   tests(s): [{ name, ok, msg? }]      fills the test navigator; s.tested is true after a test run; onTest(s) runs after each test run
 *   files: [{ name, view(s) }]          a settings page (HTML, may use {{slot}}) in place of code
 *   steps with { test: true } in `solution` run the tests
 */
(function () {
  'use strict';
  var I = window.FWIDE, K = I.core, esc = I.esc;

  var ICON = {
    files: 'M2 4h5l1.5 2H14v7H2z', find: 'M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9M10.5 10.5L14 14', issues: 'M8 2l6.5 11.5h-13zM8 6v4M8 11.6v.4',
    tests: 'M8 1.8L14.2 8 8 14.2 1.8 8zM5.5 8l1.8 1.8L10.6 6.3', debug: 'M2 4h12M2 8h12M2 12h12M5 3v2M10 7v2M7 11v2', breaks: 'M2 5h8l4 3-4 3H2z',
    left: 'M2 3h12v10H2zM6 3v10', canvas: 'M2 3h12v10H2zM10 3v10', bottom: 'M2 3h12v10H2zM2 10h12'
  };
  function icon(k) { return '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>'; }
  function badge(o) { return /^\.?\w*[a-z]\w*\(|^\./.test(o) ? 'M' : /^@/.test(o) ? '@' : /^[A-Z]/.test(o) ? 'S' : 'V'; }
  function show(v) {
    if (v === null || v === undefined) return { t: 'Optional', v: 'nil' };
    if (Array.isArray(v)) return { t: 'Array', v: v.length + ' values' };
    if (typeof v === 'number') return { t: v % 1 ? 'Double' : 'Int', v: String(v) };
    if (typeof v === 'boolean') return { t: 'Bool', v: String(v) };
    if (typeof v === 'object') return { t: v.type || 'Any', v: String(v.value) };
    return { t: 'String', v: '"' + v + '"' };
  }

  I.mountXcode = function (host, lab) {
    var app = lab.project || 'App', device = lab.device || 'iPhone 17', first = lab.files[0].name;
    var labels = Object.assign({ preview: 'Canvas · Preview', sim: 'Device Hub' }, lab.labels || {});
    var S, file = 0, nav = 'files', busy = '', stamp = '', out, bps = {}, paused = null, dark = false, big = false, query = '', hintAt = 0, timer = 0, openSlot = null, panes = { left: true, canvas: true, bottom: true };
    var root = document.createElement('div'); root.className = 'fw-ide-lab'; host.appendChild(root);
    root.innerHTML = '<div class="fw-head"><div class="fw-kicker"></div><h3></h3><p></p></div><ul class="fw-missions"></ul>' +
      '<div class="xc" tabindex="-1"><div class="xc-bar"><button type="button" class="xc-lights" data-x="zoom" title="Fill the page" aria-label="Fill the page with the Xcode window"><i></i><i></i><i></i></button>' +
      '<button type="button" class="xc-b" data-x="left" title="Navigator">' + icon('left') + '</button><button type="button" class="xc-b xc-run" data-x="run" title="Run (⌘R)" aria-label="Run">▶</button><button type="button" class="xc-b" data-x="stop" title="Stop (⌘.)" aria-label="Stop">■</button>' +
      '<span class="xc-scheme"><b>' + esc(app) + '</b><i>›</i>' + esc(device) + '</span><span class="xc-act" aria-live="polite"></span>' +
      '<button type="button" class="xc-b" data-x="bottom" title="Debug area">' + icon('bottom') + '</button><button type="button" class="xc-b" data-x="canvas" title="Canvas">' + icon('canvas') + '</button></div>' +
      '<div class="xc-main"><div class="xc-left"><div class="xc-tabs" role="tablist"></div><div class="xc-nav"></div></div><div class="xc-ed"><div class="xc-files" role="tablist"></div><div class="xc-jump"></div><div class="xc-code"></div></div>' +
      '<div class="xc-can"><div class="xc-canbar"></div><div class="xc-stage"><div class="phone ios"><div class="ph-screen"></div></div></div><div class="xc-canfoot"></div></div></div>' +
      '<div class="xc-dbg"><div class="xc-dbar"></div><div class="xc-dmain"><div class="xc-vars"></div><div class="xc-con"><div class="xc-out"></div><label class="xc-in"><span>(lldb)</span><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Debugger command"></label></div></div></div></div>' +
      '<div class="fw-term-foot"><button type="button" data-a="reset">Start over</button><button type="button" data-a="hint">Show a hint</button><span class="tip">Click the underlined code to choose something else, press ▶ and use the phone. The green light makes the window larger.</span></div><p class="xc-hint" aria-live="polite"></p>';
    var win = root.querySelector('.xc'), codeEl = root.querySelector('.xc-code'), shell = null, spot = null;
    function $(q) { return win.querySelector(q) || root.querySelector(q); }
    $('.fw-kicker').textContent = lab.kicker || 'Simulated Xcode';
    $('h3').textContent = lab.title; $('.fw-head p').innerHTML = lab.brief;

    function errs() { return K.errorsOf(lab, S); }
    function crash() { return S.running && lab.crash ? lab.crash(S) : null; }
    function fileOf(e) { return e.file || first; }
    function goto(name, line) { lab.files.forEach(function (f, i) { if (f.name === name) file = i; }); draw(); var el = codeEl.querySelector('[data-l="' + line + '"]'); if (el) { codeEl.scrollTop = el.offsetTop - codeEl.offsetTop - 80; el.classList.add('flash'); } }
    function stopLines() { var all = {}, st = lab.stops || {}; (st.run || []).forEach(function (l) { all[l] = 1; }); Object.keys(st.tap || {}).forEach(function (k) { st.tap[k].forEach(function (l) { all[l] = 1; }); }); return all; }

    /* ------------------------------------------------ building, running, pausing */
    function later(text, then) { clearTimeout(timer); busy = text[0]; draw(); var i = 0; (function step() { timer = setTimeout(function () { if (++i < text.length) { busy = text[i]; draw(); step(); } else { busy = ''; then(); } }, 260); })(); }
    function now() { var d = new Date(); return 'Today at ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
    function build(then) {
      paused = null; S.running = false;
      later(['Building ' + app + '…', 'Compiling ' + first, 'Linking ' + app], function () {
        stamp = now();
        if (errs().length) { S.errorsSeen = true; nav = 'issues'; draw(); } else { if (then) then(); draw(); }
      });
    }
    function hits(lines) { return (lines || []).filter(function (l) { return bps[l]; }); }
    function stopAt(lines, then) { var h = hits(lines); if (!h.length) { then(); return; } paused = { lines: lines, at: h[0], then: then }; nav = 'debug'; file = 0; panes.bottom = true; }
    function go() { var p = paused; paused = null; if (p) p.then(); draw(); }
    function stepOver() { var i = paused.lines.indexOf(paused.at); if (i + 1 < paused.lines.length) paused.at = paused.lines[i + 1]; else return go(); draw(); }
    function doRun() { build(function () { out = []; K.run(lab, S); stopAt((lab.stops || {}).run, function () { if (crash()) nav = 'debug'; }); }); }
    function doTest() { build(function () { later(['Testing ' + app + '…'], function () { S.tested = true; if (lab.onTest) lab.onTest(S); nav = 'tests'; draw(); }); }); }
    function doTap(a) { if (paused || busy) return; stopAt(((lab.stops || {}).tap || {})[a], function () { K.tap(lab, S, a); if (crash()) nav = 'debug'; }); draw(); }
    function command(line) {
      line = line.trim(); if (!line) return; out.push('(lldb) ' + line);
      var c = crash(), m = /^(p|po|v|print)\s+(.+)$/.exec(line), vars = lab.vars ? lab.vars(S) : {};
      if (line === 'bt') { if (c || paused) stack().forEach(function (f, i) { out.push('  ' + (i ? '  ' : '* ') + 'frame #' + i + ': ' + f); }); else out.push('error: Command requires a process which is currently stopped.'); }
      else if (line === 'help') out.push('p name    print a value', 'po name   print its description', 'bt        show the call stack', 'c         continue', 'n         step over');
      else if (!S.running) out.push('error: The app is not running.');
      else if (line === 'c' || line === 'continue') { if (paused) return go(); out.push('error: Process is running.'); }
      else if (line === 'n' || line === 'next') { if (paused) return stepOver(); out.push('error: Process is running.'); }
      else if (m) { var k = m[2].trim(); if (Object.prototype.hasOwnProperty.call(vars, k)) { var r = show(vars[k]); out.push(m[1] === 'po' ? r.v.replace(/^"|"$/g, '') : '(' + r.t + ') ' + r.v); } else out.push('error: Cannot find \'' + k.split('.')[0] + '\' in scope'); }
      else out.push('error: \'' + line.split(' ')[0] + '\' is not a command this simulated debugger knows. Try help.');
      draw(); $('.xc-in input').focus({ preventScroll: true });
    }
    function stack() { var c = crash(); if (c) return c.stack || [first + ':' + c.line]; return [first.replace('.swift', '') + '.body.getter at ' + first + ':' + paused.at, 'ViewBodyAccessor.updateBody', app + 'App.main']; }

    /* ------------------------------------------------ drawing */
    function slotHtml(k) { return '<button type="button" class="xc-slot" data-k="' + k + '" aria-haspopup="listbox" title="Choose the code">' + I.hl(S.v[k], I.langOf(lab.files[file].name)) + '</button>'; }
    function fill(text, lang) {
      var html = '', last = 0;
      text.replace(/\{\{(\w+)\}\}/g, function (all, k, at) { html += (lang ? I.hl(text.slice(last, at), lang) : text.slice(last, at)) + slotHtml(k); last = at + all.length; return all; });
      return html + (lang ? I.hl(text.slice(last), lang) : text.slice(last));
    }
    function drawCode(es) {
      var f = lab.files[file], c = crash(), can = file === 0 ? stopLines() : {}, by = {}, top = codeEl.scrollTop;
      if (f.view) { codeEl.innerHTML = '<div class="xc-page">' + fill(f.view(S)) + '</div>'; }
      else {
        es.forEach(function (e) { if (fileOf(e) === f.name) (by[e.line] = by[e.line] || []).push(e.msg); });
        codeEl.innerHTML = f.code.split('\n').map(function (ln, i) {
          var n = i + 1, bad = by[n], boom = c && n === c.line && (c.file || first) === f.name, here = paused && file === 0 && paused.at === n;
          var g = can[n] ? '<button type="button" class="xc-ln' + (bps[n] ? ' bp' : '') + '" data-b="' + n + '" title="Breakpoint">' + n + '</button>' : '<span class="xc-ln">' + n + '</span>';
          return '<div class="xl' + (bad || boom ? ' bad' : '') + (here ? ' here' : '') + '" data-l="' + n + '">' + g + '<code style="--in:' + Math.max(0, ln.search(/\S/)) + '">' + (fill(ln, I.langOf(f.name)) || ' ') + '</code>' +
            (bad ? '<em>✕ ' + esc(bad.join(' · ')) + '</em>' : boom ? '<em>✕ Thread 1: ' + esc(c.msg) + '</em>' : here ? '<em class="g">Thread 1: breakpoint 1.1</em>' : '') + '</div>';
        }).join('');
      }
      codeEl.scrollTop = top;
    }
    function drawNav(es) {
      var tabs = [['files', 'Project'], ['find', 'Find'], ['issues', 'Issues']].concat(lab.tests ? [['tests', 'Tests']] : [], [['debug', 'Debug']], lab.stops ? [['breaks', 'Breakpoints']] : []), c = crash(), h = '';
      $('.xc-tabs').innerHTML = tabs.map(function (t) { return '<button type="button" role="tab" data-n="' + t[0] + '" aria-selected="' + (nav === t[0]) + '" title="' + t[1] + ' navigator" aria-label="' + t[1] + ' navigator">' + icon(t[0]) + (t[0] === 'issues' && es.length ? '<sup>' + es.length + '</sup>' : '') + '</button>'; }).join('');
      if (nav === 'files') h = '<div class="xt p">▾ ' + esc(app) + '</div><div class="xt f">▾ ' + esc(app) + '</div>' + lab.files.map(function (f, i) {
        var open = f.code || f.view, tag = '<' + (open ? 'button type="button" data-f="' + i + '"' : 'div') + ' class="xt i' + (i === file ? ' on' : '') + (open ? '' : ' off') + '">';
        return tag + '<i class="' + (/\.swift$/.test(f.name) ? 'sw' : 'ot') + '"></i><span>' + esc(f.name.replace(/\.swift$/, '')) + '</span>' + (/\{\{/.test((f.code || '') + (f.view ? f.view(S) : '')) ? '<u title="has parts you can change">M</u>' : '') + '</' + (open ? 'button' : 'div') + '>'; }).join('');
      if (nav === 'find') {
        var q = query.toLowerCase(), res = q ? [].concat.apply([], lab.files.map(function (f) { return (f.code || '').split('\n').map(function (l, i) { l = l.replace(/\{\{(\w+)\}\}/g, function (_, k) { return S.v[k]; }); return { f: f.name, n: i + 1, l: l }; }).filter(function (r) { return r.l.toLowerCase().indexOf(q) >= 0; }); })) : [];
        h = '<input class="xc-find" type="search" placeholder="Find in project" aria-label="Find in project" value="' + esc(query) + '"><div class="xt h">' + (q ? res.length + ' result' + (res.length === 1 ? '' : 's') : 'Text ▸ Containing') + '</div>' + res.slice(0, 40).map(function (r) { return '<button type="button" class="xt r" data-go="' + esc(r.f) + '|' + r.n + '"><b>' + esc(r.f) + ':' + r.n + '</b>' + esc(r.l.trim()) + '</button>'; }).join('');
      }
      if (nav === 'issues') h = es.length ? '<div class="xt h">Buildtime (' + es.length + ')</div>' + es.map(function (e) { return '<button type="button" class="xt r e" data-go="' + esc(fileOf(e)) + '|' + e.line + '"><b>✕ ' + esc(fileOf(e)) + ':' + e.line + '</b>' + esc(e.msg) + '</button>'; }).join('')
        : c ? '<div class="xt h">Runtime (1)</div><button type="button" class="xt r e" data-go="' + esc(c.file || first) + '|' + c.line + '"><b>✕ Thread 1</b>' + esc(c.msg) + '</button>' : '<p class="xc-empty">No Issues</p>';
      if (nav === 'tests') { var ts = lab.tests(S); h = '<button type="button" class="xt t" data-x="test">▶ ' + esc(app) + 'Tests</button>' + ts.map(function (t) { return '<div class="xt r ' + (S.tested ? t.ok ? 'ok' : 'e' : '') + '"><b>' + (S.tested ? t.ok ? '✓' : '✕' : '◇') + ' ' + esc(t.name) + '</b>' + (S.tested && !t.ok ? esc(t.msg || '') : '') + '</div>'; }).join(''); }
      if (nav === 'debug') h = !S.running ? '<p class="xc-empty">Not running</p>' : '<div class="xt p">▾ ' + esc(app) + '</div><div class="xt g"><span>CPU</span>' + (paused || c ? '0%' : '2%') + '</div><div class="xt g"><span>Memory</span>' + (38 + (S.runs % 5)) + ' MB</div>' + (paused || c ? '<div class="xt h">Thread 1 · ' + (c ? 'stopped by a crash' : 'breakpoint 1.1') + '</div>' + stack().map(function (f, i) { return '<div class="xt r"><b>' + i + '</b> ' + esc(f) + '</div>'; }).join('') : '<div class="xt h">Running</div>');
      if (nav === 'breaks') { var b = Object.keys(bps).filter(function (k) { return bps[k]; }); h = b.length ? '<div class="xt h">' + esc(first) + '</div>' + b.map(function (n) { return '<button type="button" class="xt r" data-go="' + esc(first) + '|' + n + '"><b>line ' + n + '</b></button>'; }).join('') : '<p class="xc-empty">Click a blue line number to add a breakpoint</p>'; }
      $('.xc-nav').innerHTML = h;
    }
    function draw() {
      var es = errs(), ok = !es.length, c = ok && crash(), live = S.running && ok, f = lab.files[file];
      closeList();
      win.className = 'xc' + (win.classList.contains('full') ? ' full' : '') + (panes.left ? '' : ' no-left') + (panes.canvas ? '' : ' no-canvas') + (panes.bottom ? '' : ' no-bottom');
      drawNav(es); drawCode(es);
      $('.xc-files').innerHTML = lab.files.map(function (x, i) { return x.code || x.view ? '<button type="button" role="tab" data-f="' + i + '" aria-selected="' + (i === file) + '">' + esc(x.name.replace(/\.swift$/, '')) + '</button>' : ''; }).join('');
      $('.xc-jump').innerHTML = [app, app, f.name].concat(/var body/.test(f.code || '') ? ['body'] : []).map(esc).join('<i>›</i>');
      $('.xc-act').className = 'xc-act' + (busy ? ' busy' : ok ? '' : ' bad');
      $('.xc-act').innerHTML = busy ? esc(busy) : !ok ? '<b>Build Failed</b> <span>✕ ' + es.length + '</span>' : c ? '<b>' + esc(app) + '</b> stopped: crash' : paused ? '<b>' + esc(app) + '</b> paused' : live ? 'Running <b>' + esc(app) + '</b> on ' + esc(device) : stamp ? '<b>Build Succeeded</b> <span>' + stamp + '</span>' : '<b>' + esc(app) + '</b>: Ready';
      $('[data-x=stop]').disabled = !live;
      // canvas or Device Hub
      $('.xc-can').classList.toggle('hub', live);
      $('.xc-canbar').innerHTML = live ? '<b>' + esc(labels.sim) + '</b><span>' + esc(device) + ' · iOS 27.2</span>' : '<b>' + esc(labels.preview) + '</b><span>' + esc(device) + '</span>';
      $('.xc-canfoot').innerHTML = '<button type="button" data-x="dark" aria-pressed="' + dark + '">' + (dark ? 'Dark' : 'Light') + '</button><button type="button" data-x="big" aria-pressed="' + big + '">' + (big ? 'Large text' : 'Normal text') + '</button>';
      var ph = $('.phone'), scr = $('.ph-screen'); ph.classList.toggle('dark', dark); ph.classList.toggle('big', big);
      scr.innerHTML = busy ? '<div class="ph-paused"><span>' + esc(busy) + '</span></div>' : !ok ? '<div class="ph-paused"><b>Preview paused</b><span>Fix the build errors to resume the preview.</span></div>' : lab.screen(S);
      // debug area
      $('.xc-dbar').innerHTML = '<button type="button" data-x="go" title="Continue" aria-label="Continue"' + (paused ? '' : ' disabled') + '>▶‖</button><button type="button" data-x="over" title="Step over" aria-label="Step over"' + (paused ? '' : ' disabled') + '>↷</button><span>' + (live ? esc(app) + (paused || c ? ' › Thread 1 › 0 ' + esc(stack()[0]) : '') : 'No process') + '</span>';
      var vars = live && lab.vars ? lab.vars(S) : {}, names = Object.keys(vars);
      $('.xc-vars').innerHTML = names.map(function (k) { var r = show(vars[k]); return '<div><b>' + esc(k) + '</b> <i>(' + esc(r.t) + ')</i> ' + esc(r.v) + '</div>'; }).join('') || '<p class="xc-empty">' + (live ? 'No variables' : 'Not running') + '</p>';
      var lines = (ok && lab.log ? lab.log(S) || [] : []).concat(c ? ['Thread 1: ' + c.msg] : []).concat(out);
      var o = $('.xc-out'); o.innerHTML = lines.map(function (l) { return '<div class="' + (/Fatal error|^error|^✕/.test(l) ? 'e' : '') + '">' + esc(l) + '</div>'; }).join(''); o.scrollTop = o.scrollHeight;
      var ml = $('.fw-missions'); ml.innerHTML = '';
      lab.missions.forEach(function (m, i) { var li = document.createElement('li'), d = false; try { d = m.done(S); } catch (e) { d = false; } li.className = d ? 'done' : ''; li.innerHTML = '<i>' + (d ? '✓' : i + 1) + '</i>'; li.appendChild(document.createTextNode(m.text)); ml.appendChild(li); });
    }

    /* ------------------------------------------------ code completion */
    function closeList() { var l = $('.xc-list'); if (l) l.remove(); if (openSlot) openSlot.setAttribute('aria-expanded', 'false'); openSlot = null; }
    function openList(b) {
      var was = openSlot === b; closeList(); if (was) return;
      openSlot = b; b.setAttribute('aria-expanded', 'true');
      var k = b.getAttribute('data-k'), l = document.createElement('div'); l.className = 'xc-list'; l.setAttribute('role', 'listbox');
      l.innerHTML = lab.slots[k].options.map(function (o, i) { return '<button type="button" role="option" data-o="' + i + '" aria-selected="' + (o === S.v[k]) + '"><i>' + badge(o) + '</i><code>' + I.hl(o, 'swift') + '</code></button>'; }).join('');
      win.appendChild(l);
      var w = win.getBoundingClientRect(), r = b.getBoundingClientRect(), x = Math.max(8, Math.min(r.left - w.left, w.width - l.offsetWidth - 8)), y = r.bottom - w.top + 4;
      if (y + l.offsetHeight > w.height - 6) y = Math.max(6, r.top - w.top - l.offsetHeight - 4);
      l.style.left = x + 'px'; l.style.top = y + 'px';
      (l.querySelector('[aria-selected=true]') || l.firstChild).focus({ preventScroll: true });
    }
    function choose(i) { var k = openSlot.getAttribute('data-k'); closeList(); S.tested = false; paused = null; K.setSlot(lab, S, k, lab.slots[k].options[i]); draw(); var b = codeEl.querySelector('[data-k="' + k + '"]'); if (b) b.focus({ preventScroll: true }); }

    var ACT = {
      run: doRun, test: doTest, go: go, over: stepOver,
      stop: function () { clearTimeout(timer); busy = ''; paused = null; S.running = false; draw(); },
      zoom: function () {   // the full-size window moves to the end of the page, so nothing on the page can cover it
        var full = !shell;
        if (full) { spot = document.createComment('xcode'); win.parentNode.insertBefore(spot, win); shell = document.createElement('div'); shell.className = 'fw-ide-lab xc-shell'; document.body.appendChild(shell); shell.appendChild(win); window.addEventListener('hashchange', ACT.zoom); }
        else { spot.parentNode.replaceChild(win, spot); shell.remove(); shell = null; window.removeEventListener('hashchange', ACT.zoom); }
        win.classList.toggle('full', full); document.documentElement.classList.toggle('xc-lock', full); draw(); win.focus({ preventScroll: true });
      },
      left: function () { panes.left = !panes.left; draw(); }, canvas: function () { panes.canvas = !panes.canvas; draw(); }, bottom: function () { panes.bottom = !panes.bottom; draw(); },
      dark: function () { dark = !dark; draw(); }, big: function () { big = !big; draw(); }
    };
    win.addEventListener('click', function (e) {
      var b = e.target.closest('button,[data-tap]'), a;
      if (!b) { closeList(); return; }
      if (b.hasAttribute('data-o')) return choose(+b.getAttribute('data-o'));
      if (b.hasAttribute('data-k')) return openList(b);
      closeList();
      if ((a = b.getAttribute('data-x'))) ACT[a]();
      else if ((a = b.getAttribute('data-n'))) { nav = a; draw(); if (a === 'find') $('.xc-find').focus({ preventScroll: true }); }
      else if ((a = b.getAttribute('data-f'))) { file = +a; draw(); codeEl.scrollTop = 0; }
      else if ((a = b.getAttribute('data-go'))) { a = a.split('|'); goto(a[0], a[1]); }
      else if ((a = b.getAttribute('data-b'))) { bps[a] = !bps[a]; draw(); }
      else if ((a = b.getAttribute('data-tap'))) doTap(a);
    });
    win.addEventListener('input', function (e) { if (!e.target.classList.contains('xc-find')) return; query = e.target.value; drawNav(errs()); var q = $('.xc-find'); q.focus({ preventScroll: true }); q.setSelectionRange(query.length, query.length); });
    win.addEventListener('keydown', function (e) {
      var cmd = e.metaKey || e.ctrlKey, k = e.key;
      if (openSlot && (k === 'ArrowDown' || k === 'ArrowUp')) { e.preventDefault(); var os = [].slice.call($('.xc-list').children), i = os.indexOf(document.activeElement) + (k === 'ArrowDown' ? 1 : -1); os[(i + os.length) % os.length].focus({ preventScroll: true }); return; }
      if (k === 'Escape') { if (openSlot) { var s = openSlot; closeList(); s.focus({ preventScroll: true }); } else if (win.classList.contains('full')) ACT.zoom(); return; }
      if (k === 'Enter' && e.target.closest('.xc-in')) { var v = e.target.value; e.target.value = ''; command(v); return; }
      if (!cmd || e.shiftKey || e.altKey) return;
      if (k === 'r') { e.preventDefault(); doRun(); } else if (k === 'b') { e.preventDefault(); build(); } else if (k === '.') { e.preventDefault(); ACT.stop(); } else if (k === 'u' && lab.tests) { e.preventDefault(); doTest(); }
    });
    function reset() { clearTimeout(timer); S = K.fresh(lab); busy = ''; stamp = ''; out = []; bps = {}; paused = null; hintAt = 0; file = 0; nav = errs().length ? 'issues' : 'files'; $('.xc-hint').textContent = ''; draw(); }
    $('[data-a=reset]').addEventListener('click', reset);
    $('[data-a=hint]').addEventListener('click', function () {
      var st = (lab.solution || [])[hintAt], el = st && st.tap && win.querySelector('[data-tap="' + st.tap + '"]');
      $('.xc-hint').textContent = 'Hint: ' + (!st ? 'You have seen every step of one solution.' : st.set ? Object.keys(st.set).map(function (k) { return 'choose  ' + st.set[k]; }).join('  and  ') + '.' : st.run ? 'press ▶ Run.' : st.test ? 'run the tests, with ⌘U or in the test navigator.' : 'tap "' + ((el && el.textContent.trim()) || st.tap) + '" on the phone.');
      if (st) hintAt++;
    });
    panes.left = root.clientWidth > 700 || root.clientWidth === 0;
    reset();
    return root;
  };
})();

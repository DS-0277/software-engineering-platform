/*
 * kmpframe.js: a phone (or a wider window) that shows a real Compose Multiplatform app, next to its code with switches.
 *
 *   lesson.screens   [{ id, app, title, brief, after?, knobs?, tryit?, picks? }]   app: an id from compose/apps.js, placed by visuals/visuals.js
 *   knobs: 'os' (iPhone or Android), 'dark', 'text', 'lang' (English, German, French), 'rtl' (right to left), 'back' (the phone's back), 'offline',
 *          'width' (phone, tablet, desktop), 'count' (how often each part of the screen ran)
 *
 * Every version of an app was compiled beforehand (tools/build-kmp.js) into one program in compose/vendor/. It runs in an iframe of its own,
 * where fetch and XMLHttpRequest answer from those files, so it also works offline and from file://.
 */
(function () {
  'use strict';
  var here = (document.currentScript && document.currentScript.src) || location.href, BASE = here.replace(/[^\/]*$/, '') + 'compose/vendor/';
  var SIZES = { phone: [330, 620], tablet: [700, 520], desktop: [960, 520] };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, cls, fn) { var b = el('button', 'btn small' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function load(file) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = BASE + file; s.onload = function () { s.remove(); ok(); }; s.onerror = function () { no(new Error('Could not load ' + file + '.')); }; document.head.appendChild(s); }); }

  /* the program, unpacked once for all phones */
  var files = null;
  function program() {
    if (files) return files;
    files = load('list.js').then(function () { return Promise.all(window.KMP_FILES.list.map(load)); }).then(function () {
      var F = window.KMP_FILES, names = Object.keys(F).filter(function (n) { return n !== 'list'; }), out = {};
      return Promise.all(names.map(function (n) {
        var bin = atob(F[n]), b = new Uint8Array(bin.length); F[n] = null;
        for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
        return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).blob().then(function (x) {
          out[n] = URL.createObjectURL(new Blob([x], { type: /\.wasm$/.test(n) ? 'application/wasm' : /\.js$/.test(n) ? 'text/javascript' : 'application/octet-stream' }));
        });
      })).then(function () { delete window.KMP_FILES; return out; });
    });
    files.catch(function () { files = null; });
    return files;
  }
  // runs inside the frame, before the app
  function shim(urls, lang) {
    function mine(u) { u = String(u && u.url || u).split(/[?#]/)[0]; for (var n in urls) if (u === n || u.slice(-n.length - 1) === '/' + n) return urls[n]; return null; }
    var f = window.fetch, open = XMLHttpRequest.prototype.open;
    window.fetch = function (u, o) { return f.call(window, mine(u) || u, o && mine(u) ? undefined : o); };
    XMLHttpRequest.prototype.open = function (m, u) { var a = [].slice.call(arguments); a[1] = mine(u) || u; return open.apply(this, a); };
    ['language', 'languages'].forEach(function (k) { Object.defineProperty(navigator, k, { get: function () { return k === 'language' ? lang : [lang]; } }); });
  }

  function phone(hostEl, on) {
    var frame = null, env = { dark: 'false', text: '1', rtl: 'false', ios: 'true', offline: 'false' }, lang = 'en-GB', now = null, dead = false;
    function set(k, v) { env[k] = v; if (frame && frame.contentWindow && frame.contentWindow.kmpSet) frame.contentWindow.kmpSet(k, v); }
    function start() {
      return program().then(function (urls) {
        if (dead) return;
        if (frame) frame.remove();
        frame = el('iframe'); frame.title = 'The running app'; frame.setAttribute('scrolling', 'no');
        frame.srcdoc = '<!doctype html><html lang="en"><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:#f6eddf}</style><body></body></html>';
        frame.onload = function () {
          frame.onload = null;
          var w = frame.contentWindow, d = frame.contentDocument;
          w.kmpSay = function (kind, text) {
            if (kind === 'ready') setTimeout(function () { Object.keys(env).forEach(function (k) { w.kmpSet(k, env[k]); }); if (now) w.kmpSet('version', now); on('ready'); }, 0);
            else on(kind, text);
          };
          w.addEventListener('error', function (e) { on('error', e.message); });
          var a = d.createElement('script'); a.textContent = '(' + shim.toString() + ')(' + JSON.stringify(urls) + ',' + JSON.stringify(lang) + ')'; d.body.appendChild(a);
          var s = d.createElement('script'); s.src = urls['shared.js']; d.body.appendChild(s);
        };
        hostEl.appendChild(frame);
      });
    }
    return { start: start, set: set, show: function (v) { now = v; set('version', v); }, again: function () { set('version', ''); setTimeout(function () { set('version', now); }, 60); }, lang: function (l) { lang = l; return start(); }, stop: function () { dead = true; if (frame) frame.remove(); frame = null; } };
  }

  /* the code: switches look like chips inside it */
  var MARK = '\u0001';
  function drawCode(app, code, picks, choose) {
    var used = [], text = code.replace(/\{\{(\w+)\}\}/g, function (m, s) {
      if (app.slots[s]) { used.push(s); return 'KMPSLOT' + (used.length - 1) + 'X'; }
      return window.KMPAPP.fill(app, m, picks);
    });
    var pre = el('pre', 'km-code'); pre.innerHTML = window.highlightCode(text, 'kotlin').replace(/KMPSLOT(\d+)X/g, MARK + '$1' + MARK);
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType !== 3) { walk(c); return; }
        var bits = c.nodeValue.split(MARK); if (bits.length < 2) return;
        var f = document.createDocumentFragment();
        bits.forEach(function (b, i) {
          if (i % 2 === 0) { f.appendChild(document.createTextNode(b)); return; }
          var s = used[+b], slot = app.slots[s], o = window.KMPAPP.option(app, s, picks[s]);
          var chip = el('button', 'km-chip' + (o.error ? ' bad' : ''), o.code || '(nothing)'); chip.type = 'button';
          chip.title = 'Change ' + slot.label; chip.setAttribute('aria-label', 'Change ' + slot.label + '. Now: ' + (o.code || 'nothing'));
          chip.addEventListener('click', function () { choose(s, (picks[s] + 1) % slot.options.length); }); f.appendChild(chip);
        });
        n.replaceChild(f, c);
      });
    })(pre);
    return pre;
  }

  window.KMP = window.KMP || {};
  window.KMP.program = program;
  window.KMP.screen = function (host, d) {
    var app = window.KMPAPP.find(d.app), knobs = d.knobs || [], picks = {}, at = 0, size = 'phone', off = true, counts = {};
    Object.keys(app.slots).forEach(function (s) { picks[s] = (d.picks || {})[s] || 0; });
    var first = Object.assign({}, picks);
    app.files.some(function (f, i) { if (/\{\{/.test(f.code)) { at = i; return true; } return false; });
    var card = el('div', 'fl-demo');
    if (d.brief) { var p = el('p', 'fl-brief'); p.innerHTML = d.brief; card.appendChild(p); }
    var root = el('div', 'fl-ws km-app'), left = el('div', 'fl-left'), right = el('div', 'fl-right');
    var tabs = el('div', 'rn-tabs'), code = el('div', 'km-codebox'), sw = el('div', 'km-switches'), err = el('div', 'km-err');
    var dev = el('div', 'fl-dev'), glass = el('div', 'fl-glass'), cover = el('div', 'fl-cover'), hostEl = el('div', 'fl-host'), kn = el('div', 'rn-knobs'), say = el('div', 'fl-note');
    say.setAttribute('role', 'status'); err.setAttribute('role', 'status'); tabs.setAttribute('role', 'tablist');
    var go = button('▶ Start the app', 'run', begin); cover.appendChild(go);
    glass.appendChild(hostEl); glass.appendChild(cover); dev.appendChild(glass); right.appendChild(dev); right.appendChild(kn); right.appendChild(say);
    [tabs, code, sw, err].forEach(function (x) { left.appendChild(x); });
    root.appendChild(left); root.appendChild(right); card.appendChild(root); host.appendChild(card);

    var ph = phone(hostEl, function (kind, text) {
      if (kind === 'ready') { say.textContent = ''; setTimeout(function () { cover.hidden = true; }, 250); }
      else if (kind === 'count') { counts[text] = (counts[text] || 0) + 1; tally(); }
      else if (kind === 'error') say.textContent = 'The app stopped: ' + text;
    });
    var waiting = 0;
    function tally() { if (knobs.indexOf('count') < 0 || waiting) return; waiting = requestAnimationFrame(function () { waiting = 0; meter.textContent = 'Drawn so far: ' + (Object.keys(counts).map(function (n) { return n + ' ' + counts[n] + '×'; }).join(', ') || 'nothing'); }); }
    function fit() {
      var s = SIZES[size]; root.className = 'fl-ws km-app fl-' + size;
      var room = right.clientWidth || 300, k = size === 'phone' ? Math.min(0.94, (room - 22) / s[0]) : Math.min(1, (room - 22) / s[0]);
      hostEl.style.width = s[0] + 'px'; hostEl.style.height = s[1] + 'px'; hostEl.style.transform = 'scale(' + k + ')';
      glass.style.width = Math.round(s[0] * k) + 'px'; glass.style.height = Math.round(s[1] * k) + 'px';
    }
    function begin() {
      if (!off) return; off = false; go.disabled = true; go.textContent = 'Starting…';
      ph.start().catch(function (e) { off = true; go.disabled = false; go.textContent = '▶ Start the app'; say.textContent = e.message; });
    }
    function draw() {
      tabs.innerHTML = ''; code.innerHTML = ''; sw.innerHTML = ''; err.innerHTML = '';
      app.files.forEach(function (f, i) { var b = el('button', (i === at ? 'on ' : '') + 'km-' + f.name.split('/')[0], f.name.replace(/^commonMain\/(?=.*\/)/, '')); b.type = 'button'; b.title = f.name; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === at)); b.addEventListener('click', function () { at = i; draw(); }); tabs.appendChild(b); });
      code.appendChild(drawCode(app, app.files[at].code, picks, choose));
      sw.appendChild(el('b', '', 'Switches'));
      Object.keys(app.slots).forEach(function (s) {
        var slot = app.slots[s], w = el('label', 'km-pick', slot.label + ' '), sel = el('select');
        slot.options.forEach(function (o, i) { var c = window.KMPAPP.option(app, s, i).code.replace(/\s+/g, ' '), op = el('option', '', c.length > 58 ? c.slice(0, 56) + '…' : c || '(nothing)'); op.value = i; if (i === picks[s]) op.selected = true; sel.appendChild(op); });
        sel.addEventListener('change', function () { choose(s, +sel.value); }); w.appendChild(sel); sw.appendChild(w);
      });
      var wrong = Object.keys(app.slots).map(function (s) { return window.KMPAPP.option(app, s, picks[s]).error; }).filter(Boolean)[0];
      if (wrong) { err.appendChild(el('b', '', 'The build stops: ')); err.appendChild(document.createTextNode(wrong + ' The phone still shows the last version that worked.')); }
      else { counts = {}; if (knobs.indexOf('count') >= 0) meter.textContent = 'Drawn so far: nothing'; ph.show(window.KMPAPP.key(app, picks)); }
    }
    function choose(s, n) {
      picks[s] = n;
      app.files.some(function (f, i) { if (f.code.indexOf('{{' + s + '}}') >= 0) { at = i; return true; } return false; });
      draw(); begin();
    }
    var meter = el('div', 'km-meter');
    function pick(label, options, now, fn) {
      var w = el('label', 'rn-knob', label + ' '), s = el('select');
      options.forEach(function (x) { var op = el('option', '', x[1]); op.value = x[0]; if (x[0] === now) op.selected = true; s.appendChild(op); });
      s.addEventListener('change', function () { fn(s.value); }); w.appendChild(s); kn.appendChild(w);
    }
    if (knobs.indexOf('os') >= 0) pick('Phone', [['true', 'iPhone'], ['false', 'Android']], 'true', function (v) { ph.set('ios', v); });
    if (knobs.indexOf('width') >= 0) pick('Window', [['phone', 'Phone'], ['tablet', 'Tablet'], ['desktop', 'Desktop']], 'phone', function (v) { size = v; fit(); });
    if (knobs.indexOf('dark') >= 0) pick('Mode', [['false', 'Light'], ['true', 'Dark']], 'false', function (v) { ph.set('dark', v); });
    if (knobs.indexOf('text') >= 0) pick('Text', [['1', 'Normal'], ['1.35', 'Large'], ['2', 'Largest']], '1', function (v) { ph.set('text', v); });
    if (knobs.indexOf('lang') >= 0) pick('Language', [['en-GB', 'English'], ['de-DE', 'Deutsch'], ['fr-FR', 'Français']], 'en-GB', function (v) { if (off) { begin(); } ph.lang(v); });
    if (knobs.indexOf('rtl') >= 0) pick('Reading', [['false', 'Left to right'], ['true', 'Right to left']], 'false', function (v) { ph.set('rtl', v); });
    if (knobs.indexOf('offline') >= 0) pick('Server', [['false', 'Works'], ['true', 'Out of reach']], 'false', function (v) { ph.set('offline', v); ph.again(); });
    if (knobs.indexOf('back') >= 0) kn.appendChild(button('◁ Back', '', function () { ph.set('back', '1'); }));
    kn.appendChild(button('↻ Restart', '', function () { counts = {}; tally(); if (off) begin(); else ph.again(); }));
    if (knobs.indexOf('count') >= 0) right.appendChild(meter);
    kn.appendChild(button('Reset the code', '', function () { Object.assign(picks, first); draw(); }));
    if (d.tryit) { var t = el('div', 'fl-try'); t.innerHTML = '<b>Try this</b><ul>' + d.tryit.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; card.appendChild(t); }
    draw(); fit(); setTimeout(fit, 0);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(right);
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); begin(); } }, { threshold: 0.3 }); io.observe(dev); }
    if (window.MutationObserver) { var mo = new MutationObserver(function () { if (!document.contains(root)) { mo.disconnect(); ph.stop(); } }); mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true }); }
  };
})();

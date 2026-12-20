/*
 * Computer Fundamentals course, chapter 14 widgets (How browsers work).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }
  function row() { return el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }); }
  function t(x, y, text, style, anchor) { return '<text x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' style="' + (style || 'font:600 11.5px var(--sans);fill:#3b2a1a') + '">' + esc(String(text)) + '</text>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + fill + '"' + (extra || '') + '/>'; }
  function pre(text) { return '<pre style="margin:6px 0 0;background:#3a2c20;color:#f1dfc0;border-radius:10px;padding:10px 12px;font:12px/1.5 var(--mono);white-space:pre-wrap">' + esc(text) + '</pre>'; }
  function panel(title, body, col) { return '<div style="flex:1;min-width:240px;background:#fbf0dc;border:1.5px solid #dfc39a;border-top:4px solid ' + col + ';border-radius:12px;padding:8px 10px"><b style="font:700 12.5px var(--sans);color:#3b2a1a">' + esc(title) + '</b>' + body + '</div>'; }
  var INK = '#3b2a1a', SOFT = '#7c5a33';

  /* -------------------------------------------------- 14.1 the rendering pipeline, in 3D */
  reg('render-pipeline-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 11, lookY: 0.8, height: 320, rotX: 0.42, rotY: -0.35, hint: 'Drag to turn. Pick a change to see which stages run again.' });
    var ctr = row(), stats = el('div'), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    var ST = [['DOM + CSSOM', C.lake, 0.5], ['Style', C.plum, 1.5], ['Layout', C.persimmon, 4], ['Paint', C.mustard, 3], ['Composite', C.teal, 1]];
    var CH = {
      'Change a width': [2, 'Every box after it may move, so layout runs again, then paint and composite.'],
      'Change a text colour': [3, 'Sizes stay the same, so only paint and composite run.'],
      'Move with transform': [4, 'The layer is just moved by the GPU: composite only. This is why smooth animations use transform.'],
      'Add an element with JavaScript': [0, 'The DOM itself changed, so the whole pipeline runs from the start.']
    };
    var pick = 'Change a width', blocks = [];
    if (S) ST.forEach(function (s, i) {
      var b = S.box(2.2, 0.9, 2.2, s[1]); b.position.set(-5.2 + i * 2.6, 0.45, 0); blocks.push(b);
      S.label(s[0], [-5.2 + i * 2.6, 1.35, 0], 'cf-lab');
      if (i < ST.length - 1) S.arrow([-4.0 + i * 2.6, 0.45, 0], [-3.4 + i * 2.6, 0.45, 0], C.walnut);
    });
    function paint() {
      var from = CH[pick][0], ms = 0;
      ST.forEach(function (s, i) { if (i >= from) ms += s[2]; });
      blocks.forEach(function (b, i) { CFV.fade(b, i >= from ? 1 : 0.3); b.position.y = i >= from ? 0.75 : 0.45; });
      cb.forEach(function (x) { x[1].classList.toggle('primary', x[0] === pick); });
      SD.stats(stats, [['Stages that run', ST.length - from + ' of 5'], ['Rough time this frame', ms.toFixed(1) + ' ms', ms > 8 ? 'warn' : 'ok'], ['Frame budget at 60 fps', '16.7 ms']]);
      CFV.card(out, { title: pick, color: CFV.hex(ST[from][1]), html: '<small>' + esc(CH[pick][1]) + '</small>', rows: [['Starts again at', ST[from][0]]] });
    }
    var cb = Object.keys(CH).map(function (k) { var b = btn(k, function () { pick = k; paint(); }); ctr.appendChild(b); return [k, b]; });
    paint();
  });

  /* -------------------------------------------------- 14.1 blocking scripts and the waterfall */
  reg('load-waterfall', function (host) {
    var mode = 0, MODES = ['<script>', '<script defer>', '<script async>'];
    var pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    SD.tabs(host, ['Plain script in the <head>', 'With defer', 'With async'], function (i) { mode = i; paint(); }, 0);
    host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function paint() {
      // times in ms
      var html = [0, 120], css = [120, 260], js, img = [], parseEnd, paintAt, runAt;
      if (mode === 0) { js = [130, 530]; runAt = [530, 600]; parseEnd = 700; img = [[610, 900], [620, 950]]; }
      else if (mode === 1) { js = [130, 530]; img = [[140, 430], [150, 480]]; parseEnd = 240; runAt = [530, 600]; }
      else { js = [130, 530]; img = [[140, 430], [150, 480]]; parseEnd = 240; runAt = [530, 600]; }
      paintAt = mode === 0 ? 710 : 270;
      var L = 150, W = 460, MX = 1000;
      function X(v) { return L + v / MX * W; }
      var rows = [['index.html', html, '#4f86b8'], ['style.css', css, '#8a5a9a'], ['app.js (' + MODES[mode] + ')', js, '#d9703c'], ['run app.js', runAt, '#c0583a'], ['photo-1.jpg', img[0], '#3f9a8f'], ['photo-2.jpg', img[1], '#6f8f3e']];
      var s = svgOpen(640, 60 + rows.length * 30, 'Network waterfall');
      [0, 200, 400, 600, 800, 1000].forEach(function (v) { s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="14" y2="' + (30 + rows.length * 30) + '" stroke="#e6d2b0"/>' + t(X(v), 12 + 0, '', ''); s += t(X(v), 44 + rows.length * 30, v + ' ms', 'font:600 10.5px var(--mono);fill:' + SOFT, 'middle'); });
      rows.forEach(function (r, i) {
        var y = 20 + i * 30;
        s += t(10, y + 15, r[0], 'font:600 11px var(--mono);fill:' + INK);
        s += rect(X(r[1][0]), y + 3, Math.max(4, X(r[1][1]) - X(r[1][0])), 18, r[2]);
      });
      s += '<line x1="' + X(parseEnd) + '" x2="' + X(parseEnd) + '" y1="14" y2="' + (30 + rows.length * 30) + '" stroke="#4c6b5a" stroke-width="2" stroke-dasharray="5 4"/>' + t(X(parseEnd) - 4, 26 + rows.length * 30, 'HTML parsed', 'font:700 10.5px var(--sans);fill:#4c6b5a', 'end');
      s += '<line x1="' + X(paintAt) + '" x2="' + X(paintAt) + '" y1="14" y2="' + (30 + rows.length * 30) + '" stroke="#c8611f" stroke-width="2.5"/>' + t(X(paintAt) + 4, 18, 'first paint', 'font:700 10.5px var(--sans);fill:#c8611f');
      pic.innerHTML = s + '</svg>';
      var last = Math.max(img[0][1], img[1][1], runAt[1]);
      SD.stats(stats, [['First paint', paintAt + ' ms', paintAt > 500 ? 'bad' : 'ok'], ['Everything loaded', last + ' ms', last > 800 ? 'warn' : 'ok']]);
      note.innerHTML = ['The parser stops at the plain script, waits 400 ms for it to download and run, and only then finds the photos. The page stays blank all that time.',
        'defer downloads app.js in parallel and runs it after the HTML is parsed, in order. The page paints early and the photos start at once.',
        'async also downloads in parallel and runs as soon as it arrives, in any order. Fine for independent scripts like analytics.'][mode] + ' <small>(A made-up but typical page.)</small>';
    }
  });

  /* -------------------------------------------------- 14.2 view source vs inspect */
  reg('source-vs-dom', function (host) {
    var SOURCE = '<!DOCTYPE html>\n<html>\n<head><title>Tea Shop</title></head>\n<body>\n  <h1>Tea Shop</h1>\n  <ul id="list">\n    <li>Loading…\n  </ul>\n  <script src="app.js"></script>\n</body>\n</html>';
    var steps, ctr = row(), box = el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(box); host.appendChild(note);
    var EV = [
      ['Run app.js', function (d) { d.items = ['Green tea', 'Black tea', 'Oolong']; d.loaded = true; }, 'app.js removed "Loading…" and added three items. The source did not change at all.'],
      ['Click "Load more"', function (d) { if (d.loaded) d.items = d.items.concat(['Jasmine', 'Rooibos']); }, 'Two more items, created by JavaScript after the click.'],
      ['Add to basket', function (d) { if (d.loaded) d.basket = (d.basket || 0) + 1; }, 'A class and a badge changed in the live DOM. Reload and they are gone, because the server never knew.']
    ];
    function fresh() { return { items: null, loaded: false, basket: 0 }; }
    var dom = fresh(), msg = 'This is the page just after it arrived. Notice the browser already fixed the missing </li> in the DOM.';
    EV.forEach(function (e) { ctr.appendChild(btn(e[0], function () { e[1](dom); msg = e[2]; paint(); }, e[0] === 'Run app.js')); });
    ctr.appendChild(btn('Reload', function () { dom = fresh(); msg = 'Reloaded: the live DOM starts again from the same source.'; paint(); }));
    function domText() {
      var L = ['html', '├─ head', '│  └─ title "Tea Shop"', '└─ body' + (dom.basket ? '  class="has-basket"' : ''), '   ├─ h1 "Tea Shop"'];
      if (dom.basket) L.push('   ├─ span.badge "' + dom.basket + '"   ← added');
      L.push('   ├─ ul#list');
      var items = dom.items || ['Loading…'];
      items.forEach(function (it, i) { L.push('   │  ' + (i === items.length - 1 ? '└─' : '├─') + ' li "' + it + '"' + (dom.items ? '   ← added' : '   (</li> added by the parser)')); });
      L.push('   └─ script src="app.js"');
      return L.join('\n');
    }
    function paint() {
      box.innerHTML = panel('View Page Source (what the server sent)', pre(SOURCE), '#8b8378') + panel('Inspect → Elements (the live DOM)', pre(domText()), '#d9703c');
      note.innerHTML = esc(msg);
    }
    paint();
  });

  /* -------------------------------------------------- 14.2 a DevTools tour */
  reg('devtools-tour', function (host) {
    var tab = 0, out = el('div');
    var NET = [['document', 'index.html', 200, '6.1 KB', 110], ['stylesheet', 'style.css', 200, '18 KB', 60], ['script', 'app.js', 200, '92 KB', 180], ['fetch', '/api/teas', 200, '2.3 KB', 240], ['img', 'hero.jpg', 200, '210 KB', 320], ['script', 'old-plugin.js', 404, '0.4 KB', 40]];
    var T = [
      ['Elements', function () { return '<div style="display:flex;gap:10px;flex-wrap:wrap">' + panel('DOM tree', pre('<body>\n  <h1 class="title">Tea Shop</h1>\n  <ul id="list">\n    <li class="item">Green tea</li>   ← selected\n    <li class="item">Oolong</li>\n  </ul>\n</body>'), '#d9703c') + panel('Styles for li.item', pre('.item {\n  padding: 8px 12px;\n  color: #3b2a1a;\n  border-bottom: 1px solid #e6d2b0;\n}\n\nbox: 8px padding · 1px border'), '#8a5a9a') + '</div>'; }, 'Click any element on the page to select it, then edit text, attributes or CSS. Changes vanish on reload.'],
      ['Console', function () { return pre('> document.title\n"Tea Shop"\n> document.querySelectorAll("li").length\n2\n✖ Uncaught TypeError: Cannot read properties of null (reading "addEventListener")\n    at app.js:42\n⚠ old-plugin.js failed to load (404)'); }, 'Red errors explain most "the button does nothing" bugs. You can also type JavaScript that runs inside the page.'],
      ['Network', function () {
        var s = svgOpen(640, 40 + NET.length * 26, 'Network requests'), L = 380;
        s += t(10, 20, 'Type', 'font:700 11px var(--sans);fill:' + SOFT) + t(90, 20, 'Name', 'font:700 11px var(--sans);fill:' + SOFT) + t(230, 20, 'Status', 'font:700 11px var(--sans);fill:' + SOFT) + t(290, 20, 'Size', 'font:700 11px var(--sans);fill:' + SOFT) + t(L, 20, 'Waterfall', 'font:700 11px var(--sans);fill:' + SOFT);
        var start = 0;
        NET.forEach(function (r, i) {
          var y = 30 + i * 26, bad = r[2] >= 400;
          s += rect(6, y, 628, 22, i % 2 ? '#f1e2c8' : '#ead7b6');
          s += t(10, y + 15, r[0], 'font:600 11px var(--mono);fill:' + SOFT) + t(90, y + 15, r[1], 'font:600 11px var(--mono);fill:' + (bad ? '#c0583a' : INK)) + t(230, y + 15, r[2], 'font:700 11px var(--mono);fill:' + (bad ? '#c0583a' : '#3f9a8f')) + t(290, y + 15, r[3], 'font:600 11px var(--mono);fill:' + INK);
          var x0 = L + (i < 1 ? 0 : 20 + i * 10), w = r[4] / 360 * 160;
          s += rect(x0, y + 5, w, 12, bad ? '#c0583a' : ['#4f86b8', '#8a5a9a', '#d9703c', '#d9a53b', '#3f9a8f'][i % 5]);
          start += r[4];
        });
        return s + '</svg>';
      }, 'Every file and data request, with status, size and timing. Red rows failed. Tick "Disable cache" to see a first visit.'],
      ['Application', function () { return '<div style="display:flex;gap:10px;flex-wrap:wrap">' + panel('Cookies', pre('session = 8f3a91c2…  HttpOnly Secure\ntheme   = dark'), '#c96f8a') + panel('Local storage', pre('computerfundamentals.progress.v1\n  {"exercises":{…},"quizzes":{…}}'), '#3f9a8f') + panel('Also here', pre('Session storage\nIndexedDB\nCache storage\nService workers\n[ Clear site data ]'), '#4f86b8') + '</div>'; }, 'Everything the site saved in your browser. You can read, edit and delete it all.']
    ];
    SD.tabs(host, T.map(function (x) { return x[0]; }), function (i) { tab = i; paint(); }, 0);
    host.appendChild(out);
    function paint() { out.innerHTML = T[tab][1]() + '<div class="ww-panel" style="margin-top:8px">' + esc(T[tab][2]) + '</div>'; }
  });

  /* -------------------------------------------------- 14.3 cookies and a login session */
  reg('cookie-flow', function (host) {
    var httpOnly = true, step = 0;
    var ctr = row(), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(note);
    var STEPS = [
      ['→', 'POST /login  (name + password)', '', 'You log in. Nothing remembers you yet.'],
      ['←', '200 OK', 'Set-Cookie: session=8f3a91c2; Secure; SameSite=Lax', 'The server checks the password, creates session 8f3a91c2 in its database and hands the browser a ticket.'],
      ['→', 'GET /basket', 'Cookie: session=8f3a91c2', 'The browser adds the cookie by itself. The server looks up 8f3a91c2 and knows it is you.'],
      ['js', 'document.cookie', '', ''],
      ['→', 'POST /logout', 'Cookie: session=8f3a91c2', 'Logging out deletes the session on the server, and the server tells the browser to delete the cookie (Max-Age=0).']
    ];
    var hb = btn('', function () { httpOnly = !httpOnly; paint(); });
    ctr.appendChild(btn('Back', function () { if (step > 0) step--; paint(); }));
    ctr.appendChild(btn('Next', function () { if (step < STEPS.length - 1) step++; paint(); }, true));
    ctr.appendChild(hb);
    function paint() {
      hb.textContent = httpOnly ? 'HttpOnly: on' : 'HttpOnly: off';
      hb.classList.toggle('primary', httpOnly);
      var s = svgOpen(640, 70 + STEPS.length * 44, 'Cookie exchange');
      s += rect(16, 10, 150, 32, '#4f86b8') + t(91, 31, 'Browser', 'font:700 12.5px var(--sans);fill:#fbf0dc', 'middle');
      s += rect(474, 10, 150, 32, '#6b4a33') + t(549, 31, 'Server', 'font:700 12.5px var(--sans);fill:#fbf0dc', 'middle');
      s += '<line x1="91" y1="42" x2="91" y2="' + (60 + STEPS.length * 44) + '" stroke="#b08a5a" stroke-dasharray="4 4"/><line x1="549" y1="42" x2="549" y2="' + (60 + STEPS.length * 44) + '" stroke="#b08a5a" stroke-dasharray="4 4"/>';
      STEPS.forEach(function (st, i) {
        if (i > step) return;
        var y = 62 + i * 44, cur = i === step, op = cur ? 1 : 0.55;
        if (st[0] === 'js') {
          var shown = httpOnly ? '""  (session is HttpOnly: hidden from scripts)' : '"session=8f3a91c2"  ← a malicious script could steal this';
          s += '<g opacity="' + op + '">' + rect(40, y - 14, 320, 34, httpOnly ? '#cfe3d6' : '#f3c6a8') + t(50, y, 'Page script reads document.cookie', 'font:700 11px var(--sans);fill:' + INK) + t(50, y + 14, shown, 'font:600 10.5px var(--mono);fill:' + (httpOnly ? '#3f7a5a' : '#c0583a')) + '</g>';
          return;
        }
        var right = st[0] === '→', x1 = right ? 95 : 545, x2 = right ? 545 : 95, col = right ? '#d9703c' : '#3f9a8f';
        s += '<g opacity="' + op + '"><line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="2.5"/>';
        s += '<path d="M' + x2 + ' ' + y + ' l' + (right ? -9 : 9) + ' -5 v10z" fill="' + col + '"/>';
        s += t(320, y - 6, st[1], 'font:700 11.5px var(--mono);fill:' + INK, 'middle');
        if (st[2]) s += t(320, y + 15, st[2] + (i === 1 && httpOnly ? '; HttpOnly' : ''), 'font:600 10.5px var(--mono);fill:' + col, 'middle');
        s += '</g>';
      });
      pic.innerHTML = s + '</svg>';
      var st = STEPS[step];
      note.innerHTML = '<b>Step ' + (step + 1) + ' of ' + STEPS.length + '.</b> ' + esc(st[0] === 'js' ? (httpOnly ? 'With HttpOnly, page JavaScript cannot see the session cookie, so even an injected script cannot steal it. The browser still sends it to the server.' : 'Without HttpOnly, any script on the page, including one injected by an attacker, can read the session id and pretend to be you.') : st[3]);
    }
    paint();
  });

  /* -------------------------------------------------- 14.3 third-party tracking */
  reg('tracking-sim', function (host) {
    var SITES = [['news.example', 'Read about the weather', 'weather'], ['boots-shop.example', 'Look at hiking boots', 'hiking boots'], ['recipes.example', 'Find a vegan curry', 'vegan food'], ['travel.example', 'Search flights to Oslo', 'trips to Norway']];
    var block = false, visits = [], profile = [];
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    SITES.forEach(function (s, i) { ctr.appendChild(btn('Visit ' + s[0], function () { visits.push(i); if (!block && profile.indexOf(s[2]) < 0) profile.push(s[2]); paint(); })); });
    var bb = btn('Block third-party cookies: off', function () { block = !block; paint(); });
    ctr.appendChild(bb); ctr.appendChild(btn('Reset', function () { visits = []; profile = []; paint(); }));
    function paint() {
      bb.textContent = 'Block third-party cookies: ' + (block ? 'on' : 'off'); bb.classList.toggle('primary', block);
      var s = svgOpen(640, 250, 'Tracking diagram');
      s += rect(230, 180, 180, 54, '#8a5a9a') + t(320, 202, 'ads.tracker.example', 'font:700 12px var(--mono);fill:#fbf0dc', 'middle') + t(320, 222, block ? 'cookie blocked' : 'cookie id=u-4417', 'font:600 10.5px var(--mono);fill:#fbf0dc', 'middle');
      SITES.forEach(function (st, i) {
        var x = 16 + i * 156, seen = visits.indexOf(i) >= 0;
        s += rect(x, 16, 140, 70, seen ? '#e9d6b4' : '#efe3cc', ' stroke="' + (seen ? '#b08a5a' : '#dfc39a') + '" stroke-width="2"');
        s += t(x + 70, 38, st[0], 'font:700 11px var(--mono);fill:' + INK, 'middle') + t(x + 70, 56, 'embeds an ad', 'font:600 10.5px var(--sans);fill:' + SOFT, 'middle');
        if (seen) s += t(x + 70, 76, 'visited', 'font:700 10.5px var(--sans);fill:#3f9a8f', 'middle');
        if (seen) s += '<line x1="' + (x + 70) + '" y1="86" x2="320" y2="180" stroke="' + (block ? '#c0583a' : '#8a5a9a') + '" stroke-width="2.5"' + (block ? ' stroke-dasharray="5 5"' : '') + '/>';
      });
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Sites visited', visits.length], ['Interests the tracker links to you', profile.length, profile.length > 2 ? 'bad' : profile.length ? 'warn' : 'ok']]);
      note.innerHTML = profile.length ? '<b>Profile for u-4417:</b> ' + profile.map(esc).join(', ') + '. Because the same ad company\'s cookie is sent from every site that embeds it, it can join your visits together.' + (block ? ' New visits are no longer linked now that third-party cookies are blocked.' : '') :
        block ? 'With third-party cookies blocked, the ad company gets requests but no shared id, so it cannot link visits on different sites (it may try other tricks, such as fingerprinting).' : 'Visit a few sites and watch what the ad company learns.';
    }
    paint();
  });

  /* -------------------------------------------------- 14.4 browser storage, in 3D */
  reg('storage-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 12.5, lookY: 1.3, height: 340, rotX: 0.38, rotY: -0.5, hint: 'Drag to turn. Click a box, or try an action.' });
    var ctr = row(), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(out);
    var ORIG = ['https://shop.com', 'https://news.org', 'https://course.app'];
    var KINDS = [['Cookies', C.rose], ['localStorage', C.teal], ['sessionStorage', C.mustard], ['IndexedDB', C.lake]];
    var full, sel = 0, drawers = [], pickList = [], msg = 'Each origin has its own set of drawers. A page can only open its own.';
    function fresh() { full = ORIG.map(function () { return [3, 4, 2, 5]; }); }
    fresh();
    if (S) {
      CFV.picker(S, pickList, function (i) { sel = i; paint(); });
      ORIG.forEach(function (o, i) {
        var x = -4.6 + i * 4.6;
        var base = S.box(3.6, 0.3, 2.6, C.walnut); base.position.set(x, 0.15, 0);
        S.label(o.replace('https://', ''), [x, 0.05, 1.6], 'cf-lab');
        drawers[i] = KINDS.map(function (k, j) {
          var b = S.box(3.2, 0.55, 2.2, k[1]); b.position.set(x, 0.6 + j * 0.65, 0);
          pickList.push({ obj: b, id: i });
          return b;
        });
      });
    }
    var ACT = [
      ['Close the tab', function () { full.forEach(function (f) { f[2] = 0; }); msg = 'sessionStorage belongs to the tab, so it is gone. Everything else stays.'; }],
      ['Restart the browser', function () { full.forEach(function (f) { f[2] = 0; f[0] = Math.min(f[0], 2); }); msg = 'Session cookies and sessionStorage are gone; persistent cookies, localStorage and IndexedDB stay.'; }],
      ['Clear site data (selected)', function () { full[sel] = [0, 0, 0, 0]; msg = 'Every drawer for ' + ORIG[sel] + ' is emptied. Other sites are untouched.'; }],
      ['Clear cookies only', function () { full.forEach(function (f) { f[0] = 0; }); msg = 'Logged out everywhere, but localStorage and IndexedDB are still there.'; }],
      ['Reset', function () { fresh(); msg = 'Back to the start.'; }]
    ];
    ACT.forEach(function (a) { ctr.appendChild(btn(a[0], function () { a[1](); paint(); })); });
    function paint() {
      drawers.forEach(function (ds, i) { ds.forEach(function (b, j) { var n = full[i][j]; CFV.fade(b, n ? (i === sel ? 1 : 0.65) : 0.15); b.scale.y = n ? 1 : 0.35; }); });
      CFV.card(out, { title: ORIG[sel], color: '#d9703c', html: '<small>' + esc(msg) + ' Drawers from the bottom: cookies (rose), localStorage (teal), sessionStorage (mustard), IndexedDB (blue).</small>', rows: KINDS.map(function (k, j) { return [k[0], full[sel][j] ? full[sel][j] + ' item' + (full[sel][j] > 1 ? 's' : '') : '<span style="color:#c0583a">empty</span>']; }) });
    }
    paint();
  });

  /* -------------------------------------------------- 14.4 two tabs, local vs session storage */
  reg('tabs-storage', function (host) {
    var local, tabs, open;
    var ctr = row(), box = el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(box); host.appendChild(note);
    function init() { local = {}; tabs = [{}, {}]; open = [true, true]; note.textContent = 'Two tabs of the same site. Save something in tab A and see what tab B can read.'; }
    var ACT = [
      ['Tab A: localStorage theme = dark', function () { if (open[0]) { local.theme = 'dark'; return 'Saved to localStorage: every tab of this origin sees it, now and after a restart.'; } return 'Tab A is closed.'; }],
      ['Tab A: sessionStorage step = 2', function () { if (open[0]) { tabs[0].step = '2'; return 'Saved to tab A\'s own sessionStorage. Tab B cannot see it.'; } return 'Tab A is closed.'; }],
      ['Tab B: sessionStorage step = 5', function () { if (open[1]) { tabs[1].step = '5'; return 'Tab B has its own step value. The two tabs do not clash.'; } return 'Tab B is closed.'; }],
      ['Close tab A', function () { open[0] = false; tabs[0] = {}; return 'Tab A\'s sessionStorage is gone. localStorage is still there for tab B.'; }],
      ['Reopen tab A', function () { open[0] = true; return 'A new tab A starts with empty sessionStorage but the same localStorage.'; }]
    ];
    ACT.forEach(function (a) { ctr.appendChild(btn(a[0], function () { note.textContent = a[1](); paint(); })); });
    ctr.appendChild(btn('Reset', function () { init(); paint(); }));
    function show(o) { var k = Object.keys(o); return k.length ? k.map(function (x) { return x + ' = "' + o[x] + '"'; }).join('\n') : '(empty)'; }
    function paint() {
      box.innerHTML = [0, 1].map(function (i) {
        var name = 'Tab ' + 'AB'[i];
        if (!open[i]) return panel(name + ' (closed)', '<p style="color:#7c5a33;margin:6px 0">No tab, no sessionStorage.</p>', '#8b8378');
        return panel(name + ': https://course.app', '<div style="font:700 11px var(--sans);color:#3f9a8f;margin-top:6px">localStorage (shared)</div>' + pre(show(local)) + '<div style="font:700 11px var(--sans);color:#c4892a;margin-top:6px">sessionStorage (this tab only)</div>' + pre(show(tabs[i])), i ? '#4f86b8' : '#d9703c');
      }).join('');
    }
    init(); paint();
  });

  /* -------------------------------------------------- 14.5 the HTTP cache over time */
  reg('http-cache-sim', function (host) {
    var gap = 600, fp = true, hard = false;
    var FILES = [['index.html', 8, 0], ['style.css', 40, 86400], ['app.js', 300, 31536000], ['logo.png', 25, 31536000], ['news.json', 30, 300]];
    var sl = el('div'), ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    var GAPS = [10, 600, 7200, 172800, 2592000];
    function fmtGap(s) { return s < 60 ? s + ' s' : s < 3600 ? s / 60 + ' min' : s < 86400 ? s / 3600 + ' h' : s / 86400 + (s === 86400 ? ' day' : ' days'); }
    SD.slider(sl, { label: 'Time since your last visit', min: 0, max: 4, value: 1, fmt: function (v) { return fmtGap(GAPS[v]); } }, function (v) { gap = GAPS[v]; paint(); });
    var hb = btn('Hard reload: off', function () { hard = !hard; paint(); });
    var db = btn('Deploy new app.js', function () { deployed = true; paint(); });
    var fb = btn('Fingerprinted names: on', function () { fp = !fp; paint(); });
    var deployed = false;
    ctr.appendChild(hb); ctr.appendChild(db); ctr.appendChild(fb); ctr.appendChild(btn('Reset', function () { deployed = false; hard = false; fp = true; paint(); }));
    function paint() {
      hb.textContent = 'Hard reload: ' + (hard ? 'on' : 'off'); hb.classList.toggle('primary', hard);
      fb.textContent = 'Fingerprinted names: ' + (fp ? 'on' : 'off'); fb.classList.toggle('primary', fp);
      db.classList.toggle('primary', deployed);
      var kb = 0, ms = 0, stale = false;
      var s = svgOpen(640, 40 + FILES.length * 32, 'Cache decisions');
      s += t(10, 22, 'File', 'font:700 11px var(--sans);fill:' + SOFT) + t(180, 22, 'max-age', 'font:700 11px var(--sans);fill:' + SOFT) + t(290, 22, 'Result', 'font:700 11px var(--sans);fill:' + SOFT) + t(560, 22, 'Downloaded', 'font:700 11px var(--sans);fill:' + SOFT);
      FILES.forEach(function (f, i) {
        var y = 32 + i * 32, name = f[0], changed = deployed && name === 'app.js';
        if (fp && (name === 'app.js' || name === 'style.css' || name === 'logo.png')) name = name.replace('.', changed ? '.b71e.' : '.3f9c.');
        var res, col, got = 0;
        if (hard) { res = '200 full download (cache ignored)'; col = '#d9703c'; got = f[1]; ms += 80; }
        else if (changed && fp) { res = '200 new file (new name, not in cache)'; col = '#d9703c'; got = f[1]; ms += 80; }
        else if (gap < f[2]) { res = changed ? 'cache: OLD version served!' : 'from disk cache, no request'; col = changed ? '#c0583a' : '#3f9a8f'; ms += 1; if (changed) stale = true; }
        else if (changed) { res = '200 new copy (ETag changed)'; col = '#d9703c'; got = f[1]; ms += 80; }
        else { res = '304 Not Modified (checked, reused)'; col = '#4f86b8'; ms += 40; }
        kb += got;
        s += rect(6, y, 628, 26, i % 2 ? '#f1e2c8' : '#ead7b6');
        s += t(12, y + 17, name, 'font:600 11px var(--mono);fill:' + INK) + t(180, y + 17, f[2] ? fmtGap(f[2]) : '0 (always check)', 'font:600 10.5px var(--mono);fill:' + SOFT);
        s += rect(286, y + 4, 260, 18, col) + t(294, y + 17, res, 'font:700 10.5px var(--sans);fill:#fbf0dc') + t(560, y + 17, got + ' KB', 'font:700 11px var(--mono);fill:' + INK);
      });
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Downloaded', kb + ' KB of 403 KB', kb > 200 ? 'warn' : 'ok'], ['Rough wait (in series)', ms + ' ms'], ['Users see the new app.js?', !deployed ? 'nothing new yet' : stale ? 'no: stale copy' : 'yes', stale ? 'bad' : 'ok']]);
      note.innerHTML = stale ? '<b>The fix is deployed, but this visitor still runs the old app.js</b>: their copy is fresh for a year and has the same name. Turn fingerprinted names back on, so a new version gets a new name.' :
        'Fresh copies cost nothing; stale ones are checked with their ETag (304 means "still fine"). index.html has max-age 0, so it is always checked and always points at the newest file names.';
    }
    paint();
  });

  /* -------------------------------------------------- 14.6 this course's own saved progress */
  reg('progress-inspector', function (host) {
    var KEY = (window.COURSE && window.COURSE.storeKey) || 'computerfundamentals.progress.v1';
    var ctr = row(), out = el('div'), sim = el('div');
    host.appendChild(ctr); host.appendChild(out); host.appendChild(sim);
    function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    function load(raw) {
      var steps = [];
      var saved = null;
      if (raw === null) steps.push(['getItem returned null', 'first visit: start fresh', 'warn']);
      try { saved = JSON.parse(raw); if (raw !== null) steps.push(['JSON.parse', 'ok', 'ok']); } catch (e) { steps.push(['JSON.parse', 'threw a ' + e.name + ' (bad JSON)', 'bad']); }
      saved = obj(saved);
      ['exercises', 'quizzes', 'drafts'].forEach(function (k) { var good = saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k]); steps.push([k, good ? Object.keys(saved[k]).length + ' entries' : 'missing or wrong type → {}', good ? 'ok' : 'warn']); });
      return steps;
    }
    function real() {
      var raw = null, err = null;
      try { raw = window.localStorage.getItem(KEY); } catch (e) { err = e.message; }
      var s = null; try { s = JSON.parse(raw); } catch (e) { s = null; }
      s = obj(s);
      var done = Object.keys(obj(s.exercises)).length, quiz = Object.keys(obj(s.quizzes)).length;
      var size = raw ? raw.length : 0;
      CFV.card(out, { title: 'Your real saved progress (read only)', color: '#3f9a8f', html: '<small>Read live from localStorage on this page. Nothing here changes it.</small>', rows: [['Key', '<code>' + esc(KEY) + '</code>'], ['Status', err ? 'storage not available: ' + esc(err) : raw === null ? 'nothing saved yet' : 'found'], ['Size', size ? (size / 1024).toFixed(1) + ' KB of about 5 MB' : '0'], ['Exercises with saved results', done], ['Quizzes with saved answers', quiz]] });
    }
    var CASES = [
      ['Healthy data', '{"exercises":{"save-code":{"passed":true}},"quizzes":{"cookies":{"0":1}},"drafts":{}}'],
      ['First visit (null)', null],
      ['Half-written', '{"exercises":{"save-code":{"pass'],
      ['Old version', '{"done":["intro","bits"]}'],
      ['Hand-edited wrong types', '{"exercises":[1,2,3],"quizzes":"oops"}']
    ];
    function showCase(c) {
      var steps = load(c[1]);
      var html = pre(c[1] === null ? 'null' : c[1]) + steps.map(function (s) { var col = s[2] === 'ok' ? '#3f9a8f' : s[2] === 'bad' ? '#c0583a' : '#c4892a'; return '<div class="cf-row" style="grid-template-columns:150px 1fr"><small style="color:#7c5a33">' + esc(s[0]) + '</small><span style="color:' + col + ';font-weight:700">' + esc(s[1]) + '</span></div>'; }).join('');
      sim.innerHTML = '<div class="cf-card" style="--cfc:#d9703c;margin-top:8px"><b>Simulated load: ' + esc(c[0]) + '</b><small>What the defensive loader does with this value. The app keeps working in every case.</small>' + html + '</div>';
      cb.forEach(function (x) { x[1].classList.toggle('primary', x[0] === c[0]); });
    }
    ctr.appendChild(btn('Refresh my real data', real, true));
    var cb = CASES.map(function (c) { var b = btn(c[0], function () { showCase(c); }); ctr.appendChild(b); return [c[0], b]; });
    real(); showCase(CASES[0]);
  });
})();

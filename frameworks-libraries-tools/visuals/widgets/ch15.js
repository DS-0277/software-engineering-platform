// Chapter 15 · widgets: rendering timelines, an app/ folder explorer, a client-boundary bundle meter,
// an Astro island scheduler, and a hosting latency calculator
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- rendering mode timelines
  add('rendermodes', 'fw-render-timeline', 'Rendering timelines on a slow phone', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Network <select class="fw-rtnet"><option value="1">Fast Wi-Fi</option><option value="2.5" selected>4G</option><option value="5">Slow 3G</option></select></label><label>JS bundle <select class="fw-rtjs"><option value="80">80 KB</option><option value="250" selected>250 KB</option><option value="600">600 KB</option></select></label></div><svg class="fw-rtsvg" viewBox="0 0 900 250" role="img" aria-label="Rendering timelines"></svg><p class="muted">Bars: <b style="color:#3f7fb3">network</b>, <b style="color:#7a4a8c">server render</b>, <b style="color:#5f8a2e">JS download + run</b>, <b style="color:#d9622b">data fetch</b>. ◆ first content, ● interactive. Numbers are a simple model, not a benchmark.</p>');
    var svg = w.querySelector('.fw-rtsvg');
    function draw() {
      var net = +w.querySelector('.fw-rtnet').value, kb = +w.querySelector('.fw-rtjs').value;
      var rtt = 40 * net, jsT = kb * 1.6 * net / 2.5 + kb * 1.2, data = 200 + rtt;
      var modes = [
        ['CSR', [['n', 0, rtt + 20], ['j', rtt + 20, jsT], ['d', rtt + 20 + jsT, data]], rtt + 20 + jsT + data, rtt + 20 + jsT + data],
        ['SSR', [['n', 0, rtt], ['s', rtt, 250], ['n', rtt + 250, rtt + 30], ['j', 2 * rtt + 280, jsT]], 2 * rtt + 280, 2 * rtt + 280 + jsT],
        ['SSR + streaming', [['n', 0, rtt], ['s', rtt, 60], ['n', rtt + 60, rtt + 30], ['s', rtt + 60, 250], ['j', 2 * rtt + 90, jsT]], 2 * rtt + 90, Math.max(2 * rtt + 90 + jsT, rtt + 310 + rtt)],
        ['SSG / ISR (CDN hit)', [['n', 0, rtt * 0.6 + 20], ['j', rtt * 0.6 + 20, jsT]], rtt * 0.6 + 20, rtt * 0.6 + 20 + jsT],
        ['Astro (islands, 20 KB)', [['n', 0, rtt * 0.6 + 20], ['j', rtt * 0.6 + 20, 20 * 1.6 * net / 2.5 + 24]], rtt * 0.6 + 20, rtt * 0.6 + 20 + 20 * 1.6 * net / 2.5 + 24]
      ];
      var max = Math.max.apply(null, modes.map(function (m) { return m[3]; })) * 1.05, X = function (t) { return 190 + t / max * 600; }, col = { n: '#3f7fb3', s: '#7a4a8c', j: '#5f8a2e', d: '#d9622b' }, s = '';
      modes.forEach(function (m, i) {
        var y = 20 + i * 44;
        s += '<text x="10" y="' + (y + 15) + '" class="fw-chlab">' + m[0] + '</text>';
        m[1].forEach(function (b) { s += '<rect x="' + X(b[1]) + '" y="' + y + '" width="' + Math.max(2, X(b[1] + b[2]) - X(b[1])) + '" height="20" rx="4" fill="' + col[b[0]] + '" opacity=".85"/>'; });
        s += '<path d="M' + X(m[2]) + ' ' + (y - 4) + ' l6 6 l-6 6 l-6 -6 z" fill="#2b2219"/><circle cx="' + X(m[3]) + '" cy="' + (y + 28) + '" r="5" fill="#2b2219"/><text x="' + (X(m[3]) + 8) + '" y="' + (y + 32) + '" class="fw-chtick">' + Math.round(m[2]) + ' ms ◆ / ' + Math.round(m[3]) + ' ms ●</text>';
      });
      svg.innerHTML = s;
    }
    w.querySelectorAll('select').forEach(function (x) { x.addEventListener('change', draw); }); draw();
  });

  // ---- app folder explorer
  var TREE = ['app/layout.tsx', 'app/page.tsx', 'app/(marketing)/layout.tsx', 'app/(marketing)/pricing/page.tsx', 'app/shop/layout.tsx', 'app/shop/loading.tsx', 'app/shop/page.tsx', 'app/shop/[id]/page.tsx', 'app/shop/[id]/error.tsx', 'app/docs/[...slug]/page.tsx', 'app/api/orders/route.ts', 'app/_components/Card.tsx'];
  add('nextrouting', 'fw-app-folder', 'Click a file in app/: which URL is it, and what wraps it?', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div class="fw-aftree"></div><div class="fw-afout"></div></div><p class="muted">Folders in (brackets) group without a URL segment; _folders are private; layouts wrap every page below them and stay mounted on navigation.</p>');
    var tree = w.querySelector('.fw-aftree'), out = w.querySelector('.fw-afout');
    TREE.forEach(function (f) {
      var parts = f.split('/'), name = parts.pop(), dir = parts.join('/') + '/';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fw-affile';
      b.innerHTML = '<span class="muted">' + esc(dir) + '</span>' + esc(name); b.title = f;
      b.addEventListener('click', function () { show(f); tree.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); });
      tree.appendChild(b);
    });
    function show(f) {
      var parts = f.split('/'), file = parts.pop(), dirs = parts;
      var segs = dirs.slice(1).filter(function (s) { return !/^\(.*\)$/.test(s); });
      var url = '/' + segs.map(function (s) { return s.indexOf('[...') === 0 ? '<i>…' + s.slice(4, -1) + '</i>' : s[0] === '[' ? '<i>:' + s.slice(1, -1) + '</i>' : esc(s); }).join('/');
      var layouts = []; for (var i = 1; i <= dirs.length; i++) { var d = dirs.slice(0, i).join('/'); if (TREE.indexOf(d + '/layout.tsx') >= 0) layouts.push(d + '/layout.tsx'); }
      var role = { 'page.tsx': 'a page (makes the URL reachable)', 'layout.tsx': 'a layout (wraps everything below, persists)', 'loading.tsx': 'a Suspense fallback for this segment', 'error.tsx': 'an error boundary (must be \'use client\')', 'route.ts': 'an API route handler (GET/POST…)' }[file];
      if (dirs.some(function (s) { return s[0] === '_'; })) { out.innerHTML = '<p><b>' + esc(f) + '</b></p><p class="fw-err">Private folder: not a route. Use it for components colocated with routes.</p>'; return; }
      var html = '<p><b>' + esc(f) + '</b> is ' + role + '.</p><p>URL: <code>' + url + '</code></p>';
      if (file === 'page.tsx') {
        html += '<p>Rendered as:</p><div class="fw-afnest">';
        var inner = '<div class="fw-afbox pg">' + esc(f.replace('app/', '')) + '</div>';
        var bounds = [];
        if (TREE.indexOf(dirs.join('/') + '/error.tsx') >= 0) inner = '<div class="fw-afbox er"><small>error.tsx boundary</small>' + inner + '</div>';
        dirs.forEach(function (_, i) { var d = dirs.slice(0, i + 1).join('/'); if (TREE.indexOf(d + '/loading.tsx') >= 0) bounds.push(d); });
        if (bounds.length) inner = '<div class="fw-afbox ld"><small>Suspense ← ' + esc(bounds[bounds.length - 1]) + '/loading.tsx</small>' + inner + '</div>';
        for (var j = layouts.length - 1; j >= 0; j--) inner = '<div class="fw-afbox ly"><small>' + esc(layouts[j]) + '</small>' + inner + '</div>';
        html += inner + '</div>';
      } else if (file === 'layout.tsx') {
        html += '<p>Wraps: ' + TREE.filter(function (t) { return t.indexOf(dirs.join('/') + '/') === 0 && /page\.tsx$/.test(t); }).map(function (t) { return '<code>' + esc(t) + '</code>'; }).join(' ') + '</p>';
      }
      out.innerHTML = html;
    }
    tree.querySelectorAll('button')[7].click();
  });

  // ---- client boundary bundle meter
  var COMPS = [
    { id: 'page', name: 'ProductPage', kb: 6, needs: '', imports: ['marked', 'gallery', 'cart', 'reviews', 'recent'] },
    { id: 'marked', name: 'Markdown description (marked)', kb: 38, needs: '' },
    { id: 'gallery', name: 'Gallery with zoom', kb: 12, needs: 'onClick + state' },
    { id: 'cart', name: 'AddToCart button', kb: 4, needs: 'onClick + state' },
    { id: 'reviews', name: 'Reviews list (date-fns)', kb: 22, needs: '' },
    { id: 'recent', name: 'Recently viewed (localStorage)', kb: 3, needs: 'browser API' }
  ];
  add('nextserver', 'fw-client-boundary', 'Where should "use client" go? Watch the browser bundle', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div class="fw-cbls"></div><div><div class="fw-cbmeter"><div class="fw-cbbar"></div></div><pre class="fw-code fw-ops fw-cbout"></pre></div></div><p class="muted">Tick a component to mark its file with <code>\'use client\'</code>. Marking the page itself pulls everything it imports into the browser. Components that need state, events or browser APIs must be client components; the rest are cheaper on the server.</p>');
    var ls = w.querySelector('.fw-cbls'), out = w.querySelector('.fw-cbout'), bar = w.querySelector('.fw-cbbar');
    var on = { gallery: true, cart: true, recent: true };
    COMPS.forEach(function (c) {
      var l = document.createElement('label'); l.className = 'fw-cbrow';
      l.innerHTML = '<input type="checkbox"' + (on[c.id] ? ' checked' : '') + '> <span><b>' + esc(c.name) + '</b><br><small class="muted">' + c.kb + ' KB' + (c.needs ? ' · needs ' + esc(c.needs) : ' · display only') + '</small></span>';
      l.querySelector('input').addEventListener('change', function (e) { on[c.id] = e.target.checked; run(); });
      ls.appendChild(l);
    });
    function run() {
      var client = {}, pageClient = on.page;
      COMPS.forEach(function (c) { if (pageClient || on[c.id]) client[c.id] = true; });
      var kb = 58, list = []; // react runtime
      COMPS.forEach(function (c) { if (client[c.id]) { kb += c.kb; list.push(c.name + ' (' + c.kb + ' KB)'); } });
      var broken = COMPS.filter(function (c) { return c.needs && !client[c.id]; });
      bar.style.width = Math.min(100, kb / 160 * 100) + '%'; bar.className = 'fw-cbbar' + (kb > 100 ? ' big' : '');
      out.textContent = 'Browser JS: ~' + kb + ' KB (58 KB React + client components)\n\nIn the client bundle:\n  ' + (list.join('\n  ') || '(none)') + (pageClient ? '\n\n⚠ "use client" on the page: every import became client code, and the page can no longer await the database.' : '') + (broken.length ? '\n\n✕ Errors:\n  ' + broken.map(function (c) { return c.name + ': ' + c.needs + ' only works in a client component'; }).join('\n  ') : '\n\n✓ Builds.');
    }
    run();
  });

  // ---- Astro islands scheduler
  var ISL = [
    { name: 'Header nav', kb: 0, pos: 0 }, { name: 'Search box', kb: 18, pos: 0 }, { name: 'Hero', kb: 0, pos: 1 }, { name: 'Pricing calculator', kb: 14, pos: 2 }, { name: 'Testimonials carousel', kb: 25, pos: 3 }, { name: 'Chat widget', kb: 32, pos: 4 }
  ];
  add('sveltekitastro', 'fw-islands', 'Astro islands: choose a directive for each component', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div class="fw-isls"></div><div><div class="fw-ispage"></div><label class="muted">User scrolls to <input type="range" class="fw-isscroll" min="0" max="4" value="1"> <span class="fw-isscv"></span></label><pre class="fw-code fw-ops fw-isout"></pre></div></div>');
    var ls = w.querySelector('.fw-isls'), page = w.querySelector('.fw-ispage'), out = w.querySelector('.fw-isout'), scroll = w.querySelector('.fw-isscroll');
    var dir = { 'Header nav': 'none', 'Search box': 'load', 'Hero': 'none', 'Pricing calculator': 'visible', 'Testimonials carousel': 'visible', 'Chat widget': 'load' };
    var OPTS = ['none', 'load', 'idle', 'visible', 'only'];
    ISL.forEach(function (c) {
      var r = document.createElement('div'); r.className = 'fw-isrow';
      r.innerHTML = '<span>' + esc(c.name) + (c.kb ? ' <small class="muted">' + c.kb + ' KB</small>' : ' <small class="muted">static</small>') + '</span>';
      if (c.kb) { var s = document.createElement('select'); OPTS.forEach(function (o) { var op = document.createElement('option'); op.value = o; op.textContent = o === 'none' ? '(no directive)' : 'client:' + o; s.appendChild(op); }); s.value = dir[c.name]; s.addEventListener('change', function () { dir[c.name] = s.value; run(); }); r.appendChild(s); }
      ls.appendChild(r);
    });
    function run() {
      var sc = +scroll.value, kb = 0, early = 0, lines = [];
      w.querySelector('.fw-isscv').textContent = ['top', 'hero', 'pricing', 'testimonials', 'footer'][sc];
      page.innerHTML = ISL.map(function (c) {
        var d = c.kb ? dir[c.name] : 'none', st, at;
        if (!c.kb || d === 'none') { st = 'static'; at = c.kb ? 'HTML only, never interactive' : 'HTML, 0 KB'; }
        else if (d === 'load' || d === 'only') { st = 'hyd'; at = 'hydrates at page load'; early += c.kb; }
        else if (d === 'idle') { st = 'hyd'; at = 'hydrates when the browser is idle (~1 s)'; }
        else { st = c.pos <= sc ? 'hyd' : 'wait'; at = c.pos <= sc ? 'hydrated when scrolled into view' : 'waiting: not scrolled to yet (0 KB so far)'; }
        if (st === 'hyd') kb += c.kb;
        if (d === 'only') at += ' (client:only: no server HTML, blank until then)';
        if (c.kb && d === 'none') lines.push('⚠ ' + c.name + ' is interactive but has no directive: its buttons will not work.');
        return '<div class="fw-isblk ' + st + '"><b>' + esc(c.name) + '</b><small>' + esc(at) + '</small></div>';
      }).join('');
      out.textContent = 'JS downloaded so far: ' + kb + ' KB  (blocking the first moments: ' + early + ' KB)\nA React SPA of the same page: ~' + (58 + 18 + 14 + 25 + 32 + 40) + ' KB up front.' + (lines.length ? '\n\n' + lines.join('\n') : '') + (dir['Chat widget'] === 'load' ? '\n\nTip: the chat widget is rarely used in the first seconds: client:idle frees 32 KB at load.' : '');
    }
    scroll.addEventListener('input', run); run();
  });

  // ---- hosting latency calculator
  add('hosting', 'fw-deploy-latency', 'Where should the function run? Latency for a user in Sydney', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Page needs <select class="fw-dlq"><option value="0">no database (redirect)</option><option value="1">1 query</option><option value="4" selected>4 sequential queries</option></select></label><label>Database in <select class="fw-dldb"><option value="fra" selected>Frankfurt</option><option value="glob">a global edge database</option></select></label></div><div class="fw-dlrows"></div><p class="muted">Round trips: Sydney ↔ Sydney edge 10 ms, Sydney ↔ Frankfurt 280 ms, Frankfurt function ↔ Frankfurt database 2 ms. A simple model: real numbers vary.</p>');
    var rows = w.querySelector('.fw-dlrows');
    function run() {
      var q = +w.querySelector('.fw-dlq').value, glob = w.querySelector('.fw-dldb').value === 'glob';
      var opts = [
        ['Static page from the CDN', 10, 'no code runs; only possible if the page is the same for everyone'],
        ['Edge function in Sydney', 10 + q * (glob ? 10 : 280) + 5, glob ? 'close to the user and to a replicated database' : 'each query crosses the world: ' + q + ' × 280 ms'],
        ['Serverless function in Frankfurt', 280 + q * (glob ? 6 : 2) + 25, 'one long trip, then fast queries next to the data (+ cold start sometimes)'],
        ['Container in Frankfurt', 280 + q * (glob ? 6 : 2) + 5, 'same as above, always warm, steady cost']
      ];
      var max = Math.max.apply(null, opts.map(function (o) { return o[1]; }));
      var best = Math.min.apply(null, opts.slice(1).map(function (o) { return o[1]; }));
      rows.innerHTML = opts.map(function (o, i) {
        return '<div class="fw-dlrow"><span>' + o[0] + '</span><div class="fw-dlbar"><div style="width:' + Math.max(2, o[1] / max * 100) + '%" class="' + (i && o[1] === best ? 'best' : '') + '"></div></div><b>' + Math.round(o[1]) + ' ms</b><small class="muted">' + o[2] + '</small></div>';
      }).join('');
    }
    w.querySelectorAll('select').forEach(function (x) { x.addEventListener('change', run); }); run();
  });
})();

// Chapter 27 · widgets: a Storybook-style component workshop, a sticky feature-flag rollout,
// a clock-change calculator, and reviewing an AI-written diff
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- 26.2 Storybook workshop
  var STORIES = {
    Primary: { label: 'Order', variant: 'primary', loading: false, disabled: false },
    Danger: { label: 'Cancel order', variant: 'danger', loading: false, disabled: false },
    Loading: { label: 'Order', variant: 'primary', loading: true, disabled: false },
    LongText: { label: 'Order 12 almond croissants for Saturday pickup', variant: 'secondary', loading: false, disabled: false }
  };
  var VAR = { primary: ['#17807a', '#fffaf2', '#17807a'], secondary: ['#f6ecdc', '#2b2219', '#c9b18c'], danger: ['#b8432f', '#fffaf2', '#b8432f'] };
  add('doctools', 'fw-storybook', 'A component workshop', 'How it works', function (host) {
    var w = box(host,
      '<div style="display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:start">' +
        '<div><div class="be-h">Forms / Button</div><div class="sb-list" style="display:grid;gap:4px"></div></div>' +
        '<div><div class="row"><button type="button" class="be-chip on" data-tab="canvas">Canvas</button><button type="button" class="be-chip" data-tab="docs">Docs</button><span class="muted sb-src" style="font:12px ui-monospace,Menlo,monospace"></span></div>' +
          '<div class="sb-canvas" style="background:#efe2cc;border-radius:12px;min-height:110px;display:flex;align-items:center;justify-content:center;padding:18px"></div>' +
          '<div class="sb-docs" style="display:none"></div>' +
          '<div class="be-h" style="margin-top:10px">Controls</div>' +
          '<div class="row"><label>label <input type="text" class="c-label" style="width:240px"></label>' +
          '<label>variant <select class="c-variant"><option>primary</option><option>secondary</option><option>danger</option></select></label>' +
          '<label><input type="checkbox" class="c-loading"> loading</label><label><input type="checkbox" class="c-disabled"> disabled</label></div>' +
          '<p class="sbhint muted" style="margin:6px 0 0"></p></div>' +
      '</div>');
    var args = null, current = 'Primary';
    var list = w.querySelector('.sb-list');
    list.innerHTML = Object.keys(STORIES).map(function (k) { return '<button type="button" class="be-chip" data-story="' + k + '" style="text-align:left">' + k + '</button>'; }).join('');
    function draw() {
      var v = VAR[args.variant];
      var btn = '<button type="button" tabindex="-1" style="background:' + v[0] + ';color:' + v[1] + ';border:2px solid ' + v[2] + ';border-radius:12px;padding:10px 18px;font-weight:700;font-size:14px;max-width:260px;' + (args.disabled || args.loading ? 'opacity:.6;cursor:not-allowed;' : '') + '">' + (args.loading ? '⟳ ' : '') + esc(args.label) + '</button>';
      w.querySelector('.sb-canvas').innerHTML = btn;
      w.querySelector('.sb-src').textContent = '<Button ' + ['label="' + args.label + '"', 'variant="' + args.variant + '"'].concat(args.loading ? ['loading'] : [], args.disabled ? ['disabled'] : []).join(' ') + ' />';
      w.querySelector('.sb-docs').innerHTML = '<table class="be-tbl" style="width:100%;border-collapse:collapse;font-size:13px;background:#f6ecdc;border-radius:12px"><thead><tr><th style="text-align:left;padding:6px">Prop</th><th style="text-align:left;padding:6px">Type</th><th style="text-align:left;padding:6px">Description (from JSDoc)</th><th style="text-align:left;padding:6px">Value</th></tr></thead><tbody>' +
        [['label', 'string', 'Text on the button.', args.label], ['variant', '"primary" | "secondary" | "danger"', 'Visual style. Use "danger" for destructive actions.', args.variant], ['loading', 'boolean', 'Shows a spinner and blocks clicks.', String(args.loading)], ['disabled', 'boolean', 'Greys out the button.', String(args.disabled)]]
          .map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td style="padding:6px;border-top:1px solid #e2d2b6;' + (i < 2 ? 'font-family:ui-monospace,Menlo,monospace;' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      var note = args.label.length > 30 ? 'Long text: does the button wrap or overflow? This is why a LongText story exists.' : args.variant === 'danger' ? 'Danger: the docs tell people when to use it.' : args.loading ? 'Loading: clicks are blocked while the order is sent.' : 'Change a control: the story re-renders with new args.';
      w.querySelector('.sbhint').textContent = note;
    }
    function pick(k) {
      current = k; args = Object.assign({}, STORIES[k]);
      list.querySelectorAll('[data-story]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-story') === k); });
      w.querySelector('.c-label').value = args.label; w.querySelector('.c-variant').value = args.variant;
      w.querySelector('.c-loading').checked = args.loading; w.querySelector('.c-disabled').checked = args.disabled;
      draw();
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('[data-story]'); if (b) pick(b.getAttribute('data-story')); });
    w.querySelector('.c-label').addEventListener('input', function (e) { args.label = e.target.value; draw(); });
    w.querySelector('.c-variant').addEventListener('change', function (e) { args.variant = e.target.value; draw(); });
    w.querySelector('.c-loading').addEventListener('change', function (e) { args.loading = e.target.checked; draw(); });
    w.querySelector('.c-disabled').addEventListener('change', function (e) { args.disabled = e.target.checked; draw(); });
    w.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () {
      var t = b.getAttribute('data-tab');
      w.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
      w.querySelector('.sb-canvas').style.display = t === 'canvas' ? 'flex' : 'none';
      w.querySelector('.sb-docs').style.display = t === 'docs' ? 'block' : 'none';
    }); });
    pick(current);
  });

  // ---- 26.4 feature flag rollout
  function bucket(text) { var h = 0; for (var i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 1000003; return h % 100; }
  add('observability', 'fw-flag-rollout', 'Roll out new-checkout', 'Under the hood', function (host) {
    var w = box(host,
      '<div class="row"><label>Rollout <input type="range" class="f-pct" min="0" max="100" step="1" value="10" style="width:220px"></label><b class="f-val">10%</b>' +
      '<label><input type="checkbox" class="f-on" checked> flag on (kill switch)</label><label><input type="checkbox" class="f-staff"> always on for staff</label></div>' +
      '<div class="f-grid" style="display:grid;grid-template-columns:repeat(20,1fr);gap:5px;margin:10px 0"></div>' +
      '<p class="f-sum" style="margin:4px 0"></p><p class="muted" style="margin:0;font-size:13px">Each square is a user. Their bucket is a hash of "new-checkout:" + their id, so moving the slider up only ever adds users. Staff are the squares with a dot.</p>');
    var USERS = []; for (var i = 0; i < 100; i++) USERS.push({ id: 'u' + (i * 7 + 3), staff: i % 17 === 0 });
    function draw() {
      var pct = +w.querySelector('.f-pct').value, on = w.querySelector('.f-on').checked, staff = w.querySelector('.f-staff').checked;
      w.querySelector('.f-val').textContent = pct + '%';
      var n = 0;
      w.querySelector('.f-grid').innerHTML = USERS.map(function (u) {
        var b = bucket('new-checkout:' + u.id);
        var en = on && ((staff && u.staff) || b < pct);
        if (en) n++;
        return '<div title="' + u.id + ' · bucket ' + b + '" style="aspect-ratio:1;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#fffaf2;background:' + (en ? '#17807a' : on ? '#dccbb0' : '#c9a39a') + '">' + (u.staff ? '●' : '') + '</div>';
      }).join('');
      w.querySelector('.f-sum').innerHTML = on ? '<b>' + n + ' of 100</b> users see the new checkout.' : '<b style="color:#8a2219">Kill switch: nobody sees the new checkout.</b> No deploy needed; SDKs pick up the change within seconds.';
    }
    ['.f-pct', '.f-on', '.f-staff'].forEach(function (s) { w.querySelector(s).addEventListener('input', draw); w.querySelector(s).addEventListener('change', draw); });
    draw();
  });

  // ---- 26.5 clock change
  var CASES = {
    forward: { zone: 'Europe/London', start: 'Sat 28 Mar 2026, 09:00 GMT (+00:00)', day: 'Sun 29 Mar 2026, 09:00 BST (+01:00)', hours: 'Sun 29 Mar 2026, 10:00 BST (+01:00)', note: 'Clocks go forward at 01:00 on 29 March, so that day has 23 hours. Adding 24 hours lands at 10:00: the customer arrives an hour late.' },
    back: { zone: 'Europe/London', start: 'Sat 24 Oct 2026, 09:00 BST (+01:00)', day: 'Sun 25 Oct 2026, 09:00 GMT (+00:00)', hours: 'Sun 25 Oct 2026, 08:00 GMT (+00:00)', note: 'Clocks go back at 02:00 on 25 October, so that day has 25 hours. Adding 24 hours lands at 08:00, before the shop opens.' },
    warsaw: { zone: 'Europe/Warsaw', start: 'Sat 28 Mar 2026, 09:00 CET (+01:00)', day: 'Sun 29 Mar 2026, 09:00 CEST (+02:00)', hours: 'Sun 29 Mar 2026, 10:00 CEST (+02:00)', note: 'Poland changes on the same night as the UK (EU rules), at 02:00 local time.' },
    tokyo: { zone: 'Asia/Tokyo', start: 'Sat 28 Mar 2026, 09:00 JST (+09:00)', day: 'Sun 29 Mar 2026, 09:00 JST (+09:00)', hours: 'Sun 29 Mar 2026, 09:00 JST (+09:00)', note: 'Japan has no daylight saving time, so both answers agree. That is why the bug never shows up in some places.' }
  };
  add('utilitylibs', 'fw-dst-clock', '"Pickup tomorrow, same time"', 'Under the hood', function (host) {
    var w = box(host, '<div class="row">' + Object.keys(CASES).map(function (k, i) { return '<button type="button" class="be-chip' + (i ? '' : ' on') + '" data-k="' + k + '">' + ({ forward: 'London, clocks forward', back: 'London, clocks back', warsaw: 'Warsaw, clocks forward', tokyo: 'Tokyo, no DST' })[k] + '</button>'; }).join('') + '</div>' +
      '<div class="be-cols" style="grid-template-columns:1fr 1fr"><div><div class="be-h">Temporal: zoned.add({ days: 1 })</div><pre class="be-raw d-day"></pre></div><div><div class="be-h">Date: + 24 * 60 * 60 * 1000 ms</div><pre class="be-raw d-hours"></pre></div></div><p class="d-note" style="margin:8px 0 0"></p>');
    function show(k) {
      var c = CASES[k];
      w.querySelectorAll('[data-k]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
      w.querySelector('.d-day').textContent = 'zone   ' + c.zone + '\nstart  ' + c.start + '\nresult ' + c.day;
      var hp = w.querySelector('.d-hours'); hp.textContent = 'zone   ' + c.zone + '\nstart  ' + c.start + '\nresult ' + c.hours;
      hp.classList.toggle('be-bad', c.day !== c.hours);
      w.querySelector('.d-note').textContent = c.note;
    }
    w.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-k')); }); });
    show('forward');
  });

  // ---- 26.6 review an AI diff
  var DIFF = [
    { t: '  import express from "express";' },
    { t: '+ import { rateLimit } from "express-rate-limit";' },
    { t: '+ import { userKey } from "express-rate-limit-user-keys";', bug: 'Invented package: it is not in package.json and not on npm (or worse, someone registered it). express-rate-limit already has keyGenerator.' },
    { t: '+ const STRIPE_KEY = "sk_live_51Hc…";', bug: 'A live secret hard-coded in source. It belongs in an environment variable or secret manager, and this one must now be rotated.' },
    { t: '+ const limiter = rateLimit({ windowMs: 60_000, limit: 10, keyGenerator: req => req.user.id });' },
    { t: '  router.post("/orders", auth, limiter, async (req, res) => {' },
    { t: '+   const order = orders.create(req.body);', bug: 'Missing await: create() returns a promise, so the response would contain an empty object and errors would be unhandled.' },
    { t: '    res.status(201).json(order);' },
    { t: '  });' },
    { t: '- it("rejects qty as a string", ...)', bug: 'A failing test was deleted instead of fixed. Never accept that from a person or an agent.' },
    { t: '+ it("limits to 10 orders a minute", ...)' }
  ];
  add('aiassist', 'fw-ai-diff', 'Review the assistant\'s diff', 'How it works', function (host) {
    var w = box(host, '<p style="margin:0 0 8px">You asked an agent to "add rate limiting to POST /orders". Click every line you would not approve. There are four.</p><div class="ai-lines" style="background:#2b2219;border-radius:12px;padding:8px 0;font:12.5px/1.6 ui-monospace,Menlo,monospace"></div><p class="ai-sum" style="margin:8px 0 4px"></p><div class="ai-why"></div><div class="row"><button type="button" class="be-chip ai-show">Show all four</button><button type="button" class="be-chip ai-reset">Start again</button></div>');
    var flagged = {};
    function draw(reveal) {
      w.querySelector('.ai-lines').innerHTML = DIFF.map(function (d, i) {
        var f = flagged[i], col = d.t.charAt(0) === '+' ? '#bfe3c7' : d.t.charAt(0) === '-' ? '#f3b9ad' : '#e6d6bd';
        var bg = f ? (d.bug ? 'background:#6a2a1f;' : 'background:#4a3d2c;') : (reveal && d.bug ? 'background:#5a3a16;' : '');
        return '<div data-i="' + i + '" style="cursor:pointer;padding:1px 12px;color:' + col + ';white-space:pre-wrap;word-break:break-word;' + bg + '">' + esc(d.t) + (f ? (d.bug ? '  ✗ flagged' : '  (this line is fine)') : '') + '</div>';
      }).join('');
      var found = DIFF.filter(function (d, i) { return d.bug && flagged[i]; }).length;
      w.querySelector('.ai-sum').innerHTML = '<b>' + found + ' of 4</b> problems found.' + (found === 4 ? ' The tests would probably still pass: that is why you read the diff.' : '');
      w.querySelector('.ai-why').innerHTML = DIFF.map(function (d, i) { return d.bug && (flagged[i] || reveal) ? '<div class="be-logrow"><b>' + esc(d.t.slice(2, 48)) + '…</b> ' + esc(d.bug) + '</div>' : ''; }).join('');
    }
    w.querySelector('.ai-lines').addEventListener('click', function (e) { var r = e.target.closest('[data-i]'); if (!r) return; var i = +r.getAttribute('data-i'); flagged[i] = !flagged[i]; draw(false); });
    w.querySelector('.ai-show').addEventListener('click', function () { draw(true); });
    w.querySelector('.ai-reset').addEventListener('click', function () { flagged = {}; draw(false); });
    draw(false);
  });
})();

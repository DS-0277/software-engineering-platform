/*
 * Software Architecture course, chapter 10 widgets (architecture case studies).
 * 3D scenes use DK.story in the warm, colourful style; 2D widgets use the warm .ww-* styles.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 10.1 which style fits? (2D sliders) */
  reg('style-fit', function (host) {
    var team = 5, change = 4;
    var cl = function (v) { return Math.max(3, Math.min(98, v)); }, lg = function (v) { return Math.log(v) / Math.LN2; };
    var STY = [
      { n: 'Modular monolith', f: function () { return cl(95 - 18 * lg(Math.max(1, team / 8)) + change * 1.5); }, why: 'One deployable and one database: cheap to run and easy to reshape when the product changes. Module boundaries keep extraction possible later.' },
      { n: 'Serverless functions', f: function () { return cl(70 - 10 * lg(team / 5) + change); }, why: 'Almost no operations and cheap at low traffic, but logic spreads across many small functions as the product grows.' },
      { n: 'Service-based', f: function () { return cl(55 + 6 * lg(team / 8) - change * 1.5); }, why: 'A handful of coarse services sharing a database: a middle step when a few teams need some independence.' },
      { n: 'Microservices', f: function () { return cl(20 + 16 * lg(team / 4) - change * 4); }, why: 'Many teams deploy independently and scale parts separately. Worth its heavy operational cost only with many teams and stable boundaries.' }
    ];
    var l1 = el('div', { class: 'w-note' }), l2 = el('div', { class: 'w-note' });
    var s1 = el('input', { type: 'range', min: 0, max: 100, step: 1, class: 'dk-range', 'aria-label': 'Developers', style: 'width:100%;max-width:460px' });
    var s2 = el('input', { type: 'range', min: 0, max: 12, step: 1, value: change, class: 'dk-range', 'aria-label': 'Direction changes per year', style: 'width:100%;max-width:460px' });
    var toT = function (v) { return Math.round(2 * Math.pow(150, v / 100)); }, fromT = function (t) { return Math.round(100 * Math.log(t / 2) / Math.log(150)); };
    s1.value = fromT(team);
    var presets = el('div', { class: 'ww-choices' });
    [['Tutorly today (5 devs, pivots often)', 5, 4], ['A scale-up (30 devs)', 30, 2], ['A large company (150 devs, stable domain)', 150, 1]].forEach(function (p) {
      presets.appendChild(el('button', { type: 'button', class: 'ww-choice', text: p[0], onclick: function () { team = p[1]; change = p[2]; s1.value = fromT(team); s2.value = change; draw(); } }));
    });
    var bars = el('div'), note = el('p');
    s1.addEventListener('input', function () { team = toT(+s1.value); draw(); });
    s2.addEventListener('input', function () { change = +s2.value; draw(); });
    host.appendChild(presets); host.appendChild(l1); host.appendChild(s1); host.appendChild(l2); host.appendChild(s2); host.appendChild(el('div', { class: 'ww-panel' }, [bars, note]));
    function draw() {
      l1.textContent = 'Developers: ' + team;
      l2.textContent = 'Big direction changes per year: ' + change;
      var sc = STY.map(function (s) { return { s: s, v: s.f() }; }), best = sc.slice().sort(function (a, b) { return b.v - a.v; })[0];
      bars.innerHTML = sc.map(function (x) {
        var top = x === best;
        return '<div class="ww-bar"><span>' + (top ? '<b>★ ' + x.s.n + '</b>' : x.s.n) + '</span><div><i style="width:' + Math.round(x.v) + '%;background:' + (top ? '#c8611f' : '#d9b48a') + '"></i></div><b>' + Math.round(x.v) + '% fit</b></div>';
      }).join('');
      note.innerHTML = '<b>' + best.s.n + ':</b> ' + esc(best.s.why) + ' <small>(A rough guide, not a formula: real decisions also weigh skills, budget and quality goals.)</small>';
    }
    draw();
  });

  /* -------------------------------------------------- 10.2 strangling a legacy insurance system */
  reg('migration-story', function (host) {
    var NEW = ['quotes', 'docs', 'policy', 'claims', 'billing'];
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: {
        newz: { label: 'New platform', x: 5.5, z: -3.6, w: 13, d: 5.2, color: C.teal },
        oldz: { label: 'Legacy', x: 5.5, z: 3.4, w: 13, d: 4.6, color: C.slate }
      },
      nodes: {
        users: { label: 'Customers + agents', kind: 'crowd', x: -9, z: 0, scale: 0.55 },
        facade: { label: 'Routing facade', kind: 'lb', x: -4.6, z: 0, color: C.violet },
        quotes: { label: 'Quotes', x: 0.5, z: -3, color: C.orange, scale: 0.7 },
        docs: { label: 'Self-service', x: 3, z: -3, color: C.sky, scale: 0.7 },
        policy: { label: 'Policies', x: 5.5, z: -3, color: C.pink, scale: 0.7 },
        claims: { label: 'Claims', x: 8, z: -3, color: C.green, scale: 0.7 },
        billing: { label: 'Billing', x: 10.5, z: -3, color: C.amber, scale: 0.7 },
        acl: { label: 'Anti-corruption layer', kind: 'box', x: 1.5, z: 3.6, color: C.violet, scale: 0.7 },
        legacy: { label: 'Policy system (1999)', kind: 'tower', x: 7, z: 3.6, color: C.slate, scale: 0.75 }
      },
      links: [['users', 'legacy'], ['users', 'facade'], ['facade', 'legacy'], ['facade', 'quotes'], ['facade', 'docs'], ['facade', 'policy'], ['facade', 'claims'], ['facade', 'billing'], ['quotes', 'acl'], ['acl', 'legacy'], ['legacy', 'policy', 'async']],
      stats: [{ id: 'moved', label: 'Traffic on the new platform', icon: '🌱' }, { id: 'risk', label: 'Way back', icon: '↩' }, { id: 'cost', label: 'Running', icon: '💰' }],
      steps: [
        { title: 'Everything runs on one old system', tag: 'YEAR 0', show: ['users', 'legacy'], links: [0], zones: ['oldz'], state: { legacy: 'hot' }, badges: { legacy: '3 months per price change' },
          flows: [{ path: ['users', 'legacy'], rate: 1.2, reply: true }],
          stats: { moved: '0%', risk: '–', cost: 'legacy only' },
          html: '<p>Quotes, policies, claims and billing all live in one system from 1999. Changes are slow, and the people who understand it are retiring. The business cannot stop for a single day.</p>' },
        { title: 'Put a facade in front, change nothing else', tag: 'STEP 1', show: ['users', 'facade', 'legacy'], links: [1, 2], zones: ['oldz'], state: { facade: 'new' }, badges: { facade: 'routes by feature' },
          flows: [{ path: ['users', 'facade', 'legacy'], rate: 1.2, reply: true }],
          stats: { moved: '0%', risk: ['flip a route back', 'ok'], cost: 'legacy + facade' },
          html: '<p>A <b>routing facade</b> now sits in front. Users notice nothing: every route still goes to the old system. From now on, each feature can be switched, and switched back, with one routing rule.</p>' },
        { title: 'New quotes run in shadow mode', tag: 'STEP 2', show: ['users', 'facade', 'legacy', 'quotes', 'acl'], links: [1, 2, 3, 8, 9], zones: ['newz', 'oldz'], state: { quotes: 'check', acl: 'new' },
          badges: { quotes: 'shadow: 99.7% match', acl: 'translates old codes', legacy: 'still answers' },
          flows: [{ path: ['users', 'facade', 'legacy'], rate: 1.1, reply: true }, { path: ['facade', 'quotes'], kind: 'evt', rate: 0.8 }, { path: ['quotes', 'acl', 'legacy'], rate: 0.5, reply: true }],
          stats: { moved: '0% (shadow)', risk: ['nothing switched yet', 'ok'], cost: 'both, for a while' },
          html: '<p>The new <b>Quotes</b> service gets a copy of every quote request, and its prices are compared with the old system\'s. It reads policy data only through the <b>anti-corruption layer</b>, so the 1999 data model never leaks into the new code. After six weeks at 99.7% match, with every difference explained, it is trusted.</p>' },
        { title: 'Switch the first slices', tag: 'YEAR 1', show: ['users', 'facade', 'legacy', 'quotes', 'docs', 'acl'], links: [1, 2, 3, 4, 8, 9], zones: ['newz', 'oldz'], state: { quotes: 'pass', docs: 'new' },
          badges: { quotes: 'live', docs: 'live', acl: '', legacy: 'policies, claims, billing' },
          flows: [{ path: ['users', 'facade', 'quotes'], rate: 1, reply: true }, { path: ['users', 'facade', 'docs'], rate: 0.7, reply: true }, { path: ['facade', 'legacy'], rate: 0.7, reply: true }],
          stats: { moved: ['≈ 35%', 'warn'], risk: ['flip a route back', 'ok'], cost: 'both' },
          html: '<p>Quotes and self-service (viewing documents) now run on the new platform. Both were valuable and low-risk: no money moves, no legal promise is made. If anything goes wrong, the route flips back in minutes.</p>' },
        { title: 'Policies and claims move, data kept in sync', tag: 'YEARS 2-3', show: ['users', 'facade', 'legacy', 'quotes', 'docs', 'policy', 'claims', 'acl'], links: [1, 2, 3, 4, 5, 6, 8, 9, 10], zones: ['newz', 'oldz'], state: { policy: 'new', claims: 'new' },
          badges: { policy: 'live', claims: 'live', legacy: 'billing only + sync', quotes: '', docs: '', acl: '' },
          flows: [{ path: ['users', 'facade', 'policy'], rate: 0.9, reply: true }, { path: ['users', 'facade', 'claims'], rate: 0.8, reply: true }, { path: ['legacy', 'policy'], kind: 'evt', rate: 0.7 }, { path: ['facade', 'legacy'], rate: 0.4, reply: true }],
          stats: { moved: ['≈ 80%', 'warn'], risk: ['per-slice rollback', 'ok'], cost: 'both + sync' },
          html: '<p>New policy sales and claims move over. While billing still lives in the old system, <b>change data capture</b> keeps both sides in step. This is the expensive middle: two systems, a sync to watch, and careful testing of every edge case.</p>' },
        { title: 'Billing moves, the old system switches off', tag: 'YEAR 4', show: ['users', 'facade', 'legacy'].concat(NEW), links: [1, 3, 4, 5, 6, 7], zones: ['newz', 'oldz'], state: { legacy: 'down', billing: 'new' },
          badges: { legacy: 'switched off', billing: 'live', policy: '', claims: '' },
          flows: [{ path: ['users', 'facade', 'quotes'], rate: 0.6, reply: true }, { path: ['users', 'facade', 'policy'], rate: 0.6, reply: true }, { path: ['users', 'facade', 'claims'], rate: 0.5, reply: true }, { path: ['users', 'facade', 'billing'], rate: 0.6, reply: true }],
          stats: { moved: ['100%', 'ok'], risk: ['done', 'ok'], cost: ['new platform only', 'ok'] },
          html: '<p>The hardest slice, billing, goes last, after the team has learned from every earlier move. Then the old system is <b>decommissioned</b>, a planned and funded milestone. Four years, no big-bang weekend, and value delivered every quarter.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 10.3 add and remove plug-ins (2D) */
  reg('plugin-board', function (host) {
    var PL = [
      { id: 'icons', name: 'Icon library', by: 'Studio Nine', api: 3, perms: ['insert shapes'], ms: 40, icon: '🎨' },
      { id: 'tr', name: 'Translate text', by: 'LinguaCo', api: 3, perms: ['read selection', 'edit text', 'network: api.lingua.example'], ms: 90, icon: '🌍' },
      { id: 'a11y', name: 'Contrast checker', by: 'A11y Labs', api: 2, perms: ['read document'], ms: 60, icon: '👁' },
      { id: 'old', name: 'Old print export', by: 'PrintCorp', api: 1, perms: ['read document'], ms: 70, icon: '🖨' },
      { id: 'free', name: 'FreeFonts Pro', by: 'unknown', api: 3, perms: ['read all files', 'network: any host'], ms: 300, icon: '🔤' }
    ];
    var SUPPORTED = [2, 3], on = {}, log = [];
    var editor = el('div'), list = el('div', { style: 'display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:10px' }), stats = el('div', { class: 'ww-stats', style: 'margin-top:10px' }), logBox = el('div', { class: 'ww-panel' });
    host.appendChild(editor); host.appendChild(stats); host.appendChild(list); host.appendChild(logBox);
    function say(t, tone) { log.unshift([t, tone]); log = log.slice(0, 5); }
    function draw() {
      var inst = PL.filter(function (p) { return on[p.id]; });
      var g = '<svg class="aw-svg" viewBox="0 0 860 220" role="img" aria-label="The editor with installed plug-ins"><rect width="860" height="220" rx="16" fill="#f3e2c4"/>';
      g += '<rect x="20" y="20" width="820" height="40" rx="10" fill="#c8611f"/><text x="36" y="46" style="font-size:15px;font-weight:800" fill="#fff">✏ Sketchbook</text>';
      inst.forEach(function (p, i) { g += '<rect x="' + (200 + i * 120) + '" y="26" width="112" height="28" rx="14" fill="#f8ead2"/><text x="' + (256 + i * 120) + '" y="45" text-anchor="middle" style="font-size:12px;font-weight:800" fill="#3b2a1a">' + p.icon + ' ' + esc(p.name.split(' ')[0]) + '</text>'; });
      g += '<rect x="20" y="70" width="560" height="130" rx="12" fill="#fbf3e4" stroke="#dfc39a"/><rect x="60" y="95" width="130" height="80" rx="10" fill="#e48a45"/><circle cx="290" cy="135" r="40" fill="#3fb8a5"/><rect x="380" y="100" width="160" height="22" rx="6" fill="#d9b48a"/><rect x="380" y="132" width="120" height="22" rx="6" fill="#d9b48a"/>';
      g += '<rect x="600" y="70" width="240" height="130" rx="12" fill="#efdcbc" stroke="#c8611f" stroke-width="2" stroke-dasharray="6 5"/><text x="720" y="90" text-anchor="middle" style="font-size:11px;font-weight:800" fill="#8a4b14">CORE: document · undo</text><text x="720" y="103" text-anchor="middle" style="font-size:11px;font-weight:800" fill="#8a4b14">save · permissions</text>';
      inst.forEach(function (p, i) { g += '<rect x="' + (614 + (i % 2) * 112) + '" y="' + (110 + Math.floor(i / 2) * 30) + '" width="104" height="26" rx="8" fill="#fbf0dc" stroke="#a98bd6" stroke-width="2"/><text x="' + (666 + (i % 2) * 112) + '" y="' + (128 + Math.floor(i / 2) * 30) + '" text-anchor="middle" style="font-size:11px;font-weight:700" fill="#5b3f8a">🔒 sandbox: ' + p.icon + '</text>'; });
      editor.innerHTML = g + '</svg>';
      var start = inst.reduce(function (a, p) { return a + p.ms; }, 120), perms = inst.reduce(function (a, p) { return a + p.perms.length; }, 0);
      stats.innerHTML = '<span><small>Plug-ins running</small><b>' + inst.length + '</b></span><span><small>Editor start-up</small><b style="color:' + (start > 400 ? '#c2453a' : '#3b2a1a') + '">' + start + ' ms</b></span><span><small>Permissions granted</small><b>' + perms + '</b></span>';
      list.innerHTML = '';
      PL.forEach(function (p) {
        var card = el('div', { class: 'ww-panel', style: 'margin-top:0' });
        card.appendChild(el('div', { html: '<b>' + p.icon + ' ' + esc(p.name) + '</b> <small>by ' + esc(p.by) + ' · API v' + p.api + '</small>' }));
        card.appendChild(el('div', { style: 'margin:4px 0', html: p.perms.map(function (x) { return '<span class="aw-pill ' + (/any host|all files/.test(x) ? 'bad' : 'warn') + '">' + esc(x) + '</span>'; }).join('') }));
        var row = el('div', { class: 'w-row' });
        row.appendChild(el('button', { type: 'button', class: 'btn small', text: on[p.id] ? 'Remove' : 'Install', onclick: function () {
          if (on[p.id]) { delete on[p.id]; say(p.name + ' removed. The core and other plug-ins are untouched.', 'ok'); }
          else if (SUPPORTED.indexOf(p.api) === -1) say(p.name + ' refused: API v' + p.api + ' is no longer supported (v2 and v3 are). The author was warned a year ago.', 'bad');
          else if (p.id === 'free') say('Warning shown: "FreeFonts Pro wants to read all your files and talk to any website." Review flagged it; most users cancel here.', 'warn');
          else { on[p.id] = 1; say(p.name + ' installed with: ' + p.perms.join(', ') + '.', 'ok'); }
          draw();
        } }));
        if (on[p.id]) row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Make it hang', onclick: function () { delete on[p.id]; say(p.name + ' used more than its 50 ms budget. The core stopped its sandbox; the editor kept running smoothly.', 'warn'); draw(); } }));
        card.appendChild(row); list.appendChild(card);
      });
      logBox.innerHTML = log.length ? log.map(function (l) { return '<div style="margin:3px 0"><span class="aw-pill ' + l[1] + '">' + (l[1] === 'ok' ? '✓' : l[1] === 'bad' ? '✕' : '!') + '</span> ' + esc(l[0]) + '</div>'; }).join('') : '<p style="margin:0">Install a plug-in to begin. Try the old print export and FreeFonts Pro too.</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 10.4 an order saga */
  reg('saga-story', function (host) {
    var CORE = ['shop', 'ord', 'stream', 'orch', 'pay', 'stock', 'ship'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        shop: { label: 'Shop', kind: 'box', x: -9, z: 0, color: C.blue },
        ord: { label: 'Orders', x: -5.4, z: 0, color: C.orange },
        stream: { label: 'Order events', kind: 'queue', x: -1.8, z: 0 },
        orch: { label: 'Order process', kind: 'tower', x: 1.8, z: 0, color: C.violet, scale: 0.6 },
        pay: { label: 'Payments', x: 5.6, z: -3.4, color: C.green, scale: 0.85 },
        stock: { label: 'Stock', x: 5.6, z: 0, color: C.amber, scale: 0.85 },
        ship: { label: 'Shipping', x: 5.6, z: 3.4, color: C.sky, scale: 0.85 },
        email: { label: 'Email', kind: 'cloud', x: -1.8, z: 3.8, color: C.pink },
        loyal: { label: 'Loyalty', kind: 'box', x: -1.8, z: -3.8, color: C.teal, scale: 0.75 }
      },
      links: [['shop', 'ord'], ['ord', 'pay'], ['pay', 'stock'], ['stock', 'ship'], ['ord', 'stream', 'async'], ['stream', 'orch', 'async'], ['orch', 'pay'], ['orch', 'stock'], ['orch', 'ship'], ['stream', 'email', 'async'], ['stream', 'loyal', 'async']],
      stats: [{ id: 'wait', label: 'Customer waits for', icon: '⏱' }, { id: 'state', label: 'Order 1042', icon: '📦' }, { id: 'money', label: 'Money', icon: '💳' }],
      steps: [
        { title: 'The old chain on a sale day', tag: 'BEFORE', show: ['shop', 'ord', 'pay', 'stock', 'ship'], links: [0, 1, 2, 3], state: { stock: 'hot', shop: 'bad' },
          at: { pay: [-1.8, 0], stock: [1.8, 0], ship: [5.6, 0] },
          badges: { stock: 'slow: 9 s', shop: 'timeout → retry', pay: 'charged twice' },
          flows: [{ path: ['shop', 'ord', 'pay', 'stock', 'ship'], kind: 'fail', rate: 1.2 }],
          stats: { wait: ['5 services in a row', 'bad'], state: ['unknown', 'bad'], money: ['double charge', 'bad'] },
          html: '<p>Checkout calls Payments, then Stock, then Shipping, waiting for each. On sale day Stock slows to 9 seconds, checkout times out, the customer presses "Buy" again, and gets charged twice.</p>' },
        { title: 'Save, publish, answer', tag: 'EVENTS', show: ['shop', 'ord', 'stream'], links: [0, 4], minSpan: 17, state: { ord: 'new' }, badges: { ord: 'pending + outbox', stream: 'OrderPlaced' },
          flows: [{ path: ['shop', 'ord'], rate: 1.2, reply: true }, { path: ['ord', 'stream'], kind: 'evt', rate: 1 }],
          stats: { wait: ['save + publish (≈ 80 ms)', 'ok'], state: 'pending', money: 'not yet' },
          html: '<p>Now checkout only validates, saves the order as <b>pending</b> together with an <code>OrderPlaced</code> event in an <b>outbox</b> (one local transaction), and answers "we have your order". A relay publishes the event.</p>' },
        { title: 'The happy path, orchestrated', tag: 'SAGA', show: CORE.concat(['email', 'loyal']), links: [0, 4, 5, 6, 7, 8, 9, 10], state: { pay: 'pass', stock: 'pass', ship: 'pass', orch: 'work' },
          badges: { orch: 'step 3 of 3', pay: 'captured', stock: 'reserved', ship: 'courier booked', email: 'listens', loyal: 'listens' },
          flows: [{ path: ['ord', 'stream', 'orch'], kind: 'evt', rate: 0.8 }, { path: ['orch', 'pay'], rate: 0.6, reply: true }, { path: ['orch', 'stock'], rate: 0.6, reply: true }, { path: ['orch', 'ship'], rate: 0.6, reply: true }, { path: ['stream', 'email'], kind: 'evt', rate: 0.5 }, { path: ['stream', 'loyal'], kind: 'evt', rate: 0.5 }],
          stats: { wait: ['nothing', 'ok'], state: ['confirmed', 'ok'], money: ['captured once', 'ok'] },
          html: '<p>The <b>Order process</b> orchestrator drives the money-and-goods steps and records each one, so "where is order 1042?" has one answer. Email and Loyalty just <b>listen</b> to events: choreography for side effects. Adding fraud checks later means adding a listener.</p>' },
        { title: 'Shipping fails: compensate', tag: 'UNHAPPY PATH', show: CORE.concat(['email', 'loyal']), links: [5, 6, 7, 8, 9], state: { ship: 'down', orch: 'change', pay: 'check', stock: 'check' },
          badges: { ship: 'no courier for 3 weeks', orch: 'run compensations', pay: 'refund', stock: 'release items', email: '"sorry, refunded"', loyal: '' },
          flows: [{ path: ['orch', 'ship'], kind: 'fail', rate: 0.8 }, { path: ['orch', 'pay'], kind: 'evt', rate: 0.8 }, { path: ['orch', 'stock'], kind: 'evt', rate: 0.8 }, { path: ['stream', 'email'], kind: 'evt', rate: 0.6 }],
          stats: { wait: 'nothing', state: ['cancelled', 'warn'], money: ['refunded', 'ok'] },
          html: '<p>No transaction spans the services, so the saga undoes what already happened: <b>refund</b> the payment, <b>release</b> the stock, mark the order cancelled and tell the customer. Every step that can succeed needs a compensating step.</p>' },
        { title: 'The same event, twice', tag: 'IDEMPOTENCY', show: CORE, links: [4, 5, 6], state: { pay: 'check' },
          badges: { pay: 'evt-881 already done: skip', stream: 'redelivered' },
          flows: [{ path: ['stream', 'orch', 'pay'], kind: 'evt', rate: 1.4 }],
          stats: { wait: 'nothing', state: ['confirmed', 'ok'], money: ['charged once', 'ok'] },
          html: '<p>Message systems deliver <b>at least once</b>, so events sometimes arrive twice. Payments stores the ids of handled events and ignores the duplicate. Messages that keep failing go to a dead-letter queue with an alert, and an order pending too long triggers its timeout path.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 10.5 cells for a multi-tenant product */
  reg('cells-story', function (host) {
    var CELLS = ['router', 'cat', 'c1', 'c1db', 'c2', 'c2db'];
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: {
        z1: { label: 'Cell 1 (canary)', x: 3.6, z: -3.8, w: 7, d: 3.4, color: C.amber },
        z2: { label: 'Cells 2-16', x: 3.6, z: -0.1, w: 7, d: 3.4, color: C.teal },
        zh: { label: 'Hospital cell', x: 3.6, z: 3.6, w: 7, d: 3.4, color: C.green }
      },
      nodes: {
        small: { label: '3,988 small clinics', kind: 'crowd', x: -9, z: -1.6, scale: 0.6 },
        hosp: { label: 'Hospital group', kind: 'crowd', x: -9, z: 2.8, scale: 0.42, color: C.red },
        shared: { label: 'ClinicFlow (one deployment)', x: 1, z: 0, color: C.orange, scale: 1.2 },
        sdb: { label: 'Shared DB', kind: 'db', x: 5.5, z: 0 },
        router: { label: 'Cell router', kind: 'lb', x: -4.6, z: 0, color: C.violet },
        cat: { label: 'Tenant catalogue', kind: 'db', x: -4.6, z: -3.6, scale: 0.6, color: C.pink },
        c1: { label: 'App', x: 2.6, z: -3.6, color: C.orange, scale: 0.7 },
        c1db: { label: 'DB', kind: 'db', x: 5.6, z: -3.6, scale: 0.6 },
        c2: { label: 'App', x: 2.6, z: 0, color: C.orange, scale: 0.7 },
        c2db: { label: 'DB', kind: 'db', x: 5.6, z: 0, scale: 0.6 },
        ch: { label: 'App', x: 2.6, z: 3.6, color: C.orange, scale: 0.7 },
        chdb: { label: 'DB', kind: 'db', x: 5.6, z: 3.6, scale: 0.6 }
      },
      links: [['small', 'shared'], ['hosp', 'shared'], ['shared', 'sdb'], ['small', 'router'], ['hosp', 'router'], ['router', 'cat'], ['router', 'c1'], ['router', 'c2'], ['router', 'ch'], ['c1', 'c1db'], ['c2', 'c2db'], ['ch', 'chdb']],
      stats: [{ id: 'radius', label: 'Blast radius', icon: '💥' }, { id: 'small', label: 'Small clinics', icon: '🏥' }, { id: 'cost', label: 'Cost per small tenant', icon: '💰' }],
      steps: [
        { title: 'One deployment for everyone', tag: 'START', show: ['small', 'hosp', 'shared', 'sdb'], links: [0, 1, 2], zones: [],
          flows: [{ path: ['small', 'shared', 'sdb'], rate: 1.2, reply: true }, { path: ['hosp', 'shared'], rate: 0.6, reply: true }],
          stats: { radius: ['100% of tenants', 'warn'], small: ['fast', 'ok'], cost: ['very low', 'ok'] },
          html: '<p>All 4,000 tenants share one deployment and one pooled database with row-level security on <code>tenant_id</code>. Cheap and simple, and fine for a long time.</p>' },
        { title: 'Monday morning import', tag: 'NOISY NEIGHBOUR', show: ['small', 'hosp', 'shared', 'sdb'], links: [0, 1, 2], zones: [], state: { shared: 'hot', sdb: 'hot' },
          badges: { hosp: '2M-row import', shared: 'p95 4 s' },
          flows: [{ path: ['hosp', 'shared', 'sdb'], rate: 3 }, { path: ['small', 'shared'], kind: 'fail', rate: 1 }],
          stats: { radius: ['100% of tenants', 'bad'], small: ['timeouts', 'bad'], cost: 'very low' },
          html: '<p>A hospital group imports two million appointments every Monday. The shared database is saturated and 3,988 small clinics see timeouts while their receptionists try to book patients.</p>' },
        { title: 'Split into cells', tag: 'CELLS', show: ['small', 'hosp'].concat(CELLS), links: [3, 4, 5, 6, 7, 9, 10], zones: ['z1', 'z2'], state: { router: 'new', cat: 'new' },
          badges: { router: 'tenant from the token', cat: 'tenant → cell' },
          flows: [{ path: ['small', 'router', 'c2', 'c2db'], rate: 1.1, reply: true }, { path: ['small', 'router', 'c1'], rate: 0.5, reply: true }, { path: ['hosp', 'router', 'c2'], rate: 1.6 }],
          stats: { radius: ['≤ 1 cell (6%)', 'ok'], small: ['one cell still busy', 'warn'], cost: 'low' },
          html: '<p>The same code now runs as <b>cells</b>: complete copies, each with its own database, each serving up to 250 tenants. A small <b>tenant catalogue</b> says which cell owns each tenant, and a thin router sends every request there. The hospital still shares cell 2 with 249 clinics.</p>' },
        { title: 'The hospital gets its own cell, in its country', tag: 'DEDICATED', show: ['small', 'hosp', 'ch', 'chdb'].concat(CELLS), links: [3, 4, 5, 6, 7, 8, 9, 10, 11], zones: ['z1', 'z2', 'zh'], state: { ch: 'new', chdb: 'new' },
          badges: { ch: 'same code', chdb: 'data stays in-country', router: '', cat: '' },
          flows: [{ path: ['small', 'router', 'c2', 'c2db'], rate: 1.1, reply: true }, { path: ['small', 'router', 'c1'], rate: 0.5, reply: true }, { path: ['hosp', 'router', 'ch', 'chdb'], rate: 2 }],
          stats: { radius: ['≤ 1 cell', 'ok'], small: ['fast again', 'ok'], cost: 'low; hospital pays for its cell' },
          html: '<p>Moving the hospital is a catalogue change plus a data copy. Its imports now only slow its own cell, its data stays in its country, and the enterprise price covers the extra cost. The code is identical everywhere: no customer fork.</p>' },
        { title: 'A bad deploy hits one cell', tag: 'CANARY', show: ['small', 'hosp', 'ch', 'chdb'].concat(CELLS), links: [3, 4, 5, 6, 7, 8, 9, 10, 11], zones: ['z1', 'z2', 'zh'], state: { c1: 'down' },
          badges: { c1: 'release 7.2 fails', c2: 'still on 7.1', ch: 'still on 7.1', router: '', cat: '' },
          flows: [{ path: ['small', 'router', 'c1'], kind: 'fail', rate: 0.7 }, { path: ['small', 'router', 'c2', 'c2db'], rate: 1.1, reply: true }, { path: ['hosp', 'router', 'ch', 'chdb'], rate: 1 }],
          stats: { radius: ['1 of 16 pooled cells', 'ok'], small: ['94% unaffected', 'ok'], cost: 'low' },
          html: '<p>Releases roll out cell by cell, starting with a canary cell. Release 7.2 breaks cell 1, the rollout stops automatically, and the other cells never receive it. At most 6% of small tenants saw errors, for a few minutes, instead of all 4,000.</p>' }
      ]
    });
  });
})();

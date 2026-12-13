/*
 * Software Architecture course, chapter 6 widgets (domain-driven design).
 * Scenes use DK.story with theme 'vivid': coloured zones, bright blocks, glowing trails.
 */
(function () {
  'use strict';
  var C = { core: 0xf59e0b, sup: 0x6366f1, gen: 0x14b8a6, pink: 0xec4899, green: 0x22c55e, sky: 0x0ea5e9, red: 0xef4444, violet: 0x8b5cf6 };

  /* -------------------------------------------------- 6.1 core, supporting and generic */
  reg('subdomain-story', function (host) {
    var ALL = ['route', 'promise', 'track', 'shift', 'depot', 'pay', 'mail', 'acct', 'login'];
    DK.story(host, {
      theme: 'vivid', layout: 'screen', height: 380,
      zones: {
        core: { label: '★ Core', x: -5.2, z: 0, w: 5.6, d: 6, color: C.core },
        sup: { label: 'Supporting', x: 0.6, z: 0, w: 5.2, d: 6, color: C.sup },
        gen: { label: 'Generic', x: 6.4, z: 0, w: 5.6, d: 6, color: C.gen }
      },
      nodes: {
        route: { label: 'Route optimiser', zone: 'core', x: -6.4, z: -2 },
        promise: { label: 'Delivery promise', zone: 'core', x: -3.9, z: -0.3 },
        track: { label: 'Live tracking', zone: 'core', x: -6.2, z: 1.9 },
        shift: { label: 'Driver shifts', zone: 'sup', x: -0.4, z: -1.6 },
        depot: { label: 'Depot stock', zone: 'sup', x: 1.8, z: 1.2 },
        pay: { label: 'Payments', zone: 'gen', kind: 'box', x: 5.2, z: -2.1 },
        mail: { label: 'Email & SMS', zone: 'gen', kind: 'box', x: 7.6, z: -2.1 },
        acct: { label: 'Accounting', zone: 'gen', kind: 'box', x: 5.2, z: 0.3 },
        login: { label: 'Sign-in', zone: 'gen', kind: 'box', x: 7.6, z: 0.3 }
      },
      links: [['route', 'promise'], ['promise', 'track'], ['shift', 'route'], ['depot', 'route'], ['track', 'mail'], ['promise', 'pay']],
      stats: [{ id: 'kind', label: 'Looking at', icon: '🔎' }, { id: 'people', label: 'Who builds it', icon: '👩‍💻' }, { id: 'how', label: 'Build or buy', icon: '🛠' }, { id: 'budget', label: 'Share of effort', icon: '💰' }],
      steps: [
        { title: 'Everything the company does', tag: 'THE DOMAIN', zones: [], show: ALL,
          flows: [{ path: ['route', 'promise', 'track'], kind: 'evt', rate: 1 }, { path: ['promise', 'pay'], rate: 0.8, reply: true }],
          stats: { kind: 'all capabilities', people: '–', how: '–', budget: '–' },
          html: '<p>A parcel-delivery company does many things: plans routes, promises delivery times, tracks vans, plans driver shifts, manages depots, takes payments, sends messages, keeps the books. <b>Which of these matter most?</b></p>' },
        { title: 'The core', tag: 'CORE', zones: ['core'], show: ['route', 'promise', 'track'], state: { route: 'new', promise: 'new', track: 'new' }, badges: { route: '★ edge', promise: '★ edge', track: '★ edge' },
          flows: [{ path: ['route', 'promise', 'track'], kind: 'evt', rate: 1.4 }],
          stats: { kind: ['core', 'ok'], people: 'best senior engineers', how: ['build in-house', 'ok'], budget: '≈ 60%' },
          html: '<p>Customers choose this company because its <b>delivery promises are accurate</b> and its routes are cheap. That is the <b>core</b>: hard to copy, worth the best people, careful design and lots of tests.</p>' },
        { title: 'Supporting', tag: 'SUPPORTING', zones: ['core', 'sup'], show: ['route', 'promise', 'track', 'shift', 'depot'], badges: { shift: 'good enough', depot: 'good enough' },
          flows: [{ path: ['shift', 'route'], rate: 1, reply: true }, { path: ['depot', 'route'], rate: 1, reply: true }],
          stats: { kind: 'supporting', people: 'a small team', how: ['build simply / customise', 'warn'], budget: '≈ 25%' },
          html: '<p>Driver shifts and depot stock are <b>specific to this company</b> and needed by the core, but nobody picks a courier for its shift planner. Build them simply, or customise a product.</p>' },
        { title: 'Generic', tag: 'GENERIC', show: ALL, badges: { pay: 'buy', mail: 'buy', acct: 'buy', login: 'buy' },
          flows: [{ path: ['promise', 'pay'], rate: 1, reply: true }, { path: ['track', 'mail'], kind: 'evt', rate: 1 }],
          stats: { kind: 'generic', people: 'integrators', how: ['buy / SaaS', 'ok'], budget: '≈ 15%' },
          html: '<p>Payments, messages, accounting and sign-in work the same in every company. Use a provider and wrap it behind your own small interface, so it can be swapped later.</p>' },
        { title: 'The map moves', tag: 'OVER TIME', show: ALL, state: { track: 'change' }, badges: { track: 'becoming generic?' },
          at: { track: [6.4, 2.4] },
          stats: { kind: 'all three', people: '–', how: 'revisit yearly', budget: '–' },
          html: '<p>Live tracking was once special; today map providers sell it off the shelf. When a core capability becomes a commodity, <b>move it</b>: buy it, and put your best people back on what still makes you different.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.2 one word, three contexts */
  reg('context-story', function (host) {
    DK.story(host, {
      theme: 'vivid', layout: 'screen', height: 380,
      zones: {
        adm: { label: 'Admissions', x: -6, z: -0.6, w: 4.6, d: 5, color: C.sky },
        care: { label: 'Clinical care', x: 0, z: -0.6, w: 4.6, d: 5, color: C.green },
        bill: { label: 'Billing', x: 6, z: -0.6, w: 4.6, d: 5, color: C.core }
      },
      nodes: {
        admp: { label: 'Patient', sub: 'name, address, insurer', zone: 'adm', x: -6, z: -1.4 },
        carep: { label: 'Patient', sub: 'symptoms, allergies, meds', zone: 'care', x: 0, z: -1.4 },
        billp: { label: 'Patient', sub: 'account, invoices', zone: 'bill', x: 6, z: -1.4 },
        ev: { label: 'PatientAdmitted', kind: 'queue', x: -3, z: 1.4, color: C.pink },
        acl: { label: 'Lab ACL', sub: 'translator', kind: 'box', x: 0, z: 2.6, color: C.violet },
        lab: { label: 'Lab system', sub: '1998', kind: 'tower', x: 3.6, z: 3.4, color: 0x94a3b8, scale: 0.7 },
        big: { label: 'Patient', sub: '140 fields, 3 teams', kind: 'tower', x: 0, z: -1.2, color: C.red }
      },
      links: [['admp', 'ev', 'async'], ['ev', 'carep', 'async'], ['ev', 'billp', 'async'], ['carep', 'acl'], ['acl', 'lab']],
      stats: [{ id: 'models', label: 'Patient models', icon: '🧩' }, { id: 'teams', label: 'Teams blocked by others', icon: '⛔' }, { id: 'leak', label: 'Lab codes in our model', icon: '🧪' }],
      steps: [
        { title: 'One giant Patient', tag: 'BEFORE', show: ['big'], zones: [], state: { big: 'hot' }, badges: { big: 'everyone edits it' }, minSpan: 10,
          stats: { models: '1', teams: ['3', 'bad'], leak: '–' },
          html: '<p>One <code>Patient</code> model serves the front desk, the doctors and billing. It has 140 fields, every change needs three teams to agree, and nobody dares delete anything.</p>' },
        { title: 'Three contexts, three models', tag: 'BOUNDED CONTEXTS', show: ['admp', 'carep', 'billp'], zones: ['adm', 'care', 'bill'],
          state: { admp: 'new', carep: 'new', billp: 'new' },
          stats: { models: ['3 small ones', 'ok'], teams: ['0', 'ok'], leak: '–' },
          html: '<p>Each context keeps <b>its own Patient</b> with only what it needs, owned by one team, in its own database. Inside each border the word means one thing.</p>' },
        { title: 'Events keep them in step', tag: 'OPEN HOST', show: ['admp', 'carep', 'billp', 'ev'], zones: ['adm', 'care', 'bill'],
          flows: [{ path: ['admp', 'ev', 'carep'], kind: 'evt', rate: 1.2 }, { path: ['admp', 'ev', 'billp'], kind: 'evt', rate: 1.2 }],
          stats: { models: '3', teams: ['0', 'ok'], leak: '–' },
          html: '<p>Admissions publishes <b>PatientAdmitted</b> in a documented format (an open host service with a published language). Care and Billing build their own Patient from it.</p>' },
        { title: 'A translator at the border', tag: 'ANTI-CORRUPTION LAYER', show: ['admp', 'carep', 'billp', 'ev', 'acl', 'lab'],
          state: { acl: 'new' },
          flows: [{ path: ['carep', 'acl', 'lab'], rate: 1.2, reply: true }, { path: ['admp', 'ev', 'carep'], kind: 'evt', rate: 0.8 }],
          stats: { models: '3', teams: ['0', 'ok'], leak: ['0', 'ok'] },
          html: '<p>The 1998 lab system speaks in codes like <code>HB_GL_2</code>. The <b>Lab ACL</b> translates them into Care\'s own words ("haemoglobin, low"), so the old model never leaks into Care.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.2 a clickable context map (2D) */
  reg('context-map', function (host) {
    var CTX = {
      list: { x: 40, y: 30, label: 'Listings', col: '#6366f1' }, search: { x: 290, y: 30, label: 'Search', col: '#0ea5e9' },
      order: { x: 40, y: 170, label: 'Ordering', col: '#f59e0b' }, pay: { x: 290, y: 170, label: 'Payments', col: '#22c55e' },
      psp: { x: 540, y: 170, label: 'Card provider', col: '#94a3b8', ext: true }, ware: { x: 540, y: 300, label: 'Old warehouse', col: '#94a3b8', ext: true },
      ful: { x: 290, y: 300, label: 'Fulfilment', col: '#ec4899' }, money: { x: 40, y: 300, label: 'Money lib', col: '#8b5cf6', small: true }
    };
    var REL = [
      { a: 'list', b: 'search', tag: 'OHS / PL', name: 'Open host service + published language', how: 'Listings publishes ListingCreated / ListingChanged events in a documented, versioned format. Search (and anyone else) subscribes. Listings never needs to know who listens.', build: 'Event stream with a schema registry; version the event format.' },
      { a: 'order', b: 'pay', tag: 'C / S', name: 'Customer / supplier', how: 'Ordering (downstream) needs a "pay for this order" API. Payments (upstream) plans its work with Ordering\'s needs in mind; they agree on the API together.', build: 'A versioned REST or RPC API with contract tests run in both teams\' pipelines.' },
      { a: 'pay', b: 'psp', tag: 'CF', name: 'Conformist', how: 'Payments uses the card provider\'s API exactly as it is. The provider will not change it for one customer.', build: 'Call the vendor SDK directly, but only inside Payments, behind Payments\' own interface.' },
      { a: 'ful', b: 'ware', tag: 'ACL', name: 'Anti-corruption layer', how: 'The old warehouse system uses cryptic stock codes and statuses. Fulfilment translates them at the border so they never enter its model.', build: 'An adapter module (hexagonal style) that maps the old formats to Fulfilment\'s own types, with its own tests.' },
      { a: 'order', b: 'money', tag: 'SK', name: 'Shared kernel', how: 'Ordering and Payments share a tiny Money library (amounts, currencies, rounding). Both teams must agree on every change.', build: 'A small versioned package with one owner and joint reviews. Keep it tiny.' },
      { a: 'order', b: 'ful', tag: 'OHS', name: 'Open host service (events)', how: 'Ordering publishes OrderPaid; Fulfilment reacts by picking and packing. Ordering does not wait for it.', build: 'Asynchronous events through a durable broker; Fulfilment is idempotent.' }
    ];
    var W = 700, H = 380, BW = 150, BH = 56;
    var svgBox = el('div'), panel = el('div', { class: 'aw-panel', html: '<p class="w-note">Click a relationship label (the pink pills on the lines) to see what it means and how it is usually built.</p>' });
    host.appendChild(svgBox); host.appendChild(panel);
    var pick = -1;
    function cxy(k) { var c = CTX[k], w = c.small ? 120 : BW; return { x: c.x + w / 2, y: c.y + BH / 2, w: w }; }
    function draw() {
      var g = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A context map for an online marketplace">';
      g += '<defs><linearGradient id="cmbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e2c4"/><stop offset="1" stop-color="#eed3b6"/></linearGradient></defs>';
      g += '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="16" fill="url(#cmbg)"/>';
      REL.forEach(function (r, i) {
        var A = cxy(r.a), B = cxy(r.b), on = i === pick;
        g += '<line x1="' + A.x + '" y1="' + A.y + '" x2="' + B.x + '" y2="' + B.y + '" stroke="' + (on ? '#db2777' : '#a5b4fc') + '" stroke-width="' + (on ? 5 : 3) + '" stroke-dasharray="' + (r.tag.indexOf('OHS') === 0 && r.b !== 'search' ? '8 6' : '') + '"/>';
      });
      Object.keys(CTX).forEach(function (k) {
        var c = CTX[k], w = c.small ? 120 : BW;
        g += '<rect x="' + c.x + '" y="' + c.y + '" width="' + w + '" height="' + BH + '" rx="14" fill="' + c.col + '" opacity="' + (c.ext ? 0.85 : 1) + '"' + (c.ext ? ' stroke="#475569" stroke-dasharray="6 4" stroke-width="2"' : '') + '/>';
        g += '<text x="' + (c.x + w / 2) + '" y="' + (c.y + BH / 2 + 5) + '" text-anchor="middle" style="font-size:15px;font-weight:800" fill="#fff">' + c.label + '</text>';
      });
      REL.forEach(function (r, i) {
        var A = cxy(r.a), B = cxy(r.b), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, on = i === pick, tw = r.tag.length * 8 + 18;
        g += '<g class="cm-rel" data-i="' + i + '" style="cursor:pointer" tabindex="0" role="button" aria-label="' + r.name + '">';
        g += '<rect x="' + (mx - tw / 2) + '" y="' + (my - 13) + '" width="' + tw + '" height="26" rx="13" fill="' + (on ? '#db2777' : '#fff') + '" stroke="#db2777" stroke-width="2"/>';
        g += '<text x="' + mx + '" y="' + (my + 5) + '" text-anchor="middle" style="font-size:12px;font-weight:800" fill="' + (on ? '#fff' : '#db2777') + '">' + r.tag + '</text></g>';
      });
      svgBox.innerHTML = g + '</svg>';
      svgBox.querySelectorAll('.cm-rel').forEach(function (n) {
        var go = function () { pick = +n.getAttribute('data-i'); draw(); show(); };
        n.addEventListener('click', go);
        n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    }
    function show() {
      var r = REL[pick];
      panel.innerHTML = '<span class="aw-pill">' + esc(CTX[r.a].label) + ' ↔ ' + esc(CTX[r.b].label) + '</span><h4>' + esc(r.name) + '</h4><p>' + esc(r.how) + '</p><p><b>Usually built as:</b> ' + esc(r.build) + '</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 6.3 two orders racing for the last item */
  reg('aggregate-story', function (host) {
    DK.story(host, {
      theme: 'vivid', layout: 'screen', height: 380,
      zones: {
        store: { label: 'Aggregate: whole Store', x: 2.4, z: 0, w: 7.4, d: 5.6, color: C.red },
        stockA: { label: 'Aggregate: Trainers stock', x: 2.4, z: -1.8, w: 4.2, d: 2, color: C.green },
        stockB: { label: 'Aggregate: Jacket stock', x: 2.4, z: 1.8, w: 4.2, d: 2, color: C.sky }
      },
      nodes: {
        ana: { label: 'Ana', sub: 'wants trainers', kind: 'crowd', x: -6, z: -2.2, scale: 0.55 },
        ben: { label: 'Ben', sub: 'wants trainers', kind: 'crowd', x: -6, z: 0, scale: 0.55 },
        cai: { label: 'Cai', sub: 'wants a jacket', kind: 'crowd', x: -6, z: 2.2, scale: 0.55 },
        tr: { label: 'Trainers', sub: '1 left · v7', kind: 'db', x: 2.4, z: -1.8, color: C.green, scale: 0.8 },
        jk: { label: 'Jacket', sub: '12 left · v3', kind: 'db', x: 2.4, z: 1.8, color: C.sky, scale: 0.8 }
      },
      links: [['ana', 'tr'], ['ben', 'tr'], ['cai', 'jk']],
      stats: [{ id: 'agg', label: 'Aggregate size', icon: '📦' }, { id: 'wait', label: 'Cai waits', icon: '⏳' }, { id: 'over', label: 'Oversold', icon: '⚠' }, { id: 'res', label: 'Result', icon: '🏁' }],
      steps: [
        { title: 'One giant aggregate', tag: 'BIG', zones: ['store'],
          flows: [{ path: ['ana', 'tr'], rate: 1, reply: true }, { path: ['ben', 'tr'], rate: 1, reply: true }, { path: ['cai', 'jk'], rate: 1, reply: true }],
          stats: { agg: ['whole store', 'warn'], wait: '–', over: '–', res: '–' },
          html: '<p>The whole <b>Store</b> (every product\'s stock) is one aggregate. To change any stock level, you load and save the whole store, with one version number.</p>' },
        { title: 'Everyone collides', tag: 'CONFLICT', zones: ['store'], state: { tr: 'hot', jk: 'hot' }, badges: { jk: 'locked by Ana' },
          flows: [{ path: ['ana', 'tr'], rate: 1, reply: true }, { path: ['ben', 'tr'], kind: 'fail', rate: 1 }, { path: ['cai', 'jk'], kind: 'fail', rate: 1 }],
          stats: { agg: ['whole store', 'bad'], wait: ['retry, retry…', 'bad'], over: ['0', 'ok'], res: 'only 1 of 3 succeeds' },
          html: '<p>Ana saves first. Ben\'s save is rejected, which is right: there was only one pair. But <b>Cai\'s jacket order is rejected too</b>, even though jackets have nothing to do with trainers. At sale time, almost every save conflicts.</p>' },
        { title: 'One aggregate per product', tag: 'SMALL', zones: ['stockA', 'stockB'],
          flows: [{ path: ['ana', 'tr'], rate: 1, reply: true }, { path: ['ben', 'tr'], rate: 1, reply: true }, { path: ['cai', 'jk'], rate: 1.4, reply: true }],
          stats: { agg: ['one product', 'ok'], wait: '–', over: '–', res: '–' },
          html: '<p>Now each product\'s <b>stock</b> is its own small aggregate with its own version. The rule "never sell more than we have" only spans one product, so that is all that needs to be consistent at once.</p>' },
        { title: 'The race, decided cleanly', tag: 'OPTIMISTIC CONCURRENCY', zones: ['stockA', 'stockB'], state: { tr: 'change', jk: 'new' }, badges: { tr: 'v7 → v8: Ana wins', jk: 'Cai: done' },
          flows: [{ path: ['ana', 'tr'], rate: 1, reply: true }, { path: ['ben', 'tr'], kind: 'fail', rate: 0.8 }, { path: ['cai', 'jk'], rate: 1.4, reply: true }],
          stats: { agg: ['one product', 'ok'], wait: ['0 ms', 'ok'], over: ['0', 'ok'], res: ['Ana ✓ · Ben: sold out · Cai ✓', 'ok'] },
          html: '<p>Ana and Ben both read version 7. Ana saves first (now version 8). Ben\'s save says "I expected version 7" and is rejected; on reload he sees "sold out". <b>Cai never waited</b>: a different aggregate.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.4 from a messy wall to boundaries */
  reg('storm-story', function (host) {
    var EV = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'];
    var messy = { e1: [2, 2.2], e2: [-3, -1.6], e3: [5, -2], e4: [-6, 1.8], e5: [0.5, -0.4], e6: [6.4, 2.6], e7: [-1.6, 2.8] };
    DK.story(host, {
      theme: 'vivid', layout: 'screen', height: 380, minSpan: 16,
      zones: {
        ord: { label: 'Ordering', x: -6.5, z: 0.5, w: 4, d: 5.6, color: C.core },
        kit: { label: 'Restaurant', x: -2.6, z: 0.5, w: 3, d: 5.6, color: C.pink },
        dis: { label: 'Dispatch', x: 3.9, z: 0.5, w: 9.6, d: 5.6, color: C.sky }
      },
      nodes: {
        e1: { label: 'Order placed', kind: 'chip', color: 0xf97316, x: -7.8, z: 0.8, scale: 1.6 },
        e2: { label: 'Payment taken', kind: 'chip', color: 0xf97316, x: -5.2, z: -0.8, scale: 1.6 },
        e3: { label: 'Order accepted', kind: 'chip', color: 0xf97316, x: -2.6, z: 0.8, scale: 1.6 },
        e4: { label: 'Courier assigned', kind: 'chip', color: 0xf97316, x: 0, z: -0.8, scale: 1.6 },
        e5: { label: 'Food picked up', kind: 'chip', color: 0xf97316, x: 2.6, z: 0.8, scale: 1.6 },
        e6: { label: 'Food delivered', kind: 'chip', color: 0xf97316, x: 5.2, z: -0.8, scale: 1.6 },
        e7: { label: 'Rating given', kind: 'chip', color: 0xf97316, x: 7.8, z: 0.8, scale: 1.6 },
        cust: { label: 'Customer', kind: 'crowd', x: -10.4, z: -1.6, scale: 0.45 },
        cmd: { label: 'Place order', sub: 'command', kind: 'box', color: 0x3b82f6, x: -10.4, z: 1, scale: 0.5 },
        pol: { label: 'Whenever accepted → find courier', sub: 'policy', kind: 'box', color: 0xa855f7, x: -2.6, z: 2.6, scale: 0.5 },
        hot: { label: 'Restaurant closed?', sub: 'hot spot', kind: 'box', color: 0xec4899, x: -3.9, z: -2.8, scale: 0.5 }
      },
      links: [['cust', 'cmd'], ['cmd', 'e1'], ['e3', 'pol'], ['pol', 'e4']],
      stats: [{ id: 'notes', label: 'Notes on the wall', icon: '🗒' }, { id: 'order', label: 'In time order', icon: '⏱' }, { id: 'ctx', label: 'Contexts found', icon: '🧭' }],
      steps: [
        { title: 'Everyone writes events', tag: 'CHAOS', show: EV, zones: [], at: messy,
          stats: { notes: '7', order: ['no', 'bad'], ctx: '0' },
          html: '<p>Experts and developers write every <b>domain event</b> they can think of on orange notes, in the past tense, and stick them anywhere. Messy is fine.</p>' },
        { title: 'Put them on a timeline', tag: 'TIMELINE', show: EV, zones: [],
          flows: [{ path: EV, kind: 'evt', rate: 0.8 }],
          stats: { notes: '7', order: ['yes', 'ok'], ctx: '0' },
          html: '<p>The group arranges the notes <b>left to right in time order</b>. Arguments here ("does payment come before the restaurant accepts?") are where hidden knowledge comes out.</p>' },
        { title: 'Who did what, and why', tag: 'COMMANDS & POLICIES', show: EV.concat(['cust', 'cmd', 'pol', 'hot']), zones: [], badges: { hot: '?' },
          flows: [{ path: ['cust', 'cmd', 'e1'], rate: 1 }, { path: ['e3', 'pol', 'e4'], kind: 'evt', rate: 1 }],
          stats: { notes: '11', order: ['yes', 'ok'], ctx: '0' },
          html: '<p>Add the <b>actor</b> and <b>command</b> behind an event (Customer → Place order), the <b>policies</b> that react ("whenever an order is accepted, find a courier"), and pink <b>hot spots</b> for open questions.</p>' },
        { title: 'Boundaries appear', tag: 'CONTEXTS', show: EV.concat(['pol']), zones: ['ord', 'kit', 'dis'],
          flows: [{ path: ['e1', 'e2'], kind: 'evt', rate: 0.8 }, { path: ['e3', 'pol', 'e4'], kind: 'evt', rate: 0.8 }, { path: ['e4', 'e5', 'e6'], kind: 'evt', rate: 0.8 }],
          stats: { notes: '8', order: ['yes', 'ok'], ctx: ['3', 'ok'] },
          html: '<p>Look for where the <b>words</b> and the <b>people</b> change: customers and baskets, then kitchens and tickets, then couriers and routes. Those shifts are candidate <b>bounded contexts</b>, and the events crossing them become integration events.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.4 the event-storming board (2D) */
  reg('storm-board', function (host) {
    var RIGHT = ['Basket updated', 'Order placed', 'Payment taken', 'Order accepted by restaurant', 'Courier assigned', 'Food picked up', 'Food delivered', 'Rating given'];
    var tray = RIGHT.slice().sort(function (a, b) { return (a.length * 7 + a.charCodeAt(0)) % 11 - (b.length * 7 + b.charCodeAt(0)) % 11 || a.localeCompare(b); });
    var line = [], checked = false;
    var trayEl = el('div', { class: 'sb-tray' }), lineEl = el('div', { class: 'sb-line' }), msg = el('p', { class: 'w-note' });
    var row = el('div', { class: 'w-row' });
    var checkBtn = el('button', { type: 'button', class: 'btn small primary', text: 'Check my timeline' });
    var resetBtn = el('button', { type: 'button', class: 'btn small', text: 'Start again' });
    var showBtn = el('button', { type: 'button', class: 'btn small', text: 'Show the answer' });
    row.appendChild(checkBtn); row.appendChild(showBtn); row.appendChild(resetBtn);
    host.appendChild(el('div', { class: 'sb-board' }, [el('div', { class: 'sb-cap', text: 'Unsorted notes: click one to add it to the timeline' }), trayEl, el('div', { class: 'sb-cap', text: 'Timeline (time runs left to right): click a note to send it back' }), lineEl]));
    host.appendChild(row); host.appendChild(msg);
    function note(text, i, where) {
      var rot = ((text.length * 13) % 7 - 3) * 0.8;
      var cls = 'sb-note';
      if (checked && where === 'line') cls += line[i] === RIGHT[i] ? ' ok' : ' bad';
      var b = el('button', { type: 'button', class: cls, text: text, style: 'transform: rotate(' + rot + 'deg)' });
      b.addEventListener('click', function () {
        checked = false;
        if (where === 'tray') { tray.splice(tray.indexOf(text), 1); line.push(text); }
        else { line.splice(line.indexOf(text), 1); tray.push(text); }
        draw();
      });
      return b;
    }
    function draw() {
      trayEl.innerHTML = ''; lineEl.innerHTML = '';
      tray.forEach(function (t, i) { trayEl.appendChild(note(t, i, 'tray')); });
      line.forEach(function (t, i) { if (i) lineEl.appendChild(el('span', { class: 'sb-arrow', text: '→' })); lineEl.appendChild(note(t, i, 'line')); });
      if (!line.length) lineEl.appendChild(el('span', { class: 'sb-empty', text: 'Nothing here yet.' }));
    }
    checkBtn.addEventListener('click', function () {
      if (tray.length) { msg.textContent = 'Place all ' + RIGHT.length + ' notes first (' + tray.length + ' left).'; return; }
      checked = true; draw();
      var ok = line.filter(function (t, i) { return t === RIGHT[i]; }).length;
      msg.innerHTML = ok === RIGHT.length ? '<b>Spot on.</b> Notice where the words change: basket and order (Ordering), accepted (Restaurant), courier and pick-up (Dispatch). Those are your boundaries.' : ok + ' of ' + RIGHT.length + ' notes are in the right place (green). In a real workshop, the disagreements are the valuable part: ask why.';
    });
    showBtn.addEventListener('click', function () { line = RIGHT.slice(); tray = []; checked = true; draw(); msg.textContent = 'This is the usual order. Payment is taken before the restaurant starts cooking, so it never cooks for an unpaid order.'; });
    resetBtn.addEventListener('click', function () { tray = RIGHT.slice().reverse(); line = []; checked = false; msg.textContent = ''; draw(); });
    draw();
  });

  /* -------------------------------------------------- 6.5 the strangler fig */
  reg('strangler-story', function (host) {
    DK.story(host, {
      theme: 'vivid', layout: 'screen', height: 380,
      zones: {
        old: { label: 'Monolith', x: 1.6, z: -2.2, w: 5, d: 2.6, color: 0x94a3b8 },
        fresh: { label: 'New services', x: 3.4, z: 2, w: 8.6, d: 3.2, color: C.green }
      },
      nodes: {
        users: { label: 'shoppers', kind: 'crowd', x: -7, z: 0, scale: 0.8 },
        fac: { label: 'Routing facade', kind: 'lb', x: -3.4, z: 0, color: C.violet },
        mono: { label: 'Shop monolith', sub: 'catalogue · reviews · orders', kind: 'tower', x: 0.4, z: -2.2, color: 0x94a3b8, scale: 0.8 },
        mdb: { label: 'Shop DB', kind: 'db', x: 3.4, z: -2.2, color: 0xa1a1aa, scale: 0.8 },
        rev: { label: 'Reviews', x: 0, z: 2, color: C.pink },
        revdb: { label: 'Reviews DB', kind: 'db', x: 0, z: 4.2, scale: 0.7 },
        cat: { label: 'Catalogue', x: 3.4, z: 2, color: C.core },
        catdb: { label: 'Catalogue DB', kind: 'db', x: 3.4, z: 4.2, scale: 0.7 },
        ord: { label: 'Orders', x: 6.8, z: 2, color: C.sky },
        orddb: { label: 'Orders DB', kind: 'db', x: 6.8, z: 4.2, scale: 0.7 },
        acl: { label: 'Monolith ACL', kind: 'box', x: -1, z: -0.5, color: C.violet, scale: 0.6 }
      },
      links: [['users', 'fac'], ['fac', 'mono'], ['mono', 'mdb'], ['fac', 'rev'], ['rev', 'revdb'], ['fac', 'cat'], ['cat', 'catdb'], ['fac', 'ord'], ['ord', 'orddb'], ['rev', 'acl'], ['acl', 'mono']],
      stats: [{ id: 'routes', label: 'Routes on new services', icon: '🔀' }, { id: 'mono', label: 'Monolith size', icon: '🏚' }, { id: 'risk', label: 'Risk of this step', icon: '⚠' }, { id: 'value', label: 'Value delivered', icon: '🎁' }],
      steps: [
        { title: 'A facade in front', tag: 'STEP 0', show: ['users', 'fac', 'mono', 'mdb'], zones: ['old'], state: { fac: 'new' },
          flows: [{ path: ['users', 'fac', 'mono', 'mdb'], rate: 1.6, reply: true }],
          stats: { routes: '0 of 3', mono: ['100%', 'warn'], risk: ['tiny', 'ok'], value: 'routing control' },
          html: '<p>First, a <b>routing facade</b> (proxy or API gateway) goes in front of the monolith. It sends everything straight through. Nothing changes for users, but now routes can be moved one by one.</p>' },
        { title: 'Reviews moves out', tag: 'STEP 1', show: ['users', 'fac', 'mono', 'mdb', 'rev', 'revdb', 'acl'], state: { rev: 'new' },
          flows: [{ path: ['users', 'fac', 'mono', 'mdb'], rate: 1.2, reply: true }, { path: ['users', 'fac', 'rev', 'revdb'], rate: 0.8, reply: true }, { path: ['rev', 'acl', 'mono'], rate: 0.5, reply: true }],
          stats: { routes: ['1 of 3', 'ok'], mono: '85%', risk: ['low', 'ok'], value: 'reviews ship weekly' },
          html: '<p>Reviews is valuable and loosely coupled, so it goes first. The facade sends <code>/reviews</code> to the new service. It still needs customer names, so it asks the monolith through an <b>ACL</b>.</p>' },
        { title: 'Catalogue follows', tag: 'STEP 2', show: ['users', 'fac', 'mono', 'mdb', 'rev', 'revdb', 'cat', 'catdb', 'acl'], state: { cat: 'new' },
          flows: [{ path: ['users', 'fac', 'cat', 'catdb'], rate: 1.2, reply: true }, { path: ['users', 'fac', 'rev', 'revdb'], rate: 0.8, reply: true }, { path: ['users', 'fac', 'mono', 'mdb'], rate: 0.8, reply: true }],
          stats: { routes: ['2 of 3', 'ok'], mono: '55%', risk: ['medium', 'warn'], value: 'catalogue scales alone' },
          html: '<p>Catalogue gets its <b>own database</b>: data copied, kept in sync, then ownership moved. Browsing traffic, the biggest share, now never touches the monolith.</p>' },
        { title: 'Orders, the last big piece', tag: 'STEP 3', show: ['users', 'fac', 'mono', 'mdb', 'rev', 'revdb', 'cat', 'catdb', 'ord', 'orddb'], state: { ord: 'new', mono: 'dim' },
          flows: [{ path: ['users', 'fac', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['users', 'fac', 'cat', 'catdb'], rate: 1, reply: true }, { path: ['users', 'fac', 'rev', 'revdb'], rate: 0.6, reply: true }],
          stats: { routes: ['3 of 3', 'ok'], mono: ['10%', 'ok'], risk: ['high (core)', 'warn'], value: 'independent releases' },
          html: '<p>Orders is the core and the most tangled, so it moves last, when the team has practice. The monolith now handles almost nothing.</p>' },
        { title: 'The fig stands alone', tag: 'DONE', show: ['users', 'fac', 'rev', 'revdb', 'cat', 'catdb', 'ord', 'orddb'], zones: ['fresh'],
          flows: [{ path: ['users', 'fac', 'ord', 'orddb'], rate: 1, reply: true }, { path: ['users', 'fac', 'cat', 'catdb'], rate: 1.2, reply: true }, { path: ['users', 'fac', 'rev', 'revdb'], rate: 0.8, reply: true }],
          stats: { routes: ['all', 'ok'], mono: ['switched off', 'ok'], risk: '–', value: ['every step was live', 'ok'] },
          html: '<p>Nothing is routed to the monolith any more, so it is switched off. There was never a big-bang day: every step was in production, and the team could have stopped safely after any of them.</p>' }
      ]
    });
  });
})();

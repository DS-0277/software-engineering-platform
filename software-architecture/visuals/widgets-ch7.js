/*
 * Software Architecture course, chapter 7 widgets (communication and integration).
 * 3D scenes use DK.story in the warm, colourful style; 2D widgets use the warm .ww-* styles.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8 };

  /* -------------------------------------------------- 7.1 a synchronous chain slows down */
  reg('chain-story', function (host) {
    var CHAIN = ['users', 'ord', 'price', 'pay', 'mail', 'stats'];
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: { bg: { label: 'Handled later', x: 2.6, z: 3, w: 11.4, d: 2.6, color: C.violet } },
      nodes: {
        users: { label: 'shoppers', kind: 'crowd', x: -8, z: -0.6, scale: 0.75 },
        ord: { label: 'Orders', x: -4.6, z: -0.6, color: C.orange },
        price: { label: 'Pricing', x: -1.6, z: -0.6, color: C.teal },
        pay: { label: 'Payments', x: 1.4, z: -0.6, color: C.blue },
        mail: { label: 'Email', x: 4.4, z: -0.6, color: C.pink },
        stats: { label: 'Analytics', x: 7.4, z: -0.6, color: C.amber },
        q: { label: 'OrderPlaced', kind: 'queue', x: -1.4, z: 3, color: C.violet },
        mail2: { label: 'Email', x: 3.4, z: 3, color: C.pink },
        stats2: { label: 'Analytics', x: 6.6, z: 3, color: C.amber }
      },
      links: [['users', 'ord'], ['ord', 'price'], ['price', 'pay'], ['pay', 'mail'], ['mail', 'stats'], ['ord', 'q', 'async'], ['q', 'mail2', 'async'], ['q', 'stats2', 'async']],
      stats: [{ id: 'wait', label: 'Shopper waits', icon: '⏱' }, { id: 'up', label: 'Orders that succeed', icon: '✅' }, { id: 'held', label: 'Threads held waiting', icon: '🧵' }],
      steps: [
        { title: 'Five services, one after another', tag: 'SYNC CHAIN', show: CHAIN, zones: [], links: [0, 1, 2, 3, 4],
          flows: [{ path: CHAIN, rate: 1.2, reply: true }],
          stats: { wait: '5 × 40 ms = 200 ms', up: '0.999⁵ ≈ 99.5%', held: ['low', 'ok'] },
          html: '<p>Placing an order calls Pricing, Payments, Email and Analytics <b>synchronously</b>, each waiting for the next. Latency <b>adds</b> and availability <b>multiplies</b>.</p>' },
        { title: 'Email slows down', tag: 'ONE SLOW LINK', show: CHAIN, zones: [], links: [0, 1, 2, 3, 4], state: { mail: 'hot' }, badges: { mail: '2 s per call' },
          flows: [{ path: CHAIN, rate: 0.5, reply: true }],
          stats: { wait: ['≈ 2.2 s', 'bad'], up: '99.5%', held: ['climbing', 'warn'] },
          html: '<p>The email provider has a bad day: 2 seconds per call. Every order now takes over 2 seconds, and Orders, Pricing and Payments each <b>hold a thread</b> the whole time.</p>' },
        { title: 'The slowness spreads', tag: 'CASCADE', show: CHAIN, zones: [], links: [0, 1, 2, 3, 4], state: { mail: 'down', ord: 'hot', price: 'hot', pay: 'hot' }, badges: { ord: 'out of threads' },
          flows: [{ path: ['users', 'ord'], kind: 'fail', rate: 1.4 }],
          stats: { wait: ['timeouts', 'bad'], up: ['≈ 0%', 'bad'], held: ['all of them', 'bad'] },
          html: '<p>Under lunchtime load, Orders runs out of threads waiting for Email. Now <b>nobody can order</b>, even though only email was broken. An email outage became a shop outage.</p>' },
        { title: 'Hand off what nobody waits for', tag: 'ASYNC', show: ['users', 'ord', 'price', 'pay', 'q', 'mail2', 'stats2'], zones: ['bg'], links: [0, 1, 2, 5, 6, 7], state: { q: 'new' },
          flows: [{ path: ['users', 'ord', 'price', 'pay'], rate: 1.3, reply: true }, { path: ['ord', 'q', 'mail2'], kind: 'evt', rate: 0.9 }, { path: ['ord', 'q', 'stats2'], kind: 'evt', rate: 0.9 }],
          stats: { wait: ['3 × 40 ms = 120 ms', 'ok'], up: ['0.999³ ≈ 99.7%', 'ok'], held: ['low', 'ok'] },
          html: '<p>The shopper needs the price and the payment result <b>now</b>; the email and analytics can happen later. Orders publishes <b>OrderPlaced</b> to a queue and replies at once.</p>' },
        { title: 'Email down? Orders keep flowing', tag: 'DECOUPLED IN TIME', show: ['users', 'ord', 'price', 'pay', 'q', 'mail2', 'stats2'], zones: ['bg'], links: [0, 1, 2, 5, 6, 7], state: { mail2: 'down' }, badges: { q: '1,240 waiting', mail2: 'down for 20 min' },
          flows: [{ path: ['users', 'ord', 'price', 'pay'], rate: 1.3, reply: true }, { path: ['ord', 'q'], kind: 'evt', rate: 1 }, { path: ['q', 'stats2'], kind: 'evt', rate: 0.9 }],
          stats: { wait: ['120 ms', 'ok'], up: ['99.7%', 'ok'], held: ['low', 'ok'] },
          html: '<p>Email is down for 20 minutes. Messages wait in the queue and are sent when it recovers. Shoppers never notice. The price: emails arrive late, and the email worker must handle a message arriving twice.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.2 a pretend booking API */
  reg('api-explorer', function (host) {
    var bookings, keys, log;
    function reset() { bookings = [{ id: 'bk1', room: 3, nights: '12-14 Jan' }, { id: 'bk2', room: 7, nights: '12-13 Jan' }, { id: 'bk3', room: 12, nights: '20-22 Jan' }]; keys = {}; log = []; }
    reset();
    var nextId = function () { return 'bk' + (bookings.length + 1); };
    var REQ = [
      { label: 'List rooms free on 12 Jan', method: 'GET', path: '/rooms?date=2026-01-12', run: function () { return [200, { rooms: [{ id: 5, beds: 2 }, { id: 12, beds: 1 }], next: null }]; } },
      { label: 'Book room 5 (key k-77)', method: 'POST', path: '/bookings', headers: 'Idempotency-Key: k-77', body: { room: 5, nights: '12-14 Jan' }, run: function () {
        if (keys['k-77']) return [keys['k-77'][0], keys['k-77'][1], 'Replayed: same key, so the stored result is returned. No second booking.'];
        var b = { id: nextId(), room: 5, nights: '12-14 Jan' }; bookings.push(b); keys['k-77'] = [201, { id: b.id, room: 5 }]; return [201, { id: b.id, room: 5 }, 'Location: /bookings/' + b.id]; } },
      { label: 'Book room 5 again, no key (a retry)', method: 'POST', path: '/bookings', body: { room: 5, nights: '12-14 Jan' }, run: function () {
        if (bookings.some(function (b) { return b.room === 5; })) {
          var b = { id: nextId(), room: 5, nights: '12-14 Jan' }; bookings.push(b);
          return [201, { id: b.id, room: 5 }, '⚠ A duplicate! The server could not tell this was a retry, so the guest now has two bookings. (A real API should also reject a double booking of the same room with 409.)'];
        }
        var b2 = { id: nextId(), room: 5, nights: '12-14 Jan' }; bookings.push(b2); return [201, { id: b2.id, room: 5 }]; } },
      { label: 'Book room 7 (already taken)', method: 'POST', path: '/bookings', headers: 'Idempotency-Key: k-81', body: { room: 7, nights: '12-13 Jan' }, run: function () { return [409, { error: 'room_taken', message: 'Room 7 is booked on those nights' }, 'The client should change something: pick another room.']; } },
      { label: 'Get booking bk99', method: 'GET', path: '/bookings/bk99', run: function () { return [404, { error: 'not_found' }]; } },
      { label: 'List bookings, page 1', method: 'GET', path: '/bookings?limit=2', run: function () { return [200, { items: bookings.slice(0, 2), next: bookings.length > 2 ? bookings[1].id : null }, 'Use "next" as the cursor for the following page.']; } },
      { label: 'List bookings, after the cursor', method: 'GET', path: '/bookings?limit=2&after=bk2', run: function () { return [200, { items: bookings.slice(2, 4), next: bookings.length > 4 ? bookings[3].id : null }]; } },
      { label: 'Cancel booking bk3', method: 'DELETE', path: '/bookings/bk3', run: function () {
        var i = bookings.findIndex(function (b) { return b.id === 'bk3'; }); if (i === -1) return [404, { error: 'not_found' }, 'Already cancelled.'];
        bookings.splice(i, 1); return [204, null, 'Done; no body needed.']; } },
      { label: 'Spam 500 requests in a second', method: 'GET', path: '/rooms (×500)', run: function () { return [429, { error: 'rate_limited' }, 'Retry-After: 1. Slow down.']; } }
    ];
    var wrap = el('div', { class: 'ww-api' });
    var left = el('div', { class: 'ww-api-list' }), right = el('div', { class: 'ww-api-out' });
    wrap.appendChild(left); wrap.appendChild(right); host.appendChild(wrap);
    var bar = el('div', { class: 'w-row' });
    bar.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reset the hotel', onclick: function () { reset(); draw(); } }));
    host.appendChild(bar);
    var tone = function (s) { return s < 300 ? 'ok' : s < 500 ? 'warn' : 'bad'; };
    REQ.forEach(function (r) {
      var b = el('button', { type: 'button', class: 'ww-req', onclick: function () { var res = r.run(); log.unshift({ r: r, res: res }); log = log.slice(0, 4); draw(); } });
      b.innerHTML = '<span class="ww-m ' + r.method.toLowerCase() + '">' + r.method + '</span> ' + esc(r.label);
      left.appendChild(b);
    });
    function draw() {
      if (!log.length) { right.innerHTML = '<p class="w-note">Click a request on the left. Bookings stored: <b>' + bookings.length + '</b>.</p>'; return; }
      right.innerHTML = log.map(function (e, i) {
        var r = e.r, res = e.res;
        return '<div class="ww-call' + (i ? ' old' : '') + '"><div class="ww-line"><span class="ww-m ' + r.method.toLowerCase() + '">' + r.method + '</span> <code>' + esc(r.path) + '</code></div>' +
          (r.headers ? '<div class="ww-sub">' + esc(r.headers) + '</div>' : '') + (r.body ? '<div class="ww-sub">' + esc(JSON.stringify(r.body)) + '</div>' : '') +
          '<div class="ww-line"><span class="ww-status ' + tone(res[0]) + '">' + res[0] + '</span> <code>' + (res[1] ? esc(JSON.stringify(res[1])) : '(no body)') + '</code></div>' +
          (res[2] ? '<div class="ww-note">' + esc(res[2]) + '</div>' : '') + '</div>';
      }).join('') + '<p class="w-note">Bookings stored: <b>' + bookings.length + '</b></p>';
    }
    draw();
  });

  /* -------------------------------------------------- 7.3 one screen, three protocols */
  reg('fetch-compare', function (host) {
    var MODES = {
      REST: { trips: [['GET /orders/o42', 2.1], ['GET /customers/c9', 3.4], ['GET /orders/o42/items', 2.8], ['GET /products?ids=…', 6.2]], extra: 0, note: 'Four round trips from the phone, some only possible after the previous answer. Each response has every field, used or not (over-fetching): 14.5 KB in total. Easy to cache and debug.' },
      GraphQL: { trips: [['POST /graphql (one query)', 1.6]], extra: 60, note: 'One round trip asking for exactly the fields the screen shows: 1.6 KB. The server resolves the pieces over its fast internal network (about 60 ms). Harder to cache; needs query limits.' },
      gRPC: { trips: [['OrderService.GetOrderView', 0.9]], extra: 40, note: 'One typed call with a compact binary message: 0.9 KB, fast to parse. Ideal between services; a browser needs a proxy, and the payload is not human-readable.' }
    };
    var RTT = 180, mode = 'REST';
    var tabs = el('div', { class: 'aw-tabs ww-tabs', role: 'tablist' }), svgBox = el('div'), panel = el('div', { class: 'ww-panel' });
    Object.keys(MODES).forEach(function (k) {
      var b = el('button', { type: 'button', class: 'aw-tab', role: 'tab', text: k, onclick: function () { mode = k; draw(); } });
      tabs.appendChild(b);
    });
    host.appendChild(tabs); host.appendChild(svgBox); host.appendChild(panel);
    function draw() {
      tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.textContent === mode); b.setAttribute('aria-selected', b.textContent === mode); });
      var m = MODES[mode], W = 720, rowH = 38, H = 70 + 4 * rowH, total = m.trips.length * RTT + m.extra, kb = m.trips.reduce(function (a, t) { return a + t[1]; }, 0);
      var sx = function (ms) { return 150 + ms * (540 / 900); };
      var g = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Timeline of requests for ' + mode + '">';
      g += '<rect width="' + W + '" height="' + H + '" rx="14" fill="#f3e2c4"/>';
      for (var t = 0; t <= 900; t += 180) g += '<line x1="' + sx(t) + '" y1="18" x2="' + sx(t) + '" y2="' + (H - 26) + '" stroke="#d9bf94" stroke-dasharray="3 4"/><text x="' + sx(t) + '" y="' + (H - 8) + '" text-anchor="middle" style="font-size:12px" fill="#7c5a33">' + t + ' ms</text>';
      var at = 0;
      m.trips.forEach(function (tr, i) {
        var y = 24 + i * rowH;
        g += '<text x="10" y="' + (y + 18) + '" style="font-size:12.5px;font-weight:700" fill="#3b2a1a">' + esc(tr[0].length > 20 ? tr[0].slice(0, 19) + '…' : tr[0]) + '</text>';
        g += '<rect x="' + sx(at) + '" y="' + y + '" width="0" height="26" rx="8" fill="#e48a45"><animate attributeName="width" from="0" to="' + (sx(at + RTT) - sx(at)) + '" dur="0.4s" begin="' + (i * 0.35) + 's" fill="freeze"/></rect>';
        g += '<text x="' + (sx(at + RTT) + 6) + '" y="' + (y + 18) + '" style="font-size:12px" fill="#7c5a33">' + tr[1] + ' KB</text>';
        at += RTT;
      });
      if (m.extra) { var y2 = 24 + m.trips.length * rowH; g += '<text x="10" y="' + (y2 + 18) + '" style="font-size:12.5px;font-weight:700" fill="#3b2a1a">server work</text><rect x="' + sx(RTT - m.extra) + '" y="' + y2 + '" width="' + (sx(m.extra) - sx(0)) + '" height="26" rx="8" fill="#3fb8a5" opacity=".85"/>'; }
      svgBox.innerHTML = g + '</svg>';
      panel.innerHTML = '<div class="ww-stats"><span><small>Round trips from the phone</small><b>' + m.trips.length + '</b></span><span><small>Time on a 180 ms network</small><b>' + (mode === 'REST' ? total : RTT + m.extra) + ' ms</b></span><span><small>Bytes downloaded</small><b>' + kb.toFixed(1) + ' KB</b></span></div><p>' + esc(m.note) + '</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 7.4 polling, SSE and WebSockets */
  reg('connections-story', function (host) {
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: { tier: { label: 'Connection tier', x: -1.6, z: 0, w: 3.6, d: 5.4, color: C.sky } },
      nodes: {
        phones: { label: '100,000 phones', kind: 'crowd', x: -7.4, z: 0, scale: 0.95 },
        gw1: { label: 'Gateway 1', kind: 'lb', x: -1.6, z: -1.8, color: C.sky },
        gw2: { label: 'Gateway 2', kind: 'lb', x: -1.6, z: 1.8, color: C.sky },
        bus: { label: 'pub/sub', kind: 'queue', x: 2.8, z: 0, color: C.violet },
        orders: { label: 'Order status', x: 6.6, z: 0, color: C.orange },
        db: { label: 'Orders DB', kind: 'db', x: 6.6, z: 2.8, scale: 0.75 }
      },
      links: [['phones', 'gw1'], ['phones', 'gw2'], ['gw1', 'orders'], ['gw2', 'orders'], ['orders', 'db'], ['orders', 'bus', 'async'], ['bus', 'gw1', 'async'], ['bus', 'gw2', 'async']],
      stats: [{ id: 'fresh', label: 'Delay before news', icon: '⏱' }, { id: 'rps', label: 'Requests / s', icon: '📨' }, { id: 'conns', label: 'Open connections', icon: '🔌' }, { id: 'mem', label: 'Gateway memory', icon: '🧠' }],
      steps: [
        { title: 'Short polling every 5 seconds', tag: 'POLLING', show: ['phones', 'gw1', 'gw2', 'orders', 'db'], links: [0, 1, 2, 3, 4], zones: [],
          flows: [{ path: ['phones', 'gw1', 'orders', 'db'], rate: 2.2, reply: true }, { path: ['phones', 'gw2', 'orders', 'db'], rate: 2.2, reply: true }],
          stats: { fresh: ['up to 5 s', 'warn'], rps: ['20,000', 'bad'], conns: 'brief', mem: ['low', 'ok'] },
          html: '<p>Every phone asks "has my order changed?" every 5 seconds: <b>20,000 requests a second</b>, and almost every answer is "no". News still waits up to 5 seconds.</p>' },
        { title: 'Server-sent events', tag: 'SSE', show: ['phones', 'gw1', 'gw2', 'bus', 'orders', 'db'], links: [0, 1, 4, 5, 6, 7], zones: ['tier'], state: { gw1: 'new', gw2: 'new' }, badges: { gw1: '50,000 open', gw2: '50,000 open' },
          flows: [{ path: ['orders', 'bus', 'gw1', 'phones'], kind: 'evt', rate: 0.7 }, { path: ['orders', 'bus', 'gw2', 'phones'], kind: 'evt', rate: 0.7 }],
          stats: { fresh: ['< 1 s', 'ok'], rps: ['≈ 0 (only real news)', 'ok'], conns: '100,000', mem: ['≈ 3 GB', 'warn'] },
          html: '<p>Each phone opens one long-lived connection to a <b>connection tier</b>. When an order changes, the service publishes to <b>pub/sub</b>, and the gateway holding that phone\'s connection pushes the event. Requests drop to almost nothing; memory for open connections goes up.</p>' },
        { title: 'WebSockets: both sides talk', tag: 'WEBSOCKETS', show: ['phones', 'gw1', 'gw2', 'bus', 'orders', 'db'], links: [0, 1, 2, 3, 4, 5, 6, 7], zones: ['tier'],
          flows: [{ path: ['orders', 'bus', 'gw1', 'phones'], kind: 'evt', rate: 0.8 }, { path: ['phones', 'gw2', 'orders'], rate: 1, reply: true }],
          stats: { fresh: ['< 100 ms', 'ok'], rps: 'messages both ways', conns: '100,000', mem: ['≈ 3-4 GB', 'warn'] },
          html: '<p>For chat, games or live editing, the phone also sends lots of small messages. A <b>WebSocket</b> carries both directions on one connection. For one-way updates like order status, SSE is simpler.</p>' },
        { title: 'A gateway restarts', tag: 'RECONNECT STORM', show: ['phones', 'gw1', 'gw2', 'bus', 'orders', 'db'], links: [0, 1, 4, 5, 6, 7], zones: ['tier'], state: { gw1: 'down', gw2: 'hot' }, badges: { gw2: '+50,000 at once!' },
          flows: [{ path: ['phones', 'gw2'], kind: 'fail', rate: 2.4 }],
          stats: { fresh: ['gaps', 'bad'], rps: ['spike', 'bad'], conns: ['50,000 reconnecting', 'bad'], mem: ['spike', 'bad'] },
          html: '<p>Deploying gateway 1 drops 50,000 connections, and they <b>all reconnect in the same second</b>, flooding gateway 2. Fix: reconnect after a random delay (<b>jitter</b>), drain gateways slowly, and let clients ask for events they missed by id.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.5 gateway and BFFs */
  reg('bff-story', function (host) {
    var SV = ['ord', 'cat', 'acc'];
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: { edge: { label: 'Edge', x: -2.9, z: 0, w: 6.4, d: 5.2, color: C.violet } },
      nodes: {
        web: { label: 'Web app', kind: 'crowd', x: -8, z: -2, scale: 0.6 },
        phone: { label: 'Phone app', kind: 'crowd', x: -8, z: 2, scale: 0.6 },
        bot: { label: 'scraper bot', kind: 'crowd', x: -8, z: 4.6, scale: 0.45, color: C.red },
        gw: { label: 'API gateway', kind: 'lb', x: -4.4, z: 0, color: C.violet },
        bw: { label: 'Web BFF', kind: 'box', x: -1.4, z: -2, color: C.sky, scale: 0.8 },
        bp: { label: 'Phone BFF', kind: 'box', x: -1.4, z: 2, color: C.green, scale: 0.8 },
        ord: { label: 'Orders', x: 4, z: -2.6, color: C.orange },
        cat: { label: 'Catalogue', x: 4, z: 0, color: C.teal },
        acc: { label: 'Accounts', x: 4, z: 2.6, color: C.pink }
      },
      links: [['web', 'ord'], ['web', 'cat'], ['web', 'acc'], ['phone', 'ord'], ['phone', 'cat'], ['phone', 'acc'],
        ['web', 'gw'], ['phone', 'gw'], ['bot', 'gw'], ['gw', 'ord'], ['gw', 'cat'], ['gw', 'acc'], ['gw', 'bw'], ['gw', 'bp'], ['bw', 'ord'], ['bw', 'cat'], ['bp', 'ord'], ['bp', 'cat'], ['bp', 'acc']],
      stats: [{ id: 'trips', label: 'Phone round trips per screen', icon: '📱' }, { id: 'auth', label: 'Token checks written', icon: '🔑' }, { id: 'abuse', label: 'Abusive traffic', icon: '🤖' }, { id: 'shape', label: 'Screen-shaped data', icon: '🧩' }],
      steps: [
        { title: 'Apps call every service', tag: 'DIRECT', show: ['web', 'phone'].concat(SV), links: [0, 1, 2, 3, 4, 5], zones: [],
          flows: [{ path: ['phone', 'ord'], rate: 1, reply: true }, { path: ['phone', 'cat'], rate: 1, reply: true }, { path: ['phone', 'acc'], rate: 1, reply: true }, { path: ['web', 'cat'], rate: 0.8, reply: true }],
          stats: { trips: ['3+', 'bad'], auth: ['in every service', 'warn'], abuse: 'unchecked', shape: 'no' },
          html: '<p>Both apps know every service\'s address and call them directly. The phone makes several slow round trips for one screen, and every service checks tokens in its own way.</p>' },
        { title: 'One front door', tag: 'GATEWAY', show: ['web', 'phone', 'gw'].concat(SV), links: [6, 7, 9, 10, 11], zones: ['edge'], state: { gw: 'new' },
          flows: [{ path: ['phone', 'gw', 'ord'], rate: 1, reply: true }, { path: ['web', 'gw', 'cat'], rate: 1, reply: true }],
          stats: { trips: '3', auth: ['once, at the gateway', 'ok'], abuse: 'unchecked', shape: 'no' },
          html: '<p>An <b>API gateway</b> routes <code>/orders</code>, <code>/products</code> and <code>/me</code> to the right service. Apps know one address; services can move or split behind it.</p>' },
        { title: 'Stop abuse at the edge', tag: 'RATE LIMITS', show: ['web', 'phone', 'bot', 'gw'].concat(SV), links: [6, 7, 8, 9, 10, 11], zones: ['edge'], state: { bot: 'bad' }, badges: { bot: '2,000 req/s', gw: '429 for the bot' },
          flows: [{ path: ['bot', 'gw'], kind: 'fail', rate: 2.2 }, { path: ['phone', 'gw', 'cat'], rate: 1, reply: true }, { path: ['web', 'gw', 'ord'], rate: 0.8, reply: true }],
          stats: { trips: '3', auth: ['once', 'ok'], abuse: ['blocked (429)', 'ok'], shape: 'no' },
          html: '<p>A scraper sends 2,000 requests a second. The gateway checks tokens, limits each client\'s rate and answers <code>429</code>, so the services never see the flood.</p>' },
        { title: 'A backend for each frontend', tag: 'BFF', show: ['web', 'phone', 'gw', 'bw', 'bp'].concat(SV), links: [6, 7, 12, 13, 14, 15, 16, 17, 18], zones: ['edge'], state: { bw: 'new', bp: 'new' },
          flows: [{ path: ['phone', 'gw', 'bp', 'ord'], rate: 1, reply: true }, { path: ['phone', 'gw', 'bp', 'acc'], rate: 0.8, reply: true }, { path: ['web', 'gw', 'bw', 'cat'], rate: 1, reply: true }],
          stats: { trips: ['1', 'ok'], auth: ['once', 'ok'], abuse: ['blocked', 'ok'], shape: ['yes', 'ok'] },
          html: '<p>The phone team owns a <b>Phone BFF</b> that gathers orders, products and account data over the fast internal network and returns exactly what each phone screen shows, in <b>one</b> round trip. The web team has its own.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 7.6 which clients break? */
  reg('breaking-change', function (host) {
    var CLIENTS = [
      { name: 'Phone app v3 (2024)', tol: true, old: true }, { name: 'Phone app v5 (current)', tol: true }, { name: 'Web app', tol: true, own: true },
      { name: 'Partner A (tolerant reader)', tol: true }, { name: 'Partner B (strict parser)', tol: false }
    ];
    var CH = [
      { label: 'Add an optional field "giftMessage"', kind: 'add', why: function (c) { return c.tol ? [true, 'ignores the new field'] : [false, 'its strict parser rejects unknown fields']; } },
      { label: 'Rename "total" to "totalAmount"', kind: 'rename', why: function (c) { return c.own ? [true, 'updated in the same release'] : [false, 'still reads "total", gets nothing']; } },
      { label: 'Change "price" from 19.99 to "19.99"', kind: 'type', why: function (c) { return c.own ? [true, 'updated in the same release'] : [false, 'expects a number']; } },
      { label: 'Add status "on_hold" to the status list', kind: 'enum', why: function (c) { return c.old ? [false, 'its switch has no default case and crashes'] : [true, 'shows unknown statuses as "processing"']; } },
      { label: 'Safe rename: add "totalAmount", keep "total"', kind: 'expand', why: function (c) { return c.tol ? [true, 'still reads "total"; can move to "totalAmount" later'] : [false, 'rejects the unknown field: talk to Partner B first']; } }
    ];
    var pick = 0;
    var list = el('div', { class: 'ww-choices' }), out = el('div', { class: 'ww-panel' });
    host.appendChild(list); host.appendChild(out);
    CH.forEach(function (ch, i) { list.appendChild(el('button', { type: 'button', class: 'ww-choice', text: ch.label, onclick: function () { pick = i; draw(); } })); });
    function draw() {
      list.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', i === pick); });
      var ch = CH[pick], broken = 0;
      var rows = CLIENTS.map(function (c) { var r = ch.why(c); if (!r[0]) broken++; return '<div class="ww-client ' + (r[0] ? 'ok' : 'bad') + '"><b>' + (r[0] ? '✓' : '✗') + ' ' + esc(c.name) + '</b><span>' + esc(r[1]) + '</span></div>'; }).join('');
      out.innerHTML = '<div class="ww-clients">' + rows + '</div><p><b>' + (broken ? broken + ' of ' + CLIENTS.length + ' clients break.' : 'Nobody breaks.') + '</b> ' +
        (ch.kind === 'rename' || ch.kind === 'type' ? 'You can update your own web app, but not phones in people\'s pockets or partners\' code. Use expand, migrate, contract instead.' :
          ch.kind === 'enum' ? 'Adding an enum value looks additive, but clients without a default case break. Document that new values may appear.' :
          ch.kind === 'expand' ? 'Old clients keep reading "total" while new ones move to "totalAmount"; remove "total" only when usage reaches zero. Strict parsers are the exception: contract tests would have flagged Partner B before release.' :
          'Additive changes are safe for tolerant readers. A consumer-driven contract test from Partner B would have caught its strict parser.') + '</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 7.7 sidecars and a mesh */
  reg('mesh-story', function (host) {
    var SVC = ['gw', 'ord', 'pay', 'pay2', 'stock'], CAR = ['sgw', 'sord', 'spay', 'spay2', 'sstock'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        gw: { label: 'Gateway', kind: 'lb', x: -7, z: 0.6, color: C.sky },
        ord: { label: 'Orders', x: -2.4, z: 0.6, color: C.orange },
        pay: { label: 'Payments #1', x: 2.6, z: -0.6, color: C.blue },
        pay2: { label: 'Payments #2', x: 2.6, z: 2.4, color: C.blue },
        stock: { label: 'Stock', x: 7, z: 0.6, color: C.teal },
        reg: { label: 'Registry', kind: 'cache', x: -2.4, z: -3.2, color: C.amber, scale: 0.8 },
        cp: { label: 'Mesh control plane', kind: 'box', x: 2.4, z: -3.2, color: C.violet, scale: 0.8 },
        sgw: { label: '', kind: 'chip', x: -5.6, z: 1.8, color: C.pink, scale: 0.55 },
        sord: { label: '', kind: 'chip', x: -1, z: 1.8, color: C.pink, scale: 0.55 },
        spay: { label: '', kind: 'chip', x: 4, z: 0.6, color: C.pink, scale: 0.55 },
        spay2: { label: '', kind: 'chip', x: 4, z: 3.6, color: C.pink, scale: 0.55 },
        sstock: { label: '', kind: 'chip', x: 8.4, z: 1.8, color: C.pink, scale: 0.55 }
      },
      links: [['gw', 'ord'], ['ord', 'pay'], ['ord', 'pay2'], ['ord', 'stock'], ['ord', 'reg'], ['pay', 'reg'], ['pay2', 'reg'],
        ['cp', 'sgw', 'async'], ['cp', 'sord', 'async'], ['cp', 'spay', 'async'], ['cp', 'spay2', 'async'], ['cp', 'sstock', 'async']],
      stats: [{ id: 'find', label: 'Finding instances', icon: '🧭' }, { id: 'tls', label: 'Calls encrypted', icon: '🔒' }, { id: 'retry', label: 'Retries & timeouts', icon: '🔁' }, { id: 'metrics', label: 'Call metrics', icon: '📈' }],
      steps: [
        { title: 'Hard-coded addresses', tag: 'BEFORE', show: SVC, links: [0, 1, 3], zones: [], state: { pay2: 'dim' },
          flows: [{ path: ['gw', 'ord', 'pay'], rate: 1, reply: true }, { path: ['ord', 'stock'], rate: 0.8, reply: true }],
          stats: { find: ['config files', 'bad'], tls: ['no', 'bad'], retry: 'different in every service', metrics: 'patchy' },
          html: '<p>Orders has Payments\' address in a config file. When a second Payments instance starts, nobody sends it traffic; when the first moves, calls fail until someone edits the config.</p>' },
        { title: 'A registry of healthy instances', tag: 'DISCOVERY', show: SVC.concat(['reg']), links: [0, 1, 2, 3, 4, 5, 6], zones: [], state: { reg: 'new' },
          flows: [{ path: ['ord', 'pay'], rate: 0.9, reply: true }, { path: ['ord', 'pay2'], rate: 0.9, reply: true }, { path: ['pay2', 'reg'], kind: 'evt', rate: 0.4 }],
          stats: { find: ['registry', 'ok'], tls: ['no', 'bad'], retry: 'different in every service', metrics: 'patchy' },
          html: '<p>Instances <b>register</b> and send health checks; callers look up "payments" and get the healthy instances. New copies get traffic at once. (On Kubernetes, the platform does this for you.)</p>' },
        { title: 'A sidecar next to every service', tag: 'SERVICE MESH', show: SVC.concat(CAR, ['cp']), links: [0, 1, 2, 3, 7, 8, 9, 10, 11], state: { sgw: 'new', sord: 'new', spay: 'new', spay2: 'new', sstock: 'new' },
          flows: [{ path: ['cp', 'sord'], kind: 'evt', rate: 0.5 }, { path: ['cp', 'spay'], kind: 'evt', rate: 0.5 }, { path: ['gw', 'ord', 'pay'], rate: 1, reply: true }],
          stats: { find: ['mesh', 'ok'], tls: 'not yet', retry: ['one policy for all', 'ok'], metrics: ['every call', 'ok'] },
          html: '<p>Each instance gets a <b>sidecar proxy</b> (the small pink chip beside it); all its traffic goes through it. The <b>control plane</b> sends every sidecar the same rules: "300 ms timeout, two retries to Payments". No service code changed.</p>' },
        { title: 'Mutual TLS everywhere', tag: 'mTLS', show: SVC.concat(CAR, ['cp']), links: [0, 1, 2, 3], badges: { sord: '🔒', spay: '🔒', spay2: '🔒', sstock: '🔒', sgw: '🔒' },
          flows: [{ path: ['gw', 'ord', 'pay'], rate: 1, reply: true }, { path: ['ord', 'stock'], rate: 1, reply: true }],
          stats: { find: ['mesh', 'ok'], tls: ['all, with identity', 'ok'], retry: ['one policy', 'ok'], metrics: ['every call', 'ok'] },
          html: '<p>Sidecars encrypt every call and both sides prove who they are. Now a rule like <b>"only Orders may call Payments"</b> can be enforced, and an auditor can see it.</p>' },
        { title: 'Routing around a sick instance', tag: 'RESILIENCE', show: SVC.concat(CAR, ['cp']), links: [0, 1, 2, 3], state: { pay: 'down' }, badges: { spay: 'ejected' },
          flows: [{ path: ['ord', 'pay'], kind: 'fail', rate: 0.4 }, { path: ['gw', 'ord', 'pay2'], rate: 1.3, reply: true }],
          stats: { find: ['mesh', 'ok'], tls: ['all', 'ok'], retry: ['retry on #2', 'ok'], metrics: ['error spike shown', 'warn'] },
          html: '<p>Payments #1 starts failing. Orders\' sidecar sees the errors, <b>ejects</b> that instance for a while and retries on #2. Shoppers never notice, and the dashboards show exactly which instance failed.</p>' }
      ]
    });
  });
})();

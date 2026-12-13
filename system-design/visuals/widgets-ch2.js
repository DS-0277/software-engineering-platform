/*
 * System Design course, chapter 2 widgets (The Request Path).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 2.1 follow one request (3D story) */
  reg('request-story', function (host) {
    var ALL = ['phone', 'dns', 'ocean', 'lb', 'app', 'cache', 'db'];
    DK.story(host, {
      layout: 'screen', height: 390,
      zones: {
        eu: { label: 'Berlin', x: -7.4, z: -0.6, w: 5, d: 6.4, color: C.sky },
        us: { label: 'Virginia data centre', x: 6.4, z: -0.6, w: 8.4, d: 6.4, color: C.orange }
      },
      nodes: {
        phone: { label: 'Phone', kind: 'box', x: -8.4, z: 0.6, color: C.blue, scale: 0.6 },
        dns: { label: 'DNS resolver', kind: 'tower', x: -6.6, z: -1.8, color: C.teal, scale: 0.55 },
        ocean: { label: 'Atlantic (40 ms each way)', kind: 'chip', x: -1.4, z: 0.6, color: C.sky, scale: 1.4 },
        lb: { label: 'Load balancer', kind: 'lb', x: 3.4, z: 0.6, color: C.violet },
        app: { label: 'Feed service', x: 6.4, z: 0.6, color: C.orange, scale: 0.85 },
        cache: { label: 'Cache', kind: 'cache', x: 9.2, z: -1.6 },
        db: { label: 'Database', kind: 'db', x: 9.2, z: 1.8, scale: 0.85 }
      },
      links: [['phone', 'dns'], ['phone', 'ocean'], ['ocean', 'lb'], ['lb', 'app'], ['app', 'cache'], ['app', 'db']],
      stats: [{ id: 'hop', label: 'This step', icon: '⏱' }, { id: 'total', label: 'Total so far', icon: '∑' }, { id: 'rt', label: 'Round trips', icon: '🔁' }],
      steps: [
        { title: 'DNS lookup', tag: '1 · DNS', show: ALL, links: [0], state: { dns: 'work' }, badges: { dns: '→ 203.0.113.7' },
          flows: [{ path: ['phone', 'dns'], rate: 1.2, reply: true }],
          stats: { hop: '30 ms', total: '30 ms', rt: '0 across the ocean' },
          html: '<p>The phone asks a nearby DNS resolver for the address. If nobody has it cached, the resolver asks the root, .com and the authoritative servers. About 30 ms here.</p>' },
        { title: 'TCP handshake', tag: '2 · TCP', show: ALL, links: [1, 2], state: { ocean: 'hot' }, badges: { ocean: 'SYN → SYN-ACK', lb: 'connection open' },
          flows: [{ path: ['phone', 'ocean', 'lb'], rate: 1.4, reply: true }],
          stats: { hop: '80 ms', total: '110 ms', rt: '1' },
          html: '<p>To open a connection, the phone and the load balancer exchange a handshake: one full round trip across the Atlantic, 80 ms, and no data has moved yet.</p>' },
        { title: 'TLS handshake', tag: '3 · TLS', show: ALL, links: [1, 2], state: { ocean: 'hot', lb: 'check' }, badges: { ocean: 'keys + certificate', lb: 'TLS ends here' },
          flows: [{ path: ['phone', 'ocean', 'lb'], rate: 1.4, reply: true }],
          stats: { hop: '80 ms', total: '190 ms', rt: '2' },
          html: '<p>Agreeing on encryption keys and checking the certificate: one more round trip with TLS 1.3. The load balancer terminates TLS, so the services inside get plain requests.</p>' },
        { title: 'The request crosses', tag: '4 · REQUEST', show: ALL, links: [1, 2, 3], state: { ocean: 'hot' }, badges: { ocean: 'GET /feed', lb: '', app: 'picked by the LB' },
          flows: [{ path: ['phone', 'ocean', 'lb', 'app'], rate: 1.2 }],
          stats: { hop: '41 ms', total: '231 ms', rt: '2.5' },
          html: '<p>Now the actual request travels: half a round trip (40 ms), plus about 1 ms in the load balancer, which picks a healthy feed service replica.</p>' },
        { title: 'Work in the data centre', tag: '5 · SERVER', show: ALL, links: [1, 2, 3, 4, 5], state: { app: 'work', cache: 'pass' }, badges: { cache: '1 ms hit', db: '8 ms', app: 'builds the feed', ocean: '' },
          flows: [{ path: ['app', 'cache'], rate: 1.6, reply: true }, { path: ['app', 'db'], rate: 0.6, reply: true }],
          stats: { hop: '25 ms', total: '256 ms', rt: '2.5' },
          html: '<p>The service reads from the cache (1 ms) and the database (8 ms) and builds the response: about 25 ms in total. This is the only part your code controls.</p>' },
        { title: 'The response returns', tag: '6 · RESPONSE', show: ALL, links: [1, 2, 3, 4, 5], state: { ocean: 'hot', phone: 'pass' }, badges: { phone: 'feed shown', ocean: '200 OK', cache: '', db: '', app: '' },
          flows: [{ path: ['app', 'lb', 'ocean', 'phone'], rate: 1.4 }],
          stats: { hop: '40 ms', total: ['296 ms', 'warn'], rt: '3' },
          html: '<p>The response travels back: 40 ms. Total: about 300 ms, of which only 25 ms was server work. Three crossings of the ocean cost 240 ms. The next request on this connection would cost only about 105 ms.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 2.2 DNS resolution chain (3D story) */
  reg('dns-story', function (host) {
    var ALL = ['dev', 'res', 'root', 'tld', 'auth'];
    DK.story(host, {
      layout: 'screen', height: 370,
      nodes: {
        dev: { label: 'Laptop (browser + OS cache)', kind: 'box', x: -8, z: 0, color: C.blue, scale: 0.6 },
        res: { label: 'Recursive resolver', kind: 'tower', x: -3.4, z: 0, color: C.teal, scale: 0.65 },
        root: { label: 'Root server', kind: 'tower', x: 2, z: -3, color: C.amber, scale: 0.55 },
        tld: { label: '.com server', kind: 'tower', x: 5, z: 0, color: C.violet, scale: 0.55 },
        auth: { label: 'example.com (authoritative)', kind: 'tower', x: 2, z: 3, color: C.orange, scale: 0.6 }
      },
      links: [['dev', 'res'], ['res', 'root'], ['res', 'tld'], ['res', 'auth']],
      stats: [{ id: 'who', label: 'Answered by', icon: '📍' }, { id: 'time', label: 'Lookup time', icon: '⏱' }, { id: 'cache', label: 'Now cached at', icon: '🗂' }],
      steps: [
        { title: 'Ask the resolver', tag: 'COLD', show: ALL, links: [0], state: { res: 'work' }, badges: { dev: 'shop.example.com?', res: 'not in cache' },
          flows: [{ path: ['dev', 'res'], rate: 1 }],
          stats: { who: '…', time: '…', cache: 'nowhere yet' },
          html: '<p>The laptop has no cached answer, so it asks the recursive resolver run by its internet provider. The resolver has none either.</p>' },
        { title: 'Root: ask .com', tag: 'COLD', show: ALL, links: [0, 1], state: { root: 'work' }, badges: { root: 'ask the .com servers', res: '' },
          flows: [{ path: ['res', 'root'], rate: 1.2, reply: true }],
          stats: { who: 'root', time: '≈ 15 ms', cache: 'resolver (for days)' },
          html: '<p>The root server does not know the address. It only knows who handles <code>.com</code>. Resolvers cache this for a long time, so real lookups rarely reach the root.</p>' },
        { title: '.com: ask example.com\'s servers', tag: 'COLD', show: ALL, links: [0, 1, 2], state: { tld: 'work' }, badges: { tld: 'ns1.example.com', root: '' },
          flows: [{ path: ['res', 'tld'], rate: 1.2, reply: true }],
          stats: { who: '.com', time: '≈ 35 ms', cache: 'resolver (hours)' },
          html: '<p>The <code>.com</code> server points to the name servers for <code>example.com</code>.</p>' },
        { title: 'The authoritative answer', tag: 'COLD', show: ALL, links: [0, 1, 2, 3], state: { auth: 'pass' }, badges: { auth: '203.0.113.7 · TTL 300 s', tld: '', dev: 'got it' },
          flows: [{ path: ['res', 'auth'], rate: 1.2, reply: true }, { path: ['res', 'dev'], rate: 0.8 }],
          stats: { who: 'authoritative', time: ['≈ 60 ms', 'warn'], cache: 'resolver + laptop (300 s)' },
          html: '<p>The authoritative server gives the address with a TTL of 300 seconds. The resolver and the laptop both cache it. A cold lookup took about 60 ms.</p>' },
        { title: 'A warm lookup', tag: 'WARM', show: ALL, links: [0], state: { res: 'pass' }, badges: { res: 'cached ✓', auth: '', dev: '' },
          flows: [{ path: ['dev', 'res'], rate: 1.2, reply: true }],
          stats: { who: 'resolver cache', time: ['≈ 5 ms', 'ok'], cache: 'resolver + laptop' },
          html: '<p>Another user of the same provider asks a minute later: the resolver answers from its cache in a few milliseconds. On the same laptop, the browser would not even ask.</p>' },
        { title: 'After the TTL', tag: 'EXPIRED', show: ALL, links: [0, 3], state: { auth: 'work' }, badges: { auth: 'new address after a failover?', res: 'expired → ask again' },
          flows: [{ path: ['res', 'auth'], rate: 1, reply: true }],
          stats: { who: 'authoritative', time: '≈ 25 ms', cache: 'refreshed' },
          html: '<p>When the TTL runs out, the resolver asks the authoritative server again (it still knows where that is). This is the moment a DNS change, such as a failover, reaches this resolver\'s users.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 2.3 CDN edges (3D story) */
  reg('cdn-story', function (host) {
    var U = ['uT', 'uS', 'uL', 'uN'], E = ['eT', 'eS', 'eL', 'eN'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        uT: { label: 'Tokyo users', kind: 'crowd', x: -9, z: -3.6, scale: 0.35 },
        uS: { label: 'São Paulo users', kind: 'crowd', x: -9, z: -1.2, scale: 0.35 },
        uL: { label: 'Lagos users', kind: 'crowd', x: -9, z: 1.2, scale: 0.35 },
        uN: { label: 'New York users', kind: 'crowd', x: -9, z: 3.6, scale: 0.35 },
        eT: { label: 'Tokyo edge', kind: 'cloud', x: -4.6, z: -3.6, color: C.sky, scale: 0.7 },
        eS: { label: 'São Paulo edge', kind: 'cloud', x: -4.6, z: -1.2, color: C.sky, scale: 0.7 },
        eL: { label: 'Lagos edge', kind: 'cloud', x: -4.6, z: 1.2, color: C.sky, scale: 0.7 },
        eN: { label: 'New York edge', kind: 'cloud', x: -4.6, z: 3.6, color: C.sky, scale: 0.7 },
        shield: { label: 'Origin shield', kind: 'cache', x: 0.6, z: 0, color: C.violet },
        origin: { label: 'Origin (Frankfurt)', x: 5.6, z: 0, color: C.orange }
      },
      links: [['uT', 'eT'], ['uS', 'eS'], ['uL', 'eL'], ['uN', 'eN'], ['eT', 'origin'], ['eS', 'origin'], ['eL', 'origin'], ['eN', 'origin'], ['eT', 'shield'], ['eS', 'shield'], ['eL', 'shield'], ['eN', 'shield'], ['shield', 'origin']],
      stats: [{ id: 'hit', label: 'Edge hit ratio', icon: '🎯' }, { id: 'orig', label: 'Requests at origin', icon: '🏭' }, { id: 'lat', label: 'Typical latency', icon: '⏱' }],
      steps: [
        { title: 'No CDN', tag: 'BEFORE', show: U.concat(['origin']), links: [], minSpan: 15, state: { origin: 'hot' }, badges: { origin: 'serves everything' },
          at: { origin: [0, 0] },
          flows: U.map(function (u) { return { path: [u, 'origin'], rate: 0.9, reply: true }; }),
          stats: { hit: '–', orig: ['100%', 'bad'], lat: ['150-300 ms', 'warn'] },
          html: '<p>Every user in the world fetches the thumbnail from Frankfurt. Far-away users wait, and the origin sends every byte itself.</p>' },
        { title: 'First requests miss', tag: 'COLD EDGES', show: U.concat(E, ['origin']), links: [0, 1, 2, 3, 4, 5, 6, 7], badges: { eT: 'miss', eS: 'miss', eL: 'miss', eN: 'miss' },
          flows: U.map(function (u, i) { return { path: [u, E[i], 'origin'], rate: 0.7, reply: true }; }),
          stats: { hit: '0%', orig: '4 misses (one per edge)', lat: 'first user: still slow' },
          html: '<p>Users now reach the nearest edge. The edges are empty, so each one fetches the file from the origin once and keeps a copy.</p>' },
        { title: 'Warm edges', tag: 'WARM', show: U.concat(E, ['origin']), links: [0, 1, 2, 3], state: { eT: 'pass', eS: 'pass', eL: 'pass', eN: 'pass', origin: 'new' }, badges: { eT: 'hit', eS: 'hit', eL: 'hit', eN: 'hit', origin: 'quiet' },
          flows: U.map(function (u, i) { return { path: [u, E[i]], rate: 1.3, reply: true }; }),
          stats: { hit: ['95%+', 'ok'], orig: ['under 5%', 'ok'], lat: ['10-30 ms', 'ok'] },
          html: '<p>From now on, nearly every request is answered by a nearby edge in a few milliseconds. The origin only sees the occasional miss and expiry.</p>' },
        { title: 'A new file: the miss storm', tag: 'NEW FILE', show: U.concat(E, ['origin']), links: [0, 1, 2, 3, 4, 5, 6, 7], state: { origin: 'hot' }, badges: { origin: '300 edges miss at once', eT: '', eS: '', eL: '', eN: '' },
          flows: U.map(function (u, i) { return { path: [u, E[i], 'origin'], rate: 1.2, reply: true }; }),
          stats: { hit: '0% for the new file', orig: ['one miss per edge', 'warn'], lat: 'first users slow' },
          html: '<p>A popular new video goes live. With hundreds of edges worldwide, hundreds of misses can hit the origin in the same second.</p>' },
        { title: 'Add an origin shield', tag: 'SHIELD', show: U.concat(E, ['shield', 'origin']), links: [0, 1, 2, 3, 8, 9, 10, 11, 12], state: { shield: 'new', origin: 'pass' }, badges: { shield: 'one fetch for all edges', origin: '1 request', eT: '', eS: '', eL: '', eN: '' },
          flows: U.map(function (u, i) { return { path: [u, E[i], 'shield'], rate: 1, reply: true }; }).concat([{ path: ['shield', 'origin'], rate: 0.3, reply: true }]),
          stats: { hit: 'edges → shield', orig: ['1 request', 'ok'], lat: '+ a few ms on misses' },
          html: '<p>Edges now ask the shield, and only the shield asks the origin. A new file costs the origin one request instead of hundreds.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 2.4 click the proxy chain */
  reg('proxy-chain', function (host) {
    var PARTS = [
      { n: 'Phone', in: 'Sends GET /api/feed over HTTPS, with a token.', out: 'Receives a compressed response from the nearest edge.' },
      { n: 'CDN edge', in: 'Terminates TLS near the user, checks its cache (personal feeds are not cached), blocks known bad bots, forwards over a warm connection.', out: 'Compresses the response (brotli) and could cache it if it were public.' },
      { n: 'Load balancer', in: 'Picks a healthy gateway instance (health checks), adds X-Forwarded-For with the client address.', out: 'Passes the response back; stops sending traffic to instances that fail checks.' },
      { n: 'API gateway', in: 'Checks the token, applies this user\'s rate limit, routes /api/feed to the feed service.', out: 'Adds headers such as request ids; hides internal details in errors.' },
      { n: 'Feed service', in: 'Does the actual work: reads the cache and the database, builds the feed.', out: 'Returns plain JSON quickly; the proxies handle slow clients.' }
    ];
    var sel = 1, row = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0' }), out = el('div', { class: 'ww-panel' });
    host.appendChild(row); host.appendChild(out);
    function draw() {
      row.innerHTML = '';
      PARTS.forEach(function (p, i) {
        if (i) row.appendChild(el('span', { text: '→', style: 'color:#b45309;font-weight:800' }));
        row.appendChild(el('button', { type: 'button', class: 'ww-choice' + (sel === i ? ' on' : ''), text: p.n, onclick: function () { sel = i; draw(); } }));
      });
      var p = PARTS[sel];
      out.innerHTML = '<b>' + esc(p.n) + '</b>' + (sel > 0 && sel < 4 ? ' <small>(a reverse proxy)</small>' : '') + '<div class="ww-line"><b>On the way in:</b> ' + esc(p.in) + '</div><div class="ww-line"><b>On the way out:</b> ' + esc(p.out) + '</div>';
    }
    draw();
  });

  /* -------------------------------------------------- 2.5 round trips between places */
  reg('rtt-picker', function (host) {
    var P = { 'London': [51.5, -0.1], 'Frankfurt': [50.1, 8.7], 'Virginia': [38.9, -77.4], 'California': [37.4, -122], 'São Paulo': [-23.5, -46.6], 'Mumbai': [19.1, 72.9], 'Singapore': [1.35, 103.8], 'Tokyo': [35.7, 139.7], 'Sydney': [-33.9, 151.2], 'Lagos': [6.5, 3.4] };
    var names = Object.keys(P), u = 'Sydney', s = 'Virginia';
    var a = el('div', { class: 'ww-choices' }), b = el('div', { class: 'ww-choices' }), stats = el('div', { style: 'margin-top:10px' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(el('b', { text: 'User in:' })); host.appendChild(a);
    host.appendChild(el('b', { text: 'Server in:', style: 'display:block;margin-top:8px' })); host.appendChild(b);
    host.appendChild(stats);
    var calls = SD.slider(host, { label: 'Sequential API calls on the page', min: 1, max: 8, value: 3 }, draw);
    host.appendChild(note);
    function km(p, q) {
      var r = Math.PI / 180, d = Math.sin((q[0] - p[0]) * r / 2), e = Math.sin((q[1] - p[1]) * r / 2);
      return 2 * 6371 * Math.asin(Math.sqrt(d * d + Math.cos(p[0] * r) * Math.cos(q[0] * r) * e * e));
    }
    function draw() {
      [[a, 'u'], [b, 's']].forEach(function (x) {
        x[0].innerHTML = '';
        names.forEach(function (n) { x[0].appendChild(el('button', { type: 'button', class: 'ww-choice' + ((x[1] === 'u' ? u : s) === n ? ' on' : ''), text: n, onclick: function () { if (x[1] === 'u') u = n; else s = n; draw(); } })); });
      });
      var d = km(P[u], P[s]), rtt = Math.max(2, Math.round(d * 1.5 / 200 * 2));   // real routes ≈ 1.5× the straight line
      var first = 3 * rtt + 20, page = first + (calls.get() - 1) * (rtt + 20);
      SD.stats(stats, [['Distance', Math.round(d).toLocaleString('en-US') + ' km'], ['Round trip', rtt + ' ms', rtt > 150 ? 'bad' : rtt > 60 ? 'warn' : 'ok'], ['First request', first + ' ms'], ['Page (' + calls.get() + ' calls)', page + ' ms', page > 1000 ? 'bad' : page > 400 ? 'warn' : 'ok']]);
      note.innerHTML = rtt > 60 ? '<b>Too far for comfort.</b> Edges near ' + esc(u) + ' would cut the handshakes; a copy of read-heavy data in a nearby region would cut the calls to a few ms each.' : '<b>Close enough.</b> Network time is small; server time now matters more.';
    }
    draw();
  });
})();

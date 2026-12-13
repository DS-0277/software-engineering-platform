/*
 * Software Architecture course, chapter 8 widgets (security architecture).
 * 3D scenes use DK.story in the warm, colourful style; 2D widgets use the warm .ww-* styles.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 8.1 STRIDE a login flow (2D) */
  reg('threat-board', function (host) {
    var PARTS = {
      browser: { x: 30, y: 150, w: 130, label: 'Browser', col: '#6f9fd8', threats: [['S', 'Phishing page pretends to be your login', 'Passkeys or MFA; clear domain'], ['T', 'Malicious extension changes the form', 'Content Security Policy; re-check on the server'], ['I', 'Session cookie stolen by script', 'HttpOnly, Secure, SameSite cookies']] },
      api: { x: 250, y: 150, w: 140, label: 'Login API', col: '#e48a45', threats: [['S', 'Credential stuffing with leaked passwords', 'Rate limits, breached-password check, MFA'], ['I', '"No account with this email" reveals customers', 'Same message for every failure'], ['D', '50,000 attempts a minute lock everyone out', 'Per-IP and per-account limits, bot challenge'], ['R', 'No record of who logged in from where', 'Append-only login audit log']] },
      idp: { x: 480, y: 60, w: 150, label: 'Identity service', col: '#a98bd6', threats: [['E', 'A forged token with role=admin', 'Sign tokens; verify signature, issuer, audience, expiry'], ['T', 'Password reset link reused or guessed', 'Single-use, short-lived random tokens']] },
      db: { x: 480, y: 240, w: 150, label: 'User database', col: '#3fb8a5', threats: [['I', 'Database dump leaks passwords', 'Slow salted hashes (bcrypt, Argon2); encryption at rest'], ['E', 'Login API\'s DB user can drop tables', 'Least privilege: read users, update login fields only']] },
      mail: { x: 700, y: 150, w: 130, label: 'Email provider', col: '#d86a8c', threats: [['S', 'Attacker changes the email to take over the account', 'Confirm changes on the old address; re-authenticate'], ['I', 'Reset links logged by the provider', 'Short expiry; tokens never in logs']] }
    };
    var FLOWS = [['browser', 'api'], ['api', 'idp'], ['api', 'db'], ['idp', 'mail']];
    var pick = null, bounds = false;
    var svgBox = el('div'), row = el('div', { class: 'w-row' }), panel = el('div', { class: 'ww-panel', html: '<p>Click a part of the login flow to see what could go wrong there.</p>' });
    var bBtn = el('button', { type: 'button', class: 'btn small', onclick: function () { bounds = !bounds; draw(); } });
    row.appendChild(bBtn);
    host.appendChild(svgBox); host.appendChild(row); host.appendChild(panel);
    var STRIDE = { S: ['Spoofing', '#d9604f'], T: ['Tampering', '#c8811f'], R: ['Repudiation', '#8a6d3b'], I: ['Information disclosure', '#6f9fd8'], D: ['Denial of service', '#a98bd6'], E: ['Elevation of privilege', '#3f9a5a'] };
    function mid(k) { var p = PARTS[k]; return [p.x + p.w / 2, p.y + 28]; }
    function draw() {
      bBtn.textContent = bounds ? 'Hide trust boundaries' : 'Show trust boundaries';
      var g = '<svg class="aw-svg" viewBox="0 0 860 330" role="img" aria-label="A login flow with clickable parts"><rect width="860" height="330" rx="16" fill="#f3e2c4"/>';
      if (bounds) {
        g += '<rect x="205" y="18" width="460" height="300" rx="18" fill="none" stroke="#c8611f" stroke-width="3" stroke-dasharray="10 7"/><text x="215" y="36" style="font-size:12px;font-weight:800" fill="#c8611f">YOUR SYSTEM (trusted)</text>';
        g += '<text x="20" y="36" style="font-size:12px;font-weight:800" fill="#8a4b14">INTERNET (untrusted)</text><text x="690" y="36" style="font-size:12px;font-weight:800" fill="#8a4b14">THIRD PARTY</text>';
        g += '<rect x="440" y="215" width="215" height="95" rx="14" fill="none" stroke="#3fb8a5" stroke-width="2.5" stroke-dasharray="6 5"/><text x="448" y="305" style="font-size:11px;font-weight:800" fill="#2c8577">DATA ZONE</text>';
      }
      FLOWS.forEach(function (f) { var a = mid(f[0]), b = mid(f[1]); g += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#b08a62" stroke-width="3"/>'; });
      Object.keys(PARTS).forEach(function (k) {
        var p = PARTS[k], on = k === pick;
        g += '<g class="tb-part" data-k="' + k + '" tabindex="0" role="button" aria-label="' + p.label + '" style="cursor:pointer">';
        g += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="56" rx="14" fill="' + p.col + '" stroke="' + (on ? '#3b2a1a' : 'none') + '" stroke-width="3"/>';
        g += '<text x="' + (p.x + p.w / 2) + '" y="' + (p.y + 33) + '" text-anchor="middle" style="font-size:15px;font-weight:800" fill="#fff">' + p.label + '</text>';
        p.threats.forEach(function (t, i) { g += '<circle cx="' + (p.x + 14 + i * 20) + '" cy="' + (p.y + 70) + '" r="9" fill="' + STRIDE[t[0]][1] + '"/><text x="' + (p.x + 14 + i * 20) + '" y="' + (p.y + 74) + '" text-anchor="middle" style="font-size:11px;font-weight:800" fill="#fff">' + t[0] + '</text>'; });
        g += '</g>';
      });
      svgBox.innerHTML = g + '</svg>';
      svgBox.querySelectorAll('.tb-part').forEach(function (n) {
        var go = function () { pick = n.getAttribute('data-k'); draw(); show(); };
        n.addEventListener('click', go); n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    }
    function show() {
      var p = PARTS[pick];
      panel.innerHTML = '<h4 style="margin:0 0 6px">' + esc(p.label) + '</h4>' + p.threats.map(function (t) {
        return '<div class="ww-threat"><span class="ww-letter" style="background:' + STRIDE[t[0]][1] + '">' + t[0] + '</span><div><b>' + STRIDE[t[0]][0] + ':</b> ' + esc(t[1]) + '<br><small>Defence: ' + esc(t[2]) + '</small></div></div>';
      }).join('');
    }
    draw();
  });

  /* -------------------------------------------------- 8.2 the authorization code flow with PKCE */
  reg('oauth-story', function (host) {
    var ALL = ['user', 'app', 'idp', 'api'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        user: { label: 'Ana', kind: 'crowd', x: -7.4, z: 0, scale: 0.45 },
        app: { label: 'Print app', sub: 'never sees the password', kind: 'box', x: -3, z: 0, color: C.orange },
        idp: { label: 'Identity provider', kind: 'tower', x: 2, z: -2.4, color: C.violet, scale: 0.85 },
        api: { label: 'Photo API', x: 2, z: 2.6, color: C.teal }
      },
      links: [['user', 'app'], ['app', 'idp'], ['user', 'idp'], ['app', 'api'], ['idp', 'api', 'async']],
      stats: [{ id: 'app', label: 'The app holds', icon: '📱' }, { id: 'pw', label: 'Password seen by app', icon: '🔑' }, { id: 'scope', label: 'Access', icon: '🎟' }],
      steps: [
        { title: 'Start: a secret only the app knows', tag: '1 · PKCE', show: ALL, links: [0, 1], badges: { app: 'verifier = random', idp: 'gets the hash only' },
          flows: [{ path: ['user', 'app'], rate: 0.8 }, { path: ['app', 'idp'], rate: 0.8 }],
          stats: { app: 'code verifier (secret)', pw: ['no', 'ok'], scope: 'none yet' },
          html: '<p>Ana taps "Import my photos". The app makes a random <b>code verifier</b>, keeps it, and sends Ana\'s browser to the identity provider with its <b>hash</b> (the code challenge) and the scope it wants: <code>photos.read</code>.</p>' },
        { title: 'Ana signs in where her password lives', tag: '2 · LOGIN + CONSENT', show: ALL, links: [2], state: { idp: 'work' }, badges: { idp: 'Allow photos.read?' },
          flows: [{ path: ['user', 'idp'], rate: 1, reply: true }],
          stats: { app: 'code verifier', pw: ['no', 'ok'], scope: 'Ana is asked' },
          html: '<p>Ana signs in <b>at the identity provider</b>, with her password and second factor, and agrees to share photos (read only). The print app never sees any of it.</p>' },
        { title: 'A one-time code comes back', tag: '3 · REDIRECT', show: ALL, links: [1], badges: { app: 'code = one-time' },
          flows: [{ path: ['idp', 'app'], kind: 'evt', rate: 0.9 }],
          stats: { app: 'verifier + one-time code', pw: ['no', 'ok'], scope: 'granted' },
          html: '<p>The provider redirects back to the app with a short-lived, single-use <b>authorization code</b>. On its own the code is useless to a thief: it can only be exchanged together with the verifier.</p>' },
        { title: 'Exchange code + verifier for tokens', tag: '4 · TOKEN', show: ALL, links: [1], state: { idp: 'check' }, badges: { idp: 'hash(verifier) == challenge ✓', app: 'access token (10 min)' },
          flows: [{ path: ['app', 'idp'], rate: 1, reply: true }],
          stats: { app: ['access + refresh token', 'ok'], pw: ['no', 'ok'], scope: 'photos.read' },
          html: '<p>The app sends the code <b>and the original verifier</b>. The provider hashes the verifier and checks it matches the challenge from step 1, proving the same app finished the flow. It returns a short-lived <b>access token</b> and a refresh token.</p>' },
        { title: 'Call the API with the token', tag: '5 · USE', show: ALL, links: [3, 4], badges: { api: 'checks signature, scope, expiry' },
          flows: [{ path: ['app', 'api'], rate: 1.3, reply: true }],
          stats: { app: ['access token', 'ok'], pw: ['no', 'ok'], scope: ['photos.read only', 'ok'] },
          html: '<p>The app calls the Photo API with <code>Authorization: Bearer …</code>. The API checks the token\'s signature, audience, expiry and <b>scope</b>: it may read photos, not delete them. When the token expires, the app quietly uses the refresh token.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 8.3 an attacker gets in */
  reg('breach-story', function (host) {
    var ALL = ['evil', 'web', 'ord', 'pay', 'cdb', 'pdb', 'admin'];
    DK.story(host, {
      layout: 'screen', height: 390,
      zones: {
        edge: { label: 'Public edge', x: -3.6, z: 0, w: 2.8, d: 6, color: C.amber },
        app: { label: 'Application zone', x: 1, z: 0, w: 3.4, d: 6, color: C.sky },
        data: { label: 'Data zone', x: 5.6, z: 0, w: 3.2, d: 6, color: C.teal }
      },
      nodes: {
        evil: { label: 'attacker', kind: 'crowd', x: -7.8, z: 0, scale: 0.5, color: C.red },
        web: { label: 'Web server', kind: 'box', x: -3.6, z: 0, color: C.amber },
        ord: { label: 'Orders', x: 1, z: -1.9, color: C.orange },
        pay: { label: 'Payments', x: 1, z: 1.9, color: C.blue },
        cdb: { label: 'Customer DB', kind: 'db', x: 5.6, z: -1.9, scale: 0.8 },
        pdb: { label: 'Payment DB', kind: 'db', x: 5.6, z: 1.9, scale: 0.8 },
        admin: { label: 'Admin panel', kind: 'box', x: 1, z: 4.8, color: C.slate, scale: 0.7 }
      },
      links: [['evil', 'web'], ['web', 'ord'], ['web', 'pay'], ['web', 'cdb'], ['web', 'pdb'], ['web', 'admin'], ['ord', 'cdb'], ['pay', 'pdb']],
      stats: [{ id: 'model', label: 'Network', icon: '🏰' }, { id: 'reach', label: 'What the attacker reaches', icon: '🎯' }, { id: 'radius', label: 'Blast radius', icon: '💥' }],
      steps: [
        { title: 'A flat, trusting network', tag: 'PERIMETER', show: ALL, zones: [], links: [1, 2, 3, 4, 5, 6, 7],
          flows: [{ path: ['web', 'ord', 'cdb'], rate: 1, reply: true }, { path: ['web', 'pay', 'pdb'], rate: 0.8, reply: true }],
          stats: { model: 'one big inside', reach: '–', radius: '–' },
          html: '<p>A strong firewall at the edge, and inside it everything can reach everything: the web server can open the databases and the admin panel "because it is internal".</p>' },
        { title: 'One bug, and they are inside', tag: 'BREACH', show: ALL, zones: [], links: [0, 1, 2, 3, 4, 5, 6, 7], state: { web: 'bad' }, badges: { web: 'compromised' },
          flows: [{ path: ['evil', 'web'], kind: 'fail', rate: 1.2 }],
          stats: { model: 'one big inside', reach: ['web server', 'warn'], radius: '…' },
          html: '<p>An unpatched library on the web server lets an attacker run code there. So far, one machine.</p>' },
        { title: 'Lateral movement', tag: 'EVERYTHING EXPOSED', show: ALL, zones: [], links: [0, 3, 4, 5], state: { web: 'bad', cdb: 'down', pdb: 'down', admin: 'down' }, badges: { web: 'compromised', cdb: 'dumped', pdb: 'dumped', admin: 'taken over' },
          flows: [{ path: ['web', 'cdb'], kind: 'fail', rate: 1.2 }, { path: ['web', 'pdb'], kind: 'fail', rate: 1.2 }, { path: ['web', 'admin'], kind: 'fail', rate: 1 }],
          stats: { model: 'one big inside', reach: ['all data + admin', 'bad'], radius: ['the whole company', 'bad'] },
          html: '<p>From the web server, the attacker <b>moves sideways</b>: copies both databases and takes over the admin panel. One small hole became a company-wide breach.</p>' },
        { title: 'Zones, identities, default deny', tag: 'ZERO TRUST', show: ALL, links: [1, 2, 6, 7], state: { ord: 'check', pay: 'check' }, badges: { ord: 'mTLS + policy', pay: 'mTLS + policy', admin: 'MFA proxy only' },
          flows: [{ path: ['web', 'ord', 'cdb'], rate: 1, reply: true }, { path: ['web', 'pay', 'pdb'], rate: 0.8, reply: true }],
          stats: { model: ['segmented zones', 'ok'], reach: '–', radius: '–' },
          html: '<p>Now: the edge, application and data zones are separate. Each service proves its identity with mTLS, and policy says who may call whom. Only Orders can reach the Customer DB; admin access goes through an MFA proxy.</p>' },
        { title: 'The same bug, contained', tag: 'SMALL BLAST RADIUS', show: ALL, links: [0, 1, 2, 6, 7], state: { web: 'bad', ord: 'check', pay: 'check' }, badges: { web: 'compromised', ord: 'checks every call', pay: 'denied', cdb: 'denied', admin: 'denied' },
          flows: [{ path: ['evil', 'web'], kind: 'fail', rate: 1 }, { path: ['web', 'ord'], kind: 'fail', rate: 0.6 }],
          stats: { model: ['segmented zones', 'ok'], reach: ['web server only', 'ok'], radius: ['one machine', 'ok'] },
          html: '<p>The attacker gets the web server again, but it cannot open any database, the admin panel refuses it, and Orders only answers the narrow API the web server is allowed to call, checking the user on every request. The breach stays <b>one machine</b>, and the alerts fire.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 8.4 follow the card number (2D) */
  reg('card-flow', function (host) {
    var HOPS = ['Browser', 'Internet', 'Web shop', 'Orders', 'Database', 'Backups', 'Logs', 'Analytics'];
    var OPT = [
      { id: 'tls', label: 'TLS on every connection' },
      { id: 'rest', label: 'Encrypt storage and backups (KMS)' },
      { id: 'logs', label: 'Scrub logs' },
      { id: 'token', label: 'Tokenise with the payment provider' }
    ];
    var on = {};
    var opts = el('div', { class: 'ww-choices' }), svgBox = el('div'), out = el('div', { class: 'ww-panel' });
    OPT.forEach(function (o) { opts.appendChild(el('button', { type: 'button', class: 'ww-choice', 'aria-pressed': 'false', text: o.label, onclick: function (e) { on[o.id] = !on[o.id]; draw(); } })); });
    host.appendChild(opts); host.appendChild(svgBox); host.appendChild(out);
    function state(h) {
      if (h === 'Browser') return on.token ? ['token', 'Card typed into the provider\'s secure field'] : ['plain', 'Card typed into your form'];
      if (on.token) return ['token', 'Only tok_8f2c… passes through'];
      if (h === 'Internet') return on.tls ? ['enc', 'Encrypted by TLS'] : ['plain', 'Readable on the network'];
      if (h === 'Web shop' || h === 'Orders') return on.tls ? ['use', 'Plain in memory, encrypted between hops'] : ['plain', 'Plain, sent unencrypted inside'];
      if (h === 'Database' || h === 'Backups') return on.rest ? ['enc', 'Encrypted at rest'] : ['plain', 'Plain on disk'];
      if (h === 'Logs') return on.logs ? ['ok', 'Scrubbed: •••• 4242'] : ['plain', 'Full number in debug logs'];
      if (h === 'Analytics') return on.logs ? ['ok', 'No card data'] : ['plain', 'Copied from logs'];
    }
    var COL = { plain: '#d9604f', use: '#e0a13c', enc: '#3fb8a5', token: '#3f9a5a', ok: '#3f9a5a' };
    var LAB = { plain: 'PLAIN', use: 'IN USE', enc: 'ENCRYPTED', token: 'TOKEN ONLY', ok: 'NONE' };
    function draw() {
      opts.querySelectorAll('button').forEach(function (b, i) { var v = !!on[OPT[i].id]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); });
      var W = 860, H = 190, step = (W - 40) / HOPS.length, plain = 0;
      var g = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Where the card number is plain or protected"><rect width="' + W + '" height="' + H + '" rx="16" fill="#f3e2c4"/>';
      g += '<line x1="40" y1="70" x2="' + (W - 40) + '" y2="70" stroke="#b08a62" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>';
      HOPS.forEach(function (h, i) {
        var s = state(h), x = 20 + step * i + step / 2; if (s[0] === 'plain') plain++;
        g += '<circle cx="' + x + '" cy="70" r="26" fill="' + COL[s[0]] + '"/><text x="' + x + '" y="75" text-anchor="middle" style="font-size:16px" fill="#fff">' + (s[0] === 'plain' ? '💳' : s[0] === 'enc' ? '🔒' : s[0] === 'use' ? '⚙' : '✓') + '</text>';
        g += '<text x="' + x + '" y="118" text-anchor="middle" style="font-size:13px;font-weight:800" fill="#3b2a1a">' + h + '</text>';
        g += '<text x="' + x + '" y="138" text-anchor="middle" style="font-size:10.5px;font-weight:800" fill="' + COL[s[0]] + '">' + LAB[s[0]] + '</text>';
      });
      svgBox.innerHTML = g + '</svg>';
      out.innerHTML = '<p><b>' + (plain ? plain + ' of ' + HOPS.length + ' places hold the card in plain text.' : 'No place holds the plain card number at rest or on the wire.') + '</b> ' +
        (on.token ? 'With tokenisation the card never enters your systems: a breach leaks useless tokens, and most of your systems leave the strict card-compliance scope.' :
          plain ? 'Switch protections on one at a time and see which hops they fix. Note that encryption never covers data "in use" inside your app.' : 'Good, but your app still handles the plain number in memory. Tokenisation removes even that.') + '</p>' +
        HOPS.map(function (h) { var s = state(h); return '<span class="aw-pill" style="background:' + COL[s[0]] + ';color:#fff">' + h + ': ' + esc(s[1]) + '</span>'; }).join(' ');
    }
    draw();
  });

  /* -------------------------------------------------- 8.5 compare tenancy models (2D) */
  reg('tenancy-compare', function (host) {
    var MODEL = {
      Silo: { iso: 95, noisy: 5, ops: function (n) { return Math.min(100, 20 + n / 30); }, cost: function (n) { return 180; }, note: 'Each tenant has its own stack or database. Strongest isolation and easy per-tenant region or backup. Cost per tenant stays high, and operations grow with every tenant.' },
      Bridge: { iso: 75, noisy: 30, ops: function (n) { return Math.min(100, 25 + n / 120); }, cost: function (n) { return 25 + 900 / Math.sqrt(n); }, note: 'Shared services, separate schema or database per tenant, or pool for small tenants and silo for big ones. A common middle ground.' },
      Pool: { iso: 45, noisy: 70, ops: function (n) { return 20; }, cost: function (n) { return 4 + 600 / n; }, note: 'Everything shared; every row has a tenant_id. Cheapest and simplest to run. Isolation depends on central enforcement (row-level security), and noisy neighbours need per-tenant quotas.' }
    };
    var model = 'Pool', n = 500;
    var tabs = el('div', { class: 'aw-tabs ww-tabs', role: 'tablist' }), lab = el('div', { class: 'w-note' });
    var slider = el('input', { type: 'range', min: 10, max: 5000, step: 10, value: n, 'aria-label': 'Number of tenants', class: 'dk-range', style: 'width:100%;max-width:520px' });
    var bars = el('div', { class: 'ww-bars' }), note = el('p');
    Object.keys(MODEL).forEach(function (k) { tabs.appendChild(el('button', { type: 'button', class: 'aw-tab', role: 'tab', text: k, onclick: function () { model = k; draw(); } })); });
    slider.addEventListener('input', function () { n = +slider.value; draw(); });
    host.appendChild(tabs); host.appendChild(lab); host.appendChild(slider); host.appendChild(el('div', { class: 'ww-panel' }, [bars, note]));
    function bar(name, v, max, txt, good) {
      var pct = Math.max(3, Math.min(100, v / max * 100));
      return '<div class="ww-bar"><span>' + name + '</span><div><i style="width:' + pct + '%;background:' + (good ? '#3fb8a5' : '#e48a45') + '"></i></div><b>' + txt + '</b></div>';
    }
    function draw() {
      tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.textContent === model); b.setAttribute('aria-selected', b.textContent === model); });
      lab.textContent = 'Tenants: ' + n.toLocaleString('en-GB');
      var m = MODEL[model], c = m.cost(n), o = m.ops(n);
      bars.innerHTML = bar('Isolation', m.iso, 100, m.iso + '/100', true) + bar('Cost per tenant / month', c, 180, '$' + Math.round(c), false) +
        bar('Noisy-neighbour risk', m.noisy, 100, m.noisy + '/100', false) + bar('Operations effort', o, 100, Math.round(o) + '/100', false);
      note.textContent = m.note + ' (Numbers are illustrative.)';
    }
    draw();
  });

  /* -------------------------------------------------- 8.6 a flood hits the shop */
  reg('ddos-story', function (host) {
    var CORE = ['lb', 'app', 'db'];
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: { edge: { label: 'Edge network', x: -2.6, z: 0, w: 3.6, d: 6.4, color: C.sky } },
      nodes: {
        fans: { label: 'real shoppers', kind: 'crowd', x: -8, z: -1.8, scale: 0.55 },
        bots: { label: 'botnet', kind: 'crowd', x: -8, z: 2, scale: 0.75, color: C.red },
        cdn: { label: 'CDN + WAF', kind: 'cloud', x: -3.4, z: -1.2, color: C.sky },
        gw: { label: 'Rate limits', kind: 'lb', x: -1.6, z: 1.8, color: C.violet },
        lb: { label: 'Load balancer', kind: 'lb', x: 2, z: 0, color: C.blue },
        app: { label: 'Shop', x: 5, z: 0, color: C.orange },
        db: { label: 'Database', kind: 'db', x: 8, z: 0, scale: 0.85 }
      },
      links: [['fans', 'lb'], ['bots', 'lb'], ['lb', 'app'], ['app', 'db'], ['fans', 'cdn'], ['bots', 'cdn'], ['cdn', 'gw'], ['gw', 'lb']],
      stats: [{ id: 'att', label: 'Attack traffic reaching the shop', icon: '🌊' }, { id: 'real', label: 'Real shoppers served', icon: '🛒' }, { id: 'bill', label: 'Extra cost', icon: '💸' }],
      steps: [
        { title: 'A normal evening', tag: 'BASELINE', show: ['fans'].concat(CORE), links: [0, 2, 3], zones: [],
          flows: [{ path: ['fans', 'lb', 'app', 'db'], rate: 1, reply: true }],
          stats: { att: '0', real: ['100%', 'ok'], bill: '–' },
          html: '<p>Shoppers reach the load balancer directly, and the shop serves them from its database.</p>' },
        { title: 'The flood arrives', tag: 'NO PROTECTION', show: ['fans', 'bots'].concat(CORE), links: [0, 1, 2, 3], zones: [], state: { lb: 'hot', app: 'down', db: 'hot' }, badges: { bots: '2M requests/s' },
          flows: [{ path: ['bots', 'lb', 'app'], kind: 'fail', rate: 3 }, { path: ['fans', 'lb'], kind: 'fail', rate: 0.8 }],
          stats: { att: ['all of it', 'bad'], real: ['≈ 0%', 'bad'], bill: ['autoscaling explodes', 'bad'] },
          html: '<p>A botnet sends 2 million requests a second, many to the expensive search page. The load balancer, shop and database are overwhelmed; real shoppers get errors. Autoscaling only adds to the bill.</p>' },
        { title: 'An edge network soaks it up', tag: 'CDN + WAF', show: ['fans', 'bots', 'cdn', 'lb', 'app', 'db'], links: [4, 5, 2, 3], zones: ['edge'], state: { cdn: 'work' }, badges: { cdn: '≈ 90% absorbed or blocked' },
          flows: [{ path: ['bots', 'cdn'], kind: 'fail', rate: 3 }, { path: ['fans', 'cdn'], rate: 1, reply: true }],
          stats: { att: ['≈ 10%', 'warn'], real: '≈ 80%', bill: 'lower' },
          html: '<p>DNS points to a <b>CDN with DDoS protection and a WAF</b>; origins only accept traffic from it. Volumetric junk and known attack patterns die at the edge, and cached pages are served without touching the shop.</p>' },
        { title: 'Limits for the rest', tag: 'RATE LIMITS', show: ['fans', 'bots', 'cdn', 'gw'].concat(CORE), links: [4, 5, 6, 7, 2, 3], zones: ['edge'], state: { gw: 'work' }, badges: { gw: '429 to over-limit clients' },
          flows: [{ path: ['bots', 'cdn', 'gw'], kind: 'fail', rate: 1.6 }, { path: ['fans', 'cdn', 'gw', 'lb', 'app', 'db'], rate: 1.1, reply: true }],
          stats: { att: ['≈ 0.5%', 'ok'], real: ['≈ 99%', 'ok'], bill: ['small', 'ok'] },
          html: '<p>Clever bots that look like browsers still get through the WAF. The gateway limits each client, key and account, and answers <code>429</code> cheaply. What reaches the shop is mostly real.</p>' },
        { title: 'A calm core under fire', tag: 'LAYERED', show: ['fans', 'bots', 'cdn', 'gw'].concat(CORE), links: [4, 5, 6, 7, 2, 3], zones: ['edge'],
          flows: [{ path: ['bots', 'cdn'], kind: 'fail', rate: 2.2 }, { path: ['fans', 'cdn', 'gw', 'lb', 'app', 'db'], rate: 1.3, reply: true }],
          stats: { att: ['≈ 0.5%', 'ok'], real: ['≈ 99%', 'ok'], bill: ['small', 'ok'] },
          html: '<p>Each layer removes a different kind of bad traffic, each cheaper than the next. The shop scales a little, sheds low-priority work, and real shoppers barely notice the attack.</p>' }
      ]
    });
  });
})();

/*
 * Software Architecture course, chapter 1 widgets.
 */
(function () {
  'use strict';

  function tabs(host, names, onPick, start) {
    var row = el('div', { class: 'aw-tabs', role: 'tablist' });
    var btns = names.map(function (n, i) {
      return el('button', { type: 'button', class: 'aw-tab', role: 'tab', text: n, onclick: function () { pick(i); } });
    });
    btns.forEach(function (b) { row.appendChild(b); });
    host.appendChild(row);
    function pick(i) {
      btns.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      onPick(i);
    }
    pick(start || 0);
    return pick;
  }
  window.awTabs = tabs;

  /* -------------------------------------------------- 1.1 zoom from landscape to code (3D) */
  reg('arch-zoom-3d', function (host) {
    var LEVELS = [
      { name: 'Landscape', text: '<b>The landscape.</b> All of a company\'s systems: shop, warehouse, accounting, email. Decisions here: which systems exist, who owns them, how they share data.', dist: 30, target: [0, 0, 0] },
      { name: 'System', text: '<b>One system</b> (the shop) with its users and neighbours. Decisions: what the shop is responsible for, which outside systems it relies on.', dist: 15, target: [0, 1, 0] },
      { name: 'Containers', text: '<b>Containers</b>: the web app, the API and the database inside the shop. Decisions: how many deployable parts, how they talk, where data lives.', dist: 10, target: [0, 1.2, 0] },
      { name: 'Components', text: '<b>Components</b> inside the API: orders, payments, catalogue. Decisions: module boundaries and dependency rules.', dist: 6.5, target: [0.9, 1.4, 0] },
      { name: 'Code', text: '<b>Code</b>: classes and functions inside one component. Mostly design, not architecture: cheap to change, local in effect.', dist: 3.8, target: [0.9, 1.6, 0] }
    ];
    var info = el('div', { class: 'aw-panel' });
    var S = window.scene3d ? window.scene3d(host, { height: 360, distance: 30, rotX: 0.62, rotY: -0.5, sway: false, hint: 'Drag to turn' }) : null;
    var groups = [];
    if (S) {
      var T = S.THREE;
      var ground = new T.Mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({ color: 0xe9ecfa }));
      ground.rotation.x = -Math.PI / 2;
      S.root.add(ground);
      // other systems in the landscape
      var others = [[-9, -6, 0x94a3b8, 'Warehouse'], [9, -5, 0x94a3b8, 'Accounting'], [-8, 7, 0x94a3b8, 'Email'], [8, 7, 0x94a3b8, 'Payments (external)']];
      var land = [];
      others.forEach(function (o) {
        var b = S.box(3.4, 2.4 + Math.abs(o[0]) * 0.1, 3, o[2]);
        b.position.set(o[0], 1.3, o[1]);
        land.push(b);
        land.push(S.label(o[3], [o[0], 3.2, o[1]], 'small'));
      });
      [[-9, -6], [9, -5], [-8, 7], [8, 7]].forEach(function (p) { land.push(S.line([[0, 0.1, 0], [p[0], 0.1, p[1]]], 0x9aa3cf)); });
      // the shop building (transparent shell)
      var shell = S.box(5, 3.6, 4, 0x1e3a8a, 0.9);
      shell.position.set(0, 1.8, 0);
      var shopLabel = S.label('Shop system', [0, 4.1, 0], 'accent');
      var person = S.sphere(0.35, 0x0e7490); person.position.set(-4.5, 1.1, 2.5);
      var body = S.box(0.5, 0.8, 0.4, 0x0e7490); body.position.set(-4.5, 0.4, 2.5);
      var custLabel = S.label('Customer', [-4.5, 1.8, 2.5], 'small');
      // containers
      var web = S.box(1.4, 1, 1.2, 0x2563eb); web.position.set(-1.4, 0.6, 0);
      var api = S.box(1.8, 1.6, 1.6, 0x2563eb, 0.55); api.position.set(0.9, 0.9, 0);
      var dbm = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 1.1, 24), new T.MeshStandardMaterial({ color: 0x059669 })); dbm.position.set(0.9, 0.55, -1.9); S.root.add(dbm);
      var cLabels = [S.label('Web app', [-1.4, 1.45, 0.7], 'small'), S.label('API', [0.9, 2.0, 0.9], 'small'), S.label('Database', [0.9, 1.4, -1.9], 'small')];
      // components inside the API
      var comps = [], compLabels = [];
      [['Orders', 0.45, 1.25, 0x7c3aed], ['Payments', 1.35, 1.25, 0x7c3aed], ['Catalogue', 0.9, 0.55, 0x7c3aed]].forEach(function (c) {
        var m = S.box(0.62, 0.42, 0.62, c[3]); m.position.set(c[1], c[2], 0.1); comps.push(m);
        compLabels.push(S.label(c[0], [c[1], c[2] + 0.36, 0.5], 'small'));
      });
      // code lines inside Orders
      var code = [];
      for (var i = 0; i < 6; i++) { var ln = S.box(0.08 + (i % 3) * 0.12, 0.03, 0.02, 0xfacc15); ln.position.set(0.3 + ((i % 3) * 0.12) / 2, 1.38 - i * 0.05, 0.43); code.push(ln); }
      groups = [land, [shell, shopLabel, person, body, custLabel], [web, api, dbm].concat(cLabels), comps.concat(compLabels), code];
    }
    function vis(o, v) { if (o.node) o.node.style.display = v ? '' : 'none'; else o.visible = v; }
    tabs(host, LEVELS.map(function (l) { return l.name; }), function (i) {
      var L = LEVELS[i];
      info.innerHTML = L.text;
      if (!S) return;
      S.setDistance(L.dist);
      S.setTarget(L.target[0], L.target[1], L.target[2]);
      groups[1][0].material.opacity = i >= 2 ? 0.12 : 0.9;
      groups[2][1].material.opacity = i >= 3 ? 0.25 : 0.95;
      groups.forEach(function (g, k) {
        var on = k === 0 ? i <= 1 : k === 1 ? true : k === 2 ? i >= 2 : k === 3 ? i >= 3 : i >= 4;
        g.forEach(function (o) { if (o.node) { o.node.hidden = !on; o.node.style.visibility = on ? 'visible' : 'hidden'; } else o.visible = on; });
      });
    });
    host.insertBefore(host.lastChild, host.firstChild);   // tabs above the scene
    host.appendChild(info);
    if (!S) info.insertAdjacentHTML('beforebegin', '<p class="w-note">(3D is not available in this browser; the descriptions still work.)</p>');
  });

  /* -------------------------------------------------- 1.2 a week in the life */
  reg('architect-week', function (host) {
    var ITEMS = [
      ['Mon', 'Planning with the product owner', 'The new "gift cards" feature touches payments. Does it belong in the payments service or in a new one?', 'Modularity, security'],
      ['Mon', 'Reviewing a pull request', 'A developer reads the orders database directly from the web layer to save time. Accept the shortcut or ask for the service call?', 'Maintainability'],
      ['Tue', 'Incident review', 'Search was down for 40 minutes because one slow dependency had no timeout. Add a rule that every outgoing call has a timeout?', 'Availability, fault tolerance'],
      ['Tue', 'Vendor demo', 'A vendor offers a managed queue service. Is the lock-in worth not running our own?', 'Cost, operability, portability'],
      ['Wed', 'Proof of concept', 'Will the new map library cope with 5,000 moving dots? Two days of code now saves weeks of doubt.', 'Performance'],
      ['Wed', 'Mentoring a new developer', 'Explaining why modules talk through interfaces. If nobody can explain a rule, maybe the rule should go.', 'Maintainability'],
      ['Thu', 'Security review', 'Customer addresses are copied into the analytics system. Is that allowed, and does it need to be?', 'Security, privacy'],
      ['Thu', 'Cost meeting with finance', 'Cloud bills grew 40%. Which parts are over-sized, and what would scaling them down risk?', 'Cost, elasticity'],
      ['Fri', 'Writing a decision record', 'Recording why we chose a modular monolith over microservices for the next two years, and what would change our mind.', 'All of them: the why'],
      ['Fri', 'Updating the fitness functions', 'Adding a build check that fails if any module imports another module\'s database code.', 'Maintainability, governance']
    ];
    var grid = el('div', { class: 'aw-grid' });
    var panel = el('div', { class: 'aw-panel', html: '<p class="w-note">Click an item in the calendar.</p>' });
    var tiles = ITEMS.map(function (it) {
      var t = el('button', { type: 'button', class: 'aw-tile' }, [el('small', { text: it[0] }), el('b', { text: it[1] })]);
      t.addEventListener('click', function () {
        tiles.forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        panel.innerHTML = '<h4>' + esc(it[1]) + '</h4><p><b>The decision inside:</b> ' + esc(it[2]) + '</p><p><span class="aw-pill">At stake: ' + esc(it[3]) + '</span></p>';
      });
      grid.appendChild(t);
      return t;
    });
    host.appendChild(grid);
    host.appendChild(panel);
  });

  /* -------------------------------------------------- 1.2 how much control */
  reg('control-slider', function (host) {
    var vals = { exp: 3, cx: 3, ctl: 3 };
    function slider(key, label, lo, hi) {
      var out = el('b');
      var input = el('input', { type: 'range', min: 1, max: 5, step: 1, value: vals[key], 'aria-label': label, class: 'dk-range' });
      function txt() { out.textContent = [lo, 'low', 'medium', 'high', hi][vals[key] - 1]; }
      input.addEventListener('input', function () { vals[key] = +input.value; txt(); draw(); });
      txt();
      host.appendChild(el('div', { class: 'aw-row' }, [el('span', { text: label }), input, out]));
    }
    slider('exp', 'Team experience', 'very low', 'very high');
    slider('cx', 'Problem complexity', 'very low', 'very high');
    slider('ctl', 'How tightly the architect controls', 'very loose', 'very tight');
    var res = el('div', { class: 'aw-panel' });
    host.appendChild(res);
    function meter(label, v, bad) {
      return el('div', { class: 'aw-row' }, [el('span', { text: label }), el('div', { class: 'aw-meter' }, [el('i', { style: 'width:' + Math.round(v * 100) + '%;background:' + (bad ? (v > 0.6 ? '#ef4444' : v > 0.35 ? '#f59e0b' : '#10b981') : '#4f46e5') })]), el('span', { text: Math.round(v * 100) + '%' })]);
    }
    function draw() {
      var ideal = Math.max(1, Math.min(5, Math.round((6 - vals.exp + vals.cx) / 2)));
      var gap = vals.ctl - ideal;
      res.innerHTML = '';
      var who = gap >= 2 ? 'Control freak' : gap <= -2 ? 'Armchair architect' : gap === 0 ? 'Effective architect' : gap > 0 ? 'A bit too controlling' : 'A bit too hands-off';
      res.appendChild(el('h4', { text: who }));
      res.appendChild(el('p', { text: gap > 0 ? 'The team waits for permission and stops thinking for itself. Decisions pile up on the architect\'s desk.' :
        gap < 0 ? 'The team fills gaps with guesses. Parts of the system follow different rules and the real system drifts from the plan.' :
        'Clear boundaries where they matter, room to decide inside them. For this team and problem, about ' + ['very loose', 'loose', 'medium', 'tight', 'very tight'][ideal - 1] + ' control fits.' }));
      res.appendChild(meter('Bottleneck on the architect', Math.max(0, gap) / 4 + 0.05, true));
      res.appendChild(meter('Drift from the architecture', Math.max(0, -gap) / 4 + 0.05, true));
      res.appendChild(meter('Team autonomy', (6 - vals.ctl) / 5, false));
    }
    draw();
  });

  /* -------------------------------------------------- 1.3 make it measurable */
  reg('qa-builder', function (host) {
    var SETS = {
      '"It must be fast"': {
        source: ['A customer', 'Someone'], stimulus: ['opens the seat map', 'uses the site'], env: ['during the release-day peak (5,000 visitors per minute)', 'sometimes'],
        artifact: ['the booking website', 'the system'], response: ['shows the seat map', 'responds'], measure: ['within 1 second for 95% of requests', 'quickly', 'as fast as possible']
      },
      '"It must never go down"': {
        source: ['A server', 'Something'], stimulus: ['crashes', 'has a problem'], env: ['during normal operation on a weekday', 'at some point'],
        artifact: ['the booking service', 'the system'], response: ['keeps taking bookings using the other servers', 'recovers'], measure: ['with no lost bookings and under 30 seconds of errors', 'eventually', 'without problems']
      },
      '"It must be secure"': {
        source: ['An attacker', 'A bad person'], stimulus: ['tries 1,000 passwords on one account', 'attacks the system'], env: ['at any time', 'sometimes'],
        artifact: ['the login service', 'the system'], response: ['locks the account and alerts staff', 'stops it'], measure: ['after 5 failed attempts, with an alert within 1 minute', 'safely', 'very well']
      }
    };
    var PARTS = [['source', 'Source'], ['stimulus', 'Stimulus'], ['env', 'Environment'], ['artifact', 'Artifact'], ['response', 'Response'], ['measure', 'Response measure']];
    var body = el('div');
    var keys = Object.keys(SETS);
    tabs(host, keys, function (i) { build(SETS[keys[i]]); });
    host.appendChild(body);
    function build(set) {
      body.innerHTML = '';
      var sel = {};
      PARTS.forEach(function (p) {
        var s = el('select', { class: 'w-select', 'aria-label': p[1] });
        set[p[0]].forEach(function (o) { s.appendChild(el('option', { text: o })); });
        s.selectedIndex = set[p[0]].length - 1;
        s.addEventListener('change', show);
        sel[p[0]] = s;
        body.appendChild(el('div', { class: 'aw-row' }, [el('span', { class: 'w-label', text: p[1] }), s, el('span')]));
      });
      var out = el('div', { class: 'aw-panel' });
      body.appendChild(out);
      function show() {
        var v = {};
        PARTS.forEach(function (p) { v[p[0]] = sel[p[0]].value; });
        var vague = PARTS.filter(function (p) { return sel[p[0]].selectedIndex !== 0; }).map(function (p) { return p[1]; });
        out.innerHTML = '<p style="font-size:17px"><i>"When ' + esc(v.source.charAt(0).toLowerCase() + v.source.slice(1)) + ' ' + esc(v.stimulus) + ' ' + esc(v.env) + ', ' + esc(v.artifact) + ' ' + esc(v.response) + ' ' + esc(v.measure) + '."</i></p>' +
          (vague.length ? '<p><span class="aw-pill bad">Not testable yet</span> Vague parts: ' + esc(vague.join(', ')) + '. A tester could not tell whether it passed.</p>'
            : '<p><span class="aw-pill ok">Testable</span> Every part is specific, and the measure is a number you can check.</p>');
      }
      show();
    }
  });

  /* -------------------------------------------------- 1.4 the legend */
  reg('legend-explorer', function (host) {
    var DK = window.DK;
    var GROUPS = [['people', 'People'], ['c4', 'Systems'], ['app', 'Apps and services'], ['edge', 'Edge'], ['data', 'Data'], ['async', 'Async']];
    var grid = el('div', { class: 'aw-grid' });
    var panel = el('div', { class: 'aw-panel' });
    var mini = el('div');
    var tiles = [];
    GROUPS.forEach(function (g) {
      Object.keys(DK.TYPES).filter(function (t) { return DK.TYPES[t].group === g[0]; }).forEach(function (t) {
        var ty = DK.TYPES[t];
        var b = el('button', { type: 'button', class: 'aw-tile', style: 'border-left:8px solid ' + ty.color }, [el('small', { text: g[1] }), el('b', { text: DK.icon(t) + ' ' + ty.label })]);
        b.addEventListener('click', function () { show(t, b); });
        tiles.push(b);
        grid.appendChild(b);
      });
    });
    host.appendChild(grid);
    host.appendChild(panel);
    function show(t, b) {
      tiles.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var ty = DK.TYPES[t];
      panel.innerHTML = '';
      panel.appendChild(el('h4', { text: ty.label }));
      panel.appendChild(el('p', { text: ty.desc }));
      if (DK.SCALED[t]) panel.appendChild(el('p', { class: 'w-note', text: 'Can have replicas: a stacked box means several copies sharing the work.' }));
      if (ty.cap) panel.appendChild(el('p', { class: 'w-note', text: 'In the simulator: one copy handles about ' + ty.cap.toLocaleString('en-US') + ' requests per second, takes about ' + ty.ms + ' ms per request' + (ty.cost ? ', and costs about $' + ty.cost + ' per month.' : '.') }));
      mini.innerHTML = '';
      panel.appendChild(mini);
      var n = { id: 'x', type: t, x: 380, y: 22 };
      if (DK.SCALED[t]) n.props = { replicas: 3 };
      DK.canvas(mini, { design: { nodes: [n], edges: [] }, readOnly: true, height: 100 });
    }
    show('service', tiles.filter(function (x) { return x.textContent.indexOf('Service') !== -1; })[0] || tiles[0]);
  });

  /* -------------------------------------------------- 1.5 one app at three sizes (3D) */
  reg('three-scales-3d', function (host) {
    var DK = window.DK;
    var SIZES = [
      { name: '100 users', rps: 5, max: 80, text: 'One server and one database. Push the traffic past about 50 requests per second and watch it fall over; break the server and everything stops.',
        design: { nodes: [
          { id: 'users', type: 'client', x: 40, y: 150 }, { id: 'web', type: 'service', x: 330, y: 150, label: 'Recipe app' }, { id: 'db', type: 'db', x: 620, y: 150 }
        ], edges: [{ from: 'users', to: 'web' }, { from: 'web', to: 'db' }] } },
      { name: '100,000 users', rps: 120, max: 300, text: 'A load balancer, three app replicas, a cache and a read replica. Break one app server: the others take over. Break the cache: the database suddenly works much harder.',
        design: { nodes: [
          { id: 'users', type: 'client', x: 10, y: 150 }, { id: 'lb', type: 'lb', x: 180, y: 150 },
          { id: 'web', type: 'service', x: 350, y: 150, label: 'Recipe app', props: { replicas: 3 } },
          { id: 'cache', type: 'cache', x: 540, y: 60, props: { hitRate: 0.8, replicas: 1 } },
          { id: 'db', type: 'db', x: 720, y: 150 }, { id: 'rep', type: 'replica', x: 720, y: 270 }
        ], edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'cache' }, { from: 'cache', to: 'db' }, { from: 'db', to: 'rep' }] } },
      { name: '100 million users', rps: 300, max: 600, text: 'Photos come from a CDN near each user, so most never reach your servers. Slow jobs (resizing photos, emails) go through a queue to workers. More replicas everywhere. (Real systems at this size also run in several regions and split data across many databases; the System Design course covers that.)',
        design: { nodes: [
          { id: 'users', type: 'client', x: 10, y: 170 },
          { id: 'cdn', type: 'cdn', x: 170, y: 40, label: 'CDN (photos)', props: { hitRate: 0.95 } },
          { id: 'obj', type: 'objectstore', x: 380, y: 30, label: 'Photo storage' },
          { id: 'lb', type: 'lb', x: 170, y: 220 },
          { id: 'web', type: 'service', x: 350, y: 220, label: 'Recipe app', props: { replicas: 8 } },
          { id: 'cache', type: 'cache', x: 540, y: 130, props: { hitRate: 0.85, replicas: 2 } },
          { id: 'db', type: 'db', x: 730, y: 130, props: { replicas: 1 } },
          { id: 'rep', type: 'replica', x: 730, y: 30, props: { replicas: 2 } },
          { id: 'q', type: 'queue', x: 540, y: 300, label: 'Jobs' },
          { id: 'work', type: 'worker', x: 730, y: 300, props: { replicas: 3 } }
        ], edges: [
          { from: 'users', to: 'cdn' }, { from: 'cdn', to: 'obj' }, { from: 'users', to: 'lb' }, { from: 'lb', to: 'web' },
          { from: 'web', to: 'cache' }, { from: 'cache', to: 'db' }, { from: 'db', to: 'rep' },
          { from: 'web', to: 'q', mode: 'async' }, { from: 'q', to: 'work', mode: 'async' }
        ] } }
    ];
    var note = el('div', { class: 'aw-panel' });
    var labHost = el('div');
    var lab = null;
    tabs(host, SIZES.map(function (s) { return s.name; }), function (i) {
      var s = SIZES[i];
      note.textContent = s.text;
      if (!lab) lab = DK.lab(labHost, { design: s.design, rps: s.rps, rpsMax: 600, height: 380 });
      else { lab.setDesign(s.design); lab.setRps(s.rps); }
    });
    host.appendChild(note);
    host.appendChild(labHost);
  });
})();

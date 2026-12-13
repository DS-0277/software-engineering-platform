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

  /* -------------------------------------------------- 1.1 zoom from landscape to code (step-by-step 3D) */
  reg('arch-zoom-3d', function (host) {
    DK.story(host, {
      height: 360, layout: 'screen',
      nodes: {
        shop: { label: 'Shop system', kind: 'tower', color: 0x60a5fa, x: 0, z: 0 },
        wh: { label: 'Warehouse', kind: 'tower', color: 0x2dd4bf, x: -6, z: -2.4 },
        acc: { label: 'Accounting', kind: 'tower', color: 0xfbbf24, x: 6, z: -2.4 },
        mail: { label: 'Email', kind: 'tower', color: 0xf472b6, x: -6, z: 2.4 },
        pay: { label: 'Payments', sub: 'external', kind: 'tower', color: 0xa78bfa, x: 6, z: 2.4 },
        cust: { label: 'Customers', kind: 'crowd', x: -3.6, z: 0, scale: 0.6 },
        web: { label: 'Web app', kind: 'box', color: 0xfb923c, x: -1.5, z: 0, scale: 0.5 },
        api: { label: 'API', x: 0.2, z: 0, scale: 0.5 },
        db: { label: 'Database', kind: 'db', x: 1.9, z: 0, scale: 0.5 },
        orders: { label: 'Orders', color: 0xf472b6, x: -0.15, z: -0.45, scale: 0.26 },
        payc: { label: 'Payments', color: 0x2dd4bf, x: 0.55, z: -0.45, scale: 0.26 },
        cat: { label: 'Catalogue', color: 0x60a5fa, x: 0.2, z: 0.22, scale: 0.26 },
        f1: { label: 'placeOrder()', kind: 'chip', color: 0xfbbf24, x: -0.55, z: -0.75, scale: 0.4 },
        f2: { label: 'checkStock()', kind: 'chip', color: 0xfbbf24, x: 0.3, z: -0.75, scale: 0.4 },
        f3: { label: 'total()', kind: 'chip', color: 0xfbbf24, x: -0.12, z: -0.2, scale: 0.4 }
      },
      links: [['shop', 'wh'], ['shop', 'acc'], ['shop', 'mail'], ['shop', 'pay'], ['cust', 'shop'], ['cust', 'web'], ['web', 'api'], ['api', 'db'], ['orders', 'payc'], ['orders', 'cat'], ['f1', 'f2'], ['f1', 'f3']],
      stats: [{ id: 'lvl', label: 'Zoom level', icon: '🔍' }, { id: 'see', label: 'What you see', icon: '👁' }, { id: 'dec', label: 'Typical decision', icon: '⚖' }, { id: 'cost', label: 'Cost to change later', icon: '$' }],
      steps: [
        { title: 'The landscape', tag: 'ARCHITECTURE', show: ['shop', 'wh', 'acc', 'mail', 'pay'],
          flows: [{ path: ['shop', 'wh'], kind: 'evt', rate: 0.6 }, { path: ['shop', 'pay'], rate: 0.6, reply: true }, { path: ['shop', 'acc'], kind: 'evt', rate: 0.4 }],
          stats: { lvl: '1 of 5', see: 'all systems', dec: 'which systems exist', cost: ['very high', 'bad'] },
          html: '<p><b>All of a company\'s systems</b>: shop, warehouse, accounting, email, an outside payment provider. Decisions here: which systems exist, who owns them, and how they share data.</p>' },
        { title: 'One system', tag: 'ARCHITECTURE', show: ['shop', 'cust', 'mail', 'pay'], minSpan: 8,
          flows: [{ path: ['cust', 'shop'], rate: 1.4, reply: true }, { path: ['shop', 'pay'], rate: 0.7, reply: true }, { path: ['shop', 'mail'], kind: 'evt', rate: 0.5 }],
          stats: { lvl: '2 of 5', see: 'shop + neighbours', dec: 'what the shop is responsible for', cost: ['high', 'bad'] },
          html: '<p><b>One system</b>, the shop, with its users and the neighbours it relies on. Decisions: what the shop is responsible for, and which outside systems it depends on.</p>' },
        { title: 'Containers', tag: 'ARCHITECTURE', show: ['cust', 'web', 'api', 'db'], minSpan: 5,
          flows: [{ path: ['cust', 'web', 'api', 'db'], rate: 1.4, reply: true }],
          stats: { lvl: '3 of 5', see: 'deployable parts', dec: 'how many parts, how they talk', cost: ['high', 'warn'] },
          html: '<p>Inside the shop: a <b>web app</b>, an <b>API</b> and a <b>database</b>, each deployed and run separately. Decisions: how many deployable parts, how they talk, where data lives.</p>' },
        { title: 'Components', tag: 'ARCHITECTURE', show: ['orders', 'payc', 'cat'], focus: ['orders', 'payc', 'cat'], minSpan: 2.4,
          flows: [{ path: ['orders', 'payc'], rate: 1, reply: true }, { path: ['orders', 'cat'], rate: 1, reply: true }],
          stats: { lvl: '4 of 5', see: 'modules in the API', dec: 'boundaries, dependency rules', cost: ['medium', 'warn'] },
          html: '<p>Inside the API: <b>components</b> such as Orders, Payments and Catalogue. Decisions: module boundaries and which module may depend on which.</p>' },
        { title: 'Code', tag: 'DESIGN', show: ['f1', 'f2', 'f3'], minSpan: 1.4,
          flows: [{ path: ['f1', 'f2'], rate: 1.2, reply: true }, { path: ['f1', 'f3'], rate: 1.2, reply: true }],
          stats: { lvl: '5 of 5', see: 'functions and classes', dec: 'names, algorithms', cost: ['low', 'ok'] },
          html: '<p>Inside Orders: <b>functions and classes</b>. This is mostly design, not architecture: cheap to change and local in effect. Architecture lives mostly in the first three levels.</p>' }
      ]
    });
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

/*
 * Software Architecture course, chapter 9 widgets (documenting and deciding).
 * 3D scenes use DK.story in the warm, colourful style; 2D widgets use the warm .ww-* styles.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 9.1 zoom into Lunchbox, level by level */
  reg('c4-story', function (host) {
    var CONT = ['cust', 'staff', 'web', 'kit', 'api', 'db', 'q', 'pay', 'msg'];
    DK.story(host, {
      layout: 'screen', height: 390,
      zones: {
        sysz: { label: 'Lunchbox ordering', x: -0.1, z: -0.4, w: 11, d: 9.8, color: C.amber },
        apiz: { label: 'Ordering API (one container)', x: -0.2, z: -0.5, w: 10, d: 9.4, color: C.orange },
        codez: { label: 'Checkout component', x: 0, z: 0.3, w: 7, d: 6.4, color: C.violet }
      },
      nodes: {
        cust: { label: 'Customers', kind: 'crowd', x: -8.4, z: -2, scale: 0.5 },
        staff: { label: 'Restaurant staff', kind: 'crowd', x: -8.4, z: 2.6, scale: 0.4, color: C.teal },
        sys: { label: 'Lunchbox ordering', sub: 'software system', kind: 'tower', x: 0, z: 0, color: C.orange, scale: 0.9 },
        web: { label: 'Customer web app', kind: 'box', x: -4, z: -2, color: C.blue },
        kit: { label: 'Kitchen tablet app', kind: 'box', x: -4, z: 2.6, color: C.teal },
        api: { label: 'Ordering API', x: 0, z: 0, color: C.orange },
        db: { label: 'Orders DB', kind: 'db', x: 3.8, z: -2.4, scale: 0.85 },
        q: { label: 'Notifications', kind: 'queue', x: 3.8, z: 2.6 },
        pay: { label: 'Card payments', sub: 'external', kind: 'box', x: 8, z: -2.4, color: C.slate },
        msg: { label: 'Email + SMS', sub: 'external', kind: 'cloud', x: 8, z: 2.6, color: C.sky },
        cMenu: { label: 'Menu', kind: 'box', x: -3.4, z: -2, color: C.green, scale: 0.7 },
        cBasket: { label: 'Basket', kind: 'box', x: -3.4, z: 2.2, color: C.blue, scale: 0.7 },
        cCheck: { label: 'Checkout', kind: 'box', x: 0, z: 0.2, color: C.orange, scale: 0.7 },
        cPay: { label: 'Payment adapter', kind: 'box', x: 3.4, z: 2.2, color: C.pink, scale: 0.7 },
        k1: { label: 'CheckoutController', kind: 'chip', x: -2.2, z: -1, color: C.amber, scale: 2 },
        k2: { label: 'PriceCalculator', kind: 'chip', x: 2.2, z: -1, color: C.green, scale: 2 },
        k3: { label: 'OrderRepository', kind: 'chip', x: 0, z: 2.2, color: C.sky, scale: 2 }
      },
      links: [
        ['cust', 'sys'], ['staff', 'sys'], ['sys', 'pay'], ['sys', 'msg', 'async'],
        ['cust', 'web'], ['staff', 'kit'], ['web', 'api'], ['kit', 'api'], ['api', 'db'], ['api', 'q', 'async'], ['api', 'pay'], ['q', 'msg', 'async'],
        ['web', 'cBasket'], ['web', 'cCheck'], ['cBasket', 'cMenu'], ['cCheck', 'cBasket'], ['cCheck', 'cPay'], ['cPay', 'pay'], ['cMenu', 'db'], ['cCheck', 'db'],
        ['k1', 'k2'], ['k1', 'k3']
      ],
      stats: [{ id: 'lvl', label: 'Zoom level', icon: '🔍' }, { id: 'who', label: 'Who reads it', icon: '👀' }, { id: 'boxes', label: 'Boxes on the map', icon: '▦' }],
      steps: [
        { title: 'Level 1: the system in its world', tag: 'CONTEXT', show: ['cust', 'staff', 'sys', 'pay', 'msg'], links: [0, 1, 2, 3], zones: [],
          at: { cust: [-6, -2], staff: [-6, 2.6], pay: [6, -2.4], msg: [6, 2.6] },
          badges: { sys: 'one box', pay: 'someone else runs it', msg: 'someone else runs it' },
          flows: [{ path: ['cust', 'sys', 'pay'], rate: 1, reply: true }, { path: ['sys', 'msg'], kind: 'evt', rate: 0.6 }],
          stats: { lvl: '1 · System context', who: 'Everyone', boxes: '5' },
          html: '<p>Lunchbox is <b>one box</b>. Around it: the people who use it (customers, restaurant staff) and the systems it depends on but does not run (card payments, email and SMS). No technology, no internals. A manager, a lawyer or a new hire can read this.</p>' },
        { title: 'Level 2: open the box', tag: 'CONTAINERS', show: CONT, links: [4, 5, 6, 7, 8, 9, 10, 11], zones: ['sysz'], state: { web: 'new', kit: 'new', api: 'new', db: 'new', q: 'new' },
          badges: { web: 'React', kit: 'Android', api: 'Python · FastAPI', db: 'PostgreSQL', q: 'managed queue' },
          stats: { lvl: '2 · Containers', who: 'Developers, ops, architects', boxes: '9' },
          html: '<p>Inside the Lunchbox boundary are five <b>containers</b>: things that run or store data on their own. Each gets a name, its technology and a job. The people and external systems stay, so the reader keeps their bearings.</p>' },
        { title: 'Arrows say what and how', tag: 'LABELS', show: CONT, links: [4, 5, 6, 7, 8, 9, 10, 11], zones: ['sysz'],
          badges: { web: 'orders via JSON/HTTPS', kit: 'gets new orders', api: 'prices, saves, charges', db: 'reads + writes orders', q: 'async: send later' },
          flows: [{ path: ['cust', 'web', 'api', 'db'], rate: 1, reply: true }, { path: ['api', 'pay'], rate: 0.6, reply: true }, { path: ['api', 'q', 'msg'], kind: 'evt', rate: 0.6 }, { path: ['kit', 'api'], rate: 0.4, reply: true }],
          stats: { lvl: '2 · Containers', who: 'Developers, ops, architects', boxes: '9' },
          html: '<p>Every arrow has one direction and a label: what it carries and how. The dashed ones are asynchronous: the API does not wait for notifications to be delivered. Without labels, readers fill the gaps with guesses.</p>' },
        { title: 'Level 3: inside one container', tag: 'COMPONENTS', show: ['web', 'cMenu', 'cBasket', 'cCheck', 'cPay', 'db', 'pay'], links: [12, 13, 14, 15, 16, 17, 18, 19], zones: ['apiz'],
          at: { web: [-8, 0], db: [7.4, -2.4], pay: [7.4, 2.4] },
          badges: { cCheck: 'places the order', cPay: 'wraps the card provider', cMenu: 'today\'s prices' },
          flows: [{ path: ['web', 'cBasket', 'cMenu', 'db'], rate: 0.8, reply: true }, { path: ['web', 'cCheck', 'cPay', 'pay'], rate: 0.8, reply: true }],
          stats: { lvl: '3 · Components', who: 'Developers of the API', boxes: '7' },
          html: '<p>Zoom into the Ordering API only. Its main <b>components</b> are Menu, Basket, Checkout and a Payment adapter. Draw this level only for containers complex enough to need it; the notification worker does not.</p>' },
        { title: 'Level 4: code, usually left to tools', tag: 'CODE', show: ['k1', 'k2', 'k3'], links: [20, 21], zones: ['codez'],
          badges: { k1: 'handles the request', k2: 'adds up the price', k3: 'saves the order' },
          stats: { lvl: '4 · Code', who: 'The developer working on it', boxes: 'many (let the IDE draw them)' },
          html: '<p>Inside Checkout are classes and functions. This level changes every day, so most teams let tools generate it on demand instead of drawing it. Context and container diagrams, kept up to date, are where the value is.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.2 one system, five views (2D) */
  reg('view-switcher', function (host) {
    function box(x, y, w, h, label, col, sub) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="' + col + '"/>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + (sub ? -2 : 5)) + '" text-anchor="middle" style="font-size:14px;font-weight:800" fill="#fff">' + label + '</text>' +
        (sub ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 15) + '" text-anchor="middle" style="font-size:11px;font-weight:700" fill="#fff" opacity=".9">' + sub + '</text>' : '');
    }
    function arrow(x1, y1, x2, y2, dash, label) {
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (dash ? '#c0507a' : '#8a6d4b') + '" stroke-width="2.5" marker-end="url(#vsArr)"' + (dash ? ' stroke-dasharray="7 5"' : '') + '/>' +
        (label ? '<text x="' + ((x1 + x2) / 2) + '" y="' + ((y1 + y2) / 2 - 6) + '" text-anchor="middle" style="font-size:11px;font-weight:700" fill="#6b4423">' + label + '</text>' : '');
    }
    function frame(inner, h) {
      return '<svg class="aw-svg" viewBox="0 0 860 ' + h + '" role="img"><defs><marker id="vsArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8a6d4b"/></marker></defs><rect width="860" height="' + h + '" rx="16" fill="#f3e2c4"/>' + inner + '</svg>';
    }
    function txt(x, y, s, size, col, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 12) + 'px;font-weight:800" fill="' + (col || '#6b4423') + '">' + s + '</text>'; }
    var VIEWS = {
      Logical: {
        who: 'Everyone who needs to understand what the system does: product, new developers, architects.',
        q: 'What are the main parts, and what is each responsible for?',
        svg: function () {
          return frame(box(40, 40, 150, 56, 'Menu', '#3f9a5a', 'dishes, prices') + box(40, 200, 150, 56, 'Restaurants', '#3fb8a5', 'opening hours') +
            box(290, 120, 150, 56, 'Basket', '#6f9fd8', 'items, totals') + box(520, 40, 150, 56, 'Checkout', '#e48a45', 'places orders') +
            box(520, 200, 150, 56, 'Notifications', '#d86a8c', 'emails, SMS') + box(720, 120, 120, 56, 'Payments', '#a98bd6', 'charges') +
            arrow(290, 140, 192, 80) + arrow(290, 160, 192, 220) + arrow(440, 140, 518, 80) + arrow(670, 75, 718, 130) + arrow(595, 98, 595, 198, true), 290);
        }
      },
      Development: {
        who: 'Developers and team leads: where code lives and who owns it.',
        q: 'Which repository, package and team own each part?',
        svg: function () {
          var g = '', repos = [
            { x: 30, name: 'lunchbox-web', team: 'Web team', col: '#6f9fd8', pk: ['pages/', 'basket-ui/', 'checkout-ui/'] },
            { x: 310, name: 'ordering-api', team: 'Ordering team', col: '#e48a45', pk: ['menu/', 'basket/', 'checkout/', 'payments/'] },
            { x: 590, name: 'notifier', team: 'Platform team', col: '#d86a8c', pk: ['worker/', 'templates/'] }
          ];
          repos.forEach(function (r) {
            g += '<rect x="' + r.x + '" y="30" width="240" height="250" rx="14" fill="#f8ead2" stroke="' + r.col + '" stroke-width="3"/>';
            g += '<rect x="' + r.x + '" y="30" width="240" height="44" rx="14" fill="' + r.col + '"/>' + txt(r.x + 14, 58, '📁 ' + r.name, 15, '#fff');
            r.pk.forEach(function (p, i) { g += '<rect x="' + (r.x + 18) + '" y="' + (90 + i * 40) + '" width="204" height="30" rx="8" fill="#efdcbc"/>' + txt(r.x + 30, 110 + i * 40, p, 13, '#3b2a1a'); });
            g += '<rect x="' + (r.x + 18) + '" y="246" width="204" height="24" rx="12" fill="' + r.col + '" opacity=".25"/>' + txt(r.x + 120, 263, 'owner: ' + r.team, 12, '#3b2a1a', 'middle');
          });
          return frame(g, 300);
        }
      },
      Process: {
        who: 'Developers debugging behaviour, performance and failure handling.',
        q: 'What happens, in what order, when the card provider times out?',
        svg: function () {
          var P = [['Customer', 80], ['Web app', 260], ['Ordering API', 450], ['Card provider', 640], ['Queue', 800]], g = '';
          P.forEach(function (p) { g += '<rect x="' + (p[1] - 62) + '" y="16" width="124" height="34" rx="10" fill="#c8611f"/>' + txt(p[1], 38, p[0], 13, '#fff', 'middle') + '<line x1="' + p[1] + '" y1="50" x2="' + p[1] + '" y2="380" stroke="#b08a62" stroke-width="2" stroke-dasharray="4 5"/>'; });
          var M = [[80, 260, 'Place order', 0], [260, 450, 'POST /orders', 0], [450, 450, 'save: payment pending', 2], [450, 640, 'charge (2 s timeout)', 0], [640, 450, '⏱ timeout!', 3], [450, 640, 'retry, same idempotency key', 0], [640, 450, 'charged ✓', 1], [450, 800, 'OrderPlaced', 4], [450, 260, '201 Created', 1]];
          M.forEach(function (m, i) {
            var y = 76 + i * 34;
            if (m[3] === 2) { g += '<rect x="' + (m[0] + 6) + '" y="' + (y - 13) + '" width="16" height="22" fill="#e48a45"/>' + txt(m[0] + 28, y + 3, m[2], 12, '#8a4b14'); return; }
            var col = m[3] === 3 ? '#c2453a' : m[3] === 4 ? '#c0507a' : m[3] === 1 ? '#3f9a5a' : '#6b4423';
            g += '<line x1="' + m[0] + '" y1="' + y + '" x2="' + (m[1] + (m[1] > m[0] ? -4 : 4)) + '" y2="' + y + '" stroke="' + col + '" stroke-width="2.5" marker-end="url(#vsArr)"' + (m[3] === 1 || m[3] === 4 ? ' stroke-dasharray="7 5"' : '') + '/>';
            g += txt((m[0] + m[1]) / 2, y - 6, (i + 1) + '. ' + m[2], 12, col, 'middle');
          });
          return frame(g, 390);
        }
      },
      Physical: {
        who: 'Operations and on-call engineers; anyone planning for failures and cost.',
        q: 'What runs where, and what keeps working if a zone fails?',
        svg: function () {
          var g = '<rect x="20" y="20" width="820" height="300" rx="16" fill="none" stroke="#c8611f" stroke-width="3" stroke-dasharray="10 6"/>' + txt(34, 42, 'REGION eu-west', 13, '#c8611f');
          [['Zone A', 150], ['Zone B', 470]].forEach(function (z) { g += '<rect x="' + z[1] + '" y="60" width="300" height="240" rx="14" fill="#f8ead2" stroke="#d6b585" stroke-width="2"/>' + txt(z[1] + 12, 80, z[0], 12, '#8a6d4b'); });
          g += box(36, 140, 96, 70, 'LB', '#6f9fd8', 'load balancer');
          g += box(170, 96, 120, 44, 'API ×2', '#e48a45') + box(490, 96, 120, 44, 'API ×1', '#e48a45');
          g += box(170, 170, 120, 54, 'DB primary', '#3fb8a5') + box(490, 170, 120, 54, 'DB standby', '#3fb8a5', 'auto failover');
          g += box(296, 240, 140, 46, 'Queue', '#d86a8c', 'managed, multi-zone') + box(640, 96, 120, 44, 'Notifier', '#a98bd6');
          g += arrow(132, 160, 168, 118) + arrow(132, 185, 488, 118) + arrow(292, 197, 488, 197, true, 'replication');
          return frame(g, 340);
        }
      },
      Scenarios: {
        who: 'Everyone: the scenario proves the four views fit together.',
        q: 'Does "place a lunch order at peak" work in every view?',
        svg: function () {
          var R = [['Logical', 'Basket → Checkout → Payments → Notifications', '#3f9a5a'], ['Development', 'Touches web + ordering-api; two teams must agree the API', '#6f9fd8'],
            ['Process', 'Payment timeout handled with retry + idempotency key', '#e48a45'], ['Physical', '3 API copies across 2 zones carry 2,000 orders/min', '#a98bd6']], g = txt(30, 40, '🍱 Scenario: 2,000 customers a minute place lunch orders on Friday', 16, '#3b2a1a');
          R.forEach(function (r, i) {
            var y = 66 + i * 62;
            g += '<rect x="30" y="' + y + '" width="800" height="50" rx="12" fill="#f8ead2" stroke="' + r[2] + '" stroke-width="2.5"/><rect x="30" y="' + y + '" width="150" height="50" rx="12" fill="' + r[2] + '"/>';
            g += txt(105, y + 30, r[0], 14, '#fff', 'middle') + txt(196, y + 30, r[1], 14, '#3b2a1a') + txt(808, y + 31, '✓', 18, '#3f9a5a', 'end');
          });
          return frame(g, 320);
        }
      }
    };
    var cur = 'Logical';
    var tabs = el('div', { class: 'aw-tabs ww-tabs', role: 'tablist' }), svgBox = el('div'), info = el('div', { class: 'ww-stats' });
    Object.keys(VIEWS).forEach(function (k) { tabs.appendChild(el('button', { type: 'button', class: 'aw-tab', role: 'tab', text: k === 'Scenarios' ? '+1 Scenarios' : k, onclick: function () { cur = k; draw(); } })); });
    host.appendChild(tabs); host.appendChild(info); host.appendChild(svgBox);
    function draw() {
      tabs.querySelectorAll('button').forEach(function (b, i) { var on = Object.keys(VIEWS)[i] === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      var v = VIEWS[cur];
      info.innerHTML = '<span><small>Who reads it</small>' + esc(v.who) + '</span><span><small>Question it answers</small>' + esc(v.q) + '</span>';
      svgBox.innerHTML = v.svg();
    }
    draw();
  });

  /* -------------------------------------------------- 9.3 the decision log over four years */
  reg('adr-log', function (host) {
    var Y23 = ['a1', 'a2', 'a3'], ALL = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'dev'];
    DK.story(host, {
      layout: 'screen', height: 390,
      zones: {
        y23: { label: '2023', x: -7, z: -1.3, w: 3.6, d: 10.8, color: C.amber },
        y24: { label: '2024', x: -2.4, z: -1.3, w: 3.6, d: 10.8, color: C.orange },
        y25: { label: '2025', x: 2.2, z: -1.3, w: 3.6, d: 10.8, color: C.pink },
        y26: { label: '2026', x: 6.8, z: -1.3, w: 3.6, d: 10.8, color: C.violet }
      },
      nodes: {
        a1: { label: 'ADR-001', sub: 'Start as a monolith', kind: 'box', x: -7, z: -2.8, color: C.blue, scale: 0.8 },
        a2: { label: 'ADR-002', sub: 'One PostgreSQL database', kind: 'box', x: -7, z: 0, color: C.teal, scale: 0.8 },
        a3: { label: 'ADR-003', sub: 'Call SMS + email inline', kind: 'box', x: -7, z: 2.8, color: C.amber, scale: 0.8 },
        a4: { label: 'ADR-004', sub: 'Queue for notifications', kind: 'box', x: -2.4, z: 2.8, color: C.pink, scale: 0.8 },
        a5: { label: 'ADR-005', sub: 'Split out Payments', kind: 'box', x: 2.2, z: -2.8, color: C.violet, scale: 0.8 },
        a6: { label: 'ADR-006', sub: 'Search index for menus', kind: 'box', x: 2.2, z: 0, color: C.green, scale: 0.8 },
        a7: { label: 'ADR-007', sub: 'Event stream for orders', kind: 'box', x: 6.8, z: -1.2, color: C.sky, scale: 0.8 },
        dev: { label: 'New developer', kind: 'crowd', x: 6.8, z: 2.6, scale: 0.35, color: C.orange }
      },
      links: [['a4', 'a3', 'async'], ['a5', 'a1', 'async'], ['a6', 'a2', 'async'], ['a7', 'a4', 'async'], ['dev', 'a4'], ['a4', 'a3']],
      stats: [{ id: 'acc', label: 'Accepted', icon: '✅' }, { id: 'sup', label: 'Superseded', icon: '↩' }, { id: 'prop', label: 'Proposed', icon: '📝' }],
      steps: [
        { title: 'Year one: three early decisions', tag: '2023', show: Y23, links: [], zones: ['y23'], state: { a1: 'pass', a2: 'pass', a3: 'pass' },
          badges: { a1: 'accepted', a2: 'accepted', a3: 'accepted' },
          stats: { acc: '3', sup: '0', prop: '0' },
          html: '<p>A small team starts Lunchbox. Three records, each a page long: start as a <b>monolith</b>, use <b>one PostgreSQL</b> database, and call the SMS and email providers <b>inline</b> during checkout. Each lists the options it rejected and the costs it accepts.</p>' },
        { title: 'An outage, and a new proposal', tag: '2024', show: Y23.concat(['a4']), links: [0], zones: ['y23', 'y24'], state: { a3: 'hot', a4: 'new' },
          badges: { a3: 'SMS outage broke checkout', a4: 'proposed', a1: '', a2: '' },
          stats: { acc: '3', sup: '0', prop: ['1', 'warn'] },
          html: '<p>The SMS provider goes down for an hour and checkouts fail with it. ADR-003\'s consequences had warned about this. The team proposes <b>ADR-004: a queue for notifications</b>, which would supersede ADR-003.</p>' },
        { title: 'Supersede, never rewrite', tag: '2024', show: Y23.concat(['a4']), links: [0], zones: ['y23', 'y24'], state: { a3: 'down', a4: 'pass' },
          badges: { a3: 'superseded by 004', a4: 'accepted', a1: '', a2: '' },
          stats: { acc: ['3', 'ok'], sup: '1', prop: '0' },
          html: '<p>ADR-004 is accepted. ADR-003 is <b>not edited or deleted</b>: its status changes to "superseded by ADR-004", and its text stays exactly as written, explaining why inline calls made sense at the time.</p>' },
        { title: 'Growth changes old decisions', tag: '2025', show: ALL.slice(0, 6), links: [0, 1, 2], zones: ['y23', 'y24', 'y25'], state: { a3: 'down', a1: 'check', a2: 'check', a5: 'pass', a6: 'pass' },
          badges: { a3: 'superseded', a1: 'partly superseded by 005', a2: 'amended by 006', a5: 'accepted', a6: 'accepted', a4: '' },
          stats: { acc: ['5', 'ok'], sup: '1 + 2 partly', prop: '0' },
          html: '<p>Payments moves into its own service for card-compliance reasons (<b>ADR-005</b>), and menu search gets its own index (<b>ADR-006</b>). Each new record links back to the one it changes, so the log reads like a story.</p>' },
        { title: '"Why do we have a queue?"', tag: '2026', show: ALL, links: [0, 1, 2, 3, 4, 5], zones: ['y23', 'y24', 'y25', 'y26'], state: { a3: 'down', a7: 'new', dev: 'check' },
          badges: { dev: 'reads the log', a7: 'proposed: would supersede 004', a4: 'the answer', a3: 'the history', a1: '', a2: '' },
          flows: [{ path: ['dev', 'a4', 'a3'], kind: 'evt', rate: 0.9 }],
          stats: { acc: '5', sup: '1 + 2 partly', prop: ['1', 'warn'] },
          html: '<p>A new developer wonders why notifications go through a queue, and is about to propose an event stream. Two records answer them in five minutes: ADR-004 and the outage behind ADR-003. Their proposal, <b>ADR-007</b>, now starts from what the team already learned.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 9.4 an annotated design doc (2D) */
  reg('design-doc', function (host) {
    var PARTS = [
      { h: 'Group orders for offices', meta: 'Authors: Mia, Tom · Status: in review · Reviewers: Ordering, Payments, Mobile · Decider: Sam · Comments by 14 May', good: 'Status, named reviewers, one decider and a deadline. Everyone knows how the review ends.', bad: 'No decider: the review drifts on for weeks.' },
      { h: '1. Problem', body: 'Office workers order lunch separately from the same restaurant: 6 deliveries, 6 fees. 31% of weekday orders go to office addresses.', good: 'A real problem with a number, before any solution.', bad: 'Starting with "We will build a group-order service" before saying why.' },
      { h: '2. Goals', body: 'Up to 20 people add items to one shared basket. Basket updates reach everyone within 1 s. One delivery, one fee.', good: 'Measurable goals that the design can be checked against.', bad: '"Group orders should be fast and easy." Nothing to test.' },
      { h: '3. Non-goals', body: 'Splitting the bill (one person pays). Recurring group orders. Groups across restaurants.', good: 'Reasonable things deliberately left out. They stop scope creep in review.', bad: 'Leaving it empty, then arguing about bill-splitting for two weeks.' },
      { h: '4. Proposed design', body: '[container diagram] New GroupBasket component in the Ordering API. Members join with a link. Updates pushed with server-sent events. Checkout unchanged: the owner pays.', good: 'A diagram at the right zoom level, the key flow, and reuse of what exists.', bad: 'Only a diagram with unlabelled arrows, or only prose.' },
      { h: '5. Alternatives', body: 'A: separate Group service (more isolation, a new deployable, two teams). B: polling every 3 s (simpler, 20× more requests). C: WebSockets (two-way, but harder through our gateway).', good: 'Real options with honest reasons they lost.', bad: 'Straw men nobody would choose, so the review cannot test the decision.' },
      { h: '6. Security, cost, rollout', body: 'Join links expire in 2 h and only add items. +4% API load at peak. Feature flag for 3 offices, then one city. Rollback: flag off; baskets stay readable.', good: 'Cross-cutting concerns and a way back if it goes wrong.', bad: 'Forgetting migration and rollback until launch week.' },
      { h: '7. Risks and open questions', body: 'Do restaurants cap order size? Will SSE survive office proxies? (Test with 3 pilot offices.)', good: 'Unknowns named, with how each will be answered.', bad: 'Pretending everything is known.' }
    ];
    var pick = 0;
    var wrap = el('div', { style: 'display:grid;grid-template-columns:minmax(0,1.5fr) minmax(220px,1fr);gap:12px' });
    var doc = el('div', { class: 'ww-panel', style: 'margin-top:0;background:#fbf3e4;box-shadow:0 3px 0 #dfc39a' }), note = el('div', { class: 'ww-panel', style: 'margin-top:0;align-self:start' });
    wrap.appendChild(doc); wrap.appendChild(note); host.appendChild(wrap);
    function draw() {
      doc.innerHTML = '';
      PARTS.forEach(function (p, i) {
        var b = el('button', { type: 'button', 'aria-pressed': i === pick ? 'true' : 'false', style: 'display:block;width:100%;text-align:left;border:2px solid ' + (i === pick ? '#c8611f' : 'transparent') + ';background:' + (i === pick ? '#f6dfbd' : 'transparent') + ';border-radius:10px;padding:6px 10px;margin:2px 0;cursor:pointer;font:inherit;color:#3b2a1a',
          onclick: function () { pick = i; draw(); } });
        b.innerHTML = (i === 0 ? '<b style="font-size:18px">' + esc(p.h) + '</b><br><small style="color:#7c5a33">' + esc(p.meta) + '</small>' : '<b>' + esc(p.h) + '</b><br><span style="font-size:13.5px">' + esc(p.body) + '</span>');
        doc.appendChild(b);
      });
      var p = PARTS[pick];
      note.innerHTML = '<h4 style="margin:0 0 8px">' + esc(p.h) + '</h4><p style="margin:0 0 8px"><span class="aw-pill ok">Why it works</span><br>' + esc(p.good) + '</p><p style="margin:0"><span class="aw-pill bad">Common mistake</span><br>' + esc(p.bad) + '</p>';
    }
    draw();
    var mq = function () { wrap.style.gridTemplateColumns = host.clientWidth < 600 ? '1fr' : 'minmax(0,1.5fr) minmax(220px,1fr)'; };
    mq(); window.addEventListener('resize', mq);
  });

  /* -------------------------------------------------- 9.5 build a utility tree (2D) */
  reg('utility-tree', function (host) {
    var ATTR = [['Performance', '#e48a45'], ['Availability', '#3fb8a5'], ['Modifiability', '#a98bd6'], ['Security', '#d9604f']];
    var SC = [
      { t: 'Friday peak: 2,000 orders/min, checkout p99 < 800 ms', a: 'Performance', i: 'H', d: 'H' },
      { t: 'A database node fails at lunch: orders resume within 30 s', a: 'Availability', i: 'H', d: 'H' },
      { t: 'Add a new payment method in under 2 weeks', a: 'Modifiability', i: 'M', d: 'M' },
      { t: 'Change the email template wording in a day', a: 'Modifiability', i: 'L', d: 'L' },
      { t: 'A stolen staff password cannot read customer cards', a: 'Security', i: 'H', d: 'M' },
      { t: 'Menu page loads in < 1 s on 4G', a: 'Performance', i: 'M', d: 'L' },
      { t: 'The card provider is down: orders queue, nothing is lost', a: 'Availability', i: 'H', d: 'M' }
    ];
    var place = {}, imp = {}, dif = {}, sel = null, checked = false;
    var pool = el('div', { class: 'ww-choices', style: 'margin-bottom:8px' });
    var root = el('div', { style: 'text-align:center;margin:4px 0 6px' }, [el('span', { class: 'aw-pill', style: 'background:#c8611f;color:#fff;font-size:14px', text: '🌳 Utility: what makes Lunchbox good?' })]);
    var cols = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px' });
    var row = el('div', { class: 'w-row' }), out = el('div', { class: 'ww-panel' });
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Check placement', onclick: function () { checked = true; draw(); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Fill in a model answer', onclick: function () { SC.forEach(function (s, k) { place[k] = s.a; imp[k] = s.i; dif[k] = s.d; }); checked = true; sel = null; draw(); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reset', onclick: function () { place = {}; imp = {}; dif = {}; sel = null; checked = false; draw(); } }));
    host.appendChild(el('p', { class: 'w-note', text: 'Click (or drag) a scenario, then click a branch to place it. Click I and D on a placed scenario to rate importance and difficulty: L, M, H.' }));
    host.appendChild(pool); host.appendChild(root); host.appendChild(cols); host.appendChild(row); host.appendChild(out);
    var NEXT = { L: 'M', M: 'H', H: 'L' };
    function draw() {
      pool.innerHTML = '';
      SC.forEach(function (s, k) {
        if (place[k]) return;
        var b = el('button', { type: 'button', class: 'ww-choice' + (sel === k ? ' on' : ''), draggable: 'true', text: s.t, onclick: function () { sel = sel === k ? null : k; draw(); } });
        b.addEventListener('dragstart', function (e) { sel = k; e.dataTransfer.setData('text/plain', String(k)); });
        pool.appendChild(b);
      });
      if (!pool.children.length) pool.appendChild(el('span', { class: 'w-note', text: 'All scenarios placed.' }));
      cols.innerHTML = '';
      ATTR.forEach(function (A) {
        var c = el('div', { class: 'ww-panel', role: 'button', tabindex: '0', 'aria-label': 'Place on ' + A[0], style: 'margin-top:0;border-top:5px solid ' + A[1] + ';min-height:120px;cursor:' + (sel != null ? 'copy' : 'default') });
        c.appendChild(el('b', { text: A[0], style: 'color:' + A[1] }));
        var drop = function () { if (sel == null) return; place[sel] = A[0]; imp[sel] = imp[sel] || 'M'; dif[sel] = dif[sel] || 'M'; sel = null; draw(); };
        c.addEventListener('click', function (e) { if (e.target === c || e.target.tagName === 'B') drop(); });
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter') drop(); });
        c.addEventListener('dragover', function (e) { e.preventDefault(); });
        c.addEventListener('drop', function (e) { e.preventDefault(); sel = +e.dataTransfer.getData('text/plain'); drop(); });
        SC.forEach(function (s, k) {
          if (place[k] !== A[0]) return;
          var top = imp[k] === 'H' && dif[k] === 'H', wrong = checked && s.a !== A[0];
          var card = el('div', { style: 'margin-top:6px;padding:6px 8px;border-radius:10px;font-size:13px;background:' + (top ? '#f6c79a' : '#fbf0dc') + ';border:1.5px solid ' + (wrong ? '#c2453a' : top ? '#c8611f' : '#dfc39a') });
          card.appendChild(el('div', { text: s.t }));
          var r = el('div', { style: 'margin-top:4px;display:flex;gap:4px;align-items:center;flex-wrap:wrap' });
          [['I', imp], ['D', dif]].forEach(function (p) {
            r.appendChild(el('button', { type: 'button', class: 'btn small', 'aria-label': (p[0] === 'I' ? 'Importance ' : 'Difficulty ') + p[1][k], text: p[0] + ': ' + p[1][k], onclick: function () { p[1][k] = NEXT[p[1][k]]; draw(); } }));
          });
          r.appendChild(el('button', { type: 'button', class: 'btn small', 'aria-label': 'Move back', text: '↩', onclick: function () { delete place[k]; draw(); } }));
          if (wrong) r.appendChild(el('span', { class: 'aw-pill bad', text: 'Better under ' + s.a }));
          card.appendChild(r); c.appendChild(card);
        });
        cols.appendChild(c);
      });
      var hh = SC.map(function (s, k) { return k; }).filter(function (k) { return place[k] && imp[k] === 'H' && dif[k] === 'H'; });
      var n = Object.keys(place).length;
      out.innerHTML = n ? '<p style="margin:0"><b>Analyse first (H, H):</b> ' + (hh.length ? hh.map(function (k) { return '<span class="aw-pill" style="background:#c8611f;color:#fff">' + esc(SC[k].t) + '</span>'; }).join(' ') : 'none yet. Rate some scenarios high on both.') + '</p>' +
        '<p style="margin:6px 0 0;font-size:13.5px">High importance but low difficulty: just build it. Low importance: do not let it drive the design. High on both: this is where the architecture can fail, so the evaluation spends its time there.</p>' :
        '<p style="margin:0">Place a scenario to grow the tree.</p>';
    }
    draw();
  });

  /* -------------------------------------------------- 9.6 technical debt over two years (2D sim) */
  reg('debt-sim', function (host) {
    var pay = 0, ff = false, rush = true;
    var lab = el('div', { class: 'w-note' });
    var slider = el('input', { type: 'range', min: 0, max: 30, step: 5, value: pay, class: 'dk-range', 'aria-label': 'Share of time spent paying down debt', style: 'width:100%;max-width:420px' });
    var opts = el('div', { class: 'ww-choices' });
    var bFF = el('button', { type: 'button', class: 'ww-choice', onclick: function () { ff = !ff; draw(); } });
    var bRush = el('button', { type: 'button', class: 'ww-choice', onclick: function () { rush = !rush; draw(); } });
    opts.appendChild(bFF); opts.appendChild(bRush);
    var stats = el('div', { class: 'ww-stats' }), svgBox = el('div'), note = el('p', { class: 'w-note' });
    slider.addEventListener('input', function () { pay = +slider.value; draw(); });
    host.appendChild(lab); host.appendChild(slider); host.appendChild(opts); host.appendChild(stats); host.appendChild(svgBox); host.appendChild(note);
    function run(p, guard, shortcut) {
      var debt = 10, out = [], total = 0;
      for (var m = 1; m <= 24; m++) {
        if (shortcut && m === 6) debt += 18;                       // a deadline shortcut, taken on purpose
        var eff = 1 / (1 + debt / 25);                               // interest: debt slows every change
        var feats = 10 * (1 - p / 100) * eff;                        // 10 = what the team ships with no debt
        debt += (guard ? 0.6 : 2.2) + feats * 0.15 - p * 0.18;       // new mess appears; guard rails stop most of it
        debt = Math.max(2, debt); total += feats;
        out.push({ m: m, f: feats, d: debt, t: total });
      }
      return out;
    }
    function draw() {
      lab.textContent = 'Time spent paying down debt each sprint: ' + pay + '%';
      bFF.textContent = (ff ? '✓ ' : '') + 'Fitness functions guard the architecture'; bFF.classList.toggle('on', ff); bFF.setAttribute('aria-pressed', ff);
      bRush.textContent = (rush ? '✓ ' : '') + 'Take a deadline shortcut in month 6'; bRush.classList.toggle('on', rush); bRush.setAttribute('aria-pressed', rush);
      var a = run(pay, ff, rush), base = run(0, false, rush), last = a[23], b = base[23];
      stats.innerHTML = '<span><small>Features shipped in 2 years</small><b>' + Math.round(last.t) + '</b></span><span><small>Features per month now</small><b>' + last.f.toFixed(1) + '</b></span><span><small>Debt level now</small><b>' + Math.round(last.d) + '</b></span><span><small>vs. ignoring debt</small><b style="color:' + (last.t >= b.t ? '#3f9a5a' : '#c2453a') + '">' + (last.t >= b.t ? '+' : '') + Math.round(last.t - b.t) + '</b></span>';
      var W = 860, H = 280, L = 50, R = 20, T = 20, B = 40, maxF = 10;
      var X = function (m) { return L + (m - 1) / 23 * (W - L - R); }, Yf = function (f) { return T + (1 - f / maxF) * (H - T - B); };
      var line = function (d, col, dash) { return '<polyline fill="none" stroke="' + col + '" stroke-width="3.5" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="8 6"' : '') + ' points="' + d.map(function (p) { return X(p.m).toFixed(1) + ',' + Yf(p.f).toFixed(1); }).join(' ') + '"/>'; };
      var g = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Features shipped per month over 24 months"><rect width="' + W + '" height="' + H + '" rx="16" fill="#f3e2c4"/>';
      [0, 2.5, 5, 7.5, 10].forEach(function (v) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Yf(v) + '" y2="' + Yf(v) + '" stroke="#e2c9a2"/><text x="' + (L - 8) + '" y="' + (Yf(v) + 4) + '" text-anchor="end" style="font-size:11px" fill="#8a6d4b">' + v + '</text>'; });
      [1, 6, 12, 18, 24].forEach(function (m) { g += '<text x="' + X(m) + '" y="' + (H - 16) + '" text-anchor="' + (m === 24 ? 'end' : m === 1 ? 'start' : 'middle') + '" style="font-size:11px" fill="#8a6d4b">month ' + m + '</text>'; });
      if (rush) g += '<line x1="' + X(6) + '" x2="' + X(6) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#c2453a" stroke-dasharray="4 4"/><text x="' + (X(6) + 6) + '" y="' + (T + 14) + '" style="font-size:11px;font-weight:800" fill="#c2453a">shortcut</text>';
      g += line(base, '#b08a62', true) + line(a, '#c8611f', false);
      g += '<text x="' + (W - R - 6) + '" y="' + (Yf(base[23].f) + 16) + '" text-anchor="end" style="font-size:12px;font-weight:800" fill="#8a6d4b">ignore debt, no guard rails</text>';
      g += '<text x="' + (W - R - 6) + '" y="' + (Yf(last.f) - 8) + '" text-anchor="end" style="font-size:12px;font-weight:800" fill="#c8611f">your plan</text>';
      svgBox.innerHTML = g + '<text x="' + L + '" y="14" style="font-size:11px;font-weight:800" fill="#8a6d4b">FEATURES PER MONTH</text></svg>';
      note.textContent = pay === 0 && !ff ? 'With no paydown and no guard rails, every month is a little slower than the last: that is the interest.' :
        pay >= 25 && ff ? 'With guard rails stopping new debt, there is little left to pay down, so time beyond about 15 to 20% is wasted. Try 15%.' :
          'A steady share of time on debt costs a little at first and pays back later. Guard rails stop new debt piling up. (A simple model with made-up numbers.)';
    }
    draw();
  });

  /* -------------------------------------------------- 9.7 one decision, three audiences */
  reg('pitch-story', function (host) {
    var ALL = ['db', 'arch', 'dev', 'pm', 'cfo'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        db: { label: 'One database server', kind: 'db', x: -8, z: 0, scale: 0.85 },
        arch: { label: 'You, the architect', x: -3.6, z: 0, color: C.orange },
        dev: { label: 'Developers', kind: 'crowd', x: 3, z: -3.4, scale: 0.45, color: C.blue },
        pm: { label: 'Product manager', kind: 'crowd', x: 3.6, z: 0.2, scale: 0.42, color: C.pink },
        cfo: { label: 'Finance director', kind: 'crowd', x: 3, z: 3.8, scale: 0.42, color: C.green }
      },
      links: [['db', 'arch'], ['arch', 'dev'], ['arch', 'pm'], ['arch', 'cfo']],
      stats: [{ id: 'aud', label: 'Talking to', icon: '🗣' }, { id: 'care', label: 'They care about', icon: '❤' }, { id: 'open', label: 'Open with', icon: '💬' }],
      steps: [
        { title: 'The decision', tag: 'PREPARE', show: ['db', 'arch'], minSpan: 15, links: [0], state: { db: 'hot' }, badges: { db: '40-min outage last Friday', arch: 'move to a managed cluster' },
          stats: { aud: '–', care: '–', open: '–' },
          html: '<p>Lunchbox runs on one database server. Last Friday it failed for 40 minutes at lunch. You want to move to a managed database cluster with a standby. The facts: 4 developer-weeks of work, $1,400 a month more, a two-week slip for the next feature, and about £18,000 an hour lost in a full outage.</p>' },
        { title: 'To the developers', tag: 'HOW', show: ALL, links: [0, 1], state: { dev: 'check' },
          badges: { dev: 'how, how risky, who is on call?', arch: 'cut-over plan + flags' },
          flows: [{ path: ['arch', 'dev'], kind: 'evt', rate: 1 }],
          stats: { aud: 'Developers', care: 'Effort, risk, on-call', open: '"Here is the cut-over plan…"' },
          html: '<p>Lead with <b>how</b>: logical replication to the new cluster, a feature flag on the connection, a rehearsal in staging and a rollback path. Show the ADR. Ask them to find holes in it, and listen: they will spot what you missed.</p>' },
        { title: 'To the product manager', tag: 'WHEN', show: ALL, links: [0, 2], state: { pm: 'check' },
          badges: { pm: 'what about my launch?', arch: 'fewer failed checkouts' },
          flows: [{ path: ['arch', 'pm'], kind: 'evt', rate: 1 }],
          stats: { aud: 'Product manager', care: 'Customers, dates, scope', open: '"Friday checkout errors go away…"' },
          html: '<p>Lead with <b>customers and dates</b>: Friday checkout failures disappear, at the cost of a two-week slip for loyalty points. Offer options: ship points on the web first, or start the migration after the launch with a higher risk window.</p>' },
        { title: 'To the finance director', tag: 'HOW MUCH', show: ALL, links: [0, 3], state: { cfo: 'check' },
          badges: { cfo: 'is it worth it?', arch: '£18k/hour at risk' },
          flows: [{ path: ['arch', 'cfo'], kind: 'evt', rate: 1 }],
          stats: { aud: 'Finance director', care: 'Money at risk, payback', open: '"An outage costs £18,000 an hour…"' },
          html: '<p>Lead with <b>money</b>: one more Friday outage costs more than a year of the new cluster. Give the one-time and monthly costs, the risk you remove and when it pays back. No replication details.</p>' },
        { title: 'Push-back, then commitment', tag: 'AGREE', show: ALL, links: [0, 1, 2, 3], state: { dev: 'pass', pm: 'pass', cfo: 'pass', db: 'new' },
          badges: { dev: 'on-call runbook added', pm: 'web first, app later', cfo: 'approved', db: 'cluster + standby', arch: 'ADR updated' },
          flows: [{ path: ['dev', 'arch'], kind: 'evt', rate: 0.6 }, { path: ['pm', 'arch'], kind: 'evt', rate: 0.6 }, { path: ['cfo', 'arch'], kind: 'evt', rate: 0.6 }],
          stats: { aud: 'Everyone', care: ['Same facts, own language', 'ok'], open: 'The ADR records it' },
          html: '<p>Each group pushed back on something different, and each concern improved the plan: an on-call runbook, a web-first launch, a budget line. The same facts, told in each audience\'s language, turned into one decision everyone can support.</p>' }
      ]
    });
  });
})();

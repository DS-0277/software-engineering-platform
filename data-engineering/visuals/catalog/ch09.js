// Chapter 9 · Dimensional modelling: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const row = (k, label, col, info) => ({ k, name: label, info: '<p>' + (info || label) + '</p>', chunks: [{ k: k + 'c', label, col, size: 1, info: '<p>' + (info || label) + '</p>' }] });

  // ---------- 1. Star schemas and the grain of a fact table ----------
  const LINES = [['o1', 'Lamp', 'Home', 30], ['o1', 'Mug', 'Kitchen', 8], ['o2', 'Desk', 'Home', 120], ['o3', 'Mug', 'Kitchen', 8], ['o3', 'Mug', 'Kitchen', 8], ['o3', 'Pan', 'Kitchen', 25]];
  const PRODUCTS = [['Lamp', 'Home'], ['Mug', 'Kitchen'], ['Desk', 'Home'], ['Pan', 'Kitchen']];
  function starLayout(s) {
    let facts;
    if (s.grain === 'order') facts = [['o1', 38, 2], ['o2', 120, 1], ['o3', 41, 3]].map((r, i) => row('f' + i, r[0] + ' · $' + r[1] + ' · ' + r[2] + ' items · ship $5', 0, 'One row per order. Product detail is gone.'));
    else if (s.grain === 'line') facts = LINES.map((r, i) => row('f' + i, r[0] + ' · ' + r[1] + ' · $' + r[3] + (s.ship ? ' · ship $5' : ''), r[2] === 'Home' ? 1 : 2, 'One row per order line.' + (s.ship ? ' The order\'s $5 shipping fee is copied onto this line.' : '')));
    else facts = [['Lamp', 30, 1], ['Mug', 24, 3], ['Desk', 120, 1], ['Pan', 25, 1]].map((r, i) => row('f' + i, 'day 1 · ' + r[0] + ' · $' + r[1] + ' · ' + r[2] + ' sold', 3, 'One row per product per day. Individual orders are gone.'));
    const groups = [{ k: 'gf', name: 'fact_sales (' + { order: 'one row per order', line: 'one row per order line', daily: 'one row per product per day' }[s.grain] + ')', files: facts },
      { k: 'gd', name: 'dim_product', files: PRODUCTS.map((p, i) => row('d' + i, p[0] + ' · ' + p[1], p[1] === 'Home' ? 1 : 2)) }];
    if (s.grain === 'line' && !s.ship) groups.push({ k: 'gs', name: 'fact_order_shipping (one row per order)', files: ['o1', 'o2', 'o3'].map((o, i) => row('s' + i, o + ' · ship $5', 5)) });
    return { groups };
  }
  D.labs.push({
    id: 'star', kind: 'files', kicker: 'Star schema', title: 'Pick the grain that answers all three questions',
    brief: 'Three orders, six order lines, a $5 shipping fee per order. The business asks: <b>revenue by category</b> (Home $150, Kitchen $49), <b>average lines per order</b> (2) and <b>total shipping</b> ($15). The <b>grain</b> of the fact table decides which questions it can answer.',
    unitHeight: 0.3, rebuildOn: ['grain', 'ship'],
    inputs: [
      { key: 'grain', type: 'seg', label: 'Grain of fact_sales', options: [['order', 'One row per order'], ['line', 'One row per order line'], ['daily', 'One row per product per day']] },
      { key: 'ship', type: 'toggle', label: 'Store the order\'s shipping fee on every line row' }
    ],
    defaults: { grain: 'order', ship: false },
    layout: starLayout,
    stats: [['right', 'Questions answered right', 'there are 3'], ['rows', 'Fact rows'], ['ship', 'Total shipping computed']],
    headline: 'right',
    read(s, L, f) {
      let right = 0, ship;
      if (s.grain === 'order') {
        f.mark(['f0c', 'f1c', 'f2c'], 'bad', 'Revenue by category: an order mixes Home and Kitchen products. Without lines, the split is unknowable.');
        f.mark(['f0c', 'f1c', 'f2c'], 'hit', 'Average lines per order: (2 + 1 + 3) ÷ 3 = 2. Right.'); right++;
        ship = 15; right++; f.note('Total shipping: 3 orders × $5 = $15. Right.', 'f0');
      } else if (s.grain === 'line') {
        f.mark(LINES.map((_, i) => 'f' + i + 'c'), 'hit', 'Revenue by category: join lines to dim_product: Home $150, Kitchen $49. Right.'); right++;
        f.note('Average lines per order: 6 lines ÷ 3 distinct orders = 2. Right.', 'f0'); right++;
        if (s.ship) { ship = 30; f.mark(LINES.map((_, i) => 'f' + i + 'c'), 'bad', 'Total shipping: SUM over 6 lines × $5 = $30. Each order\'s fee was counted once per line.'); }
        else { ship = 15; right++; f.mark(['s0c', 's1c', 's2c'], 'ok', 'Total shipping from the order-grain fact: $15. Right.'); }
      } else {
        f.mark(['f0c', 'f1c', 'f2c', 'f3c'], 'hit', 'Revenue by category: join to dim_product: Home $150, Kitchen $49. Right.'); right++;
        f.note('Average lines per order: the daily rows no longer know which lines belonged to which order. Cannot answer.', 'f0');
        ship = 'unknown'; f.note('Shipping is per order, and orders are gone from this table.', 'f1');
      }
      f.set('right', right); f.set('rows', L.groups[0].files.length); f.set('ship', typeof ship === 'number' ? '$' + ship : ship); f.set('shipNum', typeof ship === 'number' ? ship : -1);
      f.plan('-- grain: ' + { order: 'one row per order', line: 'one row per order line', daily: 'one row per product per day' }[s.grain] + "\nSELECT p.category, SUM(f.amount)\nFROM fact_sales f JOIN dim_product p USING (product_key)\nGROUP BY p.category;");
      f.bars([['Right answers', right, 'dd-bar-now'], ['Questions', 3, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.shipNum === 30, 'Shipping is a fact about the order, but it was stored on every line: summing it counts each order\'s fee once per line. Never mix grains in one fact table.'],
      [(s, r) => r.totals.right < 3 && r.totals.shipNum !== 30, (s, r) => s.grain === 'order' ? 'An order-grain fact cannot split revenue by product category. Choose the most detailed grain the source offers.' : 'Pre-aggregated daily rows lost the orders: questions about orders can no longer be answered.']
    ],
    missions: [
      { id: 'all', text: 'Answer all <b>3 questions</b> correctly', test: (s, r) => r.totals.right === 3 },
      { id: 'double', text: 'See shipping <b>double-counted</b>', test: (s, r) => r.totals.shipNum === 30 },
      { id: 'coarse', text: 'See a <b>coarse grain</b> lose a question', test: s => s.grain !== 'line' }
    ]
  });

  // ---------- 2. Slowly changing dimensions ----------
  function scdTruth(s) { return s.again ? { Lyon: 2, Paris: 1, Rome: 1 } : { Lyon: 2, Paris: 1 }; }
  function scdOrders(s) { return [[1, 'Lyon'], [2, 'Lyon'], [4, 'Paris']].concat(s.again ? [[6, 'Rome']] : []); }
  function scdLayout(s) {
    let dim;
    const cur = s.again ? 'Rome' : 'Paris';
    if (s.type === '1') dim = [row('v0', 'Ana · ' + cur, 0, 'Overwritten in place on every move.')];
    else if (s.type === '3') dim = [row('v0', 'Ana · city ' + cur + ' · previous ' + (s.again ? 'Paris' : 'Lyon'), 0, 'One current and one previous value.')];
    else dim = [['k1', 'Lyon', 'day 1', 'day 3'], ['k2', 'Paris', 'day 3', s.again ? 'day 5' : '∞']].concat(s.again ? [['k3', 'Rome', 'day 5', '∞']] : [])
      .map((v, i) => row('v' + i, v[0] + ' · Ana · ' + v[1] + ' · ' + v[2] + ' → ' + v[3], i, 'Version ' + (i + 1) + ' with surrogate key ' + v[0] + '.'));
    return { groups: [{ k: 'gd', name: 'dim_customer', files: dim }, { k: 'gf', name: 'fact_orders', files: scdOrders(s).map((o, i) => row('o' + i, 'day ' + o[0] + ' order' + (s.type === '2' && !s.natural ? ' · key k' + (o[1] === 'Lyon' ? 1 : o[1] === 'Paris' ? 2 : 3) : ' · customer Ana'), 4, 'Placed when Ana lived in ' + o[1] + '.')) }] };
  }
  D.labs.push({
    id: 'scd', kind: 'files', kicker: 'Slowly changing dimensions', title: 'Report sales by the city the customer lived in then',
    brief: 'Ana lived in Lyon, moved to Paris on day 3, and placed orders on days 1, 2 and 4. Sales by city <b>at the time of the order</b> should be Lyon 2 orders, Paris 1. Choose how dim_customer handles the change.',
    unitHeight: 0.32, rebuildOn: ['type', 'again', 'natural'],
    inputs: [
      { key: 'type', type: 'seg', label: 'SCD type', options: [['1', 'Type 1: overwrite'], ['2', 'Type 2: new row per version'], ['3', 'Type 3: previous-value column']] },
      { key: 'again', type: 'toggle', label: 'Ana moves again, to Rome, on day 5, and orders on day 6' },
      { key: 'natural', type: 'toggle', label: 'Facts join on customer_id instead of the surrogate key' }
    ],
    defaults: { type: '1', again: false, natural: false },
    layout: scdLayout,
    stats: [['right', 'Orders in the right city'], ['counted', 'Orders counted'], ['versions', 'Rows in dim_customer']],
    headline: 'right',
    read(s, L, f) {
      const orders = scdOrders(s), n = orders.length;
      let right = 0, counted = 0;
      orders.forEach((o, i) => {
        if (s.type === '1') { counted++; const c = s.again ? 'Rome' : 'Paris'; if (c === o[1]) right++; f.read('o' + i + 'c', 'Day ' + o[0] + ' order joins the only row: ' + c + (c === o[1] ? '.' : ', but Ana lived in ' + o[1] + ' then. History was overwritten.'), c === o[1] ? 'hit' : 'bad'); }
        else if (s.type === '3') {
          const prev = s.again ? 'Paris' : 'Lyon', cur = s.again ? 'Rome' : 'Paris', change = s.again ? 5 : 3;
          const c = o[0] < change ? prev : cur; counted++; if (c === o[1]) right++;
          f.read('o' + i + 'c', 'Day ' + o[0] + ': before the last change → previous city ' + c + (c === o[1] ? '.' : '. But Ana lived in ' + o[1] + ': type 3 only remembers one change back.'), c === o[1] ? 'hit' : 'bad');
        } else if (s.natural) {
          const vs = L.groups[0].files.length; counted += vs;
          f.read('o' + i + 'c', 'Day ' + o[0] + ' order joins on customer_id and matches all ' + vs + ' versions of Ana: counted ' + vs + ' times.', 'bad');
        } else { counted++; right++; f.read('o' + i + 'c', 'Day ' + o[0] + ' order carries the surrogate key of the version valid then: ' + o[1] + '.', 'hit'); }
      });
      f.set('right', right + ' of ' + n); f.set('rightNum', right); f.set('n', n); f.set('counted', counted); f.set('versions', L.groups[0].files.length);
      f.plan(s.type === '2' ? 'dim_customer(customer_key PK, customer_id, city, valid_from, valid_to, is_current)\n' + (s.natural ? 'JOIN ON f.customer_id = d.customer_id   -- every version matches!' : 'JOIN ON f.customer_key = d.customer_key   -- the version valid at order time') : s.type === '3' ? 'dim_customer(customer_id, city, previous_city, city_changed_on)' : "UPDATE dim_customer SET city = '" + (s.again ? 'Rome' : 'Paris') + "' WHERE customer_id = 7;");
      f.bars([['Right', right, 'dd-bar-now'], ['Orders', n, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.counted > r.totals.n, (s, r) => 'Joining facts to a type 2 dimension on the natural key matched every version: ' + r.totals.counted + ' orders counted instead of ' + r.totals.n + '. Facts must store the surrogate key of the version that was current.'],
      [(s, r) => r.totals.counted === r.totals.n && r.totals.rightNum < r.totals.n, (s, r) => (r.totals.n - r.totals.rightNum) + ' orders are reported in a city Ana did not live in at the time. ' + (s.type === '1' ? 'Type 1 overwrites history.' : 'Type 3 keeps only one previous value.')]
    ],
    missions: [
      { id: 'hist', text: 'Every order in the right city, even after <b>two moves</b>', test: (s, r) => s.again && r.totals.rightNum === r.totals.n && r.totals.counted === r.totals.n },
      { id: 'dup', text: 'See a natural-key join <b>multiply</b> orders', test: (s, r) => r.totals.counted > r.totals.n },
      { id: 't3', text: 'Find when <b>type 3</b> stops being enough', test: (s, r) => s.type === '3' && s.again }
    ]
  });

  // ---------- 3. Data vault and one big table ----------
  const NEEDS = [
    { k: 'src', label: 'Add a second CRM as a source', fields: { asks: 'Platform team' } },
    { k: 'audit', label: 'Show what each source said, as of any date', fields: { asks: 'Auditors' } },
    { k: 'fast', label: 'Analysts query one simple table quickly', fields: { asks: 'Analysts' } },
    { k: 'rename', label: 'Rename a customer segment everywhere', fields: { asks: 'Marketing' } }
  ];
  const MODEL = {
    star: { name: 'Star schema', ok: { fast: 1, rename: 1 }, why: { src: 'dim_customer must be redesigned to merge the new CRM, and its loads rewritten.', audit: 'Conformed dimensions keep cleaned, merged values, not what each source said.' }, joins: 2 },
    vault: { name: 'Data vault', ok: { src: 1, audit: 1, rename: 1 }, why: { fast: 'A simple question needs hubs, links and several satellites: 6 or more joins.' }, joins: 7 },
    obt: { name: 'One big table', ok: { fast: 1 }, why: { src: 'The whole wide table must be rebuilt for new columns.', audit: 'History and sources are flattened away.', rename: 'The segment name is repeated on millions of rows: rewrite them all.' }, joins: 0 }
  };
  D.labs.push({
    id: 'vault', kind: 'flow', kicker: 'Modelling styles', title: 'One warehouse, four kinds of request',
    brief: 'Four teams ask for different things from the customer data. Choose a modelling style for the warehouse, and decide whether to put analyst-friendly marts on top.',
    queueName: 'Requests', probeTag: 'Request', speed: 620, rebuildOn: ['model', 'marts'],
    records: NEEDS.map(n => ({ k: n.k, label: n.label, fields: n.fields })),
    stations: s => [{ k: 'core', name: MODEL[s.model].name, desc: { star: 'Facts and conformed dimensions.', vault: 'Hubs (business keys), links (relationships) and satellites (attributes with history), insert-only.', obt: 'One wide, denormalized table per subject.' }[s.model], color: 0x2f6f8f }]
      .concat(s.marts && s.model === 'vault' ? [{ k: 'mart', name: 'Star marts', desc: 'Built from the vault for analysts.', color: 0x5f86c6 }] : []),
    sinks: [{ k: 'met', name: 'Request met' }, { k: 'unmet', name: 'Not met', color: 0xb5674a }],
    inputs: [
      { key: 'model', type: 'seg', label: 'Core model', options: [['star', 'Star schema (Kimball)'], ['vault', 'Data vault 2.0'], ['obt', 'One big table']] },
      { key: 'marts', type: 'toggle', label: 'Build star marts on top of the core (vault only)' }
    ],
    defaults: { model: 'obt', marts: false },
    stats: [['met', 'Requests met', 'there are 4'], ['joins', 'Joins for a simple analyst query']],
    headline: 'met',
    process(s, f) {
      const m = MODEL[s.model], marts = s.marts && s.model === 'vault';
      NEEDS.forEach(n => {
        f.go(n.k, 'core', n.label + '.');
        const ok = m.ok[n.k] || (marts && n.k === 'fast');
        if (marts && n.k === 'fast') f.go(n.k, 'mart', 'Analysts query a star mart built from the vault: 2 joins.');
        if (ok) { f.add('met'); f.go(n.k, 'met', 'Met' + (n.k === 'src' && s.model === 'vault' ? ': add a new satellite on the customer hub; nothing existing changes.' : n.k === 'audit' ? ': satellites keep every version with its load date and record source.' : '.'), 'hit'); }
        else f.go(n.k, 'unmet', 'Not met. ' + m.why[n.k], 'bad');
      });
      f.set('joins', marts ? 2 : m.joins);
      f.plan({ star: 'fact_orders → dim_customer, dim_product, dim_date', vault: 'hub_customer(customer_hk, customer_id, load_date, record_source)\nsat_customer_crm1(customer_hk, load_date, name, segment, …)\nlink_customer_order(customer_hk, order_hk)' + (marts ? '\n→ marts: dim_customer, fact_orders' : ''), obt: 'orders_wide(order_id, …, customer_name, customer_segment, product_name, …)' }[s.model]);
      f.bars([['Requests met', NEEDS.filter(n => m.ok[n.k] || (marts && n.k === 'fast')).length, 'dd-bar-now'], ['Joins', marts ? 2 : m.joins, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.met < 4, (s, r) => 'Only ' + r.totals.met + ' of 4 requests are met. No single model serves integration, audit and fast analysis well on its own.']
    ],
    missions: [
      { id: 'all', text: 'Meet all <b>4 requests</b>', test: (s, r) => r.totals.met === 4 },
      { id: 'joins', text: 'See why analysts dislike a <b>raw vault</b>', test: s => s.model === 'vault' && !s.marts },
      { id: 'obt', text: 'Find what <b>one big table</b> gives up', test: s => s.model === 'obt' }
    ]
  });

  D.sql.push(
    { id: 'star', challenge: 'A line-grain fact joined to orders: revenue from order lines per order day. Order by day.', sql: 'SELECT o.day_no, SUM(l.price) AS revenue\nFROM lines l\nJOIN orders o ON o.id = l.order_id\nGROUP BY o.day_no\nORDER BY o.day_no;' },
    { id: 'scd', challenge: 'In a type 2 dimension the current row is open-ended. Return each customer\'s current region (end_day = 99).', sql: 'SELECT customer_id, region\nFROM history\nWHERE end_day = 99\nORDER BY customer_id;' },
    { id: 'vault', challenge: 'A hub holds every business key seen in any source. List each distinct customer id found in customers or in orders.', sql: 'SELECT id AS customer_id FROM customers\nUNION\nSELECT customer_id FROM orders\nORDER BY customer_id;' }
  );
})();

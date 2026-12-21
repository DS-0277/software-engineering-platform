// Chapter 8 · Relational modelling: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];
  const row = (k, label, col, info) => ({ k, name: label, info: '<p>' + (info || label) + '</p>', chunks: [{ k: k + 'c', label, col, size: 1, info: '<p>' + (info || label) + '</p>' }] });

  // ---------- 1. Entity-relationship modelling: many-to-many ----------
  const FACTS = [['Ana', 'Math', 'A'], ['Ana', 'Art', 'B'], ['Ben', 'Math II', 'A']];
  function erLayout(s) {
    const students = [row('sA', s.design === 'fk' ? 'Ana · course_id = Art' : s.design === 'list' ? "Ana · courses = 'Math,Art'" : 'Ana', 0), row('sB', s.design === 'fk' ? 'Ben · course_id = Math II' : s.design === 'list' ? "Ben · courses = 'Math II'" : 'Ben', 0)];
    const courses = ['Math', 'Art', 'Math II'].map((c, i) => row('c' + i, c, 1));
    const groups = [{ k: 'gs', name: 'students', files: students }, { k: 'gc', name: 'courses', files: courses }];
    if (s.design === 'junction') groups.push({ k: 'ge', name: 'enrollments (student, course' + (s.grade ? ', grade' : '') + ')', files: FACTS.map((f, i) => row('e' + i, f[0] + ' · ' + f[1] + (s.grade ? ' · ' + f[2] : ''), 2, 'One row per student per course.')) });
    return { groups };
  }
  D.labs.push({
    id: 'er', kind: 'files', kicker: 'ER modelling', title: 'Store who takes which course',
    brief: 'A student takes many courses and a course has many students: a <b>many-to-many</b> relationship. Store three enrolments (Ana takes Math and Art, Ben takes Math II), then answer "who takes Math?". The right answer is <b>Ana</b> only.',
    unitHeight: 0.35, rebuildOn: ['design', 'grade'],
    inputs: [
      { key: 'design', type: 'seg', label: 'Model the relationship as', options: [['fk', 'A <code>course_id</code> column on students'], ['list', 'A comma-separated list on students'], ['junction', 'A junction table <code>enrollments</code>']] },
      { key: 'grade', type: 'toggle', label: 'Also store each student\'s grade per course' }
    ],
    defaults: { design: 'fk', grade: false },
    layout: erLayout,
    stats: [['right', 'Facts stored correctly', 'there are 3'], ['query', '"Who takes Math?"'], ['grades', 'Grades stored']],
    headline: 'right',
    read(s, L, f) {
      let right = 0, grades = 0, query;
      if (s.design === 'fk') {
        f.read('sAc', 'Ana takes Math: course_id = Math.', 'hit');
        f.read('sAc', 'Ana also takes Art: there is only one course_id column, so Art overwrites Math.', 'bad');
        f.read('sBc', 'Ben takes Math II: course_id = Math II.', 'hit');
        right = 2; query = 'nobody';
        f.note('"Who takes Math?" WHERE course_id = \'Math\' finds nobody: Ana\'s Math enrolment was lost.', 'c0');
      } else if (s.design === 'list') {
        f.read('sAc', "Ana: courses = 'Math,Art'. Both stored, but inside one text value.", 'hit');
        f.read('sBc', "Ben: courses = 'Math II'.", 'hit');
        right = 3; query = 'Ana, Ben';
        f.read('sBc', "\"Who takes Math?\" WHERE courses LIKE '%Math%' also matches 'Math II': Ben is wrongly included. The database cannot index, join or check values hidden in a string.", 'bad');
      } else {
        FACTS.forEach((x, i) => f.read('e' + i + 'c', 'enrollments row: ' + x[0] + ' takes ' + x[1] + (s.grade ? ', grade ' + x[2] : '') + '.', 'hit'));
        right = 3; query = 'Ana';
        f.mark(['e0c'], 'ok', '"Who takes Math?" joins enrollments to courses on course_id: exactly Ana.');
      }
      if (s.grade) {
        if (s.design === 'junction') grades = 3;
        else f.note('A grade belongs to the pair (student, course), not to the student. There is nowhere to put it without a junction table.', 'sA');
      }
      f.set('right', right); f.set('query', query); f.set('queryOk', query === 'Ana' ? 1 : 0); f.set('grades', s.grade ? grades + ' of 3' : 'not asked'); f.set('gradesMissing', s.grade && grades < 3 ? 1 : 0);
      f.plan(s.design === 'junction' ? 'CREATE TABLE enrollments (\n  student_id INT REFERENCES students,\n  course_id  INT REFERENCES courses,' + (s.grade ? '\n  grade CHAR(1),' : '') + '\n  PRIMARY KEY (student_id, course_id));' : s.design === 'list' ? "ALTER TABLE students ADD courses TEXT;  -- 'Math,Art'" : 'ALTER TABLE students ADD course_id INT;  -- one course only');
      f.bars([['Correct facts', right, 'dd-bar-now'], ['Truth', 3, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.right < 3, 'Ana\'s second course overwrote her first. A single foreign key column can only hold one-to-many, not many-to-many.'],
      [(s, r) => r.totals.right === 3 && !r.totals.queryOk, 'The list stores everything, but "who takes Math?" also returns Ben (Math II). Values packed into strings break first normal form: no joins, no indexes, no constraints.'],
      [(s, r) => r.totals.gradesMissing, 'Grades have nowhere to go: they describe the relationship itself, which needs its own table.']
    ],
    missions: [
      { id: 'all', text: 'Store all enrolments <b>with grades</b> and answer correctly', test: (s, r) => r.totals.right === 3 && r.totals.queryOk && s.grade && !r.totals.gradesMissing },
      { id: 'lost', text: 'See an enrolment <b>overwritten</b>', test: (s, r) => r.totals.right < 3 },
      { id: 'like', text: 'See a string list give a <b>wrong answer</b>', test: s => s.design === 'list' }
    ]
  });

  // ---------- 2. Keys and integrity constraints ----------
  const WRITES = [
    { k: 'w1', label: 'Order 501 for customer 1, $40', ok: true },
    { k: 'w2', label: 'Order 501 again (client retry)', bad: 'pk', why: 'a duplicate of order 501' },
    { k: 'w3', label: 'Order 502 for customer 99', bad: 'fk', why: 'an orphan: customer 99 does not exist' },
    { k: 'w4', label: 'Order 503 for customer 2, $-5', bad: 'check', why: 'a negative amount' },
    { k: 'w5', label: 'New customer with ana@example.com', bad: 'unique', why: 'a second account for an email that already exists' },
    { k: 'w6', label: 'Order 504 for customer 2, $15', ok: true }
  ];
  const CHECKS = [['pk', 'PRIMARY KEY (order_id)'], ['fk', 'FOREIGN KEY customer_id'], ['check', 'CHECK (amount > 0)'], ['unique', 'UNIQUE (email)']];
  D.labs.push({
    id: 'keys', kind: 'flow', kicker: 'Constraints', title: 'Let the database reject bad rows',
    brief: 'Six writes arrive from three different apps. Two are good; four are bad in different ways. Each constraint you turn on lets the database refuse one kind of bad row, no matter which app sends it.',
    queueName: 'Incoming writes', probeTag: 'Write', speed: 560,
    records: WRITES.map(w => ({ k: w.k, label: w.label, fields: { from: w.k === 'w5' ? 'sign-up app' : w.k === 'w3' ? 'import script' : 'checkout', looks: w.ok ? 'fine' : 'suspicious' }, color: w.ok ? 0xe9c9a4 : 0xd9a77a })),
    stations: [{ k: 'db', name: 'Database constraints', desc: 'Checked on every INSERT and UPDATE, for every client.' }],
    sinks: [{ k: 'ok', name: 'Stored' }, { k: 'no', name: 'Rejected with an error', color: 0xb5674a }],
    inputs: CHECKS.map(([k, label]) => ({ key: k, type: 'toggle', label: '<code>' + label + '</code>' })),
    defaults: { pk: false, fk: false, check: false, unique: false },
    stats: [['good', 'Good rows stored', 'there are 2'], ['bad', 'Bad rows stored'], ['rejected', 'Rejected']],
    headline: 'bad',
    process(s, f) {
      const kinds = [];
      WRITES.forEach(w => {
        f.go(w.k, 'db', w.label + '.');
        if (w.ok) { f.add('good'); f.go(w.k, 'ok', 'Valid: stored.', 'hit'); return; }
        if (s[w.bad]) { f.add('rejected'); f.go(w.k, 'no', 'Rejected by ' + CHECKS.find(c => c[0] === w.bad)[1] + ': it would be ' + w.why + '.', 'ok'); }
        else { f.add('bad'); kinds.push(w.why); f.go(w.k, 'ok', 'Stored, although it is ' + w.why + '. Every report will have to work around it.', 'bad'); }
      });
      f.plan('CREATE TABLE orders (\n  order_id    INT' + (s.pk ? ' PRIMARY KEY' : '') + ',\n  customer_id INT' + (s.fk ? ' REFERENCES customers(id)' : '') + ',\n  amount      NUMERIC' + (s.check ? ' CHECK (amount > 0)' : '') + ');\nCREATE TABLE customers (id INT PRIMARY KEY, email TEXT' + (s.unique ? ' UNIQUE' : '') + ');');
      f.bars([['Bad rows', WRITES.filter(w => !w.ok && !s[w.bad]).length, 'dd-bar-now'], ['Good rows', 2, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.bad > 0, (s, r) => r.totals.bad + ' bad rows got in. Checks in application code are skipped by scripts, imports and other apps; constraints in the database are not.']
    ],
    missions: [
      { id: 'clean', text: 'Store the 2 good rows and <b>nothing else</b>', test: (s, r) => r.totals.bad === 0 },
      { id: 'orphan', text: 'Let an <b>orphan</b> order in', test: s => !s.fk },
      { id: 'dup', text: 'Stop the <b>retry duplicate</b>', test: s => s.pk }
    ]
  });

  // ---------- 3. Normalization ----------
  const FLAT = [['o1', 'c1', 'Ana', 'Lyon', 'Lamp', 30], ['o2', 'c1', 'Ana', 'Lyon', 'Desk', 120], ['o3', 'c2', 'Ben', 'Oslo', 'Lamp', 30], ['o4', 'c1', 'Ana', 'Lyon', 'Mug', 8], ['o5', 'c2', 'Ben', 'Oslo', 'Mug', 8], ['o6', 'c3', 'Cy', 'Rome', 'Desk', 120]];
  function nfLayout(s) {
    if (s.design === 'flat') return { groups: [{ k: 'g', name: 'orders_wide (order, customer, name, city, product, price)', files: FLAT.map(r => row(r[0], r.join(' · '), +r[1][1] - 1, 'Customer and product facts repeated on every order.')) }] };
    return { groups: [
      { k: 'gc', name: 'customers', files: [['c1', 'Ana', 'Lyon'], ['c2', 'Ben', 'Oslo'], ['c3', 'Cy', 'Rome']].map((r, i) => row(r[0], r.join(' · '), i)) },
      { k: 'gp', name: 'products', files: [['Lamp', 30], ['Desk', 120], ['Mug', 8]].map((r, i) => row('p' + i, r.join(' · '), 4 + i)) },
      { k: 'go', name: 'orders (order, customer_id, product)', files: FLAT.map(r => row(r[0], r[0] + ' · ' + r[1] + ' · ' + r[4], 7)) }
    ] };
  }
  D.labs.push({
    id: 'normalize', kind: 'files', kicker: 'Normalization', title: 'Change a customer\'s city without breaking anything',
    brief: 'Six orders, three customers, three products. The flat design repeats each customer\'s name and city on every order. Try three everyday changes and count the <b>anomalies</b>: places where the data ends up contradicting itself or losing facts.',
    unitHeight: 0.3, rebuildOn: ['design'],
    inputs: [
      { key: 'design', type: 'seg', label: 'Design', options: [['flat', 'One wide table'], ['3nf', 'Normalized (3NF): customers, products, orders']] },
      { key: 'op', type: 'seg', label: 'Change', options: [['update', 'Ana moves to Paris'], ['delete', 'Delete order o6'], ['insert', 'Add customer Dee, no orders yet']] },
      { key: 'careless', type: 'toggle', label: 'The app updates only the most recent row it finds' }
    ],
    defaults: { design: 'flat', op: 'update', careless: false },
    layout: nfLayout,
    stats: [['rows', 'Rows written'], ['anomalies', 'Anomalies'], ['cells', 'Values stored']],
    headline: 'anomalies',
    read(s, L, f) {
      let rows = 0, an = 0;
      const flat = s.design === 'flat';
      f.set('cells', flat ? 36 : 9 + 6 + 18);
      if (s.op === 'update') {
        if (flat) {
          const ana = ['o1', 'o2', 'o4'], touch = s.careless ? ['o4'] : ana;
          touch.forEach(k => { rows++; f.read(k + 'c', 'Set city = Paris on ' + k + '.', 'hit'); });
          if (s.careless) { an++; f.mark(['o1c', 'o2c'], 'bad', 'o1 and o2 still say Lyon. Where does Ana live? The table now contradicts itself: an update anomaly.'); }
        } else { rows = 1; f.read('c1c', 'Update one row in customers. Every order points to it, so all of them see Paris.', 'ok'); }
      } else if (s.op === 'delete') {
        if (flat) { rows = 1; an++; f.read('o6c', 'Delete o6. It was Cy\'s only order, so Cy and Rome vanish from the database: a deletion anomaly.', 'bad'); }
        else { rows = 1; f.read('o6c', 'Delete order o6.', 'hit'); f.mark(['c3c'], 'ok', 'Cy is still in customers.'); }
      } else {
        if (flat) { an++; f.note('Dee has no order, but every row needs an order id. Either invent a fake order or leave Dee out: an insertion anomaly.', 'o1'); }
        else { rows = 1; f.note('INSERT INTO customers VALUES (\'c4\', \'Dee\', \'Nice\'): one row, no order needed.', 'c1'); }
      }
      f.set('rows', rows); f.set('anomalies', an);
      f.plan(flat ? 'orders_wide(order_id, customer_id, name, city, product, price)\n-- customer_id → name, city  (stored once per order)' : 'customers(customer_id PK, name, city)\nproducts(product PK, price)\norders(order_id PK, customer_id FK, product FK)\n-- every fact stored once');
      f.bars([['Values stored', flat ? 36 : 33, 'dd-bar-now'], ['Anomalies', an, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.anomalies > 0, (s, r) => s.op === 'update' ? 'Ana now lives in two cities. Repeated facts must all be updated together, and one forgotten row makes the data contradict itself.' : s.op === 'delete' ? 'Deleting one order erased a customer. In a flat table, facts about customers only exist while they have orders.' : 'A new customer cannot be stored without an order. The wide table mixes facts that have different lifetimes.']
    ],
    missions: [
      { id: 'clean', text: 'Make all three changes with <b>no anomalies</b>', test: s => s.design === '3nf' },
      { id: 'update', text: 'See an <b>update anomaly</b>', test: (s, r) => s.op === 'update' && r.totals.anomalies > 0 },
      { id: 'delete', text: 'See a <b>deletion anomaly</b>', test: (s, r) => s.op === 'delete' && r.totals.anomalies > 0 }
    ]
  });

  // ---------- 4. When to denormalize ----------
  const EVT = [{ k: 'v1', t: '0:00', view: true }, { k: 'r1', t: '0:30' }, { k: 'v2', t: '1:00', view: true }, { k: 'r2', t: '2:00', imp: true }, { k: 'v3', t: '3:00', view: true }, { k: 'v4', t: '6:00', view: true }];
  D.labs.push({
    id: 'denormalize', kind: 'flow', kicker: 'Denormalization', title: 'Show review counts in 50 ms, and get them right',
    brief: 'The product page shows how many reviews a product has. Counting them live means aggregating a 2-million-row reviews table: <b>120 ms</b>. The target is <b>50 ms</b>, with a correct count every time. Two reviews arrive between four page views.',
    queueName: 'Events', probeTag: 'Event', speed: 600,
    records: s => EVT.map(e => ({ k: e.k, label: e.view ? 'Page view at ' + e.t : 'New review at ' + e.t + (e.imp && s.imp ? ' (bulk import)' : ''), fields: { time: e.t, kind: e.view ? 'read' : 'write' }, color: e.view ? 0xe9c9a4 : 0x9fc2e0 })),
    stations: [{ k: 'app', name: 'App' }, { k: 'db', name: 'Database', color: 0x5f86c6 }],
    sinks: [{ k: 'ok', name: 'Correct count' }, { k: 'wrong', name: 'Wrong or stale', color: 0xb5674a }, { k: 'w', name: 'Writes', color: 0x8c9aa8 }],
    rebuildOn: ['imp'],
    inputs: [
      { key: 'how', type: 'seg', label: 'Get the count from', options: [['join', 'COUNT(*) on every view'], ['col', 'A <code>review_count</code> column on products'], ['mv', 'A materialized view refreshed every 5 min']] },
      { key: 'imp', type: 'toggle', label: 'The second review comes from a bulk import that skips app code' },
      { key: 'trig', type: 'toggle', label: 'Maintain the column with a database trigger' }
    ],
    defaults: { how: 'join', imp: false, trig: false },
    stats: [['ms', 'Page time', 'target 50 ms'], ['wrong', 'Wrong counts shown'], ['writeMs', 'Extra cost per review']],
    headline: 'wrong',
    process(s, f) {
      let truth = 12, stored = 12, mv = 12, wrong = 0;
      const ms = s.how === 'join' ? 120 : s.how === 'col' ? 2 : 3;
      EVT.forEach(e => {
        if (!e.view) {
          truth++;
          const viaApp = !(e.imp && s.imp);
          f.go(e.k, viaApp ? 'app' : 'db', viaApp ? 'A review is saved through the app.' : 'A bulk import inserts the review straight into the database.');
          if (s.how === 'col') {
            if (viaApp || s.trig) { stored++; f.go(e.k, 'w', (s.trig ? 'The trigger' : 'The app') + ' also adds 1 to review_count (now ' + stored + ').', 'hit'); }
            else f.go(e.k, 'w', 'The import knows nothing about review_count. It stays at ' + stored + ' while the truth is ' + truth + '.', 'bad');
          } else f.go(e.k, 'w', 'Stored in reviews.');
          return;
        }
        if (e.t === '6:00' && s.how === 'mv') { mv = truth; f.note('05:00: the materialized view refreshes. It now shows ' + mv + '.', 'db'); }
        const shown = s.how === 'join' ? truth : s.how === 'col' ? stored : mv;
        f.go(e.k, 'db', 'Page view at ' + e.t + ': ' + (s.how === 'join' ? 'count 2 million rows (120 ms)' : 'read one stored value (' + ms + ' ms)') + ' → ' + shown + '.');
        if (shown === truth) f.go(e.k, 'ok', 'Shows ' + shown + ': correct.', 'hit');
        else { wrong++; f.go(e.k, 'wrong', 'Shows ' + shown + ', but there are ' + truth + ' reviews.', 'bad'); }
      });
      f.set('ms', ms + ' ms'); f.set('msNum', ms); f.set('wrong', wrong); f.set('writeMs', s.how === 'col' ? '+1 ms' : s.how === 'mv' ? 'refresh job' : 'none');
      f.plan({ join: 'SELECT COUNT(*) FROM reviews WHERE product_id = $1;  -- 120 ms', col: 'SELECT review_count FROM products WHERE id = $1;  -- 2 ms' + (s.trig ? '\nCREATE TRIGGER reviews_count AFTER INSERT ON reviews\n  FOR EACH ROW EXECUTE FUNCTION bump_review_count();' : '\n-- kept up to date by app code'), mv: 'CREATE MATERIALIZED VIEW review_counts AS\n  SELECT product_id, COUNT(*) FROM reviews GROUP BY 1;\n-- REFRESH every 5 minutes' }[s.how]);
      f.bars([['Page ms', ms, 'dd-bar-now'], ['Target', 50, 'dd-bar-ref']]);
    },
    warn: [
      [(s, r) => r.totals.msNum > 50, 'Every page view aggregates 2 million rows: 120 ms, far over the 50 ms target. A read this frequent is a candidate for denormalization.'],
      [(s, r) => r.totals.wrong > 0, (s, r) => r.totals.wrong + ' page views showed a wrong count. A stored copy is only right if every write path updates it' + (s.how === 'mv' ? ', and a materialized view is stale until its next refresh.' : '.')]
    ],
    missions: [
      { id: 'both', text: 'Under 50 ms with <b>every count right</b>, even with the import', test: (s, r) => s.imp && r.totals.msNum <= 50 && r.totals.wrong === 0 },
      { id: 'drift', text: 'See the counter <b>drift</b> from the truth', test: (s, r) => s.how === 'col' && r.totals.wrong > 0 },
      { id: 'stale', text: 'See a materialized view show <b>stale</b> numbers', test: (s, r) => s.how === 'mv' && r.totals.wrong > 0 }
    ]
  });

  D.sql.push(
    { id: 'er', challenge: 'Order lines are a one-to-many child of orders. List each order that has lines, with its number of lines and line total. Order by order id.', sql: 'SELECT o.id, COUNT(*) AS lines, SUM(l.price) AS line_total\nFROM orders o\nJOIN lines l ON l.order_id = o.id\nGROUP BY o.id\nORDER BY o.id;' },
    { id: 'keys', challenge: 'Find orphans a foreign key would have stopped: orders whose customer_id has no matching customer.', sql: 'SELECT o.id, o.customer_id\nFROM orders o\nLEFT JOIN customers c ON c.id = o.customer_id\nWHERE c.id IS NULL\nORDER BY o.id;' },
    { id: 'normalize', challenge: 'Repeated facts drift. In history, find customers that appear with more than one region.', sql: 'SELECT customer_id, COUNT(DISTINCT region) AS regions\nFROM history\nGROUP BY customer_id\nHAVING COUNT(DISTINCT region) > 1;' },
    { id: 'denormalize', challenge: 'Compute what a denormalized summary would store: paid orders and paid cents per customer. Order by customer.', sql: "SELECT customer_id, COUNT(*) AS paid_orders, SUM(cents) AS paid_cents\nFROM orders\nWHERE status = 'paid'\nGROUP BY customer_id\nORDER BY customer_id;" }
  );
})();

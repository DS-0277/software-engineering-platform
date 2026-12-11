/*
 * Chapter 8 (Advanced querying) widgets for the SQL course.
 * Every result here comes from the real engine (sqlRun), so it matches what the learner's Run shows.
 */
(function () {
  'use strict';
  function seg(options, value, onPick) {
    var row = el('div', { class: 'w-seg' });
    function draw() {
      row.innerHTML = '';
      options.forEach(function (o) {
        row.appendChild(el('button', { class: 'btn small' + (o[0] === value ? ' primary' : ''), type: 'button', text: o[1], onclick: function () { value = o[0]; draw(); onPick(value); } }));
      });
    }
    draw();
    return row;
  }
  function run(code, db) {
    return sqlRun(code, db).then(function (res) {
      if (res.error) throw new Error(String(res.error).split('\n')[0]);
      return lastTable(res);
    });
  }
  function fail(box, e) { box.innerHTML = ''; box.appendChild(el('div', { class: 'w-msg bad', text: e.message })); }

  /* 8.1 PARTITION BY: the same window function with and without partitions */
  reg('window-partition', function (host) {
    var fn = 'sum', part = true;
    var FNS = {
      sum: { label: 'SUM(salary)', sql: 'SUM(salary) OVER (PARTITION_ORDER)', order: false },
      avg: { label: 'AVG(salary)', sql: 'ROUND(AVG(salary) OVER (PARTITION_ORDER), 0)', order: false },
      rn: { label: 'ROW_NUMBER()', sql: 'ROW_NUMBER() OVER (PARTITION_ORDER)', order: true },
      rank: { label: 'RANK()', sql: 'RANK() OVER (PARTITION_ORDER)', order: true }
    };
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg ok' });
    function sql() {
      var f = FNS[fn];
      var inside = (part ? 'PARTITION BY department_id' : '') + (f.order ? (part ? ' ' : '') + 'ORDER BY salary DESC' : '');
      return 'SELECT department_id AS dept, name, salary,\n       ' + f.sql.replace('PARTITION_ORDER', inside) + ' AS result\nFROM employees\nWHERE department_id IS NOT NULL\nORDER BY dept, salary DESC;';
    }
    function draw() {
      var q = sql();
      code.textContent = q;
      msg.textContent = part ? 'Each colour is one partition. The function starts again for every department, and every row stays.' : 'No PARTITION BY: the whole table is one window, so every row sees all the others.';
      run(q, 'company').then(function (t) {
        out.innerHTML = '';
        var depts = [];
        t.rows.forEach(function (r) { if (depts.indexOf(r[0]) < 0) depts.push(r[0]); });
        out.appendChild(tbl(t.columns, t.rows, {
          small: true,
          rowClass: function (i, r) { return part ? 'w-part' + (depts.indexOf(r[0]) % 5) : ''; },
          colClass: function (j) { return j === 3 ? 'pick' : ''; }
        }));
      }, function (e) { fail(out, e); });
    }
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Function:' }), seg(Object.keys(FNS).map(function (k) { return [k, FNS[k].label]; }), fn, function (v) { fn = v; draw(); })]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Window:' }), seg([[true, 'PARTITION BY department_id'], [false, 'the whole table']], part, function (v) { part = v; draw(); })]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(out);
    draw();
  });

  /* 8.2 The frame slides along the rows */
  reg('frame-slider', function (host) {
    var rows = null, cur = 5, size = 2, mode = 'moving';
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg ok' });
    var rowPick = el('input', { type: 'range', class: 'w-range', min: 0, max: 11, value: cur, oninput: function () { cur = Number(rowPick.value); draw(); } });
    var sizePick = el('input', { type: 'range', class: 'w-range', min: 0, max: 5, value: size, oninput: function () { size = Number(sizePick.value); load(); } });
    var sizeLabel = el('span', { class: 'w-label' });
    function frame() { return mode === 'running' ? 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW' : 'ROWS BETWEEN ' + size + ' PRECEDING AND CURRENT ROW'; }
    function sql() {
      var month = window.SQL_ENGINE === 'postgres' ? "to_char(o.order_date, 'YYYY-MM')" : "strftime('%Y-%m', o.order_date)";
      return 'WITH monthly AS (\n  SELECT ' + month + ' AS month, COUNT(DISTINCT o.id) AS orders\n  FROM orders o GROUP BY ' + month + '\n)\nSELECT month, orders,\n       ' + (mode === 'running' ? 'SUM' : 'ROUND(AVG') + '(orders) OVER (ORDER BY month\n         ' + frame() + ')' + (mode === 'running' ? '' : ', 2)') + ' AS result\nFROM monthly ORDER BY month;';
    }
    function load() {
      sizeLabel.textContent = mode === 'running' ? 'Frame: from the first row' : 'Rows before: ' + size;
      sizePick.disabled = mode === 'running';
      var q = sql();
      code.textContent = q;
      run(q, 'bookshop').then(function (t) { rows = t; rowPick.max = t.rows.length - 1; if (cur > t.rows.length - 1) cur = t.rows.length - 1; draw(); }, function (e) { fail(out, e); });
    }
    function draw() {
      if (!rows) return;
      var lo = mode === 'running' ? 0 : Math.max(0, cur - size);
      out.innerHTML = '';
      out.appendChild(tbl(rows.columns, rows.rows, {
        small: true,
        rowClass: function (i) { return i === cur ? 'on' : i >= lo && i <= cur ? 'ok' : 'dim'; }
      }));
      var inFrame = rows.rows.slice(lo, cur + 1).map(function (r) { return r[1]; });
      msg.textContent = 'Row ' + rows.rows[cur][0] + ': the frame holds ' + inFrame.length + ' row' + (inFrame.length === 1 ? '' : 's') + ' (' + inFrame.join(' + ') + ')' + (mode === 'running' ? ' = ' + rows.rows[cur][2] : ', average ' + rows.rows[cur][2]) + '.';
    }
    host.appendChild(el('div', { class: 'w-row' }, [seg([['moving', 'Moving average'], ['running', 'Running total']], mode, function (v) { mode = v; load(); })]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Current row:' }), rowPick]));
    host.appendChild(el('div', { class: 'w-row' }, [sizeLabel, sizePick]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(out);
    load();
  });

  /* 8.3 LAG and LEAD point at a neighbouring row */
  reg('lag-lead-arrows', function (host) {
    var fn = 'LAG', off = 1, cur = 3, data = null;
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg ok' });
    function load() {
      var q = 'SELECT title, price,\n       ' + fn + '(price, ' + off + ') OVER (ORDER BY price, title) AS ' + (fn === 'LAG' ? 'before' : 'after') + '\nFROM books\nWHERE genre = \'Science Fiction\'\nORDER BY price, title;';
      code.textContent = q;
      run(q, 'bookshop').then(function (t) { data = t; if (cur >= t.rows.length) cur = t.rows.length - 1; draw(); }, function (e) { fail(out, e); });
    }
    function draw() {
      var target = fn === 'LAG' ? cur - off : cur + off;
      out.innerHTML = '';
      out.appendChild(tbl(data.columns, data.rows, {
        small: true,
        rowClass: function (i) { return i === cur ? 'on' : i === target ? 'ok' : ''; },
        cellClass: function (i, j) { return (i === cur && j === 2) || (i === target && j === 1) ? 'pick' : ''; }
      }));
      msg.textContent = target < 0 || target >= data.rows.length
        ? 'Row ' + (cur + 1) + ' has no row ' + off + ' ' + (fn === 'LAG' ? 'before' : 'after') + ' it, so ' + fn + ' gives NULL. Click another row.'
        : fn + '(price, ' + off + ') on row ' + (cur + 1) + ' copies the price from row ' + (target + 1) + ' (' + data.rows[target][1] + '). Click any row.';
      Array.prototype.forEach.call(out.querySelectorAll('tbody tr'), function (tr, i) { tr.style.cursor = 'pointer'; tr.onclick = function () { cur = i; draw(); }; });
    }
    host.appendChild(el('div', { class: 'w-row' }, [seg([['LAG', 'LAG (look back)'], ['LEAD', 'LEAD (look ahead)']], fn, function (v) { fn = v; load(); }), seg([[1, '1 row'], [2, '2 rows']], off, function (v) { off = v; load(); })]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(out);
    load();
  });

  /* 8.4 A recursive CTE, one round at a time */
  reg('recursion-rounds', function (host) {
    var ROUNDS = null, shown = 0;
    var tree = el('div', { class: 'w-org' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg ok' });
    var next = el('button', { class: 'btn primary', type: 'button', onclick: function () { if (shown < ROUNDS.length) shown++; draw(); } });
    var reset = el('button', { class: 'btn', type: 'button', text: '↺ Start again', onclick: function () { shown = 0; draw(); } });
    var q = 'WITH RECURSIVE chain AS (\n  SELECT id, name, manager_id, 1 AS level\n  FROM employees WHERE manager_id IS NULL AND department_id IS NOT NULL\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id, c.level + 1\n  FROM employees e JOIN chain c ON e.manager_id = c.id\n)\nSELECT id, name, manager_id, level FROM chain ORDER BY level, id;';
    host.appendChild(el('div', { class: 'w-sql', text: q }));
    function draw() {
      next.textContent = shown === 0 ? 'Run the anchor ▶' : shown < ROUNDS.length ? 'Run the recursive part again ▶' : 'No new rows: finished';
      next.disabled = shown >= ROUNDS.length;
      var have = [];
      ROUNDS.slice(0, shown).forEach(function (r) { have = have.concat(r); });
      var newest = shown ? ROUNDS[shown - 1] : [];
      tree.innerHTML = '';
      function branch(parentId) {
        var kids = have.filter(function (r) { return parentId === null ? r[3] === 1 : r[2] === parentId; });
        if (!kids.length) return null;
        return el('ul', null, kids.map(function (k) {
          return el('li', null, [el('span', { class: 'w-org-name' + (newest.indexOf(k) >= 0 ? ' on' : ''), text: k[1] })].concat(branch(k[0]) ? [branch(k[0])] : []));
        }));
      }
      var b = branch(null);
      if (b) tree.appendChild(b);
      out.innerHTML = '';
      if (shown) out.appendChild(tbl(['id', 'name', 'manager_id', 'level'], have, { small: true, caption: 'rows so far', rowClass: function (i, r) { return newest.indexOf(r) >= 0 ? 'new' : ''; } }));
      msg.textContent = shown === 0 ? 'Press the button to run the anchor: the starting rows.'
        : shown === 1 ? 'The anchor found the boss. Now the recursive part looks for anyone whose manager is in the newest rows.'
        : shown < ROUNDS.length ? 'Round ' + (shown - 1) + ' added ' + newest.length + ' row' + (newest.length === 1 ? '' : 's') + ' (highlighted). Only these new rows feed the next round.'
        : 'Round ' + (shown - 1) + ' added the last ' + newest.length + '. The next round would find nobody, so the query stops with ' + have.length + ' rows.';
    }
    host.appendChild(el('div', { class: 'w-row' }, [next, reset]));
    host.appendChild(msg);
    host.appendChild(el('div', { class: 'w-tables' }, [tree, out]));
    run(q, 'company').then(function (t) {
      ROUNDS = [];
      t.rows.forEach(function (r) { var lv = Number(r[3]); (ROUNDS[lv - 1] = ROUNDS[lv - 1] || []).push(r); });
      draw();
    }, function (e) { fail(out, e); });
  });

  /* 8.5 Views stacked in layers */
  reg('view-layers', function (host) {
    var SETUP = 'CREATE VIEW order_totals AS\nSELECT o.id AS order_id, o.customer_id, o.status, SUM(oi.quantity * oi.unit_price) AS total\nFROM orders o JOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id, o.customer_id, o.status;\n\nCREATE VIEW customer_spend AS\nSELECT c.name, COUNT(*) AS orders, SUM(t.total) AS spent\nFROM order_totals t JOIN customers c ON c.id = t.customer_id\nWHERE t.status <> \'cancelled\'\nGROUP BY c.id, c.name;\n';
    var LAYERS = [
      { name: 'customer_spend', kind: 'view', reads: 'order_totals + customers', sql: 'SELECT * FROM customer_spend ORDER BY spent DESC;' },
      { name: 'order_totals', kind: 'view', reads: 'orders + order_items', sql: 'SELECT * FROM order_totals ORDER BY order_id;' },
      { name: 'orders, order_items, customers', kind: 'tables', reads: 'the stored rows', sql: 'SELECT * FROM order_items ORDER BY order_id, book_id;' }
    ];
    var pick = 0;
    var stack = el('div', { class: 'w-layers' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg ok' });
    function draw() {
      stack.innerHTML = '';
      LAYERS.forEach(function (l, i) {
        stack.appendChild(el('button', { type: 'button', class: 'w-layer ' + l.kind + (i === pick ? ' on' : ''), onclick: function () { pick = i; draw(); } }, [
          el('b', { text: l.name }), el('span', { text: l.kind === 'view' ? 'view: reads ' + l.reads : 'tables: ' + l.reads })
        ]));
      });
      var l = LAYERS[pick];
      code.textContent = l.sql;
      msg.textContent = l.kind === 'view' ? 'Selecting from ' + l.name + ' runs its query, which reads ' + l.reads + '. Nothing is stored in the view itself.' : 'Only the tables at the bottom hold data. Every view above is worked out from them when you ask.';
      out.innerHTML = '';
      out.appendChild(el('div', { class: 'w-msg', text: 'Running…' }));
      sqlRun(SETUP + l.sql, 'bookshop').then(function (res) {
        var t = lastTable(res);
        out.innerHTML = '';
        if (res.error || !t) return fail(out, new Error(String(res.error || 'No result')));
        out.appendChild(tbl(t.columns, t.rows.slice(0, 8), { small: true, caption: t.rows.length > 8 ? 'first 8 of ' + t.rows.length + ' rows' : '' }));
      });
    }
    host.appendChild(el('div', { class: 'w-tables' }, [stack, el('div', null, [code, msg, out])]));
    draw();
  });

  /* 8.6 Click into a JSON value to get the path */
  reg('json-explorer', function (host) {
    var data = dsTable('profiles', 'profiles');
    var who = 0, path = ['device'];
    var tree = el('div', { class: 'w-json' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var people = seg(data.rows.map(function (r, i) { return [i, r[1]]; }), who, function (v) { who = v; draw(); });
    function expr(p, asText) {
      var parts = p.map(function (k) { return typeof k === 'number' ? String(k) : "'" + k + "'"; });
      return 'settings' + parts.map(function (k, i) { return (i === parts.length - 1 && asText ? ' ->> ' : ' -> ') + k; }).join('');
    }
    function node(v, p) {
      var same = JSON.stringify(p) === JSON.stringify(path);
      if (v && typeof v === 'object') {
        var keys = Array.isArray(v) ? v.map(function (_, i) { return i; }) : Object.keys(v);
        var open = Array.isArray(v) ? '[' : '{', close = Array.isArray(v) ? ']' : '}';
        var box = el('div', { class: 'w-json-obj' + (same ? ' on' : '') });
        var head = el('span', { class: 'w-json-brace', text: open });
        if (p.length) { head.style.cursor = 'pointer'; head.onclick = function (e) { e.stopPropagation(); path = p; draw(); }; }
        box.appendChild(head);
        keys.forEach(function (k) {
          var line = el('div', { class: 'w-json-line' }, [el('span', { class: 'w-json-key', text: (Array.isArray(v) ? k : '"' + k + '"') + ': ' }), node(v[k], p.concat([k]))]);
          box.appendChild(line);
        });
        box.appendChild(el('span', { class: 'w-json-brace', text: close }));
        return box;
      }
      return el('span', { class: 'w-json-val' + (same ? ' on' : ''), text: JSON.stringify(v), onclick: function (e) { e.stopPropagation(); path = p; draw(); } });
    }
    function draw() {
      var json = JSON.parse(data.rows[who][2]);
      tree.innerHTML = '';
      tree.appendChild(node(json, []));
      var q = 'SELECT name,\n       ' + expr(path, false) + ' AS as_json,\n       ' + expr(path, true) + ' AS as_value\nFROM profiles\nWHERE id = ' + data.rows[who][0] + ';';
      code.textContent = q;
      out.innerHTML = '';
      run(q, 'profiles').then(function (t) { out.appendChild(tbl(t.columns, t.rows, { small: true })); }, function (e) { fail(out, e); });
    }
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Profile:' }), people]));
    host.appendChild(el('div', { class: 'w-tables' }, [tree, el('div', null, [code, out, el('div', { class: 'w-msg ok', text: 'Click any value or bracket in the JSON. -> keeps JSON; ->> gives a plain value.' })])]));
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'window-partition', db: 'company', code: 'SELECT department_id AS dept, name, salary, RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS result FROM employees WHERE department_id IS NOT NULL ORDER BY dept, salary DESC;' },
    { name: 'frame-slider', db: 'bookshop', engine: 'sqlite', code: "WITH monthly AS (SELECT strftime('%Y-%m', o.order_date) AS month, COUNT(DISTINCT o.id) AS orders FROM orders o GROUP BY strftime('%Y-%m', o.order_date)) SELECT month, orders, ROUND(AVG(orders) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS result FROM monthly ORDER BY month;" },
    { name: 'frame-slider', db: 'bookshop', engine: 'postgres', code: "WITH monthly AS (SELECT to_char(o.order_date, 'YYYY-MM') AS month, COUNT(DISTINCT o.id) AS orders FROM orders o GROUP BY to_char(o.order_date, 'YYYY-MM')) SELECT month, orders, SUM(orders) OVER (ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS result FROM monthly ORDER BY month;" },
    { name: 'recursion-rounds', db: 'company', code: 'WITH RECURSIVE chain AS (SELECT id, name, manager_id, 1 AS level FROM employees WHERE manager_id IS NULL AND department_id IS NOT NULL UNION ALL SELECT e.id, e.name, e.manager_id, c.level + 1 FROM employees e JOIN chain c ON e.manager_id = c.id) SELECT COUNT(*), MAX(level) FROM chain;', expect: [[16, 4]] },
    { name: 'view-layers', db: 'bookshop', code: "CREATE VIEW order_totals AS SELECT o.id AS order_id, o.customer_id, o.status, SUM(oi.quantity * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id, o.customer_id, o.status; CREATE VIEW customer_spend AS SELECT c.name, COUNT(*) AS orders, SUM(t.total) AS spent FROM order_totals t JOIN customers c ON c.id = t.customer_id WHERE t.status <> 'cancelled' GROUP BY c.id, c.name; SELECT COUNT(*) FROM customer_spend;" },
    { name: 'json-explorer', db: 'profiles', code: "SELECT settings -> 'app' ->> 'version', settings -> 'tags' ->> 0 FROM profiles WHERE id = 4;", expect: [['1.9', 'fiction']] }
  ]);
})();

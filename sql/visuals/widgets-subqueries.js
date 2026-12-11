/*
 * Chapter 5 (Subqueries, sets and CTEs) widgets for the SQL course.
 * The ones that show results run real SQL on the learner's engine (sqlRun).
 */
(function () {
  'use strict';
  function rowsOf(db, table) {
    var d = dsTable(db, table);
    return d.rows.map(function (r) { var o = {}; d.columns.forEach(function (c, i) { o[c] = r[i]; }); return o; });
  }
  function runInto(box, code, db, after) {
    box.innerHTML = '';
    box.appendChild(el('div', { class: 'w-msg', text: 'Running…' }));
    sqlRun(code, db).then(function (res) {
      box.innerHTML = '';
      var t = lastTable(res);
      if (res.error) box.appendChild(el('div', { class: 'w-msg bad', text: String(res.error).split('\n')[0] }));
      else if (t) box.appendChild(tbl(t.columns, t.rows, { small: true }));
      if (after) after(t, res);
    });
  }

  /* 5.1 Nested boxes, evaluated inside out */
  reg('subquery-nest', function (host) {
    var STEPS = [
      { label: 'Inner query', code: 'SELECT AVG(price) FROM books', note: 'The inner box runs first and becomes a single value.' },
      { label: 'Outer query', code: 'SELECT title, price\nFROM books\nWHERE price > (SELECT AVG(price) FROM books)\nORDER BY price DESC', note: 'The value drops into the outer box, which keeps books above it.' }
    ];
    var step = 0;
    var nest = el('div', { class: 'w-nest' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    var btn = el('button', { class: 'btn primary', onclick: function () { step = (step + 1) % 2; draw(); } });
    function draw() {
      btn.textContent = step === 0 ? 'Run the outer query ▶' : '↺ Start again';
      nest.innerHTML = '';
      var inner = el('div', { class: 'w-nest-box inner' + (step === 0 ? ' on' : ' done') }, [el('div', { class: 'w-nest-label', text: '① inner' }), el('code', { text: '(SELECT AVG(price) FROM books)' })]);
      var outer = el('div', { class: 'w-nest-box outer' + (step === 1 ? ' on' : '') }, [
        el('div', { class: 'w-nest-label', text: '② outer' }), el('code', { text: 'SELECT title, price FROM books WHERE price > ' }), inner
      ]);
      nest.appendChild(outer);
      msg.className = 'w-msg ok';
      msg.textContent = STEPS[step].note;
      runInto(out, STEPS[step].code + ';', 'bookshop', function (t) {
        if (step === 0 && t) inner.appendChild(el('span', { class: 'w-nest-val', text: '= ' + Math.round(Number(t.rows[0][0]) * 100) / 100 }));
      });
    }
    host.appendChild(el('div', { class: 'w-row' }, [btn]));
    host.appendChild(nest); host.appendChild(msg); host.appendChild(out);
    draw();
  });

  /* 5.2 / 5.3 EXISTS checked row by row (the outer and inner loops) */
  reg('exists-stepper', function (host) {
    var customers = rowsOf('bookshop', 'customers');
    var orders = rowsOf('bookshop', 'orders');
    var not = false, i = -1;
    var toggle = el('label', { class: 'w-label' }, [el('input', { type: 'checkbox' }), document.createTextNode(' NOT EXISTS')]);
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    var next = el('button', { class: 'btn primary', text: 'Next customer ▶', onclick: function () { if (i < customers.length - 1) i++; draw(); } });
    var all = el('button', { class: 'btn', text: 'Check them all', onclick: function () { i = customers.length - 1; draw(); } });
    var reset = el('button', { class: 'btn', text: '↺ Reset', onclick: function () { i = -1; draw(); } });
    function pend(c) { return orders.filter(function (o) { return o.customer_id === c.id && o.status === 'pending'; }); }
    function draw() {
      not = toggle.firstChild.checked;
      code.textContent = 'SELECT c.name FROM customers c\nWHERE ' + (not ? 'NOT ' : '') + 'EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = \'pending\'\n);';
      var cur = customers[i];
      var found = cur ? pend(cur) : [];
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['id', 'name', 'kept?'], customers.map(function (c, k) {
        if (k > i) return [c.id, c.name, ''];
        var ex = pend(c).length > 0; return [c.id, c.name, (not ? !ex : ex) ? 'yes' : 'no'];
      }), { small: true, caption: 'outer loop: customers', rowClass: function (k) { if (k === i) return 'pick'; if (k > i) return ''; var ex = pend(customers[k]).length > 0; return (not ? !ex : ex) ? 'ok' : 'dim'; } }));
      wrap.appendChild(tbl(['id', 'customer_id', 'status'], orders.filter(function (o) { return cur && o.customer_id === cur.id; }).map(function (o) { return [o.id, o.customer_id, o.status]; }), {
        small: true, caption: cur ? 'inner query for customer ' + cur.id : 'inner query', rowClass: function (k, r) { return r[2] === 'pending' ? 'ok' : 'dim'; }
      }));
      msg.className = 'w-msg ok';
      msg.textContent = !cur ? 'Press Next. For each customer, the inner query looks for a pending order with their id.' :
        cur.name + ': the inner query finds ' + found.length + ' pending order' + (found.length === 1 ? '' : 's') + ', so EXISTS is ' + (found.length > 0 ? 'TRUE' : 'FALSE') + (not ? ' and NOT EXISTS is ' + (found.length > 0 ? 'FALSE' : 'TRUE') : '') + '.';
    }
    toggle.firstChild.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [next, all, reset, toggle]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 5.5 Venn diagram with live rows */
  reg('set-venn', function (host) {
    var A = { label: 'London customers', sql: "SELECT name FROM customers WHERE city = 'London'" };
    var B = { label: 'customers with a pending or shipped order', sql: "SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status IN ('pending', 'shipped')" };
    var op = 'UNION';
    var row = el('div', { class: 'w-row' });
    var svgBox = el('div', { class: 'w-venn' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    ['UNION ALL', 'UNION', 'INTERSECT', 'EXCEPT'].forEach(function (o) { row.appendChild(el('span', { class: 'w-chip', text: o, 'data-o': o, onclick: function () { op = o; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c.getAttribute('data-o') === op); });
      var fa = op === 'INTERSECT' ? 'none' : '#0e749055', fb = op === 'UNION' || op === 'UNION ALL' ? '#4f46e555' : 'none';
      var mid = op === 'EXCEPT' ? '#fff' : '#155e75aa';
      svgBox.innerHTML = '<svg viewBox="0 0 360 170" width="360" height="170" role="img">' +
        '<defs><clipPath id="vc"><circle cx="140" cy="85" r="70"/></clipPath></defs>' +
        '<circle cx="140" cy="85" r="70" fill="' + fa + '" stroke="#0e7490" stroke-width="3"/>' +
        '<circle cx="220" cy="85" r="70" fill="' + fb + '" stroke="#4f46e5" stroke-width="3"/>' +
        '<circle cx="220" cy="85" r="70" fill="' + mid + '" clip-path="url(#vc)"/>' +
        '<text x="95" y="90" font-size="16" font-weight="700" fill="#1d2233" text-anchor="middle">A</text>' +
        '<text x="265" y="90" font-size="16" font-weight="700" fill="#1d2233" text-anchor="middle">B</text></svg>';
      var q = A.sql + '\n' + op + '\n' + B.sql + '\nORDER BY name';
      code.textContent = '-- A: ' + A.label + '\n-- B: ' + B.label + '\n' + q + ';';
      runInto(out, q + ';', 'bookshop');
    }
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-tables' }, [svgBox, code]));
    host.appendChild(out);
    draw();
  });

  /* 5.6 A CTE as a flow of named steps */
  reg('cte-flow', function (host) {
    var STEPS = [
      { name: 'order_totals', sql: "SELECT o.id, o.customer_id, SUM(oi.quantity * oi.unit_price) AS total\n  FROM orders o JOIN order_items oi ON oi.order_id = o.id\n  WHERE o.status <> 'cancelled'\n  GROUP BY o.id, o.customer_id" },
      { name: 'customer_totals', sql: 'SELECT customer_id, COUNT(*) AS orders, SUM(total) AS spent\n  FROM order_totals\n  GROUP BY customer_id' },
      { name: '(final SELECT)', sql: 'SELECT c.name, ct.orders, ct.spent\nFROM customer_totals ct JOIN customers c ON c.id = ct.customer_id\nORDER BY ct.spent DESC LIMIT 5' }
    ];
    var pick = 0;
    var flow = el('div', { class: 'w-stage' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    function query(k) {
      var n = Math.min(k + 1, 2);
      var withs = STEPS.slice(0, n).map(function (s) { return s.name + ' AS (\n  ' + s.sql + '\n)'; });
      var last = k < 2 ? 'SELECT * FROM ' + STEPS[k].name + ' LIMIT 8' : STEPS[2].sql;
      return 'WITH ' + withs.join(',\n') + '\n' + last + ';';
    }
    function draw() {
      flow.innerHTML = '';
      STEPS.forEach(function (s, k) {
        if (k) flow.appendChild(el('span', { class: 'w-arrow', text: '→' }));
        flow.appendChild(el('span', { class: 'st' + (k === pick ? ' on' : k < pick ? ' done' : ''), text: s.name, style: 'cursor:pointer', onclick: function () { pick = k; draw(); } }));
      });
      code.textContent = query(pick);
      msg.className = 'w-msg ok';
      msg.textContent = pick < 2 ? 'This is what the step "' + STEPS[pick].name + '" holds (first rows). Click the next step.' : 'The final SELECT reads the last step like a table.';
      runInto(out, query(pick), 'bookshop');
    }
    host.appendChild(el('div', { class: 'w-label', text: 'Click a step to see what it produces:' }));
    host.appendChild(flow); host.appendChild(msg); host.appendChild(code); host.appendChild(out);
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'set-venn', code: "SELECT name FROM customers WHERE city = 'London' EXCEPT SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status IN ('pending', 'shipped') ORDER BY name;" },
    { name: 'cte-flow', code: "WITH order_totals AS (SELECT o.id, o.customer_id, SUM(oi.quantity * oi.unit_price) AS total FROM orders o JOIN order_items oi ON oi.order_id = o.id WHERE o.status <> 'cancelled' GROUP BY o.id, o.customer_id), customer_totals AS (SELECT customer_id, COUNT(*) AS orders, SUM(total) AS spent FROM order_totals GROUP BY customer_id) SELECT c.name, ct.orders, ct.spent FROM customer_totals ct JOIN customers c ON c.id = ct.customer_id ORDER BY ct.spent DESC LIMIT 5;" }
  ]);
})();

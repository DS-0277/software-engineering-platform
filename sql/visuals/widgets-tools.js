/*
 * Chapter 9 (More SQL tools) widgets for the SQL course.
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
  function runInto(box, code, db, opts) {
    opts = opts || {};
    box.innerHTML = '';
    box.appendChild(el('div', { class: 'w-msg', text: 'Running…' }));
    return sqlRun(code, db).then(function (res) {
      box.innerHTML = '';
      var tables = (res.logs || []).filter(function (l) { return l.type === 'table'; });
      if (res.error) box.appendChild(el('div', { class: 'w-msg bad', text: String(res.error).split('\n')[0] }));
      (opts.all ? tables : tables.slice(-1)).forEach(function (t, i) {
        box.appendChild(tbl(t.columns, t.rows, { small: true, caption: opts.captions ? opts.captions[i] : '', rowClass: opts.rowClass, cellClass: opts.cellClass }));
      });
      return res;
    });
  }
  var PG = function () { return window.SQL_ENGINE === 'postgres'; };
  var EXPLAIN = function () { return PG() ? 'SET enable_seqscan = off;\nEXPLAIN ' : 'EXPLAIN QUERY PLAN\n'; };

  /* 9.1 Full scan vs index lookup */
  reg('index-race', function (host) {
    var N = 64;
    var ids = []; for (var i = 1; i <= N; i++) ids.push(i * 7 % 101);
    var sorted = ids.slice().sort(function (a, b) { return a - b; });
    var target = ids[41];
    var scanStep = -1, lo = 0, hi = N - 1, mid = -1, idxSteps = 0, idxDone = false, scanDone = false, timer = null;
    var scanBox = el('div', { class: 'w-race-cells' });
    var idxBox = el('div', { class: 'w-race-cells' });
    var scanMsg = el('div', { class: 'w-msg' });
    var idxMsg = el('div', { class: 'w-msg' });
    var pick = el('select', { class: 'w-select', onchange: function () { target = Number(pick.value); reset(); } }, sorted.map(function (v) { var o = el('option', { text: String(v) }); o.value = v; if (v === target) o.selected = true; return o; }));
    var go = el('button', { class: 'btn primary', type: 'button', text: 'Race ▶', onclick: function () { reset(); timer = setInterval(tick, 90); } });
    function reset() { clearInterval(timer); scanStep = -1; lo = 0; hi = N - 1; mid = -1; idxSteps = 0; idxDone = false; scanDone = false; draw(); }
    function tick() {
      if (!scanDone) { scanStep++; if (ids[scanStep] === target || scanStep >= N - 1) scanDone = true; }
      if (!idxDone) {
        mid = (lo + hi) >> 1; idxSteps++;
        if (sorted[mid] === target) idxDone = true; else if (sorted[mid] < target) lo = mid + 1; else hi = mid - 1;
      }
      draw();
      if (scanDone && idxDone) clearInterval(timer);
    }
    function draw() {
      scanBox.innerHTML = ''; idxBox.innerHTML = '';
      ids.forEach(function (v, i) { scanBox.appendChild(el('span', { class: 'w-race-cell' + (i < scanStep ? ' seen' : '') + (i === scanStep ? (v === target ? ' hit' : ' on') : ''), text: String(v) })); });
      sorted.forEach(function (v, i) { idxBox.appendChild(el('span', { class: 'w-race-cell' + (i === mid ? (v === target ? ' hit' : ' on') : '') + (i < lo || i > hi ? ' out' : ''), text: String(v) })); });
      scanMsg.textContent = 'Full table scan: ' + (scanStep + 1) + ' row' + (scanStep === 0 ? '' : 's') + ' read' + (scanDone ? ' — found.' : '…');
      idxMsg.textContent = 'Index lookup: ' + idxSteps + ' step' + (idxSteps === 1 ? '' : 's') + (idxDone ? ' — found. Each step halves what is left.' : '…');
      scanMsg.className = 'w-msg' + (scanDone ? ' ok' : ''); idxMsg.className = 'w-msg' + (idxDone ? ' ok' : '');
    }
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Find id:' }), pick, go]));
    host.appendChild(el('div', { class: 'w-label', text: 'The table, in the order rows were added' })); host.appendChild(scanBox); host.appendChild(scanMsg);
    host.appendChild(el('div', { class: 'w-label', text: 'The index: the same ids, kept sorted' })); host.appendChild(idxBox); host.appendChild(idxMsg);
    host.appendChild(el('div', { class: 'w-msg', text: 'With a million rows a scan reads up to 1,000,000; the index needs about 20 steps.' }));
    draw();
  });

  /* 9.2 Before and after: the plan for a slow and a fast version */
  reg('plan-compare', function (host) {
    var PAIRS = {
      bare: { label: 'Function vs bare column', setup: 'CREATE INDEX idx_orders_date ON orders (order_date);\n',
        slow: function () { return "SELECT id FROM orders\nWHERE " + (PG() ? "to_char(order_date, 'YYYY-MM')" : "strftime('%Y-%m', order_date)") + " = '2024-03'"; },
        fast: function () { return "SELECT id FROM orders\nWHERE order_date >= '2024-03-01'\n  AND order_date < '2024-04-01'"; } },
      composite: { label: 'Composite index order', setup: 'CREATE INDEX idx_orders_cust_date ON orders (customer_id, order_date);\n',
        slow: function () { return "SELECT id FROM orders\nWHERE order_date >= '2024-06-01'"; },
        fast: function () { return "SELECT id FROM orders\nWHERE customer_id = 3\n  AND order_date >= '2024-06-01'"; } },
      covering: { label: 'SELECT * vs covering index', setup: 'CREATE INDEX idx_books_genre_title ON books (genre, title);\n',
        slow: function () { return "SELECT * FROM books\nWHERE genre = 'Fantasy'"; },
        fast: function () { return "SELECT title FROM books\nWHERE genre = 'Fantasy'"; } }
    };
    var key = 'bare';
    var left = el('div', { class: 'w-col' }), right = el('div', { class: 'w-col' });
    var setupBox = el('div', { class: 'w-sql' });
    function side(box, title, q, good) {
      box.innerHTML = '';
      box.appendChild(el('div', { class: 'w-label', text: title }));
      box.appendChild(el('div', { class: 'w-sql', text: q + ';' }));
      var out = el('div', { class: 'w-scroll' });
      box.appendChild(out);
      runInto(out, PAIRS[key].setup + (PG() ? 'VACUUM books;\n' : '') + EXPLAIN() + q + ';', 'bookshop', {
        cellClass: function (i, j, v) { v = String(v); return /^SCAN |Seq Scan|Filter:/.test(v.trim()) ? 'bad' : /^SEARCH |Index Cond/.test(v.trim()) ? 'ok' : ''; }
      });
    }
    function draw() {
      var p = PAIRS[key];
      setupBox.textContent = p.setup.trim();
      side(left, 'Before', p.slow(), false);
      side(right, 'After', p.fast(), true);
    }
    host.appendChild(el('div', { class: 'w-row' }, [seg(Object.keys(PAIRS).map(function (k) { return [k, PAIRS[k].label]; }), key, function (v) { key = v; draw(); })]));
    host.appendChild(setupBox);
    host.appendChild(el('div', { class: 'w-tables' }, [left, right]));
    host.appendChild(el('div', { class: 'w-msg', text: 'Red lines check every row (or every index entry) one by one; green lines jump straight to the matching rows. These plans come from your engine.' }));
    draw();
  });

  /* 9.3 A trigger chain: one INSERT sets off the rest */
  reg('trigger-chain', function (host) {
    var steps = el('div', { class: 'w-chain' });
    var out = el('div', { class: 'w-tables' });
    var qty = 2;
    function triggersSql() {
      if (PG()) {
        return "CREATE TABLE stock_log (book_id INTEGER, change INTEGER, note TEXT);\n" +
          "CREATE FUNCTION take_stock() RETURNS trigger AS $$ BEGIN UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id; RETURN NEW; END; $$ LANGUAGE plpgsql;\n" +
          "CREATE TRIGGER take_stock AFTER INSERT ON order_items FOR EACH ROW EXECUTE FUNCTION take_stock();\n" +
          "CREATE FUNCTION log_stock() RETURNS trigger AS $$ BEGIN INSERT INTO stock_log VALUES (NEW.id, NEW.stock - OLD.stock, 'sold'); RETURN NEW; END; $$ LANGUAGE plpgsql;\n" +
          "CREATE TRIGGER log_stock AFTER UPDATE OF stock ON books FOR EACH ROW EXECUTE FUNCTION log_stock();\n";
      }
      return "CREATE TABLE stock_log (book_id INTEGER, change INTEGER, note TEXT);\n" +
        "CREATE TRIGGER take_stock AFTER INSERT ON order_items BEGIN UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id; END;\n" +
        "CREATE TRIGGER log_stock AFTER UPDATE OF stock ON books BEGIN INSERT INTO stock_log VALUES (NEW.id, NEW.stock - OLD.stock, 'sold'); END;\n";
    }
    var STEPS = [
      ['You run', 'INSERT INTO order_items … (book 5, quantity Q)'],
      ['Trigger take_stock fires', 'UPDATE books SET stock = stock − Q WHERE id = 5'],
      ['That UPDATE fires log_stock', "INSERT INTO stock_log VALUES (5, −Q, 'sold')"]
    ];
    var shown = 0;
    var btn = el('button', { class: 'btn primary', type: 'button', onclick: function () { shown = shown >= 3 ? 0 : shown + 1; draw(); } });
    function draw() {
      btn.textContent = shown === 0 ? 'Sell ' + qty + ' copies of book 5 ▶' : shown < 3 ? 'Next ▶' : '↺ Start again';
      steps.innerHTML = '';
      STEPS.forEach(function (s, i) {
        steps.appendChild(el('div', { class: 'w-chain-step' + (i < shown ? ' on' : '') }, [el('b', { text: (i + 1) + '. ' + s[0] }), el('code', { text: s[1].replace(/Q/g, qty) })]));
        if (i < 2) steps.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      });
      var sell = shown >= 3 ? 'INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, ' + qty + ', 12.50);\n' : '';
      runInto(out, triggersSql() + sell + 'SELECT id, title, stock FROM books WHERE id = 5;\nSELECT * FROM stock_log;', 'bookshop', {
        all: true, captions: ['books', 'stock_log'],
        rowClass: function () { return shown >= 3 ? 'new' : ''; }
      });
    }
    host.appendChild(el('div', { class: 'w-row' }, [btn]));
    host.appendChild(steps);
    host.appendChild(el('div', { class: 'w-msg', text: 'All three happen inside your one INSERT statement. The tables below change once the chain is complete.' }));
    host.appendChild(out);
    draw();
  });

  /* 9.4 A generated column keeps up by itself */
  reg('generated-live', function (host) {
    var q = el('input', { type: 'range', class: 'w-range', min: 0, max: 10, value: 3, oninput: draw });
    var p = el('input', { type: 'range', class: 'w-range', min: 50, max: 2000, step: 50, value: 250, oninput: draw });
    var lq = el('span', { class: 'w-label' }), lp = el('span', { class: 'w-label' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var t = null;
    function draw() {
      var qty = Number(q.value), price = (Number(p.value) / 100).toFixed(2);
      lq.textContent = 'quantity = ' + qty; lp.textContent = 'unit_price = ' + price;
      var sql = 'CREATE TABLE basket (\n  item TEXT, quantity INTEGER, unit_price NUMERIC(10,2),\n  line_total NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED\n);\nINSERT INTO basket (item, quantity, unit_price) VALUES (\'Notebook\', 1, 1.00), (\'Pen\', 10, 0.80);\nUPDATE basket SET quantity = ' + qty + ', unit_price = ' + price + " WHERE item = 'Notebook';\nSELECT * FROM basket ORDER BY item;";
      code.textContent = 'UPDATE basket SET quantity = ' + qty + ', unit_price = ' + price + " WHERE item = 'Notebook';\nSELECT * FROM basket ORDER BY item;   -- line_total is never written by you";
      clearTimeout(t);
      t = setTimeout(function () { runInto(out, sql, 'empty', { cellClass: function (i, j) { return j === 3 ? 'pick' : ''; }, rowClass: function (i) { return i === 0 ? 'on' : ''; } }); }, 120);
    }
    host.appendChild(el('div', { class: 'w-row' }, [lq, q]));
    host.appendChild(el('div', { class: 'w-row' }, [lp, p]));
    host.appendChild(code); host.appendChild(out);
    draw();
  });

  /* 9.5 Messy vs clean, one fix at a time */
  reg('messy-clean', function (host) {
    var FIXES = [
      { label: 'Capital keywords', apply: function (s) { return s.replace(/\b(select|from|where|join|on|and|group by|order by|limit|as|desc|sum)\b/g, function (k) { return k.toUpperCase(); }); } },
      { label: 'JOIN … ON, not commas', apply: function (s) { return s.replace(/from customers c,\s*orders o,\s*order_items oi where o\.customer_id=c\.id and oi\.order_id=o\.id and/i, 'from customers c join orders o on o.customer_id=c.id join order_items oi on oi.order_id=o.id where'); } },
      { label: 'Name the column', apply: function (s) { return s.replace(/(sum\(oi\.quantity\s?\*\s?oi\.unit_price\))/i, '$1 as total_spent').replace(/order by 2/i, 'order by total_spent').replace(/group by 1/i, 'group by c.id, c.name'); } },
      { label: 'Spaces around operators', apply: function (s) { return s.replace(/([\w.)])(=|<>|\*)([\w.'(])/g, '$1 $2 $3').replace(/,(\S)/g, ', $1'); } },
      { label: 'One clause per line', apply: function (s) { return s.replace(/\s+(from|join|where|group by|order by|limit)\b/gi, function (m, k) { return '\n' + (/^join$/i.test(k) ? '' : '') + k; }).replace(/\s+(and)\b/gi, '\n  $1'); } },
      { label: 'A comment that says why', apply: function (s) { return "-- Top 3 customers by spend; cancelled orders don't count\n" + s; } }
    ];
    var MESSY = "select c.name,sum(oi.quantity*oi.unit_price) from customers c,orders o,order_items oi where o.customer_id=c.id and oi.order_id=o.id and o.status<>'cancelled' group by 1 order by 2 desc limit 3;";
    var on = FIXES.map(function () { return false; });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var boxes = el('div', { class: 'w-row' });
    var last = '';
    function current() {
      // apply in a fixed order so the result is the same whatever order boxes are ticked
      var s = MESSY;
      [1, 2, 0, 3, 4, 5].forEach(function (i) { if (on[i]) s = FIXES[i].apply(s); });
      return s;
    }
    function draw() {
      var s = current();
      code.textContent = s;
      if (s !== last) { last = s; runInto(out, s, 'bookshop'); }
    }
    FIXES.forEach(function (f, i) {
      var cb = el('input', { type: 'checkbox', onchange: function () { on[i] = cb.checked; draw(); } });
      boxes.appendChild(el('label', { class: 'w-label w-check' }, [cb, document.createTextNode(' ' + f.label)]));
    });
    var all = el('button', { class: 'btn small', type: 'button', text: 'Apply all', onclick: function () { Array.prototype.forEach.call(boxes.querySelectorAll('input'), function (cb, i) { cb.checked = true; on[i] = true; }); draw(); } });
    host.appendChild(boxes);
    host.appendChild(el('div', { class: 'w-row' }, [all]));
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-msg ok', text: 'The result never changes. Only how easy it is to read.' }));
    host.appendChild(out);
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'plan-compare', db: 'bookshop', engine: 'sqlite', code: "CREATE INDEX idx_orders_date ON orders (order_date); EXPLAIN QUERY PLAN SELECT id FROM orders WHERE order_date >= '2024-03-01' AND order_date < '2024-04-01';" },
    { name: 'plan-compare', db: 'bookshop', engine: 'postgres', code: "CREATE INDEX idx_books_genre_title ON books (genre, title); VACUUM books; SET enable_seqscan = off; EXPLAIN SELECT title FROM books WHERE genre = 'Fantasy';" },
    { name: 'trigger-chain', db: 'bookshop', engine: 'sqlite', code: "CREATE TABLE stock_log (book_id INTEGER, change INTEGER, note TEXT); CREATE TRIGGER take_stock AFTER INSERT ON order_items BEGIN UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id; END; CREATE TRIGGER log_stock AFTER UPDATE OF stock ON books BEGIN INSERT INTO stock_log VALUES (NEW.id, NEW.stock - OLD.stock, 'sold'); END; INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 2, 12.50); SELECT * FROM stock_log;", expect: [[5, -2, 'sold']] },
    { name: 'trigger-chain', db: 'bookshop', engine: 'postgres', code: "CREATE TABLE stock_log (book_id INTEGER, change INTEGER, note TEXT); CREATE FUNCTION take_stock() RETURNS trigger AS $$ BEGIN UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id; RETURN NEW; END; $$ LANGUAGE plpgsql; CREATE TRIGGER take_stock AFTER INSERT ON order_items FOR EACH ROW EXECUTE FUNCTION take_stock(); CREATE FUNCTION log_stock() RETURNS trigger AS $$ BEGIN INSERT INTO stock_log VALUES (NEW.id, NEW.stock - OLD.stock, 'sold'); RETURN NEW; END; $$ LANGUAGE plpgsql; CREATE TRIGGER log_stock AFTER UPDATE OF stock ON books FOR EACH ROW EXECUTE FUNCTION log_stock(); INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 2, 12.50); SELECT * FROM stock_log;", expect: [[5, -2, 'sold']] },
    { name: 'generated-live', db: 'empty', code: "CREATE TABLE basket (item TEXT, quantity INTEGER, unit_price NUMERIC(10,2), line_total NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED); INSERT INTO basket (item, quantity, unit_price) VALUES ('Notebook', 1, 1.00); UPDATE basket SET quantity = 4, unit_price = 2.50 WHERE item = 'Notebook'; SELECT line_total FROM basket;", expect: [[10]] }
  ]);
})();

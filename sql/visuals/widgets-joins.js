/*
 * Chapter 4 (Joining tables) widgets for the SQL course.
 */
(function () {
  'use strict';
  function rowsOf(db, table) {
    var d = dsTable(db, table);
    return d.rows.map(function (r) { var o = {}; d.columns.forEach(function (c, i) { o[c] = r[i]; }); return o; });
  }

  /* 4.1 Follow a foreign key: pick an order, see its customer and lines */
  reg('key-follow', function (host) {
    var orders = rowsOf('bookshop', 'orders').slice(0, 10);
    var customers = rowsOf('bookshop', 'customers');
    var items = rowsOf('bookshop', 'order_items');
    var books = rowsOf('bookshop', 'books');
    var pick = 1;
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var o = orders.filter(function (x) { return x.id === pick; })[0];
      var lines = items.filter(function (x) { return x.order_id === pick; });
      wrap.innerHTML = '';
      var ot = tbl(['id', 'customer_id', 'order_date'], orders.map(function (x) { return [x.id, x.customer_id, x.order_date]; }), {
        small: true, caption: 'orders (click a row)', rowClass: function (i) { return orders[i].id === pick ? 'pick' : ''; },
        cellClass: function (i, j) { return j === 1 && orders[i].id === pick ? 'on' : ''; }
      });
      Array.prototype.forEach.call(ot.querySelectorAll('tbody tr'), function (tr, i) { tr.style.cursor = 'pointer'; tr.addEventListener('click', function () { pick = orders[i].id; draw(); }); });
      wrap.appendChild(ot);
      wrap.appendChild(tbl(['id', 'name', 'city'], customers.map(function (c) { return [c.id, c.name, c.city]; }), {
        small: true, caption: 'customers', rowClass: function (i) { return customers[i].id === o.customer_id ? 'ok' : 'dim'; }
      }));
      wrap.appendChild(tbl(['order_id', 'book_id', 'title'], lines.map(function (l) { return [l.order_id, l.book_id, books.filter(function (b) { return b.id === l.book_id; })[0].title]; }), {
        small: true, caption: 'order_items for this order', rowClass: function () { return 'ok'; }
      }));
      var c = customers.filter(function (x) { return x.id === o.customer_id; })[0];
      msg.className = 'w-msg ok';
      msg.textContent = 'Order ' + pick + ' has customer_id ' + o.customer_id + ', which points at ' + c.name + ' in customers. ' + lines.length + ' row' + (lines.length === 1 ? '' : 's') + ' in order_items point back at this order.';
    }
    host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 4.2 Join animator: rows pair up one at a time */
  reg('join-animator', function (host) {
    var books = rowsOf('bookshop', 'books').filter(function (b) { return b.id <= 8 || b.id === 20; });
    var authors = rowsOf('bookshop', 'authors').filter(function (a) { return a.id <= 4 || a.id === 9; });
    var i = -1, timer = null;
    var code = el('div', { class: 'w-sql', text: 'SELECT b.title, a.name\nFROM books b\nJOIN authors a ON b.author_id = a.id;' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    var stepBtn = el('button', { class: 'btn primary', text: 'Next book ▶', onclick: function () { stop(); step(); } });
    var playBtn = el('button', { class: 'btn', text: '▶ Play', onclick: function () { if (timer) { stop(); return; } playBtn.textContent = '❚❚ Pause'; timer = setInterval(function () { if (!step()) stop(); }, 900); } });
    var resetBtn = el('button', { class: 'btn', text: '↺ Reset', onclick: function () { stop(); i = -1; draw(); } });
    function stop() { if (timer) clearInterval(timer); timer = null; playBtn.textContent = '▶ Play'; }
    function step() { if (i >= books.length - 1) return false; i++; draw(); return true; }
    function draw() {
      var cur = books[i];
      var match = cur ? authors.filter(function (a) { return a.id === cur.author_id; })[0] : null;
      var result = books.slice(0, i + 1).map(function (b) { var a = authors.filter(function (x) { return x.id === b.author_id; })[0]; return a ? [b.title, a.name] : null; }).filter(Boolean);
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['title', 'author_id'], books.map(function (b) { return [b.title, b.author_id]; }), { small: true, caption: 'books', rowClass: function (k) { return k === i ? 'pick' : k < i ? 'dim' : ''; } }));
      wrap.appendChild(tbl(['id', 'name'], authors.map(function (a) { return [a.id, a.name]; }), { small: true, caption: 'authors', rowClass: function (k) { return match && authors[k].id === match.id ? 'ok' : ''; } }));
      wrap.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      wrap.appendChild(tbl(['title', 'name'], result, { small: true, caption: 'result', rowClass: function (k) { return k === result.length - 1 && match ? 'new' : ''; } }));
      msg.className = 'w-msg ' + (cur && !match ? 'bad' : 'ok');
      msg.textContent = !cur ? 'Press Next: for each book, the database looks for the author whose id equals author_id.' :
        match ? cur.title + ': author_id ' + cur.author_id + ' matches ' + match.name + '. A row is added.' :
        cur.title + ': author_id is NULL, nothing matches, so an INNER JOIN drops it.' + (i === books.length - 1 ? ' Notice Elena Ferrante (id 9) never matched either.' : '');
    }
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-row' }, [stepBtn, playBtn, resetBtn]));
    host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 4.3 INNER / LEFT / RIGHT / FULL side by side */
  reg('join-compare', function (host) {
    var A = [[1, 'Ada'], [2, 'Ben'], [3, 'Cleo'], [4, 'Dev']];
    var B = [[1, 'Algebra'], [3, 'Biology'], [3, 'Art'], [5, 'Drama']];
    var kind = 'LEFT';
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    ['INNER', 'LEFT', 'RIGHT', 'FULL OUTER'].forEach(function (k) { row.appendChild(el('span', { class: 'w-chip', text: k + ' JOIN', 'data-k': k, onclick: function () { kind = k; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c.getAttribute('data-k') === kind); });
      code.textContent = 'SELECT s.id, s.name, c.title\nFROM students s\n' + kind + ' JOIN clubs c ON c.student_id = s.id;';
      var out = [], cls = [];
      var usedB = {};
      A.forEach(function (a) {
        var m = B.filter(function (b, j) { if (b[0] === a[0]) { usedB[j] = true; return true; } return false; });
        if (m.length) m.forEach(function (b) { out.push([a[0], a[1], b[1]]); cls.push('ok'); });
        else if (kind === 'LEFT' || kind === 'FULL OUTER') { out.push([a[0], a[1], null]); cls.push('new'); }
      });
      if (kind === 'RIGHT' || kind === 'FULL OUTER') B.forEach(function (b, j) { if (!usedB[j]) { out.push([null, null, b[1]]); cls.push('new'); } });
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['id', 'name'], A, { small: true, caption: 'students (left)' }));
      wrap.appendChild(tbl(['student_id', 'title'], B, { small: true, caption: 'clubs (right)' }));
      wrap.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      wrap.appendChild(tbl(['s.id', 's.name', 'c.title'], out, { small: true, caption: kind + ' JOIN: ' + out.length + ' rows', rowClass: function (i) { return cls[i]; } }));
      msg.className = 'w-msg ok';
      msg.textContent = { INNER: 'Only matching pairs. Cleo matches twice, so she appears twice. Ben, Dev and Drama have no partner and vanish.', LEFT: 'Every student is kept. Ben and Dev have no club, so c.title is NULL (blue rows).', RIGHT: 'Every club is kept. Drama has no student (id 5 does not exist), so the student columns are NULL.', 'FULL OUTER': 'Everything is kept from both sides, with NULLs wherever there was no partner.' }[kind];
    }
    host.appendChild(row); host.appendChild(code); host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 4.5 Org chart drawn from the self join */
  reg('org-chart', function (host) {
    var emp = rowsOf('company', 'employees');
    var code = el('div', { class: 'w-sql', text: 'SELECT e.name, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.id;' });
    var box = el('div', { class: 'w-org' });
    var msg = el('div', { class: 'w-msg' });
    var sel = null;
    function kids(id) { return emp.filter(function (e) { return e.manager_id === id; }); }
    function node(e) {
      var k = kids(e.id);
      var chain = [];
      var cur = sel && emp.filter(function (x) { return x.id === sel; })[0];
      while (cur) { chain.push(cur.id); cur = emp.filter(function (x) { return x.id === cur.manager_id; })[0]; }
      var on = chain.indexOf(e.id) !== -1;
      var label = el('span', { class: 'w-org-name' + (on ? ' on' : ''), text: e.name, title: e.title || '', onclick: function () { sel = e.id; draw(); } });
      return el('li', null, [label, el('span', { class: 'w-org-title', text: ' ' + (e.title || '') })].concat(k.length ? [el('ul', null, k.map(node))] : []));
    }
    function draw() {
      box.innerHTML = '';
      var roots = emp.filter(function (e) { return e.manager_id === null; });
      box.appendChild(el('ul', null, roots.map(node)));
      var s = sel && emp.filter(function (x) { return x.id === sel; })[0];
      var m = s && emp.filter(function (x) { return x.id === s.manager_id; })[0];
      msg.className = 'w-msg ok';
      msg.textContent = !s ? 'Click a name to follow manager_id up the tree.' : m ? s.name + ' has manager_id ' + s.manager_id + ', which is ' + m.name + '. That one row of the self join is: (' + s.name + ', ' + m.name + ').' : s.name + ' has no manager (manager_id is NULL), so only a LEFT self join shows them.';
    }
    host.appendChild(code); host.appendChild(msg); host.appendChild(box);
    draw();
  });

  /* 4.6 Fan-out: totals going wrong */
  reg('fanout-lab', function (host) {
    var depts = rowsOf('company', 'departments');
    var emp = rowsOf('company', 'employees');
    var proj = rowsOf('company', 'projects');
    var withProj = true;
    var toggle = el('label', { class: 'w-label' }, [el('input', { type: 'checkbox', checked: 'checked' }), document.createTextNode(' also JOIN projects')]);
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      withProj = toggle.firstChild.checked;
      code.textContent = 'SELECT d.name, COUNT(*) AS joined_rows, SUM(e.salary) AS salaries\nFROM departments d\nJOIN employees e ON e.department_id = d.id' + (withProj ? '\nJOIN projects p ON p.department_id = d.id' : '') + '\nGROUP BY d.id, d.name;';
      var rows = [];
      depts.forEach(function (d) {
        var es = emp.filter(function (e) { return e.department_id === d.id; });
        var ps = proj.filter(function (p) { return p.department_id === d.id; });
        if (!es.length || (withProj && !ps.length)) return;
        var mult = withProj ? ps.length : 1;
        var real = es.reduce(function (a, e) { return a + e.salary; }, 0);
        rows.push([d.name, es.length + (withProj ? ' × ' + ps.length + ' = ' + es.length * mult : ''), real * mult, real]);
      });
      out.innerHTML = '';
      out.appendChild(tbl(['department', 'employees × projects', 'SUM(salary)', 'true total'], rows, { small: true, cellClass: function (i, j) { return j === 2 && rows[i][2] !== rows[i][3] ? 'bad' : j === 2 ? 'ok' : ''; } }));
      msg.className = 'w-msg ' + (withProj ? 'bad' : 'ok');
      msg.textContent = withProj ? 'Every employee is paired with every project of the department, so each salary is added once per project. Red totals are wrong.' : 'With one "many" table, each salary is added exactly once.';
    }
    toggle.firstChild.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [toggle]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(out);
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'fanout-lab', db: 'company', sql: 'SELECT d.name, SUM(e.salary) FROM departments d JOIN employees e ON e.department_id = d.id JOIN projects p ON p.department_id = d.id WHERE d.id = 2 GROUP BY d.id, d.name;', expect: [['Engineering', 1488000]] }
  ]);
})();

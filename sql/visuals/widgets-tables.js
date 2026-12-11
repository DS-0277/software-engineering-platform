/*
 * Chapter 6 (Creating tables) widgets for the SQL course.
 */
(function () {
  'use strict';

  /* 6.2 Try to insert bad rows; the real engine decides */
  reg('constraint-tester', function (host) {
    var DDL = "CREATE TABLE members (\n  id    INTEGER PRIMARY KEY,\n  email TEXT NOT NULL UNIQUE,\n  age   INTEGER CHECK (age >= 16),\n  plan  TEXT NOT NULL DEFAULT 'basic'\n);\nINSERT INTO members (id, email, age) VALUES (1, 'ada@example.com', 36);";
    var TRIES = [
      ['A good row', "INSERT INTO members (id, email, age) VALUES (2, 'ben@example.com', 20)"],
      ['No email', "INSERT INTO members (id, email, age) VALUES (2, NULL, 20)"],
      ['Same email as Ada', "INSERT INTO members (id, email, age) VALUES (2, 'ada@example.com', 20)"],
      ['Too young', "INSERT INTO members (id, email, age) VALUES (2, 'kid@example.com', 12)"],
      ['Same id as Ada', "INSERT INTO members (id, email, age) VALUES (1, 'cleo@example.com', 30)"],
      ['Age unknown', "INSERT INTO members (id, email, age) VALUES (2, 'dev@example.com', NULL)"]
    ];
    var pick = 0;
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var msg = el('div', { class: 'w-msg' });
    var out = el('div', { class: 'w-scroll' });
    TRIES.forEach(function (t, i) { row.appendChild(el('span', { class: 'w-chip', text: t[0], 'data-i': i, onclick: function () { pick = i; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', Number(c.getAttribute('data-i')) === pick); });
      code.textContent = TRIES[pick][1] + ';';
      msg.className = 'w-msg'; msg.textContent = 'Asking the database…';
      out.innerHTML = '';
      sqlRun(DDL + '\n' + TRIES[pick][1] + ';\nSELECT * FROM members ORDER BY id;', 'empty').then(function (res) {
        var t = lastTable(res);
        if (res.error) {
          msg.className = 'w-msg bad';
          msg.textContent = 'Refused: ' + String(res.error).split('\n')[0].replace(/^Error on line \d+( \(near "[^"]*"\))?: /, '');
        } else {
          msg.className = 'w-msg ok';
          msg.textContent = pick === 5 ? 'Accepted! A CHECK only fails when its condition is FALSE; with NULL it is UNKNOWN, so the row gets in.' : 'Accepted. Notice plan was filled in by its DEFAULT.';
          if (t) out.appendChild(tbl(t.columns, t.rows, { small: true, rowClass: function (i, r) { return r[0] === 2 ? 'new' : ''; } }));
        }
      });
    }
    host.appendChild(el('div', { class: 'w-sql', text: DDL }));
    host.appendChild(el('div', { class: 'w-label', text: 'Try to insert:' }));
    host.appendChild(row); host.appendChild(code); host.appendChild(msg); host.appendChild(out);
    draw();
  });

  /* 6.3 What happens to the children when a parent is deleted */
  reg('cascade-lab', function (host) {
    var AUTHORS = [[1, 'Ada'], [2, 'Ben']];
    var POSTS = [[10, 1, 'Hello'], [11, 1, 'Again'], [12, 2, 'Hi there']];
    var mode = 'CASCADE', deleted = false;
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    var btn = el('button', { class: 'btn primary', onclick: function () { deleted = !deleted; draw(); } });
    ['NO ACTION', 'CASCADE', 'SET NULL'].forEach(function (m) { row.appendChild(el('span', { class: 'w-chip', text: 'ON DELETE ' + m, 'data-m': m, onclick: function () { mode = m; deleted = false; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c.getAttribute('data-m') === mode); });
      code.textContent = 'posts.author_id INTEGER REFERENCES authors(id) ON DELETE ' + mode + '\n\nDELETE FROM authors WHERE id = 1;';
      btn.textContent = deleted ? '↺ Undo' : 'Delete Ada (id 1) ▶';
      var refused = deleted && mode === 'NO ACTION';
      var a = AUTHORS.map(function (x) { return x.slice(); });
      var p = POSTS.map(function (x) { return x.slice(); });
      var aCls = a.map(function (x) { return deleted && !refused && x[0] === 1 ? 'bad' : x[0] === 1 && deleted ? 'pick' : ''; });
      var pCls = p.map(function (x) {
        if (!deleted || refused || x[1] !== 1) return '';
        return mode === 'CASCADE' ? 'bad' : 'new';
      });
      if (deleted && !refused && mode === 'SET NULL') p.forEach(function (x) { if (x[1] === 1) x[1] = null; });
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['id', 'name'], a, { small: true, caption: 'authors (parent)', rowClass: function (i) { return aCls[i]; } }));
      wrap.appendChild(tbl(['id', 'author_id', 'title'], p, { small: true, caption: 'posts (children)', rowClass: function (i) { return pCls[i]; } }));
      msg.className = 'w-msg ' + (refused ? 'bad' : 'ok');
      msg.textContent = !deleted ? 'Pick a rule, then delete Ada.' :
        refused ? 'Refused: Ada still has posts pointing at her. Delete or move them first.' :
        mode === 'CASCADE' ? 'Ada is deleted, and her two posts (red) are deleted with her.' :
        'Ada is deleted; her posts stay, but their author_id is now NULL (blue).';
    }
    host.appendChild(row); host.appendChild(code);
    host.appendChild(el('div', { class: 'w-row' }, [btn]));
    host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 6.4 ER diagram drawn from a practice database's own schema */
  reg('er-diagram', function (host) {
    var sel = el('select', { class: 'w-select' });
    ['school', 'bookshop', 'company', 'streaming'].forEach(function (d) { sel.appendChild(el('option', { value: d, text: d })); });
    var box = el('div', { class: 'w-er' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var ds = window.SQL_DATASETS[sel.value];
      var tables = ds.tables;
      var W = 190, RH = 22, GAPX = 70, ROWH = 250, LEFT = 50;
      // hand-placed grid spots (column, row) so the links don't cross; unknown tables fill in after
      var SPOTS = {
        school: { teachers: [0, 0], courses: [1, 0], students: [2, 0], enrollments: [1, 1] },
        bookshop: { authors: [0, 0], books: [1, 0], customers: [2, 0], order_items: [1, 1], orders: [2, 1] },
        company: { employees: [0, 0], departments: [1, 0], projects: [2, 0], assignments: [1, 1] },
        streaming: { users: [0, 0], plays: [1, 0], songs: [2, 0], subscriptions: [0, 1] }
      }[sel.value] || {};
      var pos = {}, maxH = 0, maxX = 0, k = 0;
      tables.forEach(function (t) {
        var spot = SPOTS[t.name] || [k % 3, 2 + Math.floor(k++ / 3)];
        var h = (t.columns.length + 1) * RH + 8;
        pos[t.name] = { x: LEFT + spot[0] * (W + GAPX), y: 10 + spot[1] * ROWH, h: h, t: t };
        maxH = Math.max(maxH, pos[t.name].y + h);
        maxX = Math.max(maxX, pos[t.name].x + W);
      });
      var svg = '', links = '';
      function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
      tables.forEach(function (t) {
        var p = pos[t.name];
        svg += '<rect x="' + p.x + '" y="' + p.y + '" width="' + W + '" height="' + p.h + '" rx="8" fill="#fff" stroke="#155e75" stroke-width="2"/>';
        svg += '<rect x="' + p.x + '" y="' + p.y + '" width="' + W + '" height="' + RH + '" rx="8" fill="#155e75"/>';
        svg += '<text x="' + (p.x + 10) + '" y="' + (p.y + 16) + '" fill="#fff" font-size="13" font-weight="700" font-family="monospace">' + esc(t.name) + '</text>';
        t.columns.forEach(function (c, k) {
          var y = p.y + (k + 1) * RH + 16;
          var opts = c[2] || '', isPk = /\bpk\b/.test(opts) || (t.primaryKey || []).indexOf(c[0]) !== -1, ref = (opts.match(/ref (\w+)/) || [])[1];
          svg += '<text x="' + (p.x + 10) + '" y="' + y + '" font-size="12" font-family="monospace" fill="#1d2233">' + (isPk ? '🔑 ' : ref ? '→ ' : '   ') + esc(c[0]) + '</text>';
          svg += '<text x="' + (p.x + W - 8) + '" y="' + y + '" font-size="11" font-family="monospace" fill="#61697f" text-anchor="end">' + esc(c[1]) + '</text>';
          if (ref && pos[ref]) {
            var q = pos[ref], y1 = y - 4, y2 = q.y + RH + 12, x1, x2, c1, c2;
            if (q === p) { // a table pointing at itself: loop round its left side
              x1 = x2 = p.x; c1 = c2 = p.x - 40;
            } else if (Math.abs(q.x - p.x) > W / 2) { // side by side
              var right = q.x > p.x; x1 = right ? p.x + W : p.x; x2 = right ? q.x : q.x + W; c1 = c2 = (x1 + x2) / 2;
            } else { // above or below: go round the left side
              x1 = p.x; x2 = q.x; c1 = c2 = Math.min(p.x, q.x) - 35;
            }
            links += '<path d="M' + x1 + ' ' + y1 + ' C ' + c1 + ' ' + y1 + ', ' + c2 + ' ' + y2 + ', ' + x2 + ' ' + y2 + '" fill="none" stroke="#4f46e5" stroke-width="2" marker-end="url(#erah)"/>';
          }
        });
      });
      var width = maxX + 10;
      box.innerHTML = '<svg viewBox="0 0 ' + width + ' ' + (maxH + 10) + '" width="100%" role="img"><defs><marker id="erah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#4f46e5"/></marker></defs>' + links + svg + '</svg>';
      msg.className = 'w-msg ok';
      msg.textContent = ds.blurb + ' 🔑 = primary key; → = foreign key (the arrow points at the table it references).';
    }
    sel.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Database:' }), sel]));
    host.appendChild(msg); host.appendChild(box);
    draw();
  });

  /* 6.5 Before and after an ALTER TABLE */
  reg('alter-diff', function (host) {
    var base = dsTable('bookshop', 'customers');
    var CHANGES = [
      ['ADD COLUMN', "ALTER TABLE customers ADD COLUMN phone TEXT;", function (cols) { return cols.concat([['phone', 'new']]); }],
      ['RENAME COLUMN', "ALTER TABLE customers RENAME COLUMN joined TO signed_up_on;", function (cols) { return cols.map(function (c) { return c[0] === 'joined' ? ['signed_up_on', 'renamed'] : c; }); }],
      ['DROP COLUMN', "ALTER TABLE customers DROP COLUMN city;", function (cols) { return cols.map(function (c) { return c[0] === 'city' ? [c[0], 'gone'] : c; }); }]
    ];
    var pick = 0;
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    CHANGES.forEach(function (c, i) { row.appendChild(el('span', { class: 'w-chip', text: c[0], 'data-i': i, onclick: function () { pick = i; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', Number(c.getAttribute('data-i')) === pick); });
      code.textContent = CHANGES[pick][1];
      var before = base.columns.map(function (c) { return [c, '']; });
      var after = CHANGES[pick][2](before);
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['before'], before.map(function (c) { return [c[0]]; }), { small: true }));
      wrap.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      wrap.appendChild(tbl(['after', ''], after.map(function (c) { return [c[0], c[1]]; }), { small: true, rowClass: function (i) { return after[i][1] === 'new' ? 'new' : after[i][1] === 'renamed' ? 'pick' : after[i][1] === 'gone' ? 'bad' : ''; } }));
    }
    host.appendChild(row); host.appendChild(code); host.appendChild(wrap);
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'constraint-tester', db: 'empty', code: "CREATE TABLE members (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, age INTEGER CHECK (age >= 16), plan TEXT NOT NULL DEFAULT 'basic'); INSERT INTO members (id, email, age) VALUES (1, 'ada@example.com', 36); INSERT INTO members (id, email, age) VALUES (2, 'dev@example.com', NULL); SELECT id, plan FROM members ORDER BY id;", expect: [[1, 'basic'], [2, 'basic']] }
  ]);
})();

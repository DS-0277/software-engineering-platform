/*
 * Chapter 1 (Foundations) widgets for the SQL course.
 */
(function () {
  'use strict';

  /* 1.1 The bookshop as a 3D room of tables */
  reg('db-room-3d', function (host) {
    var TABLES = [
      { name: 'authors', x: -9, z: 1, color: 0x0e7490 },
      { name: 'books', x: -3, z: 4, color: 0x4f46e5 },
      { name: 'order_items', x: 4, z: 4, color: 0xb45309 },
      { name: 'orders', x: 8, z: -2, color: 0x0f7b55 },
      { name: 'customers', x: 1, z: -5, color: 0xbe185d }
    ];
    var LINKS = [['books', 'authors', 'author_id'], ['order_items', 'books', 'book_id'], ['order_items', 'orders', 'order_id'], ['orders', 'customers', 'customer_id']];
    var s = scene3d(host, { height: 360, distance: 22, lookY: 0.5, rotX: 0.6, hint: 'Drag to turn the room. Pick a table below.' });
    var blocks = {};
    if (s) {
      TABLES.forEach(function (t) {
        var data = dsTable('bookshop', t.name);
        var h = Math.max(0.6, data.rows.length * 0.08);
        var cols = data.columns.length;
        blocks[t.name] = { t: t, h: h, slabs: [] };
        for (var c = 0; c < cols; c++) {
          var slab = s.box(0.55, h, 1.6, t.color);
          slab.position.set(t.x - (cols - 1) * 0.31 + c * 0.62, h / 2, t.z);
          blocks[t.name].slabs.push(slab);
        }
        s.label(t.name + ' · ' + data.rows.length + ' rows', [t.x, h + 0.8, t.z], 'accent');
      });
      LINKS.forEach(function (l) {
        var a = blocks[l[0]].t, b = blocks[l[1]].t;
        s.line([[a.x, 0.15, a.z], [b.x, 0.15, b.z]], 0x9aa1b8);
        s.label(l[2] + ' →', [(a.x + b.x) / 2, 0.5, (a.z + b.z) / 2], 'small');
      });
      var floor = s.box(23, 0.1, 14, 0xeef0f7);
      floor.position.set(-0.5, -0.06, -0.5);
    }
    var bar = el('div', { class: 'w-row' });
    var show = el('div', { class: 'w-scroll' });
    var note = el('div', { class: 'w-note' });
    TABLES.forEach(function (t, i) {
      var b = el('span', { class: 'w-chip', text: t.name, onclick: function () { pick(t.name); } });
      bar.appendChild(b);
    });
    function pick(name) {
      Array.prototype.forEach.call(bar.children, function (c) { c.classList.toggle('on', c.textContent === name); });
      Object.keys(blocks).forEach(function (k) {
        blocks[k].slabs.forEach(function (m) { m.material.opacity = k === name ? 1 : 0.35; m.material.transparent = true; });
      });
      var d = dsTable('bookshop', name);
      show.innerHTML = '';
      show.appendChild(tbl(d.columns, d.rows.slice(0, 5), { small: true, caption: name + ': first 5 of ' + d.rows.length + ' rows' }));
      var links = LINKS.filter(function (l) { return l[0] === name || l[1] === name; }).map(function (l) {
        return l[0] === name ? '<code>' + l[2] + '</code> points at <b>' + l[1] + '</b>' : '<b>' + l[0] + '</b> points here with <code>' + l[2] + '</code>';
      });
      note.innerHTML = 'Each column of the block is one column of the table; the taller the block, the more rows. ' + (links.length ? links.join('; ') + '.' : '');
    }
    host.appendChild(bar);
    host.appendChild(note);
    host.appendChild(show);
    pick('books');
  });

  /* 1.2 Pick columns and watch the SELECT list build */
  reg('select-picker', function (host) {
    var d = dsTable('bookshop', 'books');
    var picked = ['title', 'price'];
    var chips = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var note = el('div', { class: 'w-note', html: 'Click column names to add or remove them. The order you click is the order of the result.' });
    d.columns.forEach(function (c) {
      chips.appendChild(el('span', { class: 'w-chip', text: c, onclick: function () {
        var i = picked.indexOf(c);
        if (i === -1) picked.push(c); else picked.splice(i, 1);
        draw();
      } }));
    });
    var star = el('button', { class: 'btn small', type: 'button', text: 'SELECT *', onclick: function () { picked = d.columns.slice(); draw(true); } });
    function draw(isStar) {
      Array.prototype.forEach.call(chips.children, function (ch) { ch.classList.toggle('on', picked.indexOf(ch.textContent) !== -1); });
      var list = isStar && picked.length === d.columns.length ? '*' : (picked.join(', ') || '…');
      code.textContent = 'SELECT ' + list + '\nFROM books;';
      out.innerHTML = '';
      if (!picked.length) { out.appendChild(el('div', { class: 'w-note', text: 'Pick at least one column.' })); return; }
      var idx = picked.map(function (c) { return d.columns.indexOf(c); });
      out.appendChild(tbl(picked, d.rows.slice(0, 6).map(function (r) { return idx.map(function (i) { return r[i]; }); }), { small: true, caption: 'Result: ' + picked.length + ' column' + (picked.length === 1 ? '' : 's') + ', 20 rows (first 6 shown)' }));
    }
    host.appendChild(note);
    host.appendChild(el('div', { class: 'w-row' }, [chips, star]));
    host.appendChild(code);
    host.appendChild(out);
    draw();
  });

  /* 1.3 WHERE as a gate: rows fade in and out */
  function cmp(a, op, b) {
    if (a === null || b === null) return null;
    switch (op) {
      case '=': return a === b;
      case '<>': return a !== b;
      case '<': return a < b;
      case '>': return a > b;
      case '<=': return a <= b;
      case '>=': return a >= b;
    }
    return null;
  }
  reg('where-gate', function (host) {
    var d = dsTable('bookshop', 'books');
    var cols = ['price', 'pages', 'published', 'stock', 'genre'];
    var colSel = el('select', { class: 'w-select' });
    cols.forEach(function (c) { colSel.appendChild(el('option', { value: c, text: c })); });
    var opSel = el('select', { class: 'w-select' });
    ['<', '<=', '=', '<>', '>=', '>'].forEach(function (o) { opSel.appendChild(el('option', { value: o, text: o })); });
    var val = el('input', { class: 'w-input', value: '10', size: '12', 'aria-label': 'Value' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var c = colSel.value, op = opSel.value, raw = val.value.trim();
      var isText = c === 'genre';
      var v = isText ? raw.replace(/^'|'$/g, '') : Number(raw);
      code.textContent = 'SELECT title, ' + c + '\nFROM books\nWHERE ' + c + ' ' + op + ' ' + (isText ? "'" + v + "'" : raw) + ';';
      var ci = d.columns.indexOf(c), ti = d.columns.indexOf('title');
      var kept = 0, unknown = 0;
      var rows = d.rows.map(function (r) { return [r[ti], r[ci]]; });
      var res = rows.map(function (r) { var t = (!isText && isNaN(v)) ? null : cmp(r[1], op, v); if (t) kept++; if (t === null) unknown++; return t; });
      out.innerHTML = '';
      out.appendChild(tbl(['title', c, 'condition'], rows.map(function (r, i) { return [r[0], r[1], res[i] === null ? 'UNKNOWN' : res[i] ? 'TRUE' : 'FALSE']; }), {
        small: true, rowClass: function (i) { return res[i] ? 'ok' : 'dim'; }
      }));
      msg.className = 'w-msg ok';
      msg.textContent = kept + ' of ' + rows.length + ' rows pass the gate.' + (unknown ? ' ' + unknown + ' row' + (unknown === 1 ? ' is' : 's are') + ' UNKNOWN (a NULL value): those are dropped too.' : '');
    }
    colSel.addEventListener('change', function () { val.value = colSel.value === 'genre' ? 'Mystery' : colSel.value === 'published' ? '1950' : colSel.value === 'pages' ? '300' : colSel.value === 'stock' ? '5' : '10'; draw(); });
    opSel.addEventListener('change', draw);
    val.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'WHERE' }), colSel, opSel, val]));
    host.appendChild(code);
    host.appendChild(msg);
    host.appendChild(out);
    draw();
  });

  /* 1.3 AND / OR and brackets */
  reg('and-or-lab', function (host) {
    var d = dsTable('bookshop', 'books');
    var gi = d.columns.indexOf('genre'), pi = d.columns.indexOf('price'), ti = d.columns.indexOf('title');
    var mode = 'none';
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    [['none', 'No brackets'], ['left', '(A OR B) AND C'], ['right', 'A OR (B AND C)']].forEach(function (m) {
      row.appendChild(el('span', { class: 'w-chip', text: m[1], 'data-m': m[0], onclick: function () { mode = m[0]; draw(); } }));
    });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c.getAttribute('data-m') === mode); });
      var A = "genre = 'Science Fiction'", B = "genre = 'Fantasy'", C = 'price < 10';
      var text = mode === 'left' ? '(' + A + ' OR ' + B + ') AND ' + C : mode === 'right' ? A + ' OR (' + B + ' AND ' + C + ')' : A + ' OR ' + B + ' AND ' + C;
      code.textContent = 'SELECT title, genre, price\nFROM books\nWHERE ' + text + ';';
      var rows = d.rows.filter(function (r) { return r[gi] === 'Science Fiction' || r[gi] === 'Fantasy'; });
      var keep = rows.map(function (r) {
        var a = r[gi] === 'Science Fiction', b = r[gi] === 'Fantasy', c = r[pi] !== null && r[pi] < 10;
        return mode === 'left' ? (a || b) && c : a || (b && c);
      });
      out.innerHTML = '';
      out.appendChild(tbl(['title', 'genre', 'price'], rows.map(function (r) { return [r[ti], r[gi], r[pi]]; }), { small: true, rowClass: function (i) { return keep[i] ? 'ok' : 'dim'; }, caption: 'Science fiction and fantasy books (green rows are kept)' }));
      msg.className = 'w-msg ' + (mode === 'left' ? 'ok' : 'bad');
      msg.textContent = mode === 'left' ? 'Cheap science fiction or fantasy: what we wanted.' : mode === 'none' ? 'No brackets reads as A OR (B AND C): every science fiction book sneaks in, at any price.' : 'The same as no brackets. AND binds tighter than OR.';
    }
    host.appendChild(row);
    host.appendChild(code);
    host.appendChild(msg);
    host.appendChild(out);
    draw();
  });

  /* 1.4 Sorting lab: two sort keys and a LIMIT */
  reg('sort-lab', function (host) {
    var d = dsTable('bookshop', 'books');
    var cols = ['genre', 'price', 'published', 'title'];
    var s1 = el('select', { class: 'w-select' }), s2 = el('select', { class: 'w-select' });
    var d1 = el('select', { class: 'w-select' }), d2 = el('select', { class: 'w-select' });
    cols.forEach(function (c) { s1.appendChild(el('option', { value: c, text: c })); });
    s2.appendChild(el('option', { value: '', text: '(none)' }));
    cols.forEach(function (c) { s2.appendChild(el('option', { value: c, text: c })); });
    [d1, d2].forEach(function (s) { s.appendChild(el('option', { value: 'ASC', text: 'ASC' })); s.appendChild(el('option', { value: 'DESC', text: 'DESC' })); });
    s2.value = 'price'; d2.value = 'DESC';
    var lim = el('input', { type: 'range', class: 'w-range', min: '1', max: '20', value: '20' });
    var limLabel = el('span', { class: 'w-label' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var nullsFirstAsc = function () { return window.SQL_ENGINE !== 'postgres'; };
    function compare(a, b, desc) {
      if (a === b) return 0;
      if (a === null || b === null) {
        var nullFirst = nullsFirstAsc() ? !desc : desc;
        return (a === null ? -1 : 1) * (nullFirst ? 1 : -1);
      }
      var r = a < b ? -1 : 1;
      return desc ? -r : r;
    }
    function draw() {
      var keys = [[s1.value, d1.value === 'DESC']];
      if (s2.value && s2.value !== s1.value) keys.push([s2.value, d2.value === 'DESC']);
      var n = Number(lim.value);
      limLabel.textContent = 'LIMIT ' + n;
      code.textContent = 'SELECT title, genre, price, published\nFROM books\nORDER BY ' + keys.map(function (k) { return k[0] + (k[1] ? ' DESC' : ''); }).join(', ') + (n < 20 ? '\nLIMIT ' + n : '') + ';';
      var show = ['title', 'genre', 'price', 'published'];
      var idx = show.map(function (c) { return d.columns.indexOf(c); });
      var rows = d.rows.map(function (r) { return idx.map(function (i) { return r[i]; }); });
      var ki = keys.map(function (k) { return [show.indexOf(k[0]), k[1]]; });
      rows.sort(function (a, b) {
        for (var i = 0; i < ki.length; i++) { var c = compare(a[ki[i][0]], b[ki[i][0]], ki[i][1]); if (c) return c; }
        return 0;
      });
      out.innerHTML = '';
      out.appendChild(tbl(show, rows, { small: true, rowClass: function (i) { return i >= n ? 'dim' : null; }, colClass: function (j) { return ki.some(function (k) { return k[0] === j; }) ? 'pick' : null; } }));
    }
    [s1, s2, d1, d2].forEach(function (s) { s.addEventListener('change', draw); });
    lim.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'ORDER BY' }), s1, d1, el('span', { text: 'then' }), s2, d2]));
    host.appendChild(el('div', { class: 'w-row' }, [limLabel, lim]));
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-note', html: 'Highlighted columns are the sort keys. Faded rows are cut off by LIMIT. NULLs follow ' + (window.SQL_ENGINE === 'postgres' ? 'PostgreSQL: last when ascending.' : 'SQLite: first when ascending.') }));
    host.appendChild(out);
    draw();
  });

  /* 1.5 Expression builder */
  reg('expr-builder', function (host) {
    var d = dsTable('bookshop', 'books');
    var ti = d.columns.indexOf('title'), pi = d.columns.indexOf('price');
    var pct = el('input', { type: 'range', class: 'w-range', min: '0', max: '50', step: '5', value: '10' });
    var aliasBox = el('input', { type: 'checkbox', checked: 'checked', id: 'expr-alias' });
    var lbl = el('span', { class: 'w-label' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    function draw() {
      var p = Number(pct.value), factor = Math.round((1 - p / 100) * 100) / 100;
      lbl.textContent = p + '% off';
      var expr = 'ROUND(price * ' + factor + ', 2)';
      var name = aliasBox.checked ? 'sale_price' : (window.SQL_ENGINE === 'postgres' ? 'round' : expr);
      code.textContent = 'SELECT title, price, ' + expr + (aliasBox.checked ? ' AS sale_price' : '') + '\nFROM books\nWHERE price IS NOT NULL;';
      var rows = d.rows.filter(function (r) { return r[pi] !== null; }).slice(0, 6).map(function (r) { return [r[ti], r[pi], Math.round(r[pi] * factor * 100) / 100]; });
      out.innerHTML = '';
      out.appendChild(tbl(['title', 'price', name], rows, { small: true, colClass: function (j) { return j === 2 ? 'pick' : null; } }));
    }
    pct.addEventListener('input', draw);
    aliasBox.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [lbl, pct, el('label', { for: 'expr-alias' }, [aliasBox, ' use AS sale_price'])]));
    host.appendChild(code);
    host.appendChild(out);
    host.appendChild(el('div', { class: 'w-note', text: 'Untick the alias to see the column name the engine makes up on its own.' }));
    draw();
  });

  /* 1.6 Three-valued logic */
  reg('null-logic', function (host) {
    var V = ['TRUE', 'FALSE', 'UNKNOWN'];
    var a = 'TRUE', b = 'UNKNOWN', op = 'AND';
    function chipRow(label, vals, get, set) {
      var r = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: label, style: 'min-width:30px' })]);
      vals.forEach(function (v) { r.appendChild(el('span', { class: 'w-chip', text: v, onclick: function () { set(v); draw(); } })); });
      r.refresh = function () { Array.prototype.forEach.call(r.querySelectorAll('.w-chip'), function (c) { c.classList.toggle('on', c.textContent === get()); }); };
      return r;
    }
    var rA = chipRow('A', V, function () { return a; }, function (v) { a = v; });
    var rOp = chipRow('', ['AND', 'OR', 'NOT A', '='], function () { return op; }, function (v) { op = v; });
    var rB = chipRow('B', V, function () { return b; }, function (v) { b = v; });
    var res = el('div', { class: 'w-out', style: 'font-size:18px' });
    var why = el('div', { class: 'w-note' });
    function val(x) { return x === 'TRUE' ? true : x === 'FALSE' ? false : null; }
    function show(x) { return x === null ? 'UNKNOWN' : x ? 'TRUE' : 'FALSE'; }
    function draw() {
      [rA, rOp, rB].forEach(function (r) { r.refresh(); });
      rB.style.opacity = op === 'NOT A' ? 0.3 : 1;
      var x = val(a), y = val(b), r, text;
      if (op === 'AND') { r = x === false || y === false ? false : x === null || y === null ? null : true; text = a + ' AND ' + b; }
      else if (op === 'OR') { r = x === true || y === true ? true : x === null || y === null ? null : false; text = a + ' OR ' + b; }
      else if (op === 'NOT A') { r = x === null ? null : !x; text = 'NOT ' + a; }
      else { r = x === null || y === null ? null : x === y; text = a + ' = ' + b; }
      res.textContent = text + '  →  ' + show(r);
      res.style.color = r === null ? '#ffd479' : r ? '#9be7c4' : '#ffb4ab';
      why.innerHTML = r === null
        ? 'Not enough is known to decide. In a WHERE clause this row would be <b>dropped</b>, just like FALSE.'
        : op === 'AND' && r === false && (x === null || y === null) ? 'One side is FALSE, so AND is FALSE whatever the unknown side is.'
          : op === 'OR' && r === true && (x === null || y === null) ? 'One side is TRUE, so OR is TRUE whatever the unknown side is.'
            : 'Both sides are known, so this is ordinary logic.';
    }
    host.appendChild(rA);
    host.appendChild(rOp);
    host.appendChild(rB);
    host.appendChild(res);
    host.appendChild(why);
    draw();
  });
})();

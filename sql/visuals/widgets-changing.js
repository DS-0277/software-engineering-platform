/*
 * Chapter 7 (Changing data) widgets for the SQL course.
 */
(function () {
  'use strict';
  function rowsOf(db, table) {
    var d = dsTable(db, table);
    return d.rows.map(function (r) { var o = {}; d.columns.forEach(function (c, i) { o[c] = r[i]; }); return o; });
  }

  /* 7.2 / 7.3 Which rows will an UPDATE or DELETE touch? */
  function preview(kind) {
    return function (host) {
      var books = rowsOf('bookshop', 'books').filter(function (b) { return b.id <= 15; });
      var CONDS = [
        ["genre = 'Mystery'", function (b) { return b.genre === 'Mystery'; }],
        ['stock = 0', function (b) { return b.stock === 0; }],
        ['price > 12', function (b) { return b.price !== null && b.price > 12; }],
        ['id = 3', function (b) { return b.id === 3; }]
      ];
      var pick = 0, noWhere = false;
      var row = el('div', { class: 'w-row' });
      var toggle = el('label', { class: 'w-label' }, [el('input', { type: 'checkbox' }), document.createTextNode(' forget the WHERE')]);
      var code = el('div', { class: 'w-sql' });
      var msg = el('div', { class: 'w-msg' });
      var out = el('div', { class: 'w-scroll' });
      CONDS.forEach(function (c, i) { row.appendChild(el('span', { class: 'w-chip', text: c[0], 'data-i': i, onclick: function () { pick = i; draw(); } })); });
      function draw() {
        noWhere = toggle.firstChild.checked;
        Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', Number(c.getAttribute('data-i')) === pick); });
        var cond = CONDS[pick];
        var head = kind === 'UPDATE' ? 'UPDATE books\nSET price = price * 0.9' : 'DELETE FROM books';
        code.textContent = head + (noWhere ? ';' : '\nWHERE ' + cond[0] + ';');
        var hit = books.map(function (b) { return noWhere || cond[1](b); });
        var n = hit.filter(Boolean).length;
        out.innerHTML = '';
        out.appendChild(tbl(['id', 'title', 'genre', 'price', 'stock', kind === 'UPDATE' ? 'new price' : ''], books.map(function (b, i) {
          return [b.id, b.title, b.genre, b.price, b.stock, hit[i] ? (kind === 'UPDATE' ? Math.round(b.price * 0.9 * 100) / 100 : 'deleted') : ''];
        }), { small: true, rowClass: function (i) { return hit[i] ? (kind === 'UPDATE' ? 'pick' : 'bad') : 'dim'; } }));
        msg.className = 'w-msg ' + (noWhere ? 'bad' : 'ok');
        msg.textContent = noWhere ? 'No WHERE: all ' + n + ' rows (of the first 15 shown) would be ' + (kind === 'UPDATE' ? 'changed' : 'deleted') + '. There is no "are you sure?".' :
          n + ' row' + (n === 1 ? '' : 's') + ' would be ' + (kind === 'UPDATE' ? 'updated' : 'deleted') + '. SELECT * FROM books WHERE ' + cond[0] + ' shows exactly these rows first.';
      }
      toggle.firstChild.addEventListener('change', draw);
      host.appendChild(row); host.appendChild(el('div', { class: 'w-row' }, [toggle]));
      host.appendChild(code); host.appendChild(msg); host.appendChild(out);
      draw();
    };
  }
  reg('update-preview', preview('UPDATE'));
  reg('delete-preview', preview('DELETE'));

  /* 7.4 Conflict resolver: each incoming row inserts or updates */
  reg('upsert-resolver', function (host) {
    var existing = [[3, 20], [4, 0], [9, 2]];
    var incoming = [[3, 25], [12, 6], [4, 0], [9, 5]];
    var mode = 'DO UPDATE', i = -1;
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    var next = el('button', { class: 'btn primary', text: 'Next incoming row ▶', onclick: function () { if (i < incoming.length - 1) i++; draw(); } });
    var reset = el('button', { class: 'btn', text: '↺ Reset', onclick: function () { i = -1; draw(); } });
    ['DO UPDATE', 'DO NOTHING'].forEach(function (m) { row.appendChild(el('span', { class: 'w-chip', text: 'ON CONFLICT ' + m, 'data-m': m, onclick: function () { mode = m; i = -1; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c.getAttribute('data-m') === mode); });
      code.textContent = 'INSERT INTO stock_levels (book_id, copies)\nVALUES ' + incoming.map(function (r) { return '(' + r.join(', ') + ')'; }).join(', ') + '\nON CONFLICT (book_id) ' + mode + (mode === 'DO UPDATE' ? ' SET copies = excluded.copies' : '') + ';';
      var table = existing.map(function (r) { return r.slice(); }), cls = {}, note = '';
      for (var k = 0; k <= i; k++) {
        var inc = incoming[k], hit = null;
        table.forEach(function (r) { if (r[0] === inc[0]) hit = r; });
        if (hit) {
          if (mode === 'DO UPDATE') { hit[1] = inc[1]; cls[inc[0]] = 'pick'; } else cls[inc[0]] = cls[inc[0]] || '';
          if (k === i) note = 'book_id ' + inc[0] + ' already exists: conflict! ' + (mode === 'DO UPDATE' ? 'Its copies become excluded.copies = ' + inc[1] + '.' : 'DO NOTHING skips it; the old row stays.');
        } else {
          table.push(inc.slice()); cls[inc[0]] = 'new';
          if (k === i) note = 'book_id ' + inc[0] + ' is new: no conflict, so it is inserted.';
        }
      }
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['book_id', 'copies'], incoming, { small: true, caption: 'incoming (excluded)', rowClass: function (k) { return k === i ? 'on' : k < i ? 'dim' : ''; } }));
      wrap.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      wrap.appendChild(tbl(['book_id', 'copies'], table, { small: true, caption: 'stock_levels', rowClass: function (k, r) { return cls[r[0]] || ''; } }));
      msg.className = 'w-msg ok';
      msg.textContent = i < 0 ? 'Press Next to send the incoming rows one by one.' : note;
    }
    host.appendChild(row); host.appendChild(code);
    host.appendChild(el('div', { class: 'w-row' }, [next, reset]));
    host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 7.5 Transaction timeline with a rollback button */
  reg('tx-timeline', function (host) {
    var acct, committed, inTx, log, saved;
    function reset() { acct = { 1: 50, 2: 10 }; committed = { 1: 50, 2: 10 }; inTx = false; log = []; saved = null; draw(); }
    var bar = el('div', { class: 'w-row' });
    var steps = el('div', { class: 'w-stage' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    function act(label, fn) { return el('button', { class: 'btn', text: label, onclick: function () { var r = fn(); if (r) { log.push(label); msg.className = 'w-msg ' + (r.bad ? 'bad' : 'ok'); msg.textContent = r.text; } draw(); } }); }
    bar.appendChild(act('BEGIN', function () { if (inTx) return { bad: true, text: 'Already inside a transaction.' }; inTx = true; return { text: 'Transaction started. Changes are now private until COMMIT.' }; }));
    bar.appendChild(act('Take £20 from account 1', function () { acct[1] -= 20; if (!inTx) committed[1] = acct[1]; return { text: inTx ? 'Changed inside the transaction (not saved yet).' : 'No transaction: saved immediately (autocommit).' }; }));
    bar.appendChild(act('SAVEPOINT sp', function () { if (!inTx) return { bad: true, text: 'SAVEPOINT needs a transaction (SQLite starts one for you; PostgreSQL refuses).' }; saved = { 1: acct[1], 2: acct[2] }; return { text: 'Savepoint sp marks this moment.' }; }));
    bar.appendChild(act('Give £20 to account 2', function () { acct[2] += 20; if (!inTx) committed[2] = acct[2]; return { text: inTx ? 'Changed inside the transaction (not saved yet).' : 'No transaction: saved immediately (autocommit).' }; }));
    bar.appendChild(act('ROLLBACK TO sp', function () { if (!inTx || !saved) return { bad: true, text: 'There is no savepoint to go back to.' }; acct = { 1: saved[1], 2: saved[2] }; return { text: 'Back to the savepoint: later changes undone, earlier ones kept, still inside the transaction.' }; }));
    bar.appendChild(act('COMMIT', function () { if (!inTx) return { bad: true, text: 'No transaction to commit.' }; committed = { 1: acct[1], 2: acct[2] }; inTx = false; saved = null; return { text: 'Committed: the changes are saved for everyone.' }; }));
    bar.appendChild(act('ROLLBACK', function () { if (!inTx) return { bad: true, text: 'No transaction to roll back. (Autocommitted changes cannot be undone!)' }; acct = { 1: committed[1], 2: committed[2] }; inTx = false; saved = null; return { text: 'Rolled back: everything since BEGIN is undone.' }; }));
    bar.appendChild(el('button', { class: 'btn', text: '↺ Reset', onclick: function () { reset(); msg.textContent = 'Try: BEGIN, take, give, COMMIT. Then try ROLLBACK instead.'; } }));
    function draw() {
      steps.innerHTML = '';
      log.forEach(function (l) { steps.appendChild(el('span', { class: 'st done', text: l })); });
      if (!log.length) steps.appendChild(el('span', { class: 'st', text: '(nothing yet)' }));
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['account', 'balance'], [[1, acct[1]], [2, acct[2]]], { small: true, caption: inTx ? 'what your transaction sees' : 'the database', rowClass: function (k) { var id = k + 1; return acct[id] !== committed[id] ? 'pick' : ''; } }));
      wrap.appendChild(tbl(['account', 'balance'], [[1, committed[1]], [2, committed[2]]], { small: true, caption: 'what everyone else sees (committed)' }));
      wrap.appendChild(el('div', { class: 'w-msg ' + (committed[1] + committed[2] === 60 ? 'ok' : 'bad'), text: 'Committed total: £' + (committed[1] + committed[2]) + (committed[1] + committed[2] === 60 ? ' (no money lost or made)' : ' (money vanished or appeared: not atomic!)') }));
    }
    host.appendChild(bar); host.appendChild(steps); host.appendChild(msg); host.appendChild(wrap);
    reset();
    msg.className = 'w-msg ok'; msg.textContent = 'Try: BEGIN, take, give, COMMIT. Then Reset and try ROLLBACK instead, or skip BEGIN altogether.';
  });
})();

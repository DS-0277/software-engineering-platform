/*
 * Chapter 3 (Aggregating data) widgets for the SQL course.
 */
(function () {
  'use strict';
  function books() {
    var d = dsTable('bookshop', 'books');
    var ix = {}; d.columns.forEach(function (c, i) { ix[c] = i; });
    return d.rows.map(function (r) { var o = {}; Object.keys(ix).forEach(function (k) { o[k] = r[ix[k]]; }); return o; });
  }
  function r2(x) { return x === null ? null : Math.round(x * 100) / 100; }
  function agg(fn, vals) {
    var nn = vals.filter(function (v) { return v !== null && v !== undefined; });
    if (fn === 'COUNT(*)') return vals.length;
    if (fn === 'COUNT') return nn.length;
    if (!nn.length) return null;
    if (fn === 'SUM') return r2(nn.reduce(function (a, b) { return a + b; }, 0));
    if (fn === 'AVG') return r2(nn.reduce(function (a, b) { return a + b; }, 0) / nn.length);
    if (fn === 'MIN') return Math.min.apply(null, nn);
    if (fn === 'MAX') return Math.max.apply(null, nn);
  }

  /* 3.1 Rows collapse into one summary value */
  reg('agg-collapse', function (host) {
    var B = books();
    var fnSel = el('select', { class: 'w-select' });
    ['COUNT(*)', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].forEach(function (f) { fnSel.appendChild(el('option', { value: f, text: f })); });
    var colSel = el('select', { class: 'w-select' });
    ['price', 'stock', 'pages'].forEach(function (c) { colSel.appendChild(el('option', { value: c, text: c })); });
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var f = fnSel.value, c = colSel.value;
      var expr = f === 'COUNT(*)' ? 'COUNT(*)' : f + '(' + c + ')';
      code.textContent = 'SELECT ' + expr + ' FROM books;';
      var vals = B.map(function (b) { return b[c]; });
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['title', c], B.map(function (b) { return [b.title, b[c]]; }), {
        small: true, rowClass: function (i) { return f !== 'COUNT(*)' && vals[i] === null ? 'dim' : 'on'; }
      }));
      wrap.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      wrap.appendChild(tbl([expr], [[agg(f, vals)]], { small: true, rowClass: function () { return 'ok'; } }));
      var skipped = vals.filter(function (v) { return v === null; }).length;
      msg.className = 'w-msg ok';
      msg.textContent = '20 rows in, 1 row out. ' + (f === 'COUNT(*)' ? 'COUNT(*) counts every row, NULLs included.' : skipped + ' NULL value' + (skipped === 1 ? ' was' : 's were') + ' skipped (faded).');
    }
    fnSel.addEventListener('change', draw); colSel.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'SELECT' }), fnSel, colSel]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 3.2 Rows dropped into buckets */
  reg('group-buckets', function (host) {
    var B = books();
    var by = 'genre';
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-buckets' });
    var fnSel = el('select', { class: 'w-select' });
    ['COUNT(*)', 'SUM(stock)', 'AVG(price)', 'MAX(pages)'].forEach(function (f) { fnSel.appendChild(el('option', { value: f, text: f })); });
    var KEYS = { genre: function (b) { return b.genre; }, 'stock band': function (b) { return b.stock === 0 ? 'out' : b.stock < 5 ? 'low' : 'ok'; }, century: function (b) { return b.published === null ? null : b.published <= 1900 ? '19th' : b.published <= 2000 ? '20th' : '21st'; } };
    Object.keys(KEYS).forEach(function (k) { row.appendChild(el('span', { class: 'w-chip', text: 'GROUP BY ' + k, 'data-k': k, onclick: function () { by = k; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', c.getAttribute('data-k') === by); });
      var f = fnSel.value;
      code.textContent = 'SELECT ' + by.replace(' ', '_') + ', ' + f + '\nFROM books\nGROUP BY ' + by.replace(' ', '_') + ';';
      var groups = {}, order = [];
      B.forEach(function (b) { var k = KEYS[by](b); var key = k === null ? '∅' : k; if (!groups[key]) { groups[key] = []; order.push(key); } groups[key].push(b); });
      order.sort();
      out.innerHTML = '';
      order.forEach(function (k) {
        var g = groups[k];
        var col = f.match(/\((.*)\)/)[1], fn = f.split('(')[0];
        var val = col === '*' ? g.length : agg(fn, g.map(function (b) { return b[col]; }));
        out.appendChild(el('div', { class: 'w-bucket' }, [
          el('div', { class: 'w-bucket-head', text: (k === '∅' ? 'NULL' : k) + ' → ' + (val === null ? 'NULL' : val) }),
          el('div', { class: 'w-bucket-body' }, g.map(function (b) { return el('span', { class: 'w-chip small', text: b.title }); }))
        ]));
      });
    }
    fnSel.addEventListener('change', draw);
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Aggregate:' }), fnSel]));
    host.appendChild(code); host.appendChild(out);
    draw();
  });

  /* 3.3 WHERE then HAVING: a two-stage filter */
  reg('where-having', function (host) {
    var B = books();
    var minStock = el('input', { type: 'range', min: '0', max: '15', value: '1', 'aria-label': 'WHERE stock >=' });
    var minCount = el('input', { type: 'range', min: '1', max: '5', value: '2', 'aria-label': 'HAVING COUNT(*) >=' });
    var l1 = el('span', { class: 'w-label' }), l2 = el('span', { class: 'w-label' });
    var code = el('div', { class: 'w-sql' });
    var wrap = el('div', { class: 'w-tables' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var s = Number(minStock.value), c = Number(minCount.value);
      l1.textContent = 'WHERE stock >= ' + s; l2.textContent = 'HAVING COUNT(*) >= ' + c;
      code.textContent = 'SELECT genre, COUNT(*) AS books\nFROM books\nWHERE stock >= ' + s + '\nGROUP BY genre\nHAVING COUNT(*) >= ' + c + ';';
      var keep = B.filter(function (b) { return b.genre !== null; }).map(function (b) { return [b.title, b.genre, b.stock, b.stock >= s]; });
      var counts = {};
      keep.forEach(function (r) { if (r[3]) counts[r[1]] = (counts[r[1]] || 0) + 1; });
      var genres = Object.keys(counts).sort();
      wrap.innerHTML = '';
      wrap.appendChild(tbl(['title', 'genre', 'stock'], keep.map(function (r) { return r.slice(0, 3); }), { small: true, caption: '1. WHERE (rows)', rowClass: function (i) { return keep[i][3] ? 'ok' : 'dim'; } }));
      wrap.appendChild(el('div', { class: 'w-arrow', text: '→' }));
      wrap.appendChild(tbl(['genre', 'books'], genres.map(function (g) { return [g, counts[g]]; }), { small: true, caption: '2. GROUP BY, then HAVING (groups)', rowClass: function (i) { return counts[genres[i]] >= c ? 'ok' : 'dim'; } }));
      var shown = genres.filter(function (g) { return counts[g] >= c; }).length;
      msg.className = 'w-msg ok';
      msg.textContent = keep.filter(function (r) { return r[3]; }).length + ' rows pass WHERE, forming ' + genres.length + ' groups; ' + shown + ' group' + (shown === 1 ? '' : 's') + ' pass HAVING.';
    }
    minStock.addEventListener('input', draw); minCount.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [minStock, l1]));
    host.appendChild(el('div', { class: 'w-row' }, [minCount, l2]));
    host.appendChild(code); host.appendChild(msg); host.appendChild(wrap);
    draw();
  });

  /* 3.4 Step through the logical order of a query */
  reg('query-pipeline', function (host) {
    var B = books();
    var STEPS = [
      ['FROM books', 'All 20 rows of the table.'],
      ['WHERE price < 12', 'Rows with a price under 12 stay. NULL prices are dropped.'],
      ['GROUP BY genre', 'The rows are put into one group per genre.'],
      ['HAVING COUNT(*) >= 2', 'Groups with fewer than 2 books go.'],
      ['SELECT genre, COUNT(*) AS books', 'Now the output columns, and the alias "books", exist.'],
      ['ORDER BY books DESC', 'Sorting can use the alias, because SELECT already ran.'],
      ['LIMIT 3', 'Keep the first 3 rows of the sorted result.']
    ];
    var step = 0;
    var bar = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var msg = el('div', { class: 'w-msg' });
    var out = el('div', { class: 'w-scroll' });
    var prev = el('button', { class: 'btn', text: '◀ Back', onclick: function () { if (step > 0) { step--; draw(); } } });
    var next = el('button', { class: 'btn primary', text: 'Next step ▶', onclick: function () { if (step < STEPS.length - 1) { step++; draw(); } } });
    function draw() {
      code.textContent = STEPS.map(function (s, i) { return (i === step ? '▶ ' : i < step ? '✓ ' : '  ') + (i + 1) + '. ' + s[0]; }).join('\n');
      msg.className = 'w-msg ok';
      msg.textContent = 'Step ' + (step + 1) + ': ' + STEPS[step][1];
      var rows = B;
      if (step >= 1) rows = rows.filter(function (b) { return b.price !== null && b.price < 12; });
      out.innerHTML = '';
      if (step < 2) { out.appendChild(tbl(['title', 'genre', 'price'], rows.map(function (b) { return [b.title, b.genre, b.price]; }), { small: true })); return; }
      var g = {}; rows.forEach(function (b) { (g[b.genre] = g[b.genre] || []).push(b); });
      var keys = Object.keys(g);
      if (step === 2) { out.appendChild(tbl(['group', 'rows in it'], keys.sort().map(function (k) { return [k, g[k].map(function (b) { return b.title; }).join(', ')]; }), { small: true })); return; }
      keys = keys.filter(function (k) { return g[k].length >= 2; });
      var res = keys.map(function (k) { return [k, g[k].length]; });
      if (step === 3) { out.appendChild(tbl(['group', 'rows in it'], keys.sort().map(function (k) { return [k, g[k].length + ' rows']; }), { small: true })); return; }
      if (step >= 5) res.sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); });
      if (step >= 6) res = res.slice(0, 3);
      out.appendChild(tbl(['genre', 'books'], res, { small: true, rowClass: function () { return 'ok'; } }));
    }
    bar.appendChild(prev); bar.appendChild(next);
    host.appendChild(bar); host.appendChild(code); host.appendChild(msg); host.appendChild(out);
    draw();
  });

  /* 3.5 Pivot builder */
  reg('pivot-builder', function (host) {
    var d = dsTable('bookshop', 'orders');
    var ci = d.columns.indexOf('customer_id'), si = d.columns.indexOf('status');
    var STATUSES = ['delivered', 'shipped', 'pending', 'cancelled'];
    var on = { delivered: true, shipped: false, pending: true, cancelled: false };
    var row = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    STATUSES.forEach(function (s) { row.appendChild(el('span', { class: 'w-chip', text: s, 'data-s': s, onclick: function () { on[s] = !on[s]; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (c) { c.classList.toggle('on', on[c.getAttribute('data-s')]); });
      var cols = STATUSES.filter(function (s) { return on[s]; });
      code.textContent = 'SELECT customer_id,\n' + cols.map(function (s) { return "       SUM(CASE WHEN status = '" + s + "' THEN 1 ELSE 0 END) AS " + s; }).concat(['       COUNT(*) AS total']).join(',\n') + '\nFROM orders\nGROUP BY customer_id;';
      var per = {};
      d.rows.forEach(function (r) { var p = per[r[ci]] = per[r[ci]] || { total: 0 }; p[r[si]] = (p[r[si]] || 0) + 1; p.total++; });
      var ids = Object.keys(per).map(Number).sort(function (a, b) { return a - b; });
      out.innerHTML = '';
      out.appendChild(tbl(['customer_id'].concat(cols, ['total']), ids.map(function (id) { return [id].concat(cols.map(function (s) { return per[id][s] || 0; }), [per[id].total]); }), { small: true }));
    }
    host.appendChild(el('div', { class: 'w-label', text: 'Tap a status to add or remove its column:' }));
    host.appendChild(row); host.appendChild(code); host.appendChild(out);
    draw();
  });
})();

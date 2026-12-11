/*
 * SQL course visuals kit (loaded after ../visuals/core.js and ../python/visuals/kit.js).
 *   tbl(columns, rows, opts)   a small result table; opts.rowClass(i, row), opts.cellClass(i, j, v), opts.caption
 *   dsTable(db, table)         { columns, rows } straight from a practice database (sql/data/datasets.js)
 *   sqlRun(code, db)           runs real SQL on the course's engine -> Promise<{ logs, error }>
 *   lastTable(res)             the last result grid of a run, or null
 */
(function () {
  'use strict';
  window.tbl = function (columns, rows, opts) {
    opts = opts || {};
    var t = el('table', { class: 'w-tbl' + (opts.small ? ' small' : '') });
    if (opts.caption) t.appendChild(el('caption', { text: opts.caption }));
    t.appendChild(el('thead', null, [el('tr', null, columns.map(function (c, j) {
      var hc = opts.colClass ? opts.colClass(j, c) : '';
      return hc ? el('th', { text: c, class: hc }) : el('th', { text: c });
    }))]));
    var body = el('tbody');
    rows.forEach(function (r, i) {
      var rc = opts.rowClass ? opts.rowClass(i, r) : '';
      var tr = rc ? el('tr', { class: rc }) : el('tr');
      r.forEach(function (v, j) {
        var cls = [];
        if (v === null || v === undefined) cls.push('null');
        else if (typeof v === 'number') cls.push('num');
        if (opts.cellClass) { var c = opts.cellClass(i, j, v); if (c) cls.push(c); }
        if (opts.colClass) { var cc = opts.colClass(j, columns[j]); if (cc) cls.push(cc); }
        var td = el('td', { text: v === null || v === undefined ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(Number(v.toPrecision(12))) : String(v) });
        if (cls.length) td.className = cls.join(' ');
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    t.appendChild(body);
    return t;
  };
  window.dsTable = function (db, table) {
    var ds = (window.SQL_DATASETS || {})[db] || { tables: [] };
    for (var i = 0; i < ds.tables.length; i++) {
      var t = ds.tables[i];
      if (t.name === table) return { columns: t.columns.map(function (c) { return c[0]; }), rows: t.rows.map(function (r) { return r.slice(); }) };
    }
    return { columns: [], rows: [] };
  };
  window.sqlRun = function (code, db) {
    return window.runCode(code, '', { db: db || 'bookshop' });
  };
  window.lastTable = function (res) {
    var t = null;
    (res.logs || []).forEach(function (l) { if (l.type === 'table') t = l; });
    return t;
  };
  window.ENGINE_NAME = function () { return window.SQL_ENGINE === 'postgres' ? 'PostgreSQL' : 'SQLite'; };
})();

/* SQL course pictures (SVG). Few shapes, big labels. Uses D from ../visuals/core.js */
(function () {
  'use strict';
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;
  // a small table drawn as a grid: x, y, column names, rows, highlight
  function grid(x, y, cols, rows, opts) {
    opts = opts || {};
    var cw = opts.cw || 110, rh = 30, out = '';
    cols.forEach(function (c, j) {
      out += '<rect class="b ' + (opts.headCls || 'soft') + '" x="' + (x + j * cw) + '" y="' + y + '" width="' + cw + '" height="' + rh + '" rx="4"/>';
      out += T(x + j * cw + cw / 2, y + 21, c, 'code');
    });
    rows.forEach(function (r, i) {
      r.forEach(function (v, j) {
        var cls = (opts.rowCls && opts.rowCls[i]) || '';
        out += '<rect class="b ' + cls + '" x="' + (x + j * cw) + '" y="' + (y + (i + 1) * rh) + '" width="' + cw + '" height="' + rh + '" rx="4"/>';
        out += T(x + j * cw + cw / 2, y + (i + 1) * rh + 21, v, 's');
      });
    });
    return out;
  }
  window.SQLD = { grid: grid };

  /* ---------- Chapter 1 ---------- */
  dg('sql-table-anatomy', function () {
    return S(780, 320,
      T(260, 24, 'table: books', 't') +
      grid(40, 40, ['id', 'title', 'author_id', 'price'], [['1', 'Pride and…', '1', '8.99'], ['2', 'Emma', '1', '7.50'], ['3', 'Nineteen…', '2', '9.99']], { rowCls: ['', 'yellow', ''] }) +
      A(560, 115, 486, 115) + T(650, 120, 'one ROW = one book', 's') +
      A(370, 220, 370, 166) + T(370, 244, 'one COLUMN = one kind of value', 's') +
      A(95, 220, 95, 166) + T(95, 270, 'PRIMARY KEY:', 's') + T(95, 292, 'unique per row', 's') +
      T(370, 274, 'author_id is a FOREIGN KEY:', 's') + T(370, 296, 'it holds an id from authors', 's') +
      B(590, 160, 170, 70, 'authors', 'green', 'id = 1, 2, …') + A(424, 166, 586, 195, '', true) + T(530, 160, 'points at', 's'));
  });

  dg('sql-query-trip', function () {
    return S(780, 190,
      B(5, 50, 130, 80, 'Parse', 'soft', 'grammar ok?') + A(138, 90, 160, 90) +
      B(163, 50, 130, 80, 'Bind', 'yellow', 'names exist?') + A(296, 90, 318, 90) +
      B(321, 50, 130, 80, 'Plan', 'gray', 'fastest way?') + A(454, 90, 476, 90) +
      B(479, 50, 130, 80, 'Execute', 'green', 'read rows') + A(612, 90, 634, 90) +
      B(637, 50, 138, 80, 'Result', 'soft', 'a new table') +
      T(70, 160, 'syntax error', 's') + T(228, 160, 'no such column', 's') +
      T(390, 25, 'You write WHAT; the engine decides HOW.', 's'));
  });

  dg('sql-null-not-zero', function () {
    return S(740, 170,
      B(20, 30, 200, 90, '0', 'soft', 'a number we know') +
      B(270, 30, 200, 90, "''", 'yellow', 'text we know is empty') +
      B(520, 30, 200, 90, 'NULL', 'gray', 'no value: unknown') +
      T(370, 155, 'NULL = NULL is not TRUE: it is UNKNOWN. Use IS NULL.', 's'));
  });

  /* ---------- Chapter 2 ---------- */
  dg('sql-half-open', function () {
    var x0 = 60, x1 = 700;
    return S(760, 200,
      '<line class="a" x1="' + x0 + '" y1="70" x2="' + x1 + '" y2="70"/>' +
      T(x0, 50, '1 March 00:00', 's') + T(560, 50, '31 March 00:00', 's') + T(x1, 50, '1 April 00:00', 's') +
      '<rect class="b yellow" x="' + x0 + '" y="90" width="' + (560 - x0) + '" height="34" rx="4"/>' +
      T((x0 + 560) / 2, 112, "BETWEEN '2024-03-01' AND '2024-03-31'", 'code') +
      '<rect class="b red" x="560" y="90" width="' + (x1 - 560) + '" height="34" rx="4"/>' + T(630, 112, 'missed!', 's') +
      '<rect class="b green" x="' + x0 + '" y="140" width="' + (x1 - x0) + '" height="34" rx="4"/>' +
      T((x0 + x1) / 2, 162, ">= '2024-03-01' AND < '2024-04-01'", 'code'));
  });

  /* ---------- Chapter 4 ---------- */
  dg('sql-junction', function () {
    return S(790, 250,
      grid(10, 40, ['id', 'name'], [['1', 'Ada'], ['3', 'Cleo']], { cw: 75 }) +
      grid(230, 40, ['student_id', 'course_id', 'grade'], [['1', '1', '92'], ['1', '3', '85'], ['3', '4', '91']], { cw: 118, headCls: 'yellow' }) +
      grid(630, 40, ['id', 'title'], [['1', 'Algebra'], ['3', 'Biology'], ['4', 'Chem.']], { cw: 75 }) +
      T(85, 30, 'students', 's') + T(407, 30, 'enrollments (junction)', 's') + T(705, 30, 'courses', 's') +
      A(228, 85, 164, 85) + A(228, 115, 164, 90) + A(228, 145, 164, 115) +
      A(586, 85, 628, 85) + A(586, 115, 628, 115) + A(586, 145, 628, 145) +
      T(395, 215, 'two foreign keys; the pair (student_id, course_id) is the primary key', 's'));
  });

  /* ---------- Chapter 10 ---------- */
  dg('sql-round-trip', function () {
    return S(790, 260,
      B(10, 50, 150, 130, 'Your app', 'soft', 'Node, Python, …') +
      B(320, 50, 150, 130, 'Driver', 'yellow', 'pg, sqlite3, …') +
      B(630, 50, 150, 130, 'Database', 'green', 'parse, plan, run') +
      A(163, 75, 316, 75, 'SQL text') + A(163, 115, 316, 115, 'values', true) +
      A(316, 165, 163, 165, 'objects / tuples') +
      A(473, 85, 626, 85, 'SQL + values') + A(626, 155, 473, 155, 'rows') +
      T(395, 215, 'The SQL text and the values travel separately:', 's') +
      T(395, 239, 'a value can never turn into SQL.', 's'));
  });
})();

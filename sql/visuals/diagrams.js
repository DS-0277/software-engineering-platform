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
})();

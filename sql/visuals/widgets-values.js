/*
 * Chapter 2 (Working with values) widgets for the SQL course.
 */
(function () {
  'use strict';
  function isPg() { return window.SQL_ENGINE === 'postgres'; }

  /* 2.1 LIKE pattern tester */
  reg('like-lab', function (host) {
    var d = dsTable('bookshop', 'books');
    var ti = d.columns.indexOf('title');
    var titles = d.rows.map(function (r) { return r[ti]; });
    var pat = el('input', { class: 'w-input', value: '%the%', size: '18', 'aria-label': 'Pattern' });
    var ci = el('label', { class: 'w-label' }, [el('input', { type: 'checkbox' }), document.createTextNode(' ILIKE / ignore case')]);
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: "WHERE title LIKE '" }), pat, el('span', { class: 'w-label', text: "'" })]);
    ['%the%', 'The%', '%s', '_____', '%a%a%'].forEach(function (p) {
      row.appendChild(el('span', { class: 'w-chip', text: p, onclick: function () { pat.value = p; draw(); } }));
    });
    function toRegex(p, ignoreCase) {
      var src = '^' + p.split('').map(function (ch) {
        if (ch === '%') return '.*';
        if (ch === '_') return '.';
        return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('') + '$';
      return new RegExp(src, ignoreCase ? 'i' : '');
    }
    function draw() {
      // SQLite's LIKE ignores case for A-Z; PostgreSQL's LIKE does not (use ILIKE)
      var ignore = !isPg() || ci.firstChild.checked;
      var op = isPg() && ci.firstChild.checked ? 'ILIKE' : 'LIKE';
      code.textContent = "SELECT title FROM books\nWHERE title " + op + " '" + pat.value + "';";
      var re = toRegex(pat.value, ignore);
      var hits = titles.map(function (t) { return re.test(t); });
      out.innerHTML = '';
      out.appendChild(tbl(['title', 'matches?'], titles.map(function (t, i) { return [t, hits[i] ? 'yes' : 'no']; }), {
        small: true, rowClass: function (i) { return hits[i] ? 'ok' : 'dim'; }
      }));
      var n = hits.filter(Boolean).length;
      msg.className = 'w-msg ok';
      msg.textContent = n + ' of ' + titles.length + ' titles match. % means "any run of characters", _ means "exactly one character". ' +
        (isPg() ? 'On PostgreSQL, LIKE cares about upper and lower case; ILIKE does not.' : 'On SQLite, LIKE ignores upper and lower case for A to Z.');
    }
    pat.addEventListener('input', draw);
    ci.firstChild.addEventListener('change', draw);
    host.appendChild(row);
    if (isPg()) host.appendChild(el('div', { class: 'w-row' }, [ci]));
    host.appendChild(code);
    host.appendChild(msg);
    host.appendChild(out);
    draw();
  });

  /* 2.2 Division and rounding explorer */
  reg('division-lab', function (host) {
    var a = el('input', { class: 'w-input', value: '7', size: '6', 'aria-label': 'a' });
    var b = el('input', { class: 'w-input', value: '2', size: '6', 'aria-label': 'b' });
    var out = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    function trunc(x) { return x < 0 ? Math.ceil(x) : Math.floor(x); }
    function fmt(x) { return Number.isInteger(x) ? String(x) : String(Math.round(x * 10000) / 10000); }
    function round(x, n) { var f = Math.pow(10, n || 0); return Math.sign(x) * Math.round(Math.abs(x) * f) / f; }
    function draw() {
      var x = Number(a.value), y = Number(b.value);
      out.innerHTML = '';
      if (!isFinite(x) || !isFinite(y) || a.value.trim() === '' || b.value.trim() === '') { msg.className = 'w-msg bad'; msg.textContent = 'Type two numbers.'; return; }
      var ints = Number.isInteger(x) && Number.isInteger(y);
      var rows;
      if (y === 0) {
        rows = [[x + ' / 0', isPg() ? 'ERROR: division by zero' : 'NULL']];
      } else {
        var q = x / y;
        rows = [
          [x + ' / ' + y, ints ? fmt(trunc(q)) : fmt(q)],
          [x + ' * 1.0 / ' + y, fmt(q)],
          ['ROUND(' + x + ' * 1.0 / ' + y + ', 2)', fmt(round(q, 2))],
          ['CEIL(' + x + ' * 1.0 / ' + y + ')', fmt(Math.ceil(q))],
          ['FLOOR(' + x + ' * 1.0 / ' + y + ')', fmt(Math.floor(q))],
          [x + ' % ' + y, ints ? fmt(x % y) : (isPg() ? fmt(x % y) : fmt(trunc(x) % trunc(y)))]
        ];
      }
      out.appendChild(tbl(['expression', 'result'], rows, { small: true, rowClass: function (i) { return i === 0 && ints && y !== 0 && !Number.isInteger(x / y) ? 'bad' : ''; } }));
      msg.className = 'w-msg ok';
      msg.textContent = y === 0 ? (isPg() ? 'PostgreSQL stops with an error when you divide by zero.' : 'SQLite quietly gives NULL when you divide by zero.') :
        ints && !Number.isInteger(x / y) ? 'Both numbers are integers, so ' + x + ' / ' + y + ' throws the fraction away. Multiply by 1.0 first.' :
        'Try 7 and 2, or -7 and 2, or a decimal like 7.5.';
    }
    a.addEventListener('input', draw);
    b.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'a =' }), a, el('span', { class: 'w-label', text: 'b =' }), b]));
    host.appendChild(msg);
    host.appendChild(out);
    draw();
  });

  /* 2.3 Moving a date */
  reg('date-shift', function (host) {
    var start = el('input', { class: 'w-input', type: 'date', value: '2024-01-31', 'aria-label': 'Start date' });
    var n = el('input', { type: 'range', min: '-12', max: '12', value: '1', 'aria-label': 'Amount' });
    var unit = el('select', { class: 'w-select' });
    ['days', 'months', 'years'].forEach(function (u) { unit.appendChild(el('option', { value: u, text: u })); });
    unit.value = 'months';
    var code = el('div', { class: 'w-sql' });
    var msg = el('div', { class: 'w-msg' });
    var strip = el('div', { class: 'w-scroll' });
    function iso(dt) { return dt.toISOString().slice(0, 10); }
    function add(dt, k, u) {
      var y = dt.getUTCFullYear(), m = dt.getUTCMonth(), d = dt.getUTCDate();
      if (u === 'days') return new Date(Date.UTC(y, m, d + k));
      var months = u === 'months' ? k : 12 * k;
      if (isPg()) { // PostgreSQL clamps to the last day of the month
        var last = new Date(Date.UTC(y, m + months + 1, 0)).getUTCDate();
        return new Date(Date.UTC(y, m + months, Math.min(d, last)));
      }
      return new Date(Date.UTC(y, m + months, d)); // SQLite rolls over (31 Jan + 1 month = 2 or 3 March)
    }
    function draw() {
      var k = Number(n.value), u = unit.value;
      var s = new Date(start.value + 'T00:00:00Z');
      if (isNaN(s)) { msg.textContent = 'Pick a date.'; return; }
      var r = add(s, k, u);
      var sign = k < 0 ? '-' : '+';
      code.textContent = isPg()
        ? "SELECT DATE '" + start.value + "' " + sign + " INTERVAL '" + Math.abs(k) + ' ' + u + "';"
        : "SELECT date('" + start.value + "', '" + sign + Math.abs(k) + ' ' + u + "');";
      var days = Math.round((r - s) / 86400000);
      strip.innerHTML = '';
      strip.appendChild(tbl(['start', 'change', 'result', 'days between'], [[start.value, sign + Math.abs(k) + ' ' + u, iso(r), days]], { small: true, rowClass: function () { return 'ok'; } }));
      msg.className = 'w-msg ok';
      var tricky = u !== 'days' && s.getUTCDate() > 28;
      msg.textContent = tricky
        ? (isPg() ? 'PostgreSQL keeps you inside the target month: the end of a short month becomes its last day.' : 'SQLite rolls over: a day that doesn\'t exist in the target month spills into the next month.')
        : 'Drag the slider. Try 31 January + 1 month on both engines!';
    }
    [start, n, unit].forEach(function (x) { x.addEventListener('input', draw); x.addEventListener('change', draw); });
    host.appendChild(el('div', { class: 'w-row' }, [start, n, unit]));
    host.appendChild(code);
    host.appendChild(msg);
    host.appendChild(strip);
    draw();
  });

  /* 2.4 CASE stepper: first true WHEN wins */
  reg('case-stepper', function (host) {
    var price = el('input', { type: 'range', min: '0', max: '25', step: '0.5', value: '12', 'aria-label': 'Price' });
    var show = el('span', { class: 'w-label' });
    var wrong = el('label', { class: 'w-label' }, [el('input', { type: 'checkbox' }), document.createTextNode(' wrong order')]);
    var lines = el('div', { class: 'w-scroll' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var p = Number(price.value);
      show.textContent = 'price = ' + p.toFixed(2);
      var whens = wrong.firstChild.checked
        ? [['price >= 10', p >= 10, 'Standard'], ['price >= 15', p >= 15, 'Premium']]
        : [['price >= 15', p >= 15, 'Premium'], ['price >= 10', p >= 10, 'Standard']];
      var win = -1;
      whens.forEach(function (w, i) { if (win < 0 && w[1]) win = i; });
      var rows = whens.map(function (w, i) {
        return ['WHEN ' + w[0] + " THEN '" + w[2] + "'", win >= 0 && i > win ? 'skipped' : w[1] ? 'TRUE' : 'FALSE'];
      });
      rows.push(["ELSE 'Budget'", win < 0 ? 'used' : 'skipped']);
      lines.innerHTML = '';
      lines.appendChild(tbl(['CASE', 'checked'], rows, { small: true, rowClass: function (i) { return (i === win || (win < 0 && i === rows.length - 1)) ? 'ok' : (win >= 0 && i > win) ? 'dim' : ''; } }));
      var result = win < 0 ? 'Budget' : whens[win][2];
      msg.className = 'w-msg ' + (wrong.firstChild.checked && p >= 15 ? 'bad' : 'ok');
      msg.textContent = 'Result: ' + result + '. ' + (wrong.firstChild.checked && p >= 15 ? 'Wrong! A price of 15 or more is also >= 10, so Premium can never be reached.' : 'The first TRUE line wins; the rest are not even looked at.');
    }
    price.addEventListener('input', draw);
    wrong.firstChild.addEventListener('change', draw);
    host.appendChild(el('div', { class: 'w-row' }, [price, show, wrong]));
    host.appendChild(lines);
    host.appendChild(msg);
    draw();
  });

  /* 2.5 Same SQL, two engines */
  reg('type-compare', function (host) {
    var CASES = [
      ["'5' + 3", '8', '8'],
      ["'abc' + 1", '1', 'ERROR: invalid input syntax for type integer'],
      ['CAST(9.99 AS INTEGER)', '9', '10'],
      ['7 / 2', '3', '3'],
      ['1 / 0', 'NULL', 'ERROR: division by zero'],
      ["'10' < '9'", '1 (text order)', 'true (text order)'],
      ['3 > 2', '1', 'true'],
      ["CAST('2024-02-30' AS DATE)", "'2024-02-30' (just text)", 'ERROR: date/time field value out of range']
    ];
    var pick = 0;
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-scroll' });
    CASES.forEach(function (c, i) { row.appendChild(el('span', { class: 'w-chip', text: c[0], onclick: function () { pick = i; draw(); } })); });
    function draw() {
      Array.prototype.forEach.call(row.children, function (ch, i) { ch.classList.toggle('on', i === pick); });
      var c = CASES[pick];
      out.innerHTML = '';
      out.appendChild(tbl(['SELECT ' + c[0] + ';', 'SQLite (relaxed)', 'PostgreSQL (strict)'], [['result', c[1], c[2]]], {
        small: true, cellClass: function (i, j, v) { return j > 0 && /^ERROR/.test(v) ? 'bad' : j === (isPg() ? 2 : 1) ? 'on' : ''; }
      }));
    }
    host.appendChild(row);
    host.appendChild(out);
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'type-compare', engine: 'sqlite', sql: "SELECT '5' + 3, 'abc' + 1, CAST(9.99 AS INTEGER), 7 / 2, 1 / 0, '10' < '9', 3 > 2;", expect: [[8, 1, 9, 3, null, 1, 1]] },
    { name: 'type-compare', engine: 'postgres', sql: "SELECT '5' + 3, CAST(9.99 AS INTEGER), 7 / 2, '10' < '9', 3 > 2;", expect: [[8, 10, 3, true, true]] },
    { name: 'date-shift', engine: 'sqlite', sql: "SELECT date('2024-01-31', '+1 months');", expect: [['2024-03-02']] },
    { name: 'date-shift', engine: 'postgres', sql: "SELECT CAST(DATE '2024-01-31' + INTERVAL '1 months' AS DATE)::text;", expect: [['2024-02-29']] }
  ]);
})();

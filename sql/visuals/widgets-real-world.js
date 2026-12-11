/*
 * Chapter 10 (SQL in the real world) widgets for the SQL course.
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
      var t = lastTable(res);
      if (res.error) box.appendChild(el('div', { class: 'w-msg bad', text: String(res.error).split('\n')[0] }));
      else if (t) box.appendChild(tbl(t.columns, t.rows, { small: true, rowClass: opts.rowClass, cellClass: opts.cellClass }));
      return { res: res, table: t };
    });
  }
  function q(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
  var USERS = "CREATE TABLE app_users (id INTEGER PRIMARY KEY, username TEXT NOT NULL, password_hash TEXT NOT NULL, is_admin BOOLEAN NOT NULL);\n" +
    "INSERT INTO app_users VALUES (1, 'admin', 'x9k2', TRUE), (2, 'nova', 'p4mm', FALSE), (3, 'kai', 'z7qq', FALSE);\n";

  /* 10.2 A fake login form: glued string vs placeholder */
  reg('injection-lab', function (host) {
    var safe = false;
    var input = el('input', { type: 'text', class: 'w-input', value: "' OR 1=1 --", oninput: function () { draw(); } });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var verdict = el('div', { class: 'w-msg' });
    var tries = el('div', { class: 'w-row' }, ["nova", "' OR '1'='1", "' OR 1=1 --", "admin' --", "x' UNION SELECT 99, 'hacker', TRUE --"].map(function (t) {
      return el('button', { class: 'btn small', type: 'button', text: t, onclick: function () { input.value = t; draw(); } });
    }));
    var timer = null;
    function draw() {
      var typed = input.value;
      var shown, run;
      if (safe) {
        shown = "-- SQL text (never changes):\nSELECT id, username, is_admin FROM app_users WHERE username = $1 AND password_hash = $2;\n-- values sent separately:\n$1 = " + JSON.stringify(typed) + "\n$2 = \"wrong-password\"";
        run = 'SELECT id, username, is_admin FROM app_users WHERE username = ' + q(typed) + " AND password_hash = 'wrong-password';";
      } else {
        run = "SELECT id, username, is_admin FROM app_users WHERE username = '" + typed + "' AND password_hash = 'wrong-password';";
        shown = '-- the app glues your text into the string:\n' + run;
      }
      code.textContent = shown;
      clearTimeout(timer);
      timer = setTimeout(function () {
        runInto(out, USERS + run, 'empty').then(function (r) {
          var n = r.table ? r.table.rows.length : 0;
          var admin = r.table && r.table.rows.some(function (x) { return x[2] === true || x[2] === 1; });
          if (r.res.error) { verdict.className = 'w-msg bad'; verdict.textContent = 'The database rejected the broken SQL. Attackers use errors like this to learn about your queries.'; }
          else if (n) { verdict.className = 'w-msg bad'; verdict.textContent = 'Logged in as ' + r.table.rows[0][1] + (admin ? ' (an admin!)' : '') + ' without the password. The input changed the SQL.'; }
          else { verdict.className = 'w-msg ok'; verdict.textContent = 'Login refused: wrong password. ' + (safe ? 'The whole input was treated as one username.' : ''); }
        });
      }, 150);
    }
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'App code:' }), seg([[false, 'Glued string (unsafe)'], [true, 'Placeholders (safe)']], safe, function (v) { safe = v; draw(); })]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Username:' }), input]));
    host.appendChild(el('div', { class: 'w-label', text: 'Try:' }));
    host.appendChild(tries);
    host.appendChild(el('div', { class: 'w-msg', text: 'Password typed: wrong-password (so a real login should always fail here).' }));
    host.appendChild(code); host.appendChild(verdict); host.appendChild(out);
    draw();
  });

  /* 10.3 Funnel bars and a cohort grid from real query results */
  reg('funnel-cohort', function (host) {
    var view = 'funnel';
    var chart = el('div');
    var FUNNEL = "WITH activity AS (\n  SELECT u.id, COUNT(DISTINCT substr(CAST(p.played_at AS TEXT), 1, 10)) AS active_days,\n         MAX(CASE WHEN s.monthly_fee > 0 AND s.ended IS NULL THEN 1 ELSE 0 END) AS paying\n  FROM users u LEFT JOIN plays p ON p.user_id = u.id LEFT JOIN subscriptions s ON s.user_id = u.id\n  GROUP BY u.id\n)\nSELECT '1. signed up' AS step, COUNT(*) AS users FROM activity\nUNION ALL SELECT '2. listened', COUNT(*) FROM activity WHERE active_days > 0\nUNION ALL SELECT '3. 20+ active days', COUNT(*) FROM activity WHERE active_days >= 20\nUNION ALL SELECT '4. paying', COUNT(*) FROM activity WHERE active_days >= 20 AND paying = 1\nORDER BY step;";
    var COHORT = "WITH cohorts AS (SELECT id AS user_id, substr(CAST(signed_up AS TEXT), 1, 7) AS cohort FROM users),\nactive AS (SELECT DISTINCT user_id, substr(CAST(played_at AS TEXT), 1, 7) AS month FROM plays)\nSELECT c.cohort, COUNT(DISTINCT c.user_id) AS size,\n  COUNT(DISTINCT CASE WHEN a.month = '2025-01' THEN a.user_id END) AS jan,\n  COUNT(DISTINCT CASE WHEN a.month = '2025-02' THEN a.user_id END) AS feb,\n  COUNT(DISTINCT CASE WHEN a.month = '2025-03' THEN a.user_id END) AS mar\nFROM cohorts c LEFT JOIN active a ON a.user_id = c.user_id\nGROUP BY c.cohort ORDER BY c.cohort;";
    var code = el('div', { class: 'w-sql' });
    function draw() {
      code.textContent = view === 'funnel' ? FUNNEL : COHORT;
      chart.innerHTML = '';
      chart.appendChild(el('div', { class: 'w-msg', text: 'Running…' }));
      sqlRun(view === 'funnel' ? FUNNEL : COHORT, 'streaming').then(function (res) {
        chart.innerHTML = '';
        var t = lastTable(res);
        if (!t) { chart.appendChild(el('div', { class: 'w-msg bad', text: String(res.error) })); return; }
        if (view === 'funnel') {
          var max = Number(t.rows[0][1]) || 1;
          t.rows.forEach(function (r, i) {
            var n = Number(r[1]);
            chart.appendChild(el('div', { class: 'w-funnel-row' }, [
              el('span', { class: 'w-funnel-label', text: r[0].slice(3) }),
              el('span', { class: 'w-funnel-bar', style: 'width:' + Math.max(4, n / max * 100) + '%' }, [el('b', { text: String(n) })]),
              el('span', { class: 'w-funnel-pct', text: i ? Math.round(n / Number(t.rows[i - 1][1] || 1) * 100) + '% of previous' : '' })
            ]));
          });
        } else {
          chart.appendChild(tbl(['cohort', 'size', 'Jan 2025', 'Feb 2025', 'Mar 2025'], t.rows.map(function (r) {
            var size = Number(r[1]);
            return [r[0], size].concat([2, 3, 4].map(function (j) { return Number(r[j]) + ' (' + Math.round(Number(r[j]) / size * 100) + '%)'; }));
          }), { small: true, cellClass: function (i, j, v) {
            if (j < 2) return '';
            var pct = Number(String(v).replace(/.*\((\d+)%\)/, '$1'));
            return pct >= 100 ? 'w-heat3' : pct >= 50 ? 'w-heat2' : pct > 0 ? 'w-heat1' : 'w-heat0';
          } }));
          chart.appendChild(el('div', { class: 'w-msg', text: 'Read across a row: of the users who signed up that month, how many were active in each later month.' }));
        }
      });
    }
    host.appendChild(el('div', { class: 'w-row' }, [seg([['funnel', 'Funnel'], ['cohort', 'Retention cohorts']], view, function (v) { view = v; draw(); })]));
    host.appendChild(chart);
    host.appendChild(code);
    draw();
  });

  /* 10.4 Messy to clean, one fix at a time */
  reg('clean-steps', function (host) {
    var FIXES = [
      { label: 'Trim spaces', cols: { full_name: 'TRIM(full_name)', email: 'TRIM(email)', city: 'TRIM(city)', amount: 'TRIM(amount)' } },
      { label: 'Lower-case emails', cols: { email: 'LOWER(%)' } },
      { label: "Blanks and 'N/A' to NULL", cols: { full_name: "NULLIF(%, '')", city: "CASE WHEN % IN ('', 'N/A') THEN NULL ELSE % END", amount: "CASE WHEN % IN ('', 'N/A') THEN NULL ELSE % END", signup_date: "NULLIF(%, '')" } },
      { label: 'One date format', cols: { signup_date: "CASE WHEN % LIKE '__/__/____' THEN SUBSTR(%, 7, 4) || '-' || SUBSTR(%, 4, 2) || '-' || SUBSTR(%, 1, 2) ELSE REPLACE(%, '/', '-') END" } },
      { label: 'Amounts as numbers', cols: { amount: 'CAST(% AS NUMERIC)' } },
      { label: 'Drop duplicates', dedupe: true }
    ];
    var COLS = ['id', 'full_name', 'email', 'city', 'signup_date', 'amount'];
    var on = FIXES.map(function () { return false; });
    var boxes = el('div', { class: 'w-row' });
    var code = el('div', { class: 'w-sql' });
    var out = el('div', { class: 'w-scroll' });
    var raw = dsTable('messy', 'signups_raw');
    function expr(c) {
      var e = c;
      FIXES.forEach(function (f, i) { if (on[i] && f.cols && f.cols[c]) e = f.cols[c].replace(/%/g, e); });
      return e;
    }
    function sql() {
      var sel = COLS.map(function (c) { var e = expr(c); return e === c ? c : e + ' AS ' + c; });
      if (on[5]) {
        return 'WITH fixed AS (\n  SELECT ' + sel.join(',\n         ') + ',\n         ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY id) AS copy\n  FROM signups_raw\n)\nSELECT ' + COLS.join(', ') + '\nFROM fixed\nWHERE copy = 1\nORDER BY id;';
      }
      return 'SELECT ' + sel.join(',\n       ') + '\nFROM signups_raw\nORDER BY id;';
    }
    function draw() {
      var s = sql();
      code.textContent = s;
      runInto(out, s, 'messy').then(function (r) {
        if (!r.table) return;
        // highlight values that changed compared with the raw table
        var rows = out.querySelectorAll('tbody tr');
        r.table.rows.forEach(function (row, i) {
          var orig = raw.rows.filter(function (x) { return x[0] === Number(row[0]); })[0];
          row.forEach(function (v, j) {
            if (orig && String(orig[j]) !== String(v) && rows[i] && rows[i].children[j]) rows[i].children[j].classList.add('on');
          });
        });
      });
    }
    FIXES.forEach(function (f, i) {
      var cb = el('input', { type: 'checkbox', onchange: function () { on[i] = cb.checked; draw(); } });
      boxes.appendChild(el('label', { class: 'w-label w-check' }, [cb, document.createTextNode(' ' + (i + 1) + '. ' + f.label)]));
    });
    host.appendChild(boxes);
    host.appendChild(el('div', { class: 'w-msg', text: 'Yellow cells differ from the raw import.' }));
    host.appendChild(out);
    host.appendChild(code);
    draw();
  });

  /* 10.5 One query, four dialects */
  reg('dialect-switcher', function (host) {
    var QUERIES = {
      top: {
        label: 'Top 3 books',
        sqlite: "SELECT title, price\nFROM books\nORDER BY price DESC\nLIMIT 3;",
        postgres: "SELECT title, price\nFROM books\nORDER BY price DESC\nLIMIT 3;   -- or FETCH FIRST 3 ROWS ONLY",
        mysql: "SELECT title, price\nFROM books\nORDER BY price DESC\nLIMIT 3;",
        sqlserver: "SELECT TOP 3 title, price\nFROM books\nORDER BY price DESC;"
      },
      text: {
        label: 'Join text, replace NULL',
        sqlite: "SELECT name || ' (' || IFNULL(city, '?') || ')' AS who\nFROM customers;",
        postgres: "SELECT name || ' (' || COALESCE(city, '?') || ')' AS who\nFROM customers;",
        mysql: "SELECT CONCAT(name, ' (', IFNULL(city, '?'), ')') AS who\nFROM customers;",
        sqlserver: "SELECT name + ' (' + ISNULL(city, '?') + ')' AS who\nFROM customers;"
      },
      ids: {
        label: 'Auto-numbered id',
        sqlite: "CREATE TABLE notes (\n  id INTEGER PRIMARY KEY,\n  body TEXT NOT NULL\n);",
        postgres: "CREATE TABLE notes (\n  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  body TEXT NOT NULL\n);",
        mysql: "CREATE TABLE notes (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  body TEXT NOT NULL\n);",
        sqlserver: "CREATE TABLE notes (\n  id INT IDENTITY(1,1) PRIMARY KEY,\n  body NVARCHAR(MAX) NOT NULL\n);"
      },
      dates: {
        label: 'Orders in the last 30 days',
        sqlite: "SELECT id FROM orders\nWHERE order_date >= date('now', '-30 days');",
        postgres: "SELECT id FROM orders\nWHERE order_date >= CURRENT_DATE - INTERVAL '30 days';",
        mysql: "SELECT id FROM orders\nWHERE order_date >= CURDATE() - INTERVAL 30 DAY;",
        sqlserver: "SELECT id FROM orders\nWHERE order_date >= DATEADD(day, -30, CAST(GETDATE() AS DATE));"
      },
      upsert: {
        label: 'Upsert',
        sqlite: "INSERT INTO stock (book_id, copies) VALUES (3, 25)\nON CONFLICT (book_id) DO UPDATE SET copies = excluded.copies;",
        postgres: "INSERT INTO stock (book_id, copies) VALUES (3, 25)\nON CONFLICT (book_id) DO UPDATE SET copies = EXCLUDED.copies;",
        mysql: "INSERT INTO stock (book_id, copies) VALUES (3, 25)\nON DUPLICATE KEY UPDATE copies = VALUES(copies);",
        sqlserver: "MERGE stock AS t\nUSING (VALUES (3, 25)) AS s (book_id, copies)\nON t.book_id = s.book_id\nWHEN MATCHED THEN UPDATE SET copies = s.copies\nWHEN NOT MATCHED THEN INSERT (book_id, copies) VALUES (s.book_id, s.copies);"
      }
    };
    var NAMES = [['sqlite', 'SQLite'], ['postgres', 'PostgreSQL'], ['mysql', 'MySQL'], ['sqlserver', 'SQL Server']];
    var key = 'top';
    var grid = el('div', { class: 'w-dialects' });
    function draw() {
      grid.innerHTML = '';
      var mine = window.SQL_ENGINE === 'postgres' ? 'postgres' : 'sqlite';
      NAMES.forEach(function (n) {
        var text = QUERIES[key][n[0]];
        grid.appendChild(el('div', { class: 'w-dialect' + (n[0] === mine ? ' mine' : '') }, [
          el('div', { class: 'w-dialect-head' }, [el('b', { text: n[1] }), el('span', { text: n[0] === mine ? 'your engine' : '' })]),
          el('pre', { class: 'w-sql', text: text })
        ]));
      });
    }
    host.appendChild(el('div', { class: 'w-row' }, [seg(Object.keys(QUERIES).map(function (k) { return [k, QUERIES[k].label]; }), key, function (v) { key = v; draw(); })]));
    host.appendChild(grid);
    draw();
  });

  VIS.sqlSamples = (VIS.sqlSamples || []).concat([
    { name: 'injection-lab', db: 'empty', code: USERS + "SELECT id, username, is_admin FROM app_users WHERE username = '' OR 1=1 --' AND password_hash = 'wrong-password';" },
    { name: 'injection-lab', db: 'empty', code: USERS + "SELECT id, username FROM app_users WHERE username = 'admin' --' AND password_hash = 'wrong-password';", expect: [[1, 'admin']] },
    { name: 'injection-lab', db: 'empty', code: USERS + "SELECT id, username FROM app_users WHERE username = ''' OR ''1''=''1' AND password_hash = 'wrong-password';", expect: [] },
    { name: 'funnel-cohort', db: 'streaming', code: "WITH cohorts AS (SELECT id AS user_id, substr(CAST(signed_up AS TEXT), 1, 7) AS cohort FROM users), active AS (SELECT DISTINCT user_id, substr(CAST(played_at AS TEXT), 1, 7) AS month FROM plays) SELECT c.cohort, COUNT(DISTINCT c.user_id) AS size, COUNT(DISTINCT CASE WHEN a.month = '2025-01' THEN a.user_id END) AS jan FROM cohorts c LEFT JOIN active a ON a.user_id = c.user_id GROUP BY c.cohort ORDER BY c.cohort;" },
    { name: 'clean-steps', db: 'messy', code: "WITH fixed AS (SELECT id, NULLIF(TRIM(full_name), '') AS full_name, LOWER(TRIM(email)) AS email, CASE WHEN TRIM(city) IN ('', 'N/A') THEN NULL ELSE TRIM(city) END AS city, CASE WHEN NULLIF(signup_date, '') LIKE '__/__/____' THEN SUBSTR(NULLIF(signup_date, ''), 7, 4) || '-' || SUBSTR(NULLIF(signup_date, ''), 4, 2) || '-' || SUBSTR(NULLIF(signup_date, ''), 1, 2) ELSE REPLACE(NULLIF(signup_date, ''), '/', '-') END AS signup_date, CAST(CASE WHEN TRIM(amount) IN ('', 'N/A') THEN NULL ELSE TRIM(amount) END AS NUMERIC) AS amount, ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY id) AS copy FROM signups_raw) SELECT COUNT(*) FROM fixed WHERE copy = 1;", expect: [[12]] },
    { name: 'dialect-switcher', db: 'bookshop', code: "SELECT name || ' (' || COALESCE(city, '?') || ')' AS who FROM customers WHERE id = 1;" }
  ]);
})();

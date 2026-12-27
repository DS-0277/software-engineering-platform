/* Chapter 6: bigger data. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  var N = [
    { say: 'A nightly report. It takes about three and a half minutes.', L: [['df = pd.read_csv("orders.csv")', 8], ['df["money"] = df["n"] * df["price"]', 0.1], ['df["fee"] = df.apply(fee, axis=1)', 190], ['t = df.groupby("shop")["money"].sum()', 0.4], ['t.plot.bar()', 0.6]], why: '<code>apply</code> with <code>axis=1</code> calls Python once for every row. With <code>np.where</code> it takes a fraction of a second.' },
    { say: 'The files of 300 days are put together.', L: [['df = pd.DataFrame()', 0], ['for f in files:', 0], ['    new = pd.read_csv(f)', 12], ['    df = pd.concat([df, new])', 95], ['df.to_parquet("all.parquet")', 2]], why: 'Each <code>concat</code> copies everything collected so far. A list and one <code>concat</code> at the end do it in a second.' },
    { say: 'Somebody has already repaired a lot here.', L: [['df = pd.read_csv("visits.csv")', 74], ['df = df[["page", "minutes"]]', 0.3], ['df = df[df["minutes"] > 1]', 0.5], ['t = df.groupby("page").mean()', 0.8], ['t.sort_values("minutes")', 0]], why: 'Reading takes the time. The file has 60 columns, and two are used. <code>usecols</code> or Parquet helps.' },
    { say: 'Which customers are on the list of regulars?', L: [['regulars = list(vip["id"])', 0.1], ['df["vip"] = [x in regulars for x in df["id"]]', 130], ['n = df["vip"].sum()', 0], ['df.to_csv("out.csv")', 9]], why: '<code>in</code> searches the whole list every time. <code>df["id"].isin(regulars)</code> uses a lookup table.' },
    { say: 'And this one?', L: [['df = pd.read_csv("beds.csv")', 1.2], ['df["ok"] = df.apply(check, axis=1)', 2.1], ['t = df.groupby("bed").mean()', 0.1], ['t.plot()', 0.7]], why: 'Four seconds, once a month. <b>Nothing</b> here is worth your time. The <code>apply</code> is the slowest line, and it may stay.', none: true }
  ];
  KTLAB.custom('slow-line', function (box) {
    var i = 0, pick = -1, say = el('p', { style: 'margin:0' }), list = el('div', { style: 'display:grid;gap:6px' }), out = el('div', { class: 'bn-say', 'aria-live': 'polite' }), row = el('div', { class: 'bn-row' });
    var none = el('button', { type: 'button', class: 'btn small', text: 'No line is worth it', onclick: function () { pick = 99; show(); } }), next = el('button', { type: 'button', class: 'btn small run', text: 'Next notebook', onclick: function () { i = (i + 1) % N.length; pick = -1; show(); } });
    row.appendChild(none); row.appendChild(next); [say, list, row, out].forEach(function (x) { box.appendChild(x); });
    function show() {
      var n = N[i], max = Math.max.apply(null, n.L.map(function (l) { return l[1]; })), open = pick >= 0; say.innerHTML = '<b>Notebook ' + (i + 1) + ' of ' + N.length + '.</b> ' + n.say; list.innerHTML = '';
      n.L.forEach(function (l, k) {
        var b = el('button', { type: 'button', style: 'display:grid;gap:4px;text-align:left;padding:9px 12px;border:1px solid #cdb488;border-radius:10px;background:' + (pick === k ? '#e6c98a' : '#f7ecd5') + ';color:#3a2f25;cursor:pointer;font:inherit', onclick: function () { pick = k; show(); } }, [el('code', { text: l[0], style: 'white-space:pre-wrap;overflow-wrap:anywhere;background:none;color:inherit;padding:0' })]);
        if (open) b.appendChild(el('span', { style: 'display:flex;align-items:center;gap:8px' }, [el('i', { style: 'display:block;height:9px;border-radius:5px;background:' + (l[1] === max ? '#b04a1c' : '#146b66') + ';width:' + Math.max(1, 70 * l[1] / max) + '%' }), el('small', { text: l[1] + ' s' })]));
        list.appendChild(b);
      });
      var right = n.none ? pick === 99 : pick >= 0 && pick < 99 && n.L[pick][1] === max; out.innerHTML = open ? '<b>' + (right ? 'Yes.' : 'Look at the bars.') + '</b> ' + n.why : 'Which line would you repair? Decide before you see the times.';
    }
    show();
  });
  var C = ['date', 'shop', 'price', 'note'], T = ['lake', 'moss', 'persimmon', 'plum'], a = {}, i, r;
  for (r = 0; r < 4; r++) for (i = 0; i < 4; i++) a['c' + r + i] = ['t_block', { x: -5.0 + i * 0.62, z: -1.6 + r * 1.0, y: 0.05, sx: 0.52, sz: 0.52, sy: 0.4, tint: T[i], tag: r === 0 ? C[i] : '', info: ['Row ' + (r + 1) + ', ' + C[i], 'In a CSV, the four values of a row lie one after the other.'] }];
  for (i = 0; i < 4; i++) a['d' + i] = ['t_tray', { x: 3.6, z: -1.9 + i * 1.25, sx: 1.6, sz: 0.5, tint: T[i], tag: C[i], tagY: 0.05, info: ['The drawer "' + C[i] + '"', 'All values of one column together, packed small, with the smallest and largest value on the label.'] }];
  for (r = 0; r < 4; r++) for (i = 0; i < 4; i++) a['p' + r + i] = ['t_block', { x: 2.4 + r * 0.7, z: -1.9 + i * 1.25, y: 0.1, sx: 0.42, sz: 0.42, sy: 0.3, tint: T[i] }];
  a.a = G.at('t_mark', -4.1, 3.2, 'dark', 'CSV: a sack', null, { s: 0.9 }); a.b = G.at('t_mark', 3.6, 3.8, 'dark', 'Parquet: drawers', null, { s: 0.9 }); a.me = ['bot', { x: -0.4, z: 0.2, s: 0.7, tag: 'price, please' }];
  function each(f) { var o = {}; for (var r = 0; r < 4; r++) for (var i = 0; i < 4; i++) { var v = f(r, i); if (v) o[v[0]] = v[1]; } return o; }
  KT3D.lab('drawers-3d', {
    set: 'pottingshed', view: { dist: 13, pitch: 0.78, y: 0, z: 0.8 }, actors: a,
    scenes: [
      { tab: 'One column', start: ['The same 16 values, stored twice', 'Left as a CSV, row after row. Right as Parquet, column after column. You only need the price.'], steps: [
        { t: 'The sack', p: 'To find where the price stands in each row, the computer has to read every row from the start: date, comma, shop, comma. All 16 values are touched.', do: G.mix(each(function (r, i) { return ['c' + r + i, { hop: 0.5, sy: 0.7 }]; }), { a: { tag: '16 of 16 values read', tone: 'red' }, me: { x: -1.6 } }) },
        { t: 'The chest', p: 'Parquet knows where the drawer "price" is. The others stay shut.', do: G.mix(each(function (r, i) { return i === 2 ? ['p' + r + i, { hop: 0.6, sy: 0.6 }] : null; }), each(function (r, i) { return ['c' + r + i, { sy: 0.4 }]; }), { b: { tag: '4 of 16 values read' }, d2: { idle: 'glow' }, me: { x: 1.2, z: 0.9 } }) },
        { t: 'With 60 columns', p: 'The more columns a table has, the larger the difference. And equal kinds of values can be packed much smaller.', do: { d2: { idle: '' } } }
      ] },
      { tab: 'A whole table', start: ['Now you need everything', 'All columns, all rows.'], steps: [
        { t: 'Both read all', p: 'The advantage is smaller now. What remains: the file is packed, and nobody has to guess the types.', do: G.mix(each(function (r, i) { return ['p' + r + i, { hop: 0.4 }]; }), each(function (r, i) { return ['c' + r + i, { hop: 0.4 }]; }), { me: { tag: 'everything, please' } }) },
        { t: 'The sack forgets', p: 'Out of the CSV the date comes as text, every time again. If nobody turns it into a date, the months are later sorted by the alphabet.', do: each(function (r, i) { return i === 0 ? ['c' + r + i, { tint: 'grey', tag: r === 0 ? '"03/04/26"?' : '', tone: 'red', idle: 'shake' }] : null; }), pop: ['red', 'Flow broken: the types are gone', 'A CSV holds only characters. Store your own results as Parquet, then a date stays a date.', 0, 'Back to one column'] }
      ] }
    ]
  });
  KTINFO.sheet('three-tools', { title: 'One task, three tools', sub: 'The question is always the same: plants with six or more hours of sun, mean yield per variety, best first.', c: 'teal', blocks: [
    { n: 3, cards: [
      { op: 'pd', title: 'pandas', text: '<code>df[df.sun >= 6]</code><br><code>.groupby("variety")</code><br><code>.agg(...)</code><br><b>Good at:</b> everything that fits into the memory, and all charts and models.', c: 'persimmon' },
      { op: 'pl', title: 'Polars', text: '<code>scan_csv(...)</code><br><code>.filter(pl.col("sun") >= 6)</code><br><code>.group_by(...).agg(...)</code><br><b>Good at:</b> long chains with many millions of rows.', c: 'lake' },
      { op: 'SQL', title: 'DuckDB', text: '<code>SELECT variety, AVG(...)</code><br><code>FROM \'file.parquet\'</code><br><code>GROUP BY variety</code><br><b>Good at:</b> large files and joins, straight from the disk.', c: 'moss' }
    ] },
    { n: 3, cards: [
      { title: 'pandas: how it works', text: 'Step by step, at once. Mostly on one core.', c: 'persimmon' },
      { title: 'Polars: how it works', text: 'First a plan, then all cores together. No index.', c: 'lake' },
      { title: 'DuckDB: how it works', text: 'A database inside your notebook. First a plan, then all cores, and the disk if needed.', c: 'moss' }
    ] },
    { n: 3, cards: [
      { title: 'pandas: watch out', text: 'Needs three to five times the size of the table as memory.', c: 'persimmon' },
      { title: 'Polars: watch out', text: 'Forget <code>collect()</code>, and you only hold a plan.', c: 'lake' },
      { title: 'DuckDB: watch out', text: 'The result comes back as pandas with <code>.df()</code>. Ask for little.', c: 'moss' }
    ] }
  ] });
})();

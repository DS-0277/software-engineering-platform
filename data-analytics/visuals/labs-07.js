/* Tools inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-steps', {
    kind: 'query',
    text: `<p>files:</p>`,
    queries: {
      'Stock': `let
    Source = Csv.Document(File.Contents("stock.csv"), [Delimiter = ";"])
in
    Source`
    },
    files: { 'stock.csv': 'Artikel;Stück;Gewicht kg;Gezählt am\nOlive tree;14;8,5;30.06.2026\nMonstera;32;1,2;30.06.2026\nClay pot;210;0,65;29.06.2026\nBamboo;9;12,75;29.06.2026' },
    goals: [
      { t: 'The first row has become the names of the columns', f: function (s, h) { return (h.ok('Stock') && h.has('Stock', ['Artikel', 'Stück'])); } },
      { t: '<code>Gewicht kg</code> is a number: 23.1 kg in total', f: function (s, h) { return (h.ok('Stock') && h.has('Stock', 'Gewicht kg') && h.near(h.sum('Stock', 'Gewicht kg'), 23.1)); } },
      { t: '<code>Gezählt am</code> is a date', f: function (s, h) { return (h.ok('Stock') && h.is('Stock', 'Gezählt am', 'date') && h.errors('Stock') === 0); } }
    ],
    hint: '<b>Rows</b>, then <i>First row as headers</i>. Then click the small sign beside the name of a column. For the weight and the date, choose <i>Germany</i> as the way of writing: Austria writes the same way.',
    solution: `// Query Stock
let
    Source = Csv.Document(File.Contents("stock.csv"), [Delimiter = ";"]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {{"Stück", Int64.Type}, {"Gewicht kg", type number}, {"Gezählt am", type date}}, "de-DE")
in
    Typed`
  });

  DESK.lab('unpivot-budget', {
    kind: 'query',
    text: `<p>Click <b>Columns</b>, tick the right ones, and unpivot. Name the new columns <code>Month</code> and <code>Budget</code>.</p>`,
    queries: {
      'Budget': `let
    Source = Csv.Document(File.Contents("budget.csv")),
    Headers = Table.PromoteHeaders(Source)
in
    Headers`
    },
    src: function () { return { files: { 'budget.csv': 'Shop,Jan,Feb,Mar,Apr,May,Jun\nHarbour Street,4200,4300,5900,6800,7300,5700\nMill Lane,3100,3300,4600,5000,5800,4300\nStation Road,1900,2000,3000,3100,3500,2600\nOnline,3600,4100,5700,6200,7000,5400' }, next: { files: { 'budget.csv': 'Shop,Jan,Feb,Mar,Apr,May,Jun,Jul\nHarbour Street,4200,4300,5900,6800,7300,5700,5100\nMill Lane,3100,3300,4600,5000,5800,4300,3900\nStation Road,1900,2000,3000,3100,3500,2600,2400\nOnline,3600,4100,5700,6200,7000,5400,5200' } } }; },
    goals: [
      { t: 'One row per shop and month: 24 rows with <code>Shop</code>, <code>Month</code> and <code>Budget</code>', f: function (s, h) { return (h.ok('Budget') && h.count('Budget') === 24 && h.has('Budget', ['Shop', 'Month', 'Budget'])); } },
      { t: '<code>Budget</code> is a number: 108,400 in total', f: function (s, h) { return (h.ok('Budget') && h.has('Budget', 'Budget') && h.near(h.sum('Budget', 'Budget'), 108400)); } },
      { t: 'It also works after the refresh, when July is added: 28 rows', f: function (s, h) { return (h.ok('Budget') && h.has('Budget', 'Month') && h.next((h) => h.ok('Budget') && h.count('Budget') === 28)); } }
    ],
    hint: 'Tick only <code>Shop</code>, then <i>Unpivot all but the ticked</i>. Set the type of <code>Budget</code> afterwards. Try <b>Refresh with next month\'s data</b>.',
    solution: `// Query Budget
let
    Source = Csv.Document(File.Contents("budget.csv")),
    Headers = Table.PromoteHeaders(Source),
    Long = Table.UnpivotOtherColumns(Headers, {"Shop"}, "Month", "Budget"),
    Typed = Table.TransformColumnTypes(Long, {{"Budget", Currency.Type}})
in
    Typed`
  });

  DESK.lab('three-shops', {
    kind: 'query',
    text: `<p>The file of Station Road calls its columns differently. Rename them, then open <code>All</code> and append the three tables (<b>Append</b>). <code>All</code> starts with Harbour Street.</p>`,
    queries: {
      'Harbour': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("harbour.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"pieces", Int64.Type}, {"sales", type number}}),
    Shop = Table.AddColumn(Typed, "shop", each "Harbour Street")
in
    Shop`,
      'Mill': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("mill.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"pieces", Int64.Type}, {"sales", type number}}),
    Shop = Table.AddColumn(Typed, "shop", each "Mill Lane")
in
    Shop`,
      'Station': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("station.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"day", type date}, {"pieces", Int64.Type}, {"Sales", type number}}),
    Shop = Table.AddColumn(Typed, "shop", each "Station Road")
in
    Shop`,
      'All': `let
    Source = Harbour
in
    Source`
    },
    src: function (FERN) { var L = FERN.orderList('2026-06-22', '2026-06-28'), f = function (shop, head) { return head + '\n' + L.filter(function (o) { return o.shop === shop; }).map(function (o) { return [o.order_id, o.date, o.pieces, o.amount.toFixed(2)].join(','); }).join('\n'); }; return { files: { 'harbour.csv': f('Harbour Street', 'order,date,pieces,sales'), 'mill.csv': f('Mill Lane', 'order,date,pieces,sales'), 'station.csv': f('Station Road', 'order,day,pieces,Sales') } }; }, open: 'All',
    goals: [
      { t: '<code>Station</code> uses the same names as the others: <code>date</code> and <code>sales</code>', f: function (s, h) { return (h.ok('Station') && h.has('Station', ['date', 'sales'])); } },
      { t: '<code>All</code> holds the rows of the three shops', f: function (s, h) { return (h.ok('All') && h.count('All') === h.count('Harbour') + h.count('Mill') + h.count('Station') && h.distinct('All', 'shop').length === 3); } },
      { t: 'And exactly five columns', f: function (s, h) { return (h.ok('All') && h.ok('Station') && h.distinct('All', 'shop').length === 3 && h.cols('All').length === 5 && h.errors('All') === 0); } }
    ],
    hint: 'In <code>Station</code>, click the name of the column <code>day</code>, write <code>date</code>, <i>Rename</i>. The same for <code>Sales</code>.',
    solution: `// Query Station
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("station.csv"))),
    Same = Table.RenameColumns(Source, {{"day", "date"}, {"Sales", "sales"}}),
    Typed = Table.TransformColumnTypes(Same, {{"date", type date}, {"pieces", Int64.Type}, {"sales", type number}}),
    Shop = Table.AddColumn(Typed, "shop", each "Station Road")
in
    Shop
// Query All
let
    Source = Harbour,
    Appended = Table.Combine({Source, Mill, Station})
in
    Appended`
  });

  DESK.lab('read-the-m', {
    kind: 'query',
    text: `<p>The question: which <b>online</b> orders in June had an amount of <b>at least $60</b>, largest first? Three lines answer something else.</p>`,
    queries: {
      'Large': `let
    Source = Sql.Database("server", "fernfield"){[Schema = "dbo", Item = "orders"]}[Data],
    Shop = Table.SelectRows(Source, each [shop] = "Mill Lane"),
    Amount = Table.SelectRows(Shop, each [amount] > 160),
    Sorted = Table.Sort(Amount, {{"amount", Order.Ascending}})
in
    Sorted`
    },
    src: function (FERN) { return { database: { orders: FERN.orderList('2026-06-01', '2026-06-30').map(function (o) { return { order_id: o.order_id, date: o.date, shop: o.shop, amount: o.amount }; }) } }; }, codeOpen: true,
    goals: [
      { t: 'Only online orders', f: function (s, h) { return (h.ok('Large') && h.count('Large') > 0 && h.distinct('Large', 'shop').join() === 'Online'); } },
      { t: 'At least $60, and none is missing', f: function (s, h) { return (h.ok('Large') && h.count('Large') === FERN.orderList('2026-06-01', '2026-06-30').filter((o) => o.shop === 'Online' && o.amount >= 60).length); } },
      { t: 'The largest comes first', f: function (s, h) { return (h.ok('Large') && h.count('Large') > 1 && h.rows('Large').every((r, i, a) => !i || a[i - 1].amount >= r.amount)); } }
    ],
    hint: 'Change <code>"Mill Lane"</code>, <code>&gt; 160</code> and <code>Order.Ascending</code>. Then <b>Run the code</b>.',
    solution: `// Query Large
let
    Source = Sql.Database("server", "fernfield"){[Schema = "dbo", Item = "orders"]}[Data],
    Shop = Table.SelectRows(Source, each [shop] = "Online"),
    Amount = Table.SelectRows(Shop, each [amount] >= 60),
    Sorted = Table.Sort(Amount, {{"amount", Order.Descending}})
in
    Sorted`
  });

  DESK.lab('folder-january', {
    kind: 'query',
    text: `<p>The function <code>ReadMonth</code> already works for one file. In <code>Year</code>, call it for every file and stack the results. Then refresh: July brings a file more, and a photo.</p>`,
    queries: {
      'ReadMonth': `(content as binary) as table =>
let
    Source = Table.PromoteHeaders(Csv.Document(content)),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
      'Year': `let
    Source = Folder.Files("C:\\data\\monthly"),
    Data = Table.AddColumn(Source, "Data", each [Name])
in
    Data`
    },
    src: function (FERN) { var f = function (m, L) { return 'order,date,shop,amount\n' + L.slice(0, 40).map(function (o) { return [o.order_id, o.date, o.shop, o.amount.toFixed(2)].join(','); }).join('\n'); }, F2 = {}, N = []; ['01', '02', '03', '04', '05', '06'].forEach(function (m) { var n = '2026-' + m + '.csv'; F2[n] = f(m, FERN.orderList('2026-' + m + '-01', '2026-' + m + '-28')); N.push(n); }); var G = Object.assign({}, F2, { '2026-07.csv': 'order,date,shop,amount\n26700,2026-07-01,Online,44.50\n26701,2026-07-01,Mill Lane,12.00', 'shop-front.jpg': 'photo' }); return { files: F2, folders: { monthly: N }, next: { files: G, folders: { monthly: N.concat(['2026-07.csv', 'shop-front.jpg']) } } }; }, open: 'Year', codeOpen: true,
    goals: [
      { t: '<code>Year</code> holds the orders of all six files (240 rows)', f: function (s, h) { return (h.ok('Year') && h.has('Year', ['date', 'amount']) && h.count('Year') === 240); } },
      { t: 'After the refresh, July is there, and the photo does no harm (242 rows)', f: function (s, h) { return (h.ok('Year') && h.next((h) => h.ok('Year') && h.count('Year') === 242 && h.has('Year', 'amount') && h.errors('Year') === 0)); } }
    ],
    hint: 'Filter first: <code>Table.SelectRows(Source, each [Extension] = ".csv")</code>. Then <code>each ReadMonth([Content])</code> instead of <code>each [Name]</code>.<br>To stack: <code>Table.Combine(Data[Data])</code>.',
    solution: `// Query Year
let
    Source = Folder.Files("C:\\data\\monthly"),
    #"Only CSV" = Table.SelectRows(Source, each [Extension] = ".csv"),
    Data = Table.AddColumn(#"Only CSV", "Data", each ReadMonth([Content])),
    Stacked = Table.Combine(Data[Data])
in
    Stacked`
  });
})();

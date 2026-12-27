window.LESSONS.push({
  id: 'query-tickets',
  title: 'Fix-it set: five queries that fail',
  summary: 'Broken steps, wrong types, doubled rows and a changed source.',
  sections: [
    {
      heading: 'How to read a failed refresh',
      html: `
<p>Work from the front to the back:</p>
<ol><li><b>Which query</b> has the warning sign? If several have one, begin with the one that the others are built on.</li><li><b>Which step</b> is the first broken one? Everything behind it is only a consequence.</li><li><b>What does the message say?</b> "The column ‘amount’ of the table wasn't found" names the column. "We couldn't convert to Number" names the value.</li><li><b>What did the step before hand over?</b> Click it. Usually you see at once what is different.</li></ol>
`
    },
    {
      heading: 'And if there is no message?',
      html: `
<p>Then compare: rows before and after each step, the range of the dates, the total against the books. In the five tickets, three queries stop, and two run and are wrong.</p>
`,
      tip: 'Change one thing at a time, and look at the result after each change.'
    }
  ],
  exercises: [
    {
      id: 'query-tickets-1',
      title: 'Ticket 1: "The column wasn\'t found"',
      instructions: `<p>Milo: "The query for my stock list has been broken since yesterday. I only gave the column a nicer name!"</p>
<p>He renamed a column in an <b>early</b> step. Repair the query without changing his name <code>Pieces</code>. At the end there must be the three products with fewer than 10 pieces.</p>`,
      kind: 'query',
      queries: {
      'Low': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("stock.csv"))),
    Named = Table.RenameColumns(Source, {{"units", "Pieces"}}),
    Typed = Table.TransformColumnTypes(Named, {{"units", Int64.Type}}),
    Low = Table.SelectRows(Typed, each [units] < 10)
in
    Low`
    },
      files: { 'stock.csv': 'product,units,shelf\nMonstera,6,A1\nPothos,41,A2\nCalathea,3,A2\nSnake plant,22,B1\nBoston fern,9,B3' }, codeOpen: true,
      goals: [
      { t: 'Three products with fewer than 10 pieces', f: function (s, h) { return (h.ok('Low') && h.count('Low') === 3); } },
      { t: 'The column is still called <code>Pieces</code>', f: function (s, h) { return (h.ok('Low') && h.has('Low', 'Pieces')); } }
    ],
      hint: 'After the renaming, every later step must use the new name.',
      solution: `// Query Low
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("stock.csv"))),
    Named = Table.RenameColumns(Source, {{"units", "Pieces"}}),
    Typed = Table.TransformColumnTypes(Named, {{"Pieces", Int64.Type}}),
    Low = Table.SelectRows(Typed, each [Pieces] < 10)
in
    Low`
    },
    {
      id: 'query-tickets-2',
      title: 'Ticket 2: errors in the total',
      instructions: `<p>Tess: "The total of the invoices shows an error instead of a number."</p>
<p>Three amounts can't be read. Two of them are numbers with a currency sign or a thousands comma. One is really empty ("tbc"). Repair the text <b>before</b> the type, so that the two good amounts survive. Only the "tbc" becomes <code>null</code>.</p>`,
      kind: 'query',
      queries: {
      'Invoices': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("invoices.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"amount", type number}}, "de-DE")
in
    Typed`,
      'Total': `List.Sum(Invoices[amount])`
    },
      files: { 'invoices.csv': 'invoice,amount\nR-1,420.00\nR-2,$185.50\nR-3,96.20\nR-4,"1,240.00"\nR-5,tbc\nR-6,310.00' }, open: 'Total',
      goals: [
      { t: 'The total is 2,251.70', f: function (s, h) { return (h.ok('Total') && h.near(h.t('Total'), 2251.7)); } },
      { t: 'No errors, and exactly one empty amount (R-5)', f: function (s, h) { return (h.ok('Invoices') && h.errors('Invoices') === 0 && h.rows('Invoices').filter((r) => r.amount === null).map((r) => r.invoice).join() === 'R-5'); } },
      { t: 'All six invoices are still there', f: function (s, h) { return (h.ok('Invoices') && h.count('Invoices') === 6); }, keep: true }
    ],
      hint: 'Look at the locale of the type step: this file is written the American way. German reads 420.00 as 42,000.<br>Replace <code>$</code> with nothing, then set the type without a locale, then <i>Errors become null</i>.',
      solution: `// Query Invoices
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("invoices.csv"))),
    #"No sign" = Table.ReplaceValue(Source, "$", "", Replacer.ReplaceText, {"amount"}),
    Typed = Table.TransformColumnTypes(#"No sign", {{"amount", type number}}, "en-US"),
    #"tbc is empty" = Table.ReplaceErrorValues(Typed, {{"amount", null}})
in
    #"tbc is empty"`
    },
    {
      id: 'query-tickets-3',
      title: 'Ticket 3: sales went up overnight',
      instructions: `<p>Omar: "According to the report, we sold 21 pieces. I counted 15."</p>
<p>No error, but too many rows after the merge. Repair it at the right place: in the price list, the <b>newest</b> price of each product counts.</p>`,
      kind: 'query',
      queries: {
      'Prices': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("prices.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"price", type number}, {"valid_from", type date}})
in
    Typed`,
      'Sold': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("sold.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"quantity", Int64.Type}}),
    Merged = Table.NestedJoin(Typed, {"product"}, Prices, {"product"}, "p", JoinKind.LeftOuter),
    Price = Table.ExpandTableColumn(Merged, "p", {"price"})
in
    Price`
    },
      files: { 'sold.csv': 'line,product,quantity\n1,Monstera,3\n2,Pothos,6\n3,Lavender,4\n4,Clay pot,2', 'prices.csv': 'product,price,valid_from\nMonstera,22,2025-01-01\nMonstera,24,2026-03-01\nPothos,9.5,2025-01-01\nLavender,6,2025-01-01\nClay pot,7,2025-01-01\nLavender,,2024-01-01\nClay pot,6.5,2024-06-01' }, open: 'Sold',
      goals: [
      { t: '<code>Sold</code> has 4 rows and 15 pieces again', f: function (s, h) { return (h.ok('Sold') && h.count('Sold') === 4 && h.sum('Sold', 'quantity') === 15); } },
      { t: 'The Monstera has the new price of 24, and no price is empty', f: function (s, h) { return (h.ok('Sold') && h.count('Sold') === 4 && h.find('Sold', { product: 'Monstera' }).price === 24 && h.find('Sold', { product: 'Lavender' }).price === 6 && h.find('Sold', { product: 'Clay pot' }).price === 7); } },
      { t: 'The repair is in <code>Prices</code>', f: function (s, h) { return (h.ok('Prices') && h.count('Prices') === 4); } }
    ],
      hint: 'In <code>Prices</code>: sort by <code>valid_from</code>, newest first. Then remove duplicates by <code>product</code>: the first of each stays.<br>In the real Power Query, put <code>Table.Buffer( )</code> around the sorted table. Otherwise the order may get lost before the duplicates are removed.',
      solution: `// Query Prices
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("prices.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"price", type number}, {"valid_from", type date}}),
    Newest = Table.Buffer(Table.Sort(Typed, {{"valid_from", Order.Descending}})),
    Once = Table.Distinct(Newest, {"product"})
in
    Once`
    },
    {
      id: 'query-tickets-4',
      title: 'Ticket 4: works in June, fails in July',
      instructions: `<p>Ida: "On the first of the month the query always breaks."</p>
<p>The query names each month. Next month a column is added, and one has another name. Rewrite it so that it works before <b>and</b> after the refresh: <code>channel</code>, <code>month</code>, <code>visits</code>, long, with numbers.</p>`,
      kind: 'query',
      queries: {
      'Visits': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("visits.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"April", Int64.Type}, {"May", Int64.Type}, {"June", Int64.Type}}),
    Long = Table.Unpivot(Typed, {"April", "May", "June"}, "month", "visits")
in
    Long`
    },
      src: function () { return { files: { 'visits.csv': 'channel,April,May,June\nSearch,2100,2400,1900\nInstagram,1700,2200,2100\nFlyer,120,90,60' }, next: { files: { 'visits.csv': 'channel,May,June,July\nSearch,2400,1900,1800\nInstagram,2200,2100,2300\nFlyer,90,60,40\nPodcast,0,0,210' } } }; },
      goals: [
      { t: 'After the refresh there are 12 rows, with July', f: function (s, h) { return (h.next((h) => h.ok('Visits') && h.count('Visits') === 12 && h.distinct('Visits', 'month').includes('July'))); } },
      { t: '<code>visits</code> is a number: 13,100 after the refresh', f: function (s, h) { return (h.next((h) => h.ok('Visits') && h.has('Visits', 'visits') && h.sum('Visits', 'visits') === 13100)); } },
      { t: 'This month still gives 9 rows', f: function (s, h) { return (h.ok('Visits') && h.count('Visits') === 9); }, keep: true }
    ],
      hint: 'First unpivot everything except <code>channel</code>, and only then set the type of the one column <code>visits</code>.',
      solution: `// Query Visits
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("visits.csv"))),
    Long = Table.UnpivotOtherColumns(Source, {"channel"}, "month", "visits"),
    Typed = Table.TransformColumnTypes(Long, {{"visits", Int64.Type}})
in
    Typed`
    },
    {
      id: 'query-tickets-5',
      title: 'Ticket 5: half of the orders have no town',
      instructions: `<p>Tess: "In the list per town, 'null' is the biggest customer."</p>
<p>The merge finds only some of the customers. Two reasons: the key in one table is a <b>text with a space</b>, and capital letters differ. Repair the keys on both sides, then merge. Only the order of the customer who really doesn't exist (C-9) may stay without a town.</p>`,
      kind: 'query',
      queries: {
      'Customers': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("customers.csv")))
in
    Source`,
      'Orders': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("orders.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"amount", type number}}),
    Merged = Table.NestedJoin(Typed, {"customer"}, Customers, {"customer"}, "c", JoinKind.LeftOuter),
    Town = Table.ExpandTableColumn(Merged, "c", {"town"})
in
    Town`
    },
      files: { 'orders.csv': 'order,customer,amount\n1,C-1,20\n2,c-2,35\n3,C-3 ,15\n4,C-9,44\n5, c-1,12\n6,C-4,27', 'customers.csv': 'customer,town\nC-1,Saltmarsh\nC-2,Oakford\nC-3,Westbury\nc-4,Oakford' }, open: 'Orders',
      goals: [
      { t: 'Only one order has no town, that of C-9', f: function (s, h) { return (h.ok('Orders') && h.rows('Orders').filter((r) => r.town === null).map((r) => r.customer).join() === 'C-9'); } },
      { t: 'Oakford has $62', f: function (s, h) { return (h.ok('Orders') && h.rows('Orders').filter((r) => r.town === 'Oakford').reduce((a, r) => a + r.amount, 0) === 62); } },
      { t: 'There are still 6 orders', f: function (s, h) { return (h.ok('Orders') && h.count('Orders') === 6); }, keep: true }
    ],
      hint: 'Trim and capital letters in <b>both</b> queries, before the merge.',
      solution: `// Query Customers
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("customers.csv"))),
    Key = Table.TransformColumns(Source, {{"customer", each Text.Upper(Text.Trim(_)), type text}})
in
    Key
// Query Orders
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("orders.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"amount", type number}}),
    Key = Table.TransformColumns(Typed, {{"customer", each Text.Upper(Text.Trim(_)), type text}}),
    Merged = Table.NestedJoin(Key, {"customer"}, Customers, {"customer"}, "c", JoinKind.LeftOuter),
    Town = Table.ExpandTableColumn(Merged, "c", {"town"})
in
    Town`
    }
  ],
  quiz: [
    { q: 'Six steps have a warning sign. Where do you begin?', options: ['At the last one', 'At the first broken one', 'At the shortest one', 'With a new query'], answer: 1, explain: 'The others only fail because they get nothing from it.' },
    { q: 'A cell shows an error because of "$185.50". What is the best repair?', options: ['Replace the error with null', 'Delete the row', 'Remove the sign from the text before the type is set', 'Type the number by hand'], answer: 2, explain: 'The value is readable. With null, $185.50 would be lost.' },
    { q: 'Why is a quiet mistake worse than an error message?', options: ['It takes longer to calculate', 'Nobody looks for it, and the wrong number is used', 'It can\'t be repaired', 'It only happens in large files'], answer: 1, explain: 'That is why a check runs along.' }
  ],
  project:
  {
    id: 'query-tickets-p',
    title: 'The report that never stops',
    instructions: `<p>Build a query that you would dare to leave alone while you are on holiday. The folder <code>returns</code> gets a file from each shop every month. You know from experience:</p>
<ul><li>the reason is sometimes called <code>reason</code>, sometimes <code>why</code></li><li><code>pieces</code> sometimes contains "?" (it must become <code>null</code>)</li><li>other files lie in the folder, too</li></ul>
<p>Build <code>Returns</code> with the columns <code>date</code>, <code>product</code>, <code>pieces</code>, <code>reason</code>, without errors, now and after the refresh.</p>`,
    kind: 'query',
    queries: {
    'ReadReturns': `(content as binary) as table =>
let
    Source = Table.PromoteHeaders(Csv.Document(content))
in
    Source`,
    'Returns': `let
    Source = Folder.Files("C:\\data\\returns")
in
    Source`
  },
    files: { 'harbour.csv': 'date,product,pieces,reason\n2026-06-02,Calathea,2,brown leaves\n2026-06-11,Calathea,1,brown leaves\n2026-06-20,Monstera,1,too large', 'mill.csv': 'date,product,pieces,why\n2026-06-05,Calathea,3,brown leaves\n2026-06-16,Clay pot,1,broken' }, folders: { returns: ['harbour.csv', 'mill.csv'] },
next: { files: { 'harbour.csv': 'date,product,pieces,reason\n2026-07-02,Calathea,2,brown leaves\n2026-07-11,Pothos,?,snails', 'mill.csv': 'date,product,pieces,why,cashier\n2026-07-05,Calathea,4,brown leaves,Ana', 'station.csv': 'date,product,pieces,reason\n2026-07-09,Clay pot,2,broken', 'notes.txt': 'call Omar' }, folders: { returns: ['harbour.csv', 'mill.csv', 'station.csv', 'notes.txt'] } }, open: 'ReadReturns', codeOpen: true,
    goals: [
    { t: 'Now: 5 rows, 8 pieces, every row has a reason', f: function (s, h) { return (h.ok('Returns') && h.has('Returns', ['date', 'product', 'pieces', 'reason']) && h.count('Returns') === 5 && h.sum('Returns', 'pieces') === 8 && h.rows('Returns').every((r) => r.reason)); } },
    { t: 'After the refresh: 4 rows, 8 pieces, no error', f: function (s, h) { return (h.next((h) => h.ok('Returns') && h.count('Returns') === 4 && h.has('Returns', 'pieces') && h.sum('Returns', 'pieces') === 8 && h.errors('Returns') === 0)); } },
    { t: 'Exactly the four columns, <code>date</code> is a date', f: function (s, h) { return (h.next((h) => h.ok('Returns') && h.cols('Returns').join() === 'date,product,pieces,reason' && h.is('Returns', 'date', 'date'))); } }
  ],
    hint: 'In the function: rename <code>why</code> with <code>MissingField.Ignore</code>, keep four columns, set the types, replace errors in <code>pieces</code>.<br>In <code>Returns</code>: filter by <code>.csv</code>, call the function for <code>[Content]</code>, stack with <code>Table.Combine</code>.',
    solution: `// Query ReadReturns
(content as binary) as table =>
let
    Source = Table.PromoteHeaders(Csv.Document(content)),
    Same = Table.RenameColumns(Source, {{"why", "reason"}}, MissingField.Ignore),
    Four = Table.SelectColumns(Same, {"date", "product", "pieces", "reason"}),
    Typed = Table.TransformColumnTypes(Four, {{"date", type date}, {"pieces", Int64.Type}}),
    #"? is empty" = Table.ReplaceErrorValues(Typed, {{"pieces", null}})
in
    #"? is empty"
// Query Returns
let
    Source = Folder.Files("C:\\data\\returns"),
    #"Only CSV" = Table.SelectRows(Source, each [Extension] = ".csv"),
    Data = Table.AddColumn(#"Only CSV", "Data", each ReadReturns([Content])),
    Stacked = Table.Combine(Data[Data])
in
    Stacked`
  }
});

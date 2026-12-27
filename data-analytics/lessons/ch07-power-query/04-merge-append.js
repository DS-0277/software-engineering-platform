window.LESSONS.push({
  id: 'merge-append',
  title: 'Merge and append',
  summary: 'Join types, stacking files, and checking the row count.',
  sections: [
    {
      heading: 'Beside each other or on top of each other',
      html: `
<p>There are two ways to make one table out of two:</p>
<ul><li><b>Append</b> puts tables <b>on top of each other</b>. Same columns, more rows. January under December, Station Road under Mill Lane.</li><li><b>Merge</b> puts tables <b>beside each other</b>. Same rows, more columns. To each sale the category of the product. It is the lookup from Chapter 5 and the join from SQL.</li></ul>
<p>If you aren't sure, ask: do I want more rows or more columns?</p>
`
    },
    {
      heading: 'Append trusts the names',
      html: `
<p>Append matches columns by their <b>name</b>. "Sales" and "sales" are two different names. The result then has both columns, each half empty, and no error message.</p>
<p>So before appending: the same names, the same types, in every table. And add a column that says where the row comes from, or nobody can tell the shops apart later.</p>
`
    },
    {
      heading: 'Merge: which rows may stay?',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Keeps</th><th>Use</th></tr><tr><td><b>Left outer</b></td><td>all rows of the first table</td><td>the normal case: bring something along</td></tr><tr><td><b>Inner</b></td><td>only rows that match in both</td><td>when the rest really isn't needed</td></tr><tr><td><b>Full outer</b></td><td>everything from both</td><td>comparing two lists</td></tr><tr><td><b>Left anti</b></td><td>only rows <b>without</b> a match</td><td>finding what is missing</td></tr></table></div>
<p>Left anti is the quiet hero. After every merge ask with it: which rows have found nobody?</p>
<p><b>The row count.</b> After a left outer merge there must be as many rows as before. If there are more, the second table has a key twice, and every sale of that product is now counted twice.</p>
<div class="tbl"><table><tr><th>Before</th><th>After</th><th>What it means</th></tr><tr><td>650</td><td>650</td><td>good</td></tr><tr><td>650</td><td>612</td><td>an inner merge has thrown out 38 rows</td></tr><tr><td>650</td><td>702</td><td>a key occurs several times on the other side</td></tr></table></div>
`,
      tip: 'Before you merge, make a copy of the second table and remove duplicates by the key. If the number of rows changes, you have found the problem before it happens.'
    }
  ],
  exercises: [
    {
      id: 'merge-append-1',
      title: 'Bring the category along, and count',
      instructions: `<p>Each line of <code>Lines</code> has a product number. The category stands in <code>Products</code>, but this list was put together by hand: one product appears <b>twice</b>, and one is <b>missing</b>.</p>
<ol><li>In <code>Products</code>: remove the duplicates by <code>product_id</code>.</li><li>In <code>Lines</code>: merge with <code>Products</code> on <code>product_id</code>, keep all rows from here, bring <code>category</code> along. The number of rows (12) must stay the same.</li><li>Make a new query <code>Missing</code>, starting from the raw lines, with the kind <i>only rows without a match</i>.</li></ol>`,
      kind: 'query',
      queries: {
      'Lines': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("lines.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"line", Int64.Type}, {"product_id", Int64.Type}, {"quantity", Int64.Type}})
in
    Typed`,
      'Products': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("products.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"product_id", Int64.Type}})
in
    Typed`
    },
      files: { 'lines.csv': 'line,product_id,quantity\n1,1,2\n2,6,1\n3,14,3\n4,1,1\n5,22,2\n6,99,1\n7,6,4\n8,14,1\n9,30,2\n10,22,1\n11,1,1\n12,99,2', 'products.csv': 'product_id,product,category\n1,Monstera,Houseplants\n6,Pothos,Houseplants\n14,Lavender,Garden plants\n14,Lavender (old),Garden plants\n22,Clay pot,Pots\n30,Plant food,Care' }, open: 'Products',
      goals: [
      { t: '<code>Products</code> has each number once', f: function (s, h) { return (h.ok('Products') && h.count('Products') === 5); } },
      { t: '<code>Lines</code> still has 12 rows, now with a category', f: function (s, h) { return (h.ok('Lines') && h.has('Lines', 'category') && h.count('Lines') === 12); } },
      { t: '<code>Missing</code> shows exactly the two lines without a product', f: function (s, h) { return (h.exists('Missing') && h.ok('Missing') && h.count('Missing') === 2 && h.distinct('Missing', 'product_id').join() === '99'); } }
    ],
      hint: '<b>+ query</b>, name <code>Missing</code>, starting from <code>Lines</code>. Then <b>Merge</b> with <code>Products</code>, kind <i>only rows without a match</i>.<br>If <code>Lines</code> already has a column <code>category</code>, <code>Missing</code> can also filter the rows where it is <code>null</code>.',
      solution: `// Query Products
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("products.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"product_id", Int64.Type}}),
    Once = Table.Distinct(Typed, {"product_id"})
in
    Once
// Query Lines
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("lines.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"line", Int64.Type}, {"product_id", Int64.Type}, {"quantity", Int64.Type}}),
    Merged = Table.NestedJoin(Typed, {"product_id"}, Products, {"product_id"}, "p", JoinKind.LeftOuter),
    Category = Table.ExpandTableColumn(Merged, "p", {"category"})
in
    Category
// Query Missing
let
    Source = Table.SelectColumns(Lines, {"line", "product_id", "quantity"}),
    Alone = Table.NestedJoin(Source, {"product_id"}, Products, {"product_id"}, "p", JoinKind.LeftAnti)
in
    Alone`
    },
    {
      id: 'merge-append-2',
      title: '702 instead of 650',
      instructions: `<p>Before the merge there were 650 orders, afterwards 702. The sales in the report have risen by 8%. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, more data is better.', why: 'These rows don\'t exist. 52 orders are in the report twice.' },
      { text: 'Remove duplicates from the result.', why: 'That hides it, and it may also remove real rows that look alike.' },
      { text: 'Use an inner merge.', why: 'It multiplies in the same way.' },
      { text: 'Look for double keys in the second table and decide which row counts.', why: 'The reason lies there. Repair it before the merge.' }
    ],
      answer: 3,
      explain: 'The question behind it is always the same: is the key really unique on the other side?'
    }
  ],
  quiz: [
    { q: 'You have a file per shop, all with the same columns. How do you make one table?', options: ['Append', 'Merge', 'Pivot', 'Group'], answer: 0, explain: 'More rows, same columns: on top of each other.' },
    { q: 'After appending there are two half-empty columns, "Sales" and "sales". Why?', options: ['The types are different', 'One file is empty', 'Append matches by name, and capital letters count', 'The files are in the wrong order'], answer: 2, explain: 'Give the columns the same names first.' },
    { q: 'Which kind of merge finds products that nobody has ever bought?', options: ['Inner', 'Left outer from the sales', 'Left anti from the products to the sales', 'Full outer'], answer: 2, explain: 'It keeps only the rows without a partner.' }
  ],
  project:
  {
    id: 'merge-append-p',
    title: 'Sales against budget',
    instructions: `<p>Put everything together. <code>Sales</code> has one row per order, <code>Budget</code> is wide with a column per month. Build a query <code>Compare</code> with one row per shop and month and the columns <code>shop</code>, <code>month</code>, <code>sales</code>, <code>budget</code> and <code>difference</code> (sales minus budget).</p>
<ol><li><code>Sales</code>: group by <code>shop</code> and <code>month</code> with the sum of <code>amount</code> as <code>sales</code>.</li><li><code>Budget</code>: unpivot into <code>month</code> and <code>budget</code>.</li><li><code>Compare</code>: starts from <code>Sales</code>, merged with <code>Budget</code> on <b>both</b> columns. In the code, that is <code>{"shop", "month"}</code> on both sides.</li></ol>`,
    kind: 'query',
    queries: {
    'Sales': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("orders.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"amount", type number}})
in
    Typed`,
    'Budget': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("budget.csv")))
in
    Source`
  },
    src: function (FERN) { var L = FERN.orderList('2026-04-01', '2026-06-30').filter(function (o) { return o.shop !== 'Online'; }), M = { '04': 'Apr', '05': 'May', '06': 'Jun' }; return { files: { 'orders.csv': 'order,shop,month,amount\n' + L.map(function (o) { return [o.order_id, o.shop, M[o.date.slice(5, 7)], o.amount.toFixed(2)].join(','); }).join('\n'), 'budget.csv': 'shop,Apr,May,Jun\nHarbour Street,6800,7300,5700\nMill Lane,5000,5800,4300\nStation Road,3100,3500,2600' } }; }, open: 'Sales',
    goals: [
    { t: '<code>Sales</code> has one row per shop and month (9)', f: function (s, h) { return (h.ok('Sales') && h.count('Sales') === 9 && h.has('Sales', ['shop', 'month', 'sales'])); } },
    { t: '<code>Budget</code> is long (9 rows)', f: function (s, h) { return (h.ok('Budget') && h.count('Budget') === 9 && h.has('Budget', ['shop', 'month', 'budget'])); } },
    { t: '<code>Compare</code> has 9 rows with a budget in every one', f: function (s, h) { return (h.exists('Compare') && h.ok('Compare') && h.count('Compare') === 9 && h.has('Compare', ['shop', 'month', 'sales', 'budget']) && h.rows('Compare').every((r) => typeof r.budget === 'number')); } },
    { t: 'The difference is right in every row', f: function (s, h) { return (h.exists('Compare') && h.ok('Compare') && h.has('Compare', 'difference') && h.rows('Compare').every((r) => Math.abs(r.difference - (r.sales - r.budget)) < 0.01)); } }
  ],
    ask: [
    { q: 'What stands out in the table?', options: [['Station Road stays far below its budget in April and May', 'You will find the reason in Chapter 17.'], ['Mill Lane has no budget', 'It has one for each month.'], ['All shops are above their budget', 'Look at the signs of the differences.']], answer: 0 }
  ],
    hint: '<code>Table.NestedJoin(Sales, {"shop", "month"}, Budget, {"shop", "month"}, "b", JoinKind.LeftOuter)</code>, then <code>Table.ExpandTableColumn(Merged, "b", {"budget"})</code>.',
    solution: `// Query Sales
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("orders.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"amount", type number}}),
    Grouped = Table.Group(Typed, {"shop", "month"}, {{"sales", each List.Sum([amount]), type number}})
in
    Grouped
// Query Budget
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("budget.csv"))),
    Long = Table.UnpivotOtherColumns(Source, {"shop"}, "month", "budget"),
    Typed = Table.TransformColumnTypes(Long, {{"budget", type number}})
in
    Typed
// Query Compare
let
    Merged = Table.NestedJoin(Sales, {"shop", "month"}, Budget, {"shop", "month"}, "b", JoinKind.LeftOuter),
    Expanded = Table.ExpandTableColumn(Merged, "b", {"budget"}),
    Difference = Table.AddColumn(Expanded, "difference", each [sales] - [budget], type number)
in
    Difference`
  }
});

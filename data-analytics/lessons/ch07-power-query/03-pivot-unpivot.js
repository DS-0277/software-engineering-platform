window.LESSONS.push({
  id: 'pivot-unpivot',
  title: 'Pivot and unpivot',
  summary: 'Turning a report into data and back.',
  sections: [
    {
      heading: 'Wide and long',
      html: `
<p>Tess plans the budget in a table for people:</p>
<div class="tbl"><table><tr><th>Shop</th><th>Jan</th><th>Feb</th><th>Mar</th></tr><tr><td>Harbour Street</td><td>4,200</td><td>4,300</td><td>5,900</td></tr><tr><td>Mill Lane</td><td>3,100</td><td>3,300</td><td>4,600</td></tr></table></div>
<p>This is <b>wide</b>: each month has a column of its own. Pleasant to read, bad to calculate with. For "sales against budget per month" you need one column with the month and one column with the amount:</p>
<div class="tbl"><table><tr><th>Shop</th><th>Month</th><th>Budget</th></tr><tr><td>Harbour Street</td><td>Jan</td><td>4,200</td></tr><tr><td>Harbour Street</td><td>Feb</td><td>4,300</td></tr><tr><td>...</td><td>...</td><td>...</td></tr></table></div>
<p>This is <b>long</b>. The step from wide to long is called <b>unpivot</b>. One row becomes three, and the names of the columns become values.</p>
`
    },
    {
      heading: '"Unpivot other columns" survives July',
      html: `
<p>There are two ways to say the same thing:</p>
<ul><li><b>Unpivot these columns:</b> Jan, Feb, Mar, Apr, May, Jun. In July a column is added, and the step doesn't know it. It stays standing beside the others.</li><li><b>Unpivot all other columns except Shop.</b> In July the new column is unpivoted together with the rest.</li></ul>
<p>Always name what <b>stays</b>, not what changes. This is a rule for nearly every step in a query.</p>
`
    },
    {
      heading: 'And back: pivot',
      html: `
<p><b>Pivot</b> turns the values of one column into columns. You choose where the new names come from (<code>Month</code>), which column fills the cells (<code>Budget</code>) and what happens when several rows meet in one cell (sum, count).</p>
<p>You need it for a table that people read. For the tables your report calculates with, keep the data long.</p>
<p>If a shop has no row for a month, an empty cell appears. That is honest: there was nothing to show.</p>
`,
      tip: 'Two rows of headings, such as "2026" above "Jan, Feb, Mar"? Swap rows and columns, fill down the year, join both columns, swap back, then headers and unpivot. It works every time.'
    }
  ],
  exercises: [
    {
      id: 'pivot-unpivot-1',
      title: 'A table for Rosa',
      instructions: `<p>Now the other way round. The query <code>Sales</code> has one row per shop and quarter. Rosa wants a table for the wall: one row per <b>shop</b>, one column per <b>quarter</b>, filled with the <b>sum</b> of <code>sales</code>.</p>
<p>At the end, sort by the shop from A to Z.</p>`,
      kind: 'query',
      queries: {
      'Sales': `let
    Source = Sql.Database("server", "fernfield"),
    quarters = Source{[Schema = "dbo", Item = "quarters"]}[Data]
in
    quarters`
    },
      src: function (FERN) { var O = {}, L = []; FERN.sales().forEach(function (s) { if (s.date < '2025-07-01') return; var q = s.date.slice(0, 4) + ' Q' + Math.ceil(+s.date.slice(5, 7) / 3), k = s.shop + '|' + q; O[k] = (O[k] || 0) + s.sales; }); Object.keys(O).sort(function (a, b) { return a.split('|')[1] < b.split('|')[1] ? -1 : 1; }).forEach(function (k) { L.push({ shop: k.split('|')[0], quarter: k.split('|')[1], sales: Math.round(O[k]) }); }); return { database: { quarters: L } }; },
      goals: [
      { t: 'Four rows and one column per quarter', f: function (s, h) { return (h.ok('Sales') && h.count('Sales') === 4 && h.has('Sales', ['shop', '2025 Q3', '2025 Q4', '2026 Q1', '2026 Q2'])); } },
      { t: 'Nothing was lost: the second quarter of 2026 adds up to about $62,259', f: function (s, h) { return (h.ok('Sales') && h.has('Sales', '2026 Q2') && Math.abs(h.sum('Sales', '2026 Q2') - 62259) < 4); } },
      { t: 'Sorted from A to Z', f: function (s, h) { return (h.ok('Sales') && h.count('Sales') === 4 && h.rows('Sales').map((r) => r.shop).join() === 'Harbour Street,Mill Lane,Online,Station Road'); } }
    ],
      ask: [
      { q: 'Why do you not load this wide table into the report as data?', options: [['It is too small', 'Size isn\'t the reason.'], ['A chart by quarter would need one column with the quarter, not four columns', 'Right. And next quarter a fifth column would appear.'], ['Reports can\'t show tables', 'They can.']], answer: 1 }
    ],
      hint: '<b>Columns</b>, at the bottom: <i>Pivot: new columns from</i> <code>quarter</code>, <i>filled with</i> <code>sales</code>, sum.',
      solution: `// Query Sales
let
    Source = Sql.Database("server", "fernfield"),
    quarters = Source{[Schema = "dbo", Item = "quarters"]}[Data],
    Wide = Table.Pivot(quarters, List.Distinct(quarters[quarter]), "quarter", "sales", List.Sum),
    Sorted = Table.Sort(Wide, {{"shop", Order.Ascending}})
in
    Sorted`
    },
    {
      id: 'pivot-unpivot-2',
      title: 'Long or wide?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Long', 'Wide'],
      items: [
      { text: 'The table behind a line chart with sales per month', bucket: 'Long', why: 'One column for the x axis, one for the height of the line.' },
      { text: 'Budget that is compared with sales per shop and month', bucket: 'Long', why: 'Only so can the two be matched.' },
      { text: 'Answers to 12 survey questions, one row per person and answer', bucket: 'Long', why: 'You can then count per question with a single formula.' },
      { text: 'A printed table with the four quarters beside each other', bucket: 'Wide', why: 'Made for eyes, not for formulas.' },
      { text: 'Height and weight of the same plant', bucket: 'Wide', why: 'These are two different things, not one thing measured twice. They belong in two columns.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does unpivot do?', options: ['It deletes empty columns', 'It turns column names into values, so that one row becomes several', 'It sorts the columns', 'It adds up the rows'], answer: 1, explain: 'From wide to long.' },
    { q: 'Why is "Unpivot other columns" usually better than naming the months?', options: ['It is quicker to run', 'It keeps the types', 'New months are included by themselves', 'It sorts the months'], answer: 2, explain: 'Name what stays.' },
    { q: 'Pivoting a table gives an empty cell. What does it mean?', options: ['A mistake in the formula', 'The value is 0', 'There was no row for this combination', 'The type is wrong'], answer: 2, explain: 'Nothing was there. Whether it should be shown as 0 is your decision.' }
  ],
  project:
  {
    id: 'pivot-unpivot-p',
    title: 'Two rows of headings',
    instructions: `<p>The seed budget has <b>two</b> heading rows: the year above, the half-year below. Bring it into the form <code>Category</code>, <code>Year</code>, <code>Half</code>, <code>Budget</code> with one row per value (12 rows).</p>
<p>A way that works: swap rows and columns (<b>Transform</b>), fill down the year, then headers, then unpivot everything except the two columns with the year and the half.</p>`,
    kind: 'query',
    queries: {
    'Seeds': `let
    Source = Csv.Document(File.Contents("seeds.csv")),
    Empty = Table.ReplaceValue(Source, "", null, Replacer.ReplaceValue, {"Column1", "Column2", "Column3", "Column4", "Column5"})
in
    Empty`
  },
    files: { 'seeds.csv': ',2025,,2026,\nCategory,H1,H2,H1,H2\nSeeds,5200,2100,5600,2300\nBulbs,900,4300,1000,4500\nHerbs,3100,1200,3400,1300' },
    goals: [
    { t: '12 rows with the four columns', f: function (s, h) { return (h.ok('Seeds') && h.count('Seeds') === 12 && h.has('Seeds', ['Category', 'Year', 'Half', 'Budget'])); } },
    { t: 'The budget is a number: 34,900 in total', f: function (s, h) { return (h.ok('Seeds') && h.has('Seeds', 'Budget') && h.near(h.sum('Seeds', 'Budget'), 34900)); } },
    { t: 'Every value is in its place: bulbs in the second half of 2025 are 4,300', f: function (s, h) { return (h.ok('Seeds') && h.has('Seeds', ['Category', 'Year', 'Half', 'Budget']) && h.rows('Seeds').some((r) => r.Category === 'Bulbs' && String(r.Year) === '2025' && r.Half === 'H2' && r.Budget === 4300)); } }
  ],
    hint: 'After swapping, the first column holds the years with gaps: <i>Fill down</i>. Then <i>First row as headers</i>: the first column gets a strange name, because its cell was empty. Rename it to <code>Year</code>, and <code>Category</code> to <code>Half</code>.<br>Unpivot the others with the names <code>Category</code> and <code>Budget</code>.',
    solution: `// Query Seeds
let
    Source = Csv.Document(File.Contents("seeds.csv")),
    Empty = Table.ReplaceValue(Source, "", null, Replacer.ReplaceValue, {"Column1", "Column2", "Column3", "Column4", "Column5"}),
    Turned = Table.Transpose(Empty),
    Years = Table.FillDown(Turned, {"Column1"}),
    Headers = Table.PromoteHeaders(Years, [PromoteAllScalars=true]),
    Named = Table.RenameColumns(Headers, {{Table.ColumnNames(Headers){0}, "Year"}, {"Category", "Half"}}),
    Long = Table.UnpivotOtherColumns(Named, {"Year", "Half"}, "Category", "Budget"),
    Typed = Table.TransformColumnTypes(Long, {{"Budget", type number}, {"Year", Int64.Type}})
in
    Typed`
  }
});

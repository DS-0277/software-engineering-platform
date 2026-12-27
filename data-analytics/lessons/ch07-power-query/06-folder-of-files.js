window.LESSONS.push({
  id: 'folder-of-files',
  title: 'A folder of monthly files',
  summary: 'Combining, refreshing, and surviving a changed column.',
  sections: [
    {
      heading: 'Point at the folder, not at the files',
      html: `
<p>On the first of each month, the till puts a file into the folder <code>monthly</code>. You don't want to append a new query every month. So you take the <b>folder</b> as the source:</p>
<ol><li><b>Folder.Files</b> gives a table with one row per file: name, date, and the content.</li><li>Filter: only files that end with <code>.csv</code>. Somebody will put a photo or an old copy into this folder.</li><li>A <b>function</b> cleans one file. It is called for each row.</li><li>The results are stacked on top of each other.</li></ol>
<p>Next month a file is added. Refresh. Done.</p>
`
    },
    {
      heading: 'What breaks a query',
      html: `
<p>A query works as long as the source looks as it did on the day you built it. These things change:</p>
<div class="tbl"><table><tr><th>Change</th><th>What happens</th><th>Protection</th></tr><tr><td>A column gets a new name</td><td>"The column wasn't found"</td><td>rename through a list, or take the position</td></tr><tr><td>A column is added</td><td>usually nothing</td><td>only keep the columns that you need</td></tr><tr><td>A column is missing</td><td>error</td><td><code>MissingField.UseNull</code></td></tr><tr><td>"n/a" in a number</td><td>error in this cell</td><td>replace errors <b>and count them</b></td></tr><tr><td>A new shop</td><td>quietly without a category</td><td>left anti check</td></tr><tr><td>Another date format</td><td>wrong dates, no error</td><td>set the locale, check the range</td></tr></table></div>
<p>An error message is the better case. Somebody notices it. Worse are the quiet ones at the bottom of the table.</p>
`
    },
    {
      heading: 'Checks that run along',
      html: `
<p>Build a second small query next to the main one, which says after every refresh whether everything is as expected:</p>
<ul><li>number of files and rows per file</li><li>smallest and largest date</li><li>number of errors and empty keys</li><li>total, to compare with the books</li></ul>
<p>It is the same idea as the bridge in Chapter 6, only that it now works by itself.</p>
`,
      tip: 'Ask yourself for each step: what happens if a file has one column more, one less, or one with another name? Then try it. The button <b>Refresh with next month\'s data</b> is there for that.'
    }
  ],
  exercises: [
    {
      id: 'folder-of-files-1',
      title: 'The column with a new name',
      instructions: `<p>In July, the supplier of the till renames the column <code>amount</code> to <code>total</code> and adds a column <code>cashier</code>. The query breaks at the refresh. Make it robust:</p>
<ol><li>The function gives every file the same four columns: <code>order</code>, <code>date</code>, <code>shop</code>, <code>amount</code>. Rename <code>total</code> to <code>amount</code> <b>if it exists</b>: <code>MissingField.Ignore</code>.</li><li>Only these four columns go on.</li><li>Before and after the refresh there is no error.</li></ol>`,
      kind: 'query',
      queries: {
      'ReadFile': `(content as binary) as table =>
let
    Source = Table.PromoteHeaders(Csv.Document(content)),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
      'Till': `let
    Source = Folder.Files("C:\\data\\till"),
    Data = Table.AddColumn(Source, "Data", each ReadFile([Content])),
    Stacked = Table.Combine(Data[Data])
in
    Stacked`
    },
      files: { '2026-05.csv': 'order,date,shop,amount\n1,2026-05-03,Online,20\n2,2026-05-09,Mill Lane,35', '2026-06.csv': 'order,date,shop,amount\n3,2026-06-02,Online,12\n4,2026-06-20,Station Road,18' }, folders: { till: ['2026-05.csv', '2026-06.csv'] },
next: { files: { '2026-05.csv': 'order,date,shop,amount\n1,2026-05-03,Online,20\n2,2026-05-09,Mill Lane,35', '2026-06.csv': 'order,date,shop,amount\n3,2026-06-02,Online,12\n4,2026-06-20,Station Road,18', '2026-07.csv': 'order,date,shop,total,cashier\n5,2026-07-01,Online,50,Ana\n6,2026-07-04,Harbour Street,41,Ben' }, folders: { till: ['2026-05.csv', '2026-06.csv', '2026-07.csv'] } }, codeOpen: true, open: 'ReadFile',
      goals: [
      { t: 'May and June give 85 as before', f: function (s, h) { return (h.ok('Till') && h.code('ReadFile').includes('MissingField') && h.near(h.sum('Till', 'amount'), 85)); } },
      { t: 'July runs without an error: 6 rows, 176 in total', f: function (s, h) { return (h.next((h) => h.ok('Till') && h.count('Till') === 6 && h.near(h.sum('Till', 'amount'), 176))); } },
      { t: 'Four columns, no cashier', f: function (s, h) { return (h.next((h) => h.ok('Till') && h.cols('Till').join() === 'order,date,shop,amount')); } }
    ],
      ask: [
      { q: 'Why is <code>MissingField.Ignore</code> dangerous if you use it everywhere?', options: [['It makes the query slow', 'Hardly.'], ['If the column is really missing, nobody hears about it', 'Use it for differences that you know, not to silence every message.'], ['It deletes columns', 'It only leaves out the change that isn\'t possible.']], answer: 1 }
    ],
      hint: '<code>Table.RenameColumns(Source, {{"total", "amount"}}, MissingField.Ignore)</code>, then <code>Table.SelectColumns(Same, {"order", "date", "shop", "amount"})</code>.',
      solution: `// Query ReadFile
(content as binary) as table =>
let
    Source = Table.PromoteHeaders(Csv.Document(content)),
    Same = Table.RenameColumns(Source, {{"total", "amount"}}, MissingField.Ignore),
    Four = Table.SelectColumns(Same, {"order", "date", "shop", "amount"}),
    Typed = Table.TransformColumnTypes(Four, {{"date", type date}, {"amount", type number}})
in
    Typed`
    },
    {
      id: 'folder-of-files-2',
      title: 'Loud or quiet?',
      instructions: `<p>The source has changed. Will the query stop with a message, or go on and give something wrong?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Loud', 'Quiet'],
      items: [
      { text: 'The column "amount" is now called "total"', bucket: 'Loud', why: 'The step can\'t find its column.' },
      { text: 'The file has been moved to another folder', bucket: 'Loud', why: 'The source isn\'t found.' },
      { text: 'A new shop isn\'t in the mapping table', bucket: 'Quiet', why: 'Its category is empty. Nobody shouts.' },
      { text: 'The export now writes month/day instead of day/month', bucket: 'Quiet', why: 'Days up to 12 are swapped without a word.' },
      { text: 'The file of last month lies in the folder twice', bucket: 'Quiet', why: 'All its sales count double.' },
      { text: 'Amounts are now in cents', bucket: 'Quiet', why: 'Everything is a hundred times larger, and still a number.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do you filter the folder by <code>.csv</code> first?', options: ['CSV files are faster', 'Somebody will put other files there, and they would break the query', 'The function needs it', 'To sort the files'], answer: 1, explain: 'It costs one line and saves a call on the first of the month.' },
    { q: 'Which change does the most damage?', options: ['A renamed column: the query stops', 'A missing file: the query stops', 'Amounts in cents instead of dollars: the query runs on', 'A new column that nobody uses'], answer: 2, explain: 'What stops is repaired. What runs on ends up in a decision.' },
    { q: 'The number of rows per file and the total belong in ...', options: ['the subject of the e-mail', 'a small check query that is refreshed together with the rest', 'the name of the file', 'the heading of the chart'], answer: 1, explain: 'Then the check costs nothing and is never forgotten.' }
  ],
  project:
  {
    id: 'folder-of-files-p',
    title: 'A check that runs along',
    instructions: `<p>The query <code>Year</code> stacks the files of the folder. Write a second query <code>Check</code> with <b>one row per file</b> and three columns: <code>Name</code>, <code>rows</code> and <code>total</code>. It must show at a glance when something isn't right.</p>
<p>Start from <code>Folder.Files</code>, call <code>ReadMonth</code> for each file, and add two columns: <code>Table.RowCount([Data])</code> and <code>List.Sum([Data][amount])</code>. Keep only the three columns.</p>
<p>Then refresh and look at your check: what is strange in the new folder?</p>`,
    kind: 'query',
    queries: {
    'ReadMonth': `(content as binary) as table =>
let
    Source = Table.PromoteHeaders(Csv.Document(content)),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
    'Year': `let
    Source = Folder.Files("C:\\data\\monthly"),
    Data = Table.AddColumn(Source, "Data", each ReadMonth([Content])),
    Stacked = Table.Combine(Data[Data])
in
    Stacked`,
    'Check': `let
    Source = Folder.Files("C:\\data\\monthly")
in
    Source`
  },
    src: function (FERN) { var F2 = {}, N = []; ['04', '05', '06'].forEach(function (m) { var n = '2026-' + m + '.csv'; F2[n] = 'order,date,shop,amount\n' + FERN.orderList('2026-' + m + '-01', '2026-' + m + '-30').map(function (o) { return [o.order_id, o.date, o.shop, o.amount.toFixed(2)].join(','); }).join('\n'); N.push(n); }); var G = Object.assign({}, F2, { '2026-06 (copy).csv': F2['2026-06.csv'], '2026-07.csv': 'order,date,shop,amount\n26700,2026-07-01,Online,44.50' }); return { files: F2, folders: { monthly: N }, next: { files: G, folders: { monthly: N.concat(['2026-06 (copy).csv', '2026-07.csv']) } } }; }, open: 'Check', codeOpen: true,
    goals: [
    { t: 'One row per file with <code>Name</code>, <code>rows</code> and <code>total</code>', f: function (s, h) { return (h.ok('Check') && h.cols('Check').join() === 'Name,rows,total' && h.count('Check') === 3); } },
    { t: 'The rows of the check add up to the rows of <code>Year</code>', f: function (s, h) { return (h.ok('Check') && h.has('Check', 'rows') && h.sum('Check', 'rows') === h.count('Year')); } },
    { t: 'June has 650 orders and about $17,814', f: function (s, h) { return (h.ok('Check') && h.has('Check', ['rows', 'total']) && Math.abs(h.find('Check', { Name: '2026-06.csv' }).total - 17814) < 1 && h.find('Check', { Name: '2026-06.csv' }).rows === 650); } }
  ],
    ask: [
    { q: 'After the refresh, <code>Year</code> shows no error. What does your check show?', options: [['July is wrong, since it has only one order', 'It is 1 July. That is normal.'], ['Nothing special', 'Compare the two lines for June.'], ['June lies in the folder twice, with the same rows and the same total', 'Somebody saved a copy. Without the check, June would be doubled in every report.']], answer: 2 }
  ],
    solution: `// Query Check
let
    Source = Folder.Files("C:\\data\\monthly"),
    Data = Table.AddColumn(Source, "Data", each ReadMonth([Content])),
    Rows = Table.AddColumn(Data, "rows", each Table.RowCount([Data]), Int64.Type),
    Total = Table.AddColumn(Rows, "total", each List.Sum([Data][amount]), type number),
    Three = Table.SelectColumns(Total, {"Name", "rows", "total"})
in
    Three`
  }
});

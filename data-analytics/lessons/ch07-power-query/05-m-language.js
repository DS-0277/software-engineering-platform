window.LESSONS.push({
  id: 'm-language',
  title: 'Reading and writing M',
  summary: 'Steps as code, custom columns, small functions and parameters.',
  sections: [
    {
      heading: 'Every click writes a line',
      html: `
<p>Behind the buttons stands a small language called <b>M</b>. Each step is one line of it. You don't have to be able to write everything, but you should be able to <b>read</b> it: many repairs are a change of one word.</p>
<p>Read it like this:</p>
<ul><li><code>let ... in ...</code>: here come the steps, and after <code>in</code> stands the result.</li><li>A step is <code>Name = formula</code>. Between steps stands a comma, after the last one none.</li><li>Each step uses the name of the step before.</li><li><code>each [amount] &gt;= 50</code> means: for each row, take the column <code>amount</code> and check it.</li><li>Curly brackets <code>{ }</code> are a list. Square brackets <code>[ ]</code> are a column or a record.</li><li><b>Capital letters count.</b> <code>table.selectrows</code> doesn't exist.</li></ul>
`,
      examples: [
        { caption: 'The shape of every query', noRun: true, lang: 'm', code: `let
    Source  = Csv.Document(File.Contents("sales.csv")),
    Headers = Table.PromoteHeaders(Source),
    Typed   = Table.TransformColumnTypes(Headers, {{"amount", type number}}),
    Large   = Table.SelectRows(Typed, each [amount] >= 50)
in
    Large` }
      ]
    },
    {
      heading: 'A column of your own',
      html: `
<p><b>Add column</b> writes a formula after <code>each</code>. It works row by row:</p>
<ul><li><code>each [quantity] * [price]</code></li><li><code>each if [amount] &gt;= 100 then "large" else if [amount] &gt;= 30 then "medium" else "small"</code></li><li><code>each Text.Upper(Text.Start([shop], 3))</code></li><li><code>each try Number.From([raw]) otherwise null</code>: if it can't be done, take <code>null</code></li></ul>
<p><code>if</code> in M always needs an <code>else</code>, and there are no brackets around the condition. An empty value is called <code>null</code>. <b><code>null</code> in a calculation gives <code>null</code></b>: <code>5 + null</code> is <code>null</code>, not 5. If an empty discount means "none", write <code>if [discount] = null then 0 else [discount]</code>.</p>
`
    },
    {
      heading: 'Functions and parameters',
      html: `
<p>A <b>parameter</b> is a value with a name that you can change without touching the code: the folder, the start of the period, the limit for "large". It stands on the left beside the queries.</p>
<p>A <b>function</b> is a recipe with a gap. You write it once and call it for every value:</p>
<div class="home-box"><b>In the real tool</b><p>In Power Query, the formula bar is switched on under <i>View</i>. The whole code of a query is found under <i>Advanced Editor</i>. Parameters are made under <i>Manage Parameters</i>.</p></div>
`,
      examples: [
        { caption: 'The query "Clean name"', noRun: true, lang: 'm', code: `(name as text) as text =>
    Text.Proper(Text.Trim(Text.Replace(name, "_", " ")))` },
        { caption: 'And how another query uses it', noRun: true, lang: 'm', code: `Table.TransformColumns(Source, {{"product", #"Clean name", type text}})` }
      ],
      tip: 'If you don\'t know the name of a function, do it once with the buttons and look at the line that was written.'
    }
  ],
  exercises: [
    {
      id: 'm-language-1',
      title: 'Three columns of your own',
      instructions: `<p>The table <code>Lines</code> has <code>quantity</code>, <code>price</code> and <code>discount</code> (often empty). Add:</p>
<ol><li><code>sales</code>: quantity times price, minus the discount. An empty discount means 0.</li><li><code>size</code>: "large" from $50, "medium" from $20, otherwise "small".</li><li><code>code</code>: the first three letters of the product in capitals, a hyphen, and the line number with four digits, such as <code>MON-0001</code>.</li></ol>`,
      kind: 'query',
      queries: {
      'Lines': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("lines.csv"))),
    Empty = Table.ReplaceValue(Source, "", null, Replacer.ReplaceValue, {"discount"}),
    Typed = Table.TransformColumnTypes(Empty, {{"line", Int64.Type}, {"quantity", Int64.Type}, {"price", type number}, {"discount", type number}})
in
    Typed`
    },
      files: { 'lines.csv': 'line,product,quantity,price,discount\n1,Monstera,2,24,\n2,Clay pot,3,7,0.1\n3,Olive tree,2,48,0.2\n4,Pothos,1,9.5,\n5,Lavender,6,6.5,\n6,Watering can,1,19,0.05' },
      goals: [
      { t: '<code>sales</code> has a number in every row, 209.25 in total', f: function (s, h) { return (h.ok('Lines') && h.has('Lines', 'sales') && h.rows('Lines').every((r) => typeof r.sales === 'number') && h.near(h.sum('Lines', 'sales'), 48 + 18.9 + 76.8 + 9.5 + 39 + 18.05)); } },
      { t: '<code>size</code> follows the limits', f: function (s, h) { return (h.ok('Lines') && h.has('Lines', 'size') && h.rows('Lines').map((r) => r.size).join() === 'medium,small,large,small,medium,small'); } },
      { t: '<code>code</code> is right, such as OLI-0003', f: function (s, h) { return (h.ok('Lines') && h.has('Lines', 'code') && h.rows('Lines').map((r) => r.code).join() === 'MON-0001,CLA-0002,OLI-0003,POT-0004,LAV-0005,WAT-0006'); } }
    ],
      hint: '<code>[quantity] * [price] * (1 - (if [discount] = null then 0 else [discount]))</code><br><code>Text.Upper(Text.Start([product], 3)) &amp; "-" &amp; Text.PadStart(Text.From([line]), 4, "0")</code>',
      solution: `// Query Lines
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("lines.csv"))),
    Empty = Table.ReplaceValue(Source, "", null, Replacer.ReplaceValue, {"discount"}),
    Typed = Table.TransformColumnTypes(Empty, {{"line", Int64.Type}, {"quantity", Int64.Type}, {"price", type number}, {"discount", type number}}),
    Sales = Table.AddColumn(Typed, "sales", each [quantity] * [price] * (1 - (if [discount] = null then 0 else [discount])), type number),
    Size = Table.AddColumn(Sales, "size", each if [sales] >= 50 then "large" else if [sales] >= 20 then "medium" else "small", type text),
    Code = Table.AddColumn(Size, "code", each Text.Upper(Text.Start([product], 3)) & "-" & Text.PadStart(Text.From([line]), 4, "0"), type text)
in
    Code`
    },
    {
      id: 'm-language-2',
      title: 'In which order does M read this?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['let opens the list of steps', 'Source gets the file', 'Headers uses Source', 'Typed uses Headers', 'in names the step that is the result']
    }
  ],
  quiz: [
    { q: 'What stands after <code>in</code>?', options: ['The first step', 'The source', 'The step whose table is the result', 'The name of the query'], answer: 2, explain: 'Usually it is the last one. If you add a step, you have to change it there as well.' },
    { q: 'What is <code>5 + null</code> in M?', options: ['5', '0', 'null', 'An error'], answer: 2, explain: 'Replace the empty values first, if empty means zero.' },
    { q: 'What is a parameter good for?', options: ['It makes the query faster', 'A value that may change stands in one place, outside of the steps', 'It protects the data', 'It is needed for every filter'], answer: 1, explain: 'Paths, limits and periods are good candidates.' }
  ],
  project:
  {
    id: 'm-language-p',
    title: 'A function and a parameter',
    instructions: `<p>Two price lists have the same mess in the column <code>product</code>: underscores, spaces, capital letters. Work like this:</p>
<ol><li>Write the query <code>CleanName</code> as a <b>function</b>: replace <code>_</code> by a space, remove outer spaces, a capital letter for each word.</li><li>Use it in <code>North</code> and in <code>South</code> on the column <code>product</code>.</li><li>In <code>Offers</code>, both tables are appended. Filter them so that only prices <b>below the parameter</b> <code>limit</code> stay. Then change the parameter on the left and watch.</li></ol>`,
    kind: 'query',
    queries: {
    'CleanName': `(name as text) as text =>
    name`,
    'North': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("north.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"price", type number}})
in
    Typed`,
    'South': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("south.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"price", type number}})
in
    Typed`,
    'Offers': `let
    Source = Table.Combine({North, South})
in
    Source`
  },
    files: { 'north.csv': 'product,price\n  mini_cactus,4.5\nOLIVE_TREE ,48\nclay_pot,7', 'south.csv': 'product,price\nplant_FOOD,8.5\n RUBBER_plant,22\nwatering_can ,19' }, params: { limit: 20 }, open: 'CleanName', codeOpen: true,
    goals: [
    { t: '<code>CleanName</code> cleans both lists', f: function (s, h) { return (h.ok('North') && h.ok('South') && h.distinct('North', 'product').concat(h.distinct('South', 'product')).join() === 'Mini Cactus,Olive Tree,Clay Pot,Plant Food,Rubber Plant,Watering Can'); } },
    { t: 'Both queries call the function, so the rule stands in one place only', f: function (s, h) { return (h.uses('North', 'CleanName') && h.uses('South', 'CleanName')); } },
    { t: '<code>Offers</code> shows the four prices below the limit, and uses the parameter', f: function (s, h) { return (h.ok('Offers') && h.uses('Offers', 'limit') && h.rows('Offers').every((r) => r.price < 20) && h.count('Offers') === 4); } }
  ],
    hint: '<code>Table.TransformColumns(Typed, {{"product", CleanName, type text}})</code><br><code>Table.SelectRows(Source, each [price] &lt; limit)</code>',
    solution: `// Query CleanName
(name as text) as text =>
    Text.Proper(Text.Trim(Text.Replace(name, "_", " ")))
// Query North
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("north.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"price", type number}}),
    Clean = Table.TransformColumns(Typed, {{"product", CleanName, type text}})
in
    Clean
// Query South
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("south.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"price", type number}}),
    Clean = Table.TransformColumns(Typed, {{"product", CleanName, type text}})
in
    Clean
// Query Offers
let
    Source = Table.Combine({North, South}),
    Cheap = Table.SelectRows(Source, each [price] < limit)
in
    Cheap`
  }
});

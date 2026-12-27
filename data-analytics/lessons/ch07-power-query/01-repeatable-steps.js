window.LESSONS.push({
  id: 'repeatable-steps',
  title: 'Cleaning you can repeat',
  summary: 'Why recorded steps beat hand edits.',
  sections: [
    {
      heading: 'The second month',
      html: `
<p>Cleaning the June file by hand took you two hours. In July you get a new file with the same mistakes, and everything starts again. In August too. And if somebody asks in October what exactly you did in June, nobody knows.</p>
<p>A <b>query</b> solves this. You don't change the data. You write down a list of steps: <i>take this file, remove the first three rows, make this column a date, throw out the duplicates</i>. The program carries the steps out and shows the result. Next month you click <b>Refresh</b>, and the same steps run over the new file.</p>
<div class="tbl"><table><tr><th></th><th>By hand</th><th>With a query</th></tr><tr><td>The original</td><td>is overwritten</td><td>is only read</td></tr><tr><td>Next month</td><td>two hours</td><td>one click</td></tr><tr><td>What was done?</td><td>in your memory</td><td>in the list of steps</td></tr><tr><td>A mistake in step 3</td><td>begin again</td><td>correct step 3</td></tr></table></div>
`
    },
    {
      heading: 'Where you find this tool',
      html: `
<p>The tool is called <b>Power Query</b>. It is built into Excel and into Power BI, and it is the same in both. Tableau has its own tool for this, called Tableau Prep, with the same ideas and other buttons.</p>
<p>A query has three parts:</p>
<ol><li><b>Source</b>: where the data comes from.</li><li><b>Steps</b>: one after the other. Each takes the table of the step before and hands on a new one.</li><li><b>Load</b>: where the result goes, into a sheet or into the model of a report.</li></ol>
<p>Between the steps you can look at the table as it was at that point. That is the best thing about it: when something is wrong, you click through the steps and see where it goes wrong.</p>
`
    },
    {
      heading: 'When not to use a query',
      html: `
<ul><li>For a single small file that you need <b>once</b>, a formula in the sheet is quicker.</li><li>When a <b>person</b> has to decide row by row, no step can do that. Keep the decisions in a small mapping table and let the query read it.</li><li>When the source can be repaired, repair the source. A query that corrects the same typing mistake every month for three years is a sign that nobody has asked.</li></ul>
`,
      tip: 'Write the reason into the name of the step: not "Filtered Rows2" but "Without test orders". In a year you will be grateful.'
    }
  ],
  exercises: [
    {
      id: 'repeatable-steps-1',
      title: 'Read a list of steps',
      instructions: `<p>Somebody built this query for the deliveries of June. Click through the steps on the left and watch the table change. Then make two changes:</p>
<ol><li>The step <code>Removed Top Rows</code> takes away too much: the first delivery (number 4001) is missing. It should remove <b>2</b> rows, not 3. Change the number in the <b>M code</b>.</li><li>The step names <code>Filtered Rows</code> says nothing. Rename it to <code>Without cancelled</code> in the code, in both places where the name occurs.</li></ol>`,
      kind: 'query',
      queries: {
      'Deliveries': `let
    Source = Csv.Document(File.Contents("deliveries.csv")),
    #"Removed Top Rows" = Table.Skip(Source, 3),
    #"Set the names" = Table.RenameColumns(#"Removed Top Rows", {{"Column1", "number"}, {"Column2", "supplier"}, {"Column3", "pieces"}, {"Column4", "status"}}),
    #"No heading row" = Table.SelectRows(#"Set the names", each [number] <> "number"),
    #"Filtered Rows" = Table.SelectRows(#"No heading row", each [status] <> "cancelled" and [number] <> "4001"),
    #"Changed Type" = Table.TransformColumnTypes(#"Filtered Rows", {{"pieces", Int64.Type}})
in
    #"Changed Type"`
    },
      files: { 'deliveries.csv': 'Export of the delivery system,,,\nCreated on 1 July 2026,,,\nnumber,supplier,pieces,status\n4001,Fernhill,40,ok\n4002,Greenway,25,ok\n4003,Fernhill,60,cancelled\n4004,Lindqvist,12,ok\n4005,Rosewood,30,ok\n4006,Greenway,18,cancelled\n4007,Kiln & Co,55,ok' }, codeOpen: true,
      goals: [
      { t: 'Delivery 4001 is there, and so are the four others that were not cancelled', f: function (s, h) { return (h.ok('Deliveries') && h.count('Deliveries') === 5 && h.find('Deliveries', { number: '4001' }).pieces === 40); } },
      { t: 'The filter step has a name that says what it does', f: function (s, h) { return (h.ok('Deliveries') && h.steps('Deliveries').includes('Without cancelled') && !h.steps('Deliveries').includes('Filtered Rows')); } }
    ],
      hint: 'The number of rows to skip isn\'t the only place where 4001 gets lost. Look at the step with the filter as well.<br>A name with spaces is written as <code>#"Without cancelled"</code>.',
      solution: `// Query Deliveries
let
    Source = Csv.Document(File.Contents("deliveries.csv")),
    #"Removed Top Rows" = Table.Skip(Source, 2),
    #"Set the names" = Table.RenameColumns(#"Removed Top Rows", {{"Column1", "number"}, {"Column2", "supplier"}, {"Column3", "pieces"}, {"Column4", "status"}}),
    #"No heading row" = Table.SelectRows(#"Set the names", each [number] <> "number"),
    #"Without cancelled" = Table.SelectRows(#"No heading row", each [status] <> "cancelled"),
    #"Changed Type" = Table.TransformColumnTypes(#"Without cancelled", {{"pieces", Int64.Type}})
in
    #"Changed Type"`
    },
    {
      id: 'repeatable-steps-2',
      title: 'Query, formula or a talk?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Query', 'Formula in the sheet', 'Talk to somebody'],
      items: [
      { text: 'The till exports a file with the same three heading rows every month', bucket: 'Query', why: 'The same work, again and again.' },
      { text: 'Twelve monthly files have to become one table', bucket: 'Query', why: 'Next month it is thirteen.' },
      { text: 'One list with 30 rows, needed for a meeting this afternoon', bucket: 'Formula in the sheet', why: 'Nobody will ever need it again.' },
      { text: 'Omar wants to change the discount himself and see the result', bucket: 'Formula in the sheet', why: 'An input cell is made for that.' },
      { text: 'The town is misspelled in the form on the website, every week', bucket: 'Talk to somebody', why: 'Repair the form.' },
      { text: 'Half of the orders suddenly have no shop', bucket: 'Talk to somebody', why: 'A step could hide it. It wouldn\'t be solved.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a query do with the original file?', options: ['It corrects the mistakes in it', 'It only reads it', 'It deletes it after loading', 'It locks it'], answer: 1, explain: 'That is why you can always start again from the raw data.' },
    { q: 'A result is wrong. How do you find the step that causes it?', options: ['Delete the last step until it is right', 'Click through the steps and look at the table after each one', 'Load the file again', 'Compare the names of the steps'], answer: 1, explain: 'Each step shows its own table.' },
    { q: 'For which task is a query the wrong tool?', options: ['Twelve files with the same columns', 'An export with a heading that has to go every month', 'Deciding for each of 40 complaints whether it is justified', 'Reading a date that is written the British way'], answer: 2, explain: 'That needs a person. A query can only repeat rules.' }
  ],
  project:
  {
    id: 'repeatable-steps-p',
    title: 'From the log to the query',
    instructions: `<p>In Chapter 6 you kept a cleaning log. Here it is once more. Turn it into a list of steps for a query, so that July cleans itself.</p>
<div class="tbl"><table><tr><th>What</th><th>Rows</th><th>Why</th></tr><tr><td>Heading rows of the export removed</td><td>3</td><td>not data</td></tr><tr><td>Date read as day/month/year</td><td>663</td><td>export is British</td></tr><tr><td>Duplicates removed (order, product, minute)</td><td>11</td><td>loaded twice on 13 June</td></tr><tr><td>Two orders of "Test Test" removed</td><td>2</td><td>tests by the developers</td></tr><tr><td>"Harbor Str." corrected to "Harbour Street"</td><td>48</td><td>old till</td></tr><tr><td>Order 26311: 90 pieces corrected to 9</td><td>1</td><td>asked Omar</td></tr></table></div>`,
    kind: 'decision',
    prompts: [{ label: 'The steps in the right order', placeholder: '1. Source ... 2. ...', rows: 4 }, { label: 'One step that can\'t be repeated, and what you do with it', placeholder: '...', rows: 4 }, { label: 'What do you check after every refresh?', placeholder: '...', rows: 4 }],
    checklist: ['The headings come before the types, and the types before the filters on dates', '"Harbor Str." is corrected through a mapping table or a replacement, not by hand', 'The single correction of order 26311 has a place where it can be seen', 'The check compares rows and dollars with a number from somewhere else'],
    model: `<p><b>Steps.</b> 1. Source: the export file. 2. Remove the 3 heading rows. 3. First row as headers. 4. Types, dates read as British. 5. Without test customers. 6. Shop names through the mapping table. 7. Remove duplicates by order, product and minute. 8. Corrections by hand.</p>
<p><b>What can't be repeated.</b> The correction of order 26311 is valid for this one order only. I keep a small table "Corrections" with order, field, old value, new value, reason and who said so. The query joins it. Next month it may be empty.</p>
<p><b>After every refresh.</b> Number of rows and total against the books. And I look whether the number of removed duplicates is about as large as before. If it is 0 or 400, something has changed at the source.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

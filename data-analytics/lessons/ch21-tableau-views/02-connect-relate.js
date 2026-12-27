window.LESSONS.push({
  id: 'connect-relate',
  title: 'Connecting and relating data',
  summary: 'Relationships, joins and unions, live or extract.',
  sections: [
    {
      heading: 'Three ways to combine tables',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>What happens</th><th>When</th></tr><tr><td><b>Relationship</b></td><td>the tables stay separate, Tableau joins them for each view as needed</td><td>almost always</td></tr><tr><td><b>Join</b></td><td>one large table is made, row by row</td><td>if you really need the rows side by side</td></tr><tr><td><b>Union</b></td><td>rows below rows, the same columns</td><td>one file per month</td></tr></table></div>
<p>In the data source, you see this as two floors: above the <b>logical</b> layer with relationships (the "noodles"), below the <b>physical</b> layer with joins and unions.</p>
`
    },
    {
      heading: 'Why not simply join?',
      html: `
<p>Remember Chapter 7: if you join sales lines with monthly targets, the target of a month stands beside <b>every</b> sales line of this month, and the sum is a hundred times too large. A <b>relationship</b> knows that the target only exists once per shop and month, and adds it up <b>before</b> it is combined.</p>
<p>But a relationship is only as good as its <b>fields</b>. If sales and targets are matched only by shop, and not by month, then each month shows the target of all 30 months.</p>
`
    },
    {
      heading: 'Live or extract',
      html: `
<ul><li><b>Live</b>: Tableau asks the database with each click. Always fresh, but only as fast as the database.</li><li><b>Extract</b>: a compressed copy (a <code>.hyper</code> file). Usually much faster, but only as fresh as the last refresh.</li></ul>
<p>Almost always, an extract that is refreshed every night is the better choice. Take live if minutes matter, or if the data must not leave the database.</p>
`,
      tip: 'After connecting, put the row count (<code>Sales (Count)</code>) and the sum of a known number into the view, and compare them with the source. If a join has doubled something, you see it here and not in the meeting.'
    }
  ],
  exercises: [
    {
      id: 'connect-relate-1',
      title: 'Sales and target by month',
      instructions: `<p>The relationship is ready. Use it:</p>
<ol><li>Rows: <code>SUM(sales)</code> and <code>SUM(target)</code>, Columns: the date as a <b>point in time</b> by month (green, <code>MONTH(date)</code>).</li><li>Filter: only the <b>year 2026</b> (<code>YEAR(date)</code>).</li><li>Put both on <b>one</b> axis: More, "Same scale".</li><li>A title that says what the sheet shows, with the word "target".</li></ol>`,
      kind: 'tableau',
      data: function (F, t) { return { Sales: F.sales(), Targets: t() }; }, base: 'Sales', can: { links: true, calc: false }, fields: ['shop', 'category', 'product', 'date', 'quantity', 'sales', 'cost', 'month', 'target'], sheets: [{ name: 'Targets by shop' }],
links: [{ to: 'Targets', on: [['shop', 'shop'], ["DATETRUNC('month',[date])", 'month']], kind: 'relate' }], can: { links: true, calc: false }, sheets: [{ name: 'Sales and target' }],
      goals: [
      { t: 'Sales and target over the months', f: function (s, h) { return (h.on('cols', 'MONTH(date)~') && h.on('rows', 'SUM(sales)') && h.on('rows', 'SUM(target)')); } },
      { t: 'Only 2026', f: function (s, h) { return ((h.filter('YEAR(date)') || h.filter('date')) && h.members('MONTH(date)~').length === 6); } },
      { t: 'One common scale', f: function (s, h) { return (h.sheet().dual === 'sync'); } },
      { t: 'A title with the word target', f: function (s, h) { return (/target/i.test(h.sheet().title || '')); } }
    ],
      ask: [
      { q: 'In which months of 2026 was the target missed?', options: [['Only in January', 'January was above: 11,723 against 10,800.'], ['In no month', 'Look at spring.'], ['From March to June, most clearly in April', '20,810 against 22,100 in April. January and February were above.']], answer: 2 }
    ],
      solution: `cols MONTH(date)~
rows SUM(sales), SUM(target)
filter YEAR(date) in 2026
dual sync
title Sales against target, 2026`
    },
    {
      id: 'connect-relate-2',
      title: 'Which way?',
      instructions: `<p>Omar has 30 files, one per month, all with the same columns. How do you combine them?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'With a union, best with a pattern such as sales_*.csv', why: 'Rows below rows. And next month\'s file is included automatically.' },
      { text: 'Copy by hand', why: 'Every month again, with every mistake.' },
      { text: 'With 29 joins', why: 'Joins put columns side by side.' },
      { text: 'With relationships', why: 'Those are for tables with different content.' }
    ],
      answer: 0,
      explain: 'Same columns: union. Different columns: relationship.'
    }
  ],
  quiz: [
    { q: 'What is the advantage of a relationship over a join?', options: ['It is always live', 'Each table keeps its level of detail, so nothing is counted several times', 'It needs no fields', 'It makes one large table'], answer: 1, explain: 'Tableau only combines what the view needs.' },
    { q: 'You match targets only by shop, not by month. What does the chart by month show?', options: ['Nothing', 'The right target', 'The target of all months, in every month', 'An error'], answer: 2, explain: 'The relationship can\'t know that a month belongs to it.' },
    { q: 'When is an extract a good choice?', options: ['If yesterday\'s data is enough and speed matters', 'If every minute counts', 'Never', 'Only for Excel'], answer: 0, explain: 'It is a compressed copy that is refreshed regularly.' }
  ],
  project:
  {
    id: 'connect-relate-p',
    title: 'Plan a data source',
    instructions: `<p>The library has: loans (a row per loan), books, readers, and opening hours per branch and weekday. Plan the data source for Tableau.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which table is the base?', placeholder: '...', rows: 4 }, { label: 'How are the others connected, and with which fields?', placeholder: '...', rows: 4 }, { label: 'Live or extract, and why?', placeholder: '...', rows: 4 }, { label: 'How do you check it?', placeholder: '...', rows: 4 }],
    checklist: ['The base is the table with the events', 'Opening hours are matched by two fields', 'The check compares a known number', 'A reason is given for live or extract'],
    model: `<p><b>Base:</b> loans, because each row is an event.</p>
<p><b>Connected as relationships:</b> books by <code>book_id</code>, readers by <code>reader_id</code>, opening hours by <code>branch</code> <b>and</b> weekday of the loan. With only the branch, each loan would match seven rows.</p>
<p><b>Extract</b>, refreshed every night: nobody needs the loans of the last hour, and the library's database is old and slow.</p>
<p><b>Check:</b> number of loans in the view against the number of rows in the table, and hours of one branch per week against the sign on the door.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

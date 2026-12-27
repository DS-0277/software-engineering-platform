window.LESSONS.push({
  id: 'time-intelligence',
  title: 'Time intelligence',
  summary: 'Year to date, same period last year, rolling periods.',
  sections: [
    {
      heading: 'Moving the window',
      html: `
<p>Many questions compare periods. For this, DAX has functions that move the time filter:</p>
<div class="tbl"><table><tr><th>Question</th><th>Formula</th></tr><tr><td>Same period last year</td><td><code>CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))</code></td></tr><tr><td>Since 1 January</td><td><code>TOTALYTD([Total sales], Date[Date])</code></td></tr><tr><td>Three months earlier</td><td><code>CALCULATE([Total sales], DATEADD(Date[Date], -3, MONTH))</code></td></tr><tr><td>The last 12 months</td><td><code>CALCULATE([Total sales], DATESINPERIOD(Date[Date], MAX(Date[Date]), -12, MONTH))</code></td></tr></table></div>
<p>They all take the days that are visible, and replace them with others. That is why they need the date table from Chapter 18: complete, without gaps, marked.</p>
`
    },
    {
      heading: 'The unfinished year',
      html: `
<p>Compare only days for which there is data already. The simplest way is a column in the date table:</p>
<p><code>Has data = Date[Date] &lt;= MAX(Sales[order_date])</code></p>
<p>and then in the measure:</p>
<p><code>CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))</code></p>
<p>Read it from the inside: <b>first</b> keep only the days with data, <b>then</b> move them back a year. The other way round doesn't help, since all days of last year have data. The same column hides the empty months of July to December, for which "Since January" would show the same number again and again.</p>
<div class="home-box"><b>Other calendars</b><p>Fiscal year: <code>TOTALYTD([Total sales], Date[Date], "6-30")</code> begins on 1 July. For weeks, or for retail calendars with 4-4-5 weeks, newer versions of Power BI let you define your <b>own calendars</b> in the model. Before that, one wrote such measures by hand with columns like <code>Week number</code>.</p></div>
`,
      tip: 'Test each time measure on <b>one</b> cell that you calculate by hand: May 2026, 23,635, against May 2025, 21,433.'
    }
  ],
  exercises: [
    {
      id: 'time-intelligence-1',
      title: 'A fair comparison',
      instructions: `<p>The column <code>Date[Has data]</code> is already there. Write measures that compare only the finished part of the year.</p>
<ol><li><code>Last year, fair</code>: take only the days with <code>Date[Has data] = TRUE()</code>, and move them back a year (the formula from the lesson)</li><li><code>Growth, fair</code> = from it, format <code>+0.0%;-0.0%</code></li><li>A <b>table</b> by <code>Date[Year]</code> with <code>Total sales</code>, <code>Last year, fair</code> and <code>Growth, fair</code>.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: 'Last year, only comparable days', f: function (s, h) { return (Math.round(h.v('[Last year, fair]', { 'Date[Year]': [2026] })) === 95588); } },
      { t: 'The fair growth', f: function (s, h) { return (Math.abs(h.v('[Growth, fair]', { 'Date[Year]': [2026] }) - 0.1099) < 0.001 && /%/.test(h.fmt('Growth, fair'))); } },
      { t: 'The table by year', f: function (s, h) { return (['Total sales', 'Last year, fair', 'Growth, fair'].every((m) => h.visual((v, on) => v.type === 'table' && on(v, 'Date[Year]') && on(v, m)))); } }
    ],
      ask: [
      { q: 'Growth in 2024 is empty. What do you do?', options: [['Write 100%', 'From nothing to something isn\'t 100%.'], ['Write 0%', 'Zero growth would be a statement. It is wrong.'], ['Leave it empty: there is no data for 2023', '"Not known" and "zero" are two different things.']], answer: 2 }
    ],
      solution: `measure Last year, fair = CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))
format Last year, fair as $#,##0
measure Growth, fair = DIVIDE([Total sales] - [Last year, fair], [Last year, fair])
format Growth, fair as +0.0%;-0.0%
visual { id: 'a', type: 'table', rows: ['Date[Year]'], values: ['Total sales', 'Last year, fair', 'Growth, fair'], w: 10 }`
    },
    {
      id: 'time-intelligence-2',
      title: 'Which period?',
      instructions: `<p>Rosa wants to see each month whether business is growing, <b>without</b> the ups and downs of the season. What do you show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Since January', why: 'It always rises until December.' },
      { text: 'The best month', why: 'That is one point.' },
      { text: 'Sales compared with last month', why: 'That is mostly season.' },
      { text: 'The last 12 months as a line', why: 'Each month of the year is in it once. The season cancels out.' }
    ],
      answer: 3,
      explain: 'The rolling twelve months are the trend line from Chapter 16, in one measure.'
    }
  ],
  quiz: [
    { q: 'What do functions like SAMEPERIODLASTYEAR need?', options: ['An internet connection', 'A complete date table without gaps', 'At least five years of data', 'A fiscal year'], answer: 1, explain: 'They move whole days in the calendar.' },
    { q: 'In June 2026, the total shows −43% against last year, though each month grew. Why?', options: ['Six months are compared with the twelve of 2025', 'The summer is bad', 'The currency', 'SAMEPERIODLASTYEAR is broken'], answer: 0, explain: 'Only compare finished days.' },
    { q: '"Since January" on 31 March contains ...', options: ['only March', 'January, February and March', 'the last three months, whatever the year', 'the whole year'], answer: 1, explain: 'Year to date.' }
  ],
  project:
  {
    id: 'time-intelligence-p',
    title: 'The year of Tess',
    instructions: `<p>Tess's year goes from July to June. Build for her:</p>
<ol><li><code>Fiscal year to date</code> = <code>TOTALYTD([Total sales], Date[Date], "6-30")</code></li><li><code>Previous month</code> = the sales of the month before (<code>DATEADD</code>, −1, <code>MONTH</code>)</li><li>A <b>line</b> with <code>Date[Year month]</code> and <code>Fiscal year to date</code>.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
    goals: [
    { t: 'The fiscal year to date', f: function (s, h) { return (h.same('Fiscal year to date', 'TOTALYTD(SUM(Sales[sales]), Date[Date], "6-30")', [{ 'Date[Year]': [2025], 'Date[Month]': ['Jun'] }, { 'Date[Year]': [2025], 'Date[Month]': ['Sep'] }, { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }])); } },
    { t: 'The month before', f: function (s, h) { return (h.same('Previous month', 'CALCULATE(SUM(Sales[sales]), DATEADD(Date[Date], -1, MONTH))', [{ 'Date[Year]': [2026], 'Date[Month]': ['Jan'] }, { 'Date[Year]': [2025], 'Date[Month]': ['Sep'] }])); } },
    { t: 'The line', f: function (s, h) { return (h.visual((v, on) => v.type === 'line' && on(v, 'Date[Year month]') && on(v, 'Fiscal year to date'))); } }
  ],
    ask: [
    { q: 'What does the line look like?', options: [['Like a saw: it rises until June and falls to nearly 0 in July', 'This shows that the year begins on the right day.'], ['Flat', 'Something would be wrong then.'], ['It rises evenly', 'Only within a fiscal year.']], answer: 0 }
  ],
    solution: `measure Fiscal year to date = TOTALYTD([Total sales], Date[Date], "6-30")
format Fiscal year to date as $#,##0
measure Previous month = CALCULATE([Total sales], DATEADD(Date[Date], -1, MONTH))
visual { id: 'a', type: 'line', rows: ['Date[Year month]'], values: ['Fiscal year to date'], w: 12 }`
  }
});

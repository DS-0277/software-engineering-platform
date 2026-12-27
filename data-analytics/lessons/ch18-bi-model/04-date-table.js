window.LESSONS.push({
  id: 'date-table',
  title: 'The date table',
  summary: 'Why every model needs one, fiscal years, sort order.',
  sections: [
    {
      heading: 'A list of all days',
      html: `
<p>Nearly every report asks "by month", "compared with last year", "since January". For this the model needs its own table with <b>one row per day</b>, without gaps, for whole years.</p>
<p>Why isn't the date in <code>Sales</code> enough?</p>
<ul><li>Days without sales don't exist there. In Station Road, Mondays are missing.</li><li>Several fact tables (sales, stock, targets) need the <b>same</b> calendar.</li><li>Calculations such as "same period last year" need complete years.</li><li>Weekdays, quarters and fiscal years have to be written down somewhere, once.</li></ul>
<p>In DAX, one line is enough: <code>Date = CALENDAR(DATE(2024,1,1), DATE(2026,12,31))</code></p>
`
    },
    {
      heading: 'Fiscal years',
      html: `
<p>Many companies don't count from January. A year from July to June: the months July to December belong to the <b>next</b> year's number.</p>
<p><code>Fiscal year = YEAR(Date[Date]) + IF(MONTH(Date[Date]) &gt;= 7, 1, 0)</code></p>
<p>1 July 2025 lies in the fiscal year 2026. Write it out in the name, "FY 2026 (Jul 25 to Jun 26)", since other companies count differently.</p>
`
    },
    {
      heading: 'Automatic dates',
      html: `
<p>Power BI can create a hidden date table for every date column ("Auto date/time"). This is convenient for a first look. In a real model, one switches it off: it makes a separate little calendar for <b>each</b> column, they don't know each other, and the file grows.</p>
`,
      tip: 'Make the date table once, well, and keep it as a file. You will need it again in every project.'
    }
  ],
  exercises: [
    {
      id: 'date-table-1',
      title: 'The year of the bookkeeper',
      instructions: `<p>Tess calculates from July to June. Add to the date table:</p>
<ol><li><code>Fiscal year</code>: <code>YEAR(Date[Date])</code>, plus 1 from July on.</li><li><code>Fiscal month</code>: July = 1, June = 12. Hint: <code>MOD(MONTH(Date[Date]) + 5, 12) + 1</code>.</li><li><code>Weekday number</code>: <code>WEEKDAY(Date[Date], 2)</code> (Monday = 1), and <code>Weekday</code>: <code>FORMAT(Date[Date], "ddd")</code>, sorted by the number.</li><li>A <b>matrix</b>: <code>Date[Fiscal year]</code> in the rows, <code>Date[Weekday]</code> in the columns, <code>Total sales</code>.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'data', 'model'], view: 'model', can: { column: true, measure: false, dates: true },
      goals: [
      { t: 'The fiscal year', f: function (s, h) { return (h.colSame('Date[Fiscal year]', 'YEAR(Date[Date]) + IF(MONTH(Date[Date]) >= 7, 1, 0)')); } },
      { t: 'The fiscal month', f: function (s, h) { return (h.colSame('Date[Fiscal month]', 'MOD(MONTH(Date[Date]) + 5, 12) + 1')); } },
      { t: 'Weekdays, sorted from Monday on', f: function (s, h) { return (h.colSame('Date[Weekday number]', 'WEEKDAY(Date[Date], 2)') && /weekday number/i.test(h.sortBy('Date[Weekday]') || '')); } },
      { t: 'The matrix', f: function (s, h) { return (h.visual((v) => v.type === 'matrix' && (v.rows || []).includes('Date[Fiscal year]') && (v.cols || []).includes('Date[Weekday]'))); } }
    ],
      ask: [
      { q: 'Fiscal year 2024 looks weak. Why?', options: [['Business was bad', 'Look at which months are in it.'], ['It has only six months of data: January to June 2024', 'An incomplete year beside complete ones is a trap. Hide it or name it.'], ['The formula is wrong', '1 January 2024 lies in FY 2024. That is right.']], answer: 1 }
    ],
      solution: `column Date[Fiscal year] = YEAR(Date[Date]) + IF(MONTH(Date[Date]) >= 7, 1, 0)
column Date[Fiscal month] = MOD(MONTH(Date[Date]) + 5, 12) + 1
column Date[Weekday number] = WEEKDAY(Date[Date], 2)
column Date[Weekday] = FORMAT(Date[Date], "ddd")
sortby Date[Weekday] by Date[Weekday number]
view report
visual { id: 'a', type: 'matrix', rows: ['Date[Fiscal year]'], cols: ['Date[Weekday]'], values: ['Total sales'], w: 12 }`
    },
    {
      id: 'date-table-2',
      title: 'How long must it be?',
      instructions: `<p>Your sales go from 14 March 2024 to 30 June 2026. Which date table is right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Exactly from 14 March 2024 to 30 June 2026', why: 'Then the years aren\'t complete, and time calculations can go wrong.' },
      { text: 'From 1 January 2024 to 31 December 2026', why: 'Whole years that contain all the data.' },
      { text: 'From 1900 to 2100', why: '73,000 rows, and a slicer with 200 years.' },
      { text: 'Only the days with sales', why: 'The gaps are the problem that it is meant to solve.' }
    ],
      answer: 1,
      explain: 'Whole years, no gaps, not much more than needed.'
    }
  ],
  quiz: [
    { q: 'Which property must a date table have?', options: ['Only days with sales', 'Every day exactly once, without gaps', 'One row per month', 'At least 100 years'], answer: 1, explain: 'Gaps break the time calculations.' },
    { q: 'Months appear as Apr, Aug, Dec, Feb ... What is missing?', options: ['A filter', 'The sorting of the name by the month number', 'A relationship', 'A measure'], answer: 1, explain: 'Text is sorted alphabetically.' },
    { q: 'Fiscal year from July to June, named after the year it ends in. Where does 15 August 2026 belong?', options: ['FY 2026', 'FY 2027', 'FY 2025', 'To none'], answer: 1, explain: 'July to December already count for the next number.' }
  ],
  project:
  {
    id: 'date-table-p',
    title: 'The calendar of your place',
    instructions: `<p>Every company needs its own columns in the calendar. Design the date table for a school canteen.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which columns besides year, month, weekday?', placeholder: '...', rows: 4 }, { label: 'What is one row?', placeholder: '...', rows: 4 }, { label: 'Which question becomes possible with your columns?', placeholder: '...', rows: 4 }],
    checklist: ['One row is one day, without gaps', 'There is a column for school days and holidays', 'A column with a text order also has a number to sort by', 'The question couldn\'t be answered without the new column'],
    model: `<p><b>One row</b> is one day from 1 August to 31 July, weekends and holidays included.</p>
<p><b>Columns:</b> school year ("2025/26"), school week (1 to 40) as a number, weekday with its number, type of day (school day, holidays, weekend, excursion day) with a number to sort by, "last week before the holidays" (yes/no).</p>
<p><b>Question:</b> "How many meals do we cook on an ordinary Friday, compared with the last Friday before the holidays?" With only the date, holidays would drag down every average.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

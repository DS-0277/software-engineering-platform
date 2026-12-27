window.LESSONS.push({
  id: 'tableau-dates',
  title: 'Dates',
  summary: 'Date parts and date values, discrete and continuous time.',
  sections: [
    {
      heading: 'The same date, two meanings',
      html: `
<p>Every date in Tableau can be used in two ways:</p>
<ul><li><b>Date part</b> (blue): only a piece of it. <code>MONTH(date)</code> = <b>May</b>, no matter which year. All Mays together.</li><li><b>Date value</b> (green): a point on the time axis. <code>MONTH(date)</code> = <b>May 2026</b>.</li></ul>
<p>The menu of the pill therefore shows month twice: once as "May", once as "May 2015". It is the most common mistake for beginners in Tableau: a line from January to December that adds up <b>three years</b>, and nobody notices.</p>
`
    },
    {
      heading: 'Which one for which question?',
      html: `
<ul><li>"How is our development?" Points in time (green), one line.</li><li>"Is May always the strongest?" Parts (blue), one line per year.</li><li>"Which weekday is the best?" Parts (<code>WEEKDAY</code>), bars.</li><li>"How were the quarters?" Year and quarter as parts, side by side. A click on the <b>+</b> of the pill opens the next level.</li></ul>
`
    },
    {
      heading: 'Relative dates',
      html: `
<p>In the filter, you can choose "the last 3 months" instead of fixed dates. Tableau then counts from <b>today</b>. For a report that is refreshed, this is right. For an analysis of old data, it shows nothing, because the last three months are empty.</p>
`,
      tip: 'Does your year begin in July? Set the <b>start of the fiscal year</b> on the date field once. From then on, quarters and years are right everywhere.'
    }
  ],
  exercises: [
    {
      id: 'tableau-dates-1',
      title: 'Rosa\'s three questions about time',
      instructions: `<ol><li><b>Weeks</b>: sales by <b>week</b> as a point in time, only from <b>2026-01-01</b> to <b>2026-06-30</b>.</li><li><b>Weekdays by shop</b>: rows <code>WEEKDAY(date)</code>, columns <code>shop</code>, colour and label <code>SUM(sales)</code>, squares.</li><li><b>Last three</b>: sales by <code>shop</code>, bars, filtered to the last <b>3 months</b> (the desk counts from the last day of the data).</li></ol>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Weeks' }],
      goals: [
      { t: 'Weeks of 2026 as a line', f: function (s, h) { return (h.only('cols', ['WEEK(date)~'], 'Weeks') && !!h.filter('date', 'Weeks') && h.near(h.shows('Weeks').reduce((a, b) => a + b, 0), 106097.25)); } },
      { t: 'Weekdays by shop as a heat map', f: function (s, h) { return (h.only('rows', ['WEEKDAY(date)'], 'Weekdays by shop') && h.only('cols', ['shop'], 'Weekdays by shop') && h.on('color', 'SUM(sales)', 'Weekdays by shop') && h.mark('Weekdays by shop') === 'square'); } },
      { t: 'The last three months by shop', f: function (s, h) { return (h.on('rows|cols', 'shop', 'Last three') && !!(h.filter('date', 'Last three') || {}).last && h.near(h.shows('Last three').reduce((a, b) => a + b, 0), 62260.06)); } }
    ],
      ask: [
      { q: 'One cell in the heat map is empty. Which one, and why?', options: [['Sunday in Online', 'The website sells every day.'], ['Monday in Station Road, because it is closed', 'An empty cell isn\'t zero sales, but no rows at all.'], ['Saturday in Harbour Street', 'This is the strongest one.']], answer: 1 }
    ],
      solution: `cols WEEK(date)~
rows SUM(sales)
filter date 2026-01-01 to 2026-06-30
sheet Weekdays by shop
rows WEEKDAY(date)
cols shop
color SUM(sales)
label SUM(sales)
mark square
sheet Last three
rows shop
cols SUM(sales)
filter date last 3 month`
    },
    {
      id: 'tableau-dates-2',
      title: 'June is missing half',
      instructions: `<p>A line by week ends with a steep fall. The last week has only two days of data. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out the unfinished week, or mark it as unfinished', why: 'The same as with unfinished months, see Chapter 16.' },
      { text: 'Estimate the missing days without saying so', why: 'Never without saying so.' },
      { text: 'Show the average of the line', why: 'Hides the course.' },
      { text: 'Report the collapse', why: 'There is none.' }
    ],
      answer: 0,
      explain: 'Unfinished periods always look like a collapse.'
    }
  ],
  quiz: [
    { q: '<code>MONTH(date)</code> in blue shows ...', options: ['May 2026', 'May, all years together', 'the days of May', 'the last month'], answer: 1, explain: 'A part of the date knows no year.' },
    { q: 'You want one line over 30 months. What do you take?', options: ['The month as a point in time, green', 'The month as a part, blue', 'The weekday', 'The year'], answer: 0, explain: 'A continuous axis.' },
    { q: 'Why does a line by month show 62,909 for May?', options: ['A mistake in the data', 'Three Mays were added up', 'A missing filter on shop', 'Rounding'], answer: 1, explain: 'Put the year on Colour, or use points in time.' }
  ],
  project:
  {
    id: 'tableau-dates-p',
    title: 'Part or point?',
    instructions: `<p>Find three diagrams with time in newspapers, apps or reports. Decide for each: part of the date or point in time?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Diagram 1', placeholder: '...', rows: 4 }, { label: 'Diagram 2', placeholder: '...', rows: 4 }, { label: 'Diagram 3', placeholder: '...', rows: 4 }, { label: 'One of them would be better the other way round, because', placeholder: '...', rows: 4 }],
    checklist: ['Each time it is said which values stand on the axis', 'At least one of each kind', 'The suggestion names the question behind it'],
    model: `<p><b>1.</b> Electricity bill, bars January to December, two colours for two years: <b>part</b>. <b>2.</b> Share price in the newspaper, one line over five years: <b>point</b>. <b>3.</b> Visitors of the swimming pool by hour of the day: <b>part</b>, all days together.</p>
<p><b>The other way round:</b> my bill shows only parts. For the question "Did the new fridge help?", I'd rather have a line over 24 months with a mark at the day when it came.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

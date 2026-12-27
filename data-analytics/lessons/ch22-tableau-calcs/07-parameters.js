window.LESSONS.push({
  id: 'parameters',
  title: 'Parameters',
  summary: 'One control for many jobs: what-if, switching the measure, top N.',
  sections: [
    {
      heading: 'A dial',
      html: `
<p>A <b>parameter</b> is one single value that the reader can change: a number, a text, a date. By itself, it does <b>nothing</b>. It only has an effect where you use it: in a calculation, a filter, a set, a reference line.</p>
<p>That is the difference from a filter: a filter removes rows. A parameter is only a number on a dial, and <b>you</b> decide what it turns.</p>
`
    },
    {
      heading: 'Three classics',
      html: `
<p><b>What if?</b> <code>SUM([sales]) * (1 + [Parameters].[Growth] / 100)</code></p>
<p><b>One chart, several measures:</b></p>
<p><b>Top N to choose:</b> in the filter "Top ... by" take the parameter instead of a number.</p>
`,
      examples: [
        { caption: 'The reader chooses the measure', noRun: true, lang: 'tableau', code: `CASE [Parameters].[Show]
WHEN 'Sales' THEN SUM([sales])
WHEN 'Profit' THEN SUM([sales]) - SUM([cost])
ELSE COUNTD([order_id])
END` }
      ],
      tip: 'Not everything needs a dial. If all readers leave it at the start value, it is only clutter. Two or three parameters per page are enough.'
    }
  ],
  exercises: [
    {
      id: 'parameters-1',
      title: 'What if Station Road recovers?',
      instructions: `<p>Rosa wants to play: "What if Station Road grows by 10, 20, 30%, and the others stay the same?"</p>
<ol><li>Parameter <b>Growth SR</b>, value 10, from 0 to 40.</li><li><b>Scenario</b> = <code>SUM(IF [shop] = 'Station Road' THEN [sales] * (1 + [Parameters].[Growth SR] / 100) ELSE [sales] END)</code></li><li>Sheet: rows <code>shop</code>, columns <code>SUM(sales)</code> and <code>Scenario</code>, only <b>2026</b>.</li><li>Set the dial to <b>30</b>.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { sheets: true, param: true }, formats: { Scenario: '$#,##0' }, sheets: [{ name: 'What if' }],
      goals: [
      { t: 'The scenario changes only Station Road', f: function (s, h) { return (h.uses('Scenario', '[Parameters].[Growth SR]') && h.near(h.val({ shop: 'Mill Lane' }, 'Scenario'), h.val({ shop: 'Mill Lane' }, 'SUM(sales)'))); } },
      { t: 'With 30%, Station Road has 17,466', f: function (s, h) { return (h.param('Growth SR') === 30 && Math.abs(h.val({ shop: 'Station Road' }, 'Scenario') - 17466.45) < 0.1); } },
      { t: 'Sales and scenario side by side', f: function (s, h) { return (h.on('cols', 'SUM(sales)') && h.on('cols', 'Scenario') && h.on('rows', 'shop')); } }
    ],
      ask: [
      { q: 'The target of Station Road for this half year is 18,150. Is 30% enough?', options: [['No, 35% would be needed', '18,150 / 13,436 = 1.351. The dial gives the reader this answer without a new report.'], ['One can\'t tell', 'One can, that is what the scenario is for.'], ['Yes, clearly', '17,466 is still below.']], answer: 0 }
    ],
      solution: `param Growth SR = 10 { min: 0, max: 40 }
calc Scenario = SUM(IF [shop] = 'Station Road' THEN [sales] * (1 + [Parameters].[Growth SR] / 100) ELSE [sales] END)
rows shop
cols SUM(sales), Scenario
filter YEAR(date) in 2026
dial Growth SR 30`
    },
    {
      id: 'parameters-2',
      title: 'Parameter or filter?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Filter', 'Parameter'],
      items: [
      { text: 'Show only Mill Lane', bucket: 'Filter', why: 'Rows are removed.' },
      { text: 'Assume that prices rise by 5%', bucket: 'Parameter', why: 'A number for a calculation.' },
      { text: 'Show sales or profit or orders', bucket: 'Parameter', why: 'The formula reads it.' },
      { text: 'Only the last three months', bucket: 'Filter', why: 'Rows are removed.' },
      { text: 'From how many orders is somebody a regular?', bucket: 'Parameter', why: 'A limit in a formula.' },
      { text: 'Only pots and tools', bucket: 'Filter', why: 'A choice from the data.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a parameter do if no formula uses it?', options: ['Nothing', 'It filters all sheets', 'It shows an error', 'It sorts'], answer: 0, explain: 'It is only a value on a dial.' },
    { q: 'How do you make one chart for three measures?', options: ['With three filters', 'With a parameter and a CASE formula', 'With a set', 'With a union'], answer: 1, explain: 'The formula reads which measure is wanted.' },
    { q: 'What is the difference between a filter and a parameter?', options: ['None', 'A filter chooses rows, a parameter holds one value that you use yourself', 'A parameter is faster', 'A filter can only take numbers'], answer: 1, explain: 'That is why a parameter can also change calculations.' }
  ],
  project:
  {
    id: 'parameters-p',
    title: 'A what-if for your household',
    instructions: `<p>Design a small calculator with two parameters, for example for the electricity bill or a holiday.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question', placeholder: '...', rows: 4 }, { label: 'The two parameters, with start, smallest and largest value', placeholder: '...', rows: 4 }, { label: 'The formula', placeholder: '...', rows: 4 }, { label: 'What would the reader decide with it?', placeholder: '...', rows: 4 }],
    checklist: ['Sensible borders, not 0 to 1,000,000', 'The formula uses both parameters', 'There is a decision'],
    model: `<p><b>Question:</b> is a heat pump dryer worth it?</p>
<p><b>Parameters:</b> loads per week (start 4, 1 to 10), price of a kilowatt hour (start $0.17, 0.10 to 0.45).</p>
<p><b>Formula:</b> <code>[Loads] * 52 * (3.5 - 1.5) * [Price]</code>: savings per year, because the old one needs about 3.5 kWh per load and the new one about 1.5.</p>
<p><b>Decision:</b> the new one costs $300 more. With 4 loads I save about $71 per year, so it pays for itself after about four years. With 1 load per week, it doesn't.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'calculated-fields',
  title: 'Calculated fields',
  summary: 'Row by row or on a total, and the "cannot mix" error.',
  sections: [
    {
      heading: 'Two kinds of formulas',
      html: `
<p>As in Excel and in DAX, everything depends on <b>when</b> the calculation happens:</p>
<ul><li><b>Per row</b>: <code>[sales] - [cost]</code>. Is calculated for each of the 31,210 rows. Afterwards, Tableau adds up the results.</li><li><b>Per mark</b> (aggregate): <code>SUM([sales]) - SUM([cost])</code>. First the sums of the mark, then the difference.</li></ul>
<p>For a difference, the result is the same. For a <b>ratio</b> it isn't:</p>
<ul><li><code>([sales] - [cost]) / [sales]</code> and then the average: 57.1% for houseplants. A seed bag counts as much as a palm tree.</li><li><code>(SUM([sales]) - SUM([cost])) / SUM([sales])</code>: 54.3%. This is the margin of the category.</li></ul>
`
    },
    {
      heading: '"Cannot mix aggregate and non-aggregate"',
      html: `
<p>You will see this message on the first day. It appears if you put both kinds into one formula:</p>
<p>Tableau says: <code>SUM([sales])</code> is <b>one</b> number, <code>[cost]</code> is <b>many</b>. Which one should be subtracted? Put a function around it: <code>SUM([sales]) - SUM([cost])</code>.</p>
`,
      examples: [
        { caption: 'One part per row, the other per mark', noRun: true, lang: 'tableau', code: `SUM([sales]) - [cost]` }
      ]
    },
    {
      heading: 'Conditions',
      html: `
<ul><li>Texts stand in quotes, fields in square brackets, and at the end stands <code>END</code>.</li><li><code>IF</code> tests from top to bottom and stops at the first match.</li><li>Empty values: <code>ISNULL([town])</code>, <code>IFNULL([town], 'Unknown')</code>, and <code>ZN([sales])</code> makes 0 out of empty.</li></ul>
`,
      examples: [
        { caption: 'IF for ranges, CASE for single values', noRun: true, lang: 'tableau', code: `IF [sales] >= 50 THEN 'Large'
ELSEIF [sales] >= 20 THEN 'Medium'
ELSE 'Small'
END

CASE [shop]
WHEN 'Online' THEN 'Web'
ELSE 'Street'
END` }
      ],
      tip: 'Write the condition so that nothing falls through: at the end always <code>ELSE</code>. Without it, the rest becomes Null, and disappears quietly from sums.'
    }
  ],
  exercises: [
    {
      id: 'calculated-fields-1',
      title: 'Large and small',
      instructions: `<ol><li><b>Size of sale</b>: <code>Large</code> from 50, <code>Medium</code> from 20, otherwise <code>Small</code> (per row, by <code>[sales]</code>).</li><li><b>Customer known</b>: <code>IF ISNULL([customer_id]) THEN 'Unknown' ELSE 'Known' END</code></li><li>Sheet <b>Sizes</b>: <code>SUM(sales)</code> and the count of rows by <code>Size of sale</code>.</li><li>Sheet <b>Known</b>: <code>SUM(sales)</code> by <code>Customer known</code>, columns by <code>YEAR(date)</code>, as a label.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
sheets: [{ name: 'Sizes' }],
      goals: [
      { t: 'Size of sale', f: function (s, h) { return (h.equals('Size of sale', "IF [sales] >= 50 THEN 'Large' ELSEIF [sales] >= 20 THEN 'Medium' ELSE 'Small' END")); } },
      { t: 'Customer known', f: function (s, h) { return (h.equals('Customer known', "IF ISNULL([customer_id]) THEN 'Unknown' ELSE 'Known' END")); } },
      { t: 'Sales and number of rows by size', f: function (s, h) { return (h.on('rows|cols', 'Size of sale', 'Sizes') && h.on('rows|cols|label', 'SUM(sales)', 'Sizes') && h.on('rows|cols|label', 'COUNT(Sales)', 'Sizes')); } },
      { t: 'Known and unknown by year', f: function (s, h) { return (h.on('rows|cols', 'Customer known', 'Known') && h.on('rows|cols', 'YEAR(date)', 'Known') && h.on('label|rows|cols', 'SUM(sales)', 'Known')); } }
    ],
      ask: [
      { q: 'What happens with a sale of exactly $20?', options: [['It is lost', 'ELSE catches everything.'], ['Small', 'The condition says "from 20".'], ['Medium, because <code>&gt;= 20</code> includes the 20', 'Write down borders before you write the formula.']], answer: 2 }
    ],
      solution: `calc Size of sale = IF [sales] >= 50 THEN 'Large' ELSEIF [sales] >= 20 THEN 'Medium' ELSE 'Small' END
calc Customer known = IF ISNULL([customer_id]) THEN 'Unknown' ELSE 'Known' END
rows Size of sale
cols SUM(sales), COUNT(Sales)
sheet Known
rows Customer known
cols YEAR(date)
label SUM(sales)`
    },
    {
      id: 'calculated-fields-2',
      title: 'Per row or per mark?',
      instructions: `<p>"Average value of an order" = sales divided by the number of different orders. Which formula?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'AVG([sales])', why: 'The average of a <b>line</b>, not of an order.' },
      { text: 'SUM([sales]) / COUNTD([order_id])', why: 'First both totals, then divide.' },
      { text: 'SUM([sales]) / [order_id]', why: 'Cannot mix aggregate and non-aggregate.' },
      { text: '[sales] / [order_id]', why: 'Divides by the number on the receipt!' }
    ],
      answer: 1,
      explain: 'Ratios are calculated from totals.'
    }
  ],
  quiz: [
    { q: 'What does "Cannot mix aggregate and non-aggregate" mean?', options: ['A field is missing', 'One part is one number per mark, the other one is a value per row', 'The data is empty', 'The formula is too long'], answer: 1, explain: 'Put a function around the part without one.' },
    { q: 'How do you calculate the margin of a category?', options: ['The average of the margins of all rows', '<code>(SUM([sales]) - SUM([cost])) / SUM([sales])</code>', '<code>SUM([sales] / [cost])</code>', '<code>AVG([sales]) - AVG([cost])</code>'], answer: 1, explain: 'First add up, then divide.' },
    { q: 'What does <code>ZN([sales])</code> do?', options: ['Counts zeros', 'Turns empty values into 0', 'Removes zeros', 'Rounds'], answer: 1, explain: '"Zero if Null".' }
  ],
  project:
  {
    id: 'calculated-fields-p',
    title: 'Three fields for the library',
    instructions: `<p>The library has a table of loans: <code>loan_id</code>, <code>reader_id</code>, <code>branch</code>, <code>lent_on</code>, <code>due_on</code>, <code>returned_on</code> (empty while still out). Write three calculated fields.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Days late (per row)', placeholder: '...', rows: 4 }, { label: 'Share of late loans (per mark)', placeholder: '...', rows: 4 }, { label: 'A text: "on time", "late", "still out"', placeholder: '...', rows: 4 }, { label: 'What happens with empty values in each one?', placeholder: '...', rows: 4 }],
    checklist: ['The first formula works per row, the second on totals', 'Empty values are treated on purpose', 'The text field ends with ELSE and END'],
    model: `<p><b>Days late:</b> <code>DATEDIFF('day', [due_on], IFNULL([returned_on], TODAY()))</code>, and if it is negative, 0. Per row.</p>
<p><b>Share of late loans:</b> <code>COUNT(IF [returned_on] &gt; [due_on] THEN [loan_id] END) / COUNT([loan_id])</code>. The inner IF works per row, and COUNT makes one number out of it.</p>
<p><b>Text:</b> <code>IF ISNULL([returned_on]) THEN 'still out' ELSEIF [returned_on] &gt; [due_on] THEN 'late' ELSE 'on time' END</code>. The empty ones come first, because a comparison with Null is never true and they would otherwise land in "on time".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

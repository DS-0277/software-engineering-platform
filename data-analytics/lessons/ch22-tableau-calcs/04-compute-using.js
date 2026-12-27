window.LESSONS.push({
  id: 'compute-using',
  title: 'Compute using',
  summary: 'Direction, addressing and partitioning.',
  sections: [
    {
      heading: 'In which direction?',
      html: `
<p>A running total can run <b>to the right</b> or <b>down</b>. A share can refer to the <b>row</b>, the <b>column</b> or <b>everything</b>. The same formula gives different numbers, depending on the direction. In Tableau, this setting is called <b>Compute using</b>, and it is the second most common cause of wrong numbers.</p>
<div class="tbl"><table><tr><th>Setting</th><th>Runs ...</th></tr><tr><td><b>Table (across)</b></td><td>along each row, from left to right. This is the default</td></tr><tr><td><b>Table (down)</b></td><td>along each column, from top to bottom</td></tr><tr><td><b>Table (across then down)</b></td><td>row by row through everything</td></tr><tr><td><b>Pane (down)</b></td><td>down, but starts again in each block</td></tr><tr><td><b>Cell</b></td><td>only within the cell</td></tr><tr><td><b>a field</b>, such as <code>shop</code></td><td>along the shops, wherever they stand</td></tr></table></div>
`
    },
    {
      heading: 'Two words',
      html: `
<ul><li><b>Addressing</b>: the fields along which it runs.</li><li><b>Partitioning</b>: all other fields. For each of their values, it starts again.</li></ul>
<p>"Share of the shops, <b>along</b> <code>shop</code>, <b>for each</b> year." Then each year is 100%.</p>
`,
      tip: 'Prefer choosing a <b>field</b> to choosing a direction. If somebody later swaps rows and columns, "down" gives something else, <code>shop</code> always stays right.'
    }
  ],
  exercises: [
    {
      id: 'compute-using-1',
      title: 'The best in each shop',
      instructions: `<p>Omar wants for each <b>shop</b> the place of each <b>category</b>: number 1 to 6 in every shop.</p>
<ol><li><b>Place</b> = <code>RANK(SUM([sales]))</code></li><li>Rows <code>shop</code>, then <code>category</code>. Label <code>Place</code> and <code>SUM(sales)</code>.</li><li>Set Compute using, so that the counting starts again in each shop.</li><li>A second sheet <b>Company</b>: the same, but the places 1 to 24 over all shops.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { sheets: true, quick: false }, formats: { Place: '0' }, sheets: [{ name: 'By shop' }],
      goals: [
      { t: 'Place is a rank', f: function (s, h) { return (h.equals('Place', 'RANK(SUM([sales]))', { rows: ['product'] })); } },
      { t: 'In each shop from 1 to 6', f: function (s, h) { return (h.only('rows', ['shop', 'category'], 'By shop') && ['Harbour Street', 'Mill Lane', 'Online', 'Station Road'].every((s) => h.near(h.val({ shop: s, category: 'Houseplants' }, 'Place', 'By shop'), 1))); } },
      { t: 'Over the company from 1 to 24', f: function (s, h) { return (h.only('rows', ['shop', 'category'], 'Company') && Math.max(...h.view('Company').marks.map((m) => m.v.Place)) === 24); } }
    ],
      ask: [
      { q: 'Which setting starts again in each shop?', options: [['Cell', 'Then every place would be 1.'], ['Table (down)', 'This runs through all 24.'], ['Pane (down), or the field <code>category</code>', 'The pane is the block of one shop.']], answer: 2 }
    ],
      solution: `calc Place = RANK(SUM([sales]))
rows shop, category
label Place, SUM(sales)
using Place pane down
sheet Company
rows shop, category
label Place, SUM(sales)
using Place down`
    },
    {
      id: 'compute-using-2',
      title: 'Which sentence belongs to it?',
      instructions: `<p>Rows <code>shop</code>, columns the months, share computed <b>across</b>. What does "9%" at Mill Lane in January mean?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '9% growth', why: 'It is a share.' },
      { text: '9% of all sales of all shops', why: 'That would be "across then down".' },
      { text: 'Mill Lane had 9% of all sales in January', why: 'That would be "down".' },
      { text: '9% of Mill Lane\'s sales were made in January', why: 'Along the row: the whole row is 100%.' }
    ],
      answer: 3,
      explain: 'Say "9% of what?" before you show a share.'
    }
  ],
  quiz: [
    { q: 'What is the default direction?', options: ['Down', 'Across, along each row', 'Everything', 'Random'], answer: 1, explain: 'Therefore always check what 100% is.' },
    { q: 'What is partitioning?', options: ['The fields along which it runs', 'The fields for whose values the calculation starts again', 'A filter', 'The colour'], answer: 1, explain: '"For each ..." is the partition.' },
    { q: 'Why is a field better than a direction?', options: ['It is faster', 'It stays right even if somebody rearranges the view', 'It looks better', 'It isn\'t'], answer: 1, explain: '"Down" means something else after swapping.' }
  ],
  project:
  {
    id: 'compute-using-p',
    title: 'A sentence for each number',
    instructions: `<p>Take a table of three rows and three columns of your choice, invent numbers, and write the percentage of the cell in the middle in three ways: of the row, of the column, of everything. One sentence for each.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The table', placeholder: '...', rows: 4 }, { label: 'Of the row', placeholder: '...', rows: 4 }, { label: 'Of the column', placeholder: '...', rows: 4 }, { label: 'Of everything', placeholder: '...', rows: 4 }],
    checklist: ['Three different percentages', 'Each sentence names what is 100%', 'It is said which one answers an interesting question'],
    model: `<p><b>Coffee, tea, juice</b> in the morning, at noon and in the evening. Tea at noon: 20 cups. Tea all day: 50. At noon altogether: 80. Everything: 200.</p>
<p><b>Of the row:</b> 40% of all cups of tea are drunk at noon. <b>Of the column:</b> 25% of all drinks at noon are tea. <b>Of everything:</b> 10% of all drinks of the day are tea at noon.</p>
<p>For the shopping I need the first one (when do I need tea?), for the menu at noon the second one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

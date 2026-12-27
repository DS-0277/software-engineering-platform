window.LESSONS.push({
  id: 'detail-on-demand',
  title: 'Rich tooltips and hidden parts',
  summary: 'Charts inside tooltips, show and hide, dynamic zones.',
  sections: [
    {
      heading: 'Detail on demand',
      html: `
<p>Ben Shneiderman's rule from 1996 still holds for every dashboard:</p>
<p><b>Overview first, zoom and filter, then details on demand.</b></p>
<p>Tableau has three tools for the last part:</p>
<ul><li><b>Viz in tooltip</b>: a whole sheet appears in the tooltip, filtered to the mark under the mouse.</li><li><b>Show/hide button</b>: a container is opened and closed by a button.</li><li><b>Dynamic zone visibility</b>: a part appears only if a condition is true, for example only if the parameter <code>Detail</code> is set to "Yes".</li></ul>
`,
      tip: 'Tooltips are written, not left as they are. Instead of "SUM(sales): 4,076", write "Mill Lane sold for <b>$4,076</b> in June, 4% below the target". Fields can be inserted into the sentence.'
    }
  ],
  exercises: [
    {
      id: 'detail-on-demand-1',
      title: 'In the tooltip or not?',
      instructions: `<p>What belongs only into the tooltip?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'That the numbers are preliminary', why: 'Everybody must see this.' },
      { text: 'The exact value and the number of orders behind a bar', why: 'Helpful for whoever asks. Nobody misunderstands the picture without it.' },
      { text: 'The unit of the axis', why: 'Without it, the axis is useless.' },
      { text: 'The name of the shop', why: 'Then nobody knows which bar is which.' }
    ],
      answer: 1,
      explain: 'Whatever changes the meaning stands on the page.'
    },
    {
      id: 'detail-on-demand-2',
      title: 'Always visible, tooltip or on demand?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Always visible', 'Tooltip', 'On demand'],
      items: [
      { text: 'The date of the data', bucket: 'Always visible', why: 'Changes the meaning of everything.' },
      { text: 'The exact number behind a bar', bucket: 'Tooltip', why: 'Only for whoever wants to know.' },
      { text: 'A table with 200 rows', bucket: 'On demand', why: 'Too large for the page, but sometimes needed.' },
      { text: '"without returns"', bucket: 'Always visible', why: 'Otherwise misunderstood.' },
      { text: 'The course of the last 12 months of one shop', bucket: 'Tooltip', why: 'A small chart, exactly there.' },
      { text: 'Explanations of the terms', bucket: 'On demand', why: 'Behind a button "What does this mean?".' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "viz in tooltip" show?', options: ['A picture of the team', 'Another sheet, filtered to the mark under the mouse', 'The data source', 'The formula'], answer: 1, explain: 'A chart exactly where the question arises.' },
    { q: 'What does dynamic zone visibility do?', options: ['It shows or hides a part of the page depending on a condition', 'It changes the size of the screen', 'It hides data from users', 'It makes a phone layout'], answer: 0, explain: 'It isn\'t access protection!' },
    { q: 'Which rule describes a good dashboard?', options: ['Details first', 'Overview first, zoom and filter, then details on demand', 'Everything at once', 'As many tooltips as possible'], answer: 1, explain: 'From large to small, as needed.' }
  ],
  project:
  {
    id: 'detail-on-demand-p',
    title: 'Write a tooltip',
    instructions: `<p>Write the tooltip for a bar of "Return rate by product" as real sentences, with fields in angle brackets.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The tooltip', placeholder: '...', rows: 4 }, { label: 'Which small chart would be in it?', placeholder: '...', rows: 4 }, { label: 'What must not stand only here?', placeholder: '...', rows: 4 }],
    checklist: ['Whole sentences with units', 'A comparison is in it', 'At most four lines'],
    model: `<p><b><code>&lt;product&gt;</code></b> comes back in <b><code>&lt;return rate&gt;</code></b> of all sales. The average of its category is <code>&lt;category rate&gt;</code>. That is <code>&lt;returned lines&gt;</code> returns out of <code>&lt;lines&gt;</code> since January.</p>
<p><b>Small chart:</b> the rate by month for this product, with the category in grey.</p>
<p><b>Not only here:</b> that products with fewer than 50 sales are left out. This stands below the chart.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'fast-dashboards',
  title: 'Fast dashboards',
  summary: 'Finding the slow visual, fewer rows, simpler measures.',
  sections: [
    {
      heading: 'Three seconds',
      html: `
<p>If a page takes longer than about three seconds, people begin to do something else, and at ten they no longer come back. A slow report isn't used, no matter how right it is.</p>
<p>Where does the time go?</p>
<ol><li><b>Too many visuals.</b> Each one asks its own question. 25 visuals = 25 questions with every click.</li><li><b>Too many rows</b> in one visual: a table with 3,000 customers that nobody reads.</li><li><b>Expensive measures</b>: iterating over millions of rows, several times.</li><li><b>The model</b>: too wide, both directions, many different values.</li></ol>
`
    },
    {
      heading: 'First measure, then repair',
      html: `
<p>Never guess! In Power BI, the <b>Performance analyzer</b> shows for each visual how long the question (DAX), the drawing and the waiting took. Begin with the slowest one. Often, one single visual takes 80% of the time.</p>
`
    },
    {
      heading: 'Quick remedies',
      html: `
<div class="tbl"><table><tr><th>Problem</th><th>Remedy</th></tr><tr><td>25 visuals on one page</td><td>two pages, details by drill-through</td></tr><tr><td>a table with thousands of rows</td><td>top 20, or a search</td></tr><tr><td>the same calculation three times in one measure</td><td><code>VAR</code></td></tr><tr><td>slicer with 3,000 names</td><td>a search box, or a group above it</td></tr><tr><td>a column with seconds</td><td>split date and time, or leave it out</td></tr><tr><td>each click in a slicer reloads everything</td><td>an "Apply" button for several slicers</td></tr></table></div>
`,
      tip: 'Test with the slowest computer in the company and with the largest filter ("all years, all shops"). Your own computer is always the fastest.'
    }
  ],
  exercises: [
    {
      id: 'fast-dashboards-1',
      title: 'Making a slow page faster',
      instructions: `<p>Bring the steps into a sensible order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Open the page like a reader and write down the seconds', 'Measure each visual with the performance analyzer', 'Look at the slowest visual: does anybody need it at all?', 'Reduce its rows, or simplify its measure', 'Measure again and compare', 'Only if this isn\'t enough: rebuild the model']
    },
    {
      id: 'fast-dashboards-2',
      title: 'The best remedy',
      instructions: `<p>A page with 22 visuals needs 14 seconds. Each one alone takes about 0.6 seconds. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A faster computer for everyone', why: 'Expensive, and the page is still overloaded.' },
      { text: 'DirectQuery', why: 'Usually makes it slower.' },
      { text: 'A faster measure', why: 'None of them is especially slow.' },
      { text: 'Move half of them to a detail page', why: 'It is the number. And the page gets clearer as well.' }
    ],
      answer: 3,
      explain: 'First look: one slow visual, or too many?'
    }
  ],
  quiz: [
    { q: 'What do you do first with a slow page?', options: ['Buy a new computer', 'Measure which visual takes the time', 'Rebuild the model', 'Delete all measures'], answer: 1, explain: 'Guessing costs days.' },
    { q: 'Why do 25 visuals make a page slow?', options: ['They take up memory on the phone', 'Each one sends its own query with every click', 'They have to be drawn in colour', 'They don\'t'], answer: 1, explain: 'And nobody reads 25 visuals.' },
    { q: 'Which iterator is cheaper?', options: ['Over 31,210 sales lines', 'Over 4 shops', 'Both the same', 'It depends on the colour'], answer: 1, explain: 'The number of steps decides.' }
  ],
  project:
  {
    id: 'fast-dashboards-p',
    title: 'A promise about speed',
    instructions: `<p>Write three rules for all reports at Fern & Field that keep them fast, each with a number that can be checked, and say who checks it when.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three rules with numbers', placeholder: '...', rows: 4 }, { label: 'Who checks, when, how?', placeholder: '...', rows: 4 }, { label: 'What happens if a page breaks a rule?', placeholder: '...', rows: 4 }],
    checklist: ['Each rule contains a number', 'The check is part of something that happens anyway', 'The consequence isn\'t a punishment, but a step'],
    model: `<p><b>1.</b> The first view opens within 3 seconds, on the tablet in Station Road. <b>2.</b> At most 8 visuals per page. <b>3.</b> No table shows more than 50 rows without a filter.</p>
<p><b>Check:</b> whoever changes a report measures it before publishing, and writes the seconds into the change log. On the first Monday of a quarter, I open every page once on the tablet.</p>
<p><b>If a rule is broken</b>, the page stays online, but gets a card in our list of tasks: "slow, 6 s". Pages that were slow for two quarters <b>and</b> are hardly used are switched off.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

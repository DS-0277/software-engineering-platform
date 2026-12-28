window.LESSONS.push({
  id: 'good-values',
  title: 'Picking good values',
  summary: 'Groups and edges.',
  sections: [
    {
      heading: 'Seven values instead of a thousand',
      html: `
<p>Cancelling is free until 24 hours before. Which numbers do you try? 1, 2, 3, 4 ... 500? No. Two simple ideas do the choosing:</p>
<ol><li><b>Groups (equivalence classes):</b> all values from 24 upwards are treated in the same way. So is everything between 0 and 24. <b>One</b> value per group is enough: 72 and 5.</li><li><b>Edges (boundary values):</b> faults live on the border. Is it <code>&gt;</code> or <code>&gt;=</code>? So also try <b>exactly 24, just below and just above</b>.</li></ol>
<p>Then the third group that beginners forget: <b>invalid</b> values. -3 hours (the visit is over). Nothing. "abc".</p>
`
    },
    {
      heading: 'Where are the edges?',
      html: `
<p>Nearly everywhere where there's a "from", "until", "at most", "at least":</p>
<ul><li>15 MB per photo: exactly 15 MB, one byte more</li><li>14 visits a day: the 14th and the 15th</li><li>Name up to 80 letters: 80 and 81</li><li>Opening time 9:00 to 18:00: a visit that ends at 18:00</li><li>And always: 0, 1, empty, the last one in the list</li></ul>
`,
      tip: 'Say "until 24 hours before" aloud, and ask Rosa: "And at exactly 24?" You\'ve found a gap in the requirement, before a line of code existed.'
    }
  ],
  exercises: [
    {
      id: 'good-values-1',
      title: 'Which group does it test?',
      instructions: `<p>The rule: a photo may have from 1 byte to 15 MB.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Normal', 'Edge', 'Invalid'],
      items: [
      { text: '3 MB', bucket: 'Normal', why: 'One from the middle is enough.' },
      { text: 'Exactly 15 MB', bucket: 'Edge', why: 'Still allowed?' },
      { text: 'A photo with 0 bytes', bucket: 'Invalid', why: 'Empty.' },
      { text: '15 MB and one byte', bucket: 'Edge', why: 'Not allowed any more?' },
      { text: 'No photo at all', bucket: 'Invalid', why: 'Often forgotten.' },
      { text: '1 byte', bucket: 'Edge', why: 'The lower edge.' },
      { text: '7 MB', bucket: 'Normal', why: 'Doesn\'t tell you more than 3 MB. One of them can go.' }
    ]
    },
    {
      id: 'good-values-2',
      title: '40 values for one field',
      instructions: `<p>A colleague tests the field "number of plants" (1 to 5) with 1 to 40. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Only 3, that\'s the middle."', why: 'Then you don\'t find a single edge.' },
      { text: '"All the way to 1,000."', why: 'Even more of the same.' },
      { text: '"Good, better safe than sorry."', why: '35 of them test the same thing.' },
      { text: '"0, 1, 5, 6, empty and \'two\' would be enough. Then we\'ll have time for the other fields."', why: 'Edges, invalid ones, and one group.' }
    ],
      answer: 3,
      explain: 'Every test should be able to find something that no other test finds.'
    }
  ],
  quiz: [
    { q: 'What is a boundary value?', options: ['A value exactly on the border of a rule, or just beside it', 'The largest number that the computer knows', 'Any value'], answer: 0, explain: 'Faults live on the border: <code>&gt;</code> or <code>&gt;=</code>.' },
    { q: 'Why is one value per group enough?', options: ['Because testing is boring', 'Because all the others in the group are treated the same way', 'It isn\'t enough'], answer: 1, explain: '72 and 90 hours take the same way through the code.' },
    { q: 'Which group do beginners forget most often?', options: ['Normal values', 'Round numbers', 'Invalid and empty ones'], answer: 2, explain: 'Real people send empty forms.' }
  ],
  project:
  {
    id: 'good-values-p',
    title: 'Values for three fields',
    instructions: `<p>Choose three fields or rules from your product, and find the values.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Rule one: groups, edges, invalid', placeholder: '...', rows: 4 }, { label: '2. Rule two', placeholder: '...', rows: 4 }, { label: '3. Rule three', placeholder: '...', rows: 4 }, { label: '4. Where wasn\'t the rule clear? Whom did you ask?', placeholder: '...', rows: 4 }, { label: '5. How many values are there in total? Which could you leave out?', placeholder: '...', rows: 4 }],
    checklist: ['Every edge is tested from both sides', 'There\'s an empty value everywhere', 'At most eight values per rule'],
    model: `<p><b>Loan of 1 to 14 days:</b> 1, 7, 14, 15, 0, empty.</p>
<p><b>At most 3 tools at once:</b> the third and the fourth. Returning one and borrowing again.</p>
<p><b>Name of the tool, up to 60 letters:</b> 60, 61, empty, "Bohrmaschine (groß)".</p>
<p><b>Unclear:</b> does the day of borrowing count as well? Asked Ana: no.</p>
<p><b>In total</b> 14 values.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

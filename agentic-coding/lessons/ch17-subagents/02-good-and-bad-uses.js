window.LESSONS.push({
  id: 'good-and-bad-uses',
  title: 'Good and bad uses',
  summary: 'Searching and reviewing yes, building side by side with care.',
  sections: [
    {
      heading: 'The narrow end',
      html: `
<p>A helper is good when the work looks like a funnel: <b>a lot in, a little out.</b></p>
<div class="tbl"><table><tr><th>Good</th><th>Why</th></tr><tr><td>Searching: "Where do we send emails?"</td><td>twenty files in, three lines out</td></tr><tr><td>Reviewing: "Look for holes in the access rights"</td><td>fresh eyes that don't know the excuses</td></tr><tr><td>Researching: "How does the scale's file format work?"</td><td>long documents, a short answer</td></tr><tr><td>Running tests and summing up</td><td>4,000 lines in, two errors out</td></tr></table></div>
<p>It's bad when the work is <b>closely woven</b>: the server and the page for the same function, for instance. Each of the two helpers makes assumptions. "I'll call it <code>amount</code>." "I'll call it <code>total</code>." Both are right on their own, and it doesn't fit together.</p>
`
    },
    {
      heading: 'The rule of thumb',
      html: `
<p><b>Reading in parallel: yes. Deciding in parallel: no.</b> If several are to write, somebody has to have made the common decisions beforehand: names, format, borders (Lesson 18.1).</p>
<p>And: not for small things. Sending off a helper, letting it settle in and having it report costs more than just quickly looking in one file.</p>
`
    }
  ],
  exercises: [
    {
      id: 'good-and-bad-uses-1',
      title: 'Helper or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helper', 'Do it directly'],
      items: [
      { text: 'Find all the places where time zones are used', bucket: 'Helper', why: 'A lot in, a little out' },
      { text: 'Change the colour of a button', bucket: 'Do it directly', why: 'Quicker than writing the brief' },
      { text: 'Review a finished change for holes', bucket: 'Helper', why: 'Fresh eyes' },
      { text: 'The page and server for "cancel an order", closely woven', bucket: 'Do it directly', why: 'One head, one idea' },
      { text: 'Read 60 pages about the scale\'s format', bucket: 'Helper', why: 'Only half a page of it is needed' },
      { text: 'Carry on with what you\'ve just talked about', bucket: 'Do it directly', why: 'The helper doesn\'t know about it' }
    ]
    },
    {
      id: 'good-and-bad-uses-2',
      title: 'Three helpers for one bug',
      instructions: `<p>A price is wrong. The agent suggests: "I'll send off three helpers, each one repairs it in its own way."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No helpers at all, ever', why: 'For searching, they\'re really good.' },
      { text: 'Good, three heads are better than one', why: 'Three changes to the same line. And who decides?' },
      { text: 'Three helpers for three possible causes, reading only. Then one of them repairs it', why: 'Searching side by side, deciding alone.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does work look like that suits a helper?', options: ['Small in, small out', 'A lot to read, little to report', 'Closely woven with everything'], answer: 1, explain: 'Like a funnel.' },
    { q: 'Two helpers build the page and server of the same function without an agreement. What happens?', options: ['Each makes its own assumptions, and it doesn\'t fit together', 'It\'s twice as fast', 'They talk it over by themselves while working, and agree on a form'], answer: 0, explain: 'They can\'t see each other.' },
    { q: '"Reading in parallel yes, ..." How does it go on?', options: ['"... reading aloud no"', '"... deciding in parallel no"', '"... sleeping in parallel also"'], answer: 1, explain: 'One head for what has to fit together.' }
  ],
  project:
  {
    id: 'good-and-bad-uses-p',
    title: 'Look at your work',
    instructions: `<p>Take your last five tasks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which had a lot to read and little to report?', placeholder: '...', rows: 4 }, { label: '2. Which were closely woven?', placeholder: '...', rows: 4 }, { label: '3. Where did an agent use helpers by itself? Did it help?', placeholder: '...', rows: 4 }, { label: '4. Your rule in one sentence', placeholder: '...', rows: 4 }],
    checklist: ['At least one task is better without a helper'],
    model: `<p><b>A lot to read:</b> "What does the old calendar plugin do?"</p>
<p><b>Woven:</b> poster upload, page and server.</p>
<p><b>By itself:</b> three searchers for a question that rg answers in a second.</p>
<p><b>Rule:</b> "Helpers read and check. Only one writes."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'pictures-logs-links',
  title: 'Pictures, logs and links',
  summary: 'Which evidence helps, and how much of it.',
  sections: [
    {
      heading: 'Not more, but the right one',
      html: `
<p>Agents can do a lot with evidence: look at pictures, search logs, read pages. But everything you give them takes up space and draws attention. 4,000 lines of log with one important line in them make the agent slower, not cleverer.</p>
<div class="tbl"><table><tr><th>Evidence</th><th>Good for</th><th>Be careful</th></tr><tr><td>Picture of the page</td><td>Things that look wrong</td><td>Say what's wrong with it. It isn't visible at once</td></tr><tr><td>Error message as text</td><td>Almost everything</td><td>As text, not as a photo of the screen</td></tr><tr><td>Log</td><td>When and in what order</td><td>The part around the time, not the whole day</td></tr><tr><td>Link to documentation</td><td>New or rare tools</td><td>The right page and the right version</td></tr><tr><td>Data</td><td>Faults that happen only with certain input</td><td>Invented data instead of real customers</td></tr></table></div>
`
    },
    {
      heading: 'Let it fetch things itself',
      html: `
<p>Even better than copying: tell the agent where to find it. "The log is in <code>logs/app.log</code>, the fault was at about 18:02." It then searches for the right lines by itself and can look further if need be. That's cheaper than 4,000 lines pasted in, and you don't have to know which line is the important one.</p>
`,
      tip: 'Before you paste a log: are there names, addresses, keys in it? Section 13.3 is about that. The habit begins here.'
    }
  ],
  exercises: [
    {
      id: 'pictures-logs-links-1',
      title: 'Paste, name or leave out?',
      instructions: `<p>The page shows a wrong price for one jar of jam.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paste', 'Name the place', 'Leave out'],
      items: [
      { text: 'The one line price: "6.50" + 1 from the log', bucket: 'Paste', why: 'Short, and it hits the point' },
      { text: 'The log with 9,000 lines', bucket: 'Name the place', why: '"logs/app.log, around 18:02". It searches itself' },
      { text: 'A list of all customers, so that it has "everything"', bucket: 'Leave out', why: 'Private, and it has nothing to do with it' },
      { text: 'A picture of the page, with a circle around the price', bucket: 'Paste', why: 'You can see what you mean at once' },
      { text: 'The documentation of the payment service', bucket: 'Name the place', why: 'A link to the right page is enough' },
      { text: 'The chat in which three people puzzle over it', bucket: 'Leave out', why: 'Three wrong guesses lead it onto three wrong tracks' }
    ]
    }
  ],
  quiz: [
    { q: 'You have a log of 9,000 lines. What do you do?', options: ['Paste it all in, more is better', 'Say where it is and at what time it happened', 'Send a photo of it'], answer: 1, explain: 'The agent can search. You don\'t have to do it for it.' },
    { q: 'Why send an error message as text rather than as a picture?', options: ['It can be searched for in the code word for word', 'Agents can\'t see pictures and would have to guess what it says', 'It looks tidier'], answer: 0, explain: 'They can see pictures, but misread small print now and then.' },
    { q: 'What does a chat full of guesses do to the agent?', options: ['It gives it more ideas, always good', 'Nothing', 'It pulls it onto the wrong tracks'], answer: 2, explain: 'What\'s lying there gets followed.' }
  ],
  project:
  {
    id: 'pictures-logs-links-p',
    title: 'Evidence for your bug',
    instructions: `<p>Take the bug from the last lesson, and put together the evidence.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. All the evidence that you could give', placeholder: '...', rows: 4 }, { label: '2. Which three are enough?', placeholder: '...', rows: 4 }, { label: '3. What do you only name instead of pasting?', placeholder: '...', rows: 4 }, { label: '4. What did you have to black out or invent?', placeholder: '...', rows: 4 }],
    checklist: ['Every piece answers a question', 'No real names or addresses'],
    model: `<p><b>All:</b> screenshots of April and May, version, operating system, export of the calendar, support forum.</p>
<p><b>Three:</b> picture of April, version, the one appointment as text.</p>
<p><b>Named:</b> the forum thread, as a link.</p>
<p><b>Blacked out:</b> the title said "Doctor". I called it "Test".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

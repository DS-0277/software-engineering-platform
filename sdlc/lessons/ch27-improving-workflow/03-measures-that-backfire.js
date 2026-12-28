window.LESSONS.push({
  id: 'measures-that-backfire',
  title: 'Measures that backfire',
  summary: 'Whatever you count grows. Not always what you wanted.',
  sections: [
    {
      heading: 'The snakes of Delhi',
      html: `
<p>There's an old story, perhaps not even true: to get rid of the cobras, a reward was paid for every dead one. So people began to breed cobras. When the reward was stopped, they let them go.</p>
<p>In software, it happens every day. <b>Goodhart's law</b>: <i>when a measure becomes a target, it stops being a good measure.</i></p>
<p>What's counted | What happens Lines of code | Long code. The best change of the year deleted 2,000 lines Tickets per week | One ticket becomes five Points | Points get bigger, the work stays the same Coverage of 90% | Tests that check nothing (Lesson 22.3) Bugs found by a tester | Fights about commas Bugs per developer | Nobody admits to one any more Share of code written by AI | A lot of code</p>
`
    },
    {
      heading: 'Six rules for harmless numbers',
      html: `
<ol><li>First the question, then the number. "What would we do differently if it were higher?"</li><li>For the team, never for one person</li><li>Always in pairs: speed <b>and</b> stability, how much <b>and</b> whether it helped</li><li>Never tied to money</li><li>Those who are measured may choose and change it</li><li>An expiry date: after six months, it has to prove itself again</li></ol>
<p>There are frameworks that look at several sides at once, such as <b>SPACE</b> (satisfaction, performance, activity, communication, efficiency) or <b>DevEx</b>. What they have in common: they also <b>ask</b> people. "What annoyed you this week?" is one of the best measuring instruments of all.</p>
`,
      tip: 'Before you introduce a number, play the villain for five minutes: "How would I make it look good without doing anything useful?" If you\'ve got three ideas, somebody else will have them too.'
    }
  ],
  exercises: [
    {
      id: 'measures-that-backfire-1',
      title: 'What will grow?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The number, not the thing', 'Rather the thing'],
      items: [
      { text: 'A bonus for each bug that\'s found', bucket: 'The number, not the thing', why: 'Commas are bugs, too' },
      { text: '"How many who begin to book also finish?", for the entire team', bucket: 'Rather the thing', why: 'It\'s hard to trick, and people get something from it' },
      { text: '90% coverage as a must for each merge', bucket: 'The number, not the thing', why: 'Tests without a question' },
      { text: 'Lead time together with the change failure rate', bucket: 'Rather the thing', why: 'They keep an eye on each other' },
      { text: 'A list of who made the most commits', bucket: 'The number, not the thing', why: 'One change becomes nine' },
      { text: 'A question every Friday: "What held you up?"', bucket: 'Rather the thing', why: 'You get to know things that no tool knows' }
    ]
    }
  ],
  quiz: [
    { q: 'What does Goodhart\'s law say?', options: ['Large numbers are better', 'When a measure becomes a target, it stops being a good measure', 'Everything can be measured'], answer: 1, explain: 'Whatever is counted grows. Sometimes only the counting.' },
    { q: 'Why always in pairs?', options: ['The second number shows the price of the first', 'Because it looks better on a page', 'So that there\'s more to do'], answer: 0, explain: 'Speed without stability is only half the truth.' },
    { q: 'What do you ask before introducing a number?', options: ['Which colour should the curve have?', 'Who\'s the worst?', 'What would we do differently because of it?'], answer: 2, explain: 'If there\'s no answer, you don\'t need the number.' }
  ],
  project:
  {
    id: 'measures-that-backfire-p',
    title: 'One number, tested by a villain',
    instructions: `<p>Choose a number that's counted where you work or learn. Or invent one.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The number, and what it\'s supposed to be for', placeholder: '...', rows: 4 }, { label: '2. Three ways of making it look good without any use', placeholder: '...', rows: 4 }, { label: '3. Its partner: which second number would notice?', placeholder: '...', rows: 4 }, { label: '4. What would you decide differently because of it?', placeholder: '...', rows: 4 }, { label: '5. Keep, change, or drop? Until when?', placeholder: '...', rows: 4 }],
    checklist: ['It isn\'t about one person', 'It has a partner', 'It has an expiry date'],
    model: `<p><b>Number:</b> loans per month. For the town, which gives us money.</p>
<p><b>Tricks:</b> lend a set of drills as 12 loans. Lend only for a week. Karl borrows things on the last day of the month (he offered to).</p>
<p><b>Partner:</b> how many different people came?</p>
<p><b>Decide:</b> whether we also open on Wednesdays.</p>
<p><b>Change:</b> report both. Until the end of the year.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

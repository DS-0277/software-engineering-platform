window.LESSONS.push({
  id: 'where-agile-came-from',
  title: 'Where agile came from',
  summary: 'The problem it answered, and the Agile Manifesto.',
  sections: [
    {
      heading: 'Two years, and then the wrong thing',
      html: `
<p>In the 1990s, many software projects ran like the building of a bridge. A year for the requirements, a year for the programming, half a year for the tests. In the end came a program that did exactly what had been written down two years before. Only that nobody needed it any more.</p>
<p>The people weren't bad planners. They had a problem that bridges don't have: <b>customers only know what they need when they see it.</b> And with software, changing something late costs much less than with concrete, if you've prepared for it.</p>
`
    },
    {
      heading: 'A weekend in the snow',
      html: `
<p>In February 2001, 17 people met in a ski resort in Utah. Each of them had their own light way of working, with names such as Scrum and Extreme Programming. They looked for what they had in common and wrote down one page: the <b>Manifesto for Agile Software Development</b>. It contains four values and twelve principles.</p>
<p>> We have come to value: > <b>Individuals and interactions</b> over processes and tools > <b>Working software</b> over comprehensive documentation > <b>Customer collaboration</b> over contract negotiation > <b>Responding to change</b> over following a plan > > That is, while there is value in the items on the right, we value the items on the left more.</p>
<p>The last sentence is the one that's most often left out. It doesn't say "no plan". It says what counts when both collide.</p>
`
    },
    {
      heading: 'Agile isn\'t a method',
      html: `
<p><b>Agile</b> is an attitude: short loops, real results, listening, adjusting. <b>Scrum</b> (Chapter 15) and <b>Kanban</b> (Chapter 17) are ways of putting it into practice. You can hold all the meetings of Scrum and not be agile. And you can be very agile without a single sticky note.</p>
<p>The question isn't "Are we agile?" but: <b>"How long does it take until we find out that we're wrong?"</b></p>
`,
      tip: 'Read the original at <a href="https://agilemanifesto.org" target="_blank" rel="noopener">agilemanifesto.org</a>. It takes five minutes, and afterwards you know more than many who talk about it.'
    }
  ],
  exercises: [
    {
      id: 'where-agile-came-from-1',
      title: 'Left or right?',
      instructions: `<p>Which side of the manifesto do these belong to? Both have value. What counts more when they collide?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Counts more', 'Has value too'],
      items: [
      { text: 'Mina walks over to Ida and asks', bucket: 'Counts more', why: '' },
      { text: 'Customers use the plant list on a tablet', bucket: 'Counts more', why: '' },
      { text: 'After the test we change the order of the plans', bucket: 'Counts more', why: '' },
      { text: 'The form for change requests', bucket: 'Has value too', why: '' },
      { text: 'A manual of 80 pages', bucket: 'Has value too', why: '' },
      { text: 'Paragraph 9 of the contract', bucket: 'Has value too', why: '' }
    ]
    },
    {
      id: 'where-agile-came-from-2',
      title: 'Collision',
      instructions: `<p>The plan for this week says "messages". On Monday, three customers couldn't read the prices. What's the most agile answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We don\'t make plans any more."', why: 'That isn\'t in the manifesto.' },
      { text: '"Everything at once."', why: 'Then neither gets finished.' },
      { text: '"The plan stands. Prices are on in May."', why: 'Following a plan over responding to change.' },
      { text: '"Let\'s look at that with one of them today. Then we decide what\'s more important this week."', why: 'Talk, look at the real thing, decide anew. There\'s still a plan, only a better one.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What does the Agile Manifesto say about plans?', options: ['Plans are forbidden', 'Plans have value, but responding to change counts more', 'Plans must be shorter than a page', 'Only the customer may plan'], answer: 1, explain: 'The last sentence of the values is important.' },
    { q: 'What\'s agile first of all?', options: ['A piece of software', 'A daily meeting', 'An attitude: short loops, real results, adjusting', 'Another word for Scrum'], answer: 2, explain: 'Scrum and Kanban are ways of putting it into practice.' },
    { q: 'Why did long planning phases work badly for much software?', options: ['Programmers can\'t plan', 'What people need often shows only when they see something, and by then everything was built', 'Because computers were too slow', 'Because of the contracts'], answer: 1, explain: 'With a bridge, you know beforehand what it\'s for.' }
  ],
  project:
  {
    id: 'where-agile-came-from-p',
    title: 'Your page',
    instructions: `<p>What did <i>you</i> learn from projects in which something changed on the way?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A time when the result was right according to the plan, but nobody needed it', placeholder: '...', rows: 4 }, { label: '2. How long did it take until somebody noticed? How could you have noticed sooner?', placeholder: '...', rows: 4 }, { label: '3. Your own three sentences: "We value ... more than ..."', placeholder: '...', rows: 4 }, { label: '4. What on the right-hand side still matters to you?', placeholder: '...', rows: 4 }],
    checklist: ['The example is real', 'My sentences help with a decision (they aren\'t just nice)', 'I have said what the right-hand side is good for'],
    model: `<p><b>Example:</b> I built a shelf for my grandmother, as drawn, 1.80 m high. She is 1.52 m tall. Noticed after two weekends. Sooner: a strip of paint on the wall at each height, and she reaches for it.</p>
<p><b>My sentences:</b> I value <i>trying it out with the person</i> more than <i>a beautiful drawing</i>. I value <i>one shelf that's used</i> more than <i>three that are planned</i>. I value <i>asking</i> more than <i>being right</i>.</p>
<p><b>Right-hand side:</b> The drawing was good all the same. Without it, the holes wouldn't have been straight.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

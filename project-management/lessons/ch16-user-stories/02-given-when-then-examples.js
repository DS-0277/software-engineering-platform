window.LESSONS.push({
  id: 'given-when-then-examples',
  title: 'Acceptance criteria',
  summary: 'Examples that everybody understands in the same way.',
  sections: [
    {
      heading: 'When is it right?',
      html: `
<p><b>Acceptance criteria</b> say what has to be true so that <i>this</i> story counts as fulfilled. You write them <b>together, before</b> building starts, and three points of view help: the one who wants it, the one who builds it, the one who tests it. This is called <b>Three Amigos</b>.</p>
<p>Bad: "The message comes quickly." Good: "It arrives within one minute of Ida pressing 'ready'."</p>
`
    },
    {
      heading: 'Examples instead of rules',
      html: `
<p>You notice whether you mean the same thing when you talk about examples. A common form is <b>Given, When, Then</b>:</p>
<p>> <b>Given</b> Mrs Dahl has ordered a fern and the shop closes at 18:00, > <b>when</b> Ida marks the order "ready" at 17:55, > <b>then</b> she gets the message: "Your fern is ready. We're open until 18:00, and tomorrow from 9:00."</p>
<p>And suddenly somebody asks: "What if she presses at 18:05?" It's exactly this question that you want to have <i>now</i> and not in May.</p>
<p>Always look for three kinds: the <b>normal case</b>, the <b>edge</b> (just before closing, exactly 0 left), and <b>what goes wrong</b> (no network, wrong number).</p>
`
    },
    {
      heading: 'How many?',
      html: `
<p>Three to six usually. If you need twelve, then there are probably three stories hidden in it. And leave out what applies to everything anyway: "tested" and "works on the old tablet" are in the Definition of Done (Lesson 15.8).</p>
<p>Criteria say <b>what</b> can be seen, not <b>how</b> it's built. "A green button at the top right" ties hands. "You find it without searching" leaves room.</p>
`,
      tip: 'Say the examples out loud in the meeting before you write them down. Whoever says "No, no, not like that!" has just saved you a day.'
    }
  ],
  exercises: [
    {
      id: 'given-when-then-examples-1',
      title: 'Good or not good enough?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Not good enough'],
      items: [
      { text: 'The message arrives within one minute', bucket: 'Good', why: '' },
      { text: 'Without a network, the last list remains visible, with the time it was loaded', bucket: 'Good', why: '' },
      { text: 'If there are 0 left, you can\'t order the plant', bucket: 'Good', why: '' },
      { text: 'It\'s user-friendly', bucket: 'Not good enough', why: '' },
      { text: 'It\'s fast', bucket: 'Not good enough', why: '' },
      { text: 'All mistakes are dealt with', bucket: 'Not good enough', why: '' }
    ]
    },
    {
      id: 'given-when-then-examples-2',
      title: 'The twelfth criterion',
      instructions: `<p>The story "Choose the pot size" now has twelve criteria, among them colours, sold-out sizes and discounts. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Allow more time.', why: 'And learn about it later.' },
      { text: 'Be proud of being so thorough.', why: 'It\'ll be ready in five weeks.' },
      { text: 'Look for where it can be split: first choose, then sold out, then discount.', why: 'Many criteria are a sign that there are several stories in it.' },
      { text: 'Delete the last six.', why: 'At random?' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'When do you write acceptance criteria?', options: ['After building', 'Before building, together', 'At the review', 'Only when there\'s a quarrel'], answer: 1, explain: 'They bring up the questions as long as they\'re still cheap.' },
    { q: 'Given, when, then: what is "given"?', options: ['The solution', 'The starting situation', 'The result', 'The person who\'s responsible'], answer: 1, explain: 'Situation, action, visible result.' },
    { q: 'A story has twelve criteria. What does this usually mean?', options: ['It\'s very well thought through', 'There are several stories in it', 'The team is slow', 'It\'s a bug'], answer: 1, explain: 'Split it.' }
  ],
  project:
  {
    id: 'given-when-then-examples-p',
    title: 'Examples for everyday life',
    instructions: `<p>Take something that you're asking somebody to do (cleaning the kitchen, a present, a report).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The normal case as given, when, then', placeholder: '...', rows: 4 }, { label: '2. The edge', placeholder: '...', rows: 4 }, { label: '3. What can go wrong', placeholder: '...', rows: 4 }, { label: '4. Which question came up only when you wrote it?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else could check it', 'No "nice", "fast" or "clean" without an example', 'I found at least one question'],
    model: `<p><b>Cleaning the kitchen after dinner.</b></p>
<p><b>Given</b> we've eaten, <b>when</b> you say "finished", <b>then</b> the table is wiped, nothing is in the sink, and the dishwasher is running.</p>
<p><b>Edge:</b> Given the dishwasher is still full of clean dishes, when you want to put yours in, then it gets emptied first.</p>
<p><b>Goes wrong:</b> Given there are no more tablets, then you wash by hand <i>and</i> write it on the list.</p>
<p><b>Question:</b> Does the pan belong in the dishwasher? (No! We had never talked about it.)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

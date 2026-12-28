window.LESSONS.push({
  id: 'concept-questions',
  title: 'Concept questions',
  summary: 'Short, clear answers.',
  sections: [
    {
      heading: 'Three sentences are enough',
      html: `
<p>"What's the difference between verification and validation?" Many people answer that for four minutes. Good answers have three parts:</p>
<ol><li><b>The thing itself</b>, in one sentence, in your own words</li><li><b>An example</b> from something you've done</li><li><b>What you do with it</b>, or where it stops being useful</li></ol>
<p>"Verification: are we building it right? Validation: is it the right thing? At the plant clinic, all the tests for the calendar were green, and then we saw that Paul doesn't have a mouse. Since then I've been showing things to people before I polish them."</p>
<p>That's 20 seconds. Then stop. Whoever wants to know more will ask.</p>
`
    },
    {
      heading: 'If you don\'t know something',
      html: `
<p>You will meet a question like that. What helps:</p>
<ul><li><b>Say so:</b> "I haven't worked with that yet." Nobody loses points for it</li><li><b>Say what you'd think of:</b> "From the name, I'd guess it's about ... At ours, we solved it with ..."</li><li><b>Say how you'd find out,</b> specifically, not "I'd google it"</li></ul>
<p>What doesn't help: talking until something right turns up. People on the other side of the table do this every week. They notice.</p>
`,
      tip: 'Learn <b>why</b> something was invented, not only what it is. "CI was invented because merging once a month took a week." If you know the reason, you can work out the definition.'
    }
  ],
  exercises: [
    {
      id: 'concept-questions-1',
      title: '"What do you think of microservices?"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"They\'re good when many teams want to release independently. The price is operation. With four people, I\'d begin with one program in modules."', why: 'A condition, a price, a recommendation.' },
      { text: '"Microservices are an architectural style in which ..."', why: 'Correct. And it answers a different question.' },
      { text: '"Very modern. We should all do that."', why: 'Which problem do they solve? That\'s what was being asked.' },
      { text: '"Nonsense, nobody needs that."', why: 'An opinion without a condition.' }
    ],
      answer: 0
    },
    {
      id: 'concept-questions-2',
      title: 'Good answer or a trap?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Trap'],
      items: [
      { text: '"It depends on two things: how many people, and how long does it have to last?"', bucket: 'Good', why: 'Names what it depends on' },
      { text: '"It depends."', bucket: 'Trap', why: 'On what?' },
      { text: '"I don\'t know that tool. I know a similar one, and there ..."', bucket: 'Good', why: 'Honest, with a bridge' },
      { text: '"We always did it like that"', bucket: 'Trap', why: 'Then why?' },
      { text: '"I was wrong about that. In May, a column was missing, and since then I\'ve ..."', bucket: 'Good', why: 'Learning is an answer' },
      { text: '"My colleagues were unfortunately not very good"', bucket: 'Trap', why: 'You\'ll be a colleague soon as well' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a good answer to a concept question contain?', options: ['As many technical terms as possible', 'The thing in one sentence, an example, and what you do with it', 'The exact definition from the book'], answer: 1, explain: 'Then stop. Whoever wants more will ask.' },
    { q: 'You don\'t know a term. What do you do?', options: ['Say so, name something related, and say how you\'d find out', 'Talk until something\'s right', 'Change the subject'], answer: 0, explain: 'Honest with a bridge beats fluent and empty.' },
    { q: 'Which word do you never say alone?', options: ['"No"', '"Test"', '"It depends"'], answer: 2, explain: 'Always add on what.' }
  ],
  project:
  {
    id: 'concept-questions-p',
    title: 'Ten answers of your own',
    instructions: `<p>Choose five questions from the deck, write down your answers, and say them to somebody.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Question and answer: thing, example, use', placeholder: '...', rows: 4 }, { label: '2. The second one', placeholder: '...', rows: 4 }, { label: '3. The third one', placeholder: '...', rows: 4 }, { label: '4. A question you didn\'t know. What would you have said?', placeholder: '...', rows: 4 }, { label: '5. The question you\'re most afraid of, with an honest answer', placeholder: '...', rows: 4 }],
    checklist: ['Each answer takes less than 40 seconds, measured with a clock', 'Each one has an example that really happened', 'Somebody without technical knowledge understood at least two'],
    model: `<p><b>What's technical debt?</b> Shortcuts that make every later change slower. My fee calculation was in three places. Changing the drill took an evening instead of ten minutes. Now I put it into one place whenever I'm there anyway.</p>
<p><b>Trunk-based or Git Flow?</b> Small changes straight into the main line, every day, if tests are watching. Long branches if you've got to look after several versions. I work alone, so the first.</p>
<p><b>What's a smoke test?</b> Does it start and do the most important thing? Mine's one command: borrow a saw, give it back. Takes four seconds.</p>
<p><b>Didn't know:</b> "What's a saga?" I'd have said: "I don't know the word. If it's about several systems that have to undo something together, then I'd ..."</p>
<p><b>Afraid of:</b> "Why haven't you got a degree?" Because I learned it from a real project. Would you like to see it?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

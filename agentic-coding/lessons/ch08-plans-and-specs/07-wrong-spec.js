window.LESSONS.push({
  id: 'wrong-spec',
  title: 'When the spec is wrong',
  summary: 'Changing it without losing control.',
  sections: [
    {
      heading: 'It will be wrong',
      html: `
<p>No spec survives the first Saturday. Mara notices that people want to cancel. Tomas's scales can only do steps of 50 g. That's not a failure of the spec. The question is only: <b>does the change go through the page, or past it?</b></p>
<p>Past it means: "Just quickly change that in the code." After three such changes, the page describes a different app. The next agent reads it, takes it at its word, and "repairs" your three changes away again.</p>
`
    },
    {
      heading: 'First the page, then the tests, then the code',
      html: `
<ol><li><b>Change the sentence in the spec.</b> With a reason, in the same commit</li><li><b>Change the example</b>, and thereby the test. Now it's red</li><li><b>Have the code changed</b>, until it's green</li><li>Is something affected that had already been finished? Ask: "What else depends on this sentence?"</li></ol>
<p>That takes three minutes longer. And it's the reason why you can still work with it in a month.</p>
`
    }
  ],
  exercises: [
    {
      id: 'wrong-spec-1',
      title: 'Through the page, or directly?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Through the page', 'Directly'],
      items: [
      { text: 'Goods are kept until 13:00 instead of 12:00', bucket: 'Through the page', why: 'A rule that people rely on' },
      { text: 'The text on the button gets a typing error corrected', bucket: 'Directly', why: 'No rule changes' },
      { text: 'An order may have at most 10 pieces', bucket: 'Through the page', why: 'A new limit needs an example on each side' },
      { text: 'The function is renamed, the behaviour stays', bucket: 'Directly', why: 'The page doesn\'t talk about functions' },
      { text: 'Mara may see all the stalls\' orders', bucket: 'Through the page', why: 'Who may see what is always a rule' }
    ]
    }
  ],
  quiz: [
    { q: 'A rule changes. What do you change first?', options: ['The spec, then the test, then the code', 'The code, the rest can follow', 'Nothing, the spec is finished'], answer: 0, explain: 'Otherwise the next session will "repair" your change away.' },
    { q: 'The code and the spec contradict each other. Who\'s right?', options: ['Always the spec, because it was there first and was agreed', 'Always the code', 'Neither automatically. Ask the person who decides'], answer: 2, explain: 'Then correct the wrong one, and add the missing test.' },
    { q: 'Does every change have to go through the page?', options: ['Yes, without exception', 'No, only those that change a rule', 'Only on Mondays'], answer: 1, explain: 'A colour isn\'t a rule.' }
  ],
  project:
  {
    id: 'wrong-spec-p',
    title: 'A change through the page',
    instructions: `<p>Change something in your spec that has turned out to be wrong.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The sentence before, and the sentence now', placeholder: '...', rows: 4 }, { label: '2. The reason', placeholder: '...', rows: 4 }, { label: '3. The example or test that changes', placeholder: '...', rows: 4 }, { label: '4. What else depended on this sentence?', placeholder: '...', rows: 4 }, { label: '5. What did you deliberately not write into the page?', placeholder: '...', rows: 4 }],
    checklist: ['The page, the test and the code are in one commit, or in three that follow each other directly', 'The old sentence is really gone'],
    model: `<p><b>Before:</b> "Everybody can answer until 16:00." <b>Now:</b> "until 14:00 on Sundays".</p>
<p><b>Reason:</b> on Sundays, the rehearsal begins at 15:00.</p>
<p><b>Test:</b> Sunday 14:01 is refused.</p>
<p><b>Depended on it:</b> the text "Too late, please ring Anna", and the reminder in Anna's calendar.</p>
<p><b>Not on the page:</b> the colour of the button.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

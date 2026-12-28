window.LESSONS.push({
  id: 'support-as-truth',
  title: 'Support as a source of truth',
  summary: 'Nobody knows your product as well as the people who can\'t get on with it.',
  sections: [
    {
      heading: 'Forty times the same question',
      html: `
<p>"Where do I see when my visit is?" Hana has answered that 40 times in May, politely and well. For support, those were 40 solved cases. For the product, it's <b>one unsolved problem</b>.</p>
<p>Every message has two jobs:</p>
<ol><li><b>Help this person</b>, now, within the promised time</li><li><b>Ask what the message says about the product</b>, so that the next person doesn't have to write</li></ol>
<p>So write down in one word what it was about. After a month, count.</p>
`
    },
    {
      heading: 'The promised time',
      html: `
<p>In the agreement, there are two different times, and they get mixed up again and again:</p>
<ul><li><b>Response time:</b> when does a person answer? "Within two hours."</li><li><b>Resolution time:</b> when is it solved? Only promise that if you really have it in your hands.</li></ul>
<p>And a rule of its own for hard cases. The person in hospital doesn't get their money back, according to the rule. Hana may still decide: up to $25, without asking anybody. Such a <b>leeway</b> costs little and saves a lot.</p>
`,
      tip: 'Every developer should sit beside Hana for two hours a month. Nothing changes priorities as quickly as a real sigh on the telephone.'
    }
  ],
  exercises: [
    {
      id: 'support-as-truth-1',
      title: 'Omar\'s idea: a chatbot',
      instructions: `<p>"Then Hana wouldn't have to answer anything any more."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Good idea, it\'ll answer the 14 who can\'t find their visit', why: 'It would answer them. They\'d rather find it themselves.' },
      { text: 'First change the three things that cause most of the messages. Then look at what\'s left', why: 'The best answer is the one that nobody needs.' },
      { text: 'Never, bots are bad', why: 'For opening times at midnight, one can be all right, if there\'s a way to a person.' },
      { text: 'Hide the telephone number, then fewer will call', why: 'Then they\'ll write reviews.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: '40 people ask the same question. What\'s that?', options: ['40 solved cases', 'One problem in the product, seen 40 times', 'Bad luck'], answer: 1, explain: 'Answer the people, repair the cause.' },
    { q: 'What does a response time of two hours promise?', options: ['That it\'s solved after two hours', 'That a person answers within two hours', 'That somebody works on it for two hours'], answer: 1, explain: 'The solution is another promise.' },
    { q: 'Why should support have some leeway?', options: ['So that rare, hard cases can be solved quickly and humanely', 'So that rules don\'t count', 'To save tax'], answer: 0, explain: 'It\'s cheaper than any discussion.' }
  ],
  project:
  {
    id: 'support-as-truth-p',
    title: 'Your last twenty messages',
    instructions: `<p>Take the last twenty questions, complaints or sighs about your product. If there are none, ask five people.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. In one word each: what was it about?', placeholder: '...', rows: 4 }, { label: '2. Count: what\'s most common?', placeholder: '...', rows: 4 }, { label: '3. The cause: product, text, or a person who needs help?', placeholder: '...', rows: 4 }, { label: '4. Which one change would save the most messages?', placeholder: '...', rows: 4 }, { label: '5. What may support decide without asking?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve counted, not estimated', 'One change is planned, with a date', 'Somebody told the people who had asked'],
    model: `<p><b>Words:</b> opening times 7, "is the drill there?" 6, fee 3, lost 2, thanks 2.</p>
<p><b>Most common:</b> opening times. They're on the page, but only at the bottom.</p>
<p><b>Cause:</b> text, or rather the place for it.</p>
<p><b>Change:</b> opening times at the very top, 10 minutes. The drill: a small sign "back on Thursday", next week.</p>
<p><b>May decide:</b> Tom may cancel fees up to $5.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'concept-questions',
  title: 'Concept questions',
  summary: 'Clear short answers, from grain to filter context.',
  sections: [
    {
      heading: 'What is really being asked',
      html: `
<p>"What is a left join?" Hardly anybody wants to hear the definition from the manual. They want to know three things: have you <b>used</b> it, do you know <b>where it goes wrong</b>, and can you explain it to somebody who isn't an analyst?</p>
<p>A good answer has three parts and takes less than a minute:</p>
<ol><li><b>The core</b> in one sentence, without jargon.</li><li><b>An example</b> from your own work, with a number.</li><li><b>The trap:</b> what happens if one gets it wrong.</li></ol>
`,
      examples: [
        { caption: 'The same question, two answers', noRun: true, lang: 'text', code: `Weak:    "A LEFT JOIN returns all records from the left table and the matched
          records from the right table."

Strong:  "It keeps all rows of my first table, even without a partner. I used it to
          find 23 customers who had registered but never bought. If you then filter the
          second table in WHERE, you throw exactly those out again."` }
      ]
    },
    {
      heading: 'Cards to practise with',
      html: `
<p>Answer <b>aloud</b> before you turn a card. In your head, every answer sounds complete.</p>
`
    },
    {
      heading: 'When you don\'t know the answer',
      html: `
<p>It will happen. Three sentences that always work:</p>
<ul><li>"I haven't used this so far. I would guess ... because ... Is that right?"</li><li>"I know the idea from another tool: in SQL, it is ..."</li><li>"I'd look that up. What matters to me would be whether ..."</li></ul>
<p>What doesn't work: talking for two minutes in the hope that the right word will be among them.</p>
`,
      tip: 'Prepare three short stories from your own projects: one in which you found a mistake, one in which you were wrong, and one in which something was decided because of your work. They answer half of all interview questions.'
    }
  ],
  exercises: [
    {
      id: 'concept-questions-1',
      title: 'Strong or weak?',
      instructions: `<p>Which of these answers would convince you?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Strong', 'Weak'],
      items: [
      { text: '"The median is the middle value. With delivery times, I take it because a single parcel lost for 40 days pulls the average up."', bucket: 'Strong', why: 'Core, example, reason.' },
      { text: '"I don\'t know. I\'d first look at whether the number of rows changes after the join."', bucket: 'Strong', why: 'Honest, and it shows a way.' },
      { text: '"A measure is calculated anew for each cell. That is why the total row isn\'t the sum of the rows above it."', bucket: 'Strong', why: 'The core and the usual trap.' },
      { text: '"It depends."', bucket: 'Weak', why: 'It does. On what?' },
      { text: '"I am a perfectionist and very proficient in all common tools."', bucket: 'Weak', why: 'Nobody can check that, and nobody has asked.' },
      { text: '"p < 0.05 means that the hypothesis is 95% certain."', bucket: 'Weak', why: 'Said quickly, and wrong.' }
    ]
    },
    {
      id: 'concept-questions-2',
      title: '"Explain filter context to me"',
      instructions: `<p>The person asking is the head of sales, not a technician. Which beginning is best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Imagine a cube with several dimensions"', why: 'Now there are two things to explain.' },
      { text: '"CALCULATE modifies the filter context in which an expression is evaluated"', why: 'Correct, and she stops listening.' },
      { text: '"Each cell in a report asks its own question: this shop, this month. The same formula gives a different answer in each cell because the question is a different one"', why: 'Now one example, and she has got it.' },
      { text: '"That\'s a complicated thing in Power BI"', why: 'Then explain it simply. That was the question.' }
    ],
      answer: 2,
      explain: 'The language of the listener, not that of the manual.'
    }
  ],
  quiz: [
    { q: 'You\'re asked for a definition. What makes the answer strong?', options: ['As many technical terms as possible', 'The core in a sentence, an example of your own, and the trap', 'The exact wording of the manual', 'A long introduction'], answer: 1, explain: 'This shows that you have used it.' },
    { q: 'You don\'t know the answer. What do you say?', options: ['Something related, for as long as possible', 'That you don\'t know, what you\'d guess, and how you\'d find out', '"That isn\'t important in practice"', 'Nothing'], answer: 1, explain: 'Everyone who asks has gaps, too. They want to see how you deal with yours.' },
    { q: 'Why practise answers aloud?', options: ['To speak louder', 'Because gaps only show when you have to finish the sentence', 'Because of the pronunciation only', 'It is a tradition'], answer: 1, explain: 'In your head, "and so on" passes for an answer.' }
  ],
  project:
  {
    id: 'concept-questions-p',
    title: 'Your three stories',
    instructions: `<p>Write down three short stories from this course or from your own life. Six sentences at most for each.</p>`,
    kind: 'decision',
    prompts: [{ label: 'A mistake that I found', placeholder: 'What did I notice, how did I look for it, what was it?', rows: 4 }, { label: 'Something in which I was wrong', placeholder: 'How did I notice, and what do I do differently since?', rows: 4 }, { label: 'A decision that came from my work', placeholder: 'Question, answer, what happened', rows: 4 }],
    checklist: ['Each story has a number', 'You can tell each one in under a minute', 'In the second one, the mistake is real and not a hidden compliment', 'It says "I" where you did it, and "we" where it was the team'],
    model: `<p><b>A mistake that I found.</b> In a project with sales data, a monthly target had grown sevenfold. I compared the rows before and after the join and saw that each target stood once per order. I first added up the sales per month and joined afterwards. Since then, I count rows after each join.</p>
<p><b>Where I was wrong.</b> I reported a rise in customers of 12%. A colleague asked about the period: I had compared a finished month with an unfinished one. It really was 3%. Now the period stands below every number.</p>
<p><b>A decision.</b> The question was whether a shop does badly. The weekly numbers showed that the drop began and ended with roadworks. The owner kept the shop as it was, and wrote to the customers who had stayed away.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

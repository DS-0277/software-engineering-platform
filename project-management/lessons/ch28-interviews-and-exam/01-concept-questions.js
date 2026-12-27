window.LESSONS.push({
  id: 'concept-questions',
  title: 'Concept questions',
  summary: 'Short, clear answers.',
  sections: [
    {
      heading: 'What they really want to know',
      html: `
<p>"What's the critical path?" Whoever asks that doesn't want a definition from a book. They want to hear whether you've <b>understood</b> it and can explain it to a client.</p>
<p>A good answer has three parts and takes under a minute:</p>
<ol><li><b>One sentence</b> in simple words. <i>"The longest chain of tasks that depend on one another. It decides how long the project takes."</i></li><li><b>An example.</b> <i>"With a café it was frame, floor, kitchen. When the frame took two days longer, so did everything."</i></li><li><b>What you do with it.</b> <i>"So I look at these tasks every day, and at the others once a week."</i></li></ol>
<p>And if you don't know something: <i>"I haven't worked with that yet. I understand it as ... Is that right?"</i> That's a better answer than three minutes of fog.</p>
`
    },
    {
      heading: 'Pairs that are often confused',
      html: `
<p>Interviewers like asking about differences, because that shows whether somebody's only learned words:</p>
<div class="tbl"><table><tr><th>Pair</th><th>In one sentence</th></tr><tr><td>Risk / issue</td><td>May happen / has already happened</td></tr><tr><td>Contingency / management reserve</td><td>For known risks, belongs to the project / for the unknown, belongs to the sponsor</td></tr><tr><td>Accuracy / precision</td><td>Close to the truth / many decimal places</td></tr><tr><td>Quality assurance / quality control</td><td>Improving the process / checking the result</td></tr><tr><td>Velocity / throughput</td><td>Points per sprint / finished pieces per week</td></tr><tr><td>Sprint review / retrospective</td><td>Looks at the product / looks at the way of working</td></tr><tr><td>Total float / free float</td><td>Without delaying the end / without delaying the next task</td></tr><tr><td>Output / outcome</td><td>What was made / what changed because of it</td></tr></table></div>
`,
      tip: 'Practise aloud. In your head, every answer\'s good. The first time you hear yourself, you\'ll notice that you\'ve no idea how the sentence ends.'
    }
  ],
  exercises: [
    {
      id: 'concept-questions-1',
      title: '"Do you prefer agile or waterfall?"',
      instructions: `<p>Which answer convinces?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Agile, of course, waterfall\'s out of date."', why: 'The company perhaps builds bridges.' },
      { text: '"Both have advantages and disadvantages."', why: 'True for everything. And says nothing.' },
      { text: '"It depends on how much we know beforehand, and how expensive changes are later. With the café, I planned the building part and developed the app in sprints. What are your projects like?"', why: 'A criterion, an example, a question.' },
      { text: '"Whatever you want."', why: 'Then why should they hire you?' }
    ],
      answer: 2
    },
    {
      id: 'concept-questions-2',
      title: 'Which part of the answer is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One sentence', 'Example', 'What I do with it'],
      items: [
      { text: '"Scope creep is when more and more gets added without time and money growing with it."', bucket: 'One sentence', why: '' },
      { text: '"Velocity is how many points a team finishes per sprint."', bucket: 'One sentence', why: '' },
      { text: '"With us, it was eleven small wishes, together three weeks."', bucket: 'Example', why: '' },
      { text: '"In sprint 3 it was only 9, because Noor was ill."', bucket: 'Example', why: '' },
      { text: '"So each wish gets a price, and the sponsor decides."', bucket: 'What I do with it', why: '' },
      { text: '"I use the last six for a range, never for comparing teams."', bucket: 'What I do with it', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a good answer to a concept question consist of?', options: ['The exact definition from the PMBOK Guide', 'A simple sentence, an example, and what you do with it', 'As many technical terms as possible', 'A counter-question'], answer: 1, explain: 'That way they hear that you\'ve understood it.' },
    { q: 'You don\'t know a term. What do you say?', options: ['Something that sounds similar', 'Nothing', '"I haven\'t worked with that yet. I understand it as ... Is that right?"', '"That\'s not important"'], answer: 2, explain: 'Honest, and it shows that you think.' },
    { q: 'What\'s the difference between output and outcome?', options: ['There isn\'t one', 'Output is agile, outcome is predictive', 'Output is what was made, outcome is what changed because of it', 'Outcome is the cost'], answer: 2, explain: '30 seats, against customers who stay longer.' }
  ],
  project:
  {
    id: 'concept-questions-p',
    title: 'Your ten answers',
    instructions: `<p>Choose the three questions from the deck that you found hardest.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Question and answer: one sentence, example, what you do with it', placeholder: '...', rows: 4 }, { label: '2. Question and answer', placeholder: '...', rows: 4 }, { label: '3. Question and answer', placeholder: '...', rows: 4 }, { label: '4. Which question do you hope nobody asks? What do you say if they do?', placeholder: '...', rows: 4 }],
    checklist: ['I said every answer aloud, under a minute', 'Every example is really from me', 'I\'ve got an honest sentence for "I don\'t know"'],
    model: `<p><b>What's earned value?</b> It shows whether you're getting as much work for your money as planned. In our club I compared: 60% of the money for the party had been spent, 40% of the jobs were done. So I look at what's finished first, and only then at the account.</p>
<p><b>What's Little's law?</b> The more you do at once, the longer each thing takes. I had nine things on the go at home. Since I've allowed three, they get finished.</p>
<p><b>Difference between risk and issue?</b> The risk of rain, against rain. For the first I've a tent on hold, for the second I put it up.</p>
<p><b>I hope nobody asks:</b> SAFe. "I know the idea: several teams plan together every 8 to 12 weeks. I haven't worked in it. How do you do it here?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

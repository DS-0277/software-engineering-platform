window.LESSONS.push({
  id: 'your-own-product',
  title: 'Your own product',
  summary: 'Your idea, with a real tool, using a checklist.',
  sections: [
    {
      heading: 'Now without practice agents',
      html: `
<p>In this last capstone, there's no simulation. You take <b>your</b> idea, a <b>real</b> tool and your <b>real</b> computer. What you've been filling in at the end of the lessons is now worth its weight in gold: your page of ideas (23.1), your frame (23.3), your map of trust (26.3).</p>
<p><b>How big?</b> So small that somebody can use it in <b>two weeks</b>. A list of keys for the choir, not "the platform for clubs".</p>
<p><b>For whom?</b> For at least one person who isn't you. That changes everything.</p>
`
    },
    {
      heading: 'Fourteen days',
      html: `
<div class="tbl"><table><tr><th>Days</th><th>What</th><th>It's finished when</th></tr><tr><td>1</td><td>Talk to the person. One page</td><td>they nod</td></tr><tr><td>2</td><td>Skeleton, frame, online</td><td>a stranger could start it</td></tr><tr><td>3 to 5</td><td>First thin slice</td><td>the person has done it once by themself</td></tr><tr><td>6 to 9</td><td>Two or three more, one after the other</td><td>each one's been read by you</td></tr><tr><td>10</td><td>A pass with a phone, in bad light</td><td>five sentences have been improved</td></tr><tr><td>11</td><td>Look for holes: who may do what?</td><td>three abuse tests</td></tr><tr><td>12</td><td>Launch list</td><td>way back tried out</td></tr><tr><td>13</td><td>Launch</td><td>somebody uses it, without you</td></tr><tr><td>14</td><td>Look back</td><td>three sentences and a date</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'your-own-product-1',
      title: 'The contract with yourself',
      instructions: `<p>Before you begin: write it down. Two weeks from now, you'll be glad.</p>`,
      kind: 'doc',
      title: 'My product, first page',
facts: '<b>Advice</b><ul><li>Take the problem of a person whom you can call</li><li>The first version fits into 60 words</li><li>Name what you\'ll check <i>yourself</i>, whatever the agent says</li><li>Decide now what you\'ll do if it takes longer</li></ul>',
parts: [
  { id: 'who', label: 'For whom, and what bothers this person?', rows: 2, need: [[{ min: 8 }, 'At least one whole sentence']] },
  { id: 'v1', label: 'The first version', rows: 3, need: [[{ min: 10 }, 'What it can do'], [{ max: 60 }, 'At most 60 words']] },
  { id: 'not', label: 'What it isn\'t', rows: 2, need: [[['no ', 'not', 'without'], 'At least one thing you\'re leaving out']] },
  { id: 'self', label: 'What I check myself, always', rows: 2, need: [[['read', 'look', 'try', 'check', 'test'], 'What you do']] },
  { id: 'date', label: 'On which day will this person use it, and what if it isn\'t finished?', rows: 2, need: [[{ number: true }, 'A date'], [['leave out', 'smaller', 'less', 'without', 'cut', 'drop'], 'What you\'ll cut']] }],
      solution: `who: The caretaker never knows who has which key, and phones around every week.
v1: A page with all nine keys: who has it, since when. One button to pass it on to somebody else. It works on an old phone.
not: No accounts, no reminders, no history over years.
self: I read every line that touches names, and I try it out on the caretaker's own phone.
date: On 24 January. If it isn't finished, I leave out the date column and it stays smaller.`
    }
  ],
  quiz: [
    { q: 'How big should your first own product be?', options: ['As big as possible, agents are fast', 'So small that somebody uses it within two weeks', 'As big as Market Day'], answer: 1, explain: 'Fast building doesn\'t make deciding any faster.' },
    { q: 'Why for somebody else and not just for you?', options: ['Somebody else does things that you\'d never have thought of', 'Because it\'s nicer', 'Because of the money: only strangers pay for something like this'], answer: 0, explain: 'The first sentence of a real person changes the plan.' },
    { q: 'When do you fill in the workbook?', options: ['At the very end, from memory', 'Never', 'Along the way, while you still know why'], answer: 2, explain: 'After two weeks, you\'ll only remember that it was difficult.' }
  ],
  project:
  {
    id: 'your-own-product-p',
    title: 'The workbook',
    instructions: `<p>Fill it in along the way, not at the end. It's the best page of your portfolio (Lesson 28.3).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The person\'s first sentence when they saw it', placeholder: '...', rows: 4 }, { label: '2. Your best brief, word for word, and what came out of it', placeholder: '...', rows: 4 }, { label: '3. The worst thing the agent built, and how you noticed', placeholder: '...', rows: 4 }, { label: '4. What did you decide against the agent\'s advice? Were you right?', placeholder: '...', rows: 4 }, { label: '5. Time and costs, honestly. How much of it was reading?', placeholder: '...', rows: 4 }, { label: '6. The state of the frame at the end: which lines, locks and tests were added, and because of what?', placeholder: '...', rows: 4 }, { label: '7. Is the person still using it after a month?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody other than me has used it', 'I can explain every line that I merged', 'The way back has been tried out', 'It\'s online, or on the computer of the person it\'s for'],
    model: `<p><b>First sentence:</b> "Oh. It's just one page?" (Meant as praise.)</p>
<p><b>Best brief:</b> "Pass on a key: whoever has it presses the button and chooses a name from the list. If somebody else has passed it on in the meantime, say so instead of overwriting it. Show me a test for that first." It was right the first time.</p>
<p><b>Worst thing:</b> it had made all the names public, without signing in. Noticed on day 11, with the question "What does a stranger see?".</p>
<p><b>Against the advice:</b> no framework. I was right, I think. The page has 140 lines.</p>
<p><b>Time:</b> 19 hours, $11 on top of the plan. About 8 hours of it reading.</p>
<p><b>Frame:</b> 9 lines, 2 locks, 23 tests. The line about names because of day 11.</p>
<p><b>After a month:</b> yes. And the fire brigade has asked whether they could have it as well.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

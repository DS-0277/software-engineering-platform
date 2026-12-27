window.LESSONS.push({
  id: 'artifacts-and-done',
  title: 'Backlogs, increment and done',
  summary: 'Artifacts and their commitments.',
  sections: [
    {
      heading: 'Three artifacts, three commitments',
      html: `
<div class="tbl"><table><tr><th>Artifact</th><th>What it is</th><th>Commitment</th><th>Question that it answers</th></tr><tr><td><b>Product Backlog</b></td><td>Everything that could make the product better, in <i>one</i> order</td><td><b>Product Goal</b></td><td>Where are we going?</td></tr><tr><td><b>Sprint Backlog</b></td><td>The goal, the chosen items, the plan for this sprint</td><td><b>Sprint Goal</b></td><td>What's this sprint for?</td></tr><tr><td><b>Increment</b></td><td>What is finished and can be used, on top of everything before</td><td><b>Definition of Done</b></td><td>What does "finished" mean?</td></tr></table></div>
<p>The <b>Product Backlog</b> never ends, as long as the product lives. At the top the items are small and clear, at the bottom large and vague. The <b>Product Goal</b> gives it a direction: "By summer, half of all orders on Mill Lane come through the app." One after the other, never two at the same time.</p>
`
    },
    {
      heading: 'Definition of Done',
      html: `
<p>"Finished" has a hundred meanings. For Mina: programmed. For Noor: tested. For Ida: usable in the shop. So the team writes down <b>once</b> what has to be true of <b>every</b> item:</p>
<ul><li>Works on the old tablet</li><li>Tested by somebody other than the person who built it</li><li>Texts read by Ida</li><li>Live on the test tablet in the shop</li><li>No known serious mistake</li></ul>
<p>If an item doesn't meet it, it's not part of the increment. It isn't shown and doesn't count, not even for 90%.</p>
<p>The difference from the <b>acceptance criteria</b> (Lesson 5.5): those belong to <i>one</i> item ("Pot size can be chosen"). The Definition of Done applies to <i>all</i>.</p>
`
    },
    {
      heading: 'Technical debt',
      html: `
<p>If you save on "Done", you borrow time. It's called <b>technical debt</b>, and the interest comes every sprint: things get slower because everything built in a hurry gets in the way. A loan can be sensible (the festival is on Saturday). But write it down as a card, and pay it back. If nobody can say how large it is, it's already too large.</p>
`,
      tip: 'If your definition is so strict that nothing gets finished, then don\'t lower the bar in secret. Write down two lists: "Done today" and "This is where we want to be in autumn".'
    }
  ],
  exercises: [
    {
      id: 'artifacts-and-done-1',
      title: 'Which one is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Definition of Done (for all)', 'Acceptance criteria (for this one)'],
      items: [
      { text: 'Tested by a second person', bucket: 'Definition of Done (for all)', why: '' },
      { text: 'Works on the old tablet', bucket: 'Definition of Done (for all)', why: '' },
      { text: 'Texts were read by somebody else', bucket: 'Definition of Done (for all)', why: '' },
      { text: 'Pot size can be chosen from S, M and L', bucket: 'Acceptance criteria (for this one)', why: '' },
      { text: 'The message comes within one minute', bucket: 'Acceptance criteria (for this one)', why: '' },
      { text: 'You can cancel up to two hours before', bucket: 'Acceptance criteria (for this one)', why: '' }
    ]
    },
    {
      id: 'artifacts-and-done-2',
      title: '"Only the test is missing"',
      instructions: `<p>Sprint end. Lee: "The message is finished, only the test is missing. Does that count?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Half the points."', why: 'Half finished is no use to anybody in the shop.' },
      { text: '"Test it quickly in five minutes."', why: 'Then it\'s a test that nobody should rely on.' },
      { text: '"Yes, it\'s as good as finished."', why: 'The test is exactly the part that brings surprises.' },
      { text: '"Not yet. It\'ll be the first thing next sprint. What can we do so that the test doesn\'t come last?"', why: 'Strict about the word, friendly about the person, and a question for the retro.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Which commitment belongs to the Product Backlog?', options: ['The Sprint Goal', 'The Definition of Done', 'The Product Goal', 'The velocity'], answer: 2, explain: 'It gives the list a direction.' },
    { q: 'What\'s the difference between the Definition of Done and acceptance criteria?', options: ['There is none', 'The definition applies to every item, the criteria to a single one', 'The criteria are written by the Scrum Master', 'The definition changes with every item'], answer: 1, explain: 'Together they say when something\'s finished.' },
    { q: 'An item is programmed but not tested. Your definition demands a test. What do you do?', options: ['Show it in the review', 'Count half of it', 'It doesn\'t belong to the increment and goes on in the next sprint', 'Delete the test from the definition'], answer: 2, explain: 'Finished or not finished. There\'s nothing in between.' }
  ],
  project:
  {
    id: 'artifacts-and-done-p',
    title: 'Your definition of done',
    instructions: `<p>For a kind of work that you do again and again (blog post, meal, room, report):</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four to six points that apply to every single one', placeholder: '...', rows: 4 }, { label: '2. Which of them are often left out when time is short? What happens then?', placeholder: '...', rows: 4 }, { label: '3. A debt that you\'re carrying around at the moment, and its interest', placeholder: '...', rows: 4 }, { label: '4. When do you pay it back?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else could check it', 'It applies to all, not only to one', 'I\'d stick to it on a stressful day as well'],
    model: `<p><b>Invoices:</b> right address, right amount (calculated a second time), date of payment, sent, <i>copy filed</i>, entered in the list.</p>
<p><b>Often left out:</b> filing the copy. Then in March I look for four hours.</p>
<p><b>Debt:</b> 23 receipts in a shoe box. Interest: each time I look for something, ten minutes.</p>
<p><b>Payback:</b> Thursday evening, 90 minutes, with music. After that: file it straight away, or it isn't "sent".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'one-page-spec',
  title: 'A one-page spec',
  summary: 'Rules, edges, examples, limits, and when it\'s finished.',
  sections: [
    {
      heading: 'Longer than a brief, shorter than a book',
      html: `
<p>For a feature with several rules, a brief in the chat is too short-lived. Then write a <b>spec</b>: one page, in a file, in Git. It survives every <code>/clear</code>, and it's the yardstick for the review.</p>
<div class="tbl"><table><tr><th>Part</th><th>Question</th></tr><tr><td>What and for whom</td><td>One or two sentences</td></tr><tr><td>Rules</td><td>What always holds?</td></tr><tr><td>Edges</td><td>What happens in the odd cases?</td></tr><tr><td>Examples</td><td>With real values. The most important part</td></tr><tr><td>Not included</td><td>What we deliberately leave out</td></tr><tr><td>Finished when</td><td>How do we both notice it?</td></tr></table></div>
<p>What does <b>not</b> belong in it: how the code is to be structured. Unless there's a reason, and then it's written next to it.</p>
`,
      tip: 'The best way to get there is the interview from Lesson 5.6: let the agent ask, and in the end write the page. Then you cross out, and never the other way round.'
    }
  ],
  exercises: [
    {
      id: 'one-page-spec-1',
      title: 'The page for pre-ordering',
      instructions: `<p>Write the spec for pre-ordering at Market Day. You know the facts, now they have to go into the right places.</p>`,
      kind: 'doc',
      title: 'docs/pre-ordering.md',
facts: '<b>From talks with Mara and Abel</b><ul><li>Customers order at home and pick up on Saturday between 8 and 12</li><li>Orders close on Friday, 18:00. Exactly 18:00 still counts</li><li>Abel bakes 40 rye loaves. If somebody orders more than are left, they\'re told how many there still are</li><li>Payment is at the stall. No online payment this year</li><li>Whoever doesn\'t pick up by 12: the goods are sold</li></ul>',
parts: [
  { id: 'what', label: 'What and for whom', rows: 2, need: [[['customer'], 'For whom'], [['saturday', 'pick up'], 'What they get from it'], [{ max: 40 }, 'At most 40 words']] },
  { id: 'rules', label: 'Rules', rows: 3, need: [[['18:00', 'friday'], 'Closing time'], [['12'], 'Until when goods are kept'], [['stall'], 'Where people pay']] },
  { id: 'edge', label: 'Edges', rows: 3, need: [[['exactly', 'sharp', '18:00'], 'At exactly the limit'], [['left', 'more than', 'too many'], 'Too much is ordered']] },
  { id: 'ex', label: 'Examples', hint: 'At least two, with numbers', rows: 3, need: [[{ number: true }, 'Real numbers'], [function (t) { return (t.match(/\d+/g) || []).length >= 4; }, 'At least two examples']] },
  { id: 'not', label: 'Not included', rows: 1, need: [[['online', 'payment', 'pay'], 'What we leave out this year']] },
  { id: 'done', label: 'Finished when', rows: 2, need: [[['test', 'green', 'can order', 'tries', 'check'], 'How we both notice it']] }],
check: ['Nowhere does it say how the code should be structured', 'Mara would understand every sentence'],
      solution: `what: Customers order goods at home and pick them up at the market on Saturday between 8 and 12.
rules: Orders close on Friday at 18:00. Goods are kept until 12:00 on Saturday, then they're sold. People pay at the stall.
edge: An order at exactly 18:00 still counts. Whoever orders more than are left is told how many there still are.
ex: 40 loaves, 38 ordered: an order for 3 is refused with "2 left". An order at Friday 18:01 is refused.
not: Online payment.
done: Each example is a test and green, and Mara can order two loaves on her own phone.`
    }
  ],
  quiz: [
    { q: 'What\'s the most important part of a spec for an agent?', options: ['The introduction', 'Examples with real values', 'The structure of the classes'], answer: 1, explain: 'They leave the least room for misunderstandings, and become tests.' },
    { q: 'Why does "Not included" belong on the page?', options: ['So that nobody builds it out of eagerness, and nobody expects it', 'So that the page looks complete, and Mara sees how much you\'ve thought of', 'For the lawyers'], answer: 0, explain: 'Agents like to add things. Here it says no.' },
    { q: 'Where should the spec be kept?', options: ['In the chat, because that\'s where the agent reads it', 'In your head', 'In a file in the project, under version control'], answer: 2, explain: 'Then it survives the session and changes together with the code.' }
  ],
  project:
  {
    id: 'one-page-spec-p',
    title: 'A page of your own',
    instructions: `<p>Write a one-page spec for a feature that you want to build.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What and for whom', placeholder: '...', rows: 4 }, { label: '2. Rules', placeholder: '...', rows: 4 }, { label: '3. Edges: at the limit, too much, nothing, twice', placeholder: '...', rows: 4 }, { label: '4. Examples with real values', placeholder: '...', rows: 4 }, { label: '5. Not included', placeholder: '...', rows: 4 }, { label: '6. Finished when', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'Somebody without a technical background has understood it'],
    model: `<p><b>What:</b> choir members see who is coming to the next rehearsal, so that Anna can plan.</p>
<p><b>Rules:</b> everybody can say yes or no until 16:00 on the day.</p>
<p><b>Edges:</b> no answer isn't a no. Changing your mind counts, the last answer applies.</p>
<p><b>Examples:</b> 22 members, 15 yes, 3 no: "15 coming, 4 open". At 16:05: "Too late, please ring Anna."</p>
<p><b>Not included:</b> reminders.</p>
<p><b>Finished when:</b> the examples are green, and Karl managed it on his phone.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'who-decides',
  title: 'Who decides, who does',
  summary: 'RACI and decision rights, without empty or crowded rows.',
  sections: [
    {
      heading: 'Two typical diseases',
      html: `
<p><b>Nobody:</b> "I thought you were doing the texts." The empty row.</p>
<p><b>Everybody:</b> eight people discuss the colour of a button, and nobody may end it. The crowded row.</p>
<p>A <b>RACI table</b> cures both. For every task it says who is:</p>
<ul><li><b>R, responsible:</b> does the work</li><li><b>A, accountable:</b> answers for it and has the last word. <b>Exactly one person.</b></li><li><b>C, consulted:</b> is asked <b>before</b></li><li><b>I, informed:</b> hears about it <b>afterwards</b></li></ul>
<p>One person can be R and A at the same time (R/A). In small teams, that's normal.</p>
`
    },
    {
      heading: 'Reading the columns',
      html: `
<p>Look at the table from the side, too:</p>
<ul><li>A person with an <b>A in every row</b> is a bottleneck. On their first day of holiday, everything stops.</li><li>A person with <b>only I's</b> may not need to be in the meeting.</li><li>Many <b>C's</b> in a row make it slow. Ask: "What would they say that nobody else knows?"</li></ul>
<p>Project Management shows RACI for whole projects. Here it's about the decisions of a software team: architecture, releases, tools, security.</p>
`
    },
    {
      heading: 'Decide how you decide',
      html: `
<p>Not every question needs the same way:</p>
<div class="tbl"><table><tr><th>Way</th><th>Good for</th><th>Example</th></tr><tr><td>One decides, others are asked</td><td>Most questions</td><td>Which test tool?</td></tr><tr><td>Everybody has to be able to live with it</td><td>Rules for all</td><td>When are our meetings?</td></tr><tr><td>Vote</td><td>Small things with many opinions</td><td>Where do we have lunch?</td></tr><tr><td>Whoever does it decides</td><td>Things that can easily be changed back</td><td>The name of a file</td></tr></table></div>
<p>There's a useful rule: <b>disagree, and still go along</b>. You've been heard, the decision is made, and now you help to make it work. If new facts turn up, it's opened again. Not before.</p>
`,
      tip: 'Ask at the beginning of a talk: "Who decides this in the end?" If there\'s silence, you\'ve found the real topic.'
    }
  ],
  exercises: [
    {
      id: 'who-decides-1',
      title: 'R, A, C or I?',
      instructions: `<p>The question: "Which payment service do we take?" Priya looks into it and builds it. Noor has the last word. Rosa has to pay the fees. Hana answers customers later.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['R', 'A', 'C', 'I'],
      items: [
      { text: 'Priya', bucket: 'R', why: 'Does the work.' },
      { text: 'Noor', bucket: 'A', why: 'One person has the last word.' },
      { text: 'Rosa', bucket: 'C', why: 'The fees are hers. Ask before you decide.' },
      { text: 'Hana', bucket: 'I', why: 'Has to know about it, but needn\'t choose.' },
      { text: 'The other two shops', bucket: 'I', why: 'They hear about it when it\'s ready.' },
      { text: 'Kofi, who has run such a service before', bucket: 'C', why: 'Knows something that the others don\'t.' }
    ]
    },
    {
      id: 'who-decides-2',
      title: 'Two A\'s',
      instructions: `<p>Theo and Priya are both "accountable" for the design of the front desk. They don't agree. What's the best cure?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Noor makes one of them A for this screen, and the other C. For the next screen it can be the other way round.', why: 'One last word, and the other one is heard.' },
      { text: 'Rosa decides.', why: 'She pays you so that she doesn\'t have to.' },
      { text: 'They discuss until one gives in.', why: 'Whoever has more time wins.' },
      { text: 'Both build their version.', why: 'Twice the work.' }
    ],
      answer: 0,
      explain: 'Two A\'s are none. Split the task or choose one.'
    }
  ],
  quiz: [
    { q: 'How many people are "accountable" for a task?', options: ['As many as possible', 'Exactly one', 'Two, for safety'], answer: 1, explain: 'If two answer for it, nobody does.' },
    { q: 'What\'s the difference between C and I?', options: ['C is asked before, I hears about it afterwards', 'C is more important', 'None'], answer: 0, explain: 'A C can change the decision, an I can\'t any more.' },
    { q: 'What does "disagree, and still go along" mean?', options: ['Being silent', 'Working against it in secret', 'You\'ve been heard, the decision stands, and now you help'], answer: 2, explain: 'New facts can open it again. The same arguments can\'t.' }
  ],
  project:
  {
    id: 'who-decides-p',
    title: 'Decision rights for your team',
    instructions: `<p>Make a list of the eight decisions that come up again and again in your team, family or club.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The decisions', placeholder: '...', rows: 4 }, { label: '2. For each: who does it, who has the last word?', placeholder: '...', rows: 4 }, { label: '3. Who\'s asked before, who hears afterwards?', placeholder: '...', rows: 4 }, { label: '4. Where did you find an empty or a crowded row?', placeholder: '...', rows: 4 }],
    checklist: ['Every decision has exactly one last word', 'Nobody has the last word everywhere', 'I took at least one person out'],
    model: `<p><b>Shopping for the week:</b> Kim does it, Kim decides. Asked: nobody. That's why it's so quick.</p>
<p><b>Holiday:</b> Alex looks for it, both have to be able to live with it.</p>
<p><b>New washing machine:</b> Kim looks for it, Alex has the last word (pays more for it).</p>
<p><b>Empty row:</b> "Taking the bottles away". Nobody. That explains the balcony.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

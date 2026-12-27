window.LESSONS.push({
  id: 'what-quality-means',
  title: 'What quality means',
  summary: 'Fit for use, grade and standards.',
  sections: [
    {
      heading: 'Good for what?',
      html: `
<p>Two cups. One is hand-painted porcelain and cracks in the dishwasher. The other one is plain, thick stoneware and survives everything. Which one has the better quality? For Rosa's grandmother the first, for the café the second.</p>
<p>In projects, <b>quality</b> means: <i>the result does what it's needed for and keeps what was agreed.</i> Not "as expensive as possible" and not "perfect". That's why quality can only be judged when it's clear <b>who</b> needs it and <b>what for</b>.</p>
`
    },
    {
      heading: 'Quality isn\'t grade',
      html: `
<p><b>Grade</b> is the class: simple or luxurious. A simple wooden table is low grade. That's fine. If it wobbles, it's low quality. That is never fine.</p>
<div class="tbl"><table><tr><th></th><th><b>Works well</b></th><th><b>Works badly</b></th></tr><tr><td><b>Simple</b></td><td>The plain table that stands firm</td><td>The plain table that wobbles</td></tr><tr><td><b>Luxurious</b></td><td>The oak table that stands firm</td><td>The oak table that wobbles</td></tr></table></div>
<p>You may choose the left column's row freely, according to the money. The right column is always a mistake. If Rosa asks "Can it be done more cheaply?", offer a lower <b>grade</b>, not worse quality.</p>
`
    },
    {
      heading: 'Writing down what\'s enough',
      html: `
<p>Quality that nobody has written down comes up as a fight at the acceptance. So put it down beforehand, so that it can be measured:</p>
<ul><li><b>From the law:</b> the emergency exit opens outwards, the kitchen has two sinks.</li><li><b>From standards:</b> many trades have agreed rules. Ask for them.</li><li><b>From the people:</b> "A guest gets their coffee within four minutes."</li><li><b>What is allowed to be off (tolerance):</b> "Tables 74 cm high, 5 mm more or less."</li></ul>
<p>Without tolerance, nothing is ever right. With it, everybody knows when it's good enough, and you can stop.</p>
`,
      tip: 'Ask of every requirement: "How would we notice that it\'s <i>not</i> met?" If nobody can say, nobody can check it.'
    }
  ],
  exercises: [
    {
      id: 'what-quality-means-1',
      title: 'What kind of requirement?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Can be checked', 'Can\'t be checked yet'],
      items: [
      { text: 'The table is 74 cm high, 5 mm more or less', bucket: 'Can be checked', why: '' },
      { text: 'The first page is there within two seconds', bucket: 'Can be checked', why: '' },
      { text: 'The door can be opened with one hand', bucket: 'Can be checked', why: '' },
      { text: 'The tables look nice', bucket: 'Can\'t be checked yet', why: '' },
      { text: 'The app is fast', bucket: 'Can\'t be checked yet', why: '' },
      { text: 'The guests feel at home', bucket: 'Can\'t be checked yet', why: '' }
    ]
    },
    {
      id: 'what-quality-means-2',
      title: 'Cheaper, please',
      instructions: `<p>The floor is over budget. Omar: "Then leave out the layer under the boards. Nobody will see it." What do you propose?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out the layer, but only under the tables.', why: 'Clever, and still a defect.' },
      { text: 'Agree, nobody will see it.', why: 'They\'ll hear it: from the second winter on, it creaks and is cold.' },
      { text: '"We leave the layer in and take pine instead of oak. That saves more."', why: 'A lower grade, same quality.' },
      { text: '"No, oak or nothing."', why: 'Then it stays over budget.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does quality mean in a project?', options: ['As expensive as possible', 'Without a single mistake', 'The result is fit for what it\'s needed for, and keeps what was agreed', 'Whatever the boss likes'], answer: 2, explain: 'Good for whom, and for what?' },
    { q: 'Rosa wants to save money. What do you change?', options: ['The grade: a simpler class that still works', 'The quality: a few defects are all right', 'The checks', 'The requirements from the law'], answer: 0, explain: 'Simple is fine. Broken isn\'t.' },
    { q: 'What is a tolerance?', options: ['Patience with the team', 'How far something may be off and still be good', 'The time for repairs', 'A discount'], answer: 1, explain: 'Without it, nothing is ever finished.' }
  ],
  project:
  {
    id: 'what-quality-means-p',
    title: 'Good enough',
    instructions: `<p>Take a result from a project of yours and describe its quality.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who needs it, and what for?', placeholder: '...', rows: 4 }, { label: '2. Four to six requirements that can be checked, with a tolerance', placeholder: '...', rows: 4 }, { label: '3. Where do you choose a simple grade on purpose?', placeholder: '...', rows: 4 }, { label: '4. What would be a defect, however simple the thing is?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else could check it without asking me', 'There is a tolerance at least once', 'I have said what is not needed'],
    model: `<p><b>A cake for the school festival, 40 pieces.</b> For children, eaten standing up.</p>
<p><b>Requirements:</b> 40 pieces, 2 more or less. Holds together without a fork. No nuts (three children are allergic). Ready by 9:30. Survives three hours without a fridge.</p>
<p><b>Simple on purpose:</b> no decoration, from the tray, paper napkins instead of plates.</p>
<p><b>A defect:</b> nuts. It would be one in the most beautiful cake, too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

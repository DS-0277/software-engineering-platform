window.LESSONS.push({
  id: 'scope-statement',
  title: 'The scope statement',
  summary: 'What is in, what is out, and what we take for granted.',
  sections: [
    {
      heading: 'Drawing the line',
      html: `
<p>The charter said in two lines what is in and what is out. Now you draw the line properly. A <b>scope statement</b> has four parts:</p>
<ul><li><b>What we deliver.</b> Things, not activities. "A kitchen that has passed the safety check", not "kitchen work".</li><li><b>What we don't deliver.</b> The most useful part of the whole document.</li><li><b>Assumptions.</b> What we take for granted without knowing it: "The town's water pipe under the garden is large enough."</li><li><b>Limits.</b> What we can't change: date, budget, laws, the old oak.</li></ul>
`
    },
    {
      heading: 'Why "out" is so valuable',
      html: `
<p>Everybody has a picture of the café in their head, and the pictures are different. Ida sees a children's corner. Milo sees a stage. Nobody says it, because it's obvious to them. If "No children's corner in this project" is on paper, Ida speaks up <b>today</b>. That is what you want: the argument now, not at the opening.</p>
<p>A good test: "What will somebody be disappointed about on 14 May?" Everything that comes to mind belongs in the "out" list.</p>
`
    },
    {
      heading: 'Assumptions want to be checked',
      html: `
<p>An assumption is a risk in friendly clothes. "The water pipe should be large enough" sounds harmless. If it's wrong, you have to dig up the garden. So every assumption gets a name and a date: <b>who finds it out, until when?</b> In Chapter 11, those that can't be checked become risks.</p>
`,
      tip: 'Read the "out" list aloud in the kickoff, slowly. Then look at the faces, not at the paper.'
    }
  ],
  exercises: [
    {
      id: 'scope-statement-1',
      title: 'Which part?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['We deliver', 'We don\'t deliver', 'Assumption', 'Limit'],
      items: [
      { text: 'A door that opens onto the garden', bucket: 'We deliver', why: '' },
      { text: 'A manual for the ventilation', bucket: 'We deliver', why: '' },
      { text: 'The new uniforms for the staff', bucket: 'We don\'t deliver', why: '' },
      { text: 'Heating for the terrace', bucket: 'We don\'t deliver', why: '' },
      { text: 'The brick supplier can deliver in March', bucket: 'Assumption', why: '' },
      { text: 'At least two of the five new people have worked in a café before', bucket: 'Assumption', why: '' },
      { text: 'Building noise only between 7:00 and 18:00', bucket: 'Limit', why: '' },
      { text: 'The opening is before the festival', bucket: 'Limit', why: '' }
    ]
    },
    {
      id: 'scope-statement-2',
      title: '"That was obvious, wasn\'t it?"',
      instructions: `<p>Three weeks before the opening, Ida asks: "And where do the high chairs for small children go?" Nobody has ordered any. What helps you most in this moment?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The scope statement. "30 seats" doesn\'t say anything about high chairs, so it\'s a gap, not Ida\'s mistake. Four high chairs cost $160: you decide it within your limits.', why: 'The document doesn\'t serve to be right. It serves to find out quickly what this is about.' },
      { text: '"That wasn\'t agreed on."', why: 'Correct, and still a poor answer to $160 and a good idea.' },
      { text: 'A new project.', why: 'For four chairs?' },
      { text: 'Your good memory.', why: 'Ida\'s is just as good, and different.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which part of a scope statement prevents the most arguments?', options: ['The list of tasks', 'The budget', 'The list of what isn\'t delivered', 'The signature'], answer: 2, explain: 'It brings different expectations to the surface while they are still cheap.' },
    { q: '"The floor will probably carry the machine." What is that?', options: ['A requirement', 'A limit', 'An assumption that somebody has to check', 'A deliverable'], answer: 2, explain: 'Give it a name and a date, before the machine arrives.' },
    { q: 'Which of these is a deliverable?', options: ['"Painting the walls"', '"Walls painted in two coats, washable"', '"The painters work for four days"', '"Colours"'], answer: 1, explain: 'You can look at a result and check it.' }
  ],
  project:
  {
    id: 'scope-statement-p',
    title: 'The line around the app test',
    instructions: `<p>Write a scope statement for the app test: ten weeks, $8,000, Mill Lane, 20 plants.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. We deliver', placeholder: '...', rows: 4 }, { label: '2. We don\'t deliver. At least four things that somebody will expect', placeholder: '...', rows: 4 }, { label: '3. Assumptions, each with a name and a date', placeholder: '...', rows: 4 }, { label: '4. Limits', placeholder: '...', rows: 4 }],
    checklist: ['Things, not activities', 'The "out" list contains something that I would like to have myself', 'Each assumption will be checked by somebody', 'My limits are really fixed'],
    model: `<p><b>We deliver:</b> an app in which customers order 20 plants for collection on Mill Lane. A list for the shop team. A sign at the till. A page with numbers and a recommendation after ten weeks.</p>
<p><b>We don't deliver:</b> paying in the app, delivery to your home, the other two shops, a version for tablets, plant care tips.</p>
<p><b>Assumptions:</b> Omar can keep the stock of 20 plants right to within two pieces (Omar tries it for one week, by 20 January). Most customers have a phone with a current system (Ida asks 30 of them on Saturday).</p>
<p><b>Limits:</b> ten weeks, $8,000, phone numbers may only be stored in Europe.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

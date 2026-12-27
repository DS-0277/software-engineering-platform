window.LESSONS.push({
  id: 'breakdown-structure',
  title: 'The work breakdown structure',
  summary: 'Splitting the result into pieces that you can estimate, hand to somebody and check.',
  sections: [
    {
      heading: 'Nobody can build "a café"',
      html: `
<p>You can't estimate "a café", and you can't give it to anybody. But you can say what it consists of, and then what those parts consist of, until the pieces are small enough. This tree is called a <b>work breakdown structure</b>, or <b>WBS</b>.</p>
<ul><li><b>Garden café</b></li><li><b>1 Building:</b> 1.1 Foundation, 1.2 Frame and roof, 1.3 Windows and doors</li><li><b>2 Kitchen:</b> 2.1 Water and electricity, 2.2 Machines, 2.3 Safety check passed</li><li><b>3 Guest room:</b> 3.1 Floor and paint, 3.2 Tables and chairs, 3.3 Counter</li><li><b>4 Opening:</b> 4.1 Trained team, 4.2 Menu, 4.3 Opening day</li><li><b>5 Project management:</b> 5.1 Plan, 5.2 Reports, 5.3 Handover</li></ul>
<p>The lowest boxes are called <b>work packages</b>. Work with them: estimate them, give each one to one person, and tick them off.</p>
`
    },
    {
      heading: 'Three rules',
      html: `
<p><b>Things, not activities.</b> "Windows and doors", not "install windows". The question "Is it there?" can be answered with yes or no.</p>
<p><b>The 100% rule.</b> The children together are exactly the parent. Nothing is missing, and nothing is there twice. If "water connection" isn't anywhere in the tree, nobody will plan it, nobody will pay for it, and nobody will do it.</p>
<p><b>Stop at the right size.</b> A work package is small enough if one person is responsible, you can estimate it honestly, and it takes between a few days and two weeks. Don't go down to "buy screws".</p>
<p>What gets forgotten most often: training, documents, clearing up, permits, tests, and the project management itself.</p>
`
    },
    {
      heading: 'What the tree doesn\'t show',
      html: `
<p>The WBS has <b>no order and no dates</b>. Whether the roof comes before the kitchen, is decided in Chapter 7. Keep the two questions apart: first <i>what</i>, then <i>when</i>. If you do both at once, you forget half of it.</p>
`,
      tip: 'Build the tree with the people who do the work, on a wall with sticky notes. Whoever has put up a note themselves feels responsible for it.'
    }
  ],
  exercises: [
    {
      id: 'breakdown-structure-1',
      title: 'Which box is wrong?',
      instructions: `<p>Under "3 Guest room" there are four boxes: "Floor and paint", "Tables and chairs", "Counter", "Omar". What is wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Counter" is too small.', why: 'A counter takes one person one to two weeks: a good size.' },
      { text: '"Floor and paint" belongs to the building.', why: 'It can be there or here. It just mustn\'t be in both places.' },
      { text: 'Nothing.', why: 'Omar is a person, not a part of the room.' },
      { text: '"Omar" is a person. The box should be the thing that Omar brings, such as "Dishes and cutlery".', why: 'And now you notice that the dishes were missing.' }
    ],
      answer: 3
    },
    {
      id: 'breakdown-structure-2',
      title: 'A good work package?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Better not'],
      items: [
      { text: 'Counter, installed and connected', bucket: 'Good', why: '' },
      { text: 'Kitchen safety check passed', bucket: 'Good', why: '' },
      { text: 'Menu with prices, printed', bucket: 'Good', why: '' },
      { text: 'Buy screws', bucket: 'Better not', why: 'Too small. It belongs to the counter.' },
      { text: 'Building', bucket: 'Better not', why: 'Much too large. Who would be responsible, and when would it be 60% finished?' },
      { text: 'Talk to Omar', bucket: 'Better not', why: 'That is an activity. What should exist afterwards?' },
      { text: 'Miscellaneous', bucket: 'Better not', why: 'Whatever is hiding in there, nobody has thought about it.' }
    ]
    },
    {
      id: 'breakdown-structure-3',
      title: 'Building the tree',
      instructions: `<p>How do you make a good WBS?</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write the finished result at the top', 'Collect the four to seven large parts', 'Split each part until one person can be responsible for a piece', 'Check: do the pieces together give exactly the whole?', 'Search for forgotten things: training, permits, tests, documents', 'Give each work package a number and a name']
    }
  ],
  quiz: [
    { q: 'What is in the boxes of a WBS?', options: ['Activities in the right order', 'Results, split until you can hand them over and check them', 'The names of the people', 'Dates and costs'], answer: 1, explain: 'Order and dates come later.' },
    { q: 'What does the 100% rule say?', options: ['Every task must be completely finished', 'The project manager has to work full time', 'The parts together are exactly the whole, nothing missing and nothing twice', 'Every estimate must be exact'], answer: 2, explain: 'What isn\'t in the tree will not be planned, paid or done.' },
    { q: 'When is a work package small enough?', options: ['When it takes an hour', 'When one person can be responsible for it and you can estimate it honestly', 'When it can\'t be split any more', 'When it fits on one line'], answer: 1, explain: 'A few days to two weeks is a good guide.' }
  ],
  project:
  {
    id: 'breakdown-structure-p',
    title: 'A tree for the festival',
    instructions: `<p>Make a WBS for the garden festival on 15 May: stage and music, food stands, workshops, 600 guests.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The four to seven large parts', placeholder: '1 ... 2 ... 3 ...', rows: 4 }, { label: '2. The work packages of each part (two to four)', placeholder: '1.1 ... 1.2 ...', rows: 4 }, { label: '3. Which three things did you nearly forget?', placeholder: '...', rows: 4 }, { label: '4. Does the 100% rule hold? How did you check it?', placeholder: '...', rows: 4 }],
    checklist: ['The boxes are things or results', 'No "miscellaneous"', 'Each package could be given to one person', 'Permits, clearing up and project management are in there'],
    model: `<p><b>1 Site:</b> 1.1 permission of the town, 1.2 power and water, 1.3 toilets, 1.4 signs and parking. <b>2 Stage:</b> 2.1 stage set up and checked, 2.2 sound system, 2.3 programme with confirmed musicians. <b>3 Food:</b> 3.1 eight confirmed stands, 3.2 tables and benches, 3.3 waste plan. <b>4 Workshops:</b> 4.1 six workshops with leaders, 4.2 material, 4.3 registration. <b>5 Guests:</b> 5.1 poster and website, 5.2 information stand, 5.3 first aid. <b>6 Afterwards:</b> 6.1 site cleared and clean, 6.2 bills paid, 6.3 thank-you. <b>7 Project management:</b> 7.1 plan, 7.2 volunteer rota.</p>
<p><b>Nearly forgotten:</b> first aid, waste, clearing up.</p>
<p><b>100% check:</b> I walked through the day in my mind, from the first volunteer at six o'clock to the last broom, and pointed at a box each time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

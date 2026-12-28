window.LESSONS.push({
  id: 'six-phases',
  title: 'The phases at a glance',
  summary: 'What goes into each phase, and what comes out of it.',
  sections: [
    {
      heading: 'Six rooms, one product',
      html: `
<p>This course uses six phases. Other books draw five or seven and use other names, but the work inside is the same.</p>
<div class="tbl"><table><tr><th>Phase</th><th>The question</th><th>What comes out</th></tr><tr><td>1. Analysis</td><td>What is needed, and is it worth it?</td><td>Requirements, scope, agreements</td></tr><tr><td>2. Design</td><td>How will it look, and how is it built?</td><td>Screens, structure, chosen technology</td></tr><tr><td>3. Implementation</td><td>How do we make it?</td><td>Working, reviewed code</td></tr><tr><td>4. Testing</td><td>Does it do the right thing, and do it right?</td><td>Evidence, and a list of faults</td></tr><tr><td>5. Deployment</td><td>How does it reach the people?</td><td>A running release</td></tr><tr><td>6. Maintenance</td><td>How does it stay useful?</td><td>Fixes, changes, and one day a tidy end</td></tr></table></div>
`
    },
    {
      heading: 'Are the phases the same everywhere?',
      html: `
<p>Nearly every team does all six kinds of work. What differs is the <b>order</b> and the <b>size of the steps</b>.</p>
<p>One team goes through the phases once, in a year. Another goes through all six in a single day, for one small change. Some teams give each phase to a different department. In others, the same four people do everything. Chapter 2 is about these differences.</p>
<p>So don't ask "Do we have phases?" Ask <b>"How big is the piece that we carry through them?"</b></p>
`
    },
    {
      heading: 'What passes from one phase to the next',
      html: `
<p>Every phase works with what it gets. If the requirements say "photos should load fast", the design can't know what that means, the test can't check it, and in the end two people argue about it.</p>
<p>A good handover answers the next person's first question. A tester's first question is "How do I know that it's right?" A person in operations asks "How do I see that it's ill, and how do I go back?"</p>
`,
      tip: 'In a small team, the handover may be a two-minute talk. It still needs the same content.'
    }
  ],
  exercises: [
    {
      id: 'six-phases-1',
      title: 'Which phase does it belong to?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Analysis', 'Design', 'Implementation', 'Testing', 'Deployment', 'Maintenance'],
      items: [
      { text: 'Agree on what is not part of the first version', bucket: 'Analysis', why: 'Scope comes before design.' },
      { text: 'Decide where the photos are stored', bucket: 'Design', why: 'A choice about how it\'s built.' },
      { text: 'Write the code that sends the reminder', bucket: 'Implementation', why: 'Building.' },
      { text: 'Try to book the same time twice, on purpose', bucket: 'Testing', why: 'Looking for faults.' },
      { text: 'Give the new version to one in ten customers first', bucket: 'Deployment', why: 'A way of releasing.' },
      { text: 'Raise the version of the database before support ends', bucket: 'Maintenance', why: 'Keeping it healthy.' }
    ]
    },
    {
      id: 'six-phases-2',
      title: 'One small change, all six phases',
      instructions: `<p>A customer asks: "Can I add a second photo?" Put the work in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask why. One photo often shows only the leaf, not the soil', 'Draw the button, and decide how many photos are allowed', 'Write the code, and let a colleague read it', 'Test with two photos, with none, and with a very large one', 'Release it to a few customers, then to all', 'Watch whether people use it, and fix what they stumble over']
    }
  ],
  quiz: [
    { q: 'What mainly comes out of the design phase?', options: ['A signed contract', 'Screens, a structure and the chosen technology', 'A list of customers', 'The finished program'], answer: 1, explain: 'Design decides how it will look and how it\'s built.' },
    { q: 'Two teams both do all six phases. What can still be very different?', options: ['The size of the piece that they carry through them', 'Whether they need testing', 'Whether software has users'], answer: 0, explain: 'One team takes a year for one round, another takes a day.' },
    { q: '"Photos should load fast." Why is this a poor handover?', options: ['It\'s too short', 'Fast photos are impossible', 'Nobody can check it, so design and testing have to guess'], answer: 2, explain: 'With a number, for example two seconds on a normal phone network, everybody knows what to do.' }
  ],
  project:
  {
    id: 'six-phases-p',
    title: 'Your phase map',
    instructions: `<p>Draw Plant Clinic's way on one page. For every phase, write the one thing that must be ready before the next phase can start well.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Analysis: ready when ...', placeholder: '...', rows: 4 }, { label: '2. Design: ready when ...', placeholder: '...', rows: 4 }, { label: '3. Implementation: ready when ...', placeholder: '...', rows: 4 }, { label: '4. Testing: ready when ...', placeholder: '...', rows: 4 }, { label: '5. Deployment: ready when ...', placeholder: '...', rows: 4 }, { label: '6. Maintenance: how do we notice that it\'s going well?', placeholder: '...', rows: 4 }],
    checklist: ['Every line is something you can check', 'No line says "everything is finished"', 'The next person\'s first question is answered'],
    model: `<p><b>Analysis:</b> We know who uses it, what the first version does, and what it leaves out. Rosa has agreed.</p>
<p><b>Design:</b> The main screens have been tried with five people. We know where data, photos and payments live, and why.</p>
<p><b>Implementation:</b> The code is reviewed, has its own tests, and runs on a colleague's computer.</p>
<p><b>Testing:</b> Every requirement has a test result. Open faults are listed, and somebody has decided about each.</p>
<p><b>Deployment:</b> It runs for real customers, we can see how it's doing, and we can go back within ten minutes.</p>
<p><b>Maintenance:</b> Bookings go through, and questions to Hana get fewer, not more.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

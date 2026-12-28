window.LESSONS.push({
  id: 'agile-from-the-code',
  title: 'Agile, seen from the code',
  summary: 'What short cycles demand from design and testing.',
  sections: [
    {
      heading: 'Short rounds, real feedback',
      html: `
<p><b>Agile</b> teams build in short rounds, show what they have to real people, and change the plan with what they learn. How to run sprints, boards and backlogs is taught in detail in the <a href="../project-management/index.html">Project Management course</a>. Here we look at a question that's often forgotten: <b>What does this do to the code?</b></p>
<p>If the plan may change every two weeks, the code has to stand it.</p>
`
    },
    {
      heading: 'Five things the code needs',
      html: `
<ol><li><b>Thin slices.</b> Not "first the database, then the screens", but one small thing through every layer: "a customer can cancel". Then there's something to show.</li><li><b>Repeatable tests.</b> If everything is tested by hand every two weeks, soon nobody does it. Tests that run by themselves carry the speed.</li><li><b>Always ready.</b> The main version works every day, not only at the end.</li><li><b>Simple first, tidy often.</b> You build what you need now, and clean up while you go on (refactoring, Lesson 17.7).</li><li><b>Decisions that can be turned back.</b> Choose a structure in which one part can change without the others.</li></ol>
<p>Without these five, agile soon feels like this: fast in round 1, slow in round 6, and by round 12 everybody is afraid to touch anything.</p>
`
    },
    {
      heading: 'What agile is not',
      html: `
<p>It isn't "no plan": there are plans, for the near future in detail, for later roughly. It isn't "no documents": you write what helps somebody. And it isn't "no design": you design a little all the time, and the things that are hard to change <b>before</b> you need them.</p>
`,
      tip: 'Ask your team: "How long after a change do we know that nothing else is broken?" If the answer is "days", begin there, not with the meetings.'
    }
  ],
  exercises: [
    {
      id: 'agile-from-the-code-1',
      title: 'Fast, then slow',
      instructions: `<p>A team delivered ten changes per round at first. Now, after eight months, it delivers three, and each one breaks something else. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Tests that run by themselves, and a little tidying with every change', why: 'That gives the code back the ability to change.' },
      { text: 'Two more developers', why: 'They would break things too, and first they\'d have to learn.' },
      { text: 'Longer rounds', why: 'Then it breaks larger things, later.' },
      { text: 'More meetings', why: 'They know what\'s wrong. They can\'t change it safely.' }
    ],
      answer: 0,
      explain: 'The speed of round 1 is borrowed. The habits pay it back.'
    },
    {
      id: 'agile-from-the-code-2',
      title: 'Thin slice or thick layer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Thin slice', 'Thick layer'],
      items: [
      { text: 'A customer can cancel a visit and sees that it worked', bucket: 'Thin slice', why: 'Something from top to bottom.' },
      { text: 'All tables of the database', bucket: 'Thick layer', why: 'Nobody can use it yet.' },
      { text: 'Lena can answer one photo with one sentence', bucket: 'Thin slice', why: 'Small, but whole.' },
      { text: 'The design of all 24 screens', bucket: 'Thick layer', why: 'One layer, very wide.' },
      { text: 'The complete interface for the phone app', bucket: 'Thick layer', why: 'Nothing uses it yet.' },
      { text: 'Paul can print one label for one booking', bucket: 'Thin slice', why: 'Through all layers, down to the printer.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a thin slice?', options: ['A small part of the database', 'A small feature that goes through all layers and can be shown', 'A short meeting'], answer: 1, explain: 'From the screen to the data, but narrow.' },
    { q: 'Why do agile teams need tests that run by themselves?', options: ['Because everything has to be checked again after every short round', 'Because the client asks for them', 'Because they replace the design'], answer: 0, explain: 'By hand, that would soon take the whole round.' },
    { q: '"We\'re agile, so we don\'t design." What\'s wrong with it?', options: ['Nothing', 'Design is only for waterfall', 'Design is done in small steps, and the things that are hard to change are designed before'], answer: 2, explain: 'How customers sign in, for example.' }
  ],
  project:
  {
    id: 'agile-from-the-code-p',
    title: 'Cut it thin',
    instructions: `<p>The wish: "Customers can manage their bookings." Cut it into slices that each fit into a few days.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The first slice: the smallest thing that helps somebody', placeholder: '...', rows: 4 }, { label: '2. Three more slices, in order', placeholder: '...', rows: 4 }, { label: '3. What goes through all layers in slice 1? Name them', placeholder: '...', rows: 4 }, { label: '4. Which decision must be made before slice 1, because it\'s hard to change?', placeholder: '...', rows: 4 }],
    checklist: ['Slice 1 can be shown to a customer', 'No slice is only database or only screens', 'Every slice has a test'],
    model: `<p><b>Slice 1:</b> a customer opens the link in the confirmation and sees the booking: day, time, what to bring.</p>
<p><b>Then:</b> cancel it. Then: move it to another time. Then: see old visits.</p>
<p><b>Layers in slice 1:</b> the page, the request to the server, the rule "only with this link", the booking in the database, the message.</p>
<p><b>Before:</b> how a customer proves who they are. By link or by account? That's hard to change later.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

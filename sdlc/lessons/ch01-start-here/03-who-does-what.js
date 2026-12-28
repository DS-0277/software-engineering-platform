window.LESSONS.push({
  id: 'who-does-what',
  title: 'Who does what',
  summary: 'Product, design, development, testing, operations and support, and how they work together.',
  sections: [
    {
      heading: 'Roles, not walls',
      html: `
<p>At Little Oak Studio, seven people work on Plant Clinic:</p>
<ul><li><b>Noor, product:</b> finds out what is worth building, decides on the order, talks to the client.</li><li><b>Theo, design:</b> how people find their way through it.</li><li><b>Priya and Jonas, development:</b> build it, and look after what they've built.</li><li><b>Elif, testing:</b> finds out what could go wrong, before customers do.</li><li><b>Kofi, operations:</b> makes sure that it runs, day and night.</li><li><b>Hana, support:</b> hears first where people get stuck.</li></ul>
<p>These are <b>roles</b>. In a small company one person may have three of them. In a large one, fifty people may share one. What counts is that no role is forgotten.</p>
`
    },
    {
      heading: 'Everybody belongs in every phase',
      html: `
<p>It's tempting to give each phase to one role: Noor does analysis, Elif does testing. Then people meet only at the handover, and mistakes travel far.</p>
<p>Good teams mix. Elif reads the requirements and asks "What happens if the photo is empty?" That question costs a minute in January. In April it costs a day. Kofi hears early that photos are large. Hana says which three questions customers ask every day.</p>
<p>A useful picture is a team with <b>depth in one thing and interest in the others</b>.</p>
`
    },
    {
      heading: 'Who decides?',
      html: `
<p>Many quarrels are really about this question. A simple split helps:</p>
<ul><li><b>What and why:</b> product decides, after listening to everybody.</li><li><b>How:</b> the people who build it decide, and explain the price of each way.</li><li><b>When it's good enough:</b> agreed before, together, in writing.</li></ul>
<p>The client decides about money, dates and scope. Chapter 8 goes further into this.</p>
`,
      tip: 'If nobody in your team is called "tester" or "operations", ask who does the work anyway. If the answer is a silence, you\'ve found your next risk.'
    }
  ],
  exercises: [
    {
      id: 'who-does-what-1',
      title: 'Nobody\'s job',
      instructions: `<p>Three weeks after the launch, the certificate of the web page runs out, and visitors see a warning. Priya thought Kofi looked after it. Kofi thought the hosting company did. What would have helped most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A better web page', why: 'The page was fine.' },
      { text: 'A short list of what must be looked after, with one name beside each line', why: 'One name for each thing. It takes ten minutes.' },
      { text: 'More developers', why: 'More people make it easier to think that somebody else does it.' },
      { text: 'A stricter boss', why: 'The boss didn\'t know either.' }
    ],
      answer: 1,
      explain: 'Work between two roles falls through the gap. Names close the gap.'
    },
    {
      id: 'who-does-what-2',
      title: 'Whose first job?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Product', 'Design', 'Development', 'Operations', 'Support', 'Testing'],
      items: [
      { text: 'Decide whether chat or reminders come first', bucket: 'Product', why: 'The order of the work.' },
      { text: 'Find out why people don\'t see the "Book" button', bucket: 'Design', why: 'How people find their way.' },
      { text: 'Explain what it costs to keep photos for ten years', bucket: 'Development', why: 'They know the effort, the client decides.' },
      { text: 'Notice that the server has almost no space left', bucket: 'Operations', why: 'Before the customers do.' },
      { text: 'Collect the five questions that come most often', bucket: 'Support', why: 'The ear of the team.' },
      { text: 'Ask "What if the network is lost in the middle of paying?"', bucket: 'Testing', why: 'Thinking of what goes wrong.' }
    ]
    }
  ],
  quiz: [
    { q: 'In a team of four, who does the testing?', options: ['Nobody, the team is too small', 'Whoever has agreed to do it. The role is needed, even without the job title', 'Always the client'], answer: 1, explain: 'Roles stay, also when people are few.' },
    { q: 'Why should a tester read requirements?', options: ['Because a question asked early is cheap, and testers think of what can go wrong', 'To correct the spelling', 'Because testers have nothing else to do then'], answer: 0, explain: '"What if the photo is empty?" is a wonderful question in January.' },
    { q: 'Who should decide how a feature is built inside?', options: ['The client', 'The person who shouts loudest', 'The people who build it, after explaining the options and what they cost'], answer: 2, explain: 'The client decides on money, dates and scope.' }
  ],
  project:
  {
    id: 'who-does-what-p',
    title: 'Your team on one page',
    instructions: `<p>Take a team that you know: at work, at school or in a club. Or take Little Oak Studio.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who decides what is built?', placeholder: '...', rows: 4 }, { label: '2. Who decides how?', placeholder: '...', rows: 4 }, { label: '3. Who notices first when something is broken?', placeholder: '...', rows: 4 }, { label: '4. Which role has nobody? What could happen because of it?', placeholder: '...', rows: 4 }, { label: '5. Which two people should talk earlier than they do today?', placeholder: '...', rows: 4 }],
    checklist: ['Names, not departments', 'I found at least one gap', 'My suggestion costs less than an hour a week'],
    model: `<p><b>What:</b> Noor, after talking to Rosa. <b>How:</b> Priya and Jonas.</p>
<p><b>Who notices first:</b> today, the customer. That's too late. Kofi gets a message from now on.</p>
<p><b>Nobody's role:</b> the texts. Error messages are written by whoever is there. Customers call because of "Error 409".</p>
<p><b>Earlier:</b> Hana and Theo. Twenty minutes every second Friday, with the three questions that came most often.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

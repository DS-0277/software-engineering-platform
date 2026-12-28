window.LESSONS.push({
  id: 'requirements-to-structure',
  title: 'From requirements to structure',
  summary: 'Which needs shape the system.',
  sections: [
    {
      heading: 'What is architecture?',
      html: `
<p><b>Architecture</b> is the set of decisions that are <b>hard to change later</b>. Which parts are there? Who may talk to whom? Where are the data? The colour of a button isn't one of them.</p>
<p>You have 40 requirements. Not all of them have a say in the structure. Most ("the customer can change their name") fit into any house. A few decide where the walls stand. They're called <b>architecture drivers</b>.</p>
`
    },
    {
      heading: 'How to recognise a driver',
      html: `
<p>Ask of each requirement: "<b>If this one didn't exist, would we build it differently?</b>"</p>
<ul><li>"Paul has to be able to work without internet": yes! Then there have to be data on his computer, and somebody has to bring them together again later.</li><li>"300 photos a week": no. Any computer can do that.</li><li>"Photos may only be stored in the EU": yes. This rules out places and services.</li></ul>
<p>And ask the other way round, too: which <b>quality</b> is so important that you'd pay for it? Fast, safe, always there, easy to change, cheap? You can't have all of them at full strength. Rosa picked two: "Nothing may get lost, and it has to stay cheap."</p>
`
    },
    {
      heading: 'The way from there',
      html: `
<ol><li>Three to five drivers, in one sentence each</li><li>A first rough shape (Lesson 10.2)</li><li>For each driver: <b>how does the shape answer it?</b></li><li>The riskiest part first, as a small trial (Lesson 3.9)</li></ol>
`,
      tip: 'Write the drivers above every diagram. If somebody suggests a new part, point at them: "Which one of these needs it?"'
    }
  ],
  exercises: [
    {
      id: 'requirements-to-structure-1',
      title: '"What if a million people come?"',
      instructions: `<p>Jonas wants to build Plant Clinic so that a million customers could use it. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Nonsense."', why: 'He has asked a good question in an awkward way.' },
      { text: '"What would we have to do today so that it isn\'t blocked later? That we do. The rest we\'ll build when we have ten times as many customers as now."', why: 'Keep the door open without furnishing the room behind it.' },
      { text: '"Then we need Kubernetes."', why: 'Sixty visits a week.' },
      { text: '"Great, better safe than sorry."', why: 'Four months of work for people who don\'t exist.' }
    ],
      answer: 1,
      explain: 'Design for ten times as many. Think about a hundred times. Build for today.'
    },
    {
      id: 'requirements-to-structure-2',
      title: 'Does it shape the structure?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Shapes it', 'Doesn\'t'],
      items: [
      { text: 'The front desk works without internet for a while', bucket: 'Shapes it', why: 'Data in two places.' },
      { text: 'Customers can upload a profile picture', bucket: 'Doesn\'t', why: 'Fits in anywhere.' },
      { text: 'No booking may ever be lost', bucket: 'Shapes it', why: 'Where and how is it stored? What if two places disagree?' },
      { text: 'The start page has a photo of the week', bucket: 'Doesn\'t', why: 'Content.' },
      { text: 'Three programs show the same bookings', bucket: 'Shapes it', why: 'One shared source, with an API.' },
      { text: 'Emails are written in a friendly tone', bucket: 'Doesn\'t', why: 'Important, but not for the walls.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is an architecture driver?', options: ['A requirement that shapes the structure of the system', 'A program for a printer', 'The most important developer'], answer: 0, explain: 'Most requirements fit into any structure. A few don\'t.' },
    { q: 'Which question finds a driver?', options: ['"Who wants it?"', '"Would we build it differently if this didn\'t exist?"', '"How much does it cost?"'], answer: 1, explain: 'If the answer is no, it isn\'t one.' },
    { q: 'For how many users do you design?', options: ['For a million, always', 'Exactly for today\'s', 'For about ten times as many as today, and you keep the way open for more'], answer: 2, explain: 'Everything else is built for people who may never come.' }
  ],
  project:
  {
    id: 'requirements-to-structure-p',
    title: 'Your drivers',
    instructions: `<p>Take the requirements of Plant Clinic or a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three to five requirements that shape the structure', placeholder: '...', rows: 4 }, { label: '2. For each: what would you build differently without it?', placeholder: '...', rows: 4 }, { label: '3. The two most important qualities, and which one comes last?', placeholder: '...', rows: 4 }, { label: '4. What don\'t you build, although somebody has asked for it?', placeholder: '...', rows: 4 }],
    checklist: ['Each driver changes something in the structure', 'One quality is honestly in last place', 'I\'ve counted: how many users are there really?'],
    model: `<p><b>Drivers:</b> 1. Works at the desk without internet: otherwise Paul's program would only be a web page. 2. Three programs, one truth: otherwise no API. 3. Data in the EU: otherwise we'd take the cheapest place. 4. At most $150 a month.</p>
<p><b>Qualities:</b> nothing gets lost, cheap to run. <b>Last:</b> speed under a very heavy load.</p>
<p><b>Not built:</b> several servers in several countries. There are 60 visits a week.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'agile-in-one-lesson',
  title: 'Agile in one lesson',
  summary: 'The idea in ten minutes, before Chapters 14 to 19 go into depth.',
  sections: [
    {
      heading: 'Four preferences',
      html: `
<p>In 2001, seventeen software people met in the mountains of Utah, tired of thick plans for programs that nobody wanted. They wrote down what they had learned: the <i>Manifesto for Agile Software Development</i>. In short, they value</p>
<ul><li><b>people and how they work together</b> more than processes and tools,</li><li><b>something that works</b> more than thick documents,</li><li><b>working with the customer</b> more than arguing about the contract,</li><li><b>reacting to change</b> more than following a plan.</li></ul>
<p>"More than" doesn't mean "instead of". The authors say so themselves: the things on the right have value too. Whoever says "we are agile, so we have no plan" hasn't read the last sentence.</p>
`
    },
    {
      heading: 'The rhythm',
      html: `
<p>Agile teams work in short rounds, often two weeks. In every round they</p>
<ol><li>choose the few things that help most right now,</li><li>build them until they really work,</li><li>show them to people who use or pay for them,</li><li>ask themselves how they could work better.</li></ol>
<p>And then again. The list of everything that could be done is called the <b>backlog</b>. It is never finished, and its order changes when you learn something.</p>
`
    },
    {
      heading: 'The words you will hear',
      html: `
<p><b>Agile</b> is the attitude. <b>Scrum</b> and <b>Kanban</b> are two ways of working with it. Scrum has fixed rounds, three roles and a few regular meetings (Chapter 15). Kanban shows the work on a board and limits how much is started at once (Chapter 17).</p>
<p>You can use a board and stand up every morning without being agile at all. The test is simple: <b>Did something that you learned last week change what you do this week?</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'agile-in-one-lesson-1',
      title: '"We are agile now"',
      instructions: `<p>A team has a daily meeting and a board with cards. The scope was fixed in January, the first users will see the result in December. Is that agile?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, they have a board and a daily meeting.', why: 'Those are tools. Construction sites have them too.' },
      { text: 'No. They learn nothing from users until December, so nothing can change.', why: 'Right. It is a predictive project with sticky notes. That can be fine, it just shouldn\'t be called something else.' },
      { text: 'It depends on whether the team likes it.', why: 'Nice for the team, but not what the word means.' }
    ],
      answer: 1
    },
    {
      id: 'agile-in-one-lesson-2',
      title: 'What do agile people value more?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['More', 'Also valuable, but less'],
      items: [
      { text: 'Talking to the user for ten minutes', bucket: 'More', why: '' },
      { text: 'A small version that works', bucket: 'More', why: '' },
      { text: 'Changing the order of the work after new facts', bucket: 'More', why: '' },
      { text: 'A form that must be filled in for every question', bucket: 'Also valuable, but less', why: '' },
      { text: 'A complete description of all 40 screens', bucket: 'Also valuable, but less', why: '' },
      { text: 'Sticking to the January plan in June', bucket: 'Also valuable, but less', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "more than" mean in the Agile Manifesto?', options: ['The things on the right are useless', 'Both have value, but the left side counts more', 'The left side is cheaper', 'Both sides are the same'], answer: 1, explain: 'Agile teams have plans, documents and contracts. They just don\'t hide behind them.' },
    { q: 'What is a backlog?', options: ['A list of mistakes', 'Work that is late', 'The ordered list of everything that could still be done', 'A diary of the project'], answer: 2, explain: 'The most useful thing stands at the top. The order changes with what you learn.' },
    { q: 'What is the best test of whether a team works in an agile way?', options: ['It has a board', 'It meets every day', 'It has no documents', 'What it learned last week changes what it does this week'], answer: 3, explain: 'Everything else is a tool.' }
  ],
  project:
  {
    id: 'agile-in-one-lesson-p',
    title: 'Explain it to Tom',
    instructions: `<p>Tom has built houses for 30 years and says: "Agile? That's what people say who can't plan." Explain it in Tom's language, without looking down on Tom's way of working.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is right about Tom\'s doubt?', placeholder: '...', rows: 4 }, { label: '2. Why does planning ahead work so well for a roof?', placeholder: '...', rows: 4 }, { label: '3. Why doesn\'t it work for the app? Use a comparison from building', placeholder: '...', rows: 4 }, { label: '4. What do agile teams plan, and how often?', placeholder: '...', rows: 4 }],
    checklist: ['I agree with Tom where Tom is right', 'No English buzzword is left without an explanation', 'My comparison fits', 'Tom would now know what to expect from the app team'],
    model: `<p><b>You are right, Tom,</b> some people say "agile" when they mean "no idea". That isn't what it is about.</p>
<p><b>A roof</b> has been built a million times. You know what it weighs and what the rain does. So you can plan it to the day.</p>
<p><b>The app</b> is more like laying out a garden for somebody who can't tell you what they like. You don't plant all 300 plants at once. You do one bed, look at it together, and then do the next one.</p>
<p><b>We do plan:</b> roughly for three months, exactly for two weeks, and every morning for the day. We plan more often than you do, just not as far.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

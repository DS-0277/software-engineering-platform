window.LESSONS.push({
  id: 'portfolio',
  title: 'A portfolio that shows the process',
  summary: 'Decisions, tests and releases, not only code.',
  sections: [
    {
      heading: 'What gets looked at',
      html: `
<p>Somebody who's hiring often has five minutes for your page. In that time, nobody reads code. They look at:</p>
<ol><li><b>The first lines of the README:</b> what's it for, does it run, can I see it?</li><li><b>The history:</b> 60 small steps with clear messages, or one called "final version"?</li><li><b>The tests:</b> are there any, is the pipeline green?</li><li><b>One decision with a reason</b></li><li><b>Whether it's finished.</b> One small thing that somebody uses beats six half-finished ones</li></ol>
<p>A <b>portfolio that shows the process</b> is rare. Nearly everybody shows <i>what</i>. Hardly anybody shows <i>why like this</i>.</p>
`
    },
    {
      heading: 'Three decisions are enough',
      html: `
<p>Put a folder <code>decisions/</code> into it, with three short pages (Lesson 3.9). Not ten. The best one is about something that you <b>changed your mind</b> about: "At first I took MongoDB, because I wanted to learn it. In March I moved to PostgreSQL. That's why."</p>
<p>If it was a job for a client: ask what you may show. You can nearly always describe the problem and the way without names or numbers. And practice projects are called practice projects: "Plant Clinic is a made-up client from a course. The decisions in it are mine."</p>
`,
      tip: 'Ask somebody who doesn\'t know the project to look at it for five minutes and to say aloud what they\'re thinking. It\'s usability testing (Lesson 9.4), with yourself as the product.'
    }
  ],
  exercises: [
    {
      id: 'portfolio-1',
      title: 'Six projects, one weekend',
      instructions: `<p>You've got two days before you apply. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A new framework, so that it looks modern', why: 'Nobody\'s hiring you for your framework on Sunday.' },
      { text: 'Have an AI write a long README', why: '900 words, and the reader notices at "robust and scalable".' },
      { text: 'Quickly finish the other four as well', why: 'Then there\'ll be six half-finished ones that are a little more finished.' },
      { text: 'Hide five. For the best one: README, three decisions, a green pipeline, a link for trying it out', why: 'One thing that can stand on its own.' }
    ],
      answer: 3
    },
    {
      id: 'portfolio-2',
      title: 'In, or out?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In', 'Out'],
      items: [
      { text: 'A picture of the running product at the very top', bucket: 'In', why: 'Ten seconds, and it\'s clear' },
      { text: 'The folder old_copy_2_final', bucket: 'Out', why: 'Git remembers that for you' },
      { text: '"Known gaps: no reminder by email yet"', bucket: 'In', why: 'Shows that you\'ve drawn a line' },
      { text: 'The file with the passwords, even deleted', bucket: 'Out', why: 'It stays in the history. Exchange the keys' },
      { text: 'Three decisions with reasons', bucket: 'In', why: 'That\'s exactly what they\'d have asked' },
      { text: '14 logos of tools', bucket: 'Out', why: 'Tells nobody what you can do' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes a portfolio stand out?', options: ['It shows decisions with reasons, and that something was finished', 'As many projects as possible', 'As many logos as possible'], answer: 0, explain: 'Nearly everybody shows what. Few show why.' },
    { q: 'Which decision is the most interesting one to a reader?', options: ['The one that was right at once', 'The one that you changed your mind about, with the reason', 'The colour of the logo'], answer: 1, explain: 'It shows how you learn.' },
    { q: 'How do you deal with a practice project?', options: ['Pretend that it was a real client', 'Leave it out', 'Call it what it is'], answer: 2, explain: 'Honesty costs you nothing here, the opposite costs you everything.' }
  ],
  project:
  {
    id: 'portfolio-p',
    title: 'Your page',
    instructions: `<p>Write the README of your best project, so that it works within five minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Title, one sentence on what it\'s for and for whom, a link or a picture', placeholder: '...', rows: 4 }, { label: '2. Started in how many commands?', placeholder: '...', rows: 4 }, { label: '3. Three decisions, one sentence each, with what you gave up', placeholder: '...', rows: 4 }, { label: '4. How it\'s tested and released', placeholder: '...', rows: 4 }, { label: '5. What went wrong or was changed? What\'s still missing?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody has started it on a different computer', 'There isn\'t a word like "robust", "modern" or "scalable" in it', 'Nothing belongs to anybody else, and practice projects are called that', 'One page'],
    model: `<p><b>Toolshed.</b> A list of who has which tool, for a library run by volunteers. In use since March, about 25 loans a week. <i>(Picture)</i></p>
<p><b>Start:</b> <code>make run</code>, then open the page. Test data are included.</p>
<p><b>Decisions:</b> SQLite instead of a server, because it runs on one laptop: no working from home. Printed page instead of emails, because members didn't want to give an address. No accounts: no extending from home either.</p>
<p><b>Tested:</b> 23 tests for fees and loans, on every push. Released with <code>make release</code>, back with <code>make back</code>.</p>
<p><b>Went wrong:</b> in May, closed days were counted as late. Three people paid too much, we gave it back. There's a test for it now.</p>
<p><b>Missing:</b> reservations. On purpose.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

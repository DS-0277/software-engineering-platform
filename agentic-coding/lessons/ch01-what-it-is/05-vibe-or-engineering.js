window.LESSONS.push({
  id: 'vibe-or-engineering',
  title: 'Vibe coding or engineering',
  summary: 'When it\'s fine not to read the code, and when it isn\'t.',
  sections: [
    {
      heading: 'Two honest ways of working',
      html: `
<p>In February 2025, Andrej Karpathy described a way of building in which you "forget that the code even exists": you say what you want, look at the result, and never read a line. He called it <b>vibe coding</b>, and he meant it for throwaway weekend projects.</p>
<p>That's a perfectly good way to work, <i>for some things</i>. A page for a birthday. A script that you'll run once. A quick try, to find out what you want at all.</p>
<p><b>Engineering with agents</b> looks similar from outside, because an agent does the typing there too. The difference is what you can say at the end: "I know what this does, I checked it, and I'll be here on Saturday when it breaks."</p>
`
    },
    {
      heading: 'What decides is the cost of being wrong',
      html: `
<p>Don't ask "Is it a serious project?" Ask four questions:</p>
<ol><li><b>Who's hurt if it's wrong?</b> Only me, or somebody else too?</li><li><b>Can it be undone?</b> A page can be reloaded. A sent email can't be unsent</li><li><b>Will I notice?</b> A crooked picture, at once. A wrong total, perhaps in March</li><li><b>How long will it live?</b> Until Sunday, or for years?</li></ol>
`
    },
    {
      heading: 'You can change over, but do it on purpose',
      html: `
<p>The dangerous moment isn't vibe coding. It's the moment when the weekend toy quietly gets real users, real names and real money, and nobody goes back and reads it.</p>
<p>So make it a decision with a date: "From today on, other people depend on this." Then the code gets read, gets tests, and what you can't explain gets rebuilt. Often, starting again with what you've learned is faster.</p>
`,
      tip: 'Write it at the top of the project\'s README: "Experiment. Nobody has read this code." That one line has saved people a lot of trouble, including the ones who wrote it.'
    }
  ],
  exercises: [
    {
      id: 'vibe-or-engineering-1',
      title: 'Look at the result, or read the code?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Looking is enough', 'Read it'],
      items: [
      { text: 'A quiz page for your aunt\'s birthday', bucket: 'Looking is enough', why: 'Nobody is hurt, and it lives for one evening' },
      { text: 'Deleting old customer accounts every night', bucket: 'Read it', why: 'Can\'t be undone, and nobody is watching' },
      { text: 'Three different sketches of a start page, to choose from', bucket: 'Looking is enough', why: 'You\'ll throw two of them away anyway' },
      { text: 'Who may see whose orders', bucket: 'Read it', why: 'Invisible until the wrong person sees it' },
      { text: 'A script that renames your holiday photos, on a copy', bucket: 'Looking is enough', why: 'On a copy, everything can be undone' },
      { text: 'The sum on a bill', bucket: 'Read it', why: 'Somebody else pays for it, and you\'ll notice late' }
    ]
    }
  ],
  quiz: [
    { q: 'What is vibe coding?', options: ['Building by looking only at the result, without reading the code', 'Coding with music', 'Writing code without a plan in a team'], answer: 0, explain: 'Fine for throwaway things, as its inventor said himself.' },
    { q: 'What decides how carefully you have to look?', options: ['How many lines it is', 'Whether you used an expensive model', 'What it costs if it\'s wrong, and whether you\'d notice'], answer: 2, explain: 'Three lines that delete something need more care than 300 that draw a picture.' },
    { q: 'When does a toy become dangerous?', options: ['When it gets a second page, a logo and more than a hundred lines of code', 'When people begin to depend on it and nobody goes back to read it', 'After a year'], answer: 1, explain: 'Make the change a decision, not an accident.' }
  ],
  project:
  {
    id: 'vibe-or-engineering-p',
    title: 'Draw your own line',
    instructions: `<p>Write the rule you'll keep to from now on.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For these things I don\'t read the code', placeholder: '...', rows: 4 }, { label: '2. For these things I always do', placeholder: '...', rows: 4 }, { label: '3. A project of mine, real or imagined, that began as a toy. What changed, and when?', placeholder: '...', rows: 4 }, { label: '4. The sentence I\'ll put at the top of my experiments', placeholder: '...', rows: 4 }],
    checklist: ['The rule asks for the consequences, not for the size', 'There\'s an example on both sides', 'The change from toy to real has a date or an event'],
    model: `<p><b>Don't read:</b> anything that only I use and that works on copies.</p>
<p><b>Always read:</b> money, other people's data, deleting, sending.</p>
<p><b>Toy that grew:</b> the list for the shared car. The day the third family joined, it stopped being a toy. We noticed two months later, when it had lost a booking.</p>
<p><b>Sentence:</b> "Experiment. Nobody has read this code. Don't put real names in it."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

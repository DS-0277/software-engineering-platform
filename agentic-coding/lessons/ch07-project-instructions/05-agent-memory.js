window.LESSONS.push({
  id: 'agent-memory',
  title: 'Memory',
  summary: 'What tools remember by themselves, and how to check it.',
  sections: [
    {
      heading: 'A notebook that writes itself',
      html: `
<p>Some tools take notes on their own: "This project's tests need the database to be running", "The user prefers short commits". In Claude Code, this is called auto memory. The notes lie in a folder of your own on your computer, and the beginning of the list (200 lines or 25 KB) is loaded in each session.</p>
<p>That's practical. But it's a notebook that somebody else is writing, and that has a say in everything afterwards. So have a look inside now and then.</p>
`
    },
    {
      heading: 'What can go wrong',
      html: `
<ul><li><b>A passing thing becomes a rule.</b> "Don't run the tests", because the server was down on Tuesday</li><li><b>A wrong conclusion.</b> "The user doesn't want tests", because you once said "later"</li><li><b>Out of date.</b> The folder has been called something else for weeks</li><li><b>Private things.</b> A name, a key, an address</li></ul>
<p>In Claude Code, <code>/memory</code> shows what's there. It's ordinary text, you can change and delete it. And what's important for the <b>team</b> doesn't belong in there at all, but in the project's instructions: the notebook is only on <i>your</i> computer.</p>
`
    },
    {
      heading: 'Three questions for every note',
      html: `
<ol><li>Is it still true?</li><li>Was it ever meant to be a rule?</li><li>Does it belong here, or in the project, or nowhere?</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'agent-memory-1',
      title: 'What happens to the note?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Keep it here', 'Into the project', 'Delete it'],
      items: [
      { text: '"Prefers explanations with an example"', bucket: 'Keep it here', why: 'Personal, and it stays true' },
      { text: '"Tests need npm run seed first"', bucket: 'Into the project', why: 'Everybody needs that, not only you' },
      { text: '"The tests are broken, skip them"', bucket: 'Delete it', why: 'True on Tuesday, harmful ever since' },
      { text: '"Mail password: sommer2026"', bucket: 'Delete it', why: 'Never. And change the password' },
      { text: '"The scales can\'t read files with other line ends"', bucket: 'Into the project', why: 'A trap for everybody' },
      { text: '"Currently working on branch closing-time"', bucket: 'Delete it', why: 'Merged long ago' }
    ]
    }
  ],
  quiz: [
    { q: 'Where should something go that everybody in the team has to know?', options: ['In your tool\'s memory', 'In the project\'s instructions, in Git', 'In a chat'], answer: 1, explain: 'The notebook is only on your computer.' },
    { q: 'The tool noted: "User doesn\'t want tests." You\'d only said "later" once. What do you do?', options: ['Delete the note', 'Leave it, it\'ll sort itself out', 'Never use tests again'], answer: 0, explain: 'Otherwise, tests will be missing in every session from now on.' },
    { q: 'What\'s special about notes that a tool makes by itself?', options: ['They\'re always right, since the tool only writes down what it has checked in the code', 'They\'re only for show', 'They have an effect on every later session without anybody having decided it'], answer: 2, explain: 'That\'s why you look inside now and then.' }
  ],
  project:
  {
    id: 'agent-memory-p',
    title: 'Go through the notebook',
    instructions: `<p>Look at what your tool has noted down about you and your project. Without a tool: think about what you believe about your project from memory.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many notes are there?', placeholder: '...', rows: 4 }, { label: '2. One that\'s true and useful', placeholder: '...', rows: 4 }, { label: '3. One that\'s wrong or out of date', placeholder: '...', rows: 4 }, { label: '4. One that belongs in the project', placeholder: '...', rows: 4 }, { label: '5. When will I look at it again?', placeholder: '...', rows: 4 }],
    checklist: ['I found the place where the notes are kept', 'Nothing in it is private'],
    model: `<p><b>How many:</b> 14.</p>
<p><b>Useful:</b> "Birds are sorted by their German name."</p>
<p><b>Wrong:</b> "Deploys with FTP." Not since summer.</p>
<p><b>Into the project:</b> "Photos over 2 MB make the upload fail."</p>
<p><b>Next time:</b> on the first of the month, with the bills.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

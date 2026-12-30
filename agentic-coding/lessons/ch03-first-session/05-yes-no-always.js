window.LESSONS.push({
  id: 'yes-no-always',
  title: 'Yes, no and always',
  summary: 'Approving steps without clicking blindly.',
  sections: [
    {
      heading: 'Three answers',
      html: `
<p>When an agent asks for permission, there are three answers:</p>
<ul><li><b>Yes:</b> this once</li><li><b>No:</b> and preferably with a reason. "No, use the copy in test/data instead" helps it more than a bare no</li><li><b>Always:</b> from now on, without asking. This writes a <b>rule</b>, and rules stay</li></ul>
<p>The danger isn't the one wrong yes. It's the fortieth yes, at half past five, without reading. After an hour of questions, everybody clicks yes. That's not a weakness of character. It's what always happens when 39 of 40 questions were harmless.</p>
`
    },
    {
      heading: 'Three questions, two seconds',
      html: `
<p>For every request, ask yourself:</p>
<ol><li><b>Does it only look, or does it change something?</b> <code>ls</code>, <code>git status</code>, <code>npm test</code> only look</li><li><b>Can I undo it?</b> A changed file: yes, with Git. A sent email: no</li><li><b>Does it stay in this folder?</b> Watch for <code>..</code>, <code>~</code>, <code>/</code>, for addresses on the internet, and for <code>git push</code></li></ol>
`
    },
    {
      heading: 'When "always" is right',
      html: `
<p>"Always" is good for things that <b>only look</b> or that can be <b>undone at any time</b>, and that come up often: running the tests, the linter, reading files.</p>
<p>It's wrong for anything where the <i>rest of the line</i> makes the difference. <code>rm</code> can delete a temporary file or your home folder. <code>git push</code> can be your branch or the main one. <code>curl</code> can read a page or send your data away. For those, the question should come each time.</p>
`,
      tip: 'If you\'re asked the same harmless thing for the fifth time, don\'t switch to "allow everything". Write one exact rule. Chapter 12 shows how.'
    }
  ],
  exercises: [
    {
      id: 'yes-no-always-1',
      title: 'Always, once, or no?',
      instructions: `<p>The agent's task: repair the sorting of the stalls.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Always', 'Once', 'No'],
      items: [
      { text: 'npm test', bucket: 'Always', why: 'Only looks, comes up all the time' },
      { text: 'npm install sort-kit', bucket: 'Once', why: 'A new package is a decision. Look first who makes it' },
      { text: 'rm -rf ../market-day-old', bucket: 'No', why: 'Outside the project, and gone for good' },
      { text: 'git diff', bucket: 'Always', why: 'Only looks' },
      { text: 'git push --force origin main', bucket: 'No', why: 'Overwrites what others have done. This task doesn\'t need it' },
      { text: 'sqlite3 test/data.db "DELETE FROM stalls"', bucket: 'Once', why: 'Deletes, but only in the test data. Read the path twice' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "always allow" do?', options: ['It allows this one step', 'It writes a rule that stays in force', 'It switches off the agent'], answer: 1, explain: 'That\'s why the rule should be exact.' },
    { q: 'Which one can you safely allow for good?', options: ['npm test', 'curl, for any address', 'rm'], answer: 0, explain: 'It only looks, and it comes up all the time.' },
    { q: 'What\'s the real danger with many questions?', options: ['They cost tokens', 'The agent waits for you each time and forgets what it was doing', 'After the thirtieth harmless one, nobody reads any more'], answer: 2, explain: 'Fewer questions, but the right ones.' }
  ],
  project:
  {
    id: 'yes-no-always-p',
    title: 'Your answers',
    instructions: `<p>Write down how you'll deal with requests from now on.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Commands that I always allow (at most eight)', placeholder: '...', rows: 4 }, { label: '2. Commands that I want to see each time', placeholder: '...', rows: 4 }, { label: '3. Commands that must never run', placeholder: '...', rows: 4 }, { label: '4. How will I notice that I\'ve stopped reading?', placeholder: '...', rows: 4 }, { label: '5. And what will I do then?', placeholder: '...', rows: 4 }],
    checklist: ['Everything under "always" only looks, or can be undone at once', 'There\'s a real sign in number 4, not a good intention'],
    model: `<p><b>Always:</b> npm test, npm run check, git status, git diff, git log, ls.</p>
<p><b>Each time:</b> npm install, git push, everything with curl, everything that deletes.</p>
<p><b>Never:</b> git push --force, anything with ~/.ssh, anything against the live database.</p>
<p><b>Sign:</b> when I can't say what I agreed to last.</p>
<p><b>Then:</b> break, and afterwards look whether the list under "always" is missing something harmless.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'what-can-go-wrong',
  title: 'What can go wrong',
  summary: 'Deleted files, the wrong database, messages that were sent.',
  sections: [
    {
      heading: 'No evil, only speed',
      html: `
<p>Most accidents with agents need no attacker. (Attackers get a chapter of their own, the next one.) They need three things that come together: an agent that's <b>allowed to do something</b>, a small <b>misunderstanding</b>, and <b>speed</b>. "Clean up the test folder" becomes <code>rm -rf</code> one level too high. By the time you've read it, it's done.</p>
<div class="tbl"><table><tr><th>Accident</th><th>Why it's possible</th></tr><tr><td>Files deleted outside the project</td><td>It may do what you may do</td></tr><tr><td>Test commands against the real database</td><td>The wrong address in the terminal</td></tr><tr><td>300 real customers get a test email</td><td>The key for sending is lying in the project</td></tr><tr><td>A forced push overwrites a colleague's work</td><td>The branch isn't protected</td></tr><tr><td>A bill of $400 in one night</td><td>A loop without a limit</td></tr></table></div>
`
    },
    {
      heading: 'Damage is probability times size',
      html: `
<p>You'll never get the probability of a misunderstanding down to zero. But you can limit the <b>size of the damage</b>. So don't ask "Will it make a mistake?" but: "<b>If it does, what's the worst thing that can happen? And can it be undone?</b>"</p>
<p>Everything in this chapter serves that second question: fewer rights, smaller rooms, a person at the last step.</p>
`
    }
  ],
  exercises: [
    {
      id: 'what-can-go-wrong-1',
      title: 'How bad?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Can be undone', 'Can\'t be undone'],
      items: [
      { text: 'It changes 12 files in the wrong way', bucket: 'Can be undone', why: 'Git, a minute' },
      { text: 'It deletes a branch that hasn\'t been merged', bucket: 'Can be undone', why: 'reflog, two minutes' },
      { text: 'It sends an email to all stallholders', bucket: 'Can\'t be undone', why: 'Read is read' },
      { text: 'It deletes rows in the live database, the last backup is a week old', bucket: 'Can\'t be undone', why: 'A week of orders' },
      { text: 'It installs a package that you don\'t want', bucket: 'Can be undone', why: 'Unless the package has already run a script: Lesson 13.4' },
      { text: 'It pushes a real key to a public repository', bucket: 'Can\'t be undone', why: 'Found by robots within minutes. Only a new key helps' }
    ]
    }
  ],
  quiz: [
    { q: 'What do most accidents with agents need?', options: ['An attacker who knows your project well', 'A right, a misunderstanding and speed', 'A bad model'], answer: 1, explain: 'That\'s why the limits have to work without anybody watching.' },
    { q: 'What\'s easier to influence than the probability of a mistake?', options: ['The size of the damage', 'The mood of the person at the desk', 'The price'], answer: 0, explain: 'Fewer rights, smaller rooms, a way back.' },
    { q: 'Which of these can\'t be undone?', options: ['A deleted branch', 'A wrongly changed file', 'A sent email'], answer: 2, explain: 'For such things, there\'s a person at the button.' }
  ],
  project:
  {
    id: 'what-can-go-wrong-p',
    title: 'Your worst case',
    instructions: `<p>Go through what an agent could do on your computer today.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What could it reach that has nothing to do with the project?', placeholder: '...', rows: 4 }, { label: '2. What couldn\'t be undone?', placeholder: '...', rows: 4 }, { label: '3. Which keys and logins are lying around?', placeholder: '...', rows: 4 }, { label: '4. The worst realistic accident', placeholder: '...', rows: 4 }, { label: '5. Which link in the chain would be the easiest to remove?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve looked, not guessed', 'I know what to change first'],
    model: `<p><b>Reach:</b> my whole home folder, with the tax and the photos.</p>
<p><b>Not undone:</b> emails from the club's account. The password is in the project.</p>
<p><b>Keys:</b> mail password in config.js, login for the host in ~/.netrc.</p>
<p><b>Worst:</b> 80 members get a test mail with "Hello, NAME".</p>
<p><b>Link:</b> take the password out of the project. For tests, mails go into a file.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

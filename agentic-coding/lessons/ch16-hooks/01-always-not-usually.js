window.LESSONS.push({
  id: 'always-not-usually',
  title: 'Always, not usually',
  summary: 'What a hook is, and when it fires.',
  sections: [
    {
      heading: '"I had told it, though"',
      html: `
<p>"Format after every change" is in the instructions. It happens in nineteen cases out of twenty. The twentieth lands in the review. For things like that, there are <b>hooks</b>: a command that the tool itself starts, at a fixed moment. The model isn't asked. So it can't forget it, either.</p>
<div class="tbl"><table><tr><th>Moment</th><th>Fires</th><th>Good for</th></tr><tr><td><code>SessionStart</code></td><td>when a session begins</td><td>start the database, load today's state</td></tr><tr><td><code>UserPromptSubmit</code></td><td>when you send something</td><td>add the time or the branch</td></tr><tr><td><code>PreToolUse</code></td><td><b>before</b> a step</td><td>check it, stop it</td></tr><tr><td><code>PostToolUse</code></td><td><b>after</b> a step</td><td>format, check quickly</td></tr><tr><td><code>Stop</code></td><td>when it wants to finish</td><td>"Are the tests green?"</td></tr><tr><td><code>Notification</code></td><td>when it's waiting for you</td><td>a sound, a message</td></tr></table></div>
`
    },
    {
      heading: 'How it talks',
      html: `
<p>A hook gets a small parcel of JSON on its standard input: which step, which file, which command. And it answers with its <b>exit code</b>:</p>
<ul><li><b>0</b>: all fine, carry on</li><li><b>2</b>: stop! What it wrote to the error output is read by the agent</li><li>anything else: the hook itself had a problem. A note, and <b>the work goes on</b></li></ul>
<p>The last line is important. A hook that crashes <b>doesn't protect</b> you.</p>
`,
      tip: 'Hooks are yours, but they run with your rights. Whoever can write in <code>.claude/settings.json</code> can start programs on your computer. So that file gets reviewed like code (Lesson 13.6).'
    }
  ],
  exercises: [
    {
      id: 'always-not-usually-1',
      title: 'At which moment?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['PostToolUse', 'PreToolUse', 'Stop', 'SessionStart', 'Notification'],
      items: [
      { text: 'Format the file that has just been changed', bucket: 'PostToolUse', why: 'After the step' },
      { text: 'Don\'t let any command touch data/market.db', bucket: 'PreToolUse', why: 'Before, afterwards is too late' },
      { text: 'Run the check before it says "finished"', bucket: 'Stop', why: 'When it wants to stop' },
      { text: 'Start the practice database', bucket: 'SessionStart', why: 'Once, at the beginning' },
      { text: 'Play a sound when it\'s waiting for an answer', bucket: 'Notification', why: 'So that you can do something else' }
    ]
    }
  ],
  quiz: [
    { q: 'Who starts a hook?', options: ['The model, when it thinks it makes sense', 'The tool itself, at a fixed moment', 'You, by hand'], answer: 1, explain: 'That\'s why it can\'t be forgotten.' },
    { q: 'A hook ends with exit code 2 before a step. What happens?', options: ['The step is stopped, and the agent reads the reason', 'Nothing', 'The session ends, and you have to start it again by hand'], answer: 0, explain: '0 means carry on, 2 means stop.' },
    { q: 'Your protecting hook crashes with exit code 1. Is the step stopped?', options: ['Yes, to be on the safe side: any error in a hook stops everything', 'No, the work goes on. That\'s why hooks need to be tested', 'Only at night'], answer: 1, explain: 'A crash is not a "no".' }
  ],
  project:
  {
    id: 'always-not-usually-p',
    title: 'What has to happen always?',
    instructions: `<p>Look for candidates in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things that the agent "usually" does', placeholder: '...', rows: 4 }, { label: '2. For which one is "usually" not good enough?', placeholder: '...', rows: 4 }, { label: '3. At which moment would the hook have to fire?', placeholder: '...', rows: 4 }, { label: '4. What does the agent read when it\'s stopped?', placeholder: '...', rows: 4 }],
    checklist: ['It\'s really about "always", not about "it\'d be nice"'],
    model: `<p><b>Usually:</b> format, run the check, not touch the photos.</p>
<p><b>Not enough:</b> the photos. There's only one copy.</p>
<p><b>Moment:</b> before each step that writes.</p>
<p><b>It reads:</b> "public/photos is only changed by Anna. Put new pictures in public/new instead."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'ending-and-returning',
  title: 'Ending and coming back',
  summary: 'Name it, clear it, hand it over, and find your way back tomorrow.',
  sections: [
    {
      heading: 'How to end well',
      html: `
<p>A session is over when the task is over, not when your day is. To end it properly:</p>
<ol><li><b>Look at the diff</b> and run the check once more</li><li><b>Commit.</b> What isn't in Git doesn't exist (Chapter 4)</li><li><b>Write down what's open</b>, in two or three lines, if something is open</li><li><b>Then close it</b>, or <code>/clear</code> for the next task</li></ol>
`
    },
    {
      heading: 'Three ways to go on',
      html: `
<ul><li><b>Same task, tomorrow:</b> pick up the session again. In Claude Code, <code>claude --continue</code> takes the latest one, <code>--resume</code> lets you choose. Give it a name so that you can find it</li><li><b>New task:</b> new session. Always. The old conversation would only be in the way</li><li><b>Same task, but muddled:</b> a new session with a short handover (Lesson 6.6). Often better than going on in the muddle</li></ul>
`,
      tip: 'Name sessions after the task, not the date: "closing-time" can still be found next week, "tuesday-2" can\'t.'
    }
  ],
  exercises: [
    {
      id: 'ending-and-returning-1',
      title: 'Go on, or start anew?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Same session', 'New session'],
      items: [
      { text: 'Yesterday the test for the closing time was half finished', bucket: 'Same session', why: 'Same task, the knowledge is still useful' },
      { text: 'The closing time is done, now the logo is due', bucket: 'New session', why: 'Nothing from before helps here' },
      { text: 'After three wrong attempts, the agent mixes up old and new names', bucket: 'New session', why: 'The muddle is in the conversation. Leave it behind' },
      { text: 'You\'ve read the diff and found a small thing to correct', bucket: 'Same session', why: 'It knows exactly what it has just done' },
      { text: 'Somebody else is to review the change', bucket: 'New session', why: 'Fresh eyes are the point here (Lesson 10.5)' }
    ]
    },
    {
      id: 'ending-and-returning-2',
      title: 'Two lines for tomorrow',
      instructions: `<p>It's 17:25. The agent has written the closing time and its test. Not done yet: the text on the page still shows Thursday. And you found out that Mara wants the <i>old</i> time on public holidays, but she's still deciding on which ones. Write the note for tomorrow.</p>`,
      kind: 'doc',
      title: 'Note for tomorrow',
facts: '<b>How things stand</b><ul><li>Branch: <code>closing-time</code>, everything committed</li><li>Done: the rule in <code>src/closing.js</code>, with a test, green</li><li>Open: the text on the page (<code>src/pages/start.js</code>) still says Thursday</li><li>Waiting: which public holidays? Mara decides</li></ul>',
parts: [
  { id: 'done', label: 'Done', rows: 2, need: [[['closing'], 'What is finished'], [['test', 'green', 'commit'], 'How you know']] },
  { id: 'next', label: 'The next step', hint: 'So clear that you could start at once', rows: 2, need: [[['start.js', 'page', 'text'], 'The place'], [['friday', '18'], 'What it should say']] },
  { id: 'open', label: 'Open question', rows: 2, need: [[['holiday'], 'The question'], [['mara'], 'Who decides it']] }],
check: ['I\'d understand it even after a week on holiday'],
      solution: `done: The closing rule is in src/closing.js with a test. All green, committed on the branch closing-time.
next: In src/pages/start.js the text still says Thursday. It must say "Friday, 18:00".
open: On which public holidays does the old time apply? Mara decides. Don't build anything for it yet.`
    }
  ],
  quiz: [
    { q: 'When does a session end?', options: ['When the task is finished', 'When the day is over', 'Never'], answer: 0, explain: 'One task, one session.' },
    { q: 'You start on a completely different task. What do you do?', options: ['Go on in the same session, it knows the project already', 'Start a new session', 'Ask the agent to forget everything'], answer: 1, explain: 'The old conversation costs tokens and distracts.' },
    { q: 'What must not exist only in the conversation?', options: ['Jokes', 'The name of the model', 'What\'s finished, and what\'s still open'], answer: 2, explain: 'Conversations get cleared. Commits and notes stay.' }
  ],
  project:
  {
    id: 'ending-and-returning-p',
    title: 'Your closing time',
    instructions: `<p>Write down your own small ritual for the end of a session, and try it out today.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My three or four steps', placeholder: '...', rows: 4 }, { label: '2. Where do my notes for tomorrow go?', placeholder: '...', rows: 4 }, { label: '3. How do I name sessions and branches?', placeholder: '...', rows: 4 }, { label: '4. Tried it today: how long did it take?', placeholder: '...', rows: 4 }],
    checklist: ['It takes less than five minutes', 'After it, nothing important is only in the conversation'],
    model: `<p><b>Steps:</b> read the diff, npm run check, commit, two lines in NOTES.md.</p>
<p><b>Place:</b> NOTES.md in the project, not on my desk. The agent can read it too.</p>
<p><b>Names:</b> the same for both: closing-time.</p>
<p><b>Today:</b> three minutes. The next morning, I'd have paid twenty for it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

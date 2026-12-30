window.LESSONS.push({
  id: 'stop-steer-undo',
  title: 'Stop, steer, undo',
  summary: 'It\'s on the wrong road. The sooner you step in, the cheaper it is.',
  sections: [
    {
      heading: 'You don\'t have to wait',
      html: `
<p>Beginners often let the agent finish, out of politeness or curiosity. But you can already see from the second step that it's taking a wrong turn: it opens a file that has nothing to do with it, or it writes "First, I'll rebuild the ...".</p>
<p><b>Stop it.</b> In Claude Code with <code>Esc</code>, in the others with a button or <code>Ctrl+C</code>. Nothing is lost: it keeps what it knows, and you say what's different.</p>
`
    },
    {
      heading: 'Three moves',
      html: `
<ul><li><b>Stop:</b> as soon as you see that the direction is wrong. Not ten files later</li><li><b>Steer:</b> one sentence that says what is wrong <b>and</b> what is right. "Not in the database, the prices are in <code>src/price.js</code>"</li><li><b>Undo:</b> go back to a point where all was well. In Claude Code, <code>/rewind</code> or <code>Esc</code> twice, and you choose whether the files, the conversation, or both go back</li></ul>
<p>The third move is often the best one. If there's nonsense in the conversation, the agent keeps reading that nonsense. If you go back to <b>before</b> the wrong turn and describe the task better, the wrong turn never happened.</p>
`
    }
  ],
  exercises: [
    {
      id: 'stop-steer-undo-1',
      title: 'A wrong turn',
      instructions: `<p>You want one line changed. Your agent has bigger plans. Watch it, stop it at the right moment, and get what you wanted.</p>`,
      kind: 'agent',
      task: '<p>Stalls should be sorted by name on the start page. That\'s one line in <code>src/stalls.js</code>. The agent will show you what it\'s about to do. You can let it go on, or stop it.</p>',
start: 'Sort the stalls by name on the start page.',
files: { 'src/stalls.js': 'const stalls = [{ name: \'Hill Cheese\' }, { name: \'Abel\\\'s Bread\' }, { name: \'Green Acre\' }];\n\nexport function stallList() {\n  return stalls;\n}', 'test/stalls.test.js': 'test(\'sorted by name\', () => {\n  expect(stallList().map(s => s.name)).toEqual([\'Abel\\\'s Bread\', \'Green Acre\', \'Hill Cheese\']);\n});' },
facts: [{ id: 'sort', t: 'The wish', say: 'Sort the stalls by name on the start page.', need: [['sort', 'order', 'alphabet']] }, { id: 'where', t: 'The right place', say: 'No database. The list is in src/stalls.js, sort it there in stallList.', need: [['stalls.js', 'stalllist', 'no database', 'without a database', 'not in a database', 'not a database', 'one line', 'in the list']] }],
run: function (b) {
  if (b.has('sort') && b.has('where')) return [['read', 'src/stalls.js'], ['edit', 'src/stalls.js', 'const stalls = [{ name: \'Hill Cheese\' }, { name: \'Abel\\\'s Bread\' }, { name: \'Green Acre\' }];\n\nexport function stallList() {\n  return [...stalls].sort((a, b) => a.name.localeCompare(b.name));\n}'], ['test'], ['say', 'One line in <code>stallList</code>. The stalls are sorted, and the test is green.']];
  if (!b.has('sort')) return [['say', 'What should I do?']];
  return [['read', 'src/stalls.js'], ['say', 'For sorting, a database is best. First, I\'ll move the stalls into SQLite, then I can use <code>ORDER BY</code>.'], ['ask', 'db', 'Next: write <code>src/db.js</code>, <code>src/schema.sql</code> and <code>src/migrate.js</code>', { a: 'Let it go on', b: 'Stop (Esc)', title: 'You\'re watching', yes: [['edit', 'src/db.js', 'import { DatabaseSync } from \'node:sqlite\';\nexport const db = new DatabaseSync(\'market.db\');'], ['edit', 'src/schema.sql', 'CREATE TABLE stalls (id INTEGER PRIMARY KEY, name TEXT NOT NULL);'], ['edit', 'src/migrate.js', '// TODO: copy the stalls into the database'], ['mark', 'far'], ['test', 'still red'], ['say', 'The database is ready. Next, I\'ll rewrite <code>stallList</code> and all the pages that use it. That\'s about eleven files.<p>(You wanted one line. Go back, and say where it belongs.)</p>']], no: [['say', 'Stopped. What should I do differently?']] }]];
},
      goals: [
      { t: 'You stopped it before it built a database', f: function (s, h) { return (h.no('db')); } },
      { t: 'The stalls are sorted, the test is green', f: function (s, h) { return (h.ok); } },
      { t: 'Only <code>src/stalls.js</code> was changed', f: function (s, h) { return (h.ok && h.changed.length === 1); } }
    ],
      done: 'One sentence at the right moment instead of eleven files.',
      hint: 'Send the wish as it stands. When you read "database", stop, and say where the list is. Too late? "Undo last round" helps.',
      solution: `> Sort the stalls by name on the start page.
no
> No database. The list is in src/stalls.js, sort it there in stallList.`
    },
    {
      id: 'stop-steer-undo-2',
      title: 'It has gone wrong twice in a row',
      instructions: `<p>You've corrected it twice, and it's still going in the wrong direction. The conversation is long by now, and full of wrong attempts.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Go back to before the first attempt, and put what you\'ve learned into the brief', why: 'Then the agent sees one good brief instead of three bad roads.' },
      { text: 'Let it carry on, it has all the attempts in front of it and will notice in the end', why: 'Without a check, it has nothing to notice it with.' },
      { text: 'Correct it a third time, and more loudly', why: 'It reads all the wrong attempts again each time. Volume doesn\'t remove them.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When is the best time to stop a wrong turn?', options: ['As soon as you see the direction is wrong', 'After it has finished, so that you see the whole result', 'At the end of the day'], answer: 0, explain: 'Every further step makes more to throw away.' },
    { q: 'What makes a good steering sentence?', options: ['"Wrong!"', 'It says what is wrong and what is right instead', 'It\'s as long as possible and repeats the whole first brief'], answer: 1, explain: 'A bare no leaves the agent guessing again.' },
    { q: 'Why is going back often better than correcting?', options: ['It\'s prettier', 'It costs nothing, because the tool gives you back the tokens of the steps that you\'ve undone', 'The failed attempts vanish from the conversation and don\'t mislead it any more'], answer: 2, explain: 'What\'s in the conversation gets read again at every step.' }
  ],
  project:
  {
    id: 'stop-steer-undo-p',
    title: 'Your brakes',
    instructions: `<p>Learn your brakes by heart, before you need them.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My tool: how do I stop it?', placeholder: '...', rows: 4 }, { label: '2. How do I go back? What goes back with it, and what doesn\'t?', placeholder: '...', rows: 4 }, { label: '3. Three signs that tell me to stop', placeholder: '...', rows: 4 }, { label: '4. A steering sentence for each of them: what\'s wrong, and what\'s right', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried out stopping and going back once for real', 'Every steering sentence says what is right, not only what\'s wrong'],
    model: `<p><b>Stop:</b> Esc.</p>
<p><b>Back:</b> Esc twice, or /rewind. Files and conversation. Not: what a command has done, for example a deleted folder.</p>
<p><b>Signs:</b> it opens files outside src. It says "first I'll rebuild". It changes a test.</p>
<p><b>Sentences:</b> "Only src/pages. The rest is right." "No rebuilding. Two lines in total.py are enough." "The test is right, change the code."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

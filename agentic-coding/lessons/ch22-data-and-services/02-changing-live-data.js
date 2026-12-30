window.LESSONS.push({
  id: 'changing-live-data',
  title: 'Changing a live structure',
  summary: 'Backups, small migrations, and going back.',
  sections: [
    {
      heading: 'Repairs on a running engine',
      html: `
<p>On your computer, you change the database by deleting it and creating it anew. In production, there are 2,000 orders in it, and Ada's ordering right now. A <i>migration</i> is a small, dated script that turns the old structure into the new one, exactly once, the same everywhere.</p>
<p>Agents write migrations quickly and well. <b>What they like to forget is that something's running in the meantime.</b> "Rename the column <code>tel</code> to <code>phone</code>" is one line. In the thirty seconds between the migration and the new version of the app, the old version looks for <code>tel</code>, and every order fails.</p>
`
    },
    {
      heading: 'In five calm steps',
      html: `
<p>That's called <i>expand and contract</i>:</p>
<ol><li><b>Add</b> the new column. Nobody uses it yet. Nothing can break</li><li><b>Write both:</b> the app fills the old and the new</li><li><b>Copy</b> the old values over, in portions</li><li><b>Read the new one.</b> Watch it for a week</li><li><b>Remove</b> the old one</li></ol>
<p>Each step is its own small change, and <b>from each one, you can go back.</b> From "rename" you can't.</p>
`
    },
    {
      heading: 'The three rules for agents',
      html: `
<ul><li><b>Never directly in production.</b> An agent writes the migration, you review it, the pipeline runs it (Lesson 12.7)</li><li><b>Try it on a copy</b> with real quantities. What takes a second with 20 rows can lock the table for minutes with two million</li><li><b>A backup before that, and one that's been restored once.</b> An untested backup is a hope</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'changing-live-data-1',
      title: 'Rename a column, on a Thursday',
      instructions: `<p><code>tel</code> is to become <code>phone</code>, because everybody keeps getting it wrong. 2,000 orders, the app's running. How do you go about it?</p>`,
      kind: 'sim',
      who: 'you',
meters: { orders: ['Orders that get through', 100, '%', 0, 100], calm: ['Calm', 80], days: ['Days used', 0, 'min', 0, 12] },
scenes: {
  a: { t: 'Thursday, 16:00', p: 'The agent suggests: "ALTER TABLE customers RENAME COLUMN tel TO phone. One line, shall I run it?"', c: [ { a: 'Yes, quickly before tomorrow', e: 'orders-40 calm-40 days+1', r: 'For eleven minutes, every order fails, because the running app is looking for <code>tel</code>. Then the new version is online.', f: 'fast' }, { a: 'Not today. Add a new column, on Monday, after the market', e: 'days+4', r: 'On Friday, orders close, everything runs. On Monday, there\'s a new, empty column. Nobody notices anything.', f: 'slow' }, { a: 'Leave the name as it is, and write it down', e: 'days+0 calm+5', r: 'In AGENTS.md: "The phone number is called <code>tel</code> in the database." That\'s a decision, too!', f: 'keep', to: 'end' }] },
  b: { t: 'The next step', p: 'Now old and new values exist. What now?', c: [ { a: 'The app writes both, then the old values get copied over', e: 'days+2 calm+5', r: '2,000 rows, 100 at a time. Afterwards, a query: how many are different? None.', f: 'both' }, { a: 'Switch over straight away', e: 'orders-25 calm-20 days+1', r: 'With the old orders, the phone number is empty. Bea can\'t reach anybody.' }] },
  c: { t: 'Before the last step', p: 'Everything reads <code>phone</code>. The column <code>tel</code> is still there.', c: [ { a: 'Watch it for a week, make a backup, then remove it', e: 'days+3 calm+10', r: 'On Wednesday, you notice: Abel\'s printed list is still reading <code>tel</code>! Repaired. Then it goes.', f: 'clean' }, { a: 'Remove it at once, it\'s superfluous', e: 'orders-10 calm-25', r: 'On Friday evening, Abel\'s list has no phone numbers.' }] },
  end: { t: 'Done', p: 'The next Saturday comes.' } },
ends: [[function (m, f) { return f.clean && f.both && f.slow; }, 'good', 'Nobody noticed anything', 'That\'s the greatest compliment for a migration.'], [function (m, f) { return f.keep; }, 'mixed', 'Left alone', 'Sometimes, that\'s exactly right. The name is unattractive, but it hurts nobody.'], [function (m) { return m.orders < 70; }, 'bad', 'Eleven minutes that everybody remembers', 'One line was enough. The way back would have been longer.'], [function () { return true; }, 'mixed', 'Well, all right', 'It works. Which step was too quick?']],
      goals: [
      { t: 'Rename it without anybody noticing', f: function (s, h) { return (h.end === 'good'); } }
    ],
      hint: 'Add, write both, copy, watch, remove. And not on a Thursday.',
      solution: `2 1 1`
    }
  ],
  quiz: [
    { q: 'What\'s wrong with a simple "rename column" while the app is running?', options: ['The running version looks for the old name until the new one is online', 'It isn\'t possible in SQL: a column keeps its name for as long as the table exists', 'It\'s too slow'], answer: 0, explain: 'Every order fails in between.' },
    { q: 'Which order is the calm one?', options: ['Remove the old one, add the new one, copy the data back in', 'Add, write both, copy, read the new one, remove', 'Copy, remove, hope'], answer: 1, explain: 'There\'s a way back from every step.' },
    { q: 'What is a backup that has never been restored?', options: ['A backup', 'Superfluous', 'A hope'], answer: 2, explain: 'Try it once, before you need it.' }
  ],
  project:
  {
    id: 'changing-live-data-p',
    title: 'Your next change',
    instructions: `<p>Plan a change to the structure of your data.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s to change, and why?', placeholder: '...', rows: 4 }, { label: '2. The steps: add, both, copy, read, remove', placeholder: '...', rows: 4 }, { label: '3. How do you get back from each step?', placeholder: '...', rows: 4 }, { label: '4. When was the last backup restored, just to test it?', placeholder: '...', rows: 4 }, { label: '5. When do you do it, and when definitely not?', placeholder: '...', rows: 4 }],
    checklist: ['Every step is its own small change', 'I\'ve tried it on a copy'],
    model: `<p><b>Change:</b> the place becomes hall and town, two fields.</p>
<p><b>Steps:</b> new fields, fill both, copy 143 concerts (by hand, together with Anna), read, remove.</p>
<p><b>Back:</b> until step 4, the old field is still complete.</p>
<p><b>Backup:</b> never restored! Done today. 20 minutes, and it worked.</p>
<p><b>When:</b> in August. Never in December.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

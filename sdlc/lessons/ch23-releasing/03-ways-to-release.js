window.LESSONS.push({
  id: 'ways-to-release',
  title: 'Ways to release',
  summary: 'All at once, step by step, or side by side, and always with a way back.',
  sections: [
    {
      heading: 'How do you change the wheel while driving?',
      html: `
<p>Way | How it works | Good for | Watch out <b>All at once</b> | Off, exchange, on | Small tools, at night | Closed in the meantime, everybody gets the fault <b>Rolling</b> | One machine after the other | Several machines | For a while, old and new run together <b>Blue-green</b> | A second, complete house. Then the signpost is turned | A quick way back | Double the cost for a while <b>Canary</b> | First 5 of 100 visitors, then 25, then all | Risky changes | You need numbers to compare <b>Feature flag</b> | Everything's there, but switched off | Deciding when, and for whom | Old switches have to be cleared away</p>
`
    },
    {
      heading: 'The way back',
      html: `
<p>Every release needs an answer to: <b>"And if it goes wrong?"</b> There are three:</p>
<ul><li><b>Roll back:</b> the old version again. Fast, <i>if</i> the database still suits it.</li><li><b>Switch off:</b> just the new part. Faster still.</li><li><b>Roll forward:</b> repair it and release again. Sometimes the only way, for example with apps in the stores.</li></ul>
<p>The database is the tricky one. If the new version has deleted a column, the old one can't live with it any more. So tables are changed in <b>small steps</b>: first add, then use, and only weeks later take away. In between, both versions work.</p>
`,
      tip: 'Decide on the limit beforehand: "If more than 2 of 100 bookings fail within 10 minutes, we go back." Then nobody needs to be brave at the wrong moment.'
    }
  ],
  exercises: [
    {
      id: 'ways-to-release-1',
      title: 'Rename a column without a pause',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Add the new column, the old one stays', 'Write into both, still read from the old one', 'Copy the old values over', 'Read from the new one', 'Stop writing into the old one, and wait for two weeks', 'Delete the old column']
    },
    {
      id: 'ways-to-release-2',
      title: 'The canary sings',
      instructions: `<p>5 of 100 visitors have the new version. With them, 6% of the bookings fail, normally it's 2%. It's been running for eight minutes, with 30 bookings so far.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Give it to all, then the numbers are clearer', why: 'Yes, clearly worse for everybody.' },
      { text: 'Carry on, 6% isn\'t much', why: 'Three times as many as normal.' },
      { text: 'Back at once and look for someone to blame', why: 'Back is all right. The second half isn\'t.' },
      { text: 'Hold it at 5%, back if it\'s still like that after 100 bookings, and look at the two failed ones now', why: '6% of 30 is 2 people. That can be chance. But it isn\'t allowed to grow until you know.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What\'s a canary release?', options: ['The new version goes to a few people first, and numbers decide whether to go on', 'A release for bird lovers', 'A release at five in the morning'], answer: 0, explain: 'Named after the birds that warned miners.' },
    { q: 'When is rolling back not possible?', options: ['On Tuesdays', 'When the new version has changed the data so that the old one can\'t live with it', 'When it\'s been longer than an hour'], answer: 1, explain: 'So add first, take away much later.' },
    { q: 'When do you decide what "it went wrong" means?', options: ['When it goes wrong', 'In the meeting afterwards', 'Before the release, with a number'], answer: 2, explain: 'In the middle of it, everybody hopes.' }
  ],
  project:
  {
    id: 'ways-to-release-p',
    title: 'Your way out, and your way back',
    instructions: `<p>Plan the next release of your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which way of releasing? Why?', placeholder: '...', rows: 4 }, { label: '2. Who gets it first?', placeholder: '...', rows: 4 }, { label: '3. Which number do you look at, and what\'s the limit?', placeholder: '...', rows: 4 }, { label: '4. The way back, step by step, with minutes', placeholder: '...', rows: 4 }, { label: '5. What happens to data that came in with the new version?', placeholder: '...', rows: 4 }],
    checklist: ['The way back has been tried out', 'The limit was set beforehand', 'The old version can live with the changed database'],
    model: `<p><b>Way:</b> all at once, on Monday, when we're closed.</p>
<p><b>First:</b> Karl, for an hour, with real tools.</p>
<p><b>Number:</b> how many borrowings can't be saved? Limit: one.</p>
<p><b>Back:</b> start the old folder. 2 minutes. Tried.</p>
<p><b>Data:</b> the new column stays empty for the old version, that doesn't bother it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

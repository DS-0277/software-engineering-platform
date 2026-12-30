window.LESSONS.push({
  id: 'you-are-the-bottleneck',
  title: 'You are the bottleneck',
  summary: 'Attention, review and how many are really useful.',
  sections: [
    {
      heading: 'More agents, less finished',
      html: `
<p>One agent produces a change in twenty minutes. You need fifteen to review it properly. With one agent, you wait. With two, it fits just about. With six, there are four in the queue at any time, and with each new question, you have to think: "What was this one about again?"</p>
<p>Whoever then reviews faster hasn't solved the problem but hidden it (Lesson 10.1).</p>
`
    },
    {
      heading: 'Signs that it\'s too many',
      html: `
<ul><li>You approve without having read</li><li>You read the same question three times</li><li>The oldest open change is from Tuesday</li><li>You start a new one because reviewing is boring</li></ul>
`
    },
    {
      heading: 'What helps',
      html: `
<ul><li><b>A limit.</b> At most two or three open changes. If the limit is reached, no new one starts: review first (as on a Kanban board)</li><li><b>Smaller changes,</b> they're quicker to review than one large one</li><li><b>Different speeds.</b> One that needs you, one that runs by itself for a long time</li><li><b>Fixed times</b> for questions, instead of being called every four minutes</li><li><b>Better proof.</b> What the check proves, you don't have to</li></ul>
`,
      tip: 'The question isn\'t "How many agents can I run?" but "How many changes can I be responsible for today?"'
    }
  ],
  exercises: [
    {
      id: 'you-are-the-bottleneck-1',
      title: 'One day, up to eight agents',
      instructions: `<p>Tuesday, 9:00. Seven tasks are waiting. How many agents do you start?</p>`,
      kind: 'sim',
      who: 'you',
meters: { done: ['Finished and reviewed', 0, 'min', 0, 8], open: ['Waiting for you', 0, 'min', 0, 8], head: ['Clear head', 80] },
scenes: {
  start: { t: '9:00', p: 'Seven tasks on the list. The coffee is fresh.', c: [ { a: 'Start all seven at once', e: 'open+6 head-25', r: 'By 9:40, five are finished and two have questions. All of them want something from you.', f: 'many' }, { a: 'Two: a tricky one here, a clear one in the cloud', e: 'open+1 done+1', r: 'The clear one finishes by itself at 9:35. You were able to concentrate on the tricky one.', f: 'two' }, { a: 'One, and watch it', e: 'done+1 head-5', r: 'That works. But you spent half the time looking at a cursor.', f: 'one' }] },
  ten: { t: '10:30', p: 'A message from Mara: "Is the list for Saturday ready?" And there are changes waiting for a review.', c: [ { a: 'Quickly approve what\'s green', e: 'open=0 done+4 head+5', later: [1, 'done-3 open+2 head-30', 'One of them had changed the closing time to "from 18:00". Mara got calls from customers. Three changes had to be taken back.'], r: 'The queue is empty. That feels good.' }, { a: 'No new agent until everything\'s been reviewed', e: 'open=1 done+2 head-10', r: 'It takes an hour. In the second one, you find a time zone mistake.', f: 'limit' }, { a: 'Start two more, so that they\'re finished when you get round to it', e: 'open+2 head-20', r: 'Now you no longer know which one the question about the font belongs to.' }] },
  noon: { t: '14:00', p: 'The low point after lunch. What now?', c: [ { a: 'Review two small ones, then one new, clear task', e: 'done+2 open-1 head+5', r: 'Small changes can be managed even after lunch.' }, { a: 'Three new ones. Reviewing is boring', e: 'open+3 head-20', r: 'Three more that want something.' }, { a: 'Improve the check, so that it finds the time zone mistake by itself', e: 'done+1 head+5', r: 'The next change of this kind reports itself.', later: [1, 'done+1', 'The new check found the same mistake in another change, without you.'] }] },
  end: { t: '17:30', p: 'Knocking-off time.' } },
ends: [[function (m) { return m.done >= 4 && m.open <= 2 && m.head >= 50; }, 'good', 'A good day', 'Few started, a lot finished. And you know what\'s in each change.'], [function (m) { return m.open >= 5 || m.head < 30; }, 'bad', 'Everything started, little finished', 'The agents were fast. You were the narrow place, and nobody protected it.'], [function () { return true; }, 'mixed', 'All right', 'Some of it\'s finished. Where did the queue come from?']],
      goals: [
      { t: 'Finish the day with a clear head and few open changes', f: function (s, h) { return (h.end === 'good'); } }
    ],
      hint: 'Don\'t start more than you can review.',
      solution: `2 2 1`
    }
  ],
  quiz: [
    { q: 'Why does the sixth agent often bring nothing?', options: ['Because reviewing takes as long as before, and only the queue grows', 'Because six is an unlucky number', 'Because the computer is too slow for six, and each one has to wait for the others'], answer: 0, explain: 'You are the narrow place.' },
    { q: 'What\'s a good limit?', options: ['Never fewer than five', 'Two or three open changes. Then review first', 'As many as the plan allows'], answer: 1, explain: 'Finishing beats starting.' },
    { q: 'What widens the narrow place, without reading less carefully?', options: ['Approving everything that\'s green', 'More coffee', 'Smaller changes and better automatic checks'], answer: 2, explain: 'What the check proves, you don\'t have to.' }
  ],
  project:
  {
    id: 'you-are-the-bottleneck-p',
    title: 'Your limit',
    instructions: `<p>Work out how many agents are useful for you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How long does an agent take for a typical change?', placeholder: '...', rows: 4 }, { label: '2. How long do you need for the review?', placeholder: '...', rows: 4 }, { label: '3. So how many at most?', placeholder: '...', rows: 4 }, { label: '4. Your limit for open changes', placeholder: '...', rows: 4 }, { label: '5. What do you do while they\'re working?', placeholder: '...', rows: 4 }],
    checklist: ['The limit is written down somewhere', 'I know what I\'ll do when it\'s reached'],
    model: `<p><b>Agent:</b> 15 minutes.</p>
<p><b>Me:</b> 10, for dates rather 15.</p>
<p><b>So:</b> one and a half. That means two, if one of them is boring.</p>
<p><b>Limit:</b> two open changes.</p>
<p><b>Meanwhile:</b> write the next brief. Or practise the piano.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

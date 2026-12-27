window.LESSONS.push({
  id: 'conflict',
  title: 'Conflict',
  summary: 'Causes and five responses.',
  sections: [
    {
      heading: 'Where it comes from',
      html: `
<p>Conflicts in projects seldom begin with "bad people". Mostly it's one of these:</p>
<ul><li><b>Scarcity:</b> one crane, two jobs.</li><li><b>Goals:</b> sales wants quick, safety wants safe. Both are doing their job.</li><li><b>Unclear roles:</b> who decides on this?</li><li><b>Different information:</b> she knows about the leak, he doesn't.</li><li><b>Working styles:</b> one writes, the other calls.</li></ul>
<p>If you find the cause, you've usually found half of the solution. New information can be shared in five minutes. A quarrel about character lasts for years.</p>
`
    },
    {
      heading: 'Five responses',
      html: `
<p>Kenneth Thomas and Ralph Kilmann arranged them by two questions: how important is my concern, how important is yours (and the relationship)?</p>
<div class="tbl"><table><tr><th>Response</th><th>Good when</th><th>Danger</th></tr><tr><td><b>Avoid</b></td><td>trivial, or both are furious: until tomorrow</td><td>it stays under the carpet</td></tr><tr><td><b>Give way</b></td><td>it's much more important to the other person</td><td>you always give way</td></tr><tr><td><b>Compete</b></td><td>safety, law, no time</td><td>relationship damaged</td></tr><tr><td><b>Compromise</b></td><td>time's short, both can live with half</td><td>nobody's happy</td></tr><tr><td><b>Solve it together</b></td><td>important to both</td><td>takes time</td></tr></table></div>
<p>None is always right. But if you only ever use one, you've got a habit instead of a decision.</p>
`,
      tip: 'The magic sentence: "What are you afraid will happen?" Behind a hard position there\'s almost always a worry, and worries can be talked about.'
    }
  ],
  exercises: [
    {
      id: 'conflict-1',
      title: 'Which response fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Compete (insist)', 'Give way', 'Avoid (for now)', 'Solve it together'],
      items: [
      { text: 'Somebody wants to work on the roof without a harness', bucket: 'Compete (insist)', why: '' },
      { text: 'The law forbids it', bucket: 'Compete (insist)', why: '' },
      { text: 'It\'s a matter of taste, and it\'s the other person\'s room', bucket: 'Give way', why: '' },
      { text: 'Both are shouting, and lunch is in ten minutes', bucket: 'Avoid (for now)', why: '' },
      { text: 'Both concerns are important, and there\'s a day\'s time', bucket: 'Solve it together', why: '' },
      { text: 'The two will be working together for another year', bucket: 'Solve it together', why: '' }
    ]
    },
    {
      id: 'conflict-2',
      title: 'Copied in',
      instructions: `<p>Lee writes to you, with the whole team copied in: "Omar's delivered the wrong lamps AGAIN." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask Lee to be more polite.', why: 'He may well deserve that. But first the lamps.' },
      { text: 'Answer, all copied in: "Omar, please comment."', why: 'Now it\'s a public trial.' },
      { text: 'Call both. Then write to everybody in two lines what happens now.', why: 'The quarrel gets smaller, the information stays.' },
      { text: 'Ignore it.', why: 'Omar\'s writing already.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Somebody wants to go onto the roof without a harness. Which response?', options: ['Compromise', 'Avoid', 'Insist (compete)', 'Give way'], answer: 2, explain: 'With safety, there\'s nothing to negotiate.' },
    { q: 'What do you do first when two good people have fallen out?', options: ['Decide who\'s right', 'Listen to each separately and find out what\'s behind it', 'Move one of them', 'Discuss it in the team meeting'], answer: 1, explain: 'They\'re often quarrelling about two different things.' },
    { q: 'What\'s the weakness of a compromise?', options: ['It takes a long time', 'Both get only half, and perhaps there was a solution that would have satisfied both', 'It\'s unfair', 'It\'s never accepted'], answer: 1, explain: 'Good when time\'s short, second best otherwise.' }
  ],
  project:
  {
    id: 'conflict-p',
    title: 'A quarrel, looked at calmly',
    instructions: `<p>Take a conflict that isn't too painful.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s the position of each? (what they say)', placeholder: '...', rows: 4 }, { label: '2. What\'s behind it? (what they\'re worried about)', placeholder: '...', rows: 4 }, { label: '3. Which cause: scarcity, goals, roles, information, style?', placeholder: '...', rows: 4 }, { label: '4. Which of the five responses did you use, and which would you choose today?', placeholder: '...', rows: 4 }],
    checklist: ['I can explain the other side so that they\'d nod', 'I\'ve found a cause that isn\'t a character flaw', 'Today I\'d do at least one thing differently'],
    model: `<p><b>Positions:</b> My wife: window open at night. I: closed.</p>
<p><b>Behind it:</b> She gets headaches from stuffy air. I can hear the tram from five o'clock on.</p>
<p><b>Cause:</b> scarcity. One window, two needs.</p>
<p><b>Response so far:</b> competing, by getting up secretly. Embarrassing.</p>
<p><b>Today:</b> solve it together. Window wide open for 20 minutes before bed, then closed, and the door open. We've been sleeping well for a year.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

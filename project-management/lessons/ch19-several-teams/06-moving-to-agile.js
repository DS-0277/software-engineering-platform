window.LESSONS.push({
  id: 'moving-to-agile',
  title: 'Moving a company to agile',
  summary: 'Resistance, small starts and patience.',
  sections: [
    {
      heading: 'Why it goes wrong',
      html: `
<p>"From 1 January, we'll be agile." There's a kick-off event with sandwiches, training, new names. After six months, everything's as before, only the meetings are called something else. Reasons that come up again and again:</p>
<ul><li>Nobody has said <b>what for</b>. "In order to be agile" isn't a reason.</li><li>Everything <b>at once</b> instead of beginning small.</li><li><b>The teams</b> are supposed to change, the bosses aren't. Whoever goes on demanding a fixed list with a date will get one.</li><li>Fear: "What will become of me?" A department head has built up 15 years of experience with plans.</li></ul>
`
    },
    {
      heading: 'Resistance is information',
      html: `
<p>People don't resist change. They resist <b>being changed</b>. Behind a "that won't work here" there's usually something you ought to know: the last four initiatives that fizzled out. An audit that nobody told you about. Worry about one's own job.</p>
<p>Ask. "What would have to happen for this to go wrong?" is the best question to the greatest sceptic.</p>
`,
      tip: 'Don\'t talk about "agile" at all. Say: "Orders take nine days. Shall we try something out for four weeks?" Nobody\'s against that.'
    }
  ],
  exercises: [
    {
      id: 'moving-to-agile-1',
      title: '"We\'ve always done it this way"',
      instructions: `<p>What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing.', why: 'They\'ll notice that you\'re not taking them seriously.' },
      { text: '"The management wants it."', why: 'Then they\'ll wait until the management changes.' },
      { text: '"Then it\'s high time!"', why: 'Now they\'ll defend it.' },
      { text: '"What\'s good about it? What mustn\'t get lost?"', why: 'You learn why it\'s like that, and those who know it best are helping you.' }
    ],
      answer: 3
    },
    {
      id: 'moving-to-agile-2',
      title: 'A small start',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Say what for: what should be better for customers?', 'Find a team that wants to and has a real problem', 'Make the present state visible and measure it', 'Clear one obstacle away that only the bosses can remove', 'Show the result, let the team tell the story itself', 'Win over the next two teams']
    }
  ],
  quiz: [
    { q: 'What\'s the best beginning for a change in a large company?', options: ['Everybody at once', 'One team that wants to and has a real problem', 'A handbook', 'The best team'], answer: 1, explain: 'Small, voluntary, with a visible use.' },
    { q: '"We tried that before, in 2015." What do you do?', options: ['Explain that this is different', 'Ask what happened then', 'Ignore it', 'Replace the person'], answer: 1, explain: 'Resistance is information.' },
    { q: 'Why does it so often stay at new words?', options: ['Because of the wrong tool', 'Because teams are meant to change, but decisions and expectations at the top stay as they were', 'Because the training was too short', 'Because agile doesn\'t work'], answer: 1, explain: 'It takes at least one decision that\'s really given away.' }
  ],
  project:
  {
    id: 'moving-to-agile-p',
    title: 'A small change at your place',
    instructions: `<p>Something that you'd like to change in a group.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What for? One sentence without a fashionable word', placeholder: '...', rows: 4 }, { label: '2. Who\'d take part voluntarily?', placeholder: '...', rows: 4 }, { label: '3. Who\'ll be against it, and what do they probably know that you don\'t?', placeholder: '...', rows: 4 }, { label: '4. The four-week experiment, and how you\'ll recognise whether it helps', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no "agile" in it anywhere', 'I\'ll talk to the greatest sceptic first', 'It can be undone'],
    model: `<p><b>What for:</b> Nobody at our club should have to do three jobs any more while others don't know how to help.</p>
<p><b>Volunteers:</b> Noor, Lee, me.</p>
<p><b>Against:</b> Gerd, the treasurer for 18 years. He probably knows why it was already tried once in 2012 and who quarrelled.</p>
<p><b>Experiment:</b> Four weeks, a list on the door: small tasks, 30 minutes at most, take one off. It helps if at least five different people take one. If not, the list goes, and nobody says anything.</p>
<p><b>Gerd says:</b> "In 2012 the tasks were too large." Thirty minutes was his idea.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

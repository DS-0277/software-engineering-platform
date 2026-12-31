window.LESSONS.push({
  id: 'every-state',
  title: 'The screen nobody drew',
  summary: 'Empty, loading, partial, error and full.',
  sections: [
    {
      heading: 'The beautiful ticket page',
      html: `
<p>Noor shows the page "My tickets": three tickets, short names, everything perfect. Theo asks: "And if there's no ticket yet?" Silence. "And with 40? And if the net's gone? And while it's loading?" The page that's been drawn is <b>one of six</b>. The developer invents the other five late at night.</p>
`
    },
    {
      heading: 'Six questions for every screen',
      html: `
<div class="tbl"><table><tr><th>State</th><th>Question</th></tr><tr><td><b>Empty</b></td><td>What do people see before anything's there?</td></tr><tr><td><b>Loading</b></td><td>What do they see in the meantime?</td></tr><tr><td><b>Partial</b></td><td>What if only half of it arrives?</td></tr><tr><td><b>Error</b></td><td>What if it goes wrong?</td></tr><tr><td><b>Ideal</b></td><td>The normal case</td></tr><tr><td><b>Full</b></td><td>What about very much, very long, very old?</td></tr></table></div>
<p>And at parts of the screen: chosen, switched off, new, expired, no permission.</p>
<p>Scott Hurff calls it the <b>UI stack</b>. The transitions matter, too: from loading to ideal without jumping, from error back to ideal without starting over.</p>
`
    },
    {
      heading: 'What does this cost?',
      html: `
<p>Draw the ideal state <b>last</b>. That sounds odd, but it saves work: if you begin with empty and full, you notice earlier which layout holds. Not every state needs a finished mockup. A sketch with two sentences is enough for the developer. What isn't allowed is <b>silence</b>.</p>
`,
      tip: 'Write the six words at the edge of every design file. A tick beside each one: drawn, described, or "can\'t happen, because ...".'
    }
  ],
  exercises: [
    {
      id: 'every-state-1',
      title: 'Which state?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Empty', 'Partial', 'Full', 'Error', 'Loading'],
      items: [
      { text: 'Marek has just installed the app', bucket: 'Empty', why: 'Nothing there yet.' },
      { text: 'The times are there, the map isn\'t', bucket: 'Partial', why: 'Half of it.' },
      { text: '214 used tickets', bucket: 'Full', why: 'Very much.' },
      { text: 'The server doesn\'t answer', bucket: 'Error', why: 'Wrong.' },
      { text: 'Two seconds after the tap', bucket: 'Loading', why: 'On the way.' },
      { text: 'A place name with 40 letters', bucket: 'Full', why: 'Very long is "extreme" as well.' }
    ]
    },
    {
      id: 'every-state-2',
      title: 'The empty state',
      instructions: `<p>"My tickets" is empty for new people. At the moment it only says "0 results". Turn it into a helpful page.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="My tickets"
  t text "My tickets" size=24 weight=700
  z text "0 results" color=soft`,
      can: { z: ['text', 'color', 'size', 'weight'] }, add: [['A sentence', 'type "Text"', 's'], ['A button', 'button "Button" w=fill', 's']], check: true,
      goals: [
      { t: 'A friendly heading says that nothing\'s there yet', f: function (s, h) { return (/no ticket|nothing|yet|empty/i.test(h.text('z')) && !/0 results/.test(h.text('z'))); } },
      { t: 'A sentence explains what will be here', f: function (s, h) { return (h.all('text').some(function (x) { return x.id !== 'z' && x.id !== 't' && (x.text || '').split(/\s+/).length >= 6; })); } },
      { t: 'One main button leads on', f: function (s, h) { return (h.all('button').filter(function (x) { return x.p.kind === 'main' && /buy|ticket|sailing|travel/i.test(x.text || ''); }).length === 1); } }
    ],
      hint: '"No tickets yet", then "As soon as you buy one, you\'ll find it here, even without a connection.", then the button "Buy a ticket" with kind main.',
      solution: `z "No tickets yet"
z weight=700 size=20 color=ink
add p text "As soon as you buy one, you'll find it here, even without a connection." in s
add b button "Buy a ticket" kind=main w=fill in s`
    },
    {
      id: 'every-state-3',
      title: 'Theo: "We only have time for the ideal state"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Two sentences for each of the others, now, in ten minutes', why: 'Cheaper than inventing them at night.' },
      { text: 'Theo should just make something up', why: 'Then you know what you\'ll get: "0 results".' },
      { text: 'Then we do the others in the second version', why: 'Everybody begins with the empty state, on day one.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How many states does a screen have at least?', options: ['One, the finished one', 'Two: works and doesn\'t work', 'Six: empty, loading, partial, error, ideal, full'], answer: 2, explain: 'And parts of the screen have some of their own.' },
    { q: 'Which state does every new person see first?', options: ['The empty one', 'The ideal one', 'The full one, because the app comes with examples that show how it works'], answer: 0, explain: 'That\'s why it deserves special care.' },
    { q: 'Only half of the data has arrived. What do you show?', options: ['An error', 'Nothing, until the rest has arrived as well and everything is complete', 'What\'s there, and an honest line about the rest'], answer: 2, explain: 'Leila only needs the 09:40.' }
  ],
  project:
  {
    id: 'every-state-p',
    title: 'Six states',
    instructions: `<p>Take the most important screen of your project and describe all six states.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Empty', placeholder: '...', rows: 4 }, { label: 'Loading', placeholder: '...', rows: 4 }, { label: 'Partial', placeholder: '...', rows: 4 }, { label: 'Error', placeholder: '...', rows: 4 }, { label: 'Ideal', placeholder: '...', rows: 4 }, { label: 'Full', placeholder: '...', rows: 4 }],
    checklist: ['Every state says how it goes on from there'],
    model: `<p><b>"This week".</b> <b>Empty:</b> "Nobody's in the house yet. Invite somebody." <b>Loading:</b> seven grey rows, the date is already there. <b>Partial:</b> names there, reminder settings not. The week can be read. <b>Error:</b> "No connection. This is how things stood yesterday at 18:00." <b>Ideal:</b> seven days, two names. <b>Full:</b> eleven flats, four kinds of bins on one day: grouped by day, the rest folded.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

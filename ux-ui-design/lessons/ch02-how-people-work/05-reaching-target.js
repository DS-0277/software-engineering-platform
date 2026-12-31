window.LESSONS.push({
  id: 'reaching-target',
  title: 'Reaching a target',
  summary: 'Big and near is quick. Small and far costs time and nerves.',
  sections: [
    {
      heading: 'A thumb on a swaying ferry',
      html: `
<p>Leila stands on deck, holds on to the rail and uses the phone with one thumb. The button for the return ticket is 20 pixels high, in the upper corner. Miss. Miss. Wrong page.</p>
<p>There's a rule for it that has been confirmed again and again since 1954, <b>Fitts's law</b>: the time to reach a target depends on its <b>distance</b> and its <b>size</b>. Far and small is slow. Near and big is quick. And doubling a small button helps more than making a big one even bigger.</p>
`
    },
    {
      heading: 'How big is big enough?',
      html: `
<p>Three numbers you'll meet everywhere:</p>
<div class="tbl"><table><tr><th>Source</th><th>Size</th><th>Meaning</th></tr><tr><td>Apple</td><td>44 × 44 points</td><td>recommended for touch on iPhones</td></tr><tr><td>Google</td><td>48 × 48 dp</td><td>recommended for Android</td></tr><tr><td>WCAG 2.2, level AA</td><td>24 × 24 pixels, or enough space around it</td><td>the <b>lower limit</b> for accessible pages</td></tr></table></div>
<p>A point, a dp and a CSS pixel are about the same for our purposes. In this course, the checker complains below 44 for buttons you touch.</p>
<p>Important: the <b>area that reacts</b> counts, not the drawing. An icon may be 24 pixels wide if the invisible area around it is 44.</p>
`
    },
    {
      heading: 'Near counts too',
      html: `
<ul><li>What follows next belongs <b>near</b> the last tap. After choosing a sailing, the button to buy shouldn't be in the other corner.</li><li>On large phones, the lower half is easy for the thumb. The upper corners aren't.</li><li><b>Dangerous things need distance.</b> "Delete" right beside "Show" is an accident waiting to happen.</li><li>With a mouse, the edges of the screen are easy targets, because the pointer can't go any further.</li></ul>
`,
      tip: 'Hold your phone in your weaker hand and use your design standing on one leg. That\'s roughly a ferry in light wind.'
    }
  ],
  exercises: [
    {
      id: 'reaching-target-1',
      title: 'Buttons for a thumb',
      instructions: `<p>Three buttons, too small and too close. Make each at least 44 high, with 8 or more between them, and move "Delete" away from the other two.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="My ticket"
  t text "Alder, 09:40" size=24 weight=700
  code img kind=plain h=120 radius=12 alt="Code for boarding"
  acts frame gap=2
    show button "Show large" h=26 size=14 fill=teal
    send button "Send to a friend" h=26 size=14 kind=second
    del button "Delete ticket" h=26 size=14 kind=second`,
      can: { acts: ['gap'], show: ['h', 'w', 'size'], send: ['h', 'w', 'size'], del: ['h', 'w', 'kind', 'size'], s: ['gap'] }, order: true, check: ['target', 'close', 'contrast'],
      goals: [
      { t: 'All three buttons are at least 44 high', f: function (s, h) { return (['show', 'send', 'del'].every(function (k) { return h.n(k).h >= 44; })); } },
      { t: 'There\'s at least 8 between "Show" and "Send"', f: function (s, h) { return (h.gap('show', 'send') >= 8 && h.gap('show', 'send') < 16); } },
      { t: '"Delete" is at least twice as far away as the other two are from each other', f: function (s, h) { return (h.gap('send', 'del') >= 2 * h.gap('show', 'send') && h.gap('send', 'del') >= 16); } }
    ],
      hint: 'Let <code>del</code> leave the group: choose it, or move it down until it\'s outside. With the solution line <code>move del to s</code> it stands alone, and the gap of the page separates it.',
      solution: `acts gap=8
show h=48 w=fill size=16
send h=48 w=fill size=16
move del to s
del h=44 size=16 kind=danger
s gap=24`
    },
    {
      id: 'reaching-target-2',
      title: 'The invisible corner',
      instructions: `<p>On the ticket screen, the "X" to close is 16 pixels wide. Noor likes how delicate it looks. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make the "X" itself 44 pixels large', why: 'That would be a very loud X.' },
      { text: 'Leave it. People can use the back gesture', why: 'Those who know it can. Many don\'t.' },
      { text: 'Keep the drawing and make the area around it 44 by 44', why: 'Looks the same, works for everybody.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does Fitts\'s law say?', options: ['Red buttons are found faster', 'Big and near targets are reached faster', 'People need the same time for every button if they know the app'], answer: 1, explain: 'Distance and size, nothing else. Colour helps to find a button, which is another matter.' },
    { q: 'An icon is drawn 24 pixels wide. How large should the area be that reacts to a finger?', options: ['24 pixels, otherwise people get confused', 'As large as the screen allows', 'About 44 pixels'], answer: 2, explain: 'The drawing may be smaller than the area.' },
    { q: 'WCAG 2.2 names 24 by 24 pixels at level AA. What does this number mean?', options: ['It\'s a lower limit', 'It\'s the ideal size for buttons on a phone', 'It\'s only for icons'], answer: 0, explain: 'For comfortable touch, Apple recommends 44 points and Google 48 dp.' },
    { q: 'Where does "Delete" belong?', options: ['Right beside the button people use most', 'A bit away from the buttons people use all the time', 'In the lower right corner, where the thumb is'], answer: 1, explain: 'Distance protects against slips.' }
  ],
  project:
  {
    id: 'reaching-target-p',
    title: 'Measure your thumb',
    instructions: `<p>Take your own phone and an app you use on the move.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which three targets do you miss most often?', placeholder: '...', rows: 4 }, { label: 'How large are they, roughly, compared with your fingertip?', placeholder: '...', rows: 4 }, { label: 'How far is the next target away, and what happens if you hit that one?', placeholder: '...', rows: 4 }, { label: 'What would you move, and what would you enlarge?', placeholder: '...', rows: 4 }],
    checklist: ['I used the phone with one hand, while standing or walking', 'I looked at the area that reacts, not only at the drawing'],
    model: `<p><b>My podcast app.</b> I miss: "15 seconds back", the X of the advertisement, and the tiny slider.</p>
<p>The X is about a third of my fingertip. Beside it is the advertisement itself, so each miss opens a shop. I doubt that's an accident.</p>
<p><b>Move:</b> nothing. <b>Enlarge:</b> the area of the X, and the slider gets a thick handle as soon as I touch it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

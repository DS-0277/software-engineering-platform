window.LESSONS.push({
  id: 'test-again',
  title: 'Test, change, test again',
  summary: 'The booking in three rounds.',
  sections: [
    {
      heading: 'The first draft is always wrong',
      html: `
<p>Not because you're bad. But because nobody can know beforehand what Marek does with two children in the queue. Good teams don't have better first drafts. They're <b>sooner at the third</b>.</p>
<p>This is what the rounds of the new booking looked like:</p>
`
    },
    {
      heading: 'Rules for the rounds',
      html: `
<ol><li><b>New people</b> in every round. Whoever has seen it before knows the way.</li><li><b>The same tasks,</b> so that you can compare. You may add new ones.</li><li><b>Change only what the findings show.</b> If you change everything at once, you don't know what helped.</li><li><b>Repair the cause, not the symptom.</b> An arrow pointing at the button says that the button's in the wrong place.</li><li><b>Note the figures</b> in each round: solved, time, the 1 to 7 question.</li></ol>
`
    },
    {
      heading: 'When do you stop?',
      html: `
<p>Not when nobody has any more problems. That never happens. You stop when</p>
<ul><li>no finding of level 4 or 3 is left,</li><li>the last round showed hardly anything new,</li><li>the goal from the brief has been reached ("under three minutes").</li></ul>
<p>After that, the real life of the product begins, and with it the real figures (Chapter 31). Testing doesn't end there. It just changes its tools.</p>
`,
      tip: 'Hang the three versions side by side on the wall. The picture tells newcomers in the team more about your work than any presentation.'
    }
  ],
  exercises: [
    {
      id: 'test-again-1',
      title: 'Round 2 to round 3',
      instructions: `<p>In round 2, two of five bought a ticket for a three-year-old, and three asked for the total. Repair exactly that, and nothing else. (To Tern: adults $18, children 4 to 15 $9, under 4 free.)</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Who's travelling?"
  t text "Who's travelling?" size=21 weight=700
  a frame dir=row justify=between align=center
    a1 text "Adults" size=17
    a2 button "−  2  +" kind=second
  c frame dir=row justify=between align=center
    c1 text "Children" size=17
    c2 button "−  1  +" kind=second
  go button "Continue" kind=main w=fill`,
      can: { a1: ['text'], c1: ['text'], go: ['text'] }, add: [['A line of text', 'text "Text"', 's']], order: true,
      goals: [
      { t: 'At "Children" it says from what age they pay', f: function (s, h) { return (/4/.test(h.text('c1'))); } },
      { t: 'It says that the smallest ones travel free', f: function (s, h) { return (h.all('text').some(function (n) { return /free/i.test(n.text) && /4|small|three/i.test(n.text); })); } },
      { t: 'The total is right: two adults, one child of nine', f: function (s, h) { return (h.all('text').some(function (n) { return /\$45\b/.test(n.text); }) || /\$45\b/.test(h.text('go'))); } },
      { t: 'The button is still at the bottom', f: function (s, h) { return (h.kids('s').indexOf('go') === h.kids('s').length - 1 && h.kids('s').length > 4); } },
      { t: 'The heading and the adults\' row are untouched', f: function (s, h) { return (h.text('t') === 'Who\'s travelling?' && h.has('a2')); }, keep: true }
    ],
      hint: '2 × $18 + $9 = $45.',
      solution: `c1 "Children 4 to 15"
add f text "Children under 4 travel free" size=16 in s
add sum text "Together $45" size=19 weight=700 in s
move go to s
go "Pay $45"`
    },
    {
      id: 'test-again-2',
      title: 'The same people again?',
      instructions: `<p>For round 2, you could invite the five from round 1. They're nice and nearby.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, new people. The others may comment on the comparison at the end', why: 'Only those who see it for the first time show whether it\'s understood.' },
      { text: 'It makes no difference', why: 'It does. The learning effect is considerable.' },
      { text: 'Yes, then you can see the progress', why: 'You see that they remember the way.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why new people in every round?', options: ['The old ones already know the way', 'The old ones no longer feel like it', 'So that you get to know as many future customers of the company as possible'], answer: 0, explain: 'Otherwise you\'re testing memory.' },
    { q: 'In round 2, new problems turn up. Is that a bad sign?', options: ['Yes, the repair was a mistake', 'Yes, it means that the first round was badly prepared', 'No, they were hidden behind the first ones'], answer: 2, explain: 'Whoever fails at the door never sees the step behind it.' },
    { q: 'When do you stop testing?', options: ['When everybody\'s satisfied', 'When nothing serious is left and the goal\'s been reached', 'After exactly three rounds with five people, as the rule says'], answer: 1, explain: 'After that, the real figures take over.' }
  ],
  project:
  {
    id: 'test-again-p',
    title: 'Your second round',
    instructions: `<p>Repair your prototype and test it again with somebody new.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you change, and because of which finding?', placeholder: '...', rows: 4 }, { label: 'The same tasks: solved? Time? 1 to 7? Before and now', placeholder: '...', rows: 4 }, { label: 'What new thing came to light that was hidden before?', placeholder: '...', rows: 4 }, { label: 'Are you finished? Why (not)?', placeholder: '...', rows: 4 }],
    checklist: ['The person was new', 'I changed only what the findings showed'],
    model: `<p><b>Changed:</b> the week now stands at the top, large: "This week, until Sunday". And a hook for the flag with "Done? Hang me on the next door."</p>
<p><b>Before / now:</b> task 1: 20 s / 4 s. Task 3: not solved / solved. Rating: 4 / 6.</p>
<p><b>New:</b> "And who's next?" The next door was obvious to me, but not to the person on the second floor.</p>
<p><b>Finished?</b> No. One more round with the numbers of the floors on it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

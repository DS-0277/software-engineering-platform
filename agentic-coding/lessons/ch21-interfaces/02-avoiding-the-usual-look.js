window.LESSONS.push({
  id: 'avoiding-the-usual-look',
  title: 'Avoiding the usual look',
  summary: 'A style of your own instead of the average.',
  sections: [
    {
      heading: 'You know it when you see it',
      html: `
<p>A purple gradient. Three cards with round corners. An icon in front of every heading. "Unleash the power of ...". Pages that agents write without instructions look alike: they are <b>the average of the internet</b>. Not ugly. Just from nobody.</p>
<p>"Make it nicer" doesn't help. That's only more of the average. What does help: <b>decisions.</b></p>
`
    },
    {
      heading: 'What a decision looks like',
      html: `
<div class="tbl"><table><tr><th>Average</th><th>A decision</th></tr><tr><td>"modern and appealing"</td><td>"like a handwritten market sign: warm paper, dark ink, one red"</td></tr><tr><td>any font</td><td>"headings in Bitter, everything else in Inter"</td></tr><tr><td>"nice colours"</td><td>five, with names: <code>paper</code>, <code>ink</code>, <code>tomato</code>, <code>leaf</code>, <code>honey</code></td></tr><tr><td>three cards next to each other</td><td>"a list, like on a blackboard. The price on the right, large"</td></tr><tr><td>shadows everywhere</td><td>"no shadows. Lines, like on a receipt"</td></tr></table></div>
<p>Then you write that down, once: a file <code>design.md</code> or the variables in <code>theme.css</code>, with <b>what you don't want.</b> "No gradients, no emoji, no icons in front of headings."</p>
`,
      tip: 'Have three different directions made, not three versions of one. "One like a blackboard, one like an old seed catalogue, one like a train timetable." Then you choose, and the winner becomes the rule.'
    }
  ],
  exercises: [
    {
      id: 'avoiding-the-usual-look-1',
      title: 'The best sentence for the style',
      instructions: `<p>Which one gives the agent the most to go on?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Like a chalk board at a market: dark green, one hand-drawn line below each heading, prices large on the right. No shadows, no icons."', why: 'You can see it before it\'s there.' },
      { text: '"Like the big shops."', why: 'Then why buy from Abel?' },
      { text: '"Make it modern, clean and professional."', why: 'That\'s what everybody writes. So that\'s what everybody gets.' },
      { text: '"Surprise me!"', why: 'You\'ll be surprised by a purple gradient.' }
    ],
      answer: 0
    },
    {
      id: 'avoiding-the-usual-look-2',
      title: 'Your design.md',
      instructions: `<p>Lay down the style for Market Day so that the next ten pages match. An agent reads it before every page.</p>`,
      kind: 'doc',
      title: 'design.md',
facts: '<b>What Mara says</b><ul><li>"It should feel like the market on a Saturday morning, not like a bank"</li><li>Warm paper, dark brown writing, one tomato red for what can be pressed</li><li>Bea is 71 and has an old phone: large writing</li><li>"Please, no little pictures everywhere"</li></ul>',
parts: [
  { id: 'feel', label: 'The feeling, in one picture', rows: 2, need: [[['like', 'as if'], 'A comparison'], [['market', 'saturday', 'stall', 'board'], 'With the market in it'], [{ not: ['modern', 'clean', 'professional'] }, 'None of the empty words']] },
  { id: 'col', label: 'Colours, with their job', rows: 3, need: [[['red', 'tomato'], 'The red'], [['press', 'button', 'click'], 'What it\'s for'], [['paper', 'brown', 'dark'], 'Background and writing']] },
  { id: 'type', label: 'Writing', rows: 1, need: [[{ number: true }, 'A minimum size in pixels']] },
  { id: 'no', label: 'What we don\'t do', rows: 2, need: [[['no', 'not', 'never'], 'Prohibitions'], [['icon', 'emoji', 'picture', 'gradient', 'shadow'], 'Which exactly?']] }],
      solution: `feel: Like a chalk board at the market on a Saturday morning: calm, warm, a little handmade.
col: paper for the background, dark brown for writing, tomato red only for things that can be pressed, like buttons and links.
type: At least 18 pixels, prices 24 pixels and bold.
no: No gradients, no shadows, no icons or emoji in front of headings, no more than one red element per screen area.`
    }
  ],
  quiz: [
    { q: 'Why do many agent pages look alike?', options: ['Without decisions, the average comes out', 'Because agents can\'t see colours', 'Because it\'s prescribed'], answer: 0, explain: 'Not ugly, only from nobody.' },
    { q: 'What helps against it?', options: ['"Make it nicer, more modern and more professional, please"', 'Concrete decisions, also about what you don\'t want', 'More shadows'], answer: 1, explain: '"Prices large on the right, no icons."' },
    { q: 'Three suggestions, please! How do you get three really different ones?', options: ['By asking three times in three new sessions, and by not telling any of them about the others', 'With "surprise me"', 'By naming three directions, for example blackboard, seed catalogue, timetable'], answer: 2, explain: 'Otherwise, you get three versions of the same thing.' }
  ],
  project:
  {
    id: 'avoiding-the-usual-look-p',
    title: 'Your style',
    instructions: `<p>Write down the style of your project, on at most one page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One comparison', placeholder: '...', rows: 4 }, { label: '2. Colours with names and jobs', placeholder: '...', rows: 4 }, { label: '3. Fonts and sizes', placeholder: '...', rows: 4 }, { label: '4. What we don\'t do', placeholder: '...', rows: 4 }, { label: '5. Have a page made with and without this file. What\'s the difference?', placeholder: '...', rows: 4 }],
    checklist: ['None of the words modern, clean, professional', 'Somebody recognises the project by the page'],
    model: `<p><b>Comparison:</b> like the programme booklet of a small church concert.</p>
<p><b>Colours:</b> <code>cream</code> background, <code>ink</code> writing, <code>wine</code> for what can be pressed.</p>
<p><b>Fonts:</b> Lora for titles, 18 pixels for text.</p>
<p><b>Not:</b> no music notes as decoration, no gradients.</p>
<p><b>Difference:</b> without it, there was a violin made of dots. With it, Anna said: "That's us."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'pairing-type',
  title: 'Two together',
  summary: 'Contrast without conflict.',
  sections: [
    {
      heading: 'Do I need two at all?',
      html: `
<p>No. One good family with several weights is enough for most products. A second one is a spice: it gives the headings a character while the text stays quiet.</p>
<p>If you take two, they should differ <b>clearly</b>. Two similar sans serifs beside each other look like a mistake, as if someone had picked the wrong one. It's like clothes: black and dark blue is unfortunate, black and sand-coloured is a decision.</p>
`
    },
    {
      heading: 'What makes a good pair',
      html: `
<ul><li><b>Different roles:</b> one for a few large words, one for everything else.</li><li><b>Clear contrast:</b> serif with sans serif, or bold and wide with light and calm.</li><li><b>Something in common:</b> a similar x-height, a similar width, a similar feeling. Then they get along.</li><li><b>Never three.</b> The third is noise. (Exception: a monospace one for codes.)</li></ul>
`
    },
    {
      heading: 'Families are the easy way',
      html: `
<p>Some typefaces exist as an <b>extended family</b>: with serifs, without, and as monospace, drawn by the same people with the same proportions (for example IBM Plex, Source, Noto). They always get on. If you're unsure: take a family like that.</p>
`,
      tip: 'Test the pair with a real page: heading, paragraph, price, button. On a poster with two words, nearly every pair works.'
    }
  ],
  exercises: [
    {
      id: 'pairing-type-1',
      title: 'Give the heading a character',
      instructions: `<p>Try it on the board: a page with one family. Give the title a second typeface (<code>serif</code>), and let the rest stay calm.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=20 gap=14 title="Summer on Tern"
  t text "Summer on Tern" size=20 weight=400 font=mono
  p text "Take the ferry at 10:15, swim at the lighthouse, and eat cake at the harbour café." size=16 font=serif lh=1.5
  pr text "Day return $36" size=16 weight=700 font=mono
  b button "See the times" kind=main w=fill`,
      can: { t: ['font', 'size', 'weight'], p: ['font'], pr: ['font', 'weight'] },
      goals: [
      { t: 'At most two typefaces on the page (the button uses sans)', f: function (s, h) { return (['t', 'p', 'pr'].map(function (k) { return h.p(k, 'font') || 'sans'; }).concat('sans').filter(function (x, i, a) { return a.indexOf(x) === i; }).length === 2); } },
      { t: 'The title has the one with character: serif', f: function (s, h) { return (h.p('t', 'font') === 'serif'); } },
      { t: 'Text and price are calm: sans', f: function (s, h) { return (['p', 'pr'].every(function (k) { return !h.p(k, 'font') || h.p(k, 'font') === 'sans'; })); } },
      { t: 'The title is clearly larger: at least 28', f: function (s, h) { return (h.p('t', 'size') >= 28); } }
    ],
      solution: `t font=serif size=34 weight=700
p font=sans
pr font=sans`
    },
    {
      id: 'pairing-type-2',
      title: 'A third typeface for the prices?',
      instructions: `<p>Priya's found "such a cute one for the prices". What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What should the prices achieve? If they\'re to stand out: bold and larger is enough."', why: 'The effect can be had without a third one.' },
      { text: 'Yes, variety is good', why: 'Three voices at once.' },
      { text: 'Only for the prices, then it\'s all right', why: 'Prices are compared. They have to be quiet and straight.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When do two typefaces go together badly?', options: ['When one of them has serifs', 'When they\'re almost alike', 'When they come from different companies or were drawn in different centuries'], answer: 1, explain: 'It then looks like a mistake.' },
    { q: 'How many typefaces does an app need?', options: ['One is often enough', 'At least three', 'One for each level of heading, so that the levels can be told apart'], answer: 0, explain: 'Size and weight do most of the work.' },
    { q: 'What do good pairs have in common?', options: ['The same designer', 'They were both released in the same year', 'Clearly different, but with similar proportions'], answer: 2, explain: 'Contrast without conflict.' }
  ],
  project:
  {
    id: 'pairing-type-p',
    title: 'Pairs in the wild',
    instructions: `<p>Look for typeface pairs on three things: a book cover, a menu, a website.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The three finds', placeholder: '...', rows: 4 }, { label: 'How many typefaces does each have? Which roles?', placeholder: '...', rows: 4 }, { label: 'Which pair works, and why?', placeholder: '...', rows: 4 }, { label: 'Where was one too many?', placeholder: '...', rows: 4 }, { label: 'Would you take two for your project?', placeholder: '...', rows: 4 }],
    checklist: ['I described the difference and not only "nice"'],
    model: `<p><b>Cookbook:</b> two. Large serif for the name of the dish, sans for the steps. Works: I look at the first to dream, at the second to cook.</p>
<p><b>Menu of the pizzeria:</b> five! Handwriting, something Roman, something with shadows ...</p>
<p><b>The station's website:</b> one family. Never noticed it, and that's the compliment.</p>
<p><b>Mine:</b> one. On a sheet in the bin room, nobody needs a character. Except for the name, perhaps.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

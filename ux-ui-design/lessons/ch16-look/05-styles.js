window.LESSONS.push({
  id: 'styles',
  title: 'Styles come and go',
  summary: 'From realistic to flat to glass.',
  sections: [
    {
      heading: 'The button with leather stitching',
      html: `
<p>In 2010, a calendar on the phone had a leather cover with stitching. The notes stood on yellow paper, and the bookshelf was made of wood. Three years later, all of that was embarrassing. In 2026, things shine and blur again. What does that teach you?</p>
`
    },
    {
      heading: 'What changes, what stays',
      html: `
<p><b>Changes:</b> gloss, corners, gradients, fashionable colours. Every five to eight years.</p>
<p><b>Stays:</b> a button must look like a button. Contrast. Order. Clear words. Enough space for a thumb. These things come from people, not from fashion, and people change slowly.</p>
<p>So put your energy into what stays, and be careful with what's fashionable: <b>a fashion is a loan.</b> Whoever follows it completely looks out of date in three years.</p>
`
    },
    {
      heading: 'And our style?',
      html: `
<p>Three questions help more than "What's modern?":</p>
<ol><li><b>Who's it for?</b> The nurse at 5:50 needs calm, a festival may shout.</li><li><b>How long must it last?</b> The website has a budget for five years, the summer poster for three months.</li><li><b>What's typical of us?</b> A small harbour with a teal lantern. Not a start-up from California.</li></ol>
`,
      tip: 'When a style tempts you, look at it with bad content: long names, no photo, an error. Many styles only survive beautiful examples.'
    }
  ],
  exercises: [
    {
      id: 'styles-1',
      title: 'Put the styles in their order of time',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Grey, raised buttons', 'Shiny buttons with gloss', 'Completely flat, words only', 'Glass with blur']
    },
    {
      id: 'styles-2',
      title: 'Priya wants "that glass, like on the new phone"',
      instructions: `<p>Lantern Ferries has a budget of $90,000 and Henrik as a passenger. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Perhaps at the top bar, with a solid fallback. The ticket stays solid and readable"', why: 'You keep the wish and protect the purpose.' },
      { text: '"That\'s only a fashion, never"', why: 'You lose a talk that could have been a good one.' },
      { text: '"Gladly, everywhere"', why: 'Text on glass in the sun at the pier?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does "skeuomorphic" mean?', options: ['Without any decoration', 'It looks like a real thing', 'It was drawn by hand and then scanned at a high resolution'], answer: 1, explain: 'Like the leather calendar.' },
    { q: 'What went wrong with extremely flat design?', options: ['People didn\'t see what could be pressed', 'It loaded slowly', 'It needed too many colours to be able to distinguish the different areas'], answer: 0, explain: 'A coloured word isn\'t a button.' },
    { q: 'What should you put most of your energy into?', options: ['Into the style that\'s in fashion right now', 'Into a style that nobody has had before and that will be talked about', 'Into what stays: contrast, order, clear signs'], answer: 2, explain: 'Fashions pass.' }
  ],
  project:
  {
    id: 'styles-p',
    title: 'Same thing, two decades',
    instructions: `<p>Look for an old and a new version of the same app or website (an internet archive helps).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which one, which years?', placeholder: '...', rows: 4 }, { label: 'What was fashion? Three things', placeholder: '...', rows: 4 }, { label: 'What has stayed the same?', placeholder: '...', rows: 4 }, { label: 'Is there something the old version did better?', placeholder: '...', rows: 4 }, { label: 'Three words for the style of your own project', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t only mention colours'],
    model: `<p><b>A weather site, 2006 and 2026.</b></p>
<p><b>Fashion:</b> a gradient in the bar, a counter of visitors, small icons with shadow. Today: huge photos, rounded cards, glass.</p>
<p><b>The same:</b> place at the top, today first, then the week.</p>
<p><b>Better before:</b> all seven days on one screen! Today I have to scroll past three cards.</p>
<p><b>My three words:</b> calm, handmade, clear.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

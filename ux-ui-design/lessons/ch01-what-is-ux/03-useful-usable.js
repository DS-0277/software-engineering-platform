window.LESSONS.push({
  id: 'useful-usable',
  title: 'Useful, usable, pleasant',
  summary: 'Three questions that are often mixed up.',
  sections: [
    {
      heading: 'Three different questions',
      html: `
<p>Marek Nowak travels with two children and two bicycles. Marek opens the ferry app and says: "This is bad." What does that mean? It could mean three quite different things.</p>
<ul><li><b>Useful:</b> does it do something I need? The app can't sell a ticket for a bicycle. For Marek, it isn't useful enough.</li><li><b>Usable:</b> can I manage it, without help and without errors? The bicycle ticket exists, but it's hidden under "Freight".</li><li><b>Pleasant:</b> how does it feel? Everything works, and it feels like a tax form.</li></ul>
<p>The order matters. Something useless doesn't get better by being easy. And something nobody can use won't be saved by pretty colours.</p>
`
    },
    {
      heading: 'More questions are coming',
      html: `
<p>Three questions are a good start. In real projects, more get asked:</p>
<div class="tbl"><table><tr><th>Question</th><th>Means</th><th>Chapter</th></tr><tr><td>Can people <b>find</b> it?</td><td>The right thing is where they look</td><td>8</td></tr><tr><td>Can <b>everyone</b> use it?</td><td>With weak eyesight, one hand, a screen reader</td><td>23</td></tr><tr><td>Can people <b>trust</b> it?</td><td>No tricks, no surprises at the till</td><td>25</td></tr><tr><td>Is it <b>worth it</b> for the company?</td><td>It saves calls, or sells tickets</td><td>32</td></tr></table></div>
`
    },
    {
      heading: 'Usable has a definition',
      html: `
<p>"Easy" is a feeling. <b>Usable</b> can be measured. An international standard, ISO 9241-11, describes it like this: certain people reach certain goals, in a certain situation, and we look at three things:</p>
<ul><li><b>effectiveness:</b> do they get there at all? 46 of 100 people who start a booking finish it.</li><li><b>efficiency:</b> how much does it cost them? Nine minutes.</li><li><b>satisfaction:</b> how do they feel about it? "Just buy it at the window."</li></ul>
<p>Note the beginning: certain people, certain goals, a certain situation. Nothing is usable in itself. A ticket machine that's perfect in July may be useless in January with gloves on.</p>
`,
      tip: 'When somebody says "it\'s not user friendly", ask back: "For whom, and doing what?" You\'ll get a much better sentence.'
    }
  ],
  exercises: [
    {
      id: 'useful-usable-1',
      title: 'Priya\'s request',
      instructions: `<p>Priya from marketing says: "The app has 2.4 stars. Let's give it a fresh look." You read the reviews: "can't buy for my kids", "didn't tell me it was cancelled", "no bicycles". What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Good idea. New colours always help."', why: 'The reviews don\'t mention the look once.' },
      { text: '"People miss things they need. Let\'s add those first."', why: 'The complaints are about use, not about joy. The look comes later.' },
      { text: '"Reviews are unfair. We can\'t work with them."', why: 'Three of them name exactly what\'s missing.' }
    ],
      answer: 1
    },
    {
      id: 'useful-usable-2',
      title: 'Effective, efficient, satisfied',
      instructions: `<p>Which of the three parts of "usable" does each number measure?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Effectiveness', 'Efficiency', 'Satisfaction'],
      items: [
      { text: '46 of 100 finish the booking', bucket: 'Effectiveness', why: 'Do they get there at all?' },
      { text: '9 minutes on average', bucket: 'Efficiency', why: 'The cost in time.' },
      { text: '2 of 5 for "I would use it again"', bucket: 'Satisfaction', why: 'A feeling, asked in numbers.' },
      { text: '31 taps for one ticket', bucket: 'Efficiency', why: 'The cost in effort.' },
      { text: 'One in five buys a ticket for the wrong day', bucket: 'Effectiveness', why: 'They didn\'t reach their goal, even if they think so.' },
      { text: '"I felt stupid"', bucket: 'Satisfaction', why: 'That\'s how it felt.' }
    ]
    }
  ],
  quiz: [
    { q: 'An app does everything people need, but most of them give up on the way. What\'s missing?', options: ['Usefulness', 'Usability', 'Pleasantness'], answer: 1, explain: 'The need is served in principle. People just don\'t get there.' },
    { q: '"It is usable." What does this sentence leave out?', options: ['The colour of the buttons', 'How much it cost to make', 'For whom, for which goal and in which situation'], answer: 2, explain: 'The standard names all three. Without them, the sentence means little.' },
    { q: 'Which one is a measure of efficiency?', options: ['The time people need for a ticket', 'The number of people who like the colours', 'The number of people who reach the end of the booking'], answer: 0, explain: 'Efficiency is the effort that reaching a goal costs.' },
    { q: 'What do you repair first, if you can only do one thing?', options: ['The look, since that\'s what people notice before anything else', 'The missing thing people really need', 'The animation'], answer: 1, explain: 'Something useless doesn\'t get better by being pretty.' }
  ],
  project:
  {
    id: 'useful-usable-p',
    title: 'Three questions, one product',
    instructions: `<p>Take an app or a machine you use every week and answer honestly.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Useful: which need does it serve? Which one does it miss?', placeholder: '...', rows: 4 }, { label: 'Usable: where do you, or somebody you know, get stuck?', placeholder: '...', rows: 4 }, { label: 'Pleasant: when does it feel good, when not?', placeholder: '...', rows: 4 }, { label: 'For whom is it usable, and for whom isn\'t it?', placeholder: '...', rows: 4 }, { label: 'One thing you would repair first, and why this one', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t mix up "ugly" and "hard to use"', 'I named a person or a situation in which it fails'],
    model: `<p><b>The washing machine in our building.</b> <i>Useful:</i> yes. It misses one thing: it doesn't tell me when it's free.</p>
<p><i>Usable:</i> the programs are numbers. My neighbour always washes at 3, "because it worked once".</p>
<p><i>Pleasant:</i> the sound at the end is nice. The door lock isn't.</p>
<p><i>For whom:</i> for those who have lived here for years. Not for guests, and not for anybody who can't read the small numbers.</p>
<p><i>First:</i> words beside the numbers. It costs one sticker, and it helps everybody each time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

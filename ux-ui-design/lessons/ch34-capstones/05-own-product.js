window.LESSONS.push({
  id: 'own-product',
  title: 'Your own product',
  summary: 'Your idea, from the brief to the case study.',
  sections: [
    {
      heading: 'Now it\'s your turn',
      html: `
<p>No Leila, no ferry, no solution at the end. An idea of your own, or a problem that has annoyed you for a long time. You've been collecting a <b>project</b> in every lesson: now it becomes one piece.</p>
<p>The four worksheets for it are under <b>Practice</b>, one for each weekend. You need <b>real people</b> (at least five), about <b>four weekends</b>, and courage to throw something away.</p>
`
    },
    {
      heading: 'Ideas, if you haven\'t got one',
      html: `
<ul><li>Who's bringing what to the club's summer party?</li><li>The waiting list for the allotments</li><li>Medicines for grandma, with the whole family involved (careful: only as an exercise, not in real use)</li><li>The lending shelf in the hallway: who has my drill?</li><li>An existing page that everybody in your town complains about</li></ul>
`
    },
    {
      heading: 'The plan for four weekends',
      html: `
<div class="tbl"><table><tr><th></th><th>What</th><th>Chapters</th></tr><tr><td><b>1. Understand</b></td><td>brief, 5 talks, findings, persona, journey map</td><td>4 to 6</td></tr><tr><td><b>2. Decide</b></td><td>ideas, user flow, structure, wireframes</td><td>7 to 10</td></tr><tr><td><b>3. Design</b></td><td>look, components, states, words, prototype</td><td>11 to 21, 26 to 28</td></tr><tr><td><b>4. Test and tell</b></td><td>5 tests, repair, accessibility, case study</td><td>12, 23, 32, 35</td></tr></table></div>
`,
      tip: 'Take photos of everything: slips of paper, sketches, the table after sorting. In four weeks, you\'ll need them for the case study, and nobody can take them afterwards.'
    },
    {
      heading: 'Be proud of it',
      html: `
<p>What you now have isn't a pretty picture. It's a <b>piece of evidence:</b> you've found a problem, understood people, made decisions, been wrong, and improved it. In Chapter 35, it becomes a case study that people read to the end.</p>
`
    }
  ],
  exercises: [
    {
      id: 'own-product-1',
      title: 'Weekend 1: understand',
      instructions: `<p>Fill this in after you've talked to people, not before.</p>`,
      kind: 'decision',
      prompts: [{ label: 'The problem in one sentence, without a solution', placeholder: '...', rows: 4 }, { label: 'Whom did I talk to? (no real names)', placeholder: '...', rows: 4 }, { label: 'The most surprising sentence that somebody said', placeholder: '...', rows: 4 }, { label: 'Three findings, each with evidence', placeholder: '...', rows: 4 }, { label: 'What does the day of these people look like, and where\'s the worst point?', placeholder: '...', rows: 4 }],
      checklist: ['I\'ve talked to at least five people', 'One finding contradicts what I believed before'],
      model: `<p><b>Problem:</b> in our house, nobody knows who has borrowed the drill.</p>
<p><b>Talked to:</b> six neighbours, two of them on the stairs.</p>
<p><b>Surprising:</b> "I know exactly who's got it. I just don't dare ask."</p>
<p><b>Findings:</b> it's not about finding, but about asking (4 of 6); most only lend for a weekend (5 of 6); the list in the hallway stopped after 3 weeks (photo).</p>
<p><b>Worst point:</b> Saturday, 9:00, shelf's half built, drill's gone.</p>`,
      hint: 'Go back to the lesson and use its words.'
    },
    {
      id: 'own-product-2',
      title: 'Weekend 2: decide',
      instructions: `<p>A few words for each question are enough.</p>`,
      kind: 'decision',
      prompts: [{ label: 'How might we ...? (one question)', placeholder: '...', rows: 4 }, { label: 'Ten ideas, and the one I chose, with a reason', placeholder: '...', rows: 4 }, { label: 'The flow in five to eight steps', placeholder: '...', rows: 4 }, { label: 'The most difficult branch: what if it goes wrong?', placeholder: '...', rows: 4 }, { label: 'What did I deliberately leave out?', placeholder: '...', rows: 4 }],
      checklist: ['I\'ve drawn the flow on paper and shown it to somebody'],
      model: `<p><b>How might we</b> make asking for something back easy, without anybody being embarrassed?</p>
<p><b>Chosen:</b> the shelf asks, not the person. A friendly message comes on the evening agreed.</p>
<p><b>Flow:</b> scan the thing, choose the day, done. On the evening: "Bring it back, or two more days?"</p>
<p><b>Difficult:</b> no answer. Then the owner sees "No answer yet", without blame.</p>
<p><b>Left out:</b> ratings, photos, deposits.</p>`,
      hint: 'Go back to the lesson and use its words.'
    },
    {
      id: 'own-product-3',
      title: 'Weekend 3: design',
      instructions: `<p>A few words for each question are enough.</p>`,
      kind: 'decision',
      prompts: [{ label: 'My tokens: colours, type, distances', placeholder: '...', rows: 4 }, { label: 'The three to five screens, and what each is for', placeholder: '...', rows: 4 }, { label: 'States: empty, error, a lot', placeholder: '...', rows: 4 }, { label: 'The most important words, read aloud', placeholder: '...', rows: 4 }, { label: 'What have I checked? (contrast, sizes, keyboard or screen reader, 200%)', placeholder: '...', rows: 4 }],
      checklist: ['The accessibility check from Chapter 23 is done', 'No text on it is a placeholder any more'],
      model: `<p><b>Tokens:</b> wood, chalk, one strong orange for "today". 17 and 26 px. 8, 16, 24.</p>
<p><b>Screens:</b> scan, choose the day, my things, the evening question.</p>
<p><b>Empty:</b> "Nothing lent. Does anybody need a ladder?"</p>
<p><b>Words:</b> "Two more days" instead of "Extend loan period".</p>
<p><b>Checked:</b> orange on chalk was 2.9, now darker: 4.8.</p>`,
      hint: 'Go back to the lesson and use its words.'
    },
    {
      id: 'own-product-4',
      title: 'Weekend 4: test and tell',
      instructions: `<p>A few words for each question are enough.</p>`,
      kind: 'decision',
      prompts: [{ label: 'Task for the test, without words from the screen', placeholder: '...', rows: 4 }, { label: 'What happened? (5 people, one line each)', placeholder: '...', rows: 4 }, { label: 'The two most important changes afterwards', placeholder: '...', rows: 4 }, { label: 'How would I notice in two weeks that it helps?', placeholder: '...', rows: 4 }, { label: 'What would I do differently from the beginning?', placeholder: '...', rows: 4 }],
      checklist: ['I haven\'t helped anybody during the test', 'At least one thing has been thrown away'],
      model: `<p><b>Task:</b> "You need a ladder on Saturday. See to it."</p>
<p><b>Happened:</b> 4 of 5 did it. One looked for a search. Two read "scan" as "photograph".</p>
<p><b>Changes:</b> list of what's there on the start page; "Hold your phone to the sticker".</p>
<p><b>Notice:</b> how many things are back on the agreed evening.</p>
<p><b>Differently:</b> show the paper version on day 2, not on day 9.</p>`,
      hint: 'Go back to the lesson and use its words.'
    },
    {
      id: 'own-product-5',
      title: 'In the test, three of five fail at your favourite idea',
      instructions: `<p>It's the scanning. You've spent two evenings on it.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Throw it out, or make it much simpler, and test again', why: 'That\'s what the test was for.' },
      { text: 'Find five other people', why: 'They\'ll probably fail as well.' },
      { text: 'Explain it better, with a tutorial', why: 'Three of five would have to read it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What makes a good project for learning?', options: ['A great idea that hundreds of thousands of people in many different countries might need', 'A small problem of real people whom you can reach', 'A design with as many effects as possible'], answer: 1, explain: 'Five people, five screens.' },
    { q: 'When\'s the first talk with users?', options: ['Before the first screen', 'After the prototype', 'When everything\'s finished, since you can\'t show people something incomplete'], answer: 0, explain: 'Otherwise you design for yourself.' },
    { q: 'What are photos of sketches and slips of paper needed for?', options: ['For the tax office', 'As proof in case somebody later claims to have had the same idea before you did', 'For the case study: they show the path, not only the result'], answer: 2, explain: 'Nobody can take them afterwards.' }
  ],
  project:
  {
    id: 'own-product-p',
    title: 'The brief for the project',
    instructions: `<p>Before you start: hold on to what you're aiming for.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The idea in one sentence', placeholder: '...', rows: 4 }, { label: 'For whom, and why me?', placeholder: '...', rows: 4 }, { label: 'What\'s in, what\'s out?', placeholder: '...', rows: 4 }, { label: 'The dates of the four weekends', placeholder: '...', rows: 4 }, { label: 'When have I failed, and when have I finished?', placeholder: '...', rows: 4 }, { label: 'Who\'s going to ask me about it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve told one person about it who\'ll ask me in four weeks'],
    model: `<p><b>Idea:</b> the lending shelf in the hallway asks for things back by itself.</p>
<p><b>For:</b> six households. <b>Why me:</b> I live there, and it's my drill.</p>
<p><b>In:</b> lend, bring back, extend. <b>Out:</b> money, photos, other houses.</p>
<p><b>Dates:</b> 9, 16, 23, 30 January.</p>
<p><b>Finished:</b> three households use it for two weeks. <b>Failed:</b> nobody wants to talk to me.</p>
<p><b>Asks:</b> my sister.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'how-design-goes',
  title: 'How design work goes',
  summary: 'Exploring, deciding, trying, improving, and going back again.',
  sections: [
    {
      heading: 'Two times wide, two times narrow',
      html: `
<p>Good design work breathes. First you open up and collect, then you close and decide. That happens twice:</p>
<ol><li><b>Discover</b> (wide): what's going on? You watch, ask and read.</li><li><b>Define</b> (narrow): which problem do we solve? One clear sentence.</li><li><b>Develop</b> (wide): how could it work? Many ideas, quick and cheap.</li><li><b>Deliver</b> (narrow): which idea holds? You test, improve and finish.</li></ol>
<p>Drawn as a picture, it looks like two diamonds. The British Design Council made it famous in 2004 as the <b>double diamond</b>.</p>
`
    },
    {
      heading: 'It isn\'t a straight road',
      html: `
<p>The picture looks as if you go from left to right once. In real life, you go back all the time:</p>
<ul><li>In a test, people don't care about the problem you chose. Back to <b>define</b>.</li><li>An idea is lovely and can't be built before summer. Back to <b>develop</b>.</li><li>After the release, the numbers show something nobody expected. Back to <b>discover</b>.</li></ul>
<p>Going back isn't failure. It's cheap at the start and expensive at the end, and that's exactly why you test early. A paper sketch is thrown away in a second. A finished app isn't.</p>
`
    },
    {
      heading: 'Other names for the same thing',
      html: `
<p>You'll meet <b>design thinking</b> (empathise, define, ideate, prototype, test), <b>human-centred design</b> (the word in the standard ISO 9241-210) and <b>Lean UX</b> (guess, build something small, measure). They cut the cake differently, but they share three habits: start with people, try early, repeat.</p>
<p>Don't argue about the names. Ask instead: when do we talk with people, and when may we still change our minds?</p>
`,
      tip: 'In a project plan, write "test with 5 people" as an appointment with a date. What has no date doesn\'t happen.'
    }
  ],
  exercises: [
    {
      id: 'how-design-goes-1',
      title: 'From the harbour to the app',
      instructions: `<p>Lantern Ferries wants fewer surprises on windy days. Put the work in a sensible order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Watch passengers on a windy morning and read the phone notes', 'Write one sentence: who has which problem', 'Sketch many different ideas on paper', 'Try three ideas with five passengers', 'Finish the best one and build it', 'Look after a month whether fewer people call'],
      explain: 'First wide, then narrow, and twice. The look back at the end is often the start of the next round.'
    },
    {
      id: 'how-design-goes-2',
      title: 'Too early for a solution?',
      instructions: `<p>In week 1, Grace Obi, the managing director, says: "I have it. We'll make a chatbot." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Great, I\'ll draw it by Friday."', why: 'Now you have a solution. Which problem does it solve?' },
      { text: '"We don\'t take ideas in the first phase."', why: 'That\'s correct on paper, and it makes an enemy.' },
      { text: '"I\'ll write it down. Which problem would it solve?"', why: 'The idea isn\'t lost, and Grace is now thinking about people.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What happens in the first half of each diamond?', options: ['You open up and collect', 'You decide', 'You build'], answer: 0, explain: 'Wide first, then narrow: collecting before deciding.' },
    { q: 'In a test, you see that people don\'t have the problem you solved. What now?', options: ['Finish anyway, since the plan says so and the budget is spent', 'Find other test persons', 'Go back and choose the problem again'], answer: 2, explain: 'It hurts, but it\'s much cheaper now than after the release.' },
    { q: 'Why sketch on paper before building?', options: ['Paper looks more creative in presentations', 'A wrong idea costs an hour there, not weeks', 'Developers like it'], answer: 1, explain: 'The earlier an error is noticed, the cheaper it is.' },
    { q: 'What do design thinking, human-centred design and Lean UX share?', options: ['They forbid ideas in the first week', 'They end with the release of the product', 'They start with people, try early and repeat'], answer: 2, explain: 'The names of the phases differ, but the habits are the same.' }
  ],
  project:
  {
    id: 'how-design-goes-p',
    title: 'Plan two diamonds',
    instructions: `<p>A small library wants more teenagers to visit. You have six weeks. Plan it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Discover: whom do you watch or ask, and where?', placeholder: '...', rows: 4 }, { label: 'Define: what could the one clear sentence look like? (You\'re guessing for now)', placeholder: '...', rows: 4 }, { label: 'Develop: three very different ideas', placeholder: '...', rows: 4 }, { label: 'Deliver: how do you try out one of them within a day?', placeholder: '...', rows: 4 }, { label: 'When would you go back, and to where?', placeholder: 'If ..., back to ...', rows: 4 }],
    checklist: ['In "discover" there\'s no solution hidden yet', 'My three ideas are really different, not three colours of one', 'There\'s a test before anything expensive happens'],
    model: `<p><b>Discover:</b> two afternoons at the skate park and in the school canteen. What do they do between 3 and 6?</p>
<p><b>Define:</b> "Teenagers who can't go home before five have no warm place where nobody wants money from them."</p>
<p><b>Develop:</b> open late with sofas and no silence; a loan point at the school; a room they run themselves.</p>
<p><b>Deliver:</b> next Friday, one room, a kettle, a sign outside the school. Count who comes, and ask why.</p>
<p><b>Back:</b> if they come for the electricity sockets and not for the sofas, back to "define".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

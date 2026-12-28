window.LESSONS.push({
  id: 'five-people',
  title: 'Testing with five people',
  summary: 'Simple usability tests.',
  sections: [
    {
      heading: 'You can\'t see your own maze',
      html: `
<p>You know where the button is. You put it there. That's why you're the worst person to test your own page.</p>
<p>A <b>usability test</b> is simple: a person tries to do something with your page, and you watch. <b>Five people</b> find most of the big problems in one version. After that you see the same things again and again. So it's better to test with five, repair it, and test with five new ones, than with fifteen at once.</p>
<p>It doesn't need a laboratory. A quiet table and a phone are enough. It works with a paper drawing too.</p>
`
    },
    {
      heading: 'What you do with it',
      html: `
<p>Write each problem on a note: <b>what happened</b>, not what you'd do about it. "Didn't click 'Upload', looked for a telephone number." Then count: how many of the five? How bad was it? The ones that many people had <b>and</b> that stopped them come first.</p>
`,
      tip: 'Invite the whole team to watch. One hour in which Priya sees Mrs. Yilmaz looking for the button changes more than any report.'
    }
  ],
  exercises: [
    {
      id: 'five-people-1',
      title: 'What do you write down?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Useful', 'Not useful'],
      items: [
      { text: 'Three of five scrolled past the button', bucket: 'Useful', why: 'What happened, counted.' },
      { text: 'The button should be red', bucket: 'Not useful', why: 'That\'s already a solution.' },
      { text: '"I don\'t want to upload anything"', bucket: 'Useful', why: 'Her own words.' },
      { text: 'She isn\'t good with computers', bucket: 'Not useful', why: 'It\'s the page that is being tested.' },
      { text: 'Waited 40 seconds before choosing the time', bucket: 'Useful', why: 'Something is unclear there.' },
      { text: 'She liked it', bucket: 'Not useful', why: 'Being polite isn\'t a result.' }
    ]
    },
    {
      id: 'five-people-2',
      title: 'Four out of five',
      instructions: `<p>Four out of five people don't find how to cancel. Rosa says: "Good. Then they'll cancel less." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We\'ll do it as you like."', why: 'You were hired for your opinion, too.' },
      { text: '"Clever."', why: 'And at 9:20 nobody is there.' },
      { text: '"Then they simply won\'t come, and Lena will be waiting. Or they\'ll call Paul. Both cost us more than an honest button."', why: 'Hiding it moves the problem to the telephone.' },
      { text: '"That\'s forbidden."', why: 'In many places it is, but the reason is stronger.' }
    ],
      answer: 2,
      explain: 'Making something hard on purpose is called a dark pattern. It costs trust, and often money as well.'
    }
  ],
  quiz: [
    { q: 'How many people are enough for one round?', options: ['One hundred', 'About five', 'One, if it\'s the boss'], answer: 1, explain: 'Better five, repair, and five more.' },
    { q: 'What\'s a good task in a test?', options: ['"Click on the button at the top right"', '"How do you like it?"', '"Your fern has brown tips. What would you do?"'], answer: 2, explain: 'A situation with an aim, without saying the way.' },
    { q: 'Somebody is stuck and looks at you. What do you do?', options: ['Wait, then ask what they\'re thinking', 'Point at the button', 'End the test'], answer: 0, explain: 'In the silence you learn the most.' }
  ],
  project:
  {
    id: 'five-people-p',
    title: 'Your own test',
    instructions: `<p>Test something with two people: a drawing, a page, a form, the instructions for the coffee machine.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you test, and with which situation? (without an instruction)', placeholder: '...', rows: 4 }, { label: '2. What did they do?', placeholder: '...', rows: 4 }, { label: '3. What did they say, word for word?', placeholder: '...', rows: 4 }, { label: '4. Where did they stop, and for how long?', placeholder: '...', rows: 4 }, { label: '5. What do you change first?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t point at anything', 'What happened is kept apart from my ideas', 'I tested it with somebody who doesn\'t know it'],
    model: `<p><b>Tested:</b> the instructions at the washing machine in our house. <b>Situation:</b> "You have a red jumper and one hour."</p>
<p><b>What they did:</b> both put money in first and then looked for the programme. The money was gone after two minutes.</p>
<p><b>Said:</b> "What's 'delicate 2'?" "Do I have to press anything now?"</p>
<p><b>Stopped:</b> at the choice, for a minute and a half.</p>
<p><b>First change:</b> a note at eye level: "First choose, then pay." Four programmes with a picture of what they're for.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

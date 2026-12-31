window.LESSONS.push({
  id: 'riskiest-guess',
  title: 'The riskiest guess',
  summary: 'Testing what would sink the idea.',
  sections: [
    {
      heading: 'Every idea stands on legs',
      html: `
<p>"We'll send a push message, and then nobody comes to the pier for nothing." It sounds like one idea. In fact, there are at least five assumptions under it:</p>
<ol><li>Sunil presses the button at once, even in the greatest stress.</li><li>Passengers have the app and have allowed messages.</li><li>They see the message in time.</li><li>They believe it.</li><li>They then do something else and don't come anyway.</li></ol>
<p>If <b>one</b> of these legs breaks, the whole table falls over. So which one is the weakest?</p>
`
    },
    {
      heading: 'Test the guess, not the idea',
      html: `
<p>For the weakest leg, look for the <b>cheapest</b> test. Not "build the app and see". Rather:</p>
<div class="tbl"><table><tr><th>Guess</th><th>Cheap test</th><th>Time</th></tr><tr><td>Enough people have the app</td><td>Ask 50 people in the queue</td><td>1 hour</td></tr><tr><td>Sunil presses at once</td><td>A paper button beside the flag, note the time</td><td>3 windy days</td></tr><tr><td>They believe a message</td><td>Text ten volunteers by hand</td><td>1 week</td></tr><tr><td>Families want a family ticket</td><td>A sign at the window: "Ask for the family ticket"</td><td>1 weekend</td></tr></table></div>
<p>The third one has a name: <b>Wizard of Oz</b>. From outside, it looks like a finished system. Behind the curtain, a person is typing.</p>
`
    },
    {
      heading: 'Say beforehand when you\'ll stop',
      html: `
<p>"If fewer than 15 of 50 have the app, we won't build a push message." Write this sentence down <b>before</b> the test. Afterwards, everybody finds reasons why 9 of 50 is actually quite good.</p>
`,
      tip: 'Finish the sentence: "This idea fails if ..." Do it five times. The one that gives you a bad feeling in the stomach is the right one.'
    }
  ],
  exercises: [
    {
      id: 'riskiest-guess-1',
      title: 'Your test card',
      instructions: `<p>Idea: "A family ticket for $45 to Tern." Find the riskiest guess and a cheap test.</p>`,
      kind: 'doc',
      title: 'Test card',
facts: '<ul><li>A family with one adult, two children of paying age and two bicycles pays $42 today</li><li>With two adults: $60</li><li>Grace fears that less money will come in</li><li>Nobody knows how many families come with one adult and how many with two</li></ul>',
parts: [
  { id: 'fail', label: 'This idea fails if ...', rows: 2, need: [[['one adult', 'two adults', 'one parent', 'single', 'how many', 'most families', 'few'], 'It\'s about who the families are'], [{ min: 5 }, 'A whole thought']] },
  { id: 'test', label: 'The cheapest test', rows: 3, need: [[['count', 'ask', 'watch', 'sign', 'window', 'look at the sales'], 'Something that you can do soon'], [{ not: ['build', 'programme', 'develop'] }, 'Without building anything']] },
  { id: 'when', label: 'How long, how many?', rows: 2, need: [[{ number: true }, 'A number'], [['day', 'hour', 'weekend', 'saturday', 'sunday', 'week'], 'A time']] },
  { id: 'stop', label: 'We\'ll drop it if ...', rows: 2, need: [[{ number: true }, 'A limit in numbers'], [['if', 'fewer', 'less', 'more than', 'under', 'over', 'below'], 'A clear condition']] }
],
check: ['I wrote down the limit before knowing the result'],
      hint: 'For a parent alone, the ticket would be more expensive than today. How many of them are there?',
      solution: `fail: ... most families come with only one adult, because for them $45 is more than today.
test: Count at the pier how many adults and children travel together, and ask at the window what they paid.
when: One weekend, the first 60 families.
stop: We'll drop this price if more than 25 of 60 families have only one adult.`
    },
    {
      id: 'riskiest-guess-2',
      title: 'What kind of risk is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Do they want it?', 'Can we do it?', 'Does it pay?'],
      items: [
      { text: 'Families would rather buy single tickets', bucket: 'Do they want it?', why: 'Desirable or not.' },
      { text: 'The booking system can\'t handle a price for groups', bucket: 'Can we do it?', why: 'Feasible or not.' },
      { text: 'The company loses $300 a day with it', bucket: 'Does it pay?', why: 'Viable or not.' },
      { text: 'Nobody looks at the message', bucket: 'Do they want it?', why: 'The function would be there, and unused.' },
      { text: 'There\'s no signal on Tern', bucket: 'Can we do it?', why: 'Technology or physics.' },
      { text: 'Each text message costs 6 cents, 300 times a day', bucket: 'Does it pay?', why: 'To be worked out.' }
    ]
    },
    {
      id: 'riskiest-guess-3',
      title: '9 of 50',
      instructions: `<p>You had agreed: under 15 of 50, no push message. It's 9. Priya: "But they were all in a hurry, let's ask again on Sunday." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Build it anyway, more people will download the app then', why: 'That would be a new guess, and an even riskier one.' },
      { text: 'Ask again until it fits', why: 'That\'s how you deceive yourself.' },
      { text: 'Stick to it, and use the money for the line on the website and the board', why: 'That\'s what the limit was for.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which assumption do you test first?', options: ['The one that\'s easiest to test', 'Uncertain, and fatal if it\'s wrong', 'The one the managing director believes in the least'], answer: 1, explain: 'The weakest important leg.' },
    { q: 'What\'s a "Wizard of Oz" test?', options: ['A test with actors', 'A test in which the participants aren\'t told anything about its purpose', 'A person secretly plays the part of the system'], answer: 2, explain: 'That way you can try out something that doesn\'t exist yet.' },
    { q: 'When do you decide from which result on you\'ll stop?', options: ['Before the test', 'When the first numbers come in', 'Together with everybody involved, as soon as all the results are there'], answer: 0, explain: 'Afterwards, everyone can explain any number.' }
  ],
  project:
  {
    id: 'riskiest-guess-p',
    title: 'This idea fails if ...',
    instructions: `<p>Take the idea that you chose, and check its legs.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The idea in one sentence', placeholder: '...', rows: 4 }, { label: 'Five assumptions on which it stands', placeholder: '...', rows: 4 }, { label: 'The riskiest one, and why', placeholder: '...', rows: 4 }, { label: 'A test that takes less than a day', placeholder: '...', rows: 4 }, { label: 'I\'ll drop it if ...', placeholder: '...', rows: 4 }],
    checklist: ['The test doesn\'t ask for an opinion but shows behaviour', 'The limit has a number in it'],
    model: `<p><b>Idea:</b> a red flag wanders from door to door and shows whose turn it is with the bins.</p>
<p><b>Legs:</b> people notice the flag. They know what it means. They pass it on. Nobody steals it. It doesn't annoy the landlord.</p>
<p><b>Riskiest:</b> they pass it on. If one person forgets, it's all over.</p>
<p><b>Test:</b> a wooden spoon with a red ribbon, tonight, without an explanation for two of the five flats.</p>
<p><b>Drop it</b> if it's still standing at the same door after two weeks, two times in a row.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

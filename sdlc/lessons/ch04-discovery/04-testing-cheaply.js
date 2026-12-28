window.LESSONS.push({
  id: 'testing-cheaply',
  title: 'Testing an idea cheaply',
  summary: 'Mock-ups, landing pages, and doing it by hand first.',
  sections: [
    {
      heading: 'Buy knowledge, not software',
      html: `
<p>Before the first real version you often don't need software. You need an answer to: <b>"Do people do it when it's there?"</b> Not "Do they say it's nice?"</p>
<p>Four cheap ways:</p>
<ul><li><b>Mock-up:</b> drawn screens that people try out. Shows whether they understand it.</li><li><b>Landing page:</b> a page that describes the offer, with a button. Shows whether anybody wants it.</li><li><b>By hand (concierge):</b> you do for ten customers what the software will do later. Shows whether it helps.</li><li><b>A curtain (Wizard of Oz):</b> it looks like software, but there's a person behind it. Shows how people use it. Tell them afterwards, and don't deceive anybody about something important.</li></ul>
`
    },
    {
      heading: 'Decide what counts before you look',
      html: `
<p>Write down <b>before</b> the test: "We go on if at least 12 of 20 people send a second photo." Afterwards, every result looks like a success if you want it to.</p>
<p>And make the test <b>fair</b>: 20 people who don't know you tell you more than 200 friends.</p>
`
    },
    {
      heading: 'What a cheap test can\'t tell you',
      html: `
<p>It shows whether people want it, not whether it stands 300 photos on a Monday. It also shows only the first week. Whether people still use it in half a year, only half a year can tell. So test the greatest doubt cheaply, and the rest while building in small steps (Lesson 2.5).</p>
`,
      tip: 'The best sentence after a test isn\'t "It worked" but "We were wrong about this: ..." If nothing was wrong, the question was too easy.'
    }
  ],
  exercises: [
    {
      id: 'testing-cheaply-1',
      title: 'Which test fits the doubt?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Mock-up', 'Landing page', 'By hand'],
      items: [
      { text: 'Do people find their way from the photo to the booking?', bucket: 'Mock-up', why: 'Understanding.' },
      { text: 'Would anybody be interested in a yearly plant check for $90?', bucket: 'Landing page', why: 'Interest, before it exists.' },
      { text: 'Does advice by photo really save plants?', bucket: 'By hand', why: 'Do it for ten people with email.' },
      { text: 'Does Paul understand the new calendar?', bucket: 'Mock-up', why: 'Put paper in front of him.' },
      { text: 'How long does Lena need for one answer?', bucket: 'By hand', why: 'Only doing it shows that.' },
      { text: 'Do more people click on "Ask Lena" or on "Book a visit"?', bucket: 'Landing page', why: 'Count.' }
    ]
    },
    {
      id: 'testing-cheaply-2',
      title: 'The friendly result',
      instructions: `<p>The test asked 25 friends of the team. 24 found the idea "super". The team wants to begin. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Liking it isn\'t using it. Let ten strangers with a sick plant send a photo this week, and we count who does it."', why: 'Behaviour instead of compliments.' },
      { text: '"Then we don\'t need users at all."', why: 'They\'re the reason for all this.' },
      { text: '"24 of 25, that\'s 96%. Let\'s go."', why: '96% politeness.' },
      { text: '"Ask 100 more friends."', why: 'The same mistake, four times as large.' }
    ],
      answer: 0,
      explain: 'What people do counts more than what people say, and strangers count more than friends.'
    }
  ],
  quiz: [
    { q: 'What is a "concierge" test?', options: ['A test in a hotel', 'You do by hand for a few people what the software would do later', 'A test with paid actors'], answer: 1, explain: 'It shows whether it helps, before you write a line.' },
    { q: 'When do you decide what counts as a success?', options: ['Before the test', 'After the test, when you know more', 'Never, you feel it'], answer: 0, explain: 'Afterwards, every number looks good.' },
    { q: 'Why are friends bad test users?', options: ['They have no plants', 'They cost too much', 'They want to be nice to you'], answer: 2, explain: 'Ten strangers tell you more.' }
  ],
  project:
  {
    id: 'testing-cheaply-p',
    title: 'A test for $200',
    instructions: `<p>Plan a test for the greatest doubt about your idea, with at most $200 and one week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The greatest doubt', placeholder: '...', rows: 4 }, { label: '2. The test: which kind, with whom, how many?', placeholder: '...', rows: 4 }, { label: '3. We go on if ... (a number, written down before)', placeholder: '...', rows: 4 }, { label: '4. What do we do if the number is just missed?', placeholder: '...', rows: 4 }, { label: '5. What can this test not tell us?', placeholder: '...', rows: 4 }],
    checklist: ['It counts what people do', 'The number was there before the test', 'I know its limits'],
    model: `<p><b>Doubt:</b> will people send a photo that's good enough?</p>
<p><b>Test, by hand:</b> a sign at the till: "Plant ill? Send a photo to this address, an answer comes tomorrow." One week, one shop.</p>
<p><b>We go on if</b> at least 20 photos come and Lena can use 12 of them.</p>
<p><b>Just missed (10 of 20):</b> we add a small picture that shows how to take a good photo, and test one more week.</p>
<p><b>Can't tell:</b> whether they'd pay for a visit afterwards.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

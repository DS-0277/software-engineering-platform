window.LESSONS.push({
  id: 'watching-people',
  title: 'Watching people at work',
  summary: 'What they do and never mention.',
  sections: [
    {
      heading: 'The things nobody tells you',
      html: `
<p>You ask Bea: "What do you do at the window all day?" "Sell tickets." Then you sit beside Bea for two hours. Bea does this:</p>
<ul><li>writes the next three sailings on a piece of cardboard, because people ask before they've read anything,</li><li>turns the monitor round, so that Henrik can see the price,</li><li>keeps a list of names in a drawer: who has already paid and will come later.</li></ul>
<p>Nobody mentions such things, because they're so normal. <b>Workarounds</b> like these are gold: somebody has already found the problem, and even a solution made of cardboard.</p>
`
    },
    {
      heading: 'How to watch',
      html: `
<ol><li><b>Ask for permission</b> and explain it: "I'd like to learn how you work. I'm not checking on you."</li><li><b>Be a learner, not a judge.</b> "I'm new here, please show me." The person is the master, you're the apprentice. That's called <b>contextual inquiry</b>.</li><li><b>Look at hands, notes, detours.</b> What's stuck on the monitor? What do people carry in their pockets?</li><li><b>Ask at the moment it happens:</b> "What was that slip for?" Two hours later, nobody remembers.</li><li><b>Write down what you see</b>, not what you think about it. "Looks at the board three times" and not "is confused".</li></ol>
`
    },
    {
      heading: 'What disturbs',
      html: `
<p>If you stand there, people behave a little better than usual. In the first half hour, Bea was very friendly to everybody. After that, Bea forgot about you. So stay <b>longer</b>. An hour is the least.</p>
<p>And you see only this one day. A Tuesday in June says little about a stormy Friday in November.</p>
`,
      tip: 'Look for cardboard, tape and handwriting. Where people have stuck something on, the design has forgotten something.'
    }
  ],
  exercises: [
    {
      id: 'watching-people-1',
      title: 'See or think?',
      instructions: `<p>Which notes describe what you saw, and which are already an interpretation?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Seen', 'Interpreted'],
      items: [
      { text: '"Looks at the board, then at the phone, then at the board again"', bucket: 'Seen', why: 'Others could check it in a film.' },
      { text: '"Is confused by the timetable"', bucket: 'Interpreted', why: 'Perhaps. Or they\'re comparing two times.' },
      { text: '"Asks Bea: \'Is that the last one?\'"', bucket: 'Seen', why: 'Word for word, that\'s worth a lot.' },
      { text: '"Older people are afraid of the machine"', bucket: 'Interpreted', why: 'That\'s a guess, about a whole group.' },
      { text: '"Seven of ten walk past the machine to the window"', bucket: 'Seen', why: 'Counted.' },
      { text: '"The passengers are impatient today"', bucket: 'Interpreted', why: 'How do you see that? Write <b>that</b> down.' }
    ]
    },
    {
      id: 'watching-people-2',
      title: 'The cardboard',
      instructions: `<p>Bea has written the next three sailings on cardboard. What do you do with this find?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Suggest a tidier window', why: 'Then the best thing in the room is gone.' },
      { text: 'Take a photo and ask how it came about', why: 'The story behind it is the finding: people want the next ferry, not the whole day.' },
      { text: 'Have the cardboard printed nicely', why: 'It would be out of date after 35 minutes.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s a workaround?', options: ['A mistake that people make at work', 'Something people built for themselves because the design lacks it', 'A detour to the window'], answer: 1, explain: 'It shows the problem and a first solution at the same time.' },
    { q: 'Which note is an observation?', options: ['"Finds the machine too complicated"', '"Seems to be a rather nervous person"', '"Presses the same button four times"'], answer: 2, explain: 'What others could have seen too. The interpretation comes later.' },
    { q: 'Why do you ask in the moment, and not at the end?', options: ['Because people quickly forget why they did something small', 'Because it saves time', 'Because at the end, most people have gone home'], answer: 0, explain: '"What was that slip for?" works only as long as the slip is on the table.' },
    { q: 'The first half hour is less reliable. Why?', options: ['The light is different', 'You have to get used to writing quickly before it works', 'People behave a bit better when they\'re being watched'], answer: 2, explain: 'After a while, they forget you. So stay for longer.' }
  ],
  project:
  {
    id: 'watching-people-p',
    title: 'An hour in one place',
    instructions: `<p>Sit down somewhere for an hour (a café, a library, a post office) and watch. No filming and no names.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Where, when, and what did you look at?', placeholder: '...', rows: 4 }, { label: 'Five things you saw, without interpretation', placeholder: '...', rows: 4 }, { label: 'A workaround: what have people built for themselves?', placeholder: '...', rows: 4 }, { label: 'Something you\'d have liked to ask somebody', placeholder: '...', rows: 4 }, { label: 'What would probably be different on another day?', placeholder: '...', rows: 4 }],
    checklist: ['My five notes describe actions, not feelings', 'Nobody can be recognised from my notes'],
    model: `<p><b>The post office, Saturday, 10 to 11.</b> I looked at the parcel counter.</p>
<p><b>Seen:</b> 14 people came with a parcel. 6 asked for tape. 3 filled in the form on their knees. One took a photo of the price list. Two left when they saw the queue.</p>
<p><b>Workaround:</b> a pen on a string, tied to the leaflet stand. It isn't from the post office, someone wrote "please leave" on it.</p>
<p><b>Asked:</b> those two who left: when do you come back?</p>
<p><b>Another day:</b> in December, it's probably a different place.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

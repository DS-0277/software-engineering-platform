window.LESSONS.push({
  id: 'spare-time',
  title: 'Spare time',
  summary: 'Total and free float: which delay hurts nobody, and which one eats up somebody else\'s reserve.',
  sections: [
    {
      heading: 'Not every delay is bad',
      html: `
<p>The lamps come four days late. Is that a problem? That depends on their <b>float</b> (also called <i>slack</i>), the time a task can slip without doing harm.</p>
<p>There are two kinds, and the difference saves friendships:</p>
<ul><li><b>Total float:</b> how many days may the task be late without <b>the end of the project</b> moving?</li><li><b>Free float:</b> how many days may it be late without <b>anybody at all</b> noticing, not even the next task?</li></ul>
`
    },
    {
      heading: 'A shared purse',
      html: `
<p>Tasks on the same path often <b>share</b> their float. Say, painting and lamps come one after the other and together have five days of air. If the painter uses up all five, the electrician has none left, although it says "5 days" beside both of them.</p>
<p>So don't tell the painter: "You've got five days to spare." Say: "Please finish on Friday. If it gets tight, tell me on Wednesday."</p>
`
    },
    {
      heading: 'What you do with it',
      html: `
<p><b>Move people.</b> Whoever is working on a task with ten days of float can help where there is none.</p>
<p><b>Watch what is nearly critical.</b> Paths with one or two days of float are the critical paths of next week.</p>
<p><b>Don't fight the wrong fight.</b> If a supplier with eight days of float is three days late, be friendly. You'll need him again.</p>
`,
      tip: 'Begin with important tasks that have float as early as possible anyway. Float is an insurance, not an invitation to wait.'
    }
  ],
  exercises: [
    {
      id: 'spare-time-1',
      title: 'Does it hurt?',
      instructions: `<p>The end is on 14 May. Which news needs you today?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Act today', 'Keep an eye on it'],
      items: [
      { text: 'The kitchen is two days late. Float: 0', bucket: 'Act today', why: '' },
      { text: 'The electrician needs four days longer. Float: 3', bucket: 'Act today', why: '' },
      { text: 'The painter has used up all the days that he shares with the lamps', bucket: 'Act today', why: '' },
      { text: 'The garden path is two days late. Float: 10', bucket: 'Keep an eye on it', why: '' },
      { text: 'The menus are printed one day later. Float: 6', bucket: 'Keep an eye on it', why: '' },
      { text: 'The chairs come on Tuesday, not on Monday. Float: 4', bucket: 'Keep an eye on it', why: '' }
    ]
    },
    {
      id: 'spare-time-2',
      title: 'Total or free?',
      instructions: `<p>Painting (4 days) has a total float of 4 and a free float of 0. The painter asks: "Can I come a day later?" What is the honest answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The opening wouldn\'t move, but the electrician comes right after you. I\'ll ask whether he can come a day later too."', why: 'Free float 0 means: the next one notices it at once.' },
      { text: '"Ask the electrician yourself."', why: 'Possible, but then you\'ll hear about it from the electrician.' },
      { text: '"Yes, you have four days to spare."', why: 'The electrician comes right after him and would stand in front of a closed door.' },
      { text: '"No, you are critical."', why: 'That isn\'t true.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is total float?', options: ['The time between two tasks', 'The time by which a task may be late without moving the end of the project', 'The reserve in the budget', 'The working time that is left over'], answer: 1, explain: 'Zero total float means critical.' },
    { q: 'A task has total float 6 and free float 0. What does this mean?', options: ['It is critical', 'Nobody notices a delay', 'The end stays, but the next task is pushed at once', 'The numbers contradict each other'], answer: 2, explain: 'It shares its reserve with those that come after it.' },
    { q: 'Why is it unwise to tell a colleague: "You have ten days of float"?', options: ['It\'s a secret', 'Then the work begins ten days later, and the reserve is gone before anything has happened', 'Colleagues don\'t understand that', 'Float isn\'t allowed'], answer: 1, explain: 'Name the date you want. Keep the float in mind.' }
  ],
  project:
  {
    id: 'spare-time-p',
    title: 'A list for Monday',
    instructions: `<p>Take the plan from above (or your own). The project is running, and it's Monday morning.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Sort all tasks by float. Which three do you look at first?', placeholder: '...', rows: 4 }, { label: '2. Which tasks share their spare time?', placeholder: '...', rows: 4 }, { label: '3. You get two helpers for three days. Where do you put them?', placeholder: '...', rows: 4 }, { label: '4. What do you say to somebody with much float so that they don\'t start at the last minute?', placeholder: '...', rows: 4 }],
    checklist: ['I look first where the float is smallest', 'I know who shares a reserve', 'The helpers go to the critical path, not to where people shout loudest'],
    model: `<p><b>First:</b> kitchen (0), safety check (0), walls (0). Then paint and lamps with 4 days together.</p>
<p><b>Sharing:</b> paint and lamps. The garden path has its ten days to itself.</p>
<p><b>Helpers:</b> to the kitchen, if they can really help there. If not, they do the painting, so that the painter can help in the kitchen.</p>
<p><b>To the gardener:</b> "Please begin on the 15th. In the plan there would be more time, but if it rains for a week, we'll be happy about every day."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'calendars-and-people',
  title: 'Calendars and people',
  summary: 'Holidays, part-time work, and what happens when one person is planned for two things at once.',
  sections: [
    {
      heading: 'The plan doesn\'t know Mina',
      html: `
<p>Until now, the planner has pretended that everybody is always there. But Mina works three days a week for us. Tom is on holiday in the second week of April. 26 March is Good Friday. And if "design the menu" and "build the order list" run in parallel, that's lovely, only both are done by Mina.</p>
<p>A plan with people has three more pieces of information: <b>who</b> does it, <b>how much</b> of their time they have for it, and <b>when</b> they aren't there.</p>
`
    },
    {
      heading: 'Overload',
      html: `
<p>If somebody is planned for 200% on a day, exactly one of three things happens: they do both badly, they do one of them later, or they work at night until they're ill. In all three cases your plan is wrong.</p>
<p>The answer is called <b>levelling</b>: you move tasks until nobody is planned for more than they can do. First you move what has spare time. If that isn't enough, the end moves, and it's better to know this in March than in May.</p>
<p>A path that is only the longest because two tasks need the <i>same person</i> doesn't show up in any network diagram. That's why you have to look at the load as well.</p>
`
    },
    {
      heading: 'More people doesn\'t always mean faster',
      html: `
<p>Two people can paint a wall twice as fast. Two people don't write a text twice as fast. And whoever is new needs somebody to show them everything, so the experienced person is missing in the meantime.</p>
<p>Fred Brooks wrote this down in 1975, and it's still quoted today as <b>Brooks's law</b>: "Adding manpower to a late software project makes it later." So bring people in early, or for work that can be cut off cleanly.</p>
`,
      tip: 'Before you plan somebody in, ask them and their boss: "How many days a week do you <i>really</i> have for us?" Then subtract one.'
    }
  ],
  exercises: [
    {
      id: 'calendars-and-people-1',
      title: 'The second helper',
      instructions: `<p>The order list is five days of work for Mina. The project is three days late. Rosa offers two developers from an agency, starting tomorrow. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Mina should decide."', why: 'Ask Mina, certainly. The decision about people and time is yours.' },
      { text: '"Great, then we\'re three times as fast."', why: 'On the first day they ask Mina where everything is. Then Mina doesn\'t get anything done either.' },
      { text: '"No thanks."', why: 'You haven\'t checked where they could help.' },
      { text: '"Not for the order list, they\'d have to learn everything first. But they could set up the tablets and test, which frees Mina from two days."', why: 'Cut off cleanly, little to explain.' }
    ],
      answer: 3
    },
    {
      id: 'calendars-and-people-2',
      title: 'Does a second person help?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes, nearly twice as fast', 'Hardly'],
      items: [
      { text: 'Carrying 640 boxes', bucket: 'Yes, nearly twice as fast', why: '' },
      { text: 'Calling 60 customers', bucket: 'Yes, nearly twice as fast', why: '' },
      { text: 'Painting a long fence', bucket: 'Yes, nearly twice as fast', why: '' },
      { text: 'Writing one text', bucket: 'Hardly', why: '' },
      { text: 'Letting concrete dry', bucket: 'Hardly', why: '' },
      { text: 'Finding a mistake in a program that only one person knows', bucket: 'Hardly', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is levelling?', options: ['Giving everybody the same amount of work', 'Moving tasks until nobody has more to do than they can manage', 'Cutting out tasks', 'Raising the budget'], answer: 1, explain: 'First within the float. If that isn\'t enough, the end moves.' },
    { q: 'In the network, two tasks run in parallel. Both are done by Mina, full time. How long do they take together?', options: ['As long as the longer one', 'As long as both added up', 'Half', 'It depends on the software'], answer: 1, explain: 'The network doesn\'t know people. You do.' },
    { q: 'What does Brooks\'s law say?', options: ['Small teams are always better', 'Work fills the time you have', 'More people make a late software project even later', 'Everything takes longer than you think'], answer: 2, explain: 'New people have to be trained by those who have no time.' }
  ],
  project:
  {
    id: 'calendars-and-people-p',
    title: 'Who is really there?',
    instructions: `<p>Take three people from your project (or your family). Look at the next four weeks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each: days off, other duties, days a week for your project', placeholder: '...', rows: 4 }, { label: '2. Where would somebody be planned twice?', placeholder: '...', rows: 4 }, { label: '3. What do you move? What do you give to somebody else?', placeholder: '...', rows: 4 }, { label: '4. What does it do to the end date?', placeholder: '...', rows: 4 }],
    checklist: ['I asked the people, I didn\'t guess', 'Nobody is planned for more than 80%', 'I moved first what has spare time', 'The new end date is honest'],
    model: `<p><b>Three people for the festival.</b> Milo: two days a week, away from 12 to 18 April. Ida: Mondays only, because she runs the shop. I: three days.</p>
<p><b>Planned twice:</b> Milo, first week of April: poster <i>and</i> musicians.</p>
<p><b>Move:</b> The poster has six days of float, so it goes to the week after his holiday. No: too late for the printer. So Ida's nephew, who studies design, makes the poster.</p>
<p><b>End:</b> stays. But now I know that nobody is there if Milo falls ill in the last week. That goes on the risk list.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

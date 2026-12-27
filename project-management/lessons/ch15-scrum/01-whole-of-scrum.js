window.LESSONS.push({
  id: 'whole-of-scrum',
  title: 'The whole of Scrum',
  summary: 'How the pieces fit, from the 2020 Scrum Guide.',
  sections: [
    {
      heading: 'A small frame',
      html: `
<p>Scrum fits on 13 pages. The <b>Scrum Guide</b> by Ken Schwaber and Jeff Sutherland is free, and the current version is from November 2020. It's a frame and not a complete method: it tells you little on purpose, and everything in it belongs together.</p>
<p>The idea behind it: you can't plan difficult things completely (Lesson 2.5). So you work in short, equal steps and look at the end of each: <b>What do we have now? What do we know now? What comes next?</b></p>
<p>That stands on three pillars:</p>
<ul><li><b>Transparency:</b> everybody can see how things really are.</li><li><b>Inspection:</b> you look at it often.</li><li><b>Adaptation:</b> you change something when you see that it isn't right.</li></ul>
<p>If one is missing, the other two are worth nothing. An honest board that nobody looks at doesn't help, and neither does looking without changing anything.</p>
`
    },
    {
      heading: '3, 5, 3',
      html: `
<ul><li><b>3 responsibilities:</b> Product Owner, Scrum Master, Developers. Together they're the Scrum Team, typically ten people or fewer.</li><li><b>5 events:</b> the Sprint, and within it Sprint Planning, Daily Scrum, Sprint Review, Sprint Retrospective.</li><li><b>3 artifacts:</b> Product Backlog, Sprint Backlog, Increment. Each has a commitment: the Product Goal, the Sprint Goal, the Definition of Done.</li></ul>
`
    },
    {
      heading: 'Five values',
      html: `
<p>Scrum only works if people live by five values: <b>commitment, focus, openness, respect, courage</b>. This sounds like a poster in the canteen, but it's meant very practically. <i>Courage</i> is the sentence "We won't make it" on Wednesday instead of on the last day. <i>Openness</i> is the board on which it says so.</p>
`,
      tip: 'Read the original at <a href="https://scrumguides.org" target="_blank" rel="noopener">scrumguides.org</a>. Much that people call "Scrum" isn\'t in it: story points, burndown charts, user stories, standing up. All of that is allowed, and none of it is demanded.'
    }
  ],
  exercises: [
    {
      id: 'whole-of-scrum-1',
      title: 'Is it in the Scrum Guide?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the Scrum Guide', 'Not in it'],
      items: [
      { text: 'Sprint Goal', bucket: 'In the Scrum Guide', why: '' },
      { text: 'Definition of Done', bucket: 'In the Scrum Guide', why: '' },
      { text: 'The team has typically ten people or fewer', bucket: 'In the Scrum Guide', why: '' },
      { text: 'Story points', bucket: 'Not in it', why: '' },
      { text: 'Standing up in the Daily Scrum', bucket: 'Not in it', why: '' },
      { text: 'Burndown chart as an obligation', bucket: 'Not in it', why: '' }
    ]
    },
    {
      id: 'whole-of-scrum-2',
      title: 'Two weeks',
      instructions: `<p>Put the events of a sprint in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Sprint Planning: why, what and how', 'Daily Scrum, every day, 15 minutes', 'Refining the backlog a little, along the way', 'Sprint Review: looking at the result with others', 'Sprint Retrospective: looking at how we work', 'The next sprint begins straight away']
    }
  ],
  quiz: [
    { q: 'What are the three pillars of Scrum?', options: ['Plan, build, test', 'Transparency, inspection, adaptation', 'Speed, quality, cost', 'Roles, meetings, documents'], answer: 1, explain: 'See how it is, look at it, change something.' },
    { q: 'How long may a sprint be at most?', options: ['Two weeks', 'One month', 'Three months', 'Any length'], answer: 1, explain: 'Shorter is possible. One to two weeks is common.' },
    { q: 'Story points are...', options: ['An obligation in Scrum', 'Common in many Scrum teams, but not mentioned in the Scrum Guide', 'Forbidden', 'The same as hours'], answer: 1, explain: 'Chapter 16 shows what they\'re good for.' }
  ],
  project:
  {
    id: 'whole-of-scrum-p',
    title: 'Your picture of Scrum',
    instructions: `<p>Draw or write the whole of Scrum on one page, for somebody who's never heard of it. Without a technical term that you don't explain.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s it for? Two sentences', placeholder: '...', rows: 4 }, { label: '2. Who\'s involved?', placeholder: '...', rows: 4 }, { label: '3. What happens in two weeks?', placeholder: '...', rows: 4 }, { label: '4. What does the team have at the end that it didn\'t have before?', placeholder: '...', rows: 4 }],
    checklist: ['My grandmother would understand it', '3, 5 and 3 are in it', 'I said why you do it, not only what'],
    model: `<p>"Imagine that we're cooking for a new restaurant and don't know yet what guests like. So we don't write a menu for the year. We always plan two weeks.</p>
<p><b>Rosa</b> (Product Owner) decides which dishes matter most. <b>The cooks</b> (Developers) decide how they do it and how much they can manage. <b>Sam</b> (Scrum Master) makes sure that it works: that somebody finally repairs the oven, and that people tell each other the truth.</p>
<p>On <b>Monday</b> we plan. <b>Every morning</b> we agree briefly who does what today. After two weeks we <b>invite guests</b> and watch how they eat. Then we sit down among ourselves: <b>what made our work hard, and what do we change?</b></p>
<p>And at the end there are two dishes on the menu that are really finished. Tested, with a price."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

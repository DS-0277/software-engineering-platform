window.LESSONS.push({
  id: 'project-charter',
  title: 'The project charter',
  summary: 'Goal, limits, authority and measures of success on one or two pages.',
  sections: [
    {
      heading: 'A birth certificate for your project',
      html: `
<p>Until now there was an idea. The <b>project charter</b> turns it into a project: a short document in which the sponsor says "this is what we do, this is who leads it, and this is what they may decide".</p>
<p>The last part is easily forgotten, and it is worth gold. Nobody reports to you, remember? The charter is the paper that says: <b>this person may order material up to $2,000 and may ask Tom's team for work until May.</b> Without it, you have to ask for permission every time.</p>
`
    },
    {
      heading: 'What is in it',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>At the café</th></tr><tr><td><b>Purpose</b></td><td>People on Mill Lane stay longer and come back</td></tr><tr><td><b>Goals you can check</b></td><td>Open on 14 May 2027. 60 guests a day in the first summer</td></tr><tr><td><b>In and out</b></td><td>In: building, kitchen, 30 seats. Out: a second terrace, catering</td></tr><tr><td><b>Rough time and money</b></td><td>14 weeks of building, $90,000 plus 10% reserve</td></tr><tr><td><b>Largest risks</b></td><td>Permission of the town, delivery time of the oven</td></tr><tr><td><b>People</b></td><td>Sponsor Rosa, project manager you, building Tom, kitchen Omar</td></tr><tr><td><b>What you may decide</b></td><td>Up to $2,000, and up to three days of delay</td></tr><tr><td><b>Signature</b></td><td>Rosa, with a date</td></tr></table></div>
<p>A charter is short. If it gets longer than two pages, somebody has started planning in it.</p>
`
    },
    {
      heading: 'Goals you can check',
      html: `
<p>"A lovely café that customers like" can't be missed, and it can't be reached either. Turn it into something that you could look up on a certain day: <b>what, how much, until when?</b> "60 guests a day on average in July and August 2027" can be read off the till.</p>
<p>Take two or three such goals, not ten. And check whether anybody could reach them in a stupid way. "60 guests a day" is easy with free cake. "...with an average of $7 each" isn't.</p>
`,
      tip: 'Let the sponsor sign, even in a small company and even if it feels odd. In that minute people read properly for the first time.'
    }
  ],
  exercises: [
    {
      id: 'project-charter-1',
      title: 'Does it belong in the charter?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No, that is planning'],
      items: [
      { text: 'Why we do this project', bucket: 'Yes', why: '' },
      { text: 'What is expressly not part of it', bucket: 'Yes', why: '' },
      { text: 'What the project manager may decide alone', bucket: 'Yes', why: '' },
      { text: 'The largest risks, in one line each', bucket: 'Yes', why: '' },
      { text: 'The list of all 84 tasks', bucket: 'No, that is planning', why: '' },
      { text: 'Which days Mina is on holiday', bucket: 'No, that is planning', why: '' },
      { text: 'The colour of the chairs', bucket: 'No, that is planning', why: '' }
    ]
    },
    {
      id: 'project-charter-2',
      title: 'A goal that can\'t be missed',
      instructions: `<p>Which goal could you check on 1 September without any discussion?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"In July and August, 60 guests a day come on average, counted at the till."', why: 'What, how much, when, and even how it is counted.' },
      { text: '"The café is as successful as possible."', why: 'Then every result would be right.' },
      { text: '"The café is well received."', why: 'By whom, and how much is "well"?' },
      { text: '"We offer first-class service."', why: 'Nobody writes the opposite.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does the charter give you that no plan can?', options: ['The order of the tasks', 'The authority to lead the project and to decide within limits', 'The exact costs', 'A list of all stakeholders'], answer: 1, explain: 'It is the sponsor\'s word, in writing.' },
    { q: 'Which goal can be checked?', options: ['A modern, friendly café', 'Satisfied customers', '60 guests a day on average in July and August 2027', 'The best cake in town'], answer: 2, explain: 'What, how much, until when.' },
    { q: 'Your charter has grown to eleven pages. What has probably happened?', options: ['It is especially good', 'Planning has slipped into it', 'The project is too large', 'The sponsor reads slowly'], answer: 1, explain: 'Keep the charter short, and put the details into the plan.' }
  ],
  project:
  {
    id: 'project-charter-p',
    title: 'Charter for the app',
    instructions: `<p>Write a charter for the ordering app. Rosa has agreed to the test: one shop, 20 plants, ten weeks, $8,000. The team: Mina (development), Ida (shop on Mill Lane), you.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Purpose', placeholder: '...', rows: 4 }, { label: 'Two goals you can check', placeholder: '...', rows: 4 }, { label: 'In and out', placeholder: '...', rows: 4 }, { label: 'Time and money', placeholder: '...', rows: 4 }, { label: 'People and what you may decide', placeholder: '...', rows: 4 }, { label: 'The two largest risks', placeholder: '...', rows: 4 }],
    checklist: ['It is a charter for the test, not for the whole app', 'After ten weeks you could tell whether the goals were met', '"Out" contains something that people will ask for', 'It says what you may decide alone'],
    model: `<p><b>Purpose:</b> Find out whether our customers order plants by phone if they can collect them without a queue.</p>
<p><b>Goals:</b> By 30 April, at least 150 orders have been collected on Mill Lane. At least half of the people who ordered once did so a second time.</p>
<p><b>In:</b> 20 plants, ordering, a message when it is ready. <b>Out:</b> paying in the app, the other two shops, home delivery.</p>
<p><b>Time and money:</b> 10 weeks, $8,000.</p>
<p><b>People:</b> Rosa is the sponsor, Mina develops, Ida runs it in the shop, I lead it. I decide what comes next, within the ten weeks and the $8,000. Anything beyond that goes to Rosa.</p>
<p><b>Risks:</b> Nobody hears about it. Orders stay lying around on Saturdays because the shop is full.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

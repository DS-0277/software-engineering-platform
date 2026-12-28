window.LESSONS.push({
  id: 'one-or-many',
  title: 'One application or many',
  summary: 'A first shape for Plant Clinic.',
  sections: [
    {
      heading: 'A house or a village',
      html: `
<p><b>One application</b> (a "monolith") is a house: all rooms under one roof, one front door, one move. <b>Many small services</b> ("microservices") are a village: every house on its own, with roads in between.</p>
<p>The village has advantages: each house can be rebuilt without the others, and many teams can work at the same time. But somebody has to build the roads, and between two houses it can rain.</p>
`
    },
    {
      heading: 'What it really depends on',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>House</th><th>Village</th></tr><tr><td>How many teams?</td><td>One to a few</td><td>Many, who get in each other's way</td></tr><tr><td>Do the parts have to grow differently?</td><td>Hardly</td><td>Very differently</td></tr><tr><td>Who looks after it at night?</td><td>One person can</td><td>Several who know it well</td></tr><tr><td>What if a call between two parts fails?</td><td>Doesn't happen</td><td>Happens every day</td></tr></table></div>
<p>Between the two there's a third shape, which fits most teams: the <b>modular monolith</b>. One house, but with <b>real walls</b>: photos, bookings, payments, messages. Each room has a door, and nobody climbs through the window. If one room gets too small one day, it can move out, because the walls are already there.</p>
<p>Little Oak chooses exactly that. One team, 60 visits a week, one Kofi.</p>
`,
      examples: [
        { caption: 'Plant Clinic, first shape', noRun: true, lang: 'text', code: `Web page        \\
Phone app        >   API   >   one application:  photos | bookings | payments | messages
Front desk      /                       |
(small database of its own)        database, photo storage` }
      ]
    },
    {
      heading: 'And the desk without internet?',
      html: `
<p>The front desk is a program of its own on Paul's computer, with a <b>small database of its own</b>. If the internet is gone, it goes on working and <b>sends the changes later</b>. This isn't free: what if Paul and a customer take the same time while it's gone? A rule has to be there before the code is: at the desk, some times are kept free for people who come in.</p>
`,
      tip: 'Begin with the house. It\'s easier to divide a well-built house than to make a house out of eleven huts.'
    }
  ],
  exercises: [
    {
      id: 'one-or-many-1',
      title: 'House or village?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One house with walls', 'Village'],
      items: [
      { text: 'A team of four, a new product', bucket: 'One house with walls', why: 'You don\'t even know yet where the borders are.' },
      { text: '40 teams, and each one wants to release every day', bucket: 'Village', why: 'Here, the roads are worth it.' },
      { text: 'Kofi looks after everything on his own', bucket: 'One house with walls', why: 'One thing to start, one thing to watch.' },
      { text: 'Turning videos into another format needs 200 times as much computing as the rest', bucket: 'Village', why: 'At least this part should be on its own.' },
      { text: 'Nobody knows yet whether customers want it', bucket: 'One house with walls', why: 'Keep it cheap to change.' },
      { text: 'The parts constantly need each other\'s data', bucket: 'One house with walls', why: 'Then they belong together.' }
    ]
    },
    {
      id: 'one-or-many-2',
      title: '"Netflix does it like that"',
      instructions: `<p>A freelancer suggests eleven services for Plant Clinic. "That's how the big ones do it." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Let\'s do six."', why: 'The middle between two answers isn\'t a reason.' },
      { text: '"Services are bad."', why: 'Not at all. Only not here.' },
      { text: '"If the big ones do it, it\'s right."', why: 'For 2,000 developers.' },
      { text: '"Which problem of ours does it solve? We\'re one team, and one booking would go through five services. If we draw clear walls now, we can take one out later."', why: 'Asks for the need and keeps the way open.' }
    ],
      answer: 3,
      explain: 'Take over the big companies\' problems first, then their solutions.'
    }
  ],
  quiz: [
    { q: 'What is a modular monolith?', options: ['An old application', 'One application with clear inner walls', 'Eleven services'], answer: 1, explain: 'One house, but nobody climbs through the window.' },
    { q: 'What is the price of many small services?', options: ['Calls between them can fail, and somebody has to look after all of them', 'They\'re slower to write in every case', 'None'], answer: 0, explain: 'That\'s worth it if many teams get in each other\'s way otherwise.' },
    { q: 'Where do you start with a new product and one team?', options: ['With a village', 'With a house that has clear walls', 'With a tower'], answer: 1, explain: 'The borders are only clear after a while. Then a part can move out.' }
  ],
  project:
  {
    id: 'one-or-many-p',
    title: 'A first shape',
    instructions: `<p>Draw the first shape of a system: boxes, arrows, four or five words for each.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which programs do people use?', placeholder: '...', rows: 4 }, { label: '2. One application or several? Why?', placeholder: '...', rows: 4 }, { label: '3. Which rooms does it have?', placeholder: '...', rows: 4 }, { label: '4. Where are the data?', placeholder: '...', rows: 4 }, { label: '5. What happens if one connection is broken?', placeholder: '...', rows: 4 }],
    checklist: ['The shape answers my drivers', 'Every box has a reason', 'I know which room would move out first'],
    model: `<p><b>Used:</b> web page, phone app, front desk.</p>
<p><b>One application</b> with walls, because one team looks after it.</p>
<p><b>Rooms:</b> photos and answers, bookings, payments, messages, sign-in.</p>
<p><b>Data:</b> one database, photos in a storage for files. At the desk a small copy of today and tomorrow.</p>
<p><b>Broken:</b> desk to server: go on working, send later. Payment service: keep the time for 15 minutes, try again.</p>
<p><b>Would move out first:</b> photos, if we ever have to work on thousands of them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

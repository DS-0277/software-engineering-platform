window.LESSONS.push({
  id: 'product-brief',
  title: 'The product brief',
  summary: 'Users, goal, measures, and what is left out.',
  sections: [
    {
      heading: 'One page that everybody can hold',
      html: `
<p>After discovery you know a lot. Now it has to fit on <b>one page</b>, the <b>product brief</b>. It isn't a specification. It says what it's about, for whom, how we notice that it works, and what we leave out.</p>
<p>Whoever joins later reads this page first. And whenever somebody asks "Couldn't we also ...?", you lay it on the table.</p>
`
    },
    {
      heading: 'Measures that can\'t be tricked',
      html: `
<p>"More bookings" sounds like a goal. But you could reach it by making photo answers worse. So give every goal a <b>partner</b> that watches over it: "80% answered within a day, <i>and</i> at most one in ten customers has to ask again."</p>
<p>Good measures describe what changes <b>for people</b>, not what the team has done. "Twelve features delivered" is work. "Fewer lost calls" is an effect.</p>
`,
      tip: 'Read the page aloud. If you have to breathe twice in one sentence, it\'s two sentences.'
    }
  ],
  exercises: [
    {
      id: 'product-brief-1',
      title: 'Effect or work?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Effect', 'Work'],
      items: [
      { text: 'Half as many lost calls', bucket: 'Effect', why: 'Something changes for people.' },
      { text: 'The app has 14 screens', bucket: 'Work', why: 'Nobody is helped by a number of screens.' },
      { text: 'Paul goes home on time on Saturdays', bucket: 'Effect', why: 'Yes, that\'s an effect too, and a good one.' },
      { text: 'All stories of the sprint are done', bucket: 'Work', why: 'Useful for the team, not a goal for the product.' },
      { text: 'Customers come before the plant is lost', bucket: 'Effect', why: 'That\'s what it\'s about.' },
      { text: 'The code has 90% test coverage', bucket: 'Work', why: 'Can help. It isn\'t the aim.' }
    ]
    },
    {
      id: 'product-brief-2',
      title: 'One more wish',
      instructions: `<p>Tess says: "Couldn't the app also show our special offers? It's only one page." The brief says that a shop isn't part of the first version. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"It isn\'t in the first version, because it doesn\'t help with lost calls. I\'ll write it on the list for later. What would you like to reach with it?"', why: 'The brief carries the no, and the need behind the wish isn\'t lost.' },
      { text: '"Ask Rosa."', why: 'Later, perhaps. First find out what it\'s about.' },
      { text: '"No. It says so on the page."', why: 'True, but Tess will feel run over.' },
      { text: '"All right, one page is nothing."', why: 'That\'s how brief pages turn into wish lists.' }
    ],
      answer: 0,
      explain: 'The brief says no, so you can stay friendly.'
    }
  ],
  quiz: [
    { q: 'What is a product brief for?', options: ['To say on one page what it\'s about, for whom, how we measure it, and what we leave out', 'To describe every screen', 'To replace the contract'], answer: 0, explain: 'And it helps you to say no in a friendly way.' },
    { q: 'Which of these is a good goal?', options: ['14 screens by May', 'At most 1 booking in 100 goes wrong', 'A modern app'], answer: 1, explain: 'It describes what changes for people, and you can count it.' },
    { q: 'Why does a goal need a partner?', options: ['So that there are more numbers', 'So that nobody reaches it by making something else worse', 'Because two people are responsible'], answer: 1, explain: 'Quick answers that help nobody would also be quick.' }
  ],
  project:
  {
    id: 'product-brief-p',
    title: 'Your own brief',
    instructions: `<p>Write the brief for your idea.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For whom, and in which situation?', placeholder: '...', rows: 4 }, { label: '2. Which problem? With a number, if you have one', placeholder: '...', rows: 4 }, { label: '3. How do you notice that it works, and which partner watches over it?', placeholder: '...', rows: 4 }, { label: '4. What do you leave out? At least three things', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'The measure describes people, not work', 'It hurts a little to leave something out'],
    model: `<p><b>For whom:</b> people in our house who come home after 7 in the evening and want to wash.</p>
<p><b>Problem:</b> in one week, 11 of 30 trips to the laundry room were for nothing.</p>
<p><b>It works when</b> after two months at most 3 of 30 trips are for nothing. Partner: nobody has to wait longer than two days for a time.</p>
<p><b>Left out:</b> paying, dryers, other houses, statistics.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

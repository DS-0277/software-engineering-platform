window.LESSONS.push({
  id: 'meet-lantern',
  title: 'Meet Lantern Ferries',
  summary: 'The company, the passengers and the problems you\'ll work on.',
  sections: [
    {
      heading: 'Three ferries and one harbour',
      html: `
<p>Lantern Ferries has sailed since 1962. 42 people work there. Three ferries, <i>Heron</i>, <i>Puffin</i> and <i>Curlew</i>, connect the town of <b>Saltmere</b> with three islands.</p>
<div class="tbl"><table><tr><th>Island</th><th>Takes</th><th>Single ticket</th></tr><tr><td><b>Alder</b></td><td>35 minutes</td><td>$12</td></tr><tr><td><b>Rowan</b></td><td>50 minutes</td><td>$15</td></tr><tr><td><b>Tern</b></td><td>75 minutes</td><td>$18</td></tr></table></div>
<p>Children from 4 to 15 pay half, smaller ones travel free, and a bicycle costs $3. In summer, 1,100 people sail every day, in winter 300. On about 18 days a year, the wind is too strong.</p>
`
    },
    {
      heading: 'Five passengers',
      html: `
<p>You'll meet these people again and again. They're made up, but the way they behave is taken from what researchers see everywhere.</p>
<ul><li><b>Leila Haddad</b>, 34, nurse, lives on Alder and works in town. Needs: speed, and the truth about the wind.</li><li><b>Marek Nowak</b>, 41, on holiday with Ola (3), Jan (9) and two bicycles. Everything is new to them.</li><li><b>Henrik Dahl</b>, 74, lives on Rowan. Sees badly in the middle of the eye, uses very large letters, prefers to talk to Bea.</li><li><b>Ines Moreau</b>, 52, runs the café on Tern. Sends boxes and rarely travels.</li><li><b>Sophea Chan</b>, 27, student. Buys tickets for parents who read Khmer, not English.</li></ul>
`
    },
    {
      heading: 'Your place: above the harbour café',
      html: `
<p>You're the new designer. On the first floor, above the café, sit <b>Noor Aziz</b> (design lead), <b>Mai Sok</b> (research) and <b>Theo Lindqvist</b> (development). Downstairs are <b>Bea Costa</b> at window 1, <b>Sunil Perera</b> with the flag and <b>Grace Obi</b>, who runs the company and pays for all this. <b>Priya Raman</b> does the marketing.</p>
<p>What everybody knows already:</p>
<ul><li>46 of 100 people who start a booking finish it.</li><li>The phone line takes 60 calls a day, and 40 of them ask: "Is it sailing?"</li><li>The app has 2.4 stars.</li></ul>
`,
      tip: 'Knowing the names isn\'t necessary. But each time you design something, ask: would it work for Leila <b>and</b> for Henrik?'
    }
  ],
  exercises: [
    {
      id: 'meet-lantern-1',
      title: 'Who has this problem?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Leila', 'Marek', 'Henrik', 'Ines'],
      items: [
      { text: 'The app says 09:40, and at the harbour hangs a different sign', bucket: 'Leila', why: 'Leila comes straight from a night shift. A wrong time costs an hour of sleep.' },
      { text: 'Do I need a ticket for a child of three?', bucket: 'Marek', why: 'Ola is three and travels free. But where does it say so?' },
      { text: 'The prices are light grey on white', bucket: 'Henrik', why: 'With weak eyesight, they\'re simply gone.' },
      { text: 'How do I send four boxes without travelling myself?', bucket: 'Ines', why: 'The app only knows people, not boxes.' },
      { text: 'Where do the bicycles go?', bucket: 'Marek', why: 'First visit, two bicycles, no idea.' },
      { text: 'The machine goes back to the start after 20 seconds', bucket: 'Henrik', why: 'Those who read slowly need more time than that.' }
    ]
    },
    {
      id: 'meet-lantern-2',
      title: 'Where would you begin?',
      instructions: `<p>You may spend your first morning anywhere. What gives you the most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'In the studio, reading about colours', why: 'The colours will still be there next week.' },
      { text: 'Beside Bea at window 1', why: 'Everything the website doesn\'t explain ends up at the window.' },
      { text: 'At home, designing a new first page', why: 'For whom? You haven\'t met anybody yet.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How many of the 60 calls a day ask whether the ferry sails?', options: ['About 10', 'All of them, on windy days only', 'About 40'], answer: 2, explain: 'Two thirds. It\'s a loud sign that something isn\'t where people look.' },
    { q: 'On the windy day, the app sold tickets for a cancelled ferry. What was the cause?', options: ['A mistake in the design of the ticket screen', 'The news travelled by phone and by hand, and never reached the app', 'The passengers hadn\'t read the message'], answer: 1, explain: 'The problem isn\'t on the screen at all. That\'s why designers look behind the counter too.' },
    { q: 'Why does the course always ask about Leila and Henrik together?', options: ['They need very different things from the same screen', 'They\'re the best customers', 'Because regular passengers and older people are the only ones who sail in winter'], answer: 0, explain: 'One is fast and tired, the other one sees badly and takes time. A design that works for both is usually good.' }
  ],
  project:
  {
    id: 'meet-lantern-p',
    title: 'A first letter',
    instructions: `<p>Write a short message to Noor after your first day. Don't suggest any solution yet.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Whom would you like to watch or talk to first? Why?', placeholder: '...', rows: 4 }, { label: 'Which number surprised you?', placeholder: '...', rows: 4 }, { label: 'Which three questions do you have now?', placeholder: '...', rows: 4 }, { label: 'What do you believe already, without having seen it?', placeholder: 'I assume that ...', rows: 4 }],
    checklist: ['There\'s no solution hidden in the message', 'My assumptions are marked as assumptions'],
    model: `<p>Hi Noor, I'd like to sit with <b>Bea</b> for a morning, because the questions at the window are what the website doesn't answer.</p>
<p>What surprised me: <b>40 of 60 calls</b> ask the same thing. That's two thirds of the phone line for one sentence.</p>
<p>My questions: How does Sunil's decision get to the website? What do people do between the call and the harbour? Who are the 54 of 100 who don't finish, and where do they go?</p>
<p>I <b>assume</b> that most of them buy at the window instead. I haven't checked that yet.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

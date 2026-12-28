window.LESSONS.push({
  id: 'what-a-stack-is',
  title: 'What a stack is',
  summary: 'The layers of a product, and the tools around it.',
  sections: [
    {
      heading: 'Two meanings of one word',
      html: `
<p>"What's your stack?" can mean two things:</p>
<ul><li><b>The product stack:</b> what the product is made of. The part that people see, the program behind it, the database, and the place where it all runs.</li><li><b>The tool stack:</b> what the team works with. Where requirements live, where the code lives, how it's tested, released and watched.</li></ul>
<p>Customers only notice the first. But the second decides how well you can work on the first. In this course you'll choose both.</p>
`
    },
    {
      heading: 'The layers of a product',
      html: `
<div class="tbl"><table><tr><th>Layer</th><th>Its job</th><th>Examples</th></tr><tr><td>Interface</td><td>What people see and touch</td><td>A web page, an app, a desktop program</td></tr><tr><td>Backend</td><td>Rules, sums, permissions</td><td>A program on a server</td></tr><tr><td>Data</td><td>Remembering, correctly and for long</td><td>A database, a store for photos</td></tr><tr><td>Hosting</td><td>The place where it runs</td><td>A cloud, a rented server, a computer in the cellar</td></tr><tr><td>Services</td><td>What you don't build yourself</td><td>Payments, sign-in, email, maps</td></tr></table></div>
<p>A layer can be very thin. A page with opening hours needs no database. But think about each one once. A layer that nobody chose was chosen by accident.</p>
`
    },
    {
      heading: 'The choices hang together',
      html: `
<p>Whoever chooses one layer often chooses others with it. A phone app for iOS needs a Mac to build it. A framework in Python brings people who know Python. A cloud function brings a certain way of storing data.</p>
<p>So don't choose five "best" parts. Choose parts that <b>fit each other</b> and your team.</p>
`,
      tip: 'Draw the layers of any product that you use. The question marks in your drawing are the interesting part.'
    }
  ],
  exercises: [
    {
      id: 'what-a-stack-is-1',
      title: 'Which layer is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Interface', 'Backend', 'Data', 'Hosting', 'Services'],
      items: [
      { text: 'The page on which customers choose a time', bucket: 'Interface', why: 'People touch it.' },
      { text: 'The rule "free until 24 hours before"', bucket: 'Backend', why: 'A rule that nobody may get around.' },
      { text: 'The list of all bookings since May', bucket: 'Data', why: 'Remembering.' },
      { text: 'Two rented machines in Frankfurt', bucket: 'Hosting', why: 'The place.' },
      { text: 'The company that charges the cards', bucket: 'Services', why: 'Not built by us.' },
      { text: 'Checking whether Paul may see this photo', bucket: 'Backend', why: 'Permissions belong here, not only in the page.' }
    ]
    },
    {
      id: 'what-a-stack-is-2',
      title: 'Which question is about the tool stack?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Which framework draws the pages?', why: 'Product.' },
      { text: 'Which service sends the emails?', why: 'Product, bought.' },
      { text: 'Which database keeps the bookings?', why: 'That\'s inside the product.' },
      { text: 'Where do we write down requirements, so that developers and testers see the same?', why: 'A tool of the team.' }
    ],
      answer: 3,
      explain: 'The product stack goes to the customers. The tool stack stays in the workshop.'
    }
  ],
  quiz: [
    { q: 'What\'s the difference between the product stack and the tool stack?', options: ['The product is made of one, the team works with the other', 'One is free, the other costs money', 'There is none'], answer: 0, explain: 'Both are chosen in this course.' },
    { q: 'Why is it not enough to choose the "best" part for each layer?', options: ['Because the best parts are too expensive', 'Because the parts must fit each other and the team', 'Because there may only be one maker'], answer: 1, explain: 'One choice brings others with it.' },
    { q: 'Where does the rule "free until 24 hours before" belong at the latest?', options: ['Only in the web page', 'In the backend, because everybody passes through there', 'In the hosting'], answer: 1, explain: 'A page can be got around. The backend is the door that nobody can avoid.' }
  ],
  project:
  {
    id: 'what-a-stack-is-p',
    title: 'Take one apart',
    instructions: `<p>Choose a product that you use every week. Guess its layers. You don't need to be right, only clear.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Interface: which ones are there?', placeholder: '...', rows: 4 }, { label: '2. Backend: which rules must it know?', placeholder: '...', rows: 4 }, { label: '3. Data: what must it never forget?', placeholder: '...', rows: 4 }, { label: '4. Services: what did they probably buy?', placeholder: '...', rows: 4 }, { label: '5. Which layer do you know least about, and how could you find out?', placeholder: '...', rows: 4 }],
    checklist: ['Every layer has a line', 'I marked guesses as guesses'],
    model: `<p><b>The app of my library.</b> Interface: web page, phone app, and the terminals in the entrance.</p>
<p><b>Backend:</b> how many books per person, how long, who is next in line.</p>
<p><b>Data:</b> who has which book. If that's lost, half the library is gone.</p>
<p><b>Bought (a guess):</b> email, card payments for fines.</p>
<p><b>Least known:</b> the terminals. I could ask at the desk who repairs them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

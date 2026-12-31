window.LESSONS.push({
  id: 'ux-ui-neighbours',
  title: 'UX, UI and their neighbours',
  summary: 'Six kinds of work behind one ticket, and what the job titles mean.',
  sections: [
    {
      heading: 'Two short words',
      html: `
<p><b>UX</b> means user experience: everything a person goes through with a product, before, during and after. For Leila, it starts with the thought "I want to go home" and ends on the island. The weather message belongs to it, and so does the person at the window.</p>
<p><b>UI</b> means user interface: the part you see and touch. Buttons, words, colours, the order of things on the screen.</p>
<p>The UI is one part of the UX. A beautiful screen for a ferry that doesn't sail is good UI and terrible UX. A plain paper sign that says "No sailings today, buses at 10:00" is the other way round.</p>
`
    },
    {
      heading: 'Who does what?',
      html: `
<p>In a big company, these are six people. At Lantern Ferries, they are two people with many hats.</p>
<div class="tbl"><table><tr><th>Work</th><th>Its question</th><th>For the ferry ticket</th></tr><tr><td><b>Research</b></td><td>What do people need, and what do they do?</td><td>Riding along for a week</td></tr><tr><td><b>Interaction design</b></td><td>What happens, in which order?</td><td>First the island, then the time</td></tr><tr><td><b>Visual design</b></td><td>What does it look like?</td><td>Big times, quiet colours</td></tr><tr><td><b>UX writing</b></td><td>Which words?</td><td>"Passengers", not "pax"</td></tr><tr><td><b>Service design</b></td><td>What happens around the screen?</td><td>Who tells the window about the wind?</td></tr><tr><td><b>Product management</b></td><td>What do we build first, and why?</td><td>Buying first, souvenirs never</td></tr></table></div>
<p>Titles are used loosely. A "UX designer" in one company draws screens all day, and in another one never does. A <b>product designer</b> usually does a bit of all of it. So read what a job asks for, not only what it's called.</p>
`
    },
    {
      heading: 'UX design is not decoration',
      html: `
<p>A common mistake: the developers build something, and at the end a designer "makes it nice". By then, the four fields for codes exist already. Only their colour can still change.</p>
<p>So a designer joins <b>before</b> the first line of code, and stays until people use the product. You'll do exactly that in this course.</p>
`
    }
  ],
  exercises: [
    {
      id: 'ux-ui-neighbours-1',
      title: 'Which kind of work is it?',
      instructions: `<p>Six things happen in the same week. What kind of work is each?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Research', 'Writing', 'Interaction', 'Visual', 'Service'],
      items: [
      { text: 'Counting why people call the phone line', bucket: 'Research', why: 'You\'re finding out what people need.' },
      { text: '"Your ticket is on its way" instead of "Transaction completed"', bucket: 'Writing', why: 'The words change, nothing else.' },
      { text: 'Asking for the island before the date', bucket: 'Interaction', why: 'The order of steps is interaction design.' },
      { text: 'Making the departure time the largest thing on the screen', bucket: 'Visual', why: 'Size leads the eye.' },
      { text: 'Giving the ticket office the same weather message as the app', bucket: 'Service', why: 'Staff and app belong to one service.' },
      { text: 'Watching three people at the ticket machine', bucket: 'Research', why: 'Watching is one of the best ways to find out.' },
      { text: 'A "Back" button that keeps everything typed so far', bucket: 'Interaction', why: 'It\'s about what happens after a tap.' }
    ]
    },
    {
      id: 'ux-ui-neighbours-2',
      title: 'An advertisement for a job',
      instructions: `<p>"UX/UI designer wanted. You draw screens after our developers' plan, choose colours and icons and prepare images." What is it really?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Service design', why: 'Nothing around the screen is mentioned.' },
      { text: 'Mostly UI work, under a longer title', why: 'Nobody in the text talks with people or decides what happens. That can be a fine job. It just isn\'t UX.' },
      { text: 'Classic UX work', why: 'Where\'s the research? Where does the person decide the order of steps?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the relation between UI and UX?', options: ['The UI is one part of the UX', 'They\'re two words for the same thing', 'UX comes first, and when it\'s finished, the UI begins'], answer: 0, explain: 'The experience includes everything around the screen as well. And the two are worked on side by side.' },
    { q: 'A paper sign tells everyone clearly that no ferry sails today. What is it?', options: ['Bad UX, because it isn\'t digital', 'Good UX without much of an interface', 'Good UI and bad UX'], answer: 1, explain: 'People know what to do. That\'s a good experience, even on paper.' },
    { q: 'Who decides which words stand on a button, if there\'s no writer in the team?', options: ['The developer who builds it, because it\'s only text', 'Nobody has to; the words come by themselves', 'The designer, because words are part of the design'], answer: 2, explain: 'Words are half of an interface. Chapter 11 is about nothing else.' },
    { q: 'Why should a designer join before the first line of code?', options: ['Because designers work more slowly', 'Because later only the surface can be changed cheaply', 'Because developers can\'t start without a colour palette'], answer: 1, explain: 'What happens in which order gets expensive to change once it\'s built.' }
  ],
  project:
  {
    id: 'ux-ui-neighbours-p',
    title: 'One service, six hats',
    instructions: `<p>Choose a service near you: a library, a bakery, a bus. Write one thing each kind of work would do there.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Research: what would you find out, and how?', placeholder: '...', rows: 4 }, { label: 'Interaction: which order of steps would you change?', placeholder: '...', rows: 4 }, { label: 'Visual: what should catch the eye first?', placeholder: '...', rows: 4 }, { label: 'Writing: which words would you replace?', placeholder: '...', rows: 4 }, { label: 'Service: what happens away from the screen, and who does it?', placeholder: '...', rows: 4 }, { label: 'Product: what comes first, and what never?', placeholder: '...', rows: 4 }],
    checklist: ['Every line names a thing to do, not only a topic', 'At least one line has nothing to do with a screen'],
    model: `<p><b>The town library.</b> <i>Research:</i> stand at the return desk for two hours and note what people ask.</p>
<p><i>Interaction:</i> let people extend a loan before asking them to log in, with the number on the card.</p>
<p><i>Visual:</i> on the shelf signs, the topic is big and the code is small. Today it's the other way round.</p>
<p><i>Writing:</i> "Extend by three weeks" instead of "Prolongation".</p>
<p><i>Service:</i> the person at the desk sees the same reservations as the website.</p>
<p><i>Product:</i> first extending from home. Never: a chat about the weather.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

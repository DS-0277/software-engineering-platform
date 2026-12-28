window.LESSONS.push({
  id: 'grow-change-safe',
  title: 'Built to grow, change and stay safe',
  summary: 'Scalability, maintainability and security as design goals that pull against each other.',
  sections: [
    {
      heading: 'Three wishes, one budget',
      html: `
<ul><li><b>Scalability:</b> does it still work with ten times as many people?</li><li><b>Maintainability:</b> can somebody change it in two years without fear?</li><li><b>Security:</b> does it hold when somebody wants to do harm?</li></ul>
<p>Everybody says yes to all three. But they <b>pull against each other</b>, and all three pull at the time you have. A second server makes it safer against failure and harder to understand. Encrypting everything protects it and makes searching difficult. A very simple structure is easy to change and has its limits.</p>
`
    },
    {
      heading: 'Growing',
      html: `
<p>There are two ways: a <b>larger</b> machine (up), or <b>more</b> machines (out). Up is easy and goes a long way. Out needs one condition: the application may <b>remember nothing in itself</b>. If a customer's sign-in is only in the memory of server 1, server 2 doesn't know them. So: put what's remembered into the database or a shared cache.</p>
<p>This costs almost nothing at the beginning and is expensive to change later. That's exactly the kind of preparation that pays.</p>
`
    },
    {
      heading: 'Changing',
      html: `
<p>A system is easy to change if a change stays <b>in one place</b>. The rule "free cancelling until 24 hours" should be in exactly one spot, and not on the web page, in the phone app, in the desk program and in an email. Lesson 10.6 is about this.</p>
`
    },
    {
      heading: 'Staying safe',
      html: `
<p>Security isn't a lock that you screw on at the end. In the design it means:</p>
<ul><li><b>As few rights as possible:</b> the web page may read free times. It may not read all customers.</li><li><b>Several doors, one behind the other:</b> if one doesn't hold, the next one does.</li><li><b>Never trust what comes from outside,</b> also not from your own phone app. Anybody can send what they like.</li><li><b>Ask early: "What could somebody do with this?"</b> That's called <b>threat modelling</b>. In Lesson 21.1 you'll do it in detail.</li></ul>
`,
      tip: 'Turn the wishes into sentences you can check: "With 10 times as many visitors, 95 of 100 pages load within 2 seconds." Otherwise "scalable" is only a nice word.'
    }
  ],
  exercises: [
    {
      id: 'grow-change-safe-1',
      title: 'Which goal does it serve?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Growing', 'Changing', 'Safe'],
      items: [
      { text: 'Sign-ins are kept in a shared place, not in one server', bucket: 'Growing', why: 'Then a second one can stand beside it.' },
      { text: 'The cancelling rule is in one place', bucket: 'Changing', why: 'One change, one test.' },
      { text: 'The web page can\'t read the list of all customers', bucket: 'Safe', why: 'As few rights as possible.' },
      { text: 'Photos are made smaller in the background', bucket: 'Growing', why: 'Nobody waits, and the work can be spread out.' },
      { text: 'The payment service is behind a door of our own', bucket: 'Changing', why: 'So it can be replaced.' },
      { text: 'Every request is checked again on the server', bucket: 'Safe', why: 'The phone app could have been changed by somebody.' }
    ]
    },
    {
      id: 'grow-change-safe-2',
      title: 'Speed against safety',
      instructions: `<p>Jonas: "If we check the rights on every request, that costs 4 milliseconds. Can't we leave it out for the photos?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Only for new customers."', why: 'And the photos of the others?' },
      { text: '"We\'ll do it after the start."', why: 'By then the photos will be in a search engine.' },
      { text: '"Yes, 4 milliseconds are a lot."', why: 'Nobody notices them.' },
      { text: '"No. Photos show people\'s living rooms. 4 milliseconds are the price. Where do we really lose time? Let\'s measure."', why: 'Weighs both sides, and looks for the speed somewhere else.' }
    ],
      answer: 3,
      explain: 'Know the price of each quality, and spend it on the right things.'
    }
  ],
  quiz: [
    { q: 'Which condition lets you put a second server beside the first?', options: ['That both are new', 'That the application keeps nothing in its own memory that others need', 'That it\'s written in Go'], answer: 1, explain: 'Whatever has to be remembered goes into a shared place.' },
    { q: 'What does "as few rights as possible" mean?', options: ['Each part and each person may only do what they need for their task', 'Nobody may do anything', 'Only the boss may do everything'], answer: 0, explain: 'If something is broken into, less is open.' },
    { q: 'Why do the three goals pull against each other?', options: ['Because the tools are bad', 'Because each costs time and often makes another one harder', 'They don\'t'], answer: 1, explain: 'That\'s why the drivers decide what comes first.' }
  ],
  project:
  {
    id: 'grow-change-safe-p',
    title: 'Three goals for your system',
    instructions: `<p>Write down for Plant Clinic or your own project what you do for each goal, and what you leave out.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Growing: how much is ten times? What do we prepare?', placeholder: '...', rows: 4 }, { label: '2. Changing: which three things will surely change? Where are they?', placeholder: '...', rows: 4 }, { label: '3. Safe: what\'s the worst that could happen, and what stands in its way?', placeholder: '...', rows: 4 }, { label: '4. Where do two goals pull against each other, and how do you decide?', placeholder: '...', rows: 4 }],
    checklist: ['Every goal has a sentence that can be checked', 'I\'ve left something out on purpose', 'There\'s one real conflict in it'],
    model: `<p><b>Growing:</b> ten times is 600 visits a week. One machine can do that. Prepared: nothing is remembered in the application itself.</p>
<p><b>Changing:</b> prices, cancelling rule, payment service. Each in one place.</p>
<p><b>Safe:</b> worst: all photos with names are published. In the way: rights on every request, photos without open addresses, deleted after 12 months.</p>
<p><b>Conflict:</b> Lena would like to search for all photos of a person quickly. That would need one large list. Decision: she searches by booking.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

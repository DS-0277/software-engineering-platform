window.LESSONS.push({
  id: 'what-backends-do',
  title: 'What the backend must do',
  summary: 'Requests, jobs, files and real-time messages.',
  sections: [
    {
      heading: 'Behind the counter',
      html: `
<p>Customers see the counter. Behind it, four kinds of work are going on:</p>
<ol><li><b>Requests:</b> somebody asks and waits for the answer. "Which times are free?" It has to be quick.</li><li><b>Jobs:</b> something has to be done, but nobody needs to wait for it. Sending an email, making photos smaller, reminding people every morning at 8.</li><li><b>Files:</b> large, few rules, many copies. They need a place of their own.</li><li><b>Messages in real time:</b> the server speaks first. "Lena has just answered."</li></ol>
<p>And one more thing that's always there: <b>looking after the rules</b>. Who may do what? Is the time still free? The counter can be painted over by anybody. The rules belong <b>behind</b> it.</p>
`
    },
    {
      heading: 'The most important cut',
      html: `
<p>The question for each task is: <b>does the customer have to wait for it?</b></p>
<p>After "Book" is pressed, exactly two things have to be finished: the time is reserved, and that's stored safely. The email, the smaller photo, the statistics: all of that goes on a list (a <b>queue</b>), and a helper (a <b>worker</b>) takes care of it.</p>
<p>This has a second advantage: if the email service is down for ten minutes, the booking still works. The worker tries again later.</p>
`,
      examples: [
        { caption: 'One request, two worlds', noRun: true, lang: 'text', code: `POST /visits     check  >  reserve  >  store  >  "Booked!"        0.2 seconds
                                        |
queue                                   +--> send email            whenever
                                        +--> make photo smaller    whenever
                                        +--> tell the front desk   within a second` }
      ],
      tip: 'Write a small time beside every step of a request. Everything above 200 milliseconds that the customer doesn\'t need belongs in the queue.'
    }
  ],
  exercises: [
    {
      id: 'what-backends-do-1',
      title: 'Wait or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Customer waits', 'In the background'],
      items: [
      { text: 'Is the time still free?', bucket: 'Customer waits', why: 'Without this answer, there\'s no booking.' },
      { text: 'Sending the confirmation by email', bucket: 'In the background', why: 'Two seconds later is fine too.' },
      { text: 'Making the 4 MB photo smaller', bucket: 'In the background', why: 'Lena will look at it only tomorrow.' },
      { text: 'Saving the booking', bucket: 'Customer waits', why: 'Only then may we say "Booked".' },
      { text: 'The report for Rosa, every Monday', bucket: 'In the background', why: 'At 5 in the morning.' },
      { text: 'Checking whether the sign-in is right', bucket: 'Customer waits', why: 'Without it, nothing goes on.' }
    ]
    },
    {
      id: 'what-backends-do-2',
      title: 'The email service is down',
      instructions: `<p>A customer books. The email service doesn't answer. The page shows: "Error, please try again." The customer tries three times. What's wrong with the design?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing.', why: 'Three bookings and no email?' },
      { text: 'The email service.', why: 'Every service is down at some time.' },
      { text: 'The email is part of the request. It belongs in the queue: then the booking would have worked, and the email would have come later.', why: 'And there wouldn\'t be three bookings either.' },
      { text: 'The customer should be more patient.', why: 'It said "try again".' }
    ],
      answer: 2,
      explain: 'What the customer doesn\'t have to wait for must not be able to stop them either.'
    }
  ],
  quiz: [
    { q: 'What is a queue for?', options: ['For customers who wait', 'For work that has to be done, but that nobody has to wait for', 'For saving money'], answer: 1, explain: 'A worker takes one task after the other and tries again if something fails.' },
    { q: 'Why are the rules checked on the server although the page has checked them already?', options: ['Because anybody can change the page or send requests of their own', 'Because the page is too slow', 'To be polite'], answer: 0, explain: 'What comes from outside is only a wish.' },
    { q: 'What has to be finished before the page says "Booked"?', options: ['Everything', 'The email', 'The time is reserved and stored safely'], answer: 2, explain: 'The rest comes afterwards.' }
  ],
  project:
  {
    id: 'what-backends-do-p',
    title: 'The four kinds of work',
    instructions: `<p>Take Plant Clinic or a product of your own, and list what its backend does.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Requests: the five most important ones', placeholder: '...', rows: 4 }, { label: '2. Jobs in the background, and by what time', placeholder: '...', rows: 4 }, { label: '3. Files: which, how large, how many?', placeholder: '...', rows: 4 }, { label: '4. Does the server ever have to speak first?', placeholder: '...', rows: 4 }, { label: '5. Which rules are checked there, although the page checks them already?', placeholder: '...', rows: 4 }],
    checklist: ['Nobody waits for something they don\'t need', 'I know what happens when a job fails', 'The rules are behind the counter'],
    model: `<p><b>Requests:</b> free times, book, cancel, send photo, my plants.</p>
<p><b>Jobs:</b> confirmation (at once), reminder (the day before, 17:00), photo smaller (within a minute), delete old photos (at night).</p>
<p><b>Files:</b> 300 photos a week, 4 MB.</p>
<p><b>Speaks first:</b> yes, at the front desk: a new booking should appear by itself.</p>
<p><b>Rules:</b> time still free, 24 hours, photo only for its owner. Everybody can send what they like.</p>
<p><b>A job fails:</b> try again after 1, 5 and 30 minutes, then Kofi gets a message.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

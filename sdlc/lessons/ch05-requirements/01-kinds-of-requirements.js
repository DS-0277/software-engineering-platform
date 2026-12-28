window.LESSONS.push({
  id: 'kinds-of-requirements',
  title: 'Kinds of requirements',
  summary: 'Business, user, functional, quality and limits.',
  sections: [
    {
      heading: 'Five kinds',
      html: `
<p>A <b>requirement</b> says what must be true when we're finished. There are five kinds, and each answers another question:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Question</th><th>Example</th></tr><tr><td>Business</td><td>Why does the company want it?</td><td>Half as many lost calls by November</td></tr><tr><td>User</td><td>What does somebody want to do?</td><td>A customer wants to know tonight whether it's serious</td></tr><tr><td>Functional</td><td>What does the system do?</td><td>The system sends a message when Lena has answered</td></tr><tr><td>Quality</td><td>How well does it do it?</td><td>The page appears within 2 seconds</td></tr><tr><td>Limit</td><td>What is fixed already?</td><td>Photos are stored in the EU</td></tr></table></div>
<p>Quality requirements are often called <b>non-functional requirements</b> (NFR). Limits are also called <b>constraints</b>.</p>
`
    },
    {
      heading: 'They hang together',
      html: `
<p>Every functional requirement should help a user requirement, and every user requirement a business one. If you can't find the thread upwards, ask: "What is this for?" Sometimes the answer is: for nothing any more.</p>
<p>And it goes downwards as well. A business goal without anything the system does is only a wish.</p>
`
    },
    {
      heading: 'The forgotten kind',
      html: `
<p>People tell you functions by themselves: "It should send a message." Quality is only mentioned when it's missing: "It was so slow!" So you have to <b>ask about it</b>:</p>
<ul><li>How fast? How many at once? How long may it be down?</li><li>Who may see what?</li><li>Who must be able to use it: with a screen reader, in bright sun, with gloves?</li><li>How long is it going to live, and who changes it?</li></ul>
`,
      tip: 'In the first talk with a client, write five headings on your sheet: why, who, what, how well, what\'s fixed. An empty heading is your next question.'
    }
  ],
  exercises: [
    {
      id: 'kinds-of-requirements-1',
      title: 'What\'s missing?',
      instructions: `<p>The list for the reminder reads: "The system sends a reminder one day before the visit. The reminder names day, time and place. The customer can cancel from the reminder." What kind is missing completely?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Functional requirements', why: 'All three are functional.' },
      { text: 'Quality: how reliable, in which language, how late may it come?', why: 'Exactly. A reminder that comes the day after fulfils all three sentences.' },
      { text: 'Business requirements only', why: 'They\'re missing too. But the greatest risk here is that the reminder doesn\'t come on time.' },
      { text: 'Nothing is missing', why: 'Then read it again as a tester.' }
    ],
      answer: 1,
      explain: 'When a list only has functions, ask "how well?" about each one.'
    }
  ],
  quiz: [
    { q: '"Photos are stored in the EU." Which kind is it?', options: ['Functional', 'A limit', 'Business'], answer: 1, explain: 'It\'s fixed before anybody begins to design.' },
    { q: 'Which kind do people rarely mention by themselves?', options: ['Quality', 'Functions', 'Business goals'], answer: 0, explain: 'It\'s only noticed when it\'s missing.' },
    { q: 'A function helps no user and no business goal. What do you do?', options: ['Build it anyway, it\'s in the list', 'Test it twice', 'Ask what it\'s for, and perhaps cross it out'], answer: 2, explain: 'Every line costs money for years.' }
  ],
  project:
  {
    id: 'kinds-of-requirements-p',
    title: 'All five kinds',
    instructions: `<p>Choose one part of Plant Clinic: photo, booking, paying or the front desk. Write at least one requirement of every kind.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Business: what for?', placeholder: '...', rows: 4 }, { label: '2. User: who wants to do what?', placeholder: '...', rows: 4 }, { label: '3. Functional: two things that the system does', placeholder: '...', rows: 4 }, { label: '4. Quality: two, with a number', placeholder: '...', rows: 4 }, { label: '5. Limit: what\'s fixed already?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a thread from every function to the business goal', 'The quality has numbers', 'The limit is really fixed, not only usual'],
    model: `<p><b>Part: the front desk.</b> <i>Business:</i> at most 1 booking in 100 goes wrong.</p>
<p><b>User:</b> Paul wants to enter a booking while the customer is standing in front of him.</p>
<p><b>Functional:</b> the program shows free times for the next 14 days. It prints a label for every plant.</p>
<p><b>Quality:</b> a booking takes at most 30 seconds. Without internet, the program works on for 4 hours.</p>
<p><b>Limit:</b> the label printer from 2016 stays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

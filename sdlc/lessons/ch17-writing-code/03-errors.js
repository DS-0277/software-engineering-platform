window.LESSONS.push({
  id: 'errors',
  title: 'Errors and edge cases',
  summary: 'Failing clearly and safely.',
  sections: [
    {
      heading: 'The happy way is half of the work',
      html: `
<p>"Choose a photo, send, done." That's the <b>happy path</b>. In reality Mrs. Yilmaz sends an empty file, Karim sends 40 at once, Omar sends a PDF and the train goes into a tunnel.</p>
<p>There are only a few kinds of trouble, and for each one there's an answer:</p>
<div class="tbl"><table><tr><th>Trouble</th><th>Example</th><th>Answer</th></tr><tr><td>The input is wrong</td><td>A PDF instead of a photo</td><td>Say what's wrong and what helps</td></tr><tr><td>It's not possible now</td><td>Time already taken</td><td>Offer something else</td></tr><tr><td>Somebody else is not answering</td><td>Email service is down</td><td>Try again later, carry on</td></tr><tr><td><b>We</b> made a mistake</td><td>A value is missing that must be there</td><td>Stop, log, give a number</td></tr></table></div>
`
    },
    {
      heading: 'Never swallow a fault',
      html: `
<p>The worst piece of code in the world is this:</p>
<p>\`\`<code> try { savePhoto(photo) } catch (e) { } </code>\`\`</p>
<p>Something goes wrong, and <b>nobody ever finds out</b>. The customer sees "Sent!", Lena sees nothing. If you catch a fault, do at least one of three things: solve it, tell somebody, or pass it on.</p>
`
    },
    {
      heading: 'What the customer sees and what we see',
      html: `
<ul><li><b>Customer:</b> "That didn't work, and it's our fault. Your photo has been kept. Please try again in a few minutes. Number: K7F2."</li><li><b>Log:</b> the same number, what was called, what failed. No passwords, no card numbers, no photo.</li></ul>
<p>With the number, Hana finds the matching place in seconds.</p>
`,
      tip: 'Go through the edges for every input: nothing, one, very many, the same twice, too early, too late, letters instead of digits.'
    }
  ],
  exercises: [
    {
      id: 'errors-1',
      title: 'What\'s the right reaction?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tell the customer', 'Try again later', 'Stop and log it'],
      items: [
      { text: 'The file is a PDF', bucket: 'Tell the customer', why: 'They can do something about it.' },
      { text: 'The email service isn\'t answering', bucket: 'Try again later', why: 'The booking is valid all the same.' },
      { text: 'The price is negative', bucket: 'Stop and log it', why: 'That can\'t be. Better stop than carry on calculating.' },
      { text: 'The time has just been taken', bucket: 'Tell the customer', why: 'With two other times.' },
      { text: 'The label printer has no paper', bucket: 'Try again later', why: 'Keep it in the queue.' },
      { text: 'A visit without a customer in the database', bucket: 'Stop and log it', why: 'Our mistake.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is wrong with an empty <code>catch</code>?', options: ['It\'s slow', 'A fault disappears without anybody finding out', 'Nothing'], answer: 1, explain: 'Solve it, tell somebody, or pass it on.' },
    { q: 'What makes a good error message?', options: ['An exact technical description', '"An error has occurred"', 'It says what happened and what helps'], answer: 2, explain: 'And it doesn\'t blame anybody.' },
    { q: 'Which data must never be in the log?', options: ['Passwords and card numbers', 'The time', 'The number of the fault'], answer: 0, explain: 'Many people and tools read logs.' }
  ],
  project:
  {
    id: 'errors-p',
    title: 'Twelve kinds of trouble',
    instructions: `<p>Take a page from Plant Clinic or your project, and collect what can go wrong.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The page and its happy path', placeholder: '...', rows: 4 }, { label: '2. Eight things that go wrong', placeholder: '...', rows: 4 }, { label: '3. For three of them: the message for the customer', placeholder: '...', rows: 4 }, { label: '4. For one of them: what\'s in the log?', placeholder: '...', rows: 4 }, { label: '5. Which one would nobody notice today?', placeholder: '...', rows: 4 }],
    checklist: ['Each message says what helps', 'No message blames the person', 'The log contains nothing secret'],
    model: `<p><b>Page:</b> borrow a tool.</p>
<p><b>Trouble:</b> tool already gone; the member is blocked; pressed twice; day in the past; club closed on that day; internet gone; tool is being repaired; member has forgotten the password.</p>
<p><b>Message:</b> "The drill has just been borrowed. The next free day is Thursday."</p>
<p><b>Log:</b> number M4X1, member id, tool id, "loan without a tool".</p>
<p><b>Nobody would notice:</b> emails that don't arrive.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

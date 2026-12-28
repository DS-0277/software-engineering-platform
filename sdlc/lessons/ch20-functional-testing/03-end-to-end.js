window.LESSONS.push({
  id: 'end-to-end',
  title: 'System and end-to-end testing',
  summary: 'The whole system against its requirements, and a customer\'s full path through it.',
  sections: [
    {
      heading: 'The whole thing, as in real life',
      html: `
<ul><li><b>System testing:</b> everything is put together, on a system like the real one, and compared with the requirements: functions, but also speed, rights, printing.</li><li><b>End-to-end testing</b> (E2E): one customer's way from beginning to end. Karim opens the page, books, pays, gets an email, and Paul sees him in the list.</li></ul>
<p>These tests see what no other test sees: whether it works <b>together</b>. In return, they're slow (seconds to minutes), break more easily, and if one's red, you don't yet know where.</p>
`
    },
    {
      heading: 'Few, but the right ones',
      html: `
<p>At Little Oak there are <b>six</b> end-to-end tests, not 200:</p>
<ol><li>Send a photo, get an answer</li><li>Book and pay for a visit</li><li>Cancel, money comes back</li><li>Paul: arrival, label</li><li>Lena: today's list</li><li>Sign in on a new phone</li></ol>
<p>Ask: "If this doesn't work, is it worth getting somebody out of bed?" Everything else is checked by faster tests.</p>
`,
      examples: [
        { caption: 'What it looks like in Playwright', noRun: true, lang: 'js', code: `test('Karim books and pays for a visit', async ({ page }) => {
  await page.goto('/book');
  await page.getByRole('button', { name: 'Tuesday 9:20' }).click();
  await page.getByLabel('Your plant').fill('Fern');
  await page.getByRole('button', { name: 'Pay $25' }).click();
  await expect(page.getByText('Your visit is booked')).toBeVisible();
});` }
      ]
    },
    {
      heading: 'So that they don\'t fail by chance',
      html: `
<ul><li><b>Look for things the way people do:</b> the button with the name "Pay", not the third <code>div</code>. That checks accessibility at the same time.</li><li><b>Never wait for a fixed time.</b> Not "wait 3 seconds", but "wait until it says 'booked'".</li><li><b>Each test brings its own data</b> and doesn't depend on others.</li><li><b>Prepare through the back door:</b> if the test is about cancelling, create the visit through the API, not by clicking.</li></ul>
`,
      tip: 'Let the tool record a video and pictures when a test fails. Then you see what happened, instead of guessing.'
    }
  ],
  exercises: [
    {
      id: 'end-to-end-1',
      title: 'End-to-end or something smaller?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['End-to-end', 'Smaller'],
      items: [
      { text: 'Book, pay, and Paul sees it', bucket: 'End-to-end', why: 'The way that the money comes in on.' },
      { text: '14 different error messages in the form', bucket: 'Smaller', why: 'Unit tests, in milliseconds.' },
      { text: 'Refund at 23, 24 and 25 hours', bucket: 'Smaller', why: 'A rule.' },
      { text: 'Sign in on a new phone and see your own plants', bucket: 'End-to-end', why: 'Many parts play together.' },
      { text: 'Is the name shortened to 18 characters?', bucket: 'Smaller', why: 'One function.' }
    ]
    },
    {
      id: 'end-to-end-2',
      title: '200 end-to-end tests',
      instructions: `<p>A team has 200 of them. They take 70 minutes, and in every run three fail by chance. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Buy faster computers', why: 'Then three fail by chance after 40 minutes.' },
      { text: 'Run them only once a month', why: 'Then you find out a month later.' },
      { text: 'Keep the 10 most important ways, and check the rest with smaller, faster tests', why: 'The cases are still tested, just further down.' },
      { text: 'Run each three times', why: '210 minutes, and nobody believes in red.' }
    ],
      answer: 2,
      explain: 'It isn\'t about testing less, but about testing each thing at the lowest level that can find it.'
    }
  ],
  quiz: [
    { q: 'What can only an end-to-end test show?', options: ['That a function calculates correctly', 'That all the parts work together for a customer', 'That the code is beautiful'], answer: 1, explain: 'From the button to the list at the front desk.' },
    { q: 'Why are there only a few of them?', options: ['They\'re slow, break easily, and don\'t say where the fault is', 'They\'re forbidden', 'They\'re too easy'], answer: 0, explain: 'Each case is tested as far down as possible.' },
    { q: 'How does a good test wait?', options: ['3 seconds', '30 seconds, to be safe', 'Until the expected thing is visible'], answer: 2, explain: 'Fixed times are either too short or too long.' }
  ],
  project:
  {
    id: 'end-to-end-p',
    title: 'Your six ways',
    instructions: `<p>Which ways through your product must never break?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three to six ways, one line each', placeholder: '...', rows: 4 }, { label: '2. Write out one of them, step by step, with what\'s expected', placeholder: '...', rows: 4 }, { label: '3. What does the test prepare through the back door?', placeholder: '...', rows: 4 }, { label: '4. Which cases do you leave to smaller tests?', placeholder: '...', rows: 4 }, { label: '5. What would you be got out of bed for?', placeholder: '...', rows: 4 }],
    checklist: ['At most six', 'Every step has something visible that\'s expected', 'No fixed waiting times'],
    model: `<p><b>Ways:</b> borrow, return, reminder arrives, Ana adds a new tool.</p>
<p><b>Borrow:</b> open page, sign in, search for "drill": one result. Press "Borrow": "Yours until 14 March". The list "My tools" shows the drill. For Karl, it's now shown as taken.</p>
<p><b>Back door:</b> member and drill are created directly in the database.</p>
<p><b>Smaller:</b> fines, long names, forbidden tools.</p>
<p><b>Out of bed:</b> nothing. It's a club. But at breakfast: "borrow".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

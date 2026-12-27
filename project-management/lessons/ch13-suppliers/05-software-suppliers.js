window.LESSONS.push({
  id: 'software-suppliers',
  title: 'Software suppliers',
  summary: 'Subscriptions, service levels, data and lock-in.',
  sections: [
    {
      heading: 'You\'re buying a service, not a thing',
      html: `
<p>A table belongs to you when you've paid for it. The booking system doesn't. You <b>rent</b> it, month after month, and somebody else runs it. This is called <b>SaaS</b> (software as a service). It has great advantages: no server, no updates, starts tomorrow.</p>
<p>It also has other questions than a kitchen. What if it's down on a Saturday? Who has our customers' data? What does it cost in three years? How do we get out?</p>
`
    },
    {
      heading: 'Four things to look at',
      html: `
<p><b>The price in three years.</b> $12 per person per month sounds small. For 25 people and three years that's $10,800. Which functions are only in the dearer plan? How much may they raise the price?</p>
<p><b>The service level (SLA).</b> "99.5% available" sounds good and means <b>up to 3.6 hours down each month</b>. When does the clock run, what do you get back, and how fast does somebody answer?</p>
<p><b>The data.</b> Where does it lie? Who may read it? What happens after the contract ends? For data about people, laws such as the GDPR apply in Europe, and then you need a contract about processing the data.</p>
<p><b>Getting out.</b> Can you take all of your data with you, in a form that others can read? How long is the notice? If the answer's "difficult", then it's called <b>lock-in</b>: you stay not because you want to, but because you can't leave.</p>
`
    },
    {
      heading: 'Custom software',
      html: `
<p>If somebody builds software <i>for you</i>, there's more: <b>Who owns the code?</b> Where does it lie, and can somebody else continue it? Is there a test for acceptance? And who repairs mistakes, for how long, at what price? In Chapter 22, you'll follow such a project from inside.</p>
<p>And one small check for all of them: <b>try the exit in the first week.</b> Export the data and open it. If it works then, it'll probably work in three years.</p>
`,
      tip: 'Don\'t ask the supplier for a reference. Ask for a customer who has <i>left</i>. If they say "There aren\'t any", you know something too.'
    }
  ],
  exercises: [
    {
      id: 'software-suppliers-1',
      title: 'The real price',
      instructions: `<p>Two booking systems over three years, with 6 people in the first year and 25 from the second on.</p>`,
      kind: 'sheet',
      sheet: `. | TableTop | Bookly
Setting up | 0 | 900
Per person and month | 12 | 7
People in year 1 | 6 | 6
People in years 2 and 3 | 25 | 25
Price rise from year 2 | 10% | 0%
.
Year 1
Years 2 and 3 together
Three years
!format B2:C3 $#,##0.00
!format B6:C6 0%
!format B8:C10 $#,##0
!width A 220
!input B8:C10`,
      goals: [
      { t: 'Row 8: setting up plus 12 months', f: function (s, h) { return (['B','C'].every(c => h.is(c + '8', '=' + c + '2+12*' + c + '3*' + c + '4'))); } },
      { t: 'Row 9: 24 months at the new price', f: function (s, h) { return (['B','C'].every(c => h.is(c + '9', '=24*' + c + '3*(1+' + c + '6)*' + c + '5'))); } },
      { t: 'Row 10: both together', f: function (s, h) { return (['B','C'].every(c => h.is(c + '10', '=' + c + '8+' + c + '9'))); } }
    ],
      ask: [
      { q: 'TableTop is cheaper in the first year only if...', options: [['It always is', 'Compare row 8: 864 against 1,404.'], ['It is, by $540. Over three years it\'s about $3,200 dearer', 'Advertising shows you year 1.'], ['It never is', 'Look at row 8.']], answer: 1 }
    ],
      hint: 'Row 9: <code>=24*B3*(1+B6)*B5</code>',
      solution: `B8: =B2+12*B3*B4
C8: =C2+12*C3*C4
B9: =24*B3*(1+B6)*B5
C9: =24*C3*(1+C6)*C5
B10: =B8+B9
C10: =C8+C9`
    },
    {
      id: 'software-suppliers-2',
      title: '"All of our data is safe there"',
      instructions: `<p>The supplier says: "Your data is one hundred percent safe with us." What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"How much does more safety cost?"', why: 'You don\'t even know yet what there is.' },
      { text: 'Nothing, that\'s a clear statement.', why: 'Nobody can promise one hundred percent.' },
      { text: '"Where does it lie, who can read it, how do you notice a break-in, and by when would we be told?"', why: 'Four questions that can be answered. Who can\'t answer them hasn\'t thought about it.' },
      { text: '"Can you put that in writing?"', why: 'Good, but only after the four questions.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: '"99.5% available" means how long down per month at most?', options: ['About 4 minutes', 'About half an hour', 'Between three and four hours', 'About two days'], answer: 2, explain: '0.5% of 720 hours is 3.6 hours.' },
    { q: 'What is lock-in?', options: ['A security function', 'You stay with a supplier because leaving would be too difficult', 'A contract for 24 months', 'An encrypted connection'], answer: 1, explain: 'Try the exit in the first week.' },
    { q: 'You have software built for you. What must be clear besides price and date?', options: ['The programming language of the invoice', 'Who owns the code, and who repairs it for how long', 'The name of the app', 'The colour of the buttons'], answer: 1, explain: 'And whether somebody else can carry on with it.' }
  ],
  project:
  {
    id: 'software-suppliers-p',
    title: 'Your contracts for software',
    instructions: `<p>Take a program for which you or your company pays every month.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does it cost over three years, for all users?', placeholder: '...', rows: 4 }, { label: '2. What happens if it\'s down for a day?', placeholder: '...', rows: 4 }, { label: '3. Which data is in it, and where is it?', placeholder: '...', rows: 4 }, { label: '4. Try the exit: export your data. What did you get?', placeholder: '...', rows: 4 }, { label: '5. Would you buy it again?', placeholder: '...', rows: 4 }],
    checklist: ['I really tried the export', 'I know the notice period', 'I looked at the price for three years'],
    model: `<p><b>Photo storage,</b> $9.99 a month: $360 in three years.</p>
<p><b>One day down:</b> annoying, nothing more.</p>
<p><b>Data:</b> 41,000 photos of 15 years, on servers in another country. I found this out only today.</p>
<p><b>Exit:</b> The export took nine hours and came in 63 packages. The dates were there, the albums were gone.</p>
<p><b>Buy again?</b> Yes, but from now on I'll keep a copy on a disk at home. And the notice is one month, good to know.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

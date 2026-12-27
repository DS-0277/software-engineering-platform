window.LESSONS.push({
  id: 'promising-dates',
  title: 'Promising a date',
  summary: 'Giving a range and a confidence level, and staying firm when somebody wants "just a number".',
  sections: [
    {
      heading: 'Three dates, not one',
      html: `
<p>Somebody asks: "When will it be finished?" You have three answers in your pocket:</p>
<ul><li><b>The plan date.</b> What you work towards inside the team. It holds in about half of all cases.</li><li><b>The promise.</b> What you tell others. It holds in at least 80 of 100 cases.</li><li><b>The wall.</b> What must not be passed under any circumstances.</li></ul>
<p>Trouble starts when one is mistaken for the other. If Rosa hears the plan date and prints it in the newspaper, you've got a problem that you made yourself.</p>
`
    },
    {
      heading: 'A sentence that works',
      html: `
<p>> "<b>Between 26 April and 10 May. I'm fairly sure about 10 May: four out of five. On 1 April, when the kitchen has a fixed date, I'll narrow it down.</b>"</p>
<p>It contains four things: a range, a date you can build on, how sure you are, and <b>when you will know more</b>. The last is the most important one. A range sounds like an excuse. A range with a date on which it gets smaller sounds like a plan.</p>
`
    },
    {
      heading: '"Just give me a date"',
      html: `
<p>That sentence will come. What people need behind it is usually one of these: <i>Can I print the invitations? Can I give notice on the flat? What do I tell my boss?</i> Ask for it. Then give the date that fits <b>that decision</b>.</p>
<p>For the printed invitations: the promise. For "Shall I come and have a look?": the plan date. And if they insist on one number, then name the later one. Never the middle.</p>
`,
      tip: 'Whenever you name a date, say in the same breath when you\'ll look at it again. Then a change is no breach of a promise, but the announced update.'
    }
  ],
  exercises: [
    {
      id: 'promising-dates-1',
      title: 'Which date do you give?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The 50% date', 'The 80% date or later'],
      items: [
      { text: 'The team asks what it should work towards', bucket: 'The 50% date', why: '' },
      { text: 'Your own diary for the final checks', bucket: 'The 50% date', why: '' },
      { text: '800 invitations go to print', bucket: 'The 80% date or later', why: '' },
      { text: 'Three waiters want to give notice at their old jobs', bucket: 'The 80% date or later', why: '' },
      { text: 'The newspaper wants to announce the opening', bucket: 'The 80% date or later', why: '' }
    ]
    },
    {
      id: 'promising-dates-2',
      title: 'Whose number?',
      instructions: `<p>Rosa: "Let's meet in the middle. You say 10 May, I'd like 26 April. So let's say 3 May." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Agreed."', why: 'You\'ve sold a chance of 80% for one of 45%, without getting anything for it.' },
      { text: '"I can\'t make the project faster by agreeing on it. But if you decide today to open with 20 seats, then 3 May becomes realistic."', why: 'Dates aren\'t bargained about. Scope is.' },
      { text: '"No."', why: 'Right, but she\'s left alone with her wish.' },
      { text: '"Then 6 May."', why: 'Now you\'re really bargaining.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is a good promise date?', options: ['The date with a chance of 50%', 'The earliest possible date', 'A date that holds in at least 80 of 100 cases', 'The date the other person wants to hear'], answer: 2, explain: 'You work towards the 50% date. You promise the later one.' },
    { q: 'Which part of the answer turns a range into a plan?', options: ['An apology', 'When you\'ll know more and narrow it down', 'The number of simulations', 'An average'], answer: 1, explain: '"On 1 April I\'ll tell you more exactly."' },
    { q: '"Let\'s meet in the middle." Why isn\'t that a good idea with dates?', options: ['It\'s impolite', 'The project doesn\'t get faster by agreeing. Only the chance of keeping the date gets smaller', 'The middle is always too late', 'Only the sponsor may do that'], answer: 1, explain: 'Talk about scope, money or risk instead.' }
  ],
  project:
  {
    id: 'promising-dates-p',
    title: 'Your promise',
    instructions: `<p>Somebody is waiting for something from you. Write the message.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your three dates: plan, promise, wall', placeholder: '...', rows: 4 }, { label: '2. What does the other person need the date for?', placeholder: '...', rows: 4 }, { label: '3. The message in three to four sentences', placeholder: '...', rows: 4 }, { label: '4. What do you say to "Can\'t you do it faster?"', placeholder: '...', rows: 4 }],
    checklist: ['The message has a range and says how sure I am', 'It says when I\'ll know more', 'The date fits the decision the other person has to take', 'For "faster", I offer less scope, not more hope'],
    model: `<p><b>Dates:</b> Plan Thursday, promise Tuesday, wall the following Friday (the fair).</p>
<p><b>Needed for:</b> Noor has to order the frames for the pictures. Delivery takes three days.</p>
<p><b>Message:</b> "Hi Noor, you'll get the twelve pictures between Thursday and next Tuesday, for certain by Tuesday noon (90%). Order the frames for Tuesday. On Thursday morning I'll tell you whether it will be earlier. If you need some sooner, I'll do the six large ones first."</p>
<p><b>"Faster?":</b> "Six pictures on Thursday, yes. All twelve: Tuesday."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'quality-requirements',
  title: 'Quality requirements',
  summary: 'Speed, growth, uptime, access and security, with numbers.',
  sections: [
    {
      heading: 'Good, better, too expensive',
      html: `
<p>"Must always work" sounds sensible. But each step closer to "always" costs more than the one before. So quality needs a <b>number that fits the product</b>, not the highest one.</p>
<div class="tbl"><table><tr><th>Quality</th><th>A question</th><th>Plant Clinic</th></tr><tr><td>Speed</td><td>How long do people wait?</td><td>95 of 100 pages within 2 seconds</td></tr><tr><td>Amount</td><td>How many at the same time?</td><td>80 people on Monday at 9</td></tr><tr><td>Uptime</td><td>How long may it be down?</td><td>At most 4 hours a month, not on Saturday</td></tr><tr><td>Safety of data</td><td>How much may be lost?</td><td>At most the last hour</td></tr><tr><td>Access</td><td>Who has to be able to use it?</td><td>Level AA of the WCAG guidelines</td></tr><tr><td>Security</td><td>Who may do what?</td><td>Only Lena, Paul and the customer see a photo</td></tr><tr><td>Changing</td><td>How quickly can it be changed?</td><td>A new price in a day</td></tr></table></div>
`
    },
    {
      heading: 'A good quality requirement has four parts',
      html: `
<p><b>Situation, number, unit, share.</b> "On Monday at 9, with 80 people at the same time (<i>situation</i>), 95 of 100 pages (<i>share</i>) appear within 2 (<i>number</i>) seconds (<i>unit</i>)."</p>
<p>Why "95 of 100"? Because there's always one with a bad connection. If you demand 100 of 100, you'll never be done.</p>
`
    },
    {
      heading: 'Where do numbers come from?',
      html: `
<ul><li>From <b>today</b>: how is it now? Paul needs four minutes for a booking.</li><li>From <b>what people stand</b>: when do they give up?</li><li>From <b>others</b>: what do customers know from elsewhere?</li><li>From <b>the price</b>: what does the next step cost, and who pays?</li></ul>
<p>If nobody knows a number, suggest one. "Is it all right if it's down for a whole day?" "No!" "For an hour?" "Hm, on a Tuesday." Now you're talking.</p>
`,
      tip: 'Don\'t ask "How important is security to you?" Everybody says "very". Ask: "What would be the worst thing that could happen to a customer\'s photo?"'
    }
  ],
  exercises: [
    {
      id: 'quality-requirements-1',
      title: '99.99% for the clinic?',
      instructions: `<p>Rosa has read that good systems reach 99.99% uptime. That's about four minutes down a month. It would take a second set of servers and somebody on call day and night. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Of course, only the best.', why: 'It would cost more than the clinic earns.' },
      { text: 'No numbers at all. "We do our best."', why: 'Then nobody knows when it\'s good enough.' },
      { text: '99.5%, and never on Saturday from 9 to 14. That\'s what it costs, and that\'s what 99.99% would cost.', why: 'The choice is Rosa\'s, and now it can be made.' },
      { text: '95% is enough.', why: 'That\'s a day and a half every month.' }
    ],
      answer: 2,
      explain: 'The number follows from the damage. An hour on Tuesday night harms nobody.'
    },
    {
      id: 'quality-requirements-2',
      title: 'Complete or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Complete', 'Incomplete'],
      items: [
      { text: 'At 80 people at once, 95 of 100 searches take at most 1 second', bucket: 'Complete', why: 'Situation, share, number, unit.' },
      { text: 'The search takes at most 1 second', bucket: 'Incomplete', why: 'Always? With how many people?' },
      { text: 'After a power cut, at most the last hour of bookings is lost', bucket: 'Complete', why: 'Clear enough to test it.' },
      { text: 'The data are backed up', bucket: 'Incomplete', why: 'How often? And has anybody tried to restore them?' },
      { text: 'All functions for customers can be used with the keyboard alone', bucket: 'Complete', why: 'Yes or no.' },
      { text: 'The app is accessible', bucket: 'Incomplete', why: 'To which level?' }
    ]
    }
  ],
  quiz: [
    { q: 'Why "95 of 100 pages" and not "all pages"?', options: ['There\'s always one with a bad connection, so "all" can never be reached', 'Because five pages may be broken', 'It sounds more modest'], answer: 0, explain: 'A share makes the requirement honest.' },
    { q: 'Where does the number for uptime come from?', options: ['From the best company in the world', 'From the damage while it\'s down, and the price of the next step', 'From the developers alone'], answer: 1, explain: '99.99% is wonderful and usually pointless.' },
    { q: 'What are the parts of a good quality requirement?', options: ['Colour, size, shape', 'Name, date, signature', 'Situation, number, unit, share'], answer: 2, explain: '"On Monday at 9 with 80 people, 95 of 100 pages within 2 seconds."' }
  ],
  project:
  {
    id: 'quality-requirements-p',
    title: 'Six numbers for your product',
    instructions: `<p>Give six qualities a number, for Plant Clinic or your own product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Speed and amount', placeholder: '...', rows: 4 }, { label: '2. Uptime, and the worst moment for being down', placeholder: '...', rows: 4 }, { label: '3. How much data may be lost at most?', placeholder: '...', rows: 4 }, { label: '4. Access: for whom, to which level?', placeholder: '...', rows: 4 }, { label: '5. The worst thing that could happen to private data, and the requirement against it', placeholder: '...', rows: 4 }, { label: '6. Where did you guess, and who could know it?', placeholder: '...', rows: 4 }],
    checklist: ['Situation, number, unit and share', 'No number is higher than the product needs', 'Guesses are marked'],
    model: `<p><b>Speed:</b> Monday at 9, 80 people: 95 of 100 pages within 2 seconds.</p>
<p><b>Uptime:</b> 99.5% a month, never down on Saturday from 9 to 14.</p>
<p><b>Data:</b> at most one hour of bookings lost.</p>
<p><b>Access:</b> WCAG 2.2, level AA, for everything that customers use.</p>
<p><b>Worst case:</b> a photo of somebody's living room, seen by strangers. So: only Lena, Paul and the sender can open a photo, and every opening is recorded.</p>
<p><b>Guessed:</b> the 80. The page counts visitors since last year, Tess has the numbers.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

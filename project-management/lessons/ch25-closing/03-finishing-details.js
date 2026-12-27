window.LESSONS.push({
  id: 'finishing-details',
  title: 'Finishing the details',
  summary: 'Contracts, bills, access and thanking people.',
  sections: [
    {
      heading: '95% finished',
      html: `
<p>The café's open. But there are still two bills to come, Lee's company still has a key, the hired fence costs $40 a day, and nobody's told the newspaper that it's no longer Tom who's in charge. Projects don't end by themselves. They <i>fray</i>, if nobody ties them off.</p>
<div class="tbl"><table><tr><th>Area</th><th>Open until ...</th></tr><tr><td><b>Money</b></td><td>all the bills are paid, reserves returned, final figure confirmed</td></tr><tr><td><b>Contracts</b></td><td>accepted, guarantee dates in the calendar, closed in writing</td></tr><tr><td><b>Access</b></td><td>keys back, accounts of outsiders deleted, passwords changed</td></tr><tr><td><b>Things</b></td><td>rented things returned, rest sold, stored or given away</td></tr><tr><td><b>Papers</b></td><td>in one place, with a date on which they may be deleted</td></tr><tr><td><b>People</b></td><td>they know what comes next, have been thanked, and been assessed fairly</td></tr></table></div>
`
    },
    {
      heading: 'Thanking people',
      html: `
<p>It costs nothing, and is forgotten most often. Not "Thanks to everybody!", but <b>one thing, one person</b>: "Mina, because of your sketch with the measurements, Lee didn't have to ask once." In front of their boss, if possible in writing. In projects people often belong to another department: write to their boss.</p>
<p>And celebrate. Not at some point, but in the week of the end.</p>
`
    },
    {
      heading: 'The final report',
      html: `
<p>One page: what was the goal, what came out, what did it cost, when was it finished, what's still open, what have we learned. With the same measures as in the charter (Lesson 3.4). Whoever reads the two side by side should be able to see at once what became of it.</p>
`,
      tip: 'Close the budget on a day that you\'ve announced. After that, no one can book anything to the project any more. Otherwise, in two years, somebody will still be putting printer paper on "Café".'
    }
  ],
  exercises: [
    {
      id: 'finishing-details-1',
      title: 'Which area?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Access', 'Contracts', 'People'],
      items: [
      { text: 'Change the code of the alarm system', bucket: 'Access', why: '' },
      { text: 'Delete the painter\'s login', bucket: 'Access', why: '' },
      { text: 'Enter the end of the roof guarantee in the calendar', bucket: 'Contracts', why: '' },
      { text: 'Confirm in writing that the service is complete', bucket: 'Contracts', why: '' },
      { text: 'Write to Mina\'s boss', bucket: 'People', why: '' },
      { text: 'Ask Lee what he\'d like to do next', bucket: 'People', why: '' }
    ]
    },
    {
      id: 'finishing-details-2',
      title: 'Six months later',
      instructions: `<p>It's November. $180 a month is still being paid for a cloud server that was only used for the test. What does that show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The project was never closed: nobody went through the list of contracts and accesses.', why: 'Do it now, for all of them. There\'s never just one.' },
      { text: 'The IT department is to blame.', why: 'Who should have told them?' },
      { text: 'Servers are expensive.', why: 'This one especially, because nobody needs it.' },
      { text: '$180 isn\'t much.', why: 'It\'s $1,080 by now, and it\'ll go on.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What happens if a project isn\'t closed deliberately?', options: ['Nothing', 'It frays: costs, access and small jobs go on', 'It closes by itself', 'The budget grows'], answer: 1, explain: 'Somebody has to tie it off.' },
    { q: 'How do you say thank you well?', options: ['"Thanks to everybody!"', 'One thing, to one person, and if possible so that their boss hears it too', 'With a voucher', 'Only at Christmas'], answer: 1, explain: 'Something particular shows that you saw it.' },
    { q: 'What does the final report get compared with?', options: ['With the last status report', 'With the goal and the measures from the project charter', 'With other projects', 'With nothing'], answer: 1, explain: 'That was what was agreed at the beginning.' }
  ],
  project:
  {
    id: 'finishing-details-p',
    title: 'Tie something off',
    instructions: `<p>Something in your life that's 95% finished.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s still open? Money, contracts, access, things, papers, people', placeholder: '...', rows: 4 }, { label: '2. For each: who, by when', placeholder: '...', rows: 4 }, { label: '3. Whom do you thank, for which one thing?', placeholder: '...', rows: 4 }, { label: '4. On which day is it over?', placeholder: '...', rows: 4 }],
    checklist: ['I found a subscription, a key or a login', 'The thank-you\'s been sent', 'There\'s an end date in the calendar'],
    model: `<p><b>Moving house, in March.</b> Still open: the deposit for the old flat; the key with the neighbour; the internet contract there (it's still running! $35 a month); two boxes "Miscellaneous".</p>
<p><b>Who, by when:</b> me, cancel internet today; me, letter about the deposit by Friday; Noor, the key on Sunday; boxes: whatever we haven't missed by June goes.</p>
<p><b>Thanks:</b> to Lee, who carried the washing machine. Without swearing.</p>
<p><b>Over on:</b> 30 June.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'cannot-build',
  title: 'When it can\'t be built that way',
  summary: 'Finding the second-best answer together.',
  sections: [
    {
      heading: '"That\'s three weeks"',
      html: `
<p>Noor has designed a boat that sails across the page while the payment is being checked, with waves that match the real wind. Theo looks at it for a long time. "That's three weeks."</p>
<p>There are now three kinds of designers. The first one insists. The second one deletes the boat and is hurt for two days. The third one asks: <b>"What about it takes three weeks?"</b></p>
`
    },
    {
      heading: 'The four questions',
      html: `
<ol><li><b>"What about it is the difficult part?"</b> It's often only one tenth of the design.</li><li><b>"What was it for?"</b> Go back to the goal, which can be reached in several ways.</li><li><b>"What do we get for a day? For a week?"</b> Not yes or no, but steps.</li><li><b>"What would you do?"</b> The best second-best answers come from developers.</li></ol>
`
    },
    {
      heading: 'The staircase',
      html: `
<div class="tbl"><table><tr><th>Effort</th><th>The seat display</th></tr><tr><td>An hour</td><td>"Few places left"</td></tr><tr><td>A day</td><td>"9 places, as of 10:05"</td></tr><tr><td>A week</td><td>It updates itself</td></tr><tr><td>Three weeks</td><td>A plan of the deck, with every seat live</td></tr></table></div>
<p>Usually, the second step is the best. <b>Write the staircase down before you negotiate.</b> Then you talk about steps instead of about "all or nothing".</p>
`
    },
    {
      heading: 'When you have to stay firm',
      html: `
<p>Not everything is negotiable. <b>Stay firm</b> with: accessibility, honest prices, safety, the state "error when paying". <b>Be generous</b> with: how exactly the shadow falls, whether it's 12 or 16, the boat.</p>
<p>If you fight for everything, nobody knows any more what matters.</p>
`,
      tip: 'Give in demonstratively on small things. Whoever has given in nine times on the shadow is believed the tenth time, when it\'s about Amara.'
    }
  ],
  exercises: [
    {
      id: 'cannot-build-1',
      title: '"The focus frame costs half a day, let\'s leave it out"',
      instructions: `<p>Theo is under pressure. How do you react?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"You just don\'t care about it."', why: 'Unfair, and wrong.' },
      { text: '"OK, second-best answer."', why: 'For keyboard users, there\'s no second-best answer without it.' },
      { text: '"This one has to stay. What else can we leave out for half a day? The boat?"', why: 'Firm, but with an offer.' }
    ],
      answer: 2
    },
    {
      id: 'cannot-build-2',
      title: 'Firm or generous?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Stay firm', 'Be generous'],
      items: [
      { text: 'The total price stands there before paying', bucket: 'Stay firm', why: 'Honesty.' },
      { text: 'The transition takes 200 instead of 250 ms', bucket: 'Be generous', why: 'Nobody notices.' },
      { text: 'Fields have labels', bucket: 'Stay firm', why: 'Otherwise they can\'t be used.' },
      { text: 'A standard date field instead of our own', bucket: 'Be generous', why: 'Often even better.' },
      { text: 'If paying fails, nobody pays twice', bucket: 'Stay firm', why: 'Money.' },
      { text: 'Icon from the existing set instead of a new one', bucket: 'Be generous', why: 'Works too.' }
    ]
    }
  ],
  quiz: [
    { q: '"It can\'t be done." What do you ask first?', options: ['"Who else could do it?"', '"What about it is the difficult part?"', '"Are you quite sure about that, or haven\'t you looked at it properly yet?"'], answer: 1, explain: 'Often it\'s only one tenth.' },
    { q: 'What\'s the staircase for?', options: ['You compare versions with different effort, instead of arguing about yes or no', 'It shows who has the higher position in the team', 'It calculates automatically how many hours the developers will need for each of the screens'], answer: 0, explain: 'An hour, a day, a week.' },
    { q: 'Where do you stay firm?', options: ['With everything, otherwise your design loses its character in the end', 'With the size of the shadow', 'With accessibility, honest prices and safety'], answer: 2, explain: 'And generous with the rest.' }
  ],
  project:
  {
    id: 'cannot-build-p',
    title: 'Your staircase',
    instructions: `<p>Take the most elaborate thing in your project and divide it into steps.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is it, and what\'s it for?', placeholder: '...', rows: 4 }, { label: 'The version for an hour, a day, a week', placeholder: '...', rows: 4 }, { label: 'What gets lost at each step?', placeholder: '...', rows: 4 }, { label: 'What would you stay firm on?', placeholder: '...', rows: 4 }, { label: 'What do you give up with a smile?', placeholder: '...', rows: 4 }],
    checklist: ['Even the smallest version solves the problem'],
    model: `<p><b>Swapping with a chat inside the app.</b> For: finding somebody quickly.</p>
<p><b>Hour:</b> button opens the existing group chat with a finished sentence. <b>Day:</b> list of who has time. <b>Week:</b> request with yes and no. <b>Month:</b> chat.</p>
<p><b>Lost with the hour version:</b> the plan doesn't change by itself.</p>
<p><b>Firm:</b> nobody's assigned without having said yes.</p>
<p><b>Given up:</b> the confetti.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

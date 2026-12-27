window.LESSONS.push({
  id: 'why-estimates-go-wrong',
  title: 'Why estimates go wrong',
  summary: 'Estimate, target and promise are three different things, and our heads play tricks on us.',
  sections: [
    {
      heading: 'Three words that get mixed up',
      html: `
<p>Rosa asks: "How long does the kitchen take?" Tom says: "About five weeks, I think." Rosa writes: "Kitchen finished on 9 April" and tells the newspaper. What was a guess on Monday is a promise on Tuesday.</p>
<ul><li>An <b>estimate</b> is what you honestly expect. It has nothing to do with what anybody would like.</li><li>A <b>target</b> is what somebody would like. "It should be ready by 9 April."</li><li>A <b>promise</b> is what you give your word for. You make it after you have compared the estimate with the target.</li></ul>
<p>If somebody asks you for an estimate, find out which of the three they mean. And never let a target change your estimate. "I expect 14 weeks" doesn't become 11 because 11 would be nicer.</p>
`
    },
    {
      heading: 'Our heads are optimists',
      html: `
<p>Even without pressure, people guess too low. Psychologists call it the <b>planning fallacy</b>. We imagine how the work goes well: first this, then that. We don't imagine the wrong screw, the flu and the public holiday, because we can't know <i>which</i> of them will come. But that <i>something</i> will come, we could know.</p>
<p>Three more tricks of our heads:</p>
<ul><li><b>Anchor.</b> Whoever hears a number first, stays close to it. If Rosa says "That's about two weeks, isn't it?", you will hardly say seven.</li><li><b>Optimism for one's own work.</b> Others always need longer. I don't.</li><li><b>The last time forgotten.</b> "It took twice as long, but that was an exception." It was an exception the three times before, too.</li></ul>
`
    },
    {
      heading: 'What helps',
      html: `
<p><b>Look at how long it really took the last time,</b> not how long it should have taken. <b>Let several people guess separately</b> before anybody says a number aloud. <b>Ask for what could go wrong</b> before you ask for the number. And <b>write down your estimates</b> and compare them later. After ten comparisons you know your own factor. Many people find that it is about 1.5.</p>
`,
      tip: 'If somebody wants a number "right now, just roughly", say: "I\'ll tell you at three o\'clock." Fifteen minutes of thinking make a first number three times better, and first numbers stick.'
    }
  ],
  exercises: [
    {
      id: 'why-estimates-go-wrong-1',
      title: 'Estimate, target or promise?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Estimate', 'Target', 'Promise'],
      items: [
      { text: '"Judging by the last two kitchens, I expect five to seven weeks"', bucket: 'Estimate', why: '' },
      { text: '"Probably around $8,000, but the prices change every month"', bucket: 'Estimate', why: '' },
      { text: '"It would be great to be ready before the festival"', bucket: 'Target', why: '' },
      { text: '"The boss wants it to cost less than $90,000"', bucket: 'Target', why: '' },
      { text: '"You will have the oven on 3 May. I sign for it"', bucket: 'Promise', why: '' },
      { text: '"We open on 14 May, you can print it"', bucket: 'Promise', why: '' }
    ]
    },
    {
      id: 'why-estimates-go-wrong-2',
      title: 'The anchor',
      instructions: `<p>In a meeting, the head of sales says: "That's a job for one afternoon, isn't it?" and looks at Mina. You see that Mina is thinking. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"At least two weeks!"', why: 'Now there is a second anchor, and you know even less about it than sales.' },
      { text: '"Why don\'t you do it yourself, then?"', why: 'Funny. And afterwards?' },
      { text: 'Nothing. Mina knows what to say.', why: 'Whoever now says "two weeks" has to contradict somebody in front of everybody. Many say "a day or two".' },
      { text: '"Let\'s hear from Mina this afternoon, after she has looked at it. Mina, what do you need for that?"', why: 'You take away the pressure, and the anchor loses its strength.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is the difference between an estimate and a promise?', options: ['An estimate is written down', 'The estimate says what you expect, the promise what you vouch for', 'A promise is more exact', 'There is none'], answer: 1, explain: 'Between the two there is a decision, and it is yours.' },
    { q: 'What is the planning fallacy?', options: ['Plans are always wrong', 'People expect their own work to go more smoothly than it did in the past', 'Managers demand too much', 'Planning takes too long'], answer: 1, explain: 'It helps to ask: how long did it take the last time, really?' },
    { q: 'The sponsor\'s target is 11 weeks. Your estimate is 14. What do you do?', options: ['Correct the estimate to 11', 'Say 12.5', 'Keep the estimate at 14 and talk about what would have to change to make 11 possible', 'Say 14 and hope for the best'], answer: 2, explain: 'Less scope, more people, another way: that can be discussed. The number can\'t be haggled over.' }
  ],
  project:
  {
    id: 'why-estimates-go-wrong-p',
    title: 'Your own factor',
    instructions: `<p>Choose five things that you will do this week: a shopping trip, a report, a repair. Estimate before you begin, and measure afterwards.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five things and your estimate in minutes', placeholder: '1. ... 2. ...', rows: 4 }, { label: '2. How long did it really take?', placeholder: '...', rows: 4 }, { label: '3. Your factor: the sum of the real times divided by the sum of the estimates', placeholder: '...', rows: 4 }, { label: '4. What had you not thought of?', placeholder: '...', rows: 4 }],
    checklist: ['I wrote down the estimate before I started', 'I measured, I didn\'t guess', 'I know my factor', 'I know what I regularly forget'],
    model: `<p><b>Estimated and measured:</b> shopping 40, was 65. Tax papers 60, was 110. Bicycle tyre 20, was 45. A mail to the landlord 10, was 15. Cleaning windows 60, was 70.</p>
<p><b>Factor:</b> 305 / 190 = 1.6.</p>
<p><b>Not thought of:</b> looking for things. The tyre itself took 20 minutes. Finding the pump took 25.</p>
<p>So when I say "an hour" from now on, I write down an hour and a half.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'so-what',
  title: 'So what?',
  summary: 'From finding to meaning to suggestion.',
  sections: [
    {
      heading: 'The step that is missing',
      html: `
<p>You have calculated for three days. You write to Rosa: "Station Road made 6,664 from March to May, after 10,257 last year." It is right, it is checked, and Rosa answers: <b>"Okay. And?"</b></p>
<p>Numbers don't speak for themselves. You know what this one means, because you have been living with it for three days. Rosa has been selling plants. Between the number and her decision, there are three steps, and the last two are often missing:</p>
<div class="tbl"><table><tr><th>Step</th><th>Question</th><th>Example</th></tr><tr><td><b>Finding</b></td><td>What do we see?</td><td>Station Road sold 35% less in spring.</td></tr><tr><td><b>Meaning</b></td><td>So what? Why does it matter?</td><td>It is the roadworks, not the shop: fewer people came, but each spent more. In June, sales are back at last year's level.</td></tr><tr><td><b>Suggestion</b></td><td>What now?</td><td>Don't close it. Win the customers back with a letter, and look again in September.</td></tr></table></div>
`
    },
    {
      heading: 'Ask "so what?" until it hurts',
      html: `
<p>Write your finding down and ask yourself "so what?" three times:</p>
<ol><li>"Online grew by 58% in the first half of the year." <b>So what?</b></li><li>"It now brings 30% of all sales, and it is the only part that is growing fast." <b>So what?</b></li><li>"The packing table in Harbour Street was planned for half as many parcels." <b>So what?</b></li><li>"Before next spring, we need a second packing place. It takes three months, so we have to decide by November."</li></ol>
<p>Only the fourth sentence gets something moving. If you no longer find an answer after the first question, the finding may be interesting, but it doesn't belong in the report.</p>
`
    },
    {
      heading: 'A suggestion that can be accepted',
      html: `
<p>A good suggestion can be answered with yes or no. It says:</p>
<ul><li><b>what</b> should be done, and <b>who</b> does it</li><li><b>what it costs</b> and what it probably brings, as a range</li><li><b>until when</b> a decision is needed</li><li><b>how we'll notice</b> whether it was right</li></ul>
<p>"One should do more for Station Road" isn't a suggestion. "Milo sends a letter with a $5 voucher to the 361 customers of Station Road in September. It costs about $600 with postage and vouchers. If 40 more of them come back than usual, it has paid off" is one.</p>
`,
      tip: 'The suggestion is yours, the decision isn\'t. Write down what speaks <b>against</b> it as well. Then people trust you the next time, too.'
    },
    {
      heading: 'When you have no suggestion',
      html: `
<p>Sometimes you honestly don't know what should be done. Then say what is missing: "I can see that Calathea comes back broken much more often since October. I can't see why. Omar, could you ask Fernhill whether the packing was changed?" That is a suggestion, too: for the next step.</p>
`
    }
  ],
  exercises: [
    {
      id: 'so-what-1',
      title: 'Finding, meaning or suggestion?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Finding', 'Meaning', 'Suggestion'],
      items: [
      { text: '27% of the Calatheas sold since October were returned', bucket: 'Finding', why: 'A number, without a judgement.' },
      { text: 'Something has gone wrong with this one plant since October, all others are as before', bucket: 'Meaning', why: 'It says what the number tells us.' },
      { text: 'Stop ordering Calathea until Fernhill has explained the packing', bucket: 'Suggestion', why: 'Can be answered with yes or no.' },
      { text: 'Four in five Instagram subscribers have cancelled', bucket: 'Finding', why: 'What we see.' },
      { text: 'We pay for subscribers who hardly stay', bucket: 'Meaning', why: 'Why it matters.' },
      { text: 'Put the money for July into recommendations by friends, as a test for one month', bucket: 'Suggestion', why: 'What, when, how long.' }
    ]
    },
    {
      id: 'so-what-2',
      title: 'Which sentence gets something moving?',
      instructions: `<p>You looked into the subscriptions. What do you write at the very top?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'We analysed 505 subscriptions with several methods.', why: 'That is about you, not about them.' },
      { text: 'The churn of Instagram subscribers is 79%.', why: 'A finding. Rosa has to work out the rest by herself.' },
      { text: 'Marketing is important for subscriptions.', why: 'Nobody can do anything with it.' },
      { text: 'Let\'s pause the Instagram ads for subscriptions in July: 79% of those subscribers cancel, against 34% of those who come through friends.', why: 'Suggestion first, then the reason in one breath.' }
    ],
      answer: 3,
      explain: 'Whoever reads only this one sentence can already decide.'
    }
  ],
  quiz: [
    { q: '"Sales fell by 35%." What is this?', options: ['A finding', 'A meaning', 'A suggestion', 'A decision'], answer: 0, explain: 'It says what one sees, but not why it matters.' },
    { q: 'How do you recognise a good suggestion?', options: ['It is long', 'It contains many numbers', 'One can answer it with yes or no', 'Nobody disagrees'], answer: 2, explain: 'What, who, until when, what it costs.' },
    { q: 'You find something interesting, but no answer to "so what?". What do you do?', options: ['Put it at the top', 'Leave it out of the report, or put it in your notes', 'Invent an answer', 'Ask for more data for four weeks'], answer: 1, explain: 'Interesting isn\'t the same as useful for this decision.' }
  ],
  project:
  {
    id: 'so-what-p',
    title: 'Three steps for Calathea',
    instructions: `<p>What you know: until September 2025, 1.8% of all Calatheas were returned. Since October, it is 26.5%. The other plants stay at about 3%. A Calathea costs $19.50 in the shop and $10.10 in purchase. The supplier is Fernhill.</p>
<p>Write three steps for Omar, one to two sentences each.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Finding', placeholder: '...', rows: 4 }, { label: 'Meaning (so what?)', placeholder: '...', rows: 4 }, { label: 'Suggestion', placeholder: '...', rows: 4 }, { label: 'What speaks against it?', placeholder: '...', rows: 4 }],
    checklist: ['The finding contains a comparison, not just a number', 'The meaning says more than the number', 'The suggestion has a person and a date', 'It is honest about what isn\'t known'],
    model: `<p><b>Finding.</b> Since October, one in four Calatheas comes back. Before, it was one in fifty. All other plants are unchanged.</p>
<p><b>Meaning.</b> It isn't our handling in general, otherwise other plants would be affected, too. Something about this plant or its delivery changed in autumn. At this rate, more than half of what we earn on Calathea is gone, not counting the annoyed customers.</p>
<p><b>Suggestion.</b> Omar calls Fernhill this week and asks what changed in October. Until there is an answer, we don't order any new ones.</p>
<p><b>Against it.</b> We don't know the reason yet. If our own shelf is the cause (draught, light), stopping the orders only helps for the moment. So also check where the plants stand.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'fairness',
  title: 'Fairness and honesty',
  summary: 'Pressure to change a result, cherry-picking, harm to groups.',
  sections: [
    {
      heading: '"Can\'t you calculate it a bit more nicely?"',
      html: `
<p>Sooner or later, somebody will say it. Seldom in an evil way: the number is needed for the bank, for the boss, for the campaign. And there's nearly always a period, a filter or a definition with which it looks better.</p>
<p>A usable line: <b>you may explain a result, but not select it.</b></p>
<div class="tbl"><table><tr><th>Allowed</th><th>Not allowed</th></tr><tr><td>Mention the roadworks as the reason</td><td>Leave out Station Road without saying so</td></tr><tr><td>Show a second definition as well</td><td>Choose the definition after seeing the result</td></tr><tr><td>Round</td><td>Round so that 48.6% becomes "about half" and 51.4% becomes "the majority"</td></tr><tr><td>Say what the data can't show</td><td>Keep silent about what speaks against it</td></tr></table></div>
`
    },
    {
      heading: 'Cherry-picking happens quietly',
      html: `
<p>You try eight ways of splitting the data. In one, the campaign works. You show this one. No lie, and yet a wrong picture: with eight attempts, one hits by chance (Lesson 10.4).</p>
<p>What helps: <b>decide before you look</b> what you'll measure. And if you find something along the way, say it: "I looked at eight groups. In one of them, there was an effect. That is a hint, not a proof."</p>
`
    },
    {
      heading: 'Who pays for the mistake?',
      html: `
<p>A model or a rule can be right on average and still hurt a group:</p>
<ul><li>"No deliveries on account to postcodes with many late payments." In these streets, the reliable ones pay for it, too.</li><li>The survey only runs online. Older customers are missing, and the decision falls against them.</li><li>Milo's shop does badly in the ranking, because the ranking doesn't know about the roadworks.</li></ul>
<p>So ask of every rule: <b>Which group is hit more often? Is the reason really the one we think? Can the person object?</b> An average can hide what happens to 5% of the people.</p>
`
    },
    {
      heading: 'Saying no without losing your job',
      html: `
<ol><li>Assume something good: "What do you need the number for?"</li><li>Offer an honest way: "I can show both, before and after the roadworks."</li><li>Name the risk for <b>them</b>: "If the bank asks, we'll be standing there without an explanation."</li><li>If necessary, in writing: "As discussed, I'm sending you both numbers."</li><li>If it goes on, get someone else involved. Your name is on the report.</li></ol>
`,
      tip: 'Ask yourself: "Would I show it in the same way if the result were the opposite?" If not, you are already selecting.'
    }
  ],
  exercises: [
    {
      id: 'fairness-1',
      title: 'Cherries',
      instructions: `<p>Ida tested her newsletter in twelve groups. In the group "Oakford, over 50, garden plants", it worked brilliantly. She wants to put that on a slide. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"A nice hint. Let\'s test exactly this group again in September, then we\'ll know."', why: 'From a find, a question emerges, and a second test answers it.' },
      { text: 'Leave out the other eleven', why: 'That is cherry-picking.' },
      { text: 'Great, that\'s our target group!', why: 'With twelve attempts, one good hit by chance is almost to be expected.' },
      { text: 'Forget it, all nonsense', why: 'It may be true. It just isn\'t shown yet.' }
    ],
      answer: 0,
      explain: 'Whoever finds something while searching has to look again, with new data.'
    },
    {
      id: 'fairness-2',
      title: 'Explained or selected?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Explained', 'Selected'],
      items: [
      { text: '"Without the 12 weeks of roadworks, Station Road would be at last year\'s level. With them, at −22%."', bucket: 'Explained', why: 'Both numbers are there.' },
      { text: '"Station Road is doing well" (only June shown)', bucket: 'Selected', why: 'June alone isn\'t the half-year.' },
      { text: '"Two of the 200 answers were tests, we removed them."', bucket: 'Explained', why: 'Said openly, with a reason that has nothing to do with the result.' },
      { text: '"We removed the outliers." (they were the unhappy ones)', bucket: 'Selected', why: 'The reason was the result.' },
      { text: 'Start of the chart: the worst month', bucket: 'Selected', why: 'From there, everything rises.' },
      { text: '"The target was missed, by 1%. The reason is unclear."', bucket: 'Explained', why: 'Unpleasant and honest.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is cherry-picking?', options: ['Buying fruit', 'Showing only the results that fit', 'Sorting data', 'A kind of chart'], answer: 1, explain: 'Even if every single number is right.' },
    { q: 'What may you do with an unpleasant number?', options: ['Explain it', 'Leave it out', 'Choose another definition until it fits', 'Round it away'], answer: 0, explain: 'Explain, but not select.' },
    { q: 'A rule is right on average. What do you still check?', options: ['The colour', 'Whether one group is hit by mistakes more often than others', 'Nothing', 'Whether the average is large'], answer: 1, explain: 'An average can hide who pays for the mistakes.' }
  ],
  project:
  {
    id: 'fairness-p',
    title: 'The bank and the half-year',
    instructions: `<p>Rosa needs a loan. She writes: "For the bank, please take out Station Road, it spoils the picture. They won't notice."</p>
<p>Answer her. She is your boss, and you like her.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The answer', placeholder: '...', rows: 4 }, { label: 'What you offer instead', placeholder: '...', rows: 4 }, { label: 'What do you do if she insists?', placeholder: '...', rows: 4 }],
    checklist: ['No accusation in the first sentence', 'A honest version that also looks good is offered', 'The risk for Rosa is named', 'There is a limit you won\'t cross'],
    model: `<p>"Hi Rosa, I understand that you want to show a good picture, and we have one: +11% overall, Online +58%. If we leave out Station Road silently and the bank compares it with the tax return, it looks as if we had something to hide.</p>
<p>My suggestion: we show all four, and beside Station Road the sentence 'roadworks March to May; June again at last year's level'. That even shows that we know our business. I'll have it ready by tomorrow."</p>
<p><b>If she insists:</b> I'd ask to talk about it with Tess. I won't send out a report with a silent gap in it. If the shop is left out, it says so on the page.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

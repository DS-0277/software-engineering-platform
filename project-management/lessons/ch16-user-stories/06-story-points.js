window.LESSONS.push({
  id: 'story-points',
  title: 'Story points',
  summary: 'What they\'re for, and what they aren\'t.',
  sections: [
    {
      heading: 'Comparing is easier than measuring',
      html: `
<p>How heavy is this stone in kilos? Hard. Is it heavier than that one? Easy. That's the idea behind <b>story points</b>: you compare work with work you already know. "It's about twice as large as the message, so 5."</p>
<p>The number contains three things: <b>how much</b> it is, <b>how difficult</b>, and <b>how uncertain</b>. Usual are 1, 2, 3, 5, 8, 13, because the differences grow: nobody can tell a 12 from a 13, but everyone a 5 from a 13.</p>
`
    },
    {
      heading: 'Planning poker',
      html: `
<p>All those who do the work take part. Somebody reads out the story, questions are asked. Then everybody shows a card <b>at the same time</b>. If they're far apart (2 and 8), the two outermost explain their number. Then a second round.</p>
<p>The most valuable thing isn't the number. It's the sentence: "Why did you say 8?" "Because the old tablet can't do that." Exactly <i>that</i> is what the others didn't know.</p>
`
    },
    {
      heading: 'What points aren\'t',
      html: `
<ul><li><b>Not hours.</b> If you convert "1 point = 4 hours", you've got hours with an extra step.</li><li><b>Not a grade.</b> "Noor managed only 8 points" says nothing. She may have been helping the others for days.</li><li><b>Not comparable between teams.</b> The 5 of one team is the 2 of another.</li><li><b>Not a promise.</b> They help the <i>team</i> to plan its own next sprint.</li></ul>
<p>And you may do without them. Many teams simply <b>count</b> stories, if they're all similarly small. It works about as well (Lesson 18.3), and there's no discussion about whether it's a 3 or a 5. Even Ron Jeffries, who may have invented them, has since written that he's sorry if he did.</p>
`,
      tip: 'If an estimate takes longer than three minutes, take the higher number and carry on. If it\'s always the 13, split the story.'
    }
  ],
  exercises: [
    {
      id: 'story-points-1',
      title: '2 and 8',
      instructions: `<p>In planning poker, Mina shows 2 and Noor 8. What's the best next step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Mina has more experience, so 2.', why: 'Then nobody will ever show an 8 again.' },
      { text: '"Noor, what do you see that we don\'t?" Then "Mina, how would you do it?" Then a second round.', why: 'The difference is the information.' },
      { text: 'Vote.', why: 'You can\'t vote on how much work something is.' },
      { text: 'Take 5, that\'s the middle.', why: 'Now nobody knows what Noor knows.' }
    ],
      answer: 1
    },
    {
      id: 'story-points-2',
      title: 'Points against real days',
      instructions: `<p>Seven finished stories. Work out the days per point for each, and the average days for each size.</p>`,
      kind: 'sheet',
      sheet: `Story | Points | Days it took | Days per point
Message | 5 | 4 | .
Prices | 1 | 1 | .
Cancelling | 3 | 2 | .
Photos | 2 | 4 | .
Pot size | 3 | 3 | .
Shop's list | 5 | 8 | .
Choose shop | 5 | 3 | .
.
Average for 3 points | . | |
Average for 5 points | . | |
!format D2:D8 0.0
!format B10:B11 0.0
!width A 200
!width C 140
!width D 150
!input D2:D8 B10:B11`,
      goals: [
      { t: 'Column D: days divided by points', f: function (s, h) { return ([2,3,4,5,6,7,8].every(r => h.is('D' + r, '=C' + r + '/B' + r))); } },
      { t: 'B10 and B11: the average days of all stories with 3 and with 5 points', f: function (s, h) { return (h.v('B10') === 2.5 && h.v('B11') === 5); } }
    ],
      ask: [
      { q: 'Days per point go from 0.6 to 2. What do you conclude?', options: [['The team estimates badly', 'Single estimates are always like that, everywhere.'], ['A single story tells you little, but on average the larger ones take longer. Good enough for planning ten together, useless for a date for one.', 'That\'s exactly what they\'re for.'], ['1 point is 1 day', 'For "Prices", yes. For "Photos" it was two.']], answer: 1 }
    ],
      hint: '<code>=AVERAGEIF(B2:B8,3,C2:C8)</code>',
      solution: `D2: =C2/B2
fill D2 to D3:D8
B10: =AVERAGEIF(B2:B8,3,C2:C8)
B11: =AVERAGEIF(B2:B8,5,C2:C8)`
    }
  ],
  quiz: [
    { q: 'What does a story point contain?', options: ['Hours', 'Amount, difficulty and uncertainty, compared with other work', 'The value for the customer', 'The number of people'], answer: 1, explain: 'Value is a different question.' },
    { q: 'Team A manages 40 points per sprint, Team B 20. What follows?', options: ['A is twice as fast', 'B needs support', 'Nothing. Every team\'s points have a different size', 'A should help B'], answer: 2, explain: 'You can\'t compare two rulers with different marks.' },
    { q: 'What\'s the most valuable thing about planning poker?', options: ['The exact number', 'That it\'s fun', 'The conversation when two estimates are far apart', 'That it\'s quick'], answer: 2, explain: 'The knowledge of single people reaches everybody.' }
  ],
  project:
  {
    id: 'story-points-p',
    title: 'Estimate by comparing',
    instructions: `<p>Choose eight household jobs.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which one is your "2"? Everything else is compared with it', placeholder: '...', rows: 4 }, { label: '2. Points for the other seven (1, 2, 3, 5, 8)', placeholder: '...', rows: 4 }, { label: '3. Have a second person estimate. Where are you furthest apart?', placeholder: '...', rows: 4 }, { label: '4. What did you find out through that?', placeholder: '...', rows: 4 }],
    checklist: ['I compared, and didn\'t calculate hours', 'We showed our numbers at the same time', 'The largest difference taught us something'],
    model: `<p><b>The 2:</b> doing the washing up by hand.</p>
<p><b>Others:</b> taking out the rubbish 1, hoovering 3, windows 8, shopping 3, bathroom 5, cooking 5, changing the beds 2.</p>
<p><b>Furthest apart:</b> shopping. I said 3, my husband 8.</p>
<p><b>Found out:</b> He goes by bicycle, and always twice because the drinks don't fit. I'd never thought of that. Now I bring the drinks by car, and it's a 3 for him too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

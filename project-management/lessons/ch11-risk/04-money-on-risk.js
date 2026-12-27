window.LESSONS.push({
  id: 'money-on-risk',
  title: 'Putting money on it',
  summary: 'Expected value and decision trees.',
  sections: [
    {
      heading: 'What is a risk worth?',
      html: `
<p>The soil test costs $700. Is it worth it? You can only answer that if you know what the risk costs without it. The tool for that is <b>expected value</b> (<i>EMV</i>, expected monetary value):</p>
<p><b>probability × cost</b></p>
<p>20% chance of rock, which would cost $6,000: 0.2 × 6,000 = <b>$1,200</b>. That's what the risk "costs" on average if you were to build the café a hundred times.</p>
<p>A measure that costs $700 and takes the risk away entirely is worth it. One for $2,000 isn't.</p>
`
    },
    {
      heading: 'Decisions as a tree',
      html: `
<p>Often, one thing leads to another. Then you draw a <b>decision tree</b>:</p>
<ul><li><b>A square</b> is a decision: <i>you</i> choose the branch.</li><li><b>A circle</b> is chance: the branches have probabilities that add up to 100%.</li><li><b>At the end</b> of each branch stands what it costs altogether.</li></ul>
<p>You work <b>from right to left</b>: at every circle you take the average (probability × cost, added up), at every square the best branch.</p>
`
    },
    {
      heading: 'What expected value can\'t do',
      html: `
<p>You don't build the café a hundred times but <b>once</b>. You'll never pay $1,200, but either nothing or $6,000. If $6,000 would ruin you, then insurance is worth it even if it's dearer "on average". This is why you insure your house and not your umbrella.</p>
<p>Rule: <b>use expected value for the many small risks. For the few that would break you, pay for safety.</b></p>
`,
      tip: 'Before you argue about a probability, try out: "At which probability would the decision change?" Often it\'s far away from everything that anybody thinks likely. Then the argument is superfluous.'
    }
  ],
  exercises: [
    {
      id: 'money-on-risk-1',
      title: 'Soil test: yes or no?',
      instructions: `<p>Without a test: 20% rock, which costs $6,000. With the test ($700) you know in advance and can move the foundation by a metre: rock then costs only $900. Work out both ways.</p>`,
      kind: 'sheet',
      sheet: `Probability of rock | 20%
Cost of rock without a test | 6000
Price of the test | 700
Cost of rock with a test | 900
.
Expected cost without a test
Expected cost with a test
Advantage of the test
.
From which probability is the test worth it?
!format B1 0%
!format B2:B4 $#,##0
!format B6:B8 $#,##0;-$#,##0
!format B10 0.0%
!width A 330
!input B6:B8
!input B10`,
      goals: [
      { t: 'B6: without a test', f: function (s, h) { return (h.is('B6', '=B1*B2')); } },
      { t: 'B7: the price of the test, plus probability times the smaller cost', f: function (s, h) { return (h.is('B7', '=B3+B1*B4')); } },
      { t: 'B8: the difference', f: function (s, h) { return (h.is('B8', '=B1*B2-B3-B1*B4')); } },
      { t: 'B10: the probability at which both are equal', f: function (s, h) { return (h.is('B10', '=B3/(B2-B4)')); } }
    ],
      ask: [
      { q: 'Tom believes the probability is "rather 15%". Does this change the decision?', options: [['We\'d need to know exactly', 'You only need to know on which side of 14% it lies.'], ['Yes, then the test is too dear', 'Look at B10.'], ['No. The test is worth it from about 14% on, so just about at 15% as well', 'And it also takes away the bad surprise.']], answer: 2 }
    ],
      hint: 'Both ways cost the same when p × 6000 = 700 + p × 900. So p = 700 / (6000 − 900).',
      solution: `B6: =B1*B2
B7: =B3+B1*B4
B8: =B6-B7
B10: =B3/(B2-B4)`
    },
    {
      id: 'money-on-risk-2',
      title: 'Insurance above its value',
      instructions: `<p>Fire insurance during building costs $480. Probability of a fire: 0.2%, damage $80,000. Expected value: $160. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Negotiate for $160.', why: 'Then the insurance company would earn nothing.' },
      { text: 'Buy a fire extinguisher instead.', why: 'Good idea too, but for 80,000 it isn\'t enough.' },
      { text: 'Not take it, it\'s three times too dear.', why: 'On average that\'s right. But you don\'t have an average, you have one café.' },
      { text: 'Take it. Rosa couldn\'t carry a loss of $80,000.', why: 'You don\'t pay for the average. You pay for not going bankrupt.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: '30% probability, $4,000 damage. What\'s the expected value?', options: ['$4,000', '$2,800', '$1,200', '$300'], answer: 2, explain: '0.3 × 4,000.' },
    { q: 'In a decision tree, what is a circle?', options: ['A decision', 'Chance, with probabilities', 'The end', 'A mistake'], answer: 1, explain: 'Squares are your decisions.' },
    { q: 'When do you pay more than the expected value for safety?', options: ['Never', 'Always', 'When the bad case would ruin the project', 'When the sponsor is in a good mood'], answer: 2, explain: 'You have only one project, not a hundred.' }
  ],
  project:
  {
    id: 'money-on-risk-p',
    title: 'A tree of your own',
    instructions: `<p>Choose a decision with an uncertain outcome: early booking or not, repair or buy new, umbrella or not.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The two options', placeholder: '...', rows: 4 }, { label: '2. The chances with their probabilities, and what each end costs', placeholder: '...', rows: 4 }, { label: '3. The expected value of each option', placeholder: '...', rows: 4 }, { label: '4. At which probability would the decision turn?', placeholder: '...', rows: 4 }, { label: '5. Is one of the ends so bad that you would pay extra to avoid it?', placeholder: '...', rows: 4 }],
    checklist: ['The probabilities at each circle add up to 100%', 'I worked from right to left', 'I looked at the worst end separately'],
    model: `<p><b>Train ticket:</b> fixed for $40 or flexible for $75.</p>
<p><b>Chance:</b> 25% that the meeting is moved. Then I'd buy a new one for $90.</p>
<p><b>Fixed:</b> 40 + 0.25 × 90 = <b>$62.50</b>. <b>Flexible: $75.</b> So fixed.</p>
<p><b>Turns at:</b> 40 + p × 90 = 75, so p = 39%.</p>
<p><b>Worst end:</b> $130. Annoying, but I can live with it. So no reason to pay for safety.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

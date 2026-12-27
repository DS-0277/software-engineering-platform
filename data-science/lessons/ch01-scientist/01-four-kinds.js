window.LESSONS.push({
  id: 'four-kinds',
  title: 'Four kinds of work',
  summary: 'Describing, testing, explaining causes and predicting, and why mixing them up goes wrong.',
  sections: [
    {
      heading: 'Four questions, four kinds of proof',
      html: `
<p>A data analyst says what happened. A data scientist is asked three harder things on top: <b>is it real, what caused it, and what comes next?</b> Each question needs its own kind of proof.</p>
<div class="tbl"><table><tr><th>Work</th><th>The question</th><th>What counts as proof</th></tr><tr><td>Describe</td><td>What happened?</td><td>A correct count</td></tr><tr><td>Test</td><td>Is it real, or only chance?</td><td>A comparison with what chance does by itself</td></tr><tr><td>Explain a cause</td><td>What would happen if we changed something?</td><td>An experiment, or a very careful comparison</td></tr><tr><td>Predict</td><td>What comes next, and for whom?</td><td>Being right about cases the model has never seen</td></tr></table></div>
<p>The plant company <b>Fern & Field</b> has all four. How many ferns did we sell in May? Do the seedlings under the new lamp really grow taller? Does the loyalty card make people spend more? Who will cancel the plant box next month?</p>
`
    },
    {
      heading: 'The most expensive mix-up',
      html: `
<p>Predicting is not explaining. A model can predict very well who will leave, and still say nothing about how to stop it.</p>
<p>Suppose customers who called the hotline leave three times as often. For <b>predicting</b>, the call is a great sign. But if you close the hotline, nobody stays longer. The call didn't cause the leaving. Late parcels caused both.</p>
<p>The other direction fails as well. An experiment proves that a reminder e-mail brings 1% more orders. That is a real cause, and a hopeless predictor: with it alone, you can't say which customer will order tomorrow.</p>
`
    },
    {
      heading: 'Which one is it?',
      html: `
<p>Listen for the verb in the request.</p>
<ul><li>"How many", "which", "how much": <b>describe</b>.</li><li>"Really", "by accident", "significant": <b>test</b>.</li><li>"Because of", "does it work", "what if we": <b>cause</b>.</li><li>"Will", "who is going to", "how many next week": <b>predict</b>.</li></ul>
<p>If a request has two of these verbs, it is two pieces of work. Say so before you start.</p>
`,
      tip: 'Write the kind of work in the first line of every notebook. It decides which methods are allowed in it.'
    }
  ],
  exercises: [
    {
      id: 'four-kinds-1',
      title: 'Which bench does it belong to?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Describe', 'Test', 'Cause', 'Predict'],
      items: [
      { text: 'How many plant boxes were sent in June?', bucket: 'Describe', why: 'A count of something that has happened.' },
      { text: 'The new soil gave 4% more. Could that be luck?', bucket: 'Test', why: 'The question is whether chance alone could do it.' },
      { text: 'Would fewer people cancel if parcels came a day earlier?', bucket: 'Cause', why: 'It asks what a change would do.' },
      { text: 'Which subscribers will probably cancel in July?', bucket: 'Predict', why: 'It names cases that haven\'t happened yet.' },
      { text: 'Did the new shop window bring more customers?', bucket: 'Cause', why: '"Bring" claims a cause.' },
      { text: 'How many orders should we expect on Saturday?', bucket: 'Predict', why: 'A number about the future.' },
      { text: 'In our sample, basil sprouted more often after soaking. Is that so in general?', bucket: 'Test', why: 'From a sample to all seeds.' },
      { text: 'Which town spends most per order?', bucket: 'Describe', why: 'A ranking of the past.' }
    ]
    },
    {
      id: 'four-kinds-2',
      title: 'The hotline',
      instructions: `<p>A model says: "Customers who phone us are three times as likely to cancel." Milo suggests hiding the phone number. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'We need more data before we hide it.', why: 'More of the same data gives the same sign, only more precisely.' },
      { text: 'Good idea, the model is very accurate.', why: 'Accuracy says that the call is a good sign, not that it is a cause.' },
      { text: 'The call is a sign, not the cause. If we hide the number, the reason for the call is still there.', why: 'Right. Something went wrong before the call.' }
    ],
      answer: 2,
      explain: 'A predictor may be a symptom. Only things that cause the leaving are worth changing.'
    }
  ],
  quiz: [
    { q: 'What makes a prediction good?', options: ['It explains why something happens', 'It is right about cases it has never seen', 'It uses many columns', 'It matches the data it was built from'], answer: 1, explain: 'Matching old data is easy. New cases are the test.' },
    { q: '"Would sales rise if we opened on Sundays?" What kind of work is this?', options: ['Describe', 'Predict only', 'Cause', 'Test only'], answer: 2, explain: 'It asks what a change would do. That is a question about a cause.' },
    { q: 'A sign that predicts cancellations very well is switched off. What happens to the cancellations?', options: ['They fall as well', 'They rise', 'Nothing, unless the sign was also a cause', 'They become impossible to count'], answer: 2, explain: 'A thermometer predicts fever. Throwing it away doesn\'t cure anybody.' }
  ],
  project:
  {
    id: 'four-kinds-p',
    title: 'Four requests on Monday morning',
    instructions: `<p>Four messages wait for you at Fern & Field:</p>
<ol><li>Tess: "What did we earn with the plant box last year?"</li><li>Ida: "The blue banner got more clicks than the green one. Is that real?"</li><li>Omar: "How much potting soil will we need in April?"</li><li>Rosa: "Should we give everyone a loyalty card? Card holders spend a lot more."</li></ol>
<p>Write one line for each: which kind of work is it, and what would count as proof?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Tess', placeholder: 'Kind of work, and the proof', rows: 4 }, { label: '2. Ida', placeholder: '...', rows: 4 }, { label: '3. Omar', placeholder: '...', rows: 4 }, { label: '4. Rosa', placeholder: '...', rows: 4 }],
    checklist: ['Tess: describe, a correct count', 'Ida: test, a comparison with chance', 'Omar: predict, checked on past Aprils that the model didn\'t see', 'Rosa: cause, and I say why "card holders spend more" is not enough'],
    model: `<p><b>Tess: describe.</b> A correct sum from the subscriptions, checked against the books.</p>
<p><b>Ida: test.</b> How often does chance alone make a gap this large between two equal banners?</p>
<p><b>Omar: predict.</b> A forecast that is tried on April of last year first, without letting it see that April.</p>
<p><b>Rosa: cause.</b> People who already spend a lot are the ones who take the card. Proof would be an experiment: offer the card to a random half of the customers and compare.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

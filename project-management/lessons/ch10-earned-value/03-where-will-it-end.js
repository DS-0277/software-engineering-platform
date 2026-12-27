window.LESSONS.push({
  id: 'where-will-it-end',
  title: 'Where will it end?',
  summary: 'Forecasts at completion.',
  sections: [
    {
      heading: 'From today to the end',
      html: `
<p>You know that you're too dear by $2,500. Will it stay that way, or will it get worse? This is where the forecast begins: <b>EAC</b>, <i>estimate at completion</i>, the likely cost at the end.</p>
<p>There are four ways, and they rest on <b>four different assumptions about the future</b>:</p>
<div class="tbl"><table><tr><th>Assumption</th><th>Calculation</th><th>Café</th></tr><tr><td>"The mistake was unique, the rest goes as planned"</td><td>AC + (BAC − EV)</td><td>$83,500</td></tr><tr><td>"It goes on like this"</td><td>BAC / CPI</td><td>$85,602</td></tr><tr><td>"Money <i>and</i> time weigh on us"</td><td>AC + (BAC − EV) / (CPI × SPI)</td><td>$92,713</td></tr><tr><td>"We estimate the rest anew"</td><td>AC + new estimate</td><td>?</td></tr></table></div>
<p>Not the calculation is the art, but the choice. Ask: <b>why</b> were we too dear, and will this reason come again?</p>
`
    },
    {
      heading: 'Can it still be done?',
      html: `
<p>Rosa asks: "Can you still make it for $81,000?" The answer is one more number, <b>TCPI</b> (<i>to-complete performance index</i>):</p>
<p>work that's left / money that's left = (BAC − EV) / (BAC − AC) = 37,000 / 34,500 = <b>1.07</b></p>
<p>So far you've got 95 cents' worth for each dollar. From now on it would have to be $1.07, every day, until the end. That's a change of 13%. Possible? <b>Only if you can say what will be different from tomorrow on.</b> Otherwise it's a hope.</p>
`,
      tip: 'Always name the assumption together with the number: "$83,500, if the ground was the only surprise." A forecast without an assumption can\'t be checked by anybody.'
    }
  ],
  exercises: [
    {
      id: 'where-will-it-end-1',
      title: 'Why was it dear?',
      instructions: `<p>Lee's work was 20% dearer than planned. The reason: his hourly rate had been entered wrongly in the plan. 70% of his work is still to come. Which forecast?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It goes on like this for his part: the rest will be 20% dearer too.', why: 'The cause stays, so the effect stays.' },
      { text: 'No change, the rate was only a typing mistake.', why: 'Lee doesn\'t work for the typing mistake.' },
      { text: 'The average of all four.', why: 'Four different assumptions don\'t give a true one in the middle.' },
      { text: 'The rest goes as planned, it was a mistake.', why: 'The rate stays wrong for the rest as well!' }
    ],
      answer: 0
    },
    {
      id: 'where-will-it-end-2',
      title: 'Will it come again?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Unique', 'It goes on like this'],
      items: [
      { text: 'Two loads of gravel under the foundation', bucket: 'Unique', why: '' },
      { text: 'A storm blew down the scaffold', bucket: 'Unique', why: '' },
      { text: 'Every task takes 15% longer because the team is new to timber building', bucket: 'It goes on like this', why: '' },
      { text: 'The painter\'s hourly rate is higher than planned', bucket: 'It goes on like this', why: '' },
      { text: 'Every drawing comes back once with corrections', bucket: 'It goes on like this', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'CPI is 0.8, BAC is $100,000, and the cause stays. What\'s the EAC?', options: ['$80,000', '$100,000', '$120,000', '$125,000'], answer: 3, explain: 'BAC / CPI.' },
    { q: 'Which forecast fits a unique, finished mistake?', options: ['BAC / CPI', 'AC + (BAC − EV)', 'BAC − AC', 'AC / CPI'], answer: 1, explain: 'What has happened is paid, the rest goes as planned.' },
    { q: 'TCPI is 1.4 and the CPI so far 0.9. What does this mean?', options: ['We are almost finished', 'The budget will be kept', 'The budget can hardly be kept: from now on, everything would have to be more than half as good again', 'The project is 40% late'], answer: 2, explain: 'Without a concrete change it\'s a hope, not a plan.' }
  ],
  project:
  {
    id: 'where-will-it-end-p',
    title: 'Your forecast',
    instructions: `<p>Take your numbers from Lesson 10.1, or the storeroom from Lesson 10.2 (BAC $24,000).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. CPI and the reason for the difference, in one sentence', placeholder: '...', rows: 4 }, { label: '2. Will the reason come again?', placeholder: '...', rows: 4 }, { label: '3. Which forecast do you choose, and how much is it?', placeholder: '...', rows: 4 }, { label: '4. TCPI: what would have to happen to keep the budget after all? What would be different from tomorrow on?', placeholder: '...', rows: 4 }],
    checklist: ['The assumption stands beside the number', 'I chose the formula because of the reason, not because of the result', 'For TCPI I named something concrete or said honestly "not possible"'],
    model: `<p><b>Storeroom:</b> EV 15,600, AC 19,500, CPI 0.80. <b>Reason:</b> Omar's team works on it at the weekend, with 50% extra pay.</p>
<p><b>Again?</b> Yes, as long as it is done at the weekend.</p>
<p><b>Forecast:</b> 24,000 / 0.80 = <b>$30,000</b>.</p>
<p><b>TCPI:</b> (24,000 − 15,600) / (24,000 − 19,500) = 8,400 / 4,500 = <b>1.87</b>. Impossible. Even if everything was done on weekdays from tomorrow on, I'd still land at 19,500 + 8,400 = 27,900. That's my proposal: weekdays only, $27,900, two weeks later.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

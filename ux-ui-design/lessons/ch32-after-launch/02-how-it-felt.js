window.LESSONS.push({
  id: 'how-it-felt',
  title: 'Asking how it felt',
  summary: 'SUS and other short questions.',
  sections: [
    {
      heading: 'A smiley at the airport',
      html: `
<p>Red, yellow, green. Marek presses red, because Ola's crying. The statistics say: "Security check: bad." Asking is easy. Asking in such a way that the answer's worth something is a craft. (For questionnaires in general, see Chapter 5.)</p>
<p>For the question "How usable is it?", you don't have to invent anything. There are questionnaires that have been checked for decades.</p>
`
    },
    {
      heading: 'SUS: ten sentences since 1986',
      html: `
<p>The <b>System Usability Scale</b> was invented by John Brooke. Half of the sentences are positive, half negative, so that people don't just tick the right-hand column. This is how it's calculated:</p>
<ul><li>Odd sentences (positive): answer minus 1.</li><li>Even sentences (negative): 5 minus answer.</li><li>Add everything up, times 2.5. That gives 0 to 100.</li></ul>
<p>The average of very many tested systems is around <b>68</b>. Whoever has 60 hasn't reached "60 percent", but is <b>below average</b>.</p>
`
    },
    {
      heading: 'Even shorter',
      html: `
<div class="tbl"><table><tr><th></th><th>Question</th><th>When</th></tr><tr><td><b>SEQ</b></td><td>"How easy or difficult was this task?" (1 to 7)</td><td>after every task in a test. Average about 5.5</td></tr><tr><td><b>CSAT</b></td><td>"How satisfied are you with ...?" (1 to 5)</td><td>directly after something</td></tr><tr><td><b>NPS</b></td><td>"Would you recommend us?" (0 to 10)</td><td>loved by management, says little about design</td></tr></table></div>
<p><b>Always with "Why?"</b> The number says that something's wrong. Only the sentence behind it says what.</p>
`
    },
    {
      heading: 'Three traps',
      html: `
<ol><li><b>Only those who want to answer do:</b> the enthusiastic and the furious. The quiet middle's missing.</li><li><b>The moment decides.</b> Whoever's asked before paying wants to get on. Ask <b>afterwards</b>.</li><li><b>People are polite.</b> In a test, many say "Quite easy" after 8 minutes of despair. Compare what they say with what they did.</li></ol>
`,
      tip: 'With five test persons, a SUS score jumps by 10 points if one person has a bad day. Use it for before and after with 20 or more, not to celebrate one point.'
    }
  ],
  exercises: [
    {
      id: 'how-it-felt-1',
      title: 'Work out SUS',
      instructions: `<p>Three people have tested the machine. Work out the points. Columns B to K are the ten answers.</p>
<p>Look at the three rows one by one. That the machine is excellent for Leila (95) and nearly unusable for Henrik (27.5). The average describes nobody in this table. So always look at the single values too, and at who's behind them.</p>`,
      kind: 'sheet',
      sheet: `# SUS
Person | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Odd | Even | SUS
Henrik | 2 | 4 | 2 | 5 | 3 | 3 | 2 | 4 | 2 | 4 | | |
Marek | 4 | 2 | 4 | 1 | 4 | 2 | 4 | 2 | 4 | 2 | | |
Leila | 5 | 1 | 5 | 1 | 4 | 2 | 5 | 1 | 5 | 1 | | |
Average | | | | | | | | | | | | |`,
      goals: [
      { t: 'Column L: sum of the odd answers minus 5', f: function (s, h) { return (+h.v('L2') === 6 && +h.v('L3') === 15 && +h.v('L4') === 19); } },
      { t: 'Column M: 25 minus the sum of the even ones', f: function (s, h) { return (+h.v('M2') === 5 && +h.v('M3') === 16 && +h.v('M4') === 19); } },
      { t: 'Column N: both together, times 2.5', f: function (s, h) { return (+h.v('N2') === 27.5 && +h.v('N3') === 77.5 && +h.v('N4') === 95); } },
      { t: 'The average below it', f: function (s, h) { return (Math.abs(+h.v('N5') - 66.6667) < 0.01); } }
    ],
      hint: 'L2: <code>=B2+D2+F2+H2+J2-5</code>, M2: <code>=25-(C2+E2+G2+I2+K2)</code>, N2: <code>=(L2+M2)*2.5</code>, N5: <code>=AVERAGE(N2:N4)</code>.',
      solution: `L2: =B2+D2+F2+H2+J2-5
fill L2 to L3:L4
M2: =25-(C2+E2+G2+I2+K2)
fill M2 to M3:M4
N2: =(L2+M2)*2.5
fill N2 to N3:N4
N5: =AVERAGE(N2:N4)`
    },
    {
      id: 'how-it-felt-2',
      title: '"We have 72% usability!"',
      instructions: `<p>Priya wants to put the SUS score of 72 in the newspaper.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"72 points on a scale on which about 68 is the average. Slightly better than usual."', why: 'True, and less exciting.' },
      { text: 'Round up to 75', why: 'No.' },
      { text: 'Great, that\'s a good headline', why: 'It isn\'t a percentage.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a SUS score of 60 mean?', options: ['60% of the people were able to use the system', 'A bit below the average of about 68', 'The system\'s good, since it has reached more than half of the points that are possible'], answer: 1, explain: 'It isn\'t a percentage.' },
    { q: 'What always belongs with a number from a survey?', options: ['The question "Why?"', 'A gift', 'A comparison with the numbers of the largest competitors from the past ten years'], answer: 0, explain: 'The number says that, the sentence says what.' },
    { q: 'When do you ask about satisfaction?', options: ['Immediately when the page opens', 'In the middle of paying, because you then have the person\'s full attention for certain', 'After the task'], answer: 2, explain: 'Before, the question\'s in the way.' }
  ],
  project:
  {
    id: 'how-it-felt-p',
    title: 'Your short survey',
    instructions: `<p>Plan how you ask for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which questions (at most 3)?', placeholder: '...', rows: 4 }, { label: 'At which moment?', placeholder: '...', rows: 4 }, { label: 'The "why" question, in what words?', placeholder: '...', rows: 4 }, { label: 'Who probably won\'t answer?', placeholder: '...', rows: 4 }, { label: 'What do you compare the answers with?', placeholder: '...', rows: 4 }],
    checklist: ['It takes less than 30 seconds'],
    model: `<p><b>Questions:</b> "How easy was it to swap?" (1 to 7). "Why?"</p>
<p><b>Moment:</b> after the third swap, not before.</p>
<p><b>Won't answer:</b> Sam, who never opens the app. So ask on the stairs.</p>
<p><b>Compare with:</b> number of started and finished swaps.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

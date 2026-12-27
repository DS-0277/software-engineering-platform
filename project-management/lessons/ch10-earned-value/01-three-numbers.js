window.LESSONS.push({
  id: 'three-numbers',
  title: 'Three numbers',
  summary: 'Planned value, earned value and actual cost.',
  sections: [
    {
      heading: 'The question that costs alone can\'t answer',
      html: `
<p>1 April. $52,000 were planned, $46,500 are spent. Cheap, or late? In Lesson 9.4 you saw that two numbers can't answer this. Now the third one arrives.</p>
<p>The idea is simple: you don't only count what the work <b>costs</b>, but also what the finished work is <b>worth</b>. And "worth" means: what the plan said it would cost.</p>
`
    },
    {
      heading: 'PV, EV and AC',
      html: `
<div class="tbl"><table><tr><th>Short</th><th>Name</th><th>Question</th></tr><tr><td><b>PV</b></td><td>Planned value</td><td>What <i>should</i> be finished by today, according to the plan?</td></tr><tr><td><b>EV</b></td><td>Earned value</td><td>What <i>is</i> finished, at the prices of the plan?</td></tr><tr><td><b>AC</b></td><td>Actual cost</td><td>What has it really cost?</td></tr></table></div>
<p>An example with three walls. Each was planned at $1,000. By tonight all three should stand. In fact, two are standing, and $2,400 have been paid for them.</p>
<ul><li>PV = 3 × 1,000 = <b>3,000</b></li><li>EV = 2 × 1,000 = <b>2,000</b> (two walls, at the <i>planned</i> price)</li><li>AC = <b>2,400</b></li></ul>
<p>Now you see both at once: a wall is missing, <i>and</i> the finished ones were too dear.</p>
`
    },
    {
      heading: 'The most common mix-up',
      html: `
<p>EV has nothing to do with the bills. If a wall was planned at $1,000 and cost $1,900, its earned value is still $1,000. The reality of the money is in AC, the reality of the work in EV. Keep them apart and the rest is subtraction and division.</p>
<p>A fourth number belongs with them: <b>BAC</b>, the <i>budget at completion</i>. That's the planned cost of the whole work. At the café: $81,000.</p>
`,
      tip: 'Say it in whole sentences: "We should have work for 52,000, we have work for 44,000, and we paid 46,500 for it." Everybody understands that without a single abbreviation.'
    }
  ],
  exercises: [
    {
      id: 'three-numbers-1',
      title: 'Four packages',
      instructions: `<p>1 April. The plan says what each package costs and how much of it should be finished today. Tom has told you what is really finished. Work out PV and EV.</p>`,
      kind: 'sheet',
      sheet: `Package | Budget | Should be done | Is done | PV | EV | AC
Foundation | 9600 | 100% | 100% | . | . | 10450
Frame and roof | 20000 | 100% | 100% | . | . | 21100
Windows and door | 9600 | 100% | 50% | . | . | 5100
Water and electricity | 10200 | 50% | 25% | . | . | 3000
Total | . | . | . | . | . | .
!format B2:B6 $#,##0
!format C2:D5 0%
!format E2:G6 $#,##0
!width A 190
!input E2:F5
!input B6
!input E6:G6`,
      goals: [
      { t: 'PV: budget times what should be done', f: function (s, h) { return ([2,3,4,5].every(r => h.is('E' + r, '=B' + r + '*C' + r))); } },
      { t: 'EV: budget times what is done', f: function (s, h) { return ([2,3,4,5].every(r => h.is('F' + r, '=B' + r + '*D' + r))); } },
      { t: 'Row 6: the totals of B, E, F and G', f: function (s, h) { return (['B','E','F','G'].every(c => h.is(c + '6', '=SUM(' + c + '2:' + c + '5)'))); } }
    ],
      ask: [
      { q: 'Read the bottom row. What is going on?', options: [['We\'re behind, and what\'s finished has cost more than planned', 'EV is below PV, and AC is above EV.'], ['Everything as planned', 'Then all three would be the same.'], ['We have saved money, AC is smaller than PV', 'Compare AC with EV, not with PV.']], answer: 0 }
    ],
      hint: 'E2 <code>=B2*C2</code>, F2 <code>=B2*D2</code>.',
      solution: `E2: =B2*C2
F2: =B2*D2
fill E2:F2 to E3:F5
B6: =SUM(B2:B5)
E6: =SUM(E2:E5)
F6: =SUM(F2:F5)
G6: =SUM(G2:G5)`
    },
    {
      id: 'three-numbers-2',
      title: 'The dear wall',
      instructions: `<p>A wall was planned at $1,000. It is finished and cost $1,900. How high is its earned value?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '−$900', why: 'That\'s the difference between the two.' },
      { text: '$1,450', why: 'There\'s no average here.' },
      { text: '$1,900', why: 'That\'s the actual cost.' },
      { text: '$1,000', why: 'Earned value counts at the price of the plan.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is the earned value?', options: ['What has been spent so far', 'The finished work, at the prices of the plan', 'What should be finished by today', 'The profit'], answer: 1, explain: 'Finished × planned price.' },
    { q: 'Three walls at $1,000 each were planned until today, two are finished, $2,400 spent. How large is PV?', options: ['$2,000', '$2,400', '$3,000', '$1,000'], answer: 2, explain: 'PV asks only what the plan says for today.' },
    { q: 'What does BAC mean?', options: ['The money spent so far', 'The planned cost of the whole work', 'The sum after all changes', 'The reserve'], answer: 1, explain: 'Budget at completion.' }
  ],
  project:
  {
    id: 'three-numbers-p',
    title: 'Three numbers for your week',
    instructions: `<p>Take something with several equal parts: chapters, boxes, exercises, rooms to clean.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many should be finished by today? What did one cost in the plan (hours or money)? That\'s your PV', placeholder: '...', rows: 4 }, { label: '2. How many are finished? EV', placeholder: '...', rows: 4 }, { label: '3. What did it really cost? AC', placeholder: '...', rows: 4 }, { label: '4. In one sentence without abbreviations: how do things stand?', placeholder: '...', rows: 4 }],
    checklist: ['EV uses the planned price, not the real one', 'Half-finished parts don\'t simply count as finished', 'Somebody who has never heard of earned value understands my sentence'],
    model: `<p><b>Thank-you letters after the wedding:</b> 80 letters, planned 10 minutes each. After two weeks, 40 should be written.</p>
<p><b>PV</b> = 40 × 10 = 400 minutes. <b>EV</b> = 24 × 10 = 240 minutes. <b>AC</b> = 330 minutes, because I write so much to the aunts.</p>
<p>"We should have 40 letters, we have 24, and each takes almost 14 minutes instead of 10."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

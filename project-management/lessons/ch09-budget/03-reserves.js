window.LESSONS.push({
  id: 'reserves',
  title: 'Reserves',
  summary: 'Money for known risks, and money for surprises.',
  sections: [
    {
      heading: 'Two purses',
      html: `
<p>Something will come up. The only question is whether you have to go to Rosa every time. That's why a budget contains two kinds of reserve:</p>
<p><b>Contingency reserve</b>, for risks that you <b>know</b>: "There may be rock in the ground." You don't know whether it comes, but you know that it could. You manage this purse yourself.</p>
<p><b>Management reserve</b>, for what <b>nobody thought of</b>. It belongs to the sponsor. If you need it, you ask.</p>
<p>At the café: planned work $81,000 + contingency $6,000 = <b>$87,000. This is the cost baseline</b>, which you are measured against. Plus $3,000 management reserve = <b>$90,000, the budget.</b></p>
`
    },
    {
      heading: 'How much?',
      html: `
<p>"Ten percent" is a rule of thumb and better than nothing. It's better to calculate it from the risks: probability × cost, for each of them, added up. This is called <b>expected value</b> (more in Lesson 11.4).</p>
<p>But beware: the expected value is only the average. With it, you've got enough in a bit more than half of the cases. If you want to be calmer, you need more. How much more, the lab shows.</p>
`
    },
    {
      heading: 'Keeping a grip on it',
      html: `
<p>The reserve has a small book of its own. Every withdrawal: date, reason, amount, what's left. And one question once a month: <b>do the remaining risks still fit what's left?</b></p>
<p>If a risk has passed without happening (the foundation stands, there was no rock), then its share is <b>free</b>. In good projects, it's given back or kept for others on purpose. In bad ones, it turns silently into nicer lamps.</p>
`,
      tip: 'Don\'t hide reserves in the rows. As soon as somebody finds one, they don\'t believe any of the others.'
    }
  ],
  exercises: [
    {
      id: 'reserves-1',
      title: 'The book of reserves',
      instructions: `<p>Keep the reserve book. It starts with $6,000. In column C stands what was taken out (or given back, as a negative number).</p>`,
      kind: 'sheet',
      sheet: `Date | Reason | Taken out | Left
1 Feb | Start | 0 | 6000
12 Feb | Two loads of gravel for soft ground | 850 | .
3 Mar | Timber more expensive | 1400 | .
19 Mar | Second visit of the building office | 120 | .
26 Mar | Timber: discount received | -300 | .
.
Used in percent
Work done | 45%
!format C2:D6 $#,##0;-$#,##0
!format B8:B9 0%
!width A 160
!width B 300
!input D3:D6
!input B8`,
      goals: [
      { t: 'Column D: what was left before, minus what was taken out', f: function (s, h) { return ([3,4,5,6].every(r => h.is('D' + r, '=D' + (r - 1) + '-C' + r))); } },
      { t: 'B8: how much of the $6,000 has been used, in percent', f: function (s, h) { return (h.is('B8', '=(D2-D6)/D2')); } }
    ],
      ask: [
      { q: '45% of the work is done. How do things stand?', options: [['Good: about a third of the reserve is used, with almost half of the work done, and the ground, the largest risk, is behind us', 'That\'s how you read the book: share of work against share of reserve, and which risks are still to come.'], ['Bad: we have used more than $2,000', 'That\'s what it is for.'], ['We can\'t say anything', 'Compare the two percentages.']], answer: 0 }
    ],
      hint: 'D3: <code>=D2-C3</code>. A discount is negative, so it\'s added back by itself.',
      solution: `D3: =D2-C3
fill D3 to D4:D6
B8: =(D2-D6)/D2`
    },
    {
      id: 'reserves-2',
      title: 'Which purse?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Contingency (you decide)', 'Management reserve (the sponsor decides)', 'Neither'],
      items: [
      { text: 'Rock in the ground, stands on your risk list', bucket: 'Contingency (you decide)', why: '' },
      { text: 'The timber gets dearer, as you had feared', bucket: 'Contingency (you decide)', why: '' },
      { text: 'A second visit of the inspector', bucket: 'Contingency (you decide)', why: '' },
      { text: 'A Roman coin is found, and the archaeologists come', bucket: 'Management reserve (the sponsor decides)', why: '' },
      { text: 'The town changes the law on kitchens in April', bucket: 'Management reserve (the sponsor decides)', why: '' },
      { text: 'Ida would like nicer lamps', bucket: 'Neither', why: 'That\'s a change request, with its own price.' },
      { text: 'The planned windows are paid', bucket: 'Neither', why: 'That is normal work from the budget.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the contingency reserve for?', options: ['For wishes that come up later', 'For risks that you know and that may happen', 'For the salary of the project manager', 'For everything that nobody could foresee'], answer: 1, explain: 'The unforeseeable is what the management reserve is for.' },
    { q: 'What is the cost baseline?', options: ['The planned work without reserves', 'The planned work plus the contingency reserve', 'The whole budget with all reserves', 'The money already spent'], answer: 1, explain: 'The management reserve lies on top of it and belongs to the sponsor.' },
    { q: 'The largest risk has passed without happening. What do you do with its share?', options: ['Order nicer lamps', 'Keep quiet about it', 'Say openly that it\'s free, and decide together what happens with it', 'Distribute it over the rows'], answer: 2, explain: 'Then you\'ll be believed the next time as well.' }
  ],
  project:
  {
    id: 'reserves-p',
    title: 'Your two purses',
    instructions: `<p>For your budget from the last lesson:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three to five known risks with probability and cost', placeholder: '...', rows: 4 }, { label: '2. The expected value, all added up', placeholder: '...', rows: 4 }, { label: '3. How large do you make the contingency, and why?', placeholder: '...', rows: 4 }, { label: '4. What do you keep for the unknown, and who decides on it?', placeholder: '...', rows: 4 }],
    checklist: ['Each risk has a cost and a probability', 'I didn\'t simply take the expected value without thinking', 'Reserves stand in their own row', 'I know what happens to the money that is left'],
    model: `<p><b>Balcony:</b> the wall is rotten 15% × $400 = 60. Boards wrongly cut 30% × 60 = 18. Plants freeze in April 25% × 80 = 20. Expected value: $98.</p>
<p><b>Contingency: $150.</b> With 98 I'd cover the two small cases but not the wall. If the wall is rotten, I stop anyway and call the landlord.</p>
<p><b>Unknown:</b> $50 more, we decide together.</p>
<p><b>Left over:</b> a dinner on the balcony.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

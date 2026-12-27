window.LESSONS.push({
  id: 'outliers',
  title: 'Outliers: mistake or news?',
  summary: 'Finding them, checking them, and never deleting them quietly.',
  sections: [
    {
      heading: 'One value far from the others',
      html: `
<p>An <b>outlier</b> is a value that lies far away from the rest. It can be one of three things:</p>
<ol><li><b>A mistake.</b> 4,000 watering cans instead of 4.</li><li><b>Something else.</b> A hotel that ordered 80 plants. True, but not a normal customer.</li><li><b>News.</b> The best day ever, because a famous gardener mentioned the shop.</li></ol>
<p>A computer can find outliers. It can't tell which of the three it is. That takes a question to a person, or a look at the row.</p>
`
    },
    {
      heading: 'How far is "far"?',
      html: `
<p>A rule that works for nearly everything uses <b>quartiles</b>. A quarter of all values lies below Q1, a quarter above Q3. The distance between them, the IQR, is the width of the normal middle.</p>
<p><b>Suspicious is what lies more than 1.5 × IQR below Q1 or above Q3.</b></p>
<p><code>=QUARTILE(A2:A99, 1)</code>, <code>=QUARTILE(A2:A99, 3)</code></p>
<p>Orders in June: Q1 is $15.00, Q3 is $36.30, so the IQR is $21.30. The upper limit is 36.30 + 1.5 × 21.30 = <b>$68.25</b>. Anything above it deserves a look. A look, not the bin: with orders, a few large ones are normal.</p>
`
    },
    {
      heading: 'What to do with them',
      html: `
<div class="tbl"><table><tr><th>It is ...</th><th>Then</th></tr><tr><td>a mistake you can repair</td><td>correct it, and write it down</td></tr><tr><td>a mistake you can't repair</td><td>leave the value empty, and write it down</td></tr><tr><td>real, but something else</td><td>analyse it separately, and say so</td></tr><tr><td>real and normal</td><td>leave it in. Perhaps use the median instead of the mean</td></tr></table></div>
<p>One rule has no exceptions: <b>never delete quietly.</b> If you leave a value out, it says so below the table, with the reason. "Without one order from a hotel over $2,140." Then the reader can decide whether they agree.</p>
`,
      tip: 'Calculate the result once with the outlier and once without. If both lead to the same decision, you don\'t have to argue about it.'
    }
  ],
  exercises: [
    {
      id: 'outliers-1',
      title: 'Set the fence',
      instructions: `<p>40 orders from a list. Find those that need a closer look.</p>
<ol><li><code>E2</code>: Q1, <code>E3</code>: Q3, <code>E4</code>: the IQR.</li><li><code>E5</code>: the lower limit Q1 − 1.5 × IQR, <code>E6</code>: the upper limit Q3 + 1.5 × IQR.</li><li><code>C2:C41</code>: <code>"look"</code> if the amount lies outside of the limits, otherwise <code>""</code>.</li><li><code>E7</code>: how many there are.</li></ol>`,
      kind: 'sheet',
      sheet: `!data orders
!cell C1 check
!cell D2 Q1
!cell D3 Q3
!cell D4 IQR
!cell D5 Lower limit
!cell D6 Upper limit
!cell D7 To look at
!format B #,##0.00
!format E2:E6 #,##0.00
!width D 110
!input C2:C41
!input E2:E7`,
      tools: ['sort', 'filter'], data: { orders: function () { var A = [22.4, 15, 31.2, 8.5, 27, 19.5, 44, 12.6, 36, 24.8, 9.9, 18, 52.5, 29.3, 16.4, 21, 2140, 33.7, 14.2, 25.5, 11, 38.4, 20.6, 47.2, 17.3, 28.9, 6.5, 23.1, 130, 35.2, 13.7, 26.4, 19, 41.6, 10.8, 30, 22, 15.6, 3400, 27.7]; return A.map(function (a, i) { return { order_id: 27001 + i, amount: a }; }); } },
      goals: [
      { t: 'Quartiles and IQR', f: function (s, h) { return (h.is('E2', '=QUARTILE(B2:B41,1)') && h.is('E3', '=QUARTILE(B2:B41,3)') && h.is('E4', '=E3-E2')); } },
      { t: 'Both limits', f: function (s, h) { return (h.is('E5', '=E2-1.5*E4') && h.is('E6', '=E3+1.5*E4')); } },
      { t: 'Every suspicious amount is marked, and no other', f: function (s, h) { return (h.all('B2:B41', (v, r) => (h.v('C' + r) === 'look') === (v > h.v('E6') || v < h.v('E5')))); } },
      { t: 'Their number', f: function (s, h) { return (h.is('E7', 3)); } }
    ],
      ask: [
      { q: 'Order 27039 is $3,400. You look at it: one watering can and two bags of soil. What is it?', options: [['A very good customer', 'Not with a watering can and two bags of soil.'], ['News', 'Only for the person who has to pay it.'], ['A forgotten decimal point: $34.00', 'The products tell you. Correct it and write it down.']], answer: 2 }
    ],
      hint: '<code>=IF(OR(B2&lt;E$5, B2&gt;E$6), "look", "")</code>',
      solution: `E2: =QUARTILE(B2:B41,1)
E3: =QUARTILE(B2:B41,3)
E4: =E3-E2
E5: =E2-1.5*E4
E6: =E3+1.5*E4
C2: =IF(OR(B2<E$5,B2>E$6),"look","")
fill C2 to C3:C41
E7: =COUNTIF(C2:C41,"look")`
    },
    {
      id: 'outliers-2',
      title: 'Mistake, something else, or news?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Mistake', 'Something else', 'News'],
      items: [
      { text: 'A customer born in 1886', bucket: 'Mistake', why: '140 years old. 1986 is meant.' },
      { text: 'A delivery that arrived two days before it was sent', bucket: 'Mistake', why: 'Can\'t be.' },
      { text: 'An order of 80 plants by a hotel', bucket: 'Something else', why: 'Real, but not a normal customer. Look at it separately.' },
      { text: 'Sales of $0 on 25 December', bucket: 'Something else', why: 'Closed. Not a weak day, no day at all.' },
      { text: 'The basil sells ten times as much since Tuesday, in all shops', bucket: 'News', why: 'In all shops, for days: something has happened.' },
      { text: 'Since October, a quarter of all Calatheas come back', bucket: 'News', why: 'One value would be chance. A quarter over months is a problem.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "more than 1.5 × IQR above Q3" tell you?', options: ['The value is wrong', 'The value must be deleted', 'The value is unusual enough for a closer look', 'The value is above the average'], answer: 2, explain: 'The rule finds candidates. The judgement is yours.' },
    { q: 'You leave an outlier out of the analysis. What is the least you must do?', options: ['Nothing, if it was a mistake', 'Say so below the result, with the value and the reason', 'Ask everybody in the company', 'Delete it from the raw data'], answer: 1, explain: 'The reader has to be able to disagree.' },
    { q: 'With and without the outlier, the same shop is the best one. What follows?', options: ['The outlier is right', 'The decision doesn\'t depend on it', 'The analysis is wrong', 'You need more data'], answer: 1, explain: 'Mention both numbers, and spend your time on something else.' }
  ],
  project:
  {
    id: 'outliers-p',
    title: 'The best day',
    instructions: `<p>On Saturday, 9 May, Mill Lane took in $1,940. A normal Saturday brings about $330. Rosa is thrilled and wants to know "what we did right".</p>
<p>Write down how you check it, and what you answer Rosa in each of the three cases.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you look at first, and in which table?', placeholder: '...', rows: 4 }, { label: '2. If it is a mistake: how would you recognise it, and what do you do?', placeholder: '...', rows: 4 }, { label: '3. If it is something else: what could it be, and how do you report it?', placeholder: '...', rows: 4 }, { label: '4. If it is news: what would you want to know next?', placeholder: '...', rows: 4 }, { label: '5. What do you tell Rosa right now, before you know?', placeholder: '...', rows: 4 }],
    checklist: ['I look at the individual orders of this day, not only at the sum', 'I count the orders: many normal ones, or one huge one?', 'For the mistake I named a repair **and** a note', 'I compare with the other shops on the same day', 'My answer to Rosa says what is known and when more will be known'],
    model: `<p><b>1.</b> All orders of this day, sorted by amount. How many are there, and how large is the largest? Then the same day in the other shops.</p>
<p><b>2. Mistake.</b> One order of $1,650 with three cheap products: a slip at the till. Or every order appears twice: the file was loaded twice. I correct it, note it in the log and tell Tess, since the books are wrong as well.</p>
<p><b>3. Something else.</b> One order of $1,600 with 60 plants: a wedding or an office. Real money, but it says nothing about Saturdays. In the report: "Mill Lane $1,940, of which $1,600 from one single order."</p>
<p><b>4. News.</b> Four times as many normal orders as usual. Then I want to know whether it began in the morning, what people bought and whether they were new customers. And I ask at the till: they surely noticed.</p>
<p><b>5. To Rosa:</b> "The number is in the system, but I haven't checked it yet. In an hour I can tell you whether it was one order or many."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

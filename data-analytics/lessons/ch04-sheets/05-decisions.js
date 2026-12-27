window.LESSONS.push({
  id: 'decisions',
  title: 'Decisions in a cell',
  summary: 'IF, IFS, AND, OR and SWITCH.',
  sections: [
    {
      heading: 'If, then, else',
      html: `
<p><code>=IF(test, value if true, value if false)</code></p>
<p><code>=IF(E2&gt;4, "late", "on time")</code> answers a question in every row, and turns a number into a group you can count. Much of analysis is exactly this: inventing useful groups.</p>
<p>The test is a comparison: <code>=</code>, <code>&lt;&gt;</code> (not equal), <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code>, <code>&lt;=</code>. Take care with the edges. "More than 4 days" is <code>&gt;4</code>, "at least 4 days" is <code>&gt;=4</code>. With 200 orders, an equals sign easily moves 30 of them to the other side. Write the rule down in words, beside the column.</p>
`
    },
    {
      heading: 'Several conditions',
      html: `
<ul><li><code>AND(a, b)</code> is true if <b>all</b> are true: <code>=IF(AND(B2="Online", E2&gt;4), "write to them", "")</code></li><li><code>OR(a, b)</code> is true if <b>at least one</b> is: <code>=IF(OR(F2="broken", F2="wilted"), "replace", "")</code></li><li><code>IFS</code> goes through a list from the top and takes the <b>first</b> one that is true:</li></ul>
<p><code>=IFS(D2&gt;=100, "large", D2&gt;=30, "medium", TRUE, "small")</code></p>
<p>The order matters. If <code>D2&gt;=30</code> stood first, $150 would be "medium". The last pair with <code>TRUE</code> catches everything else.</p>
<p><code>SWITCH</code> is for exact values: <code>=SWITCH(A2, 1, "Harbour Street", 2, "Mill Lane", "unknown")</code>. If the list is longer than four or five entries, a small table and a lookup (Chapter 5) are better.</p>
`
    },
    {
      heading: 'Empty isn\'t zero',
      html: `
<p>A parcel that hasn't arrived has no delivery date. <code>=D2-C2</code> then gives a huge negative number, since the empty cell counts as 0. So ask first:</p>
<p><code>=IF(D2="", "still on the way", D2-C2)</code></p>
<p>"We don't know yet" is a group of its own. Never let it slip into "on time".</p>
`,
      tip: 'Test every rule with three values: one below the limit, one exactly on it, and one above.'
    }
  ],
  exercises: [
    {
      id: 'decisions-1',
      title: 'What does IFS check first?',
      instructions: `<p>A formula sorts customers into groups by their yearly spending. Put the pairs into the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['D2="", "no data"', 'D2>=500, "gold"', 'D2>=200, "silver"', 'D2>0, "bronze"', 'TRUE, "check this"'],
      explain: 'The empty cell comes first, since it would count as 0 otherwise. Then from the strictest limit to the loosest. The last pair catches what nobody thought of, such as negative amounts.'
    },
    {
      id: 'decisions-2',
      title: 'The generous rule',
      instructions: `<p>The rule: "Free delivery for orders from $60, and for subscribers always." Which formula is right? <code>D2</code> is the amount, <code>E2</code> is "yes" for subscribers.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '=IF(OR(D2>=60, E2="yes"), 0, 4.9)', why: 'One of the two reasons is enough, and "from $60" includes 60.' },
      { text: '=IF(OR(D2>=60, E2="yes"), 4.9, 0)', why: 'Exactly the wrong way round.' },
      { text: '=IF(AND(D2>=60, E2="yes"), 0, 4.9)', why: 'Only subscribers with large orders would profit. Both must be true.' },
      { text: '=IF(D2>60, 0, 4.9)', why: 'The subscribers are missing, and so is exactly $60.' }
    ],
      answer: 0,
      explain: '"And" in a sentence often means OR in a formula. Ask yourself: is one reason enough?'
    }
  ],
  quiz: [
    { q: '<code>=IFS(D2&gt;=30, "medium", D2&gt;=100, "large", TRUE, "small")</code> What do you get for 150?', options: ['large', 'medium', 'small', 'An error'], answer: 1, explain: 'The first true pair wins. The strictest limit must come first.' },
    { q: 'A parcel hasn\'t arrived yet. In which group does it belong?', options: ['On time', 'Late', 'In a group of its own: on the way', 'It is left out without a word'], answer: 2, explain: '"Not known yet" is neither good nor bad. It has to be visible.' },
    { q: '"Free for members and for everybody under 12." Which function do you need?', options: ['AND', 'OR', 'NOT', 'SWITCH'], answer: 1, explain: 'One of the two reasons is enough.' }
  ],
  project:
  {
    id: 'decisions-p',
    title: 'Who gets which letter?',
    instructions: `<p>Ida plans letters to customers. The rules:</p>
<ul><li>No order for more than 365 days: <b>"We miss you"</b></li><li>Otherwise 10 or more orders <b>or</b> a yearly spending of at least $400: <b>"Thank you"</b></li><li>Otherwise exactly one order: <b>"Welcome"</b></li><li>All others: <b>no letter</b> (the text <code>"none"</code>)</li></ul>
<ol><li><code>E2</code>: days since the last order, counted from the date in <code>I1</code>.</li><li><code>F2</code>: the letter. Fill both down.</li><li><code>I4:I7</code>: how many letters of each kind.</li></ol>`,
    kind: 'sheet',
    sheet: `Customer | Orders | Spending | Last order | Days | Letter | | Today | 2026-06-30
Ruth Banks | 14 | 388 | 2026-06-12
Theo Marsh | 1 | 24 | 2026-05-30 | | | | Letter | Number
Nora Field | 3 | 460 | 2026-04-02 | | | | We miss you
Sam Okoro | 12 | 390 | 2025-05-18 | | | | Thank you
Lena Holt | 1 | 48 | 2025-06-30 | | | | Welcome
Max Orley | 5 | 131 | 2026-01-15 | | | | none
Ivy Chen | 1 | 412 | 2026-06-01
Ben Adler | 10 | 205 | 2026-02-20
Kim Soto | 2 | 400 | 2025-06-29
Ola Berg | 4 | 96 | 2026-06-28
!format D d mmm yyyy
!format I1 d mmm yyyy
!format C $#,##0
!width D 110
!width F 120
!width H 120
!width I 120
!input E2:F11
!input I4:I7`,
    goals: [
    { t: 'The days since the last order', f: function (s, h) { return ([2, 3, 4, 5, 6, 7, 8, 9, 10, 11].every((r) => h.is('E' + r, '=$I$1-D' + r))); } },
    { t: 'The right letter for everybody', f: function (s, h) { return (['Thank you', 'Welcome', 'Thank you', 'We miss you', 'Welcome', 'none', 'Thank you', 'Thank you', 'We miss you', 'none'].every((t, i) => h.v('F' + (i + 2)) === t && h.f('F' + (i + 2))[0] === '=')); } },
    { t: 'The number of letters', f: function (s, h) { return (h.is('I4', 2) && h.is('I5', 4) && h.is('I6', 2) && h.is('I7', 2)); } }
  ],
    ask: [
    { q: 'Lena Holt ordered exactly 365 days ago. Which group, and why?', options: [['It doesn\'t matter', 'For one person perhaps. With 3,000 customers, a whole group hangs on such an edge.'], ['"Welcome", because the rule says more than 365', '365 is not more than 365. Kim, one day earlier, gets the other letter.'], ['"We miss you", because a year is over', 'That would be the rule "365 or more".']], answer: 1 }
  ],
    hint: '<code>=IFS(E2&gt;365, "We miss you", OR(B2&gt;=10, C2&gt;=400), "Thank you", B2=1, "Welcome", TRUE, "none")</code>',
    solution: `E2: =$I$1-D2
F2: =IFS(E2>365,"We miss you",OR(B2>=10,C2>=400),"Thank you",B2=1,"Welcome",TRUE,"none")
fill E2:F2 to E3:F11
I4: =COUNTIF(F$2:F$11,H4)
fill I4 to I5:I7`
  }
});

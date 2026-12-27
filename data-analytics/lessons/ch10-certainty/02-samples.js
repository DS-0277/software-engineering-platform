window.LESSONS.push({
  id: 'samples',
  title: 'Samples',
  summary: 'Learning about everyone from a few, and random or handy samples.',
  sections: [
    {
      heading: 'One spoon is enough',
      html: `
<p>Whoever wants to know whether the soup is salty doesn't drink the whole pot. One spoon is enough, <b>if it was stirred before</b>. This is the whole theory of samples in two sentences.</p>
<ul><li>The <b>population</b>: everyone you want to know something about. All customers of Fern & Field.</li><li>The <b>sample</b>: those you really ask. 100 of them.</li></ul>
<p>How large the pot is hardly matters. A spoon says as much about a big pot as about a small one. What matters is how large the spoon is, and above all, whether the soup was stirred.</p>
`
    },
    {
      heading: 'Random or handy?',
      html: `
<p><b>Random</b> means: everybody has the same chance of being chosen. You take the customer list, let the computer draw 100, and ask those.</p>
<p><b>Handy</b> means: you take whom you can get. The people who stand in the shop on Saturday morning. The readers of the newsletter. Whoever feels like filling in the form. This is quicker, and it is crooked:</p>
<div class="tbl"><table><tr><th>Handy sample</th><th>Who is missing</th></tr><tr><td>Customers in the shop on Saturday</td><td>whoever only orders online</td></tr><tr><td>Readers of the newsletter</td><td>whoever has unsubscribed because it annoyed them</td></tr><tr><td>Volunteers</td><td>everyone who is neither thrilled nor furious</td></tr><tr><td>Present customers</td><td>those who have left: the most interesting ones</td></tr></table></div>
<p><b>More people don't repair this.</b> 10,000 crooked answers are still crooked. You are then only more certain of the wrong answer.</p>
`
    },
    {
      heading: 'When you have everything',
      html: `
<p>Your database contains all orders. Is it a sample at all? For "how much did we sell in June?" no: you have everything, and there is no uncertainty.</p>
<p>But most questions look ahead: "do people like the new pot better?" Then even all June customers are a sample of those who will come in future. And the uncertainty is back.</p>
`,
      tip: 'Ask of every survey first: who had <b>no chance</b> to answer? The group that is missing is often the one the question is about.'
    }
  ],
  exercises: [
    {
      id: 'samples-1',
      title: 'Draw a real sample',
      instructions: `<p>Column A has 200 customer numbers, column B their town. Draw 20 at random:</p>
<ol><li><code>C2:C201</code>: a random number for each customer. Normally with <code>=RAND()</code>. So that the result stays the same here, use the pseudo-random formula <code>=MOD(A2*7919, 1009)</code>.</li><li><code>E2:E21</code>: the 20 customers with the smallest random numbers: <code>=TAKE(SORTBY(A2:A201, C2:C201), 20)</code>.</li><li><code>G2</code>: the share of Saltmarsh among all 200. <code>G3</code>: the share in your sample. For this, get the town for the drawn numbers with <code>XLOOKUP</code> into <code>F2:F21</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `!data people
!cell C1 random
!cell E1 drawn
!cell F1 town
!cell H1 Question
!cell I1 Share of Saltmarsh
!cell H2 All 200
!cell H3 Sample of 20
!format I2:I3 0%
!width H 130
!width I 150
!input C2:C201
!input E2:F21
!input I2:I3`,
      data: { people: function () { return FERN.tables().customers.slice(0, 200).map(function (c) { return { customer: c.customer_id, town: c.town }; }); } },
      goals: [
      { t: 'Each customer has a random number', f: function (s, h) { return (h.vals('C2:C201').filter((v) => typeof v === 'number').length === 200); } },
      { t: '20 different customers are drawn', f: function (s, h) { return (h.vals('E2:E21').filter((v) => typeof v === 'number').length === 20 && new Set(h.vals('E2:E21')).size === 20); } },
      { t: 'Both shares', f: function (s, h) { return (h.is('I2', '=COUNTIF(B2:B201,"Saltmarsh")/200') && h.is('I3', '=COUNTIF(F2:F21,"Saltmarsh")/20') && h.vals('F2:F21').every((v) => typeof v === 'string' && v)); } }
    ],
      ask: [
      { q: 'The two shares are different. Did you do something wrong?', options: [['Yes, the sample must have the same share', 'Then every sample would be the same.'], ['No. A sample of 20 only hits roughly. How roughly is the topic of the next lesson', 'Chance is part of it.'], ['Yes, one should have taken every tenth customer', 'That works too, and it would not hit exactly either.']], answer: 1 }
    ],
      hint: 'In <code>F2</code>: <code>=XLOOKUP(E2:E21, A2:A201, B2:B201)</code> fills the whole column.',
      solution: `C2: =MOD(A2*7919,1009)
fill C2 to C3:C201
E2: =TAKE(SORTBY(A2:A201,C2:C201),20)
F2: =XLOOKUP(E2:E21,A2:A201,B2:B201)
I2: =COUNTIF(B2:B201,"Saltmarsh")/200
I3: =COUNTIF(F2:F21,"Saltmarsh")/20`
    },
    {
      id: 'samples-2',
      title: 'Stirred or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Random', 'Handy'],
      items: [
      { text: 'The computer draws 150 numbers from the customer list', bucket: 'Random', why: 'Everyone had the same chance.' },
      { text: 'Each 40th parcel gets a card with a question', bucket: 'Random', why: 'Every parcel has the same chance, whoever is behind it.' },
      { text: 'The first 50 people on Saturday morning', bucket: 'Handy', why: 'Early birds aren\'t like everybody else.' },
      { text: 'A poll under a post on Instagram', bucket: 'Handy', why: 'Only followers, and of them only those who like polls.' },
      { text: 'All customers who called the hotline', bucket: 'Handy', why: 'Whoever calls usually has a problem.' }
    ]
    },
    {
      id: 'samples-3',
      title: '5,000 answers',
      instructions: `<p>Ida put a survey into the newsletter: "Do you like our newsletter?" 5,000 answered, 92% say yes. She is happy. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '5,000 is a lot, so the result is certain.', why: 'Many crooked answers are still crooked.' },
      { text: 'One should ask 10,000.', why: 'The same people, only more of them.' },
      { text: 'Whoever doesn\'t like it doesn\'t read it, or has unsubscribed. They couldn\'t answer at all.', why: 'The group with the "no" had no chance.' },
      { text: '92% is too good, somebody has cheated.', why: 'Nobody has to cheat for this. The way of asking is enough.' }
    ],
      answer: 2,
      explain: 'The missing group decides, not the number of answers.'
    }
  ],
  quiz: [
    { q: 'What makes a sample good?', options: ['That it is as large as possible', 'That everybody had the same chance of getting into it', 'That it was taken quickly', 'That it confirms the expectation'], answer: 1, explain: 'Stirred soup. Size comes second.' },
    { q: 'You want to know why customers leave. Whom do you ask?', options: ['Customers in the shop', 'Readers of the newsletter', 'Former customers', 'Employees'], answer: 2, explain: 'Only they know. In every survey among present customers they are missing.' },
    { q: 'A town has 10,000 inhabitants, a country 80 million. How large must a random sample be for the same accuracy?', options: ['8,000 times larger for the country', 'About the same size', 'Half as large for the country', 'It can\'t be done for a country'], answer: 1, explain: 'The size of the spoon counts, not that of the pot.' }
  ],
  project:
  {
    id: 'samples-p',
    title: 'Ask the right people',
    instructions: `<p>Milo wants to know whether customers at Station Road would like longer opening hours, until 8 in the evening. His plan: he asks everyone who comes into the shop on Tuesday afternoon.</p>
<p>Write to him what is wrong with it and how to do it better, with little effort.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who can\'t say anything with Milo\'s plan?', placeholder: '...', rows: 4 }, { label: 'A better plan', placeholder: '...', rows: 4 }, { label: 'How many, and until when?', placeholder: '...', rows: 4 }, { label: 'What will the result not tell us?', placeholder: '...', rows: 4 }],
    checklist: ['The most important missing group is named: people who can\'t come before closing time', 'The better plan reaches people who don\'t come into the shop today', 'The number is given with a reason', 'It says that "I would come" isn\'t the same as coming'],
    model: `<p><b>Who is missing.</b> Exactly the people it is about: whoever works until six never stands in the shop on a Tuesday afternoon. Those who do come manage with today's hours.</p>
<p><b>Better plan.</b> Draw 150 customers at random from the customer list, all with the postcode of Westbury, and send them one question by e-mail. In addition, hang a note on the door for two weeks: "Closed? When would you have needed us?" with a QR code. This reaches people standing in front of a closed door.</p>
<p><b>How many.</b> 150 letters, because usually about a third answer: 50 answers are enough for a rough picture. Two weeks.</p>
<p><b>What we won't learn.</b> Whether they really come. Saying yes costs nothing. If many want it, we try it for four weeks on Thursdays and count.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

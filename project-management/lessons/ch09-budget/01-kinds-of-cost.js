window.LESSONS.push({
  id: 'kinds-of-cost',
  title: 'Kinds of cost',
  summary: 'Fixed, variable, direct, shared, one-time and running costs.',
  sections: [
    {
      heading: 'The price isn\'t the cost',
      html: `
<p>The coffee machine costs $4,200. With that you know its price. But somebody has to install it, it needs beans, water and electricity, once a year a technician comes, and in eight years there's a new one. Whoever looks only at the price tag plans too little, every time.</p>
<p>So before you add anything up, sort the costs. Three questions are enough:</p>
`
    },
    {
      heading: 'Three pairs',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>One side</th><th>Other side</th></tr><tr><td><b>Does it grow with the amount?</b></td><td><b>Fixed:</b> the permission costs $900, whether 20 or 40 seats</td><td><b>Variable:</b> each further seat costs $310 for table, chair and lamp</td></tr><tr><td><b>Does it belong only to us?</b></td><td><b>Direct:</b> Tom's hours on the site</td><td><b>Shared (indirect):</b> the rent of the office, Tess's accounting</td></tr><tr><td><b>How often?</b></td><td><b>One-time:</b> the roof</td><td><b>Running:</b> cleaning, electricity, licences</td></tr></table></div>
<p>One cost can stand in several columns. The licence for the booking system is fixed, direct and running.</p>
`
    },
    {
      heading: 'The ones that get forgotten',
      html: `
<p>In most budgets that are too small, the same things are missing:</p>
<ul><li><b>Our own people.</b> "Mina is here anyway." Yes, but two days a week for ten weeks cost something, and in that time she does nothing else.</li><li><b>What happens afterwards.</b> Running costs aren't part of the project, but they decide whether the project was a good idea.</li><li><b>Moving, disposing, cleaning up.</b> Two tons of old glass don't vanish by themselves.</li><li><b>Testing and repairing.</b> Something will have to be done twice.</li><li><b>Tax and delivery.</b> Ask of every offer: "Is that included?"</li></ul>
`,
      tip: 'Work out the <b>total cost of ownership</b> for everything that will run for longer: price plus all the costs of the years in which you use it. The cheap machine is often the dearer one.'
    }
  ],
  exercises: [
    {
      id: 'kinds-of-cost-1',
      title: 'Cheap or dear?',
      instructions: `<p>Two coffee machines. Work out what they cost over eight years.</p>`,
      kind: 'sheet',
      sheet: `. | Bean Simple | Bean Pro
Price | 2600 | 4200
Installation | 300 | 300
Electricity a year | 380 | 260
Service a year | 420 | 150
Repairs a year | 200 | 90
Years | 8 | 8
.
Running costs a year
Total cost of ownership
!format B2:C6 $#,##0
!format B9:C10 $#,##0
!width A 220
!width B 120
!width C 120
!input B9:C10`,
      goals: [
      { t: 'Row 9: all running costs of a year', f: function (s, h) { return (['B','C'].every(c => h.is(c + '9', '=SUM(' + c + '4:' + c + '6)'))); } },
      { t: 'Row 10: price and installation once, running costs times the years', f: function (s, h) { return (['B','C'].every(c => h.is(c + '10', '=' + c + '2+' + c + '3+' + c + '7*SUM(' + c + '4:' + c + '6)'))); } }
    ],
      ask: [
      { q: 'The Pro costs $1,600 more. After how many years has it caught up?', options: [['After a bit more than three years', 'Every year it saves $500. 1,600 / 500 = 3.2.'], ['After eight years', 'By then it\'s far ahead.'], ['Never', 'Look at the running costs.']], answer: 0 }
    ],
      hint: '<code>=B2+B3+B7*B9</code>',
      solution: `B9: =SUM(B4:B6)
C9: =SUM(C4:C6)
B10: =B2+B3+B7*B9
C10: =C2+C3+C7*C9`
    },
    {
      id: 'kinds-of-cost-2',
      title: '"She\'s here anyway"',
      instructions: `<p>Milo writes a budget for a new website: photographer $600, licence $240 a year. "The texts cost nothing, Ida will write them." Ida needs six days. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Quite right, she gets her salary anyway.', why: 'And who runs the shop on those six days?' },
      { text: '"Put her six days in too, with her daily rate. Then we see what the website really costs, and somebody plans who stands in for her."', why: 'It isn\'t about paying Ida twice. It\'s about the decision being true.' },
      { text: 'Ida should write the texts in the evening.', why: 'Then it costs you Ida.' },
      { text: 'Leave the texts out.', why: 'A website without texts?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Each further seat in the café costs $310. What kind of cost is that?', options: ['Fixed', 'Variable', 'Shared', 'Running'], answer: 1, explain: 'It grows with the number of seats.' },
    { q: 'What does total cost of ownership mean?', options: ['The price including tax', 'Price, installation and all running costs over the time of use', 'What the owner has to pay to the bank', 'The most expensive offer'], answer: 1, explain: 'With it, you compare things that cost differently later on.' },
    { q: 'Mina works two days a week for the project. Does this belong in the budget?', options: ['No, she\'s already paid', 'Only if she works overtime', 'Yes, because she can\'t do anything else in that time', 'Only at the end'], answer: 2, explain: 'Own work is the cost that is forgotten most often.' }
  ],
  project:
  {
    id: 'kinds-of-cost-p',
    title: 'The real price',
    instructions: `<p>Choose something that you've bought or would like to buy: a bicycle, a dog, a subscription, a car.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One-time costs, all of them', placeholder: '...', rows: 4 }, { label: '2. Running costs for each year', placeholder: '...', rows: 4 }, { label: '3. Total for the years you\'ll use it', placeholder: '...', rows: 4 }, { label: '4. Which cost had you forgotten at first?', placeholder: '...', rows: 4 }],
    checklist: ['Delivery, accessories and disposal are in it', 'My own time is mentioned, at least as hours', 'I compared with an alternative'],
    model: `<p><b>A dog.</b> One-time: $450 from the animal shelter, basket, lead, bowl, dog school: about $900 in all.</p>
<p><b>Every year:</b> food 600, vet and vaccinations 350, insurance 90, tax 80, a week with the dog sitter 250: $1,370.</p>
<p><b>Twelve years:</b> 900 + 12 × 1,370 = <b>about $17,300</b>. And at the end an old dog is rather more expensive.</p>
<p><b>Forgotten:</b> the holidays. And one and a half hours a day.</p>
<p><b>Alternative:</b> walking the dog of a neighbour twice a week: $0, and they're happy.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

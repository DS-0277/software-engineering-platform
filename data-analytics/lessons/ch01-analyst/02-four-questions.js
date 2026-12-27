window.LESSONS.push({
  id: 'four-questions',
  title: 'Four kinds of question',
  summary: 'What happened, why, what comes next and what we should do, and which of these this course answers.',
  sections: [
    {
      heading: 'From looking back to looking ahead',
      html: `
<p>Almost every question about data belongs to one of four kinds. Each is harder than the one before, and each is built on it.</p>
<div class="tbl"><table><tr><th>Kind</th><th>It asks</th><th>At Fern & Field</th></tr><tr><td>Descriptive</td><td>What happened?</td><td>How much did each shop sell in May?</td></tr><tr><td>Diagnostic</td><td>Why did it happen?</td><td>Why did Station Road fall in spring?</td></tr><tr><td>Predictive</td><td>What will happen next?</td><td>How many ferns will we sell in July?</td></tr><tr><td>Prescriptive</td><td>What should we do?</td><td>How many ferns should Omar order?</td></tr></table></div>
<p>People often ask for one kind and mean another. "How were sales?" sounds descriptive. When the person asking has to plan the next month, it is a question about the future.</p>
`
    },
    {
      heading: 'You can\'t skip a level',
      html: `
<p>It is tempting to jump straight to a forecast. But a forecast repeats the past, and if you don't know <b>why</b> Station Road fell, you will forecast that it stays low. The road opened again on 22 May. Everybody who knew the reason also knew that the shop would recover.</p>
<p>The same holds one level up. A recommendation without a reason is a guess with a tie on.</p>
<ul><li><b>What happened</b> needs clean data and the right groups: Chapters 4 to 8.</li><li><b>Why</b> needs comparisons and careful thinking about causes: Chapters 9, 10 and 14 to 17.</li><li><b>What next</b> needs a simple forecast with an honest range: Chapter 15.</li><li><b>What to do</b> needs all of these, plus a person who knows the business: Chapters 25 and 27 to 29.</li></ul>
`
    },
    {
      heading: 'What this course leaves out',
      html: `
<p>Predictions with many inputs, such as "which customers will leave next month?", are the field of <b>data science</b>. That will be a course of its own on the same shelf. Here you learn simple forecasts, how to test whether a difference is real, and how to explain both. That covers most of what companies ask their analysts, and it is the ground that the harder models stand on.</p>
`,
      tip: 'When a request reaches you, write the kind next to it: D, W, N or A (what happened, why, next, action). If the person decides something with it, the answer has to reach A, even if the request says D.'
    }
  ],
  exercises: [
    {
      id: 'four-questions-1',
      title: 'What is really being asked?',
      instructions: `<p>Milo runs the shop at Station Road and writes: "Can you send me the sales per weekday? I have to plan the shifts for August."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'None. Shifts have nothing to do with data.', why: 'They do: more customers need more hands.' },
      { text: 'Descriptive. Send the table with the sales per weekday of last month.', why: 'That is what the words say. But last month was June, and August is the holiday month.' },
      { text: 'Prescriptive. Milo wants to know how many people to put on each shift.', why: 'The table is only a step. The answer Milo can use is: "Two people from Tuesday to Thursday, three on Friday and Saturday."' },
      { text: 'Diagnostic. Find out why some weekdays are weaker.', why: 'That would be interesting, but nothing in the message asks for a reason.' }
    ],
      answer: 2,
      explain: 'You can say it in one line: "Here is my suggestion for the shifts, and below it the numbers it rests on."'
    },
    {
      id: 'four-questions-2',
      title: 'Which level is needed first?',
      instructions: `<p>A colleague wants to answer these questions. What is missing in each case?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['First find out what happened', 'First find out why', 'Ready to decide'],
      items: [
      { text: '"Which advert should get more money?" Nobody has counted the orders per advert yet.', bucket: 'First find out what happened', why: 'Without the numbers per advert, there is nothing to explain or to decide.' },
      { text: '"Why do people leave the plant box?" Nobody knows how many leave.', bucket: 'First find out what happened', why: 'Perhaps fewer than you think.' },
      { text: '"Sales at Station Road fell by a third. Let\'s close the shop."', bucket: 'First find out why', why: 'The fall is known, its reason isn\'t.' },
      { text: '"Returns of Calathea went up. Let\'s stop selling it."', bucket: 'First find out why', why: 'Perhaps one delivery was bad, or the parcels got cold.' },
      { text: '"Orders under $15 lose money on every parcel, and we know why. What now?"', bucket: 'Ready to decide', why: 'The numbers and the reason are there.' },
      { text: '"Pots cost more since March, we buy fewer, and the supplier told us the reason."', bucket: 'Ready to decide', why: 'Now somebody can choose between another supplier and a higher price.' }
    ]
    }
  ],
  quiz: [
    { q: '"Why did fewer people open our newsletter in May?" What kind of question is this?', options: ['Descriptive', 'Diagnostic', 'Predictive', 'Prescriptive'], answer: 1, explain: 'It asks for a cause. That fewer people opened it is already known.' },
    { q: 'A forecast says that Station Road will stay weak, because it was weak for three months. What went wrong?', options: ['The forecast used too few decimals', 'Forecasts are never allowed in analytics', 'Nobody asked why it was weak, so nobody knew the reason would end', 'The months were in the wrong order'], answer: 2, explain: 'The road was closed until 22 May. The past only repeats itself while its causes stay.' },
    { q: 'Which task belongs to data science and not to this course?', options: ['Comparing two shops', 'A model that gives every customer a probability of leaving', 'A forecast for next month with a range', 'Finding out whether a difference is just chance'], answer: 1, explain: 'Models with many inputs come in the Data Science course. The other three are part of this one.' }
  ],
  project:
  {
    id: 'four-questions-p',
    title: 'Four questions about one thing',
    instructions: `<p>Take one thing from your own life that leaves numbers behind: your phone bill, your sport, a game, your electricity. Write one question of each kind about it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What happened?', placeholder: 'How many ... in the last ...?', rows: 4 }, { label: 'Why?', placeholder: 'Why was ... higher than ...?', rows: 4 }, { label: 'What will happen next?', placeholder: 'How many ... in the next ...?', rows: 4 }, { label: 'What should I do?', placeholder: 'Should I ...?', rows: 4 }],
    checklist: ['The first question can be answered by counting or adding up', 'The second question compares two things and asks for the reason', 'The third question names a time in the future', 'The fourth question ends in something I can do or leave', 'The fourth question needs the answers to the other three'],
    model: `<p><b>Electricity at home.</b></p>
<p><b>What happened?</b> How many kilowatt hours did we use in each month of last year?</p>
<p><b>Why?</b> Why was February higher than January, although it is shorter?</p>
<p><b>What next?</b> How much will we use from November to January, if the winter is like the last one?</p>
<p><b>What to do?</b> Should we replace the old freezer now? The answer needs the freezer's share of the use, the price per kilowatt hour, and a guess about the coming winter.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

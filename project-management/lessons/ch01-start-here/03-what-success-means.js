window.LESSONS.push({
  id: 'what-success-means',
  title: 'What success means',
  summary: 'Scope, time, money, quality, and the value that people get out of it.',
  sections: [
    {
      heading: '"On time and on budget" is not enough',
      html: `
<p>A café opens on the planned day and costs exactly what was planned. Six people come per day. Was the project a success?</p>
<p>Another café opens three weeks late and costs 8% more. It is full every afternoon and sells twice as many plants as before. Was that one a failure?</p>
<p>So there are two layers, and you need both:</p>
<ol><li><b>Did we do the project well?</b> Scope, time, cost and quality.</li><li><b>Was it the right project?</b> The value that people and the company get out of it.</li></ol>
`
    },
    {
      heading: 'Four things that hang together',
      html: `
<ul><li><b>Scope:</b> what will be there at the end. A café with 30 seats, a kitchen, and a door to the garden.</li><li><b>Time:</b> when it will be there. Opening on 14 May 2027.</li><li><b>Cost:</b> what it may cost. $90,000.</li><li><b>Quality:</b> how good it has to be. The floor survives wet boots, the coffee machine passes the safety check.</li></ul>
<p>They hang together like four corners of a cloth. Pull at one of them, and at least one other moves. If Rosa wants 40 seats instead of 30, you need more time or more money, or something else becomes simpler. Nobody can wish that away.</p>
<p>The worst thing you can do is nod. "Sure, no problem" means that the cloth tears later, and usually at the corner nobody is watching: <b>quality</b>.</p>
`
    },
    {
      heading: 'Agree which corner gives way',
      html: `
<p>As not everything can be fixed, ask the sponsor early: <b>"If something has to give, what should it be?"</b> One corner is fixed, one may move a little, and one gives way first.</p>
<div class="tbl"><table><tr><th></th><th>Fixed</th><th>May move a little</th><th>Gives way first</th></tr><tr><td>Café</td><td>The date: the garden festival is on 15 May</td><td>Cost</td><td>Scope: the second terrace can wait</td></tr><tr><td>Hospital software</td><td>Quality</td><td>Cost</td><td>Time</td></tr><tr><td>A small test of an idea</td><td>Cost: $5,000 and not more</td><td>Time</td><td>Scope</td></tr></table></div>
<p>If the answer is "everything is fixed", then you don't have an answer yet. Say so in a friendly way, and bring an example.</p>
`
    },
    {
      heading: 'Value: the reason for it all',
      html: `
<p>Rosa doesn't want a building. Rosa wants customers to stay longer, buy more plants and come back in the rain. That is the <b>value</b>, and a good project names it so that it can be checked afterwards: "In the first summer, 60 guests a day, and plant sales on Mill Lane 10% higher than last year."</p>
<p>Keep it visible. When the money gets tight, you don't ask "What is cheap to leave out?" but "What can we leave out without losing the reason for the café?"</p>
`,
      tip: 'Write the value on the first page of every plan and read it aloud before every big decision.'
    }
  ],
  exercises: [
    {
      id: 'what-success-means-1',
      title: 'Four weeks before the opening',
      instructions: `<p>The kitchen builder needs two more weeks. The date is fixed because of the festival. What do you suggest to Rosa first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Move the opening to June.', why: 'The date was the fixed corner. That is the last thing to touch, not the first.' },
      { text: 'Open with cold drinks, cake from the bakery and a coffee machine. The full kitchen follows two weeks later.', why: 'The scope of the first day gives way, the date and the reason for the café stay.' },
      { text: 'Ask the kitchen builder to skip the final checks.', why: 'You would pull at quality without telling anyone. With gas and electricity, that is dangerous too.' },
      { text: 'Open on the planned day and hope that the kitchen gets finished somehow.', why: 'Hope is not one of the four corners.' }
    ],
      answer: 1,
      explain: 'It works because the corner that gives way was agreed on beforehand. Without that, you would have this argument now, in a hurry.'
    },
    {
      id: 'what-success-means-2',
      title: 'Which corner is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Scope', 'Time', 'Cost', 'Quality', 'Value'],
      items: [
      { text: '"Could we have a children\'s corner as well?"', bucket: 'Scope', why: '' },
      { text: '"The terrace gets a roof."', bucket: 'Scope', why: '' },
      { text: '"It has to be open before the festival."', bucket: 'Time', why: '' },
      { text: '"The bank gives us $90,000 and no more."', bucket: 'Cost', why: '' },
      { text: '"The tables must survive a whole winter outside."', bucket: 'Quality', why: '' },
      { text: '"Paying in the app must work in 999 of 1,000 cases."', bucket: 'Quality', why: '' },
      { text: '"People should stay longer and buy more plants."', bucket: 'Value', why: '' },
      { text: '"Fewer customers should give up waiting for an order."', bucket: 'Value', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'The sponsor wants more scope. Date and money stay the same. What will probably suffer?', options: ['Nothing, if everybody works hard', 'Quality, usually without anybody saying so', 'The value, always', 'The team leaves'], answer: 1, explain: 'It suffers silently, because nobody measures it before the end. That is why you say it aloud.' },
    { q: 'What is the value of the café project?', options: ['The building with 30 seats', 'Opening on 14 May', 'That customers stay longer, come back and buy more plants', 'Spending less than $90,000'], answer: 2, explain: 'The building is the result. The value is what the result does for people.' },
    { q: '"All four corners are fixed." What is the best reaction?', options: ['Accept it, the sponsor decides', 'Refuse the project', 'Ask with an example which one should give way first if something goes wrong', 'Plan secretly with a lower quality'], answer: 2, explain: 'Something will go wrong. The only question is whether it was discussed before.' }
  ],
  project:
  {
    id: 'what-success-means-p',
    title: 'What would success be?',
    instructions: `<p>The second project is the <b>ordering app</b>: customers order plants on their phone and collect them in a shop. Describe what success would mean, before a single line of it exists.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The value: what is better for customers, and for the company? Name a number and a time', placeholder: 'Half a year after the start ...', rows: 4 }, { label: '2. The four corners in one sentence each', placeholder: 'Scope: ... Time: ... Cost: ... Quality: ...', rows: 4 }, { label: '3. Which corner is fixed, and which gives way first? Why?', placeholder: '...', rows: 4 }, { label: '4. What could be delivered on time and on budget, and still be a failure?', placeholder: '...', rows: 4 }],
    checklist: ['The value is about people, not about features', 'Somebody could check the value on a certain day', 'Not everything is fixed', 'I described a failure that no schedule would show'],
    model: `<p><b>Value:</b> Half a year after the start, one order in five is collected instead of sent. The queue at the till on Saturdays is shorter than ten minutes.</p>
<p><b>Corners.</b> Scope: see plants, order, pay, get a message when it is ready. Time: a first version for the first shop in four months. Cost: $60,000. Quality: no order gets lost, and payment is safe.</p>
<p><b>Fixed:</b> quality of payment, because one lost payment costs more trust than ten missing features. <b>Gives way first:</b> scope. We can start in one shop with 50 plants.</p>
<p><b>A failure on time:</b> The app is there with every feature, but the people in the shop don't see new orders because the tablet lies in the office.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

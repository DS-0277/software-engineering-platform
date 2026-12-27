window.LESSONS.push({
  id: 'clear-requirements',
  title: 'Clear requirements',
  summary: 'Removing vague words, and not forgetting quality needs such as speed.',
  sections: [
    {
      heading: '"The app should be fast"',
      html: `
<p>Mina reads that and thinks: a page in under a second. Rosa thinks: done by next month. Ida thinks: faster than writing a slip. All three nod.</p>
<p>A <b>requirement</b> says what the result must be able to do, or how good it has to be. It is good if two people who don't know each other would check it in the same way. So replace each vague word with something you can count or see:</p>
<div class="tbl"><table><tr><th>Vague</th><th>Clear</th></tr><tr><td>fast</td><td>In 95 of 100 cases, the list of plants appears within 2 seconds, on a phone with a normal connection</td></tr><tr><td>easy to use</td><td>4 of 5 people who have never seen the app order a plant without help</td></tr><tr><td>robust</td><td>The chairs carry 130 kg and may stand outside in the rain</td></tr><tr><td>a few seats</td><td>30 seats, 6 of them accessible with a wheelchair</td></tr><tr><td>if possible, soon</td><td>by 12 March</td></tr></table></div>
`
    },
    {
      heading: 'What it does, and how well',
      html: `
<p><b>Functional requirements</b> say what something does: "Customers can cancel an order until it is packed." You find these in every interview.</p>
<p><b>Quality requirements</b> say how well: speed, safety, how many people at once, how easy, how long it lasts, how accessible. Hardly anybody mentions them, because they go without saying. Until the app goes down on the first Saturday because forty people use it at once.</p>
<p>Ask for them on purpose. <b>How many? How fast? How safe? For whom? For how long? What happens if it fails?</b></p>
`
    },
    {
      heading: 'One sentence, one thing',
      html: `
<p>"The app shows the plants with pictures, prices and stock, and sends messages, and also works in the evening" are five requirements in one coat. If four of them work, is it fulfilled? Write five sentences, and give each one a number. It looks petty, and it saves you in the end.</p>
<p>And write <b>what</b>, not <b>how</b>. "There is a blue button at the top right" is a solution. "Customers find the way to their order from every page" is the need.</p>
`,
      tip: 'Search your text for: fast, easy, modern, flexible, robust, user-friendly, appropriate, if necessary, usually, etc. Behind each of these words lies a question that nobody has asked yet.'
    }
  ],
  exercises: [
    {
      id: 'clear-requirements-1',
      title: 'Make them checkable',
      instructions: `<p>Four requirements for the café, straight from a meeting. Rewrite each one so that two strangers would check it in the same way. Use the numbers on the left.</p>`,
      kind: 'doc',
      title: 'Requirements, version 2',
facts: '<b>What people said when you asked</b><ul><li>"At noon, 40 people come within one hour."</li><li>"Nobody should wait longer than 5 minutes for a coffee."</li><li>"In winter it has to be 20 degrees inside, even at minus 10."</li><li>"People in a wheelchair need 90 cm at the door."</li><li>"If the power goes out, the fridge has to stay cold for 4 hours."</li></ul>',
parts: [
  { id: 'r1', label: 'R1: "Serving should be fast."', hint: 'Who, what, how long, when?', rows: 2, need: [[{ all: ['5', 'minute'] }, 'The time'], [{ all: ['40'] }, 'With how many people'], [{ not: ['fast', 'quick', 'quickly'] }, 'No "fast"']] },
  { id: 'r2', label: 'R2: "Nice and warm in winter."', hint: 'How warm, at what temperature outside?', rows: 2, need: [[{ all: ['20'] }, 'Inside'], [{ all: ['10'] }, 'Outside'], [{ not: ['nice', 'warm', 'cosy', 'comfortable'] }, 'No feeling-words']] },
  { id: 'r3', label: 'R3: "The entrance is accessible for everybody."', hint: 'What can you measure?', rows: 2, need: [[{ all: ['90'] }, 'The width'], [['step', 'wheelchair'], 'For whom, or what mustn\'t be there']] },
  { id: 'r4', label: 'R4: "The fridge is reliable."', hint: 'What has to happen, and for how long?', rows: 2, need: [[{ all: ['4', 'hour'] }, 'How long'], [['power', 'electricity'], 'In which case'], [{ not: ['reliable'] }, 'No "reliable"']] }
],
check: ['Each sentence contains one requirement', 'I described what is needed, not how it is built'],
      solution: `r1: When 40 people come within one hour, nobody waits longer than 5 minutes for a coffee.
r2: When it is -10 °C outside, it is at least 20 °C inside at every table.
r3: The door is at least 90 cm wide, and there is no step, so that a wheelchair gets in without help.
r4: If the power goes out, the fridge stays below 7 °C for 4 hours.`
    },
    {
      id: 'clear-requirements-2',
      title: 'What it does, or how well?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['What it does', 'How well'],
      items: [
      { text: 'Customers can cancel an order until it is packed', bucket: 'What it does', why: '' },
      { text: 'Ida sees all orders of the day in one list', bucket: 'What it does', why: '' },
      { text: 'The app sends a message when the order is ready', bucket: 'What it does', why: '' },
      { text: '200 people can use the app at the same time', bucket: 'How well', why: '' },
      { text: 'The texts can be read by somebody with weak eyesight', bucket: 'How well', why: '' },
      { text: 'Card data is never stored on the phone', bucket: 'How well', why: '' },
      { text: 'The app may be down for at most one hour a month', bucket: 'How well', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a requirement clear?', options: ['When it is short', 'When everybody nods', 'When two strangers would check it in the same way', 'When it contains technical terms'], answer: 2, explain: 'Nodding often only means that each person understood something different.' },
    { q: 'Which one is a quality requirement?', options: ['Customers can choose a shop', 'The list appears within 2 seconds in 95 of 100 cases', 'Ida can print an order', 'The app shows the opening hours'], answer: 1, explain: 'Speed, safety, capacity, accessibility: how well, not what.' },
    { q: 'What is wrong with "There is a blue button at the top right"?', options: ['Blue is a bad colour', 'It isn\'t clear enough', 'It describes a solution instead of the need behind it', 'It has no number'], answer: 2, explain: 'Perhaps there is a better way to reach the same goal. Leave room for it.' }
  ],
  project:
  {
    id: 'clear-requirements-p',
    title: 'Tidy up a wish list',
    instructions: `<p>Here is what the shop team has written about the app: <i>"It should be easy, look modern, and also work for older customers. Orders must not get lost. It would be good if you could pay somehow. And please a lot of pictures."</i></p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four clear requirements from it, each with a number or something you can see', placeholder: 'R1: ...', rows: 4 }, { label: '2. Two quality requirements that nobody mentioned', placeholder: '...', rows: 4 }, { label: '3. The question you have to ask because you can\'t decide it yourself', placeholder: '...', rows: 4 }],
    checklist: ['Each requirement contains one thing', 'No vague words are left', 'Two strangers would check it in the same way', 'I didn\'t make up numbers without marking them'],
    model: `<p><b>R1:</b> 4 of 5 people over 65 order a plant without help in under 3 minutes. <b>R2:</b> Every order that a customer has confirmed appears in Ida's list within one minute. No exceptions. <b>R3:</b> Every plant has at least one photo that shows it at its real size. <b>R4:</b> The customer sees the total price before confirming.</p>
<p><b>Nobody mentioned:</b> 100 people can order at once. Phone numbers can only be seen by the shop team.</p>
<p><b>Question:</b> "Pay somehow": in the app, or is it enough to pay in the shop? That changes the cost by several thousand dollars. (Rosa)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

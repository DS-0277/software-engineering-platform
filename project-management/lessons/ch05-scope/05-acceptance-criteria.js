window.LESSONS.push({
  id: 'acceptance-criteria',
  title: 'When is it done?',
  summary: 'Agreeing on what "finished" means before the work begins.',
  sections: [
    {
      heading: '"Finished" has many meanings',
      html: `
<p>Tom says: "The kitchen is finished." He means: the walls are up and the pipes are in. Omar hears: "I can cook." Rosa hears: "We can open." Three meanings, one word, and tomorrow a delivery van is standing outside with food that has to be cooled.</p>
<p><b>Acceptance criteria</b> are the conditions under which somebody says "Yes, I'll take it". You agree on them <b>before</b> the work starts. For the kitchen:</p>
<ul><li>Water runs hot and cold at both sinks.</li><li>All machines run at the same time without the fuse blowing.</li><li>The safety check of the town has been passed, and the paper is there.</li><li>Omar has cooked in it for one morning.</li></ul>
`
    },
    {
      heading: 'What makes them good',
      html: `
<ul><li><b>They can be checked with yes or no.</b> "The kitchen looks good" can't.</li><li><b>Somebody does the check</b>, and it's written down who. Not the person who built it.</li><li><b>They describe the result</b>, not the way there.</li><li><b>They are few.</b> Five good ones are better than forty that nobody reads.</li></ul>
<p>Include the unusual case as well: "...when the card reader has no connection, the till can still be used with cash."</p>
`
    },
    {
      heading: 'Accept, accept with conditions, reject',
      html: `
<p>In real life, there is often a third answer: <b>"Accepted, with these three points open until Friday."</b> That is fine if the points are small, if they have a date, and if part of the money is kept back until then.</p>
<p>It isn't fine if "small points" turn into a habit. Then "done" doesn't mean anything any more.</p>
`,
      tip: 'Ask before every larger piece of work: "How will you show me that it\'s done?" The answer is your criterion.'
    }
  ],
  exercises: [
    {
      id: 'acceptance-criteria-1',
      title: 'Criteria for the ordering list',
      instructions: `<p>Mina is about to build the list in which Ida sees all orders. Write criteria for it that Ida can check herself.</p>`,
      kind: 'doc',
      title: 'The order list is accepted when ...',
facts: '<b>What Ida told you</b><ul><li>"I have to see a new order at once, well, within a minute."</li><li>"On Saturdays there are up to 80 orders."</li><li>"I have to be able to say: packed. Then the customer gets the message."</li><li>"If the internet is gone, I must still know what I have to pack."</li></ul>',
parts: [
  { id: 'new', label: '1. A new order', hint: 'What happens, how fast?', rows: 2, need: [[{ all: ['minute'] }, 'How fast'], [['appear', 'see', 'shown', 'list'], 'What Ida can see']] },
  { id: 'many', label: '2. A full Saturday', hint: 'With how many orders does it still work?', rows: 2, need: [[{ all: ['80'] }, 'The number from Ida'], [{ min: 6 }, 'What must still work then']] },
  { id: 'pack', label: '3. Packed', hint: 'What does Ida do, and what happens then?', rows: 2, need: [[['packed'], 'Ida marks it'], [['message'], 'What the customer gets']] },
  { id: 'off', label: '4. No internet', hint: 'The unusual case', rows: 2, need: [[['internet', 'connection', 'offline'], 'The case'], [['still', 'last', 'stay', 'stays', 'visible'], 'What still works']] },
  { id: 'who', label: 'Who checks it?', hint: 'Not the person who built it', rows: 1, need: [[['ida'], 'Ida'], [(t) => !/mina/i.test(t) || /not mina/i.test(t), 'Not Mina']] }
],
check: ['Each point can be answered with yes or no', 'Ida would understand every word'],
      solution: `new: Ida sees a new order in the list within one minute, without doing anything.
many: With 80 orders on one day, all of them are in the list, and Ida can find one by the customer's name.
pack: Ida taps "packed", and the customer gets the message within one minute.
off: If the internet is gone, the list with the last orders stays visible, and it says how old it is.
who: Ida, on a Friday, with ten test orders.`
    },
    {
      id: 'acceptance-criteria-2',
      title: 'Nearly done',
      instructions: `<p>The terrace floor is finished. Criterion: "No gap is wider than 5 mm." At two places it is 9 mm. The painter could start tomorrow. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Accept it with two open points, repaired by Friday, and the last 10% of the bill is paid after that. The painter starts at the other end.', why: 'The criterion counts, and the project goes on.' },
      { text: 'Change the criterion to 10 mm.', why: 'You can change a criterion if it was wrong. But not because it wasn\'t met.' },
      { text: 'Accept it, 4 mm don\'t matter.', why: 'Then why does the criterion say 5? Heels and wheels get stuck.' },
      { text: 'Reject it and stop everything.', why: 'The painter doesn\'t need these two places.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When do you agree on acceptance criteria?', options: ['Before the work begins', 'When the work is finished', 'At the handover', 'When there is an argument'], answer: 0, explain: 'Afterwards everybody chooses the criteria that suit them.' },
    { q: 'Who should check the result?', options: ['The person who built it', 'Somebody who needs it, and who didn\'t build it', 'Always the sponsor', 'Nobody, trust is enough'], answer: 1, explain: 'You overlook your own mistakes, because you know how it was meant.' },
    { q: '"Accepted with open points" is fine if ...', options: ['the points are uncomfortable', 'everybody is tired', 'the points are small, have a date, and something is held back until then', 'the sponsor doesn\'t notice'], answer: 2, explain: 'Otherwise "done" slowly loses its meaning.' }
  ],
  project:
  {
    id: 'acceptance-criteria-p',
    title: 'When is it done?',
    instructions: `<p>Choose three things from your own life or job that are "finished" again and again, and quarrelled about: a tidy kitchen, a report, a packed suitcase.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each: three criteria that can be checked with yes or no', placeholder: '...', rows: 4 }, { label: '2. Who checks?', placeholder: '...', rows: 4 }, { label: '3. The unusual case: when does it often go wrong?', placeholder: '...', rows: 4 }],
    checklist: ['Every criterion can be answered with yes or no', 'It isn\'t checked by the person who did it', 'No "nice", "properly" or "clean" without explanation'],
    model: `<p><b>Tidy kitchen:</b> Nothing stands on the worktop except the coffee machine. The dishwasher is running or empty. The bin is less than half full. <i>Checked by:</i> whoever cooks tomorrow. <i>Unusual case:</i> when guests were there, glasses stand in the living room too.</p>
<p><b>Report:</b> The first line says what the reader has to do. Every number has a source. Somebody who wasn't there has read it. <i>Checked by:</i> that somebody. <i>Unusual case:</i> figures arrive late. Then it says "provisional".</p>
<p><b>Suitcase:</b> Passport, medicine and charger are in the hand luggage. It weighs less than 20 kg. It can be closed without anybody sitting on it. <i>Checked by:</i> my sister.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

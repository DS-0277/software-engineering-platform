window.LESSONS.push({
  id: 'mental-models',
  title: 'The picture in the head',
  summary: 'People bring their experience along. Work with it, or explain why not.',
  sections: [
    {
      heading: 'What\'s a return ticket?',
      html: `
<p>"A return ticket," says Leila, "there and back, whenever I like." "A return ticket," says the computer, "two bookings with fixed times on the same day."</p>
<p>Leila takes the 17:05 instead of the 15:30, as always. The gate beeps red. Both were sure they were right.</p>
<p>What people believe about how something works is called their <b>mental model</b>. It comes from everything they've used before. It's rarely complete, and it doesn't have to be. But if it doesn't fit what the system does, you get surprises.</p>
`
    },
    {
      heading: 'Three ways to close the gap',
      html: `
<ol><li><b>Change the system</b> so that it fits the picture: a day return is valid on every ferry with free places. That's the best, and often possible.</li><li><b>Say it at the right moment.</b> Not in the terms, but beside the button: "Valid for the 15:30 only".</li><li><b>Show it.</b> The ticket itself says in big letters: "Back: 15:30, this ferry only".</li></ol>
<p>What doesn't work: "They'll learn." A gate that beeps red isn't a school.</p>
`
    },
    {
      heading: 'Look around',
      html: `
<p>People spend most of their time with <i>other</i> products. So they expect yours to work like those. Jakob Nielsen's sentence about this is often quoted as <b>Jakob's law</b>.</p>
<p>A shopping basket, a magnifying glass, a cross in the corner: nobody has to explain them. So be original where it helps people, and boring everywhere else. A button that says "Buy" may be boring. That's its job.</p>
`
    },
    {
      heading: 'Find out what they think',
      html: `
<p>You can't see models, but you can ask for them. Don't ask "What's your mental model?" but:</p>
<ul><li>"What will happen when you tap here?" (<b>before</b> they tap)</li><li>"How would you explain this ticket to a friend?"</li><li>"Draw me how your ticket gets from the phone to the gate."</li></ul>
<p>Listen for words like "I thought", "normally" and "strange". That's where the picture and the reality have just met.</p>
`,
      tip: 'Before you invent a new word or gesture, look at five products your passengers use anyway. If four of them agree, join them.'
    }
  ],
  exercises: [
    {
      id: 'mental-models-1',
      title: 'The ten-trip card',
      instructions: `<p>Many passengers believe that two people can travel on one ten-trip card. The computer allows one person only. What's the best first question?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How do we punish misuse?', why: 'Most of them don\'t misuse anything. They just think of it as ten trips.' },
      { text: 'How do we make the rule more visible?', why: 'Maybe later. First ask whether the rule is needed.' },
      { text: 'Why is there this rule at all?', why: 'Perhaps nobody remembers. Then you change the system, and the problem is gone.' }
    ],
      answer: 2
    },
    {
      id: 'mental-models-2',
      title: 'Fits or surprises?',
      instructions: `<p>Does it fit what people know, or will it surprise them?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fits', 'Surprises'],
      items: [
      { text: 'A magnifying glass opens the search', bucket: 'Fits', why: 'Known everywhere.' },
      { text: '"Cancel" cancels the whole booking, not just the window', bucket: 'Surprises', why: 'In a dialog, most people expect it to close the dialog.' },
      { text: 'The next sailing stands at the top', bucket: 'Fits', why: 'Lists by time are what people know from every timetable.' },
      { text: 'A week begins on Wednesday, because the timetable changes then', bucket: 'Surprises', why: 'Logical for the company only.' },
      { text: 'Green means "sold out"', bucket: 'Surprises', why: 'Green usually says yes, go on.' },
      { text: 'Tapping the logo leads to the first page', bucket: 'Fits', why: 'A habit from thousands of websites.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a mental model?', options: ['A drawing the design team makes at the beginning of a project', 'What a person believes about how something works', 'A 3D picture of a product'], answer: 1, explain: 'It comes from experience, and it\'s often incomplete.' },
    { q: 'The system and the picture in people\'s heads don\'t fit. What\'s best, if it\'s possible?', options: ['Change the system so that it fits', 'Explain the system in the terms and conditions', 'Wait until people have learned it'], answer: 0, explain: 'Then there\'s nothing to explain. If that\'s not possible, say it at the right moment.' },
    { q: '"People spend most of their time with other products." What follows from that?', options: ['Your product should be as different as possible, so that people remember it', 'People don\'t have time for your product', 'They expect yours to work like the ones they know'], answer: 2, explain: 'So be boring where it doesn\'t matter. That\'s a kindness.' },
    { q: 'How do you find out what somebody expects?', options: ['Ask: "Is this logical?"', 'Ask before the tap: "What will happen?"', 'Ask afterwards whether they liked it'], answer: 1, explain: 'Before the tap, you hear the expectation. Afterwards, people explain what they saw.' }
  ],
  project:
  {
    id: 'mental-models-p',
    title: 'Draw the picture in somebody\'s head',
    instructions: `<p>Ask someone to explain how something works that they use every day: the dishwasher program "Eco", the cloud, the queue at the doctor's.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you ask about?', placeholder: '...', rows: 4 }, { label: 'What does the person believe? Write it in their words', placeholder: '"I think that ..."', rows: 4 }, { label: 'How is it really?', placeholder: '...', rows: 4 }, { label: 'Where can the difference lead to a mistake?', placeholder: '...', rows: 4 }, { label: 'Change the system, say it, or show it: what would you do?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t correct the person while they were talking', 'I described a belief, not a lack of knowledge'],
    model: `<p><b>"Eco" on the dishwasher.</b> My aunt: "I think it saves by washing less thoroughly, so I use it for glasses only."</p>
<p><b>Really:</b> it washes longer at a lower temperature. It's just as clean.</p>
<p><b>Mistake:</b> the program that saves most is used least.</p>
<p><b>I'd show it:</b> instead of "Eco" the button says "Normal, takes 3 hours, saves half the energy". And the short one says "Quick, uses more".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

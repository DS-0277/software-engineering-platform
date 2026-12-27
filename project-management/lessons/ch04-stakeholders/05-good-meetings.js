window.LESSONS.push({
  id: 'good-meetings',
  title: 'Meetings worth having',
  summary: 'Purpose, agenda, decisions and actions, and when no meeting is the best meeting.',
  sections: [
    {
      heading: 'The most expensive hour',
      html: `
<p>Eight people in a room for one hour are a working day. Would you sign a bill for that if it said: "We talked about how things are going"?</p>
<p>Before you invite anybody, finish this sentence: <b>"At the end of this meeting we will have ..."</b> A decision. A list of risks. A plan for next week. If you can't finish it, you don't need a meeting. If the end is "...everybody will know that...", a message is enough.</p>
`
    },
    {
      heading: 'What a good one needs',
      html: `
<ul><li><b>A purpose</b> in the invitation, not only a topic. "Kitchen" is a topic. "Decide between two ovens" is a purpose.</li><li><b>The right people</b>, and as few as possible. Who decides, who knows something, who has to do it afterwards? The others get the result.</li><li><b>Material before</b>, if somebody has to think about it.</li><li><b>Somebody who leads</b>, and somebody who writes. Not the same person.</li><li><b>An end on time.</b> Half an hour is often enough. Work fills whatever space you give it.</li></ul>
`
    },
    {
      heading: 'Decisions and actions',
      html: `
<p>What remains of a meeting is what is written down. Three kinds of lines are enough:</p>
<p>> <b>Decided:</b> We buy the smaller oven. (Rosa) > <b>To do:</b> Get a delivery date in writing. Omar, by Wednesday. > <b>Open:</b> Does the terrace need a rail? Tom asks the town, answer by the 20th.</p>
<p>Every "to do" has <b>one</b> name and <b>one</b> date. "Tom and Omar" means that each of them thinks the other one is doing it. Send these lines on the same day. Nobody reads three pages of who said what.</p>
`,
      tip: 'Cancel one regular meeting for two weeks. If nobody complains, it wasn\'t needed.'
    }
  ],
  exercises: [
    {
      id: 'good-meetings-1',
      title: 'A long-winded colleague',
      instructions: `<p>In the meeting, one colleague has been explaining the history of the ventilation for eight minutes. Everybody else has gone quiet. You lead the meeting. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing. That would be rude.', why: 'It is rude to the seven others.' },
      { text: '"Could you keep it short, please?"', why: 'Clear, but it hurts, and the person still doesn\'t know what you need.' },
      { text: '"That\'s important background. For today we need one thing: does it change our decision about the oven?"', why: 'You take the person seriously and bring them back to the purpose.' },
      { text: 'You look at your phone until it is over.', why: 'Then the others do that too.' }
    ],
      answer: 2
    },
    {
      id: 'good-meetings-2',
      title: 'Meeting or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Meeting', 'No meeting'],
      items: [
      { text: 'Choosing between two floor plans, and three people see it differently', bucket: 'Meeting', why: '' },
      { text: 'Finding out together what could go wrong on opening day', bucket: 'Meeting', why: '' },
      { text: 'Two teams have to agree on who does what on Friday', bucket: 'Meeting', why: '' },
      { text: 'Telling everybody that the paint has arrived', bucket: 'No meeting', why: '' },
      { text: 'Reading the status report aloud', bucket: 'No meeting', why: '' },
      { text: 'Asking one person for a phone number', bucket: 'No meeting', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'How do you test whether a meeting is needed?', options: ['Everybody has time', 'You can finish the sentence "At the end we will have ..."', 'It has always taken place', 'The room is free'], answer: 1, explain: 'And if the end is only "people know that ...", write a message.' },
    { q: 'What is wrong with "Tom and Omar take care of it soon"?', options: ['Nothing', 'It needs more detail about how', 'Two names and no date: probably nobody does it', 'Tom shouldn\'t do it'], answer: 2, explain: 'One name, one date.' },
    { q: 'Who should come to a meeting?', options: ['Everybody who might be interested', 'Everybody from the project', 'Those who decide, know something needed, or have to do it afterwards', 'Only managers'], answer: 2, explain: 'The others are happy about the free hour and the result.' }
  ],
  project:
  {
    id: 'good-meetings-p',
    title: 'A better meeting',
    instructions: `<p>Take a real meeting that you know and don't like. School, club, work, family: all of them have one.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is it for today, and how long does it take?', placeholder: '...', rows: 4 }, { label: '2. "At the end we will have ...": finish the sentence, or admit that you can\'t', placeholder: '...', rows: 4 }, { label: '3. What do you change? Purpose, people, length, material, leading', placeholder: '...', rows: 4 }, { label: '4. What should be written down at the end? An example of each kind', placeholder: 'Decided: ... To do: ... Open: ...', rows: 4 }],
    checklist: ['The purpose is a result, not a topic', 'Fewer people or less time than before', 'Every to-do has one name and one date', 'I would dare to suggest it'],
    model: `<p><b>Today:</b> the meeting of the sports club committee, two hours, every month, nine people. Everybody reports what they did.</p>
<p><b>At the end we will have:</b> decided about everything that costs more than $200, and shared out the next event.</p>
<p><b>Change:</b> The reports come in writing three days earlier. Only those who decide come: five people. 45 minutes.</p>
<p><b>Written down:</b> Decided: we buy new nets, $340. To do: Kim orders them by Friday. Open: do we need insurance for the summer party? Lee asks, by the 12th.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

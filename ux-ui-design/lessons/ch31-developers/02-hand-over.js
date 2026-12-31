window.LESSONS.push({
  id: 'hand-over',
  title: 'What to hand over',
  summary: 'Flows, states, words, sizes and behaviour.',
  sections: [
    {
      heading: '"And what if the list is empty?"',
      html: `
<p>Noor hands over the timetable. Beautiful. Eleven minutes later, Theo writes: "What if there are no more sailings today?" Then: "What if the name's longer?" "What happens when I tap on it?" "Is the date in English here too?" By the evening, it's 19 questions.</p>
<p>Every one of them was fair. <b>A picture shows one moment. A developer has to build them all.</b></p>
`
    },
    {
      heading: 'What belongs to a good handover',
      html: `
<ol><li><b>Why:</b> the problem and the goal, in two sentences. With it, developers can decide the rest sensibly.</li><li><b>The flow</b> with all branches, not only the sunny way.</li><li><b>Every screen in every state</b> that's possible.</li><li><b>The words,</b> complete, as text and not as a picture.</li><li><b>Behaviour,</b> in short sentences: "Tapping beside it closes the sheet. The focus goes back to the button."</li><li><b>Sizes:</b> what grows, what stays, what breaks?</li><li><b>Accessibility:</b> order, names, heading levels.</li><li><b>What's still open.</b> Honestly: "Not decided yet: printing."</li><li><b>How we'll know it's good:</b> acceptance criteria.</li></ol>
`
    },
    {
      heading: 'Acceptance criteria',
      html: `
<p>You know them from the user stories in Chapter 6. For a handover, they're worth their weight in gold, because everybody can check them:</p>
<p>> <b>Given</b> there are no more sailings today, <b>when</b> I open the timetable, <b>then</b> I see "No more ferries today. The first one tomorrow: 06:20" and the list for tomorrow.</p>
`
    },
    {
      heading: 'Not a parcel, but a conversation',
      html: `
<p>The best handover lasts 20 minutes, with everybody looking at the same screen. You click through, Theo asks. Then the questions and answers are written into the file, next to the place they concern. A <b>link</b> instead of an exported PDF: a PDF is out of date tomorrow.</p>
<p>In Figma: mark the frames as "Ready for dev" and write annotations on them (Chapter 27).</p>
`,
      tip: 'Look at the questions after every handover: what did Theo ask? Add it to your list. After three projects, the list is exactly right for your team.'
    }
  ],
  exercises: [
    {
      id: 'hand-over-1',
      title: 'Hand over the empty timetable',
      instructions: `<p>It's 18:05. No more ferries today. Write what Theo needs.</p>`,
      kind: 'doc',
      title: 'Handover: timetable, empty', facts: '<b>Now:</b> 18:05, the last ferry left at 17:50. <b>Tomorrow:</b> the first one at 06:20 to Alder, pier 2. <b>Wish:</b> people who are stuck shouldn\'t stand before an empty list. <b>Bea\'s number:</b> 555 0142, until 20:00. <b>Component:</b> Message, kind "info".',
parts: [
  { id: 'why', label: 'Why does this state matter?', hint: 'One sentence.', rows: 2, need: [[{ min: 6 }, 'at least 6 words']] },
  { id: 'given', label: 'Acceptance criterion', hint: 'Given ..., when ..., then ...', rows: 3, need: [[['given'], 'Given'], [['when'], 'when'], [['then'], 'then'], [['06:20', '6:20'], 'the first ferry tomorrow']] },
  { id: 'words', label: 'The exact words on the screen', hint: 'Heading and one sentence.', rows: 2, need: [[['today', 'tomorrow'], 'today or tomorrow'], [{ not: ['no data', 'null', 'empty'] }, 'no technical words']] },
  { id: 'act', label: 'Behaviour', hint: 'What can be tapped, what happens then?', rows: 2, need: [[['tap', 'tapping', 'press', 'opens', 'calls'], 'what happens on tapping']] },
  { id: 'open', label: 'What\'s still open?', hint: 'Honestly.', rows: 2, need: [[{ min: 3 }, 'one open point']] }
],
check: ['Theo could build it without asking.', 'Every word on the screen is written here exactly.'],
      solution: `why: Whoever looks at 18:05 is perhaps stuck in the harbour and needs a way on, not an empty list.
given: Given the last ferry has left, when I open the timetable, then I see the message and below it the sailings of tomorrow, beginning with 06:20.
words: No more ferries today. The first one tomorrow leaves at 06:20 for Alder, pier 2.
act: Tapping on the number calls 555 0142. After 20:00, the number isn't shown.
open: What do we show if no ferry sails tomorrow either because of a storm?`
    },
    {
      id: 'hand-over-2',
      title: 'Theo asks 19 questions in one day',
      instructions: `<p>How do you react?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Turn off the notifications', why: 'Then Theo decides alone.' },
      { text: '"Everything\'s in the design!"', why: 'It isn\'t.' },
      { text: 'Answer them in the file, next to the screen, and add the kinds of question to the list', why: 'Next time, it\'s nine.' }
    ],
      answer: 2
    },
    {
      id: 'hand-over-3',
      title: 'Does it belong in the handover?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: 'The error text if the card is refused', bucket: 'Yes', why: 'Real words.' },
      { text: '"What we haven\'t decided yet"', bucket: 'Yes', why: 'Saves guessing.' },
      { text: 'The eleven variants that were rejected', bucket: 'No', why: 'Confusing. At most a link.' },
      { text: 'What happens at 320 wide', bucket: 'Yes', why: 'Limits.' },
      { text: 'The screen as a photo of the monitor', bucket: 'No', why: 'Nothing in it can be measured.' },
      { text: 'Why the time stands above the price', bucket: 'Yes', why: 'The reason protects it while building.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s most often missing in a handover?', options: ['The logo in all colours', 'The other states: empty, loading, error, very long', 'The names of all the people who took part in the design, with their telephone numbers'], answer: 1, explain: 'A picture shows only one moment.' },
    { q: 'Why does the reason ("Why?") belong in the handover?', options: ['So that developers can decide open details sensibly', 'Because it looks more professional', 'So that somebody can be held responsible if the numbers aren\'t right in the end'], answer: 0, explain: 'You can\'t describe everything beforehand.' },
    { q: 'In which form do you hand over the words?', options: ['As a picture, so that nobody changes them', 'By telephone', 'As text, complete, including the error messages'], answer: 2, explain: 'They have to be copied and translated.' }
  ],
  project:
  {
    id: 'hand-over-p',
    title: 'A complete handover',
    instructions: `<p>Prepare one screen of your project so that somebody else could build it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Why, in two sentences', placeholder: '...', rows: 4 }, { label: 'States: which are there, what do they show?', placeholder: '...', rows: 4 }, { label: 'Three acceptance criteria', placeholder: '...', rows: 4 }, { label: 'Words, behaviour, sizes', placeholder: '...', rows: 4 }, { label: 'What\'s open?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody has read it and asked fewer than five questions'],
    model: `<p><b>Why:</b> Alex should know in five seconds whether a bin has to go out tonight.</p>
<p><b>States:</b> today my turn, today somebody else's, nothing today, done, no connection.</p>
<p><b>Criteria:</b> Given it's Tuesday and my turn, when I open the app, then "Yes, paper" is the largest thing. ...</p>
<p><b>Behaviour:</b> "I've done it" changes to "Thanks" and can be undone for 10 seconds.</p>
<p><b>Open:</b> what happens in the holidays?</p>
<p><b>Questions:</b> two. "Which time zone?" and "Who's Mrs Petrov?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

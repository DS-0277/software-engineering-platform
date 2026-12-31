window.LESSONS.push({
  id: 'case-study',
  title: 'A case study people finish',
  summary: 'Problem, decisions, result, lessons.',
  sections: [
    {
      heading: 'Eleven tabs',
      html: `
<p>Noor's looking for a junior and has eleven portfolios open in tabs. For each of them, there are perhaps two minutes at first. The first one starts with: "Design thinking is an iterative process with five phases ..." Closed. The second one: <i>"54 of 100 people gave up buying a ticket. I found out why."</i> Noor pours another cup of tea and reads on.</p>
`
    },
    {
      heading: 'The structure',
      html: `
<ol><li><b>Title with a result,</b> not with the name of the project.</li><li><b>Short version</b> at the top: problem, my part, result. For those who only have 30 seconds.</li><li><b>The problem:</b> who suffered from it, how do I know?</li><li><b>Two or three decisions.</b> For each: <i>what were the options, what did I choose, why?</i> <b>This is the heart.</b></li><li><b>What went wrong,</b> and what I changed because of it.</li><li><b>Result:</b> numbers, or what I saw in the test. Honestly.</li><li><b>What I'd do differently.</b></li></ol>
<p>About 600 to 900 words. With five to eight pictures, <b>each with a caption that says what you should see in it.</b></p>
`
    },
    {
      heading: 'Without a result?',
      html: `
<p>A project of your own often has no numbers from thousands of people. That's all right. Say what you have: <i>"In the test, 5 of 5 finished, before it was 2 of 5. It has never been live."</i> Whoever knows the business respects that sentence more than an invented "+200%".</p>
`
    },
    {
      heading: 'Say who did what',
      html: `
<p>"We" hides you, "I" hides the others. So: <i>"The interviews were done by Mai and me. The flow is mine. The icons come from a set."</i> And: <i>"Texts drafted with AI, revised by me."</i></p>
`,
      tip: 'Write the short version first and send it to somebody who doesn\'t know the project. Ask only: "What was the problem?" If the answer\'s right, go on writing.'
    }
  ],
  exercises: [
    {
      id: 'case-study-1',
      title: 'The short version',
      instructions: `<p>Write the beginning of the case study about the storm (Chapter 34.2).</p>`,
      kind: 'doc',
      title: 'Case study: the storm day', facts: '<b>Before:</b> 190 calls on a storm day, 80 people on the pier without information. <b>Afterwards:</b> 22 calls. <b>My part:</b> texts, display and phone screen. <b>Others:</b> Theo built it, Sunil decides about the ferries. <b>Decision:</b> say the next step and not only "Cancelled". <b>Mistake:</b> no sign at the bus stop.',
parts: [
  { id: 'title', label: 'Title with the result', hint: 'No "redesign".', rows: 2, need: [[{ number: true }, 'a number'], [{ not: ['redesign', 'case study', 'project'] }, 'not "redesign" or "project"']] },
  { id: 'prob', label: 'The problem, in two sentences', hint: 'Who suffered from it?', rows: 3, need: [[['pier', 'call', 'passenger', 'people', 'Bea'], 'who or where']] },
  { id: 'part', label: 'My part, and that of the others', hint: 'Honestly.', rows: 2, need: [[['I ', 'my '], 'what you did'], [['Theo', 'Sunil'], 'who else was involved']] },
  { id: 'dec', label: 'The most important decision, with "because"', hint: 'What was the alternative?', rows: 3, need: [[['because'], 'because'], [['instead of', 'not only', 'rather than'], 'what you didn\'t do']] },
  { id: 'wrong', label: 'What went wrong?', hint: 'One sentence.', rows: 2, need: [[['bus', 'sign', 'phone'], 'the bus stop']] }
],
check: ['After 30 seconds, somebody knows what it\'s about.', 'Nothing in it is exaggerated.'],
      solution: `title: From 190 calls to 22: how a harbour tells people about a storm
prob: On a storm day, 80 people stood on the pier and didn't know what now. All of them rang Bea.
part: I wrote the texts and designed the display and the phone screen. Theo built it, and Sunil decides whether ferries sail.
dec: Every message names the next step instead of only "Cancelled", because most calls began with "And now?".
wrong: Whoever had no phone found out nothing at the bus stop. A sign's on the list for the next storm.`
    },
    {
      id: 'case-study-2',
      title: 'Does it belong in the case study?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In', 'Out'],
      items: [
      { text: '"I had three ideas. The second one failed in the test, because ..."', bucket: 'In', why: 'Shows thinking.' },
      { text: 'The explanation of what a persona is', bucket: 'Out', why: 'Noor knows.' },
      { text: 'A photo of the table with the notes, with a caption', bucket: 'In', why: 'Evidence of the path.' },
      { text: 'All 47 screens in small', bucket: 'Out', why: 'Nobody can read them.' },
      { text: '"It has never been live"', bucket: 'In', why: 'Honest.' },
      { text: '"Tools: Figma, Slack, Google Docs" as a headline', bucket: 'Out', why: 'Says nothing about you.' }
    ]
    },
    {
      id: 'case-study-3',
      title: 'Your project failed: nobody used it',
      instructions: `<p>Does it belong in your portfolio?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, but say that it was a success', why: 'It\'ll come out at the second question.' },
      { text: 'Never', why: 'You\'d be giving away your most interesting story.' },
      { text: 'Yes, if you show what you learned and what you\'d do now', why: 'That\'s exactly what gets asked in the interview.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s the heart of a case study?', options: ['The final pictures', 'The decisions, with options and reasons', 'A complete description of the method that was used, with all of its phases and their names'], answer: 1, explain: 'Everybody has pictures. Reasons are yours.' },
    { q: 'Your project was never live. What do you write as the result?', options: ['What the test showed, and that it was never live', '"+200% satisfaction"', 'Nothing, and hope that nobody notices that there\'s no result in the whole of the text'], answer: 0, explain: 'Small and true beats large and invented.' },
    { q: 'What does a good caption say?', options: ['"Screen 4"', 'The name of the program and the exact size of the picture in pixels', 'What you should see in the picture'], answer: 2, explain: '"The total is now always visible, because Henrik asked for it."' }
  ],
  project:
  {
    id: 'case-study-p',
    title: 'Your case study',
    instructions: `<p>Write it for your project from Chapter 34.5.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Title with the result', placeholder: '...', rows: 4 }, { label: 'Short version: problem, my part, result', placeholder: '...', rows: 4 }, { label: 'Decision 1: options, choice, reason', placeholder: '...', rows: 4 }, { label: 'Decision 2: options, choice, reason', placeholder: '...', rows: 4 }, { label: 'What went wrong, and what I\'d do differently', placeholder: '...', rows: 4 }, { label: 'The five pictures and their captions', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who doesn\'t know the project was able to tell me the problem'],
    model: `<p><b>Title:</b> "Who's got my drill?" A shelf that asks for things back.</p>
<p><b>Short:</b> six neighbours lend each other tools and didn't dare to ask for them back. I found out in talks that it's about embarrassment, not about lists. After two weeks: 9 of 11 things back on the agreed evening, before that it was about half (told, not counted).</p>
<p><b>Decision 1:</b> remind by the shelf or by the owner? The shelf, because nobody likes to be the one who nags.</p>
<p><b>Wrong:</b> showed the paper version far too late.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

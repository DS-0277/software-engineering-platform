window.LESSONS.push({
  id: 'defect-management',
  title: 'Defect management',
  summary: 'Reports, severity, priority, causes, closing and trends.',
  sections: [
    {
      heading: 'A report that gets repaired',
      html: `
<p>"The booking doesn't work!!!" Nobody can do anything with that. A good bug report has six parts:</p>
<p>> <b>Double tap on "Book" makes two bookings</b> > 1. <b>Steps:</b> sign in as <code>test-karim</code>, choose Tuesday 9:20, tap "Book" twice quickly > 2. <b>Expected:</b> one booking > 3. <b>What happens:</b> two bookings, $50 taken > 4. <b>Where:</b> phone app 1.0.3, Android 14, test system. Every time. > 5. <b>Evidence:</b> video, booking numbers 812 and 813 > 6. <b>Severity:</b> 1 (customers lose money)</p>
`
    },
    {
      heading: 'Severity isn\'t priority',
      html: `
<ul><li><b>Severity:</b> how bad is it, technically and for those affected? (Elif says)</li><li><b>Priority:</b> how soon do we repair it? (Noor says)</li></ul>
<p>Usually they go together. But not always: "Fern & Feild" on the start page is harmless technically (severity 4), and before the fair it goes to the very top (priority 1). And a crash that only happens on 29 February (severity 2) can wait until autumn.</p>
`
    },
    {
      heading: 'The life of a bug',
      html: `
<p>New, confirmed, being repaired, repaired, <b>checked by somebody else</b>, closed. Or: duplicate, not a fault, can't be repeated, won't be repaired (with a reason!).</p>
<p>"Won't be repaired" is an honest answer. A list with 800 open bugs that nobody will ever touch isn't.</p>
`
    },
    {
      heading: 'Where does it come from?',
      html: `
<p>For the serious ones, ask <b>why</b> several times (root cause analysis):</p>
<p>Two bookings. Why? The button could be pressed twice. Why? Nobody had thought of it. Why? "Twice" isn't in our list of questions for reviews. <b>There's</b> the place where one change prevents ten bugs.</p>
<p>And look at the trend: do more bugs come in than go out? From which area? In which phase could they have been found?</p>
`,
      tip: 'Before you write a report: try to repeat it three times, and look for whether it\'s already there. Two minutes that everybody will thank you for.'
    }
  ],
  exercises: [
    {
      id: 'defect-management-1',
      title: 'Severity or priority?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Severity', 'Priority'],
      items: [
      { text: 'Data are lost', bucket: 'Severity', why: 'A property of the fault.' },
      { text: '"Please before Saturday"', bucket: 'Priority', why: 'A decision.' },
      { text: 'Only the colour is wrong', bucket: 'Severity', why: 'How bad?' },
      { text: '"It can wait until autumn"', bucket: 'Priority', why: 'How soon?' },
      { text: 'There\'s a way around it', bucket: 'Severity', why: 'Makes it less bad.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the difference between severity and priority?', options: ['There isn\'t one', 'Severity: how bad is it? Priority: how soon will it be repaired?', 'Severity is decided by the client'], answer: 1, explain: 'A spelling mistake can be harmless and still urgent.' },
    { q: 'Which part of a bug report is the most important for repairing it?', options: ['Three exclamation marks', 'The name of the person to blame', 'Steps with which others can repeat it'], answer: 2, explain: 'What can be repeated can be repaired.' },
    { q: 'What is root cause analysis for?', options: ['Finding the place where one change prevents many further bugs', 'Finding out who it was', 'Making the report longer'], answer: 0, explain: 'It\'s about the cause, not about blame.' }
  ],
  project:
  {
    id: 'defect-management-p',
    title: 'A real report',
    instructions: `<p>Find a real fault in an app or web page and write a report.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Title: what happens, where', placeholder: '...', rows: 4 }, { label: '2. Steps, so that a stranger can repeat it', placeholder: '...', rows: 4 }, { label: '3. Expected and what happens instead', placeholder: '...', rows: 4 }, { label: '4. Where, how often, evidence', placeholder: '...', rows: 4 }, { label: '5. Severity, and which priority you\'d suggest. Ask "why?" three times', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve repeated it three times', 'No personal data in the pictures', 'The title alone says what it\'s about'],
    model: `<p><b>Bus app: the times of yesterday without internet, without a hint</b></p>
<p><b>Steps:</b> open the app at home. Flight mode. Change the date to Sunday.</p>
<p><b>Expected:</b> Sunday times, or "No connection". <b>Instead:</b> weekday times.</p>
<p><b>Where:</b> version 4.2, Android 15, every time. Picture attached.</p>
<p><b>Severity</b> 2: people miss their bus. <b>Priority:</b> soon.</p>
<p><b>Why?</b> It shows old data. Why? Nobody marks their age. Why? "Without internet" was never a requirement.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

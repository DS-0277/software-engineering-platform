window.LESSONS.push({
  id: 'banks-and-state',
  title: 'Banks and public services',
  summary: 'Audits, rules for buying, and programs that live for forty years.',
  sections: [
    {
      heading: 'Not slow, but for a reason',
      html: `
<p>"Why does it take the bank three months to change a line?" Because this line moves money for four million people. Because somebody has to be able to prove in five years who allowed it. And because the program behind it was written in 1987 and has run every night since.</p>
<p>What's different:</p>
<ul><li><b>Four-eyes principle:</b> whoever writes something mustn't bring it live. Two people, and it's recorded</li><li><b>Audits:</b> inside and outside. Every access and every change has a trace</li><li><b>Rules of the sector:</b> in the EU, for example, <b>DORA</b> has applied to banks since January 2025. Not the research team this time, but the <i>Digital Operational Resilience Act</i>: tests, reporting incidents, keeping an eye on suppliers</li><li><b>A core that's old:</b> often COBOL on a mainframe. New things are built around it</li><li><b>Long lives:</b> 20 to 40 years. The stack has to be alive for that long, and so do people who know it</li></ul>
`
    },
    {
      heading: 'Public services: buying is a project of its own',
      html: `
<p>A town may not simply call Little Oak. Above a certain amount, there has to be a <b>tender</b>: the requirements are published, everybody may apply, and the decision follows points that were known beforehand. That's fair, and it has consequences:</p>
<ul><li>What's forgotten in the requirements is missing, or gets expensive</li><li>The lowest price often counts a lot. A good tender also weighs quality, accessibility and the way out</li><li><b>Everybody</b> has to be able to use it: accessibility is a law here, in many languages, also without a smartphone</li><li>In more and more countries: <b>public money, public code</b>. The source code belongs to everybody</li></ul>
<p>If you'd like to work for a town: small lots, a first version to try out, and a clause for changes. Chapter 7 helps here.</p>
`,
      tip: 'Automate the evidence. If the pipeline writes down who made a change, who reviewed it, which tests ran and who released it, an audit is an export instead of three weeks of searching. Many auditors are delighted.'
    }
  ],
  exercises: [
    {
      id: 'banks-and-state-1',
      title: 'The bank wants to go from 4 to 12 releases a year',
      instructions: `<p>The auditor frowns: "More often means more risk."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The auditor\'s right, leave it at four', why: '200 changes at once are the greater risk.' },
      { text: 'Show it: smaller parcels, each with a record by machine, a way back that\'s been practised, first at one branch', why: 'More often <i>and</i> easier to prove. Auditors don\'t like surprises, and small ones surprise less.' },
      { text: 'Just do it and don\'t tell them', why: 'The next audit will be a long one.' },
      { text: 'Employ a new auditor', why: 'They\'d ask the same thing.' }
    ],
      answer: 1
    },
    {
      id: 'banks-and-state-2',
      title: 'Startup, bank or both?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bank', 'Startup', 'Both'],
      items: [
      { text: 'The developer can\'t bring their own change live', bucket: 'Bank', why: 'Four eyes, recorded' },
      { text: 'The database is swapped within an afternoon', bucket: 'Startup', why: 'Three customers, all of them friends' },
      { text: 'Two people look at each change', bucket: 'Both', why: 'Good everywhere' },
      { text: 'Data from 2011 have to be readable', bucket: 'Bank', why: 'Law' },
      { text: 'The way back is practised', bucket: 'Both', why: 'Nobody likes to be down' },
      { text: 'Half of the functions are thrown away after a month', bucket: 'Startup', why: 'They\'re still looking for what\'s needed' }
    ]
    }
  ],
  quiz: [
    { q: 'What does the four-eyes principle mean?', options: ['Everybody needs glasses', 'Whoever makes a change doesn\'t bring it live alone', 'Two screens for each person'], answer: 1, explain: 'Protects against mistakes and temptation.' },
    { q: 'What must a tender from a town make sure of?', options: ['That everybody can apply, and that the decision follows points known beforehand', 'That the mayor\'s cousin wins', 'That it goes quickly'], answer: 0, explain: 'That\'s why good requirements are worth so much here.' },
    { q: 'How do small releases and audits go together?', options: ['Not at all', 'Only at night', 'Very well, if the machine records who, what, when and which tests'], answer: 2, explain: 'Small parcels are easier to prove than large ones.' }
  ],
  project:
  {
    id: 'banks-and-state-p',
    title: 'In the auditor\'s chair',
    instructions: `<p>Imagine somebody's checking your product. Answer their questions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who may change something live? Who did it last?', placeholder: '...', rows: 4 }, { label: '2. How do you prove that this change was reviewed?', placeholder: '...', rows: 4 }, { label: '3. Who has access to which data, and why?', placeholder: '...', rows: 4 }, { label: '4. What if your most important supplier goes bankrupt?', placeholder: '...', rows: 4 }, { label: '5. Which question couldn\'t you answer?', placeholder: '...', rows: 4 }],
    checklist: ['The answers come from records, not from memory', 'I\'ve found one access that nobody needs any more', 'The gap has a date'],
    model: `<p><b>Live:</b> only me. Last Monday, it's in Git.</p>
<p><b>Reviewed:</b> not at all, so far. From now on, Karl looks at everything to do with members.</p>
<p><b>Access:</b> Ana, Tom, me. And, as it turned out, the intern from last summer.</p>
<p><b>Supplier:</b> none, except for me. If I go bankrupt ...</p>
<p><b>Not able to answer:</b> who deleted the loan from March.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

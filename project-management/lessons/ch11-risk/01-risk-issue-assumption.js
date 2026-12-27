window.LESSONS.push({
  id: 'risk-issue-assumption',
  title: 'Risk, issue or assumption',
  summary: 'The difference, and why it matters.',
  sections: [
    {
      heading: 'Three kinds of worry',
      html: `
<p>In every project there's a long list of worries. "The oven comes too late." "The painter is ill." "The town will agree." If all of these land in one pot, nobody knows what to do. They're three quite different things:</p>
<ul><li>A <b>risk</b> may happen. It hasn't yet. You can still <b>prepare</b>.</li><li>An <b>issue</b> (a problem) has happened. You have to <b>solve</b> it, today.</li><li>An <b>assumption</b> is something you believe although nobody has checked it. You have to <b>check</b> it.</li></ul>
<p>"The painter could fall ill in April" is a risk. "The painter is ill" is an issue. "The painter is free in April" is an assumption, until he has said so.</p>
`
    },
    {
      heading: 'They turn into each other',
      html: `
<p>An assumption that turns out to be wrong becomes an issue. A risk that comes true becomes an issue. An issue that is solved badly brings new risks.</p>
<p>That's why many projects keep the list <b>RAID</b>: <b>R</b>isks, <b>A</b>ssumptions, <b>I</b>ssues, <b>D</b>ependencies (what we need from others). Four short columns on one page, gone through once a week.</p>
`
    },
    {
      heading: 'The most dangerous of the three',
      html: `
<p>People talk about issues all by themselves. Risks need a question. But assumptions are <b>invisible</b>, because nobody notices that they're assuming something. "The van fits through the gate, of course." "Everybody has a smartphone."</p>
<p>You find them with one question on every sentence in your plan: <b>"How do we know that?"</b> If the answer is "Well, it's obvious", you've found one.</p>
`,
      tip: 'Listen for the words "surely", "of course", "as always" and "normally". Behind each of them there\'s an assumption.'
    }
  ],
  exercises: [
    {
      id: 'risk-issue-assumption-1',
      title: 'What do you do with it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Prepare (risk)', 'Solve (issue)', 'Check (assumption)'],
      items: [
      { text: 'It could rain in the week of the roof', bucket: 'Prepare (risk)', why: '' },
      { text: 'Mina may get another project in March', bucket: 'Prepare (risk)', why: '' },
      { text: 'The windows are 4 cm too wide', bucket: 'Solve (issue)', why: '' },
      { text: 'Tom has broken his arm', bucket: 'Solve (issue)', why: '' },
      { text: 'The old water pipe is wide enough, of course', bucket: 'Check (assumption)', why: '' },
      { text: 'The guests will surely pay by card', bucket: 'Check (assumption)', why: '' }
    ]
    },
    {
      id: 'risk-issue-assumption-2',
      title: '"Of course it fits"',
      instructions: `<p>Omar: "The oven is delivered on Tuesday. Of course it fits through the door." The door is 90 cm wide. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Trust him, he has ordered it.', why: 'He has said "of course".' },
      { text: 'Ask for the width of the oven with its packaging, now, on the phone.', why: '92 cm. Good that it\'s Thursday and not Tuesday.' },
      { text: 'Put it on the risk list: "Oven may not fit".', why: 'You don\'t need to live with a risk that you can check in two minutes.' },
      { text: 'Order a wider door as a precaution.', why: 'Measure first.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the difference between a risk and an issue?', options: ['A risk is worse', 'A risk may happen, an issue has happened', 'An issue concerns people, a risk concerns money', 'None'], answer: 1, explain: 'You prepare for one, and you solve the other.' },
    { q: 'What do you do with an assumption?', options: ['Put it in the contract', 'Wait', 'Check it, or treat it as a risk', 'Cross it out'], answer: 2, explain: '"How do we know that?"' },
    { q: 'What does RAID stand for?', options: ['Report, Action, Idea, Date', 'Risks, Assumptions, Issues, Dependencies', 'Rules, Agreements, Invoices, Documents', 'Reserve, Approval, Insurance, Delay'], answer: 1, explain: 'Four short columns on one page.' }
  ],
  project:
  {
    id: 'risk-issue-assumption-p',
    title: 'Your RAID page',
    instructions: `<p>For a project of yours:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Risks: three things that may happen', placeholder: '...', rows: 4 }, { label: '2. Assumptions: three things you believe without having checked', placeholder: '...', rows: 4 }, { label: '3. Issues: what has already happened and needs a solution', placeholder: '...', rows: 4 }, { label: '4. Dependencies: what do you need from others, and until when?', placeholder: '...', rows: 4 }],
    checklist: ['No risk has already happened', 'Each assumption has a way to check it', 'Each issue has a name and a date', 'I asked "How do we know that?" at least five times'],
    model: `<p><b>Moving flat. Risks:</b> rain on the day; a helper cancels; the cat runs away.</p>
<p><b>Assumptions:</b> The sofa goes round the corner on the second floor (measure on Sunday). The van may stop in front of the house (call the town). The landlord takes over the lamps (ask him).</p>
<p><b>Issues:</b> The new boiler doesn't work. Me, until Friday.</p>
<p><b>Dependencies:</b> Keys from the landlord by the 28th. Internet from the 3rd, takes five weeks!</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

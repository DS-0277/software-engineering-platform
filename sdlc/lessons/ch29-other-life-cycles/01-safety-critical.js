window.LESSONS.push({
  id: 'safety-critical',
  title: 'Medical and other safety-critical software',
  summary: 'When a mistake can hurt somebody, you have to be able to prove what you\'ve done.',
  sections: [
    {
      heading: '"Works" isn\'t enough',
      html: `
<p>At a company two streets away, six people are writing software for an <b>infusion pump</b>. It gives a patient medicine through the night, 2.5 millilitres an hour. If it gives 25, nobody can press "Undo".</p>
<p>There, the question isn't only "Does it work?", but "<b>Can you prove it?</b>" To an inspector, in seven years, for a version that nobody has installed on their computer any more.</p>
<p>The most important tool is a boring one: <b>traceability</b>. Every requirement leads to a design, code and at least one test. Every <i>risk</i> leads to a requirement that reduces it. And the other way round: every piece of code has a reason.</p>
`
    },
    {
      heading: 'What\'s different in the six phases',
      html: `
<ul><li><b>Analysis:</b> risks are analysed (ISO 14971), not just wishes</li><li><b>Design:</b> the software is put into a <b>class</b> (IEC 62304: A no injury possible, B, C serious injury or death). The higher it is, the more proof</li><li><b>Implementation:</b> often a limited, strict part of a language (for example MISRA C), and tools that have been checked themselves</li><li><b>Testing:</b> independent of the developers, with reports</li><li><b>Deployment:</b> an authority or a testing body has to agree. In Europe the MDR, in the USA the FDA</li><li><b>Maintenance:</b> watching is a duty, and every change is assessed anew</li></ul>
<p>Other fields have their own names for the same idea: <b>DO-178C</b> in aircraft, <b>ISO 26262</b> in cars, <b>EN 50716</b> on railways, <b>IEC 61508</b> in general.</p>
<p><b>Is that agile?</b> Yes, it can be: short rounds, but with the evidence growing along with each round, instead of being written at the end.</p>
`,
      tip: 'Borrow a small piece of it: for the three most dangerous rules in your product, write a line each: risk, rule, test. That takes ten minutes and is worth it even for a plant clinic.'
    }
  ],
  exercises: [
    {
      id: 'safety-critical-1',
      title: 'Which class does it feel like?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Can hurt somebody', 'Can\'t hurt anybody'],
      items: [
      { text: 'Works out the dose from the weight', bucket: 'Can hurt somebody', why: 'A misplaced decimal point is enough' },
      { text: 'Shows the opening times of the hospital\'s cafeteria', bucket: 'Can\'t hurt anybody', why: 'Annoying at most' },
      { text: 'Decides when an alarm is sounded', bucket: 'Can hurt somebody', why: 'Silence is dangerous here' },
      { text: 'Prints invoices', bucket: 'Can\'t hurt anybody', why: 'Hurts the wallet, but nobody\'s body' },
      { text: 'Shows the doctor the wrong patient\'s X-ray', bucket: 'Can hurt somebody', why: 'The decision follows the picture' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s traceability?', options: ['Every risk, requirement, piece of code and test is connected, in both directions', 'A GPS in the program', 'A list of all employees'], answer: 0, explain: 'So you can prove it, even in seven years.' },
    { q: 'A test was done, but there\'s no report. What does it count for?', options: ['As much as with a report', 'For nothing, as proof', 'For half'], answer: 1, explain: 'What isn\'t written down hasn\'t been done.' },
    { q: 'Can you work agilely in this field?', options: ['No, it\'s forbidden', 'Yes, if you leave out the documents', 'Yes, if the evidence grows along with each round'], answer: 2, explain: 'Short rounds and proof don\'t exclude each other.' }
  ],
  project:
  {
    id: 'safety-critical-p',
    title: 'Three lines of evidence',
    instructions: `<p>For your product, make the chain for the three worst things.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Risk, rule, test: number one', placeholder: '...', rows: 4 }, { label: '2. Number two', placeholder: '...', rows: 4 }, { label: '3. Number three', placeholder: '...', rows: 4 }, { label: '4. Where\'s a link missing?', placeholder: '...', rows: 4 }, { label: '5. Which code have you got that has no reason at all?', placeholder: '...', rows: 4 }],
    checklist: ['Each chain is complete, or the gap has been marked', 'Each test has a date and a result', 'Somebody else could follow it'],
    model: `<ol><li>Defective ladder is lent out. Rule: a red tag blocks lending. Test: <code>test_red_tag</code>, 3 May, green.</li><li>A child borrows a chainsaw. Rule: chainsaw only for adults with a course. Test: <b>missing!</b></li><li>List of members becomes public. Rule: only with a password. Test: tried by hand, 1 April.</li></ol>
<p><b>Gap:</b> number 2. Tonight.</p>
<p><b>Without a reason:</b> a function "export as fax". Deleted.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

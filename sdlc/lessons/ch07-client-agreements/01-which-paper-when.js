window.LESSONS.push({
  id: 'which-paper-when',
  title: 'Which paper, and when',
  summary: 'The whole set in order, from the first call to the final handover.',
  sections: [
    {
      heading: 'Why paper at all?',
      html: `
<p>You like Rosa, and Rosa likes you. Why write anything down? Because in seven months nobody remembers what was said in January. A good agreement isn't a sign of mistrust. It's a <b>shared memory</b> for the day on which two people remember different things.</p>
<p><b>Important:</b> this chapter teaches you what such papers are for and what belongs in them. It isn't legal advice. Laws differ from country to country. For a real contract, ask a lawyer where you live.</p>
`
    },
    {
      heading: 'The usual order',
      html: `
<div class="tbl"><table><tr><th>When</th><th>Paper</th><th>What it settles</th></tr><tr><td>Before you see secrets</td><td>Confidentiality agreement (NDA)</td><td>What stays between us</td></tr><tr><td>After the first talks</td><td>Proposal</td><td>What we suggest, and why us</td></tr><tr><td>With it or after it</td><td>Fee proposal</td><td>What it costs, and when it's paid</td></tr><tr><td>Before work begins</td><td>Master agreement and statement of work</td><td>The rules, and this project</td></tr><tr><td>Before personal data</td><td>Data processing agreement (DPA)</td><td>Who may do what with it</td></tr><tr><td>On the way</td><td>Change orders</td><td>What's different, and what it costs</td></tr><tr><td>At the end</td><td>Acceptance</td><td>"Yes, that's it"</td></tr><tr><td>Afterwards</td><td>Support agreement with service levels (SLA)</td><td>Who helps, and how fast</td></tr></table></div>
<p>Small jobs need fewer papers. One clear letter of two pages can hold most of it. What counts isn't the number but that <b>the questions are answered</b>.</p>
`
    },
    {
      heading: 'Which papers inside the team?',
      html: `
<p>The studio has agreements of its own: who decides, how you work together, what people sign when they begin. That's Chapter 8.</p>
`,
      tip: 'Send a short email after every important talk: "This is how I understood it: ... Is that right?" It\'s the smallest agreement in the world, and it has ended many quarrels before they began.'
    }
  ],
  exercises: [
    {
      id: 'which-paper-when-1',
      title: 'From the first call to the end',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Rosa calls and tells what it\'s about', 'Both sign an NDA, because Rosa shows figures', 'The studio sends a proposal with a fee', 'Both sign the contract with the statement of work', 'The work begins', 'Rosa tries it and accepts it', 'The support agreement begins']
    },
    {
      id: 'which-paper-when-2',
      title: 'Which paper answers it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['NDA', 'Statement of work', 'Fee proposal', 'Support agreement', 'Change order', 'Data agreement'],
      items: [
      { text: 'May we tell others what Rosa\'s shops earn?', bucket: 'NDA', why: 'What\'s secret.' },
      { text: 'Is the phone app part of it?', bucket: 'Statement of work', why: 'The details of this project.' },
      { text: 'When is the first third paid?', bucket: 'Fee proposal', why: 'Money and dates.' },
      { text: 'How fast does somebody answer on Saturday?', bucket: 'Support agreement', why: 'After the launch.' },
      { text: 'The desk program should now also print invoices', bucket: 'Change order', why: 'Something new.' },
      { text: 'May the studio look at real photos for testing?', bucket: 'Data agreement', why: 'Personal data.' }
    ]
    },
    {
      id: 'which-paper-when-3',
      title: '"Can you start tomorrow?"',
      instructions: `<p>A new client is in a hurry: "Just begin, we'll do the paper later." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Begin and secretly count the hours', why: 'That\'s how quarrels begin.' },
      { text: 'Begin. Trust is important.', why: 'And if you mean different things by "it"?' },
      { text: 'Refuse until a contract of 30 pages is ready', why: 'Then somebody else begins tomorrow.' },
      { text: 'Send one page today: what we do in the first two weeks, what it costs, who owns the result. Begin when the "yes" is there.', why: 'Small, clear and quick.' }
    ],
      answer: 3,
      explain: 'A small paper for a small beginning. The large one can grow meanwhile.'
    }
  ],
  quiz: [
    { q: 'What is a good agreement mainly?', options: ['A weapon for a quarrel', 'A shared memory of what both have promised', 'A sign of mistrust'], answer: 1, explain: 'It helps most when nobody needs a court.' },
    { q: 'When should an NDA be signed?', options: ['After the launch', 'Before secrets are shown', 'Never'], answer: 1, explain: 'Afterwards it\'s too late.' },
    { q: 'What do you do with a client who wants to begin tomorrow?', options: ['A short written agreement for the first step', 'Begin without anything', 'Send them away'], answer: 0, explain: 'One page today beats thirty pages in March.' }
  ],
  project:
  {
    id: 'which-paper-when-p',
    title: 'Your paper trail',
    instructions: `<p>Plan the papers for Plant Clinic, or for a job that you know.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which papers do you need, in which order?', placeholder: '...', rows: 4 }, { label: '2. Which one do you leave out, and why is that all right?', placeholder: '...', rows: 4 }, { label: '3. Which question would lead to a quarrel if nobody wrote it down?', placeholder: '...', rows: 4 }, { label: '4. What would you give to a lawyer to read?', placeholder: '...', rows: 4 }],
    checklist: ['Every paper answers a question', 'I left at least one out', 'The end is part of it too'],
    model: `<p><b>Needed:</b> NDA (Rosa shows sales figures), proposal with fee, contract with statement of work, data agreement, acceptance, support.</p>
<p><b>Left out:</b> a separate master agreement. It's the first job, and one contract is enough. If a second one follows, we'll split it.</p>
<p><b>The quarrel:</b> "Is the iPhone app included?" It has to be answered in the statement of work.</p>
<p><b>For the lawyer:</b> the contract and the data agreement. Not the proposal.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

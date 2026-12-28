window.LESSONS.push({
  id: 'ai-team-rules',
  title: 'Team rules',
  summary: 'Private data, licences, agreements with clients, costs and records.',
  sections: [
    {
      heading: 'Without rules, everybody has their own',
      html: `
<p>Jonas uses three tools, one of them with his private account. Priya uses none, because she isn't sure whether she's allowed to. Hana has pasted a customer's email into a free service, to answer more politely. Nobody wanted anything bad. Nobody had said anything.</p>
<p>One page is enough. What has to be on it:</p>
<ul><li><b>Which tools</b>, with which accounts. Business accounts often promise that your data aren't used for training. Private ones often don't</li><li><b>What mustn't go in:</b> customer data, keys, contracts, foreign code</li><li><b>What the client agreed to.</b> It's in the contract with Fern & Field (Lesson 7.6)</li><li><b>Licences:</b> a tool may repeat long pieces of foreign code. Switch on the filter if there is one, and look at large pieces</li><li><b>Who checks</b>, and what's never done without a person</li><li><b>Costs:</b> a limit per month. Agents can use up a lot in one night</li><li><b>Records:</b> note in the pull request if an agent wrote larger parts</li></ul>
`
    },
    {
      heading: 'What the law says',
      html: `
<p>Laws are being made at the moment, and differ from country to country. In the EU, the <b>AI Act</b> applies step by step. Checked in December 2026:</p>
<ul><li>Certain uses have been forbidden since February 2025</li><li>Since August 2026, <b>transparency</b> has applied: people have to be told when they're talking to a machine, unless it's obvious</li><li>The strict rules for <b>high-risk</b> uses (for example in hiring or schools) were moved to <b>December 2027</b>, for AI inside products to August 2028</li></ul>
<p>If Plant Clinic gets a helper for photos one day: say so on the page, let a person decide, and have it checked by a lawyer. This isn't legal advice.</p>
`,
      tip: 'Put the sentence "Nobody gets into trouble for telling" at the very top, not at the bottom. A wrong paste that you hear about within ten minutes is a small thing. One that you hear about in March isn\'t.'
    }
  ],
  exercises: [
    {
      id: 'ai-team-rules-1',
      title: 'May this go in?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: 'An invented email from an invented customer', bucket: 'Yes', why: 'That\'s what test data are for' },
      { text: 'Mrs. Yilmaz\'s email, "just to find a politer answer"', bucket: 'No', why: 'Her name, her words, her fern' },
      { text: 'Your own function that calculates opening times, with the business account', bucket: 'Yes', why: 'Fern & Field have agreed' },
      { text: 'The file with the settings, because something doesn\'t work', bucket: 'No', why: 'There are keys in there' },
      { text: 'The contract with a freelancer, for a summary in a free service', bucket: 'No', why: 'Confidential' },
      { text: '"What does this error message mean?", without names and addresses', bucket: 'Yes', why: 'Take a look at it before you paste it' }
    ]
    }
  ],
  quiz: [
    { q: 'What never belongs in a free AI service?', options: ['Questions about grammar', 'Customer data, keys, confidential contracts', 'Invented names'], answer: 1, explain: 'You don\'t know where it\'ll turn up again.' },
    { q: 'Why does the client have to know about it?', options: ['Out of politeness only', 'They don\'t have to', 'It\'s their data and their code, and it\'s often in the contract'], answer: 2, explain: 'Ask before, not after.' },
    { q: 'What does the EU\'s AI Act demand since August 2026 for chatbots?', options: ['People have to be told that they\'re talking to a machine', 'They\'re forbidden', 'They have to be polite'], answer: 0, explain: 'Unless it\'s obvious anyway.' }
  ],
  project:
  {
    id: 'ai-team-rules-p',
    title: 'Your own page',
    instructions: `<p>Write AI rules for your team, your course, or just for yourself.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What for, with which tools and accounts?', placeholder: '...', rows: 4 }, { label: '2. What never goes in?', placeholder: '...', rows: 4 }, { label: '3. What always stays with a person?', placeholder: '...', rows: 4 }, { label: '4. What do others get to know about it?', placeholder: '...', rows: 4 }, { label: '5. Costs, and when do you look at the page again?', placeholder: '...', rows: 4 }],
    checklist: ['One page', 'Somebody without technical knowledge understands it', 'It says what to do after a mistake'],
    model: `<p><b>For:</b> test data, explaining old code, drafts for the sign on the door. A chat with my own account, training switched off.</p>
<p><b>Never:</b> the list of members. Not even "just the first names".</p>
<p><b>Person:</b> Ana decides on rules for lending. Tom reads each sign before it's hung up.</p>
<p><b>Others:</b> it's in the README.</p>
<p><b>Costs:</b> $20 a month, mine. Look at it again: 1 January.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

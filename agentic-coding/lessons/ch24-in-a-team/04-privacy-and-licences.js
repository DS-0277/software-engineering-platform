window.LESSONS.push({
  id: 'privacy-and-licences',
  title: 'Privacy, licences and policy',
  summary: 'What may be sent where.',
  sections: [
    {
      heading: 'What leaves the house',
      html: `
<p>Everything an agent reads travels to the provider of the model: files, logs, output from the terminal. That's not a scandal, that's how it works. But you have to know <b>what</b> you send <b>where</b>, and <b>under which contract</b>.</p>
<ul><li><b>Private plans</b> often allow your texts to be used for training, sometimes by default. GitHub, for example, has done that for the small Copilot plans since April 2026, until you object. <b>Look at the setting, today.</b></li><li><b>Business plans</b> as a rule rule it out by contract. That's the main reason why companies don't let anyone work with private accounts</li><li><b>How long is it stored?</b> Days, months, not at all? It's in the contract</li><li><b>Data of real people:</b> never into a session without a reason. For tests: made-up data (Lesson 12.7). In Europe, the GDPR also requires a contract with the provider</li></ul>
<p>(This is an overview, not legal advice.)</p>
`
    },
    {
      heading: 'Whose code is it?',
      html: `
<p>Three different questions, which often get mixed up:</p>
<ol><li><b>May I use it?</b> As a rule yes: the big providers leave you the rights to the output in their terms</li><li><b>Is it protected?</b> In the USA, copyright only protects what <b>people</b> have created. For pictures made entirely by machine, that's been decided. How much human direction is enough for code is open. For your own products, that's seldom a problem, but worth knowing if somebody wants to buy the company</li><li><b>Does it belong to somebody else?</b> Rarely, a model reproduces a longer passage from open source nearly word for word. With a strict licence (GPL), that might have consequences. So: switch on the filter for public code if there is one, be careful with long, strangely familiar passages, and check licences of new packages in the pipeline</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'privacy-and-licences-1',
      title: 'The policy on one page',
      instructions: `<p>Nobody reads a policy with 14 pages. Write one that Ana, Bo and Cleo will know by heart.</p>`,
      kind: 'doc',
      title: 'docs/ai-policy.md',
facts: '<b>Agreed on</b><ul><li>The team has a business plan. No training, storage 30 days</li><li>Two people already have a private account</li><li>The database has names and phone numbers of 900 customers</li><li>The two markets have a contract: data only with their consent</li><li>If something goes wrong: tell you, immediately, without blame</li></ul>',
parts: [
  { id: 'tools', label: 'Which tools and accounts', rows: 2, need: [[['business', 'team plan', 'team account'], 'With which contract'], [['private', 'personal'], 'What about private accounts?']] },
  { id: 'never', label: 'Never into a session', rows: 2, need: [[['customer', 'phone', 'names'], 'Data of people'], [['key', 'password', 'secret'], 'Keys']] },
  { id: 'instead', label: 'Instead', rows: 1, need: [[['made-up', 'invented', 'seed', 'test data', 'fake'], 'A way that works']] },
  { id: 'resp', label: 'Responsibility', rows: 2, need: [[['read', 'explain', 'review'], 'What applies to every line'], [['licen'], 'New packages and licences']] },
  { id: 'oops', label: 'If something went wrong', rows: 2, need: [[['tell', 'say', 'report'], 'Whom and how'], [['blame', 'nobody gets', 'no trouble', 'straight away', 'immediately'], 'So that people really do it']] }],
      solution: `tools: Only the business account of the team. Private accounts are not used for Market Day.
never: Names, phone numbers and orders of customers. Keys and passwords.
instead: Made-up data from npm run seed. It has the same shape.
resp: We only send what we've read and can explain. New packages need a check of the licence.
oops: Tell me straight away, day or night. There's no blame. Changing a key takes two minutes.`
    }
  ],
  quiz: [
    { q: 'What\'s the most important difference between private and business plans?', options: ['The business plans have better models, more colours and a person you can ring up at any time', 'What may be done with your data is in the contract, training is usually ruled out', 'The speed'], answer: 1, explain: 'So look at the setting and the contract.' },
    { q: 'You need real-looking data for a test. What do you do?', options: ['Copy the customer table into the chat', 'Only copy half of it', 'Have made-up data generated, in the same shape'], answer: 2, explain: 'No reason to send 900 people along.' },
    { q: 'What applies to code that was written entirely by a machine, in the USA?', options: ['Copyright protects human work. The line is still open', 'It belongs to the maker of the model, and you have to pay a fee when you sell the product', 'It\'s always GPL'], answer: 0, explain: 'Decided for pictures, open for code. And not legal advice.' }
  ],
  project:
  {
    id: 'privacy-and-licences-p',
    title: 'Your own rules',
    instructions: `<p>Look into your settings and write one page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which plan do you use, and what does it say about training? Since when?', placeholder: '...', rows: 4 }, { label: '2. How long are your sessions stored?', placeholder: '...', rows: 4 }, { label: '3. What must never go in?', placeholder: '...', rows: 4 }, { label: '4. What do you use instead?', placeholder: '...', rows: 4 }, { label: '5. Which licences do your packages have? (Ask the agent, check three)', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really opened the setting', 'The page has less than 200 words'],
    model: `<p><b>Plan:</b> Pro. Training was switched on! Switched off on 12 November.</p>
<p><b>Stored:</b> 30 days, in accordance with the settings page.</p>
<p><b>Never:</b> the members' list of the choir.</p>
<p><b>Instead:</b> 20 invented singers. One is called Zero Null, because of the edges.</p>
<p><b>Licences:</b> 61 packages, 58 MIT, 3 looked up individually.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

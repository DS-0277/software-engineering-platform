window.LESSONS.push({
  id: 'repository',
  title: 'The repository',
  summary: 'One or several, and folders people understand.',
  sections: [
    {
      heading: 'Where the code lives',
      html: `
<p>A <b>repository</b> (repo) is a folder with a memory: Git stores every state of it. The first question is: one or several?</p>
<ul><li><b>One for everything (monorepo):</b> web page, phone app, front desk and backend side by side. One change can touch all of them at once, and shared parts are simply there. In return, tools need to be clever, so that a changed comma in the app doesn't test everything.</li><li><b>Several (one for each part):</b> clear borders, own speed, own rights. In return, a change to the contract needs four changes in four places, in the right order.</li></ul>
<p>A small team with one product: <b>one repository</b>. Several teams with their own products: several. That's what decision 7 says, too: a monorepo with <code>apps</code> and <code>packages</code>.</p>
`
    },
    {
      heading: 'Folders that explain themselves',
      html: `
<p>\`\`<code> plant-clinic/   apps/         what runs: web, desk, phone, api   packages/     what's shared: contract, rules, tokens   docs/         decisions, stack sheet, pictures of the architecture   README.md     what is this, and how do I start it? </code>\`<code> Inside an app, folders by **topic** are easier to read than folders by kind: </code>booking/<code>, </code>photos/<code>, </code>payments/<code> instead of </code>controllers/<code>, </code>services/<code>, </code>models/\`. Whoever wants to change something about booking then opens <b>one</b> folder.</p>
`
    },
    {
      heading: 'The README is the front door',
      html: `
<p>Five answers, not more: What is this? How do I start it? How do I test it? Where's more? Whom do I ask? If the README is wrong, that's a bug.</p>
`,
      tip: 'Test your folders with somebody who doesn\'t know the project: "Where would you look for the text of the confirmation email?" If they need more than three clicks, it\'s in the wrong place.'
    }
  ],
  exercises: [
    {
      id: 'repository-1',
      title: 'Into the repository or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In', 'Out'],
      items: [
      { text: 'The decisions, as text files', bucket: 'In', why: 'They belong with the code they explain.' },
      { text: 'The password of the database', bucket: 'Out', why: 'Never. Not even for a moment.' },
      { text: 'The file that lists the exact versions of all packages', bucket: 'In', why: 'So that everybody gets the same.' },
      { text: 'The folder node_modules with 40,000 files', bucket: 'Out', why: 'Everybody can make it from the list.' },
      { text: 'An example file with the names of the settings, without values', bucket: 'In', why: 'So everybody knows what\'s needed.' },
      { text: '62 GB of photos from customers', bucket: 'Out', why: 'Personal data, and Git isn\'t made for it.' }
    ]
    },
    {
      id: 'repository-2',
      title: 'A password got in',
      instructions: `<p>Jonas has pushed a key for the payment service by mistake. He deletes the line and pushes again. Is that enough?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No. Make the key invalid at the payment service at once, then get a new one. After that, clean up', why: 'Whoever could see it has it.' },
      { text: 'No, delete the repository', why: 'And the key would still work.' },
      { text: 'It\'s a private repository, it doesn\'t matter', why: 'Until somebody leaves or a laptop gets lost.' },
      { text: 'Yes, it\'s gone', why: 'Git remembers everything. It\'s still in the previous state.' }
    ],
      answer: 0,
      explain: 'A key that has been seen is a used key. Exchange it, always.'
    }
  ],
  quiz: [
    { q: 'What speaks for one repository in a small team?', options: ['One change can touch all parts at once', 'It looks better', 'Git can only do one'], answer: 0, explain: 'The contract and everybody who uses it change together.' },
    { q: 'A secret key got into the repository. What\'s the first step?', options: ['Delete the line', 'Make the key invalid and get a new one', 'Tell nobody'], answer: 1, explain: 'Git remembers the old states, and so might others.' },
    { q: 'How are folders inside an app easiest to understand?', options: ['By date', 'By the author', 'By topic, such as booking and photos'], answer: 2, explain: 'Then a change usually happens in one place.' }
  ],
  project:
  {
    id: 'repository-p',
    title: 'A plan for your folders',
    instructions: `<p>Draw the folders for your project, or tidy up an existing one.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One repository or several? Why?', placeholder: '...', rows: 4 }, { label: '2. The top level, with one line for each folder', placeholder: '...', rows: 4 }, { label: '3. One app from inside: by topic', placeholder: '...', rows: 4 }, { label: '4. The five answers of the README', placeholder: '...', rows: 4 }, { label: '5. What stays out, and how do you make sure of it?', placeholder: '...', rows: 4 }],
    checklist: ['At most seven things on the top level', 'Somebody has tried to find something in it', 'Secrets, photos and generated files are outside'],
    model: `<p><b>One.</b> We're two people with one product.</p>
<p><b>Top level:</b> <code>library/</code> (the program), <code>pages/</code> (texts), <code>docs/</code>, <code>README.md</code>.</p>
<p><b>Inside:</b> <code>tools/</code>, <code>loans/</code>, <code>members/</code>, <code>mail/</code>.</p>
<p><b>README:</b> Lending tools in our town. Start: one command. Tests: one command. Decisions are in docs. Ask Ana or Tom.</p>
<p><b>Outside:</b> <code>.env</code>, photos, backups. They're in the list of ignored files, and the pipeline looks for keys.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'automatic-checks',
  title: 'Automatic checks',
  summary: 'What tools catch and what they miss.',
  sections: [
    {
      heading: 'Gates that never get tired',
      html: `
<p>Everything that a machine can check, a machine should check: on every change, for everybody, in the same way. The checks stand in a <b>pipeline</b> like gates. If one is red, the change doesn't go any further.</p>
<div class="tbl"><table><tr><th>Check</th><th>Finds</th><th>Doesn't find</th></tr><tr><td>Format and linter</td><td>Untidiness, suspicious places</td><td>Wrong rules</td></tr><tr><td>Types</td><td>A text where there should be a number</td><td>A wrong number</td></tr><tr><td>Tests</td><td>What somebody thought of</td><td>What nobody thought of</td></tr><tr><td>Security scan</td><td>Known patterns of holes, old packages</td><td>Holes in your own logic</td></tr><tr><td>Secrets scan</td><td>Keys that got in by mistake</td><td>A password called <code>flower</code></td></tr><tr><td>Build</td><td>That it can be built at all</td><td>Whether anybody wants it</td></tr></table></div>
`
    },
    {
      heading: 'The right order',
      html: `
<p><b>Fast and cheap first, slow last.</b> And everything that doesn't depend on anything else runs at the same time. Ten minutes for the whole way is a good goal. If it takes 45, people collect their changes, and then they're large again.</p>
<p>A gate that turns red for no reason once a week trains everybody to ignore red. Repair it or remove it, on the same day (Lesson 20.5).</p>
`,
      tip: 'Write into the settings of your code hosting that the main branch can only be reached through the green pipeline. Otherwise it\'s a recommendation, not a gate.'
    }
  ],
  exercises: [
    {
      id: 'automatic-checks-1',
      title: 'Does a machine find it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Machine', 'Person'],
      items: [
      { text: 'user.nmae instead of user.name', bucket: 'Machine', why: 'The type checker.' },
      { text: 'The error message is hurtful', bucket: 'Person', why: 'Tone is for people.' },
      { text: 'A package with a known hole', bucket: 'Machine', why: 'The scan compares with lists.' },
      { text: 'The page solves a problem that nobody has', bucket: 'Person', why: 'No tool in the world.' },
      { text: 'A test key has got into the code', bucket: 'Machine', why: 'The search for secrets.' },
      { text: 'This rule exists already in another place', bucket: 'Person', why: 'Some tools find copies, but hardly the same meaning.' }
    ]
    }
  ],
  quiz: [
    { q: 'What can\'t an automatic check find?', options: ['A missing bracket', 'That a rule was agreed differently', 'An unused variable'], answer: 1, explain: 'Machines know the code, not the agreement.' },
    { q: 'Which order is best?', options: ['The fast checks first, the slow ones last', 'The slow ones first', 'Alphabetical'], answer: 0, explain: 'Then you hear about most things within two minutes.' },
    { q: 'A check turns red once a week for no reason. What do you do?', options: ['Get used to it', 'Press "run again" each time', 'Repair it or remove it at once'], answer: 2, explain: 'Otherwise nobody believes in red any more.' }
  ],
  project:
  {
    id: 'automatic-checks-p',
    title: 'Your gates',
    instructions: `<p>Plan the checks for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which faults happened recently?', placeholder: '...', rows: 4 }, { label: '2. Which check would have found each of them?', placeholder: '...', rows: 4 }, { label: '3. Order and duration', placeholder: '...', rows: 4 }, { label: '4. What only a person can find', placeholder: '...', rows: 4 }, { label: '5. How do you make sure that nobody goes around it?', placeholder: '...', rows: 4 }],
    checklist: ['The first answer comes within two minutes', 'Each gate has already found something, or soon will', 'The whole way takes at most 15 minutes'],
    model: `<p><b>Faults:</b> typing error in a template. Password in a commit. Reminder on the wrong day.</p>
<p><b>Checks:</b> a test that opens every page. Search for secrets. Unit tests for dates.</p>
<p><b>Order:</b> Ruff (1 s), secrets (5 s), tests (40 s), open pages (1 min).</p>
<p><b>Only a person:</b> whether the text sounds friendly.</p>
<p><b>Nobody goes around:</b> main is protected. For Tom too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

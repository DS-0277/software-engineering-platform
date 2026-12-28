window.LESSONS.push({
  id: 'security-tools',
  title: 'Choosing security tools',
  summary: 'Four kinds of scanners, and what none of them can do.',
  sections: [
    {
      heading: 'Four places to look',
      html: `
<p>Kind | Looks at | Finds | Misses <b>SAST</b> | Your code, without running it | Text that becomes a command | Whether the rule itself is wrong <b>SCA</b> | Foreign packages | Known holes | Unknown ones <b>Secrets</b> | Every upload | Forgotten keys | Keys that look like normal text <b>DAST</b> | The running page, from outside | Wrong settings, missing headers | What's behind the sign-in, if it can't get in</p>
<p>And none of the four notices that Ada can see Karim's visit. For a tool, that's a perfectly normal answer. That's what your rights table is for (Lesson 21.4), and people such as Ines.</p>
`,
      tip: 'Look at how a finding is worded. "CWE-89 at line 214" helps nobody. "This text can change the query; hand it over as a value, like this:" gets repaired. Choose the tool whose sentences your team understands.'
    }
  ],
  exercises: [
    {
      id: 'security-tools-1',
      title: 'A red warning: "critical hole" in a package for tests',
      instructions: `<p>It never goes to the customers, and the hole only concerns a server that you don't run.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Check whether you\'re affected: doesn\'t reach the customers. Update with the next round, write down why', why: 'Severity in general isn\'t the same as risk for you.' },
      { text: 'Switch off warnings for this package for ever', why: 'Next time, it may be a different hole.' },
      { text: 'Ignore it, tests don\'t matter', why: 'In the pipeline, tests have access to keys. So have a brief look after all.' },
      { text: 'Drop everything, it\'s critical!', why: 'Critical for whom?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which kind finds known holes in foreign packages?', options: ['SAST', 'SCA', 'DAST'], answer: 1, explain: 'Software composition analysis: it looks at the list of ingredients.' },
    { q: 'What does no scanner notice?', options: ['That a customer can see another customer\'s visit', 'A key in the code', 'A package with a known hole'], answer: 0, explain: 'For the tool, it\'s a normal answer. Only your rule makes it wrong.' },
    { q: '212 old findings. What\'s the first rule?', options: ['Everything by Friday', 'Don\'t look at it', 'From today on, nothing new gets in'], answer: 2, explain: 'And then clear away the old ones, the dangerous ones first.' }
  ],
  project:
  {
    id: 'security-tools-p',
    title: 'Your security stack sheet',
    instructions: `<p>Choose what watches over your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you have for each of the four kinds?', placeholder: '...', rows: 4 }, { label: '2. What runs before the merge, what at night, what once a year?', placeholder: '...', rows: 4 }, { label: '3. Who reads the findings? How long may a critical one stay open?', placeholder: '...', rows: 4 }, { label: '4. What does no tool find in your product? How do you check it?', placeholder: '...', rows: 4 }, { label: '5. Cost per month, hours per month', placeholder: '...', rows: 4 }],
    checklist: ['Forgotten keys are stopped *before* the upload', 'A deadline is written next to "critical"', 'Something is checked by a person'],
    model: `<p><b>Have:</b> own code: Ruff with the security rules. Packages: pip-audit. Keys: Gitleaks, before each commit. From outside: nothing, it isn't on the internet.</p>
<p><b>When:</b> the first three at each commit, 4 seconds.</p>
<p><b>Reads:</b> me. Critical: one week.</p>
<p><b>No tool finds:</b> that Tom can cancel fees. Rights table, five lines, once a year with Ana.</p>
<p><b>Cost:</b> $0, 20 minutes a month.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'coding-tools',
  title: 'Choosing coding tools',
  summary: 'Editors, formatters, linters and type checkers.',
  sections: [
    {
      heading: 'The tools on the bench',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>What it does</th><th>For the team or for yourself?</th></tr><tr><td><b>Editor</b></td><td>Write, search, rename, find faults</td><td>For yourself</td></tr><tr><td><b>Formatter</b></td><td>Same shape for everybody</td><td>For the team</td></tr><tr><td><b>Linter</b></td><td>Finds suspicious places</td><td>For the team</td></tr><tr><td><b>Type checker</b></td><td>"You're giving a text to something that wants a number"</td><td>For the team</td></tr><tr><td><b>Hooks</b></td><td>Runs all of that before each commit</td><td>For the team</td></tr></table></div>
<p>The line is important: <b>the editor is a matter of taste.</b> Let everybody work with what they like. But format, rules and types are in the repository, and the same for everybody.</p>
`
    },
    {
      heading: 'Where the checks run',
      html: `
<p>Three places, from fast to thorough:</p>
<ol><li><b>In the editor,</b> while typing: formatter, red wavy lines</li><li><b>Before the commit:</b> a hook, only for the changed files. Two seconds, not more. Otherwise people will switch it off.</li><li><b>In the pipeline:</b> everything, for everybody. That's the only one that counts.</li></ol>
`,
      tip: 'Switch on a new rule only together with the repair of all old places, or only for new code. 900 yellow warnings that everybody ignores are worth less than none.'
    }
  ],
  exercises: [
    {
      id: 'coding-tools-1',
      title: 'An editor for your own bench',
      instructions: `<p>You write TypeScript, a little Python and SQL, on a computer with 8 GB of memory, and you're still learning. Which editor? You decide this one for yourself.</p>`,
      kind: 'stack',
      from: 'editor', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'langs', t: 'TypeScript, Python and SQL in one window, also on Windows and Linux', no: { xcode: 'Only on a Mac, and for Apple devices.', astudio: 'For Android devices.' } },
  { id: 'start', t: 'I can work with it on the first evening', no: { vim: 'Wonderful after three months. On the first evening you\'ll be looking for the exit.' } }
],
weights: { learn: 0, many: 0, know: 0, light: 0, cheap: 0 },
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'Set the weights the way you need them: at least two of them get 4 or 5', f: function (s, h) { return (['learn','many','know','light','cheap'].filter(c => h.weight(c) >= 4).length >= 2); } },
      { t: 'Choose one of the three that are left, with a reason', f: function (s, h) { return (['vscode','jet','ai'].includes(h.pick) && h.why >= 6); } }
    ],
      solution: `out xcode langs
out astudio langs
out vim start
weight learn 5
weight light 4
pick vscode
why text Easy to learn, light enough for 8 GB, and many instructions use it.`
    },
    {
      id: 'coding-tools-2',
      title: 'For the team or for yourself?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Team', 'Yourself'],
      items: [
      { text: 'Two or four spaces', bucket: 'Team', why: 'The formatter, from the repository.' },
      { text: 'Dark or light window', bucket: 'Yourself', why: 'Whatever\'s good for your eyes.' },
      { text: 'Strict type checking on', bucket: 'Team', why: 'Otherwise it\'s only half true.' },
      { text: 'Shortcuts', bucket: 'Yourself', why: 'As you like.' },
      { text: '"No direct call to the payment service"', bucket: 'Team', why: 'A rule of the architecture, checked by a machine.' }
    ]
    }
  ],
  quiz: [
    { q: 'What should be the same for everybody in a team?', options: ['The editor', 'Format, rules and type checking', 'The keyboard'], answer: 1, explain: 'They\'re in the repository. The editor is a matter of taste.' },
    { q: 'Which check is the one that counts?', options: ['The one in your head', 'The one in the editor', 'The one in the pipeline'], answer: 2, explain: 'It runs for everybody and can\'t be forgotten.' },
    { q: 'What do you do with 900 old warnings when you switch on a new rule?', options: ['Repair them all at once, or let the rule apply only to new code', 'Get used to them', 'Switch off the linter'], answer: 0, explain: 'Warnings that nobody reads hide the real ones.' }
  ],
  project:
  {
    id: 'coding-tools-p',
    title: 'Your bench',
    instructions: `<p>Put together your bench, or the one for a team.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Editor, and why', placeholder: '...', rows: 4 }, { label: '2. Formatter and linter, with a settings file in the repository', placeholder: '...', rows: 4 }, { label: '3. Three rules that you want to be strict about', placeholder: '...', rows: 4 }, { label: '4. What runs where: editor, before the commit, pipeline?', placeholder: '...', rows: 4 }, { label: '5. How long does the check take? Measure it', placeholder: '...', rows: 4 }],
    checklist: ['The team rules are in the repository', 'Before the commit it takes less than five seconds', 'Everybody can choose their editor'],
    model: `<p><b>Editor:</b> VS Code, Tom uses PyCharm.</p>
<p><b>Ruff</b> for both, settings in the project file.</p>
<p><b>Strict:</b> unused things out. No empty <code>except</code>. No printing instead of logging.</p>
<p><b>Where:</b> both on saving, the hook only for changed files, the pipeline for everything.</p>
<p><b>Time:</b> 0.3 seconds. For 4,000 lines.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

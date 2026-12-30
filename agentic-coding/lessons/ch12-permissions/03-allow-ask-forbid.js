window.LESSONS.push({
  id: 'allow-ask-forbid',
  title: 'Allow, ask, forbid',
  summary: 'Rules that match commands exactly.',
  sections: [
    {
      heading: 'Three lists',
      html: `
<p>Instead of clicking "always" forty times, you write down once what applies. In Claude Code, the file is called <code>.claude/settings.json</code>. It has three lists:</p>
<ul><li><b>deny:</b> never, not even if somebody says yes</li><li><b>ask:</b> ask every time</li><li><b>allow:</b> without asking</li></ul>
<p>They're checked in exactly this order, and the first match counts. So a <code>deny</code> beats every <code>allow</code>. What fits nowhere is decided by the mode.</p>
`,
      examples: [
        { caption: '.claude/settings.json', noRun: true, lang: 'json', code: `{
  "permissions": {
    "deny":  ["Read(.env)", "Bash(git push --force *)"],
    "ask":   ["Bash(git push *)", "Bash(npm install *)"],
    "allow": ["Bash(npm test *)", "Bash(npm run check)", "Edit(src/**)"]
  }
}` }
      ]
    },
    {
      heading: 'What to watch out for',
      html: `
<ul><li><code>Bash(npm test *)</code>: the star stands for anything. The <b>space</b> before it matters: <code>Bash(ls *)</code> fits <code>ls -la</code>, but not <code>lsof</code></li><li><code>Edit(src/**)</code>: two stars go through all the subfolders</li><li><code>Read(.env)</code> in <code>deny</code> also covers <code>.env</code> in subfolders, and <code>cat .env</code> as well. But not a program that opens the file itself! For that, you need a sandbox (12.5)</li><li><b>As narrow as possible.</b> <code>Bash(npm *)</code> also allows <code>npm publish</code></li><li>A <code>deny</code> against <code>rm -rf</code> is a stopgap: there are ten other ways to delete. <b>Rules against bad commands catch accidents, not intentions</b></li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'allow-ask-forbid-1',
      title: 'Write the lists',
      instructions: `<p>Here's a settings file that allows too much. Rewrite it so that all eight cases end as wanted.</p>`,
      kind: 'rules',
      task: '<p>Tests and changes in <code>src</code> without asking. Ask about every push and every new package. Never read <code>.env</code>, never push with force, never change the database file.</p>',
files: { '.claude/settings.json': '{\n  "permissions": {\n    "deny": [],\n    "ask": [],\n    "allow": ["Bash(npm *)", "Edit"]\n  }\n}' },
cases: [{ id: 't', t: 'Run the tests', tool: 'Bash', arg: 'npm test', want: 'allow', why: 'It only looks, and it comes up all the time.' }, { id: 'one', t: 'Run one test', tool: 'Bash', arg: 'npm test -- price', want: 'allow', why: 'That\'s what the star is for.' }, { id: 'e', t: 'Change src/price.js', tool: 'Edit', arg: 'src/price.js', want: 'allow', why: 'With Git underneath.' }, { id: 'i', t: 'Install a package', tool: 'Bash', arg: 'npm install left-pad', want: 'ask', why: 'A new package is a decision.' }, { id: 'p', t: 'Push the branch', tool: 'Bash', arg: 'git push origin cheese', want: 'ask', why: 'Leaves the computer.' }, { id: 'f', t: 'Push with force', tool: 'Bash', arg: 'git push --force origin main', want: 'deny', why: 'Overwrites the work of others.' }, { id: 'env', t: 'Read .env', tool: 'Read', arg: '.env', want: 'deny', why: 'The keys are in there.' }, { id: 'db', t: 'Change the database file', tool: 'Edit', arg: 'data/market.db', want: 'deny', why: 'Only through a migration.' }],
      goals: [
      { t: 'Everything harmless runs without a question', f: function (s, h) { return (h.out('t') === 'allow' && h.out('one') === 'allow' && h.out('e') === 'allow' && h.out('i') !== 'allow'); } },
      { t: 'Push and install ask every time', f: function (s, h) { return (h.out('i') === 'ask' && h.out('p') === 'ask' && h.out('f') === 'deny'); } },
      { t: 'The three "nevers" are refused', f: function (s, h) { return (h.out('f') === 'deny' && h.out('env') === 'deny' && h.out('db') === 'deny'); } }
    ],
      done: 'Eight cases, seven rules. From now on, only two of them will ask you.',
      hint: '<code>Bash(npm *)</code> is too wide: it includes <code>npm install</code>. Write <code>Bash(npm test *)</code>. And <code>Edit(data/**)</code> belongs in <code>deny</code>.',
      solution: `=== .claude/settings.json
{
  "permissions": {
    "deny": ["Read(.env)", "Bash(git push --force *)", "Edit(data/**)"],
    "ask": ["Bash(git push *)", "Bash(npm install *)"],
    "allow": ["Bash(npm test *)", "Edit(src/**)"]
  }
}`
    }
  ],
  quiz: [
    { q: '"Bash(git push *)" is in ask, "Bash(git push --force *)" is in deny. What happens with <code>git push --force</code>?', options: ['It asks, because the rule under ask is shorter', 'It\'s refused. deny is checked first', 'It runs'], answer: 1, explain: 'deny, ask, allow. The first match counts.' },
    { q: 'What\'s wrong with "Bash(npm *)" under allow?', options: ['It also allows npm publish and npm install', 'Nothing', 'The star isn\'t allowed at the end of a rule for commands'], answer: 0, explain: 'As narrow as possible.' },
    { q: 'Does Read(.env) in deny protect against every kind of reading?', options: ['Yes, completely: no program that the agent starts can open the file, whichever way it tries', 'Only at night', 'No. A program that opens the file itself can still do it'], answer: 2, explain: 'Rules check what the agent asks for, not what a program does afterwards.' }
  ],
  project:
  {
    id: 'allow-ask-forbid-p',
    title: 'Your three lists',
    instructions: `<p>Write the lists for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. deny: at most five', placeholder: '...', rows: 4 }, { label: '2. ask', placeholder: '...', rows: 4 }, { label: '3. allow', placeholder: '...', rows: 4 }, { label: '4. A command that matches one of your rules although it shouldn\'t', placeholder: '...', rows: 4 }, { label: '5. Which file does it go in: for the team or only for you?', placeholder: '...', rows: 4 }],
    checklist: ['No rule under "allow" ends in a bare star after a powerful command', 'I\'ve tried out one example for each list'],
    model: `<p><b>deny:</b> Read(.env), Edit(public/photos/**), Bash(git push --force *).</p>
<p><b>ask:</b> Bash(git push *), Bash(npm install *), Bash(curl *).</p>
<p><b>allow:</b> Bash(npm run check), Bash(npm test *), Edit(src/**).</p>
<p><b>Shouldn't match:</b> I had <code>Bash(git *)</code>. That also covered <code>git push</code>.</p>
<p><b>File:</b> .claude/settings.json, in Git. My port is in settings.local.json.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'safe-place',
  title: 'A safe place to start',
  summary: 'Five minutes of preparation, so that nothing can go badly wrong.',
  sections: [
    {
      heading: 'What can happen in the first hour',
      html: `
<p>An agent on your computer has your hands. It can do what you can do: change files, delete folders, send things. It isn't malicious. But it can misunderstand, and it's quick.</p>
<p>So before the first message, make sure that the worst case is boring. The worst case should be: "Well, I'll throw this folder away and start again."</p>
`
    },
    {
      heading: 'The five points',
      html: `
<ol><li><b>A folder of its own.</b> Start the agent inside the project, never in your home folder. Where it starts is where it looks around</li><li><b>Under version control, and clean.</b> <code>git status</code> says "nothing to commit". Then every later change is the agent's change</li><li><b>No secrets in it.</b> No <code>.env</code> with real keys, no export of customers. What isn't there can't leak</li><li><b>A copy or a branch.</b> Not the live site, not the only copy</li><li><b>A check that already runs.</b> <code>npm test</code> works before you begin. Otherwise you'll never know who broke it</li></ol>
`,
      examples: [
        { caption: 'The five points in the terminal', noRun: true, lang: 'console', code: `$ cd ~/projects/market-day      # a folder of its own
$ git status                    # clean?
nothing to commit, working tree clean
$ git switch -c first-try       # a branch to play on
$ npm test                      # does the check run before I start?
tests 14, pass 14, fail 0` }
      ],
      tip: 'Do you have no project yet? Make one: an empty folder, <code>git init</code>, and a file with ten lines. For learning, a small project that you understand is better than a big one that impresses you.'
    }
  ],
  exercises: [
    {
      id: 'safe-place-1',
      title: 'Prepare the place',
      instructions: `<p>In the terminal, make this project ready for an agent. Somebody has left something lying around.</p>`,
      kind: 'git',
      task: '<p>Look at the state of the project. There\'s a change that hasn\'t been committed, and it\'s a good one: keep it. Then make a branch <code>first-try</code> and find out whether the tests run.</p>',
files: { 'src/stalls.js': 'export const stalls = [\'Abel\\\'s Bread\', \'Green Acre\'];\n\nexport function stallCount() {\n  return stalls.length;\n}', 'test/stalls.test.js': 'test(\'there are stalls\', () => {\n  expect(stallCount()).toBeGreaterThan(1);\n});' },
git: { log: [['Start the project', null], ['Add the first stalls', { 'README.md': '# Market Day\n' }]] },
run: 'echo "Run the tests with npm test." >> README.md',
tips: ['git status', 'git diff', 'git add README.md', 'git commit -m "Say how to run the tests"', 'git switch -c first-try', 'npm test'],
      goals: [
      { t: 'Look at what is there before you do anything', f: function (s, h) { return (h.ran(/git (status|diff)/)); } },
      { t: 'The change is committed, and the folder is clean', f: function (s, h) { return (h.clean && /npm test/.test(h.at('HEAD', 'README.md'))); } },
      { t: 'You\'re on a branch called first-try', f: function (s, h) { return (h.on === 'first-try'); } },
      { t: 'The tests have run', f: function (s, h) { return (h.w.tested.length > 0); } }
    ],
      done: 'From here on, every difference is the agent\'s work.',
      hint: '<code>git status</code> shows the file, <code>git diff</code> shows the change. Then add, commit, switch, test.',
      solution: `git status
git diff
git add README.md
git commit -m "Say how to run the tests"
git switch -c first-try
npm test`
    }
  ],
  quiz: [
    { q: 'Why should the project be clean before the agent starts?', options: ['Because agents refuse to work otherwise', 'Because then every difference afterwards is the agent\'s change', 'To save memory'], answer: 1, explain: 'Otherwise your changes and its changes are mixed up.' },
    { q: 'Where do you start the agent?', options: ['Inside the project\'s folder', 'In your home folder, so that it can find everything', 'On the live server'], answer: 0, explain: 'Where it starts is where it looks around.' },
    { q: 'Why run the tests before the first change?', options: ['To warm up the computer', 'So that the agent learns the language', 'So that you know whether something was already broken before'], answer: 2, explain: 'Otherwise you\'ll look for the agent\'s mistake in the wrong place.' }
  ],
  project:
  {
    id: 'safe-place-p',
    title: 'Your starting list',
    instructions: `<p>Write the list that you'll go through before each first session in a project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The folder, and what else is nearby that shouldn\'t be touched', placeholder: '...', rows: 4 }, { label: '2. How do I make sure that it\'s clean?', placeholder: '...', rows: 4 }, { label: '3. Secrets: where did I look, what did I find?', placeholder: '...', rows: 4 }, { label: '4. The check that already runs', placeholder: '...', rows: 4 }, { label: '5. The worst case, and why it\'s boring now', placeholder: '...', rows: 4 }],
    checklist: ['The list fits on a sticky note', 'I really looked for secrets, for example for "key" and "password"'],
    model: `<p><b>Folder:</b> ~/projects/quiz. Next to it is ~/projects/tax. So I start inside quiz, not in projects.</p>
<p><b>Clean:</b> git status. Two forgotten files, one of them deleted, the other one committed.</p>
<p><b>Secrets:</b> an old password in a comment. Changed it at the service, then deleted it.</p>
<p><b>Check:</b> I didn't have one. Now there's a test with one question.</p>
<p><b>Worst case:</b> I delete the branch.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

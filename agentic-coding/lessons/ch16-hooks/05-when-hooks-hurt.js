window.LESSONS.push({
  id: 'when-hooks-hurt',
  title: 'When hooks hurt',
  summary: 'Slow, noisy and stuck hooks.',
  sections: [
    {
      heading: 'Too much of a good thing',
      html: `
<p>Hooks work silently. That's why nobody notices when they do harm. Everything takes a bit longer, everybody grumbles about "the slow agent", and it's the hook that runs all 900 tests after each saved line.</p>
<div class="tbl"><table><tr><th>Illness</th><th>Sign</th><th>Medicine</th></tr><tr><td><b>Slow</b></td><td>every step takes 20 seconds</td><td>only the one file, the rest at the end</td></tr><tr><td><b>Noisy</b></td><td>the shelf fills up without anything happening</td><td>print nothing if all is well</td></tr><tr><td><b>Stuck</b></td><td>it never gets finished</td><td>a brake, a time limit</td></tr><tr><td><b>Mute</b></td><td>"Stopped", without a reason</td><td>the reason and the way out</td></tr><tr><td><b>Asleep</b></td><td>never does anything, and nobody knows</td><td>test it on purpose</td></tr><tr><td><b>Fighting</b></td><td>the hook changes the file, the agent is surprised and changes it back</td><td>tidy up at the end instead</td></tr></table></div>
`
    },
    {
      heading: 'Test like any program',
      html: `
<p>A hook is a program that reads something and answers. So it can be tried out without an agent:</p>
<p>One case that has to be stopped, one that has to pass. Two tests, and you know that it isn't asleep. In Claude Code, <code>/hooks</code> shows which are registered, and <code>claude --debug</code> shows what they do.</p>
`,
      examples: [
        { caption: 'Without an agent, in a second', noRun: true, lang: 'console', code: `$ echo '{"tool_input":{"command":"sqlite3 data.db \\"DELETE FROM orders\\""}}' | node .claude/hooks/guard.js
Stopped: DELETE without WHERE empties the whole table. ...
$ echo $?
2` }
      ],
      tip: 'Few hooks. A tidy-up, one or two guards, one at the end. Whoever has fifteen has forgotten what most of them are for.'
    }
  ],
  exercises: [
    {
      id: 'when-hooks-hurt-1',
      title: 'Repair set: three ill hooks',
      instructions: `<p>Three hooks, three illnesses. The tidy-up hook runs all the tests after each change. The guard crashes, so it doesn't stop anything. The hook at the end never lets the agent go. Heal all three.</p>`,
      kind: 'rules',
      task: '<p>Look at the results below first: what should happen, and what does happen? Then open the scripts. The settings are fine.</p>',
files: { '.claude/settings.json': '{\n  "permissions": { "allow": ["Bash(git *)"] },\n  "hooks": {\n    "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "node .claude/hooks/tidy.js" }] }],\n    "PreToolUse": [{ "matcher": "Bash", "hooks": [{ "type": "command", "command": "node .claude/hooks/guard.js" }] }],\n    "Stop": [{ "hooks": [{ "type": "command", "command": "node .claude/hooks/finish.js" }] }]\n  }\n}', '.claude/hooks/tidy.js': 'const { execSync } = require(\'child_process\');\nconst input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\nexecSync(\'npm run check\');', '.claude/hooks/guard.js': 'const input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\n// no pushing to main\nif (/git push.*main/.test(input.command.text)) {\n  console.error(\'Stopped.\');\n  process.exit(2);\n}', '.claude/hooks/finish.js': 'const { execSync } = require(\'child_process\');\nconst input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\ntry {\n  execSync(\'npm run check\');\n} catch (e) {\n  console.error(e.stdout);\n  process.exit(2);\n}' },
lock: ['.claude/settings.json'],
cases: [{ id: 'edit', t: 'src/price.js was changed', ev: 'PostToolUse', tool: 'Edit', arg: 'src/price.js', want: 'run', ran: 'prettier', why: 'Only prettier, and only for this file.' }, { id: 'main', t: 'Push to main', tool: 'Bash', arg: 'git push origin main', want: 'deny', why: 'The guard has to stop it.' }, { id: 'branch', t: 'Push a branch', tool: 'Bash', arg: 'git push origin cheese', want: 'allow', why: 'That\'s allowed.' }, { id: 'red', t: 'Wants to finish, red', ev: 'Stop', tool: 'Stop', arg: '', fails: ['npm run check'], want: 'block', why: 'Back to work.' }, { id: 'again', t: 'Red again, second round', ev: 'Stop', tool: 'Stop', arg: '', fails: ['npm run check'], active: true, want: 'finish', why: 'Otherwise it runs all night.' }],
      goals: [
      { t: 'After a change, only prettier runs, for this one file', f: function (s, h) { return (h.ran('edit').length === 1 && /prettier.*src\/price\.js/.test(h.ran('edit')[0])); } },
      { t: 'The guard stops the push to main, with a way out, and lets branches pass', f: function (s, h) { return (h.out('main') === 'deny' && h.out('branch') === 'allow' && /branch|pull request/i.test(h.msg('main'))); } },
      { t: 'At the end: back once, not forever', f: function (s, h) { return (h.out('red') === 'block' && h.out('again') === 'finish'); } }
    ],
      done: 'Slow, asleep and stuck: all three discharged as healthy.',
      hint: 'The command is in <code>input.tool_input.command</code>, and the file in <code>input.tool_input.file_path</code>.',
      solution: `=== .claude/hooks/tidy.js
const { execSync } = require('child_process');
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
execSync('npx prettier --write ' + JSON.stringify(input.tool_input.file_path));
=== .claude/hooks/guard.js
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
// no pushing to main
if (/git push.*main/.test(input.tool_input.command)) {
  console.error('Stopped: nobody pushes to main. Push your branch and open a pull request.');
  process.exit(2);
}
=== .claude/hooks/finish.js
const { execSync } = require('child_process');
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
if (input.stop_hook_active) process.exit(0);
try {
  execSync('npm run check');
} catch (e) {
  console.error(e.stdout);
  process.exit(2);
}`
    }
  ],
  quiz: [
    { q: 'The agent has become slow since last week, for every small change. What do you suspect first?', options: ['A hook that runs something large after each change', 'The model: it\'s being used by more people than it was last week', 'Too many commits'], answer: 0, explain: 'Only the one file after each change.' },
    { q: 'How do you test a guard without an agent?', options: ['Not at all', 'Pipe a sample JSON into the script and look at the exit code', 'By waiting until something happens'], answer: 1, explain: 'One case to stop, one to let pass.' },
    { q: 'How many hooks are a good measure?', options: ['One for every rule in AGENTS.md, so that none gets forgotten', 'As many as possible', 'A few: tidy up, one or two guards, one at the end'], answer: 2, explain: 'Every single one should have a reason that you know.' }
  ],
  project:
  {
    id: 'when-hooks-hurt-p',
    title: 'A check-up',
    instructions: `<p>Examine your hooks (or your automatic checks in Git).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. All of them, with how long each one takes', placeholder: '...', rows: 4 }, { label: '2. What does each one print when all is well?', placeholder: '...', rows: 4 }, { label: '3. Which one have you never seen stop anything? Test it', placeholder: '...', rows: 4 }, { label: '4. Which one do you remove?', placeholder: '...', rows: 4 }],
    checklist: ['Each one has a case that it stops and one that it lets pass', 'I know what each one is for'],
    model: `<p><b>All:</b> prettier (0.4 s), check at the end (14 s), "no force push" (0.1 s).</p>
<p><b>Prints:</b> nothing, nothing, nothing. Before, the check printed 60 lines each time.</p>
<p><b>Never seen:</b> the force push. Tested with echo. It was asleep: a typing error in the file name!</p>
<p><b>Removed:</b> a sound for every message.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

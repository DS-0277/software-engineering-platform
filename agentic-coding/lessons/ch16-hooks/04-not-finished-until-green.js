window.LESSONS.push({
  id: 'not-finished-until-green',
  title: 'Not finished until green',
  summary: 'A hook at the stop.',
  sections: [
    {
      heading: '"I\'m finished!"',
      html: `
<p>The most expensive sentence of all, if it isn't true. A <code>Stop</code> hook checks it: when the agent wants to finish, the check runs. Red? Then it ends with code 2, the agent reads the message, and <b>has to carry on</b>.</p>
`,
      examples: [
        { caption: '.claude/hooks/finish.js', noRun: true, lang: 'js', code: `const { execSync } = require('child_process');
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));

if (input.stop_hook_active) process.exit(0);   // it's already the second round

try {
  execSync('npm run check');
} catch (e) {
  console.error('Not finished yet, the check is red:\\n' + e.stdout);
  process.exit(2);
}` }
      ]
    },
    {
      heading: 'The endless loop',
      html: `
<p>What if it <b>can't</b> get it green, because the network's down, say? Then: red, back to work, red, back to work ... all night long. That's why the second line is there. <code>stop_hook_active</code> says: "You're only here because a hook has already sent you back." Then let it finish, and tell you honestly that something's red. Claude Code also pulls the emergency brake itself after eight times in a row, but you shouldn't count on it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'not-finished-until-green-1',
      title: 'The check before finishing',
      instructions: `<p>Write the hook for the stop. Green: it may finish. Red: it's sent back, and reads what's wrong. Red for the second time in a row: let it finish.</p>`,
      kind: 'rules',
      task: '<p>The bench plays three endings: with a green check, with a red one, and with a red one in the second round. The command is <code>npm run check</code>.</p>',
files: { '.claude/settings.json': '{\n  "hooks": {\n  }\n}', '.claude/hooks/finish.js': 'const { execSync } = require(\'child_process\');\nconst input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\n\n// your check' },
cases: [{ id: 'green', t: 'It wants to finish, the check is green', ev: 'Stop', tool: 'Stop', arg: '', want: 'finish', ran: 'npm run check', why: 'The check has to have run.' }, { id: 'red', t: 'It wants to finish, the check is red', ev: 'Stop', tool: 'Stop', arg: '', fails: ['npm run check'], says: '1 failed: 350 g cost 840 cents', want: 'block', why: 'Not finished yet.' }, { id: 'again', t: 'Red again, second round in a row', ev: 'Stop', tool: 'Stop', arg: '', fails: ['npm run check'], active: true, want: 'finish', why: 'Otherwise it runs forever.' }],
      goals: [
      { t: 'Green may finish, after a real check', f: function (s, h) { return (h.out('green') === 'finish' && h.ran('green').some(function (x) { return /npm run check/.test(x); })); } },
      { t: 'Red is sent back, and the agent reads what failed', f: function (s, h) { return (h.out('red') === 'block' && /350 g|failed/.test(h.msg('red'))); } },
      { t: 'In the second round, it\'s allowed to finish', f: function (s, h) { return (h.out('again') === 'finish' && h.out('red') === 'block'); } }
    ],
      done: '"Finished" now means finished. Or it\'s honestly said that it isn\'t.',
      hint: '<code>"Stop": [{ "hooks": [{ "type": "command", "command": "node .claude/hooks/finish.js" }] }]</code>. A Stop hook needs no matcher.',
      solution: `=== .claude/settings.json
{
  "hooks": {
    "Stop": [
      { "hooks": [{ "type": "command", "command": "node .claude/hooks/finish.js" }] }
    ]
  }
}
=== .claude/hooks/finish.js
const { execSync } = require('child_process');
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));

if (input.stop_hook_active) process.exit(0);

try {
  execSync('npm run check');
} catch (e) {
  console.error('Not finished yet, the check is red:\\n' + e.stdout);
  process.exit(2);
}`
    }
  ],
  quiz: [
    { q: 'What does a Stop hook do?', options: ['It switches the agent off', 'It checks at the end whether it\'s really finished, and sends it back if not', 'It deletes the session at the end, so that nothing secret stays on the computer afterwards'], answer: 1, explain: 'Exit code 2 means: carry on.' },
    { q: 'Why does the hook look at <code>stop_hook_active</code>?', options: ['So that no endless loop comes about when it can\'t get it green', 'To save tokens, because a hook that\'s active is charged twice over by the maker', 'Because it looks nice'], answer: 0, explain: 'In the second round, let it finish and be honest.' },
    { q: 'You only asked a question, nothing was changed. What should the hook do?', options: ['Run all the tests', 'Send it back', 'Let it finish at once'], answer: 2, explain: 'First look whether anything has changed.' }
  ],
  project:
  {
    id: 'not-finished-until-green-p',
    title: 'Your finishing line',
    instructions: `<p>Decide what "finished" has to mean in your project, and have it checked.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The command, and how long it takes', placeholder: '...', rows: 4 }, { label: '2. What does the agent read if it\'s red?', placeholder: '...', rows: 4 }, { label: '3. When is it allowed to finish in spite of red?', placeholder: '...', rows: 4 }, { label: '4. What happens in a session in which you only ask a question?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a brake against endless loops', 'A mere question doesn\'t trigger a check that takes minutes'],
    model: `<p><b>Command:</b> npm run check, 14 seconds.</p>
<p><b>Reads:</b> the failed tests, at most 30 lines.</p>
<p><b>In spite of red:</b> in the second round. Then it has to say what's red.</p>
<p><b>Question:</b> the hook first asks <code>git status</code>. If nothing has changed, it ends at once.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

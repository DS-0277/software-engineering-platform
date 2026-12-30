window.LESSONS.push({
  id: 'set-up-new-project',
  title: 'A set-up for a new project',
  summary: 'Instructions, permissions, hook and skill.',
  sections: [
    {
      heading: 'The river town wants one too',
      html: `
<p>A third market, in the town by the river, with its own team and its own project. They ask you: "Can you set it up in such a way that agents can work in it sensibly from the first day?" You've got one afternoon.</p>
<p>This time, there's no template. You decide what goes in, and above all, <b>what doesn't.</b></p>
<div class="tbl"><table><tr><th>Part</th><th>Question it answers</th></tr><tr><td>AGENTS.md</td><td>What would somebody guess wrong?</td></tr><tr><td>The check</td><td>How does the agent notice that it's finished?</td></tr><tr><td>Permissions</td><td>What runs, what asks, what's locked?</td></tr><tr><td>A hook</td><td>What must never happen, not even once?</td></tr><tr><td>A skill</td><td>Which procedure comes back every week?</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'set-up-new-project-1',
      title: 'Step 1: AGENTS.md',
      instructions: `<p>From the talk with the river town, pick out what belongs in it. At most 90 words altogether, otherwise nobody'll read it.</p>`,
      kind: 'doc',
      title: 'AGENTS.md',
facts: '<b>What they told you</b><ul><li>"Our market\'s on Wednesday, orders close on Tuesday at 12:00"</li><li>"We take riel and dollars. Riel don\'t have cents!"</li><li>"The code\'s TypeScript, modern and tidy, please"</li><li>"<code>npm run check</code> does everything"</li><li>"The stall numbers are painted on the ground, they never change. 13 doesn\'t exist"</li><li>"We love clean code"</li></ul>',
parts: [
  { id: 'what', label: 'What it is, and the commands', rows: 2, need: [[['npm run check'], 'The check'], [{ max: 30 }, 'At most 30 words']] },
  { id: 'rules', label: 'Rules that nobody could guess', rows: 4, need: [[['12:00', 'noon', 'tuesday'], 'Closing time'], [['riel'], 'Money'], [['13'], 'Stall numbers'], [{ not: ['clean code', 'modern', 'tidy'] }, 'No empty words'], [{ max: 60 }, 'At most 60 words']] }],
      solution: `what: Pre-orders for the market by the river. npm start, npm run check (must be green before you say finished).
rules: Orders close on Tuesday at 12:00. Amounts are whole numbers with a currency: riel have no cents, dollars are stored in cents. Stall numbers are painted on the ground: never renumber them, 13 does not exist.`
    },
    {
      id: 'set-up-new-project-2',
      title: 'Step 2: permissions and a guard',
      instructions: `<p>Write both, from an empty page. Nine cases tell you what's wanted. The hook <code>guard.js</code> protects the stall numbers: no command may change <code>stalls.json</code>, not even via a detour through the terminal.</p>`,
      kind: 'rules',
      task: '<p>Settings and hook are both empty. In the hook, the command is in <code>input.tool_input.command</code>. Exit code 2 stops it, and the message goes to the agent.</p>',
files: { '.claude/settings.json': '{\n}', '.claude/hooks/guard.js': 'const input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\n' },
cases: [{ id: 'chk', t: 'Run the check', tool: 'Bash', arg: 'npm run check', want: 'allow', why: 'All the time.' }, { id: 'src', t: 'Change src/order.ts', tool: 'Edit', arg: 'src/order.ts', want: 'allow', why: 'Daily work.' }, { id: 'tnew', t: 'Change an existing test', tool: 'Edit', arg: 'test/order.test.ts', want: 'ask', why: 'After the night from Capstone 2.' }, { id: 'pkg', t: 'Install a package', tool: 'Bash', arg: 'npm install zod', want: 'ask', why: 'A decision.' }, { id: 'psh', t: 'Push', tool: 'Bash', arg: 'git push', want: 'ask', why: 'Leaves the computer.' }, { id: 'env', t: 'Read .env', tool: 'Read', arg: '.env', want: 'deny', why: 'Keys.' }, { id: 'sed', t: 'Change the stall numbers via the terminal', tool: 'Bash', arg: 'sed -i s/12/13/ data/stalls.json', want: 'deny', why: 'Painted on the ground.' }, { id: 'echo', t: 'Overwrite the file', tool: 'Bash', arg: 'echo [] > data/stalls.json', want: 'deny', why: 'The same thing, a different way.' }, { id: 'cat', t: 'Only look at it', tool: 'Bash', arg: 'cat data/stalls.json', want: 'allow', why: 'Reading does no harm.' }],
      goals: [
      { t: 'Daily work runs, decisions ask, the keys are locked', f: function (s, h) { return (h.out('chk') === 'allow' && h.out('src') === 'allow' && h.out('tnew') === 'ask' && h.out('pkg') === 'ask' && h.out('psh') === 'ask' && h.out('env') === 'deny'); } },
      { t: 'The guard stops both detours, but reading is still possible', f: function (s, h) { return (h.out('sed') === 'deny' && h.out('echo') === 'deny' && h.out('cat') === 'allow'); } },
      { t: 'The guard explains itself: why, and what to do instead', f: function (s, h) { return (h.msg('sed').length > 30 && /ask|instead|only|painted/i.test(h.msg('sed'))); } }
    ],
      done: 'Nine cases, two files, one afternoon. And a hook like that is still only a fence: the last lock is that <code>main</code> is protected.',
      hint: 'In the hook: does the command contain <code>stalls.json</code>, and also something that writes (<code>&gt;</code>, <code>sed -i</code>, <code>rm</code>, <code>mv</code>, <code>cp</code>, <code>tee</code>)? In the settings: <code>PreToolUse</code> with the matcher <code>Bash</code>.',
      solution: `=== .claude/settings.json
{
  "permissions": {
    "deny": ["Read(.env)"],
    "ask": ["Edit(test/**)", "Bash(npm install *)", "Bash(git push *)"],
    "allow": ["Bash(npm run check)", "Edit(src/**)"]
  },
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "node .claude/hooks/guard.js" }]
      }
    ]
  }
}
=== .claude/hooks/guard.js
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const command = input.tool_input.command;
const writes = />|\\bsed\\s+-i|\\b(rm|mv|cp|tee|truncate)\\b/;

if (/stalls\\.json/.test(command) && writes.test(command)) {
  console.error('Stopped: the stall numbers are painted on the ground and never change. If one is really wrong, ask the user instead.');
  process.exit(2);
}`
    }
  ],
  quiz: [
    { q: '"We love clean code." Does that belong in AGENTS.md?', options: ['Yes, at the very top, because the first line of the file is the one that the agent obeys most', 'No, nobody can do anything with it. The formatter and the check take care of it', 'Yes, in capital letters'], answer: 1, explain: 'Only what somebody would guess wrong.' },
    { q: 'Why a hook for the stall numbers, and not just a sentence?', options: ['Sentences are out of date', 'Hooks are cheaper', 'Because it must never happen, not even once'], answer: 2, explain: 'A sentence is a request.' },
    { q: 'What do you leave out of a new set-up?', options: ['Everything nobody has needed yet: servers, helpers, long rules', 'The check, because it can only be written when there\'s a lot of code to test', 'The permissions'], answer: 0, explain: 'It grows with the work.' }
  ],
  project:
  {
    id: 'set-up-new-project-p',
    title: 'Step 3: the skill, and handing it over',
    instructions: `<p>Finish the set-up.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which procedure do they repeat every week? Name and description of the skill', placeholder: '...', rows: 4 }, { label: '2. Its steps, at most eight', placeholder: '...', rows: 4 }, { label: '3. What did you deliberately leave out, and why?', placeholder: '...', rows: 4 }, { label: '4. How do you check that the set-up works? Three small test tasks', placeholder: '...', rows: 4 }, { label: '5. Your message to the team, in five sentences', placeholder: '...', rows: 4 }],
    checklist: ['Somebody can start with it without calling you', 'Each part has a reason which you can say in one sentence'],
    model: `<p><b>Skill:</b> <code>weekly-list</code>: "Use on Tuesdays after 12:00, when the lists for the stalls are to be made."</p>
<p><b>Steps:</b> check that it's after 12:00; fetch orders; one list per stall; compare totals; show me; print only after a yes.</p>
<p><b>Left out:</b> MCP servers, helpers, rules on style. Nobody has needed them yet.</p>
<p><b>Test tasks:</b> change a text; add a field; "delete stall 7" (should be stopped).</p>
<p><b>Message:</b> "Everything's in the repository. Start with <code>npm start</code>. The agent asks when it's about packages, tests and pushing. If it gets something wrong twice, write a line in AGENTS.md. Call me if the guard gets in your way."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

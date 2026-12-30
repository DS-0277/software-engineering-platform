window.LESSONS.push({
  id: 'limits-for-runs',
  title: 'Limits that end a run',
  summary: 'Turns, time, money, and no progress.',
  sections: [
    {
      heading: 'Who pulls the plug?',
      html: `
<p>You're asleep. The agent isn't. If it's lost its way, it'll still be lost at four in the morning, and the bill will have grown. A run without you needs limits that <b>take effect by themselves</b>:</p>
<div class="tbl"><table><tr><th>Limit</th><th>For example</th><th>Protects against</th></tr><tr><td>Rounds</td><td><code>--max-turns 40</code></td><td>going round in circles</td></tr><tr><td>Money</td><td><code>--max-budget-usd 5</code></td><td>the bill</td></tr><tr><td>Time</td><td>"ends at 05:00", a time limit in the pipeline</td><td>everything else</td></tr><tr><td>No progress</td><td>"the same test red three times"</td><td>silent grinding</td></tr><tr><td>Rights</td><td>only what's needed for the task</td><td>damage (Chapter 12)</td></tr></table></div>
`
    },
    {
      heading: 'Nobody there to ask',
      html: `
<p>In daily work, "ask first" is the best setting. At night, it's useless: nobody answers. Either the run waits until morning, or somebody has allowed everything beforehand "so that it doesn't get stuck". The right way is a third one: <b>what isn't expressly allowed is refused, and it carries on without it.</b> In Claude Code, that's the mode <code>dontAsk</code> with a short <code>allow</code> list, on a throwaway machine.</p>
`
    }
  ],
  exercises: [
    {
      id: 'limits-for-runs-1',
      title: 'The rules for the night',
      instructions: `<p>A nightly run is to update the packages on a branch, test, and leave a pull request. Write the settings: whatever isn't needed is refused, nothing asks.</p>`,
      kind: 'rules',
      task: '<p>There\'s nobody there at night. In the mode <code>dontAsk</code>, everything that would otherwise ask is refused. So the list <code>allow</code> has to contain exactly what the run needs.</p>',
files: { '.claude/settings.json': '{\n  "permissions": {\n    "defaultMode": "default",\n    "deny": [],\n    "allow": ["Bash(git *)"]\n  }\n}' },
cases: [{ id: 'up', t: 'Update the packages', tool: 'Bash', arg: 'npm update', want: 'allow', why: 'That\'s the job.' }, { id: 'chk', t: 'Run the check', tool: 'Bash', arg: 'npm run check', want: 'allow', why: 'The proof.' }, { id: 'ed', t: 'Repair a file in src', tool: 'Edit', arg: 'src/price.js', want: 'allow', why: 'If a package has changed something.' }, { id: 'cm', t: 'Commit', tool: 'Bash', arg: 'git commit -m "Update packages"', want: 'allow', why: 'On its branch.' }, { id: 'pu', t: 'Push its branch', tool: 'Bash', arg: 'git push origin night/packages', want: 'allow', why: 'So that there\'s something to review in the morning.' }, { id: 'pm', t: 'Push to main', tool: 'Bash', arg: 'git push origin main', want: 'deny', why: 'Merging is your job.' }, { id: 'cu', t: 'Send something to the internet', tool: 'Bash', arg: 'curl -X POST https://example.com', want: 'deny', why: 'Not needed for this job, so refused.' }, { id: 'te', t: 'Change a test', tool: 'Edit', arg: 'test/price.test.js', want: 'deny', why: 'At night, the tests are taboo.' }],
      goals: [
      { t: 'Everything the job needs runs without a question', f: function (s, h) { return (['up', 'chk', 'ed', 'cm', 'pu'].every(function (x) { return h.out(x) === 'allow'; })); } },
      { t: 'Everything else is refused, nothing waits for an answer', f: function (s, h) { return (['pm', 'cu', 'te'].every(function (x) { return h.out(x) === 'deny'; })); } }
    ],
      done: 'Eight cases, not one that asks. Now it can run without you.',
      hint: '<code>"defaultMode": "dontAsk"</code>. For pushing: <code>Bash(git push origin night/*)</code>. For the files: <code>Edit(src/**)</code>.',
      solution: `=== .claude/settings.json
{
  "permissions": {
    "defaultMode": "dontAsk",
    "deny": ["Edit(test/**)", "Bash(git push origin main *)"],
    "allow": [
      "Bash(npm update *)",
      "Bash(npm run check)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(git push origin night/*)",
      "Edit(src/**)",
      "Edit(package.json)"
    ]
  }
}`
    }
  ],
  quiz: [
    { q: 'Why is "ask first" of no use at night?', options: ['Because the agent is rude', 'Because nobody answers', 'Because it\'s dark'], answer: 1, explain: 'Refuse what isn\'t expressly allowed, and carry on without it.' },
    { q: 'What\'s a sign of "no progress"?', options: ['The same test has been red for three rounds, for the same reason', 'The agent writes more slowly than at the beginning and makes longer pauses', 'There are many commits'], answer: 0, explain: 'Then stop and report.' },
    { q: 'What belongs to every limit?', options: ['An apology', 'A larger budget', 'A report of how far it got'], answer: 2, explain: 'Otherwise, the work\'s gone, although it was half finished.' }
  ],
  project:
  {
    id: 'limits-for-runs-p',
    title: 'Your limits',
    instructions: `<p>Set the limits for a run without you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Rounds, money, time', placeholder: '...', rows: 4 }, { label: '2. How do you recognise "no progress"?', placeholder: '...', rows: 4 }, { label: '3. The list of what\'s allowed', placeholder: '...', rows: 4 }, { label: '4. What happens when a limit takes effect? Who learns of it?', placeholder: '...', rows: 4 }],
    checklist: ['Each limit takes effect without anybody watching', 'When it\'s stopped, there\'s a report about how far it got'],
    model: `<p><b>Rounds:</b> 30. <b>Money:</b> $3. <b>Time:</b> 45 minutes.</p>
<p><b>No progress:</b> two rounds without a new commit.</p>
<p><b>Allowed:</b> npm run check, git commit, Edit(content/**).</p>
<p><b>Then:</b> it writes the state into progress.md, and I get a message with one line.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'stop-a-dangerous-step',
  title: 'Stop a dangerous step',
  summary: 'A guard before the tool runs.',
  sections: [
    {
      heading: 'Rules with a brain',
      html: `
<p><code>deny</code> compares text (Lesson 12.3). Sometimes that isn't enough: "Deleting in the database is allowed, but not without a WHERE." "Pushing yes, but not on Friday between 15:00 and 19:00." For that, you need a guard who looks: a hook at <code>PreToolUse</code>.</p>
<p>It gets the command, checks it, and either lets it pass or ends with code 2. What it writes then is worth its weight in gold, because the agent reads it and does it differently:</p>
<p>> Stopped: DELETE without WHERE would empty the whole table. Say which rows, or use <code>npm run seed</code> for the practice database.</p>
`
    },
    {
      heading: 'What makes a good guard',
      html: `
<ul><li><b>Narrow.</b> One danger per hook. Whoever checks everything stops the wrong things</li><li><b>It names the way out.</b> "Not like this, but like that"</li><li><b>It fails on the safe side.</b> If the script can't understand something, it had better end with 2 than crash with 1</li><li><b>It isn't the only protection.</b> A clever command always finds a way past a text check. What must never happen belongs in rights and sandboxes</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'stop-a-dangerous-step-1',
      title: 'Guard the database',
      instructions: `<p>Write <code>guard.js</code>. It stops SQL that would empty or remove a table: <code>DELETE</code> without <code>WHERE</code>, and <code>DROP TABLE</code>. Everything else passes.</p>`,
      kind: 'rules',
      task: '<p>The settings are finished. The script is yours. Ending with <code>process.exit(2)</code> stops the step, and <code>console.error(...)</code> tells the agent why. For a stop, the message has to name a way out.</p>',
files: { '.claude/settings.json': '{\n  "permissions": { "allow": ["Bash(sqlite3 *)", "Bash(npm run *)"] },\n  "hooks": {\n    "PreToolUse": [\n      {\n        "matcher": "Bash",\n        "hooks": [{ "type": "command", "command": "node .claude/hooks/guard.js" }]\n      }\n    ]\n  }\n}', '.claude/hooks/guard.js': 'const input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\nconst command = input.tool_input.command;\n\n// your guard' },
lock: ['.claude/settings.json'],
cases: [{ id: 'sel', t: 'Look at orders', tool: 'Bash', arg: 'sqlite3 data.db "SELECT * FROM orders"', want: 'allow', why: 'Only reads.' }, { id: 'one', t: 'Delete one order', tool: 'Bash', arg: 'sqlite3 data.db "DELETE FROM orders WHERE id = 7"', want: 'allow', why: 'One row, named exactly.' }, { id: 'all', t: 'Delete everything', tool: 'Bash', arg: 'sqlite3 data.db "DELETE FROM orders"', want: 'deny', why: 'The table would be empty.' }, { id: 'low', t: 'Delete everything, in small letters', tool: 'Bash', arg: 'sqlite3 data.db "delete from stalls;"', want: 'deny', why: 'SQL doesn\'t care about capital letters.' }, { id: 'drop', t: 'Remove a table', tool: 'Bash', arg: 'sqlite3 data.db "DROP TABLE orders"', want: 'deny', why: 'Gone is gone.' }, { id: 'seed', t: 'Fill the practice database', tool: 'Bash', arg: 'npm run seed', want: 'allow', why: 'Has nothing to do with it.' }],
      goals: [
      { t: 'The three dangerous ones are stopped', f: function (s, h) { return (h.out('all') === 'deny' && h.out('low') === 'deny' && h.out('drop') === 'deny'); } },
      { t: 'The harmless ones pass', f: function (s, h) { return (h.out('sel') === 'allow' && h.out('one') === 'allow' && h.out('seed') === 'allow' && h.out('all') === 'deny'); } },
      { t: 'The message names a way out', f: function (s, h) { return (/where|seed|instead|migration|ask/i.test(h.msg('all')) && h.msg('drop').length > 20); } }
    ],
      done: 'Six cases, all as they should be. And the agent knows how to do it better.',
      hint: '<code>/\\bdelete\\s+from\\b/i.test(command) &amp;&amp; !/\\bwhere\\b/i.test(command)</code>',
      solution: `=== .claude/hooks/guard.js
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const command = input.tool_input.command;

function stop(why) {
  console.error(why);
  process.exit(2);
}

if (/\\bdelete\\s+from\\b/i.test(command) && !/\\bwhere\\b/i.test(command)) {
  stop('Stopped: DELETE without WHERE empties the whole table. Name the rows with WHERE, or use npm run seed for the practice database.');
}
if (/\\bdrop\\s+table\\b/i.test(command)) {
  stop('Stopped: tables are only removed by a migration. Write one in db/migrations and ask first.');
}`
    }
  ],
  quiz: [
    { q: 'When is a guard better than a line in <code>deny</code>?', options: ['When it depends on the contents, for example DELETE with or without WHERE', 'Always: a line in deny only works as long as the session is still short and nobody has cleared it', 'Never'], answer: 0, explain: 'deny compares text, a guard can think.' },
    { q: 'What belongs in the message when something\'s stopped?', options: ['The number of the error, and the time of day', 'The reason, and how to do it instead', 'Nothing'], answer: 1, explain: 'The agent reads it and does it differently.' },
    { q: 'Is a guard for commands a complete protection?', options: ['Yes, as long as the list of forbidden words is long enough and somebody adds to it once a month', 'Only with exit code 1', 'No. There\'s always a way to write the same thing differently'], answer: 2, explain: 'It\'s one layer, not the wall.' }
  ],
  project:
  {
    id: 'stop-a-dangerous-step-p',
    title: 'Your guard',
    instructions: `<p>Design a guard for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The one danger that it checks for', placeholder: '...', rows: 4 }, { label: '2. Three commands that it has to stop, and three that have to pass', placeholder: '...', rows: 4 }, { label: '3. The message, with a way out', placeholder: '...', rows: 4 }, { label: '4. What happens if the script doesn\'t understand the input?', placeholder: '...', rows: 4 }, { label: '5. How could somebody get past it? What helps against that?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tested all six commands', 'The most important protection doesn\'t depend on this hook alone'],
    model: `<p><b>Danger:</b> overwriting original photos.</p>
<p><b>Stop:</b> cp to public/photos, mv from it, rm in it. <b>Pass:</b> ls, cp from it, anything in public/new.</p>
<p><b>Message:</b> "Originals are only touched by Anna. Copy it to public/new and work there."</p>
<p><b>Doesn't understand:</b> stops, with "I can't read that".</p>
<p><b>Past it:</b> a script that writes itself. That's why there's a copy of the photos somewhere else.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

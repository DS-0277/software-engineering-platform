window.LESSONS.push({
  id: 'tidy-after-each-edit',
  title: 'Tidy after each edit',
  summary: 'Formatting and quick checks by themselves.',
  sections: [
    {
      heading: 'The first hook',
      html: `
<p>The most popular one of all: whenever a file has been changed, the formatter runs over it. From then on, no diff contains spaces any more, only content.</p>
<p><code>matcher</code> says which tools it's about. <code>Edit|Write</code> means: only when something has been written. Without a matcher, it would fire after every reading as well.</p>
`,
      examples: [
        { caption: '.claude/settings.json', noRun: true, lang: 'json', code: `{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "node .claude/hooks/tidy.js" }] }
    ]
  }
}` }
      ]
    },
    {
      heading: 'Small and fast',
      html: `
<p>After every change means: fifty times in an afternoon. So</p>
<ul><li><b>only the one file,</b> not the whole project</li><li><b>under a second.</b> The complete check belongs at the end (Lesson 16.4)</li><li><b>silent when all is well.</b> Each line it prints lands on the shelf</li><li><b>not for everything.</b> Pictures and lock files don't need a formatter</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'tidy-after-each-edit-1',
      title: 'Your first hook',
      instructions: `<p>Write <code>tidy.js</code>: after each change to a <code>.js</code> or <code>.css</code> file, it runs <code>npx prettier --write</code> with this one file. For other files, it does nothing.</p>`,
      kind: 'rules',
      task: '<p>The hook is already registered in the settings, but for the wrong moment, and the script is still empty. The bench really runs it.</p>',
files: { '.claude/settings.json': '{\n  "hooks": {\n    "PreToolUse": [\n      {\n        "matcher": "Read",\n        "hooks": [{ "type": "command", "command": "node .claude/hooks/tidy.js" }]\n      }\n    ]\n  }\n}', '.claude/hooks/tidy.js': 'const { execSync } = require(\'child_process\');\nconst input = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\'));\nconst file = input.tool_input.file_path;\n\n// run prettier for this one file, if it is .js or .css' },
cases: [{ id: 'js', t: 'src/price.js was changed', ev: 'PostToolUse', tool: 'Edit', arg: 'src/price.js', want: 'run', ran: 'src/price.js', why: 'prettier has to run for this file.' }, { id: 'css', t: 'src/style.css was written', ev: 'PostToolUse', tool: 'Write', arg: 'src/style.css', want: 'run', ran: 'src/style.css', why: 'New files count as well.' }, { id: 'png', t: 'public/bread.png was written', ev: 'PostToolUse', tool: 'Write', arg: 'public/bread.png', want: 'nothing', why: 'A picture isn\'t formatted.' }, { id: 'read', t: 'src/price.js was read', ev: 'PostToolUse', tool: 'Read', arg: 'src/price.js', want: 'nothing', why: 'Nothing has changed.' }],
      goals: [
      { t: 'After a change to .js and .css, prettier runs for exactly this file', f: function (s, h) { return (h.out('js') === 'run' && h.out('css') === 'run' && h.ran('js').some(function (x) { return /prettier/.test(x) && /src\/price\.js/.test(x); })); } },
      { t: 'With pictures and when reading, nothing happens', f: function (s, h) { return (h.out('png') === 'nothing' && h.out('read') === 'nothing' && h.out('js') === 'run'); } }
    ],
      done: 'From now on, nobody ever writes "please format" again.',
      hint: '<code>PostToolUse</code>, <code>"matcher": "Edit|Write"</code>, and in the script <code>if (/\\.(js|css)$/.test(file)) execSync(...)</code>.',
      solution: `=== .claude/settings.json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "node .claude/hooks/tidy.js" }]
      }
    ]
  }
}
=== .claude/hooks/tidy.js
const { execSync } = require('child_process');
const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const file = input.tool_input.file_path;

if (/\\.(js|css)$/.test(file)) execSync('npx prettier --write ' + JSON.stringify(file));`
    }
  ],
  quiz: [
    { q: 'Which matcher fits for formatting?', options: ['None, then it fires for everything', '<code>Edit|Write</code>', '<code>Read</code>'], answer: 1, explain: 'Only when something has been written.' },
    { q: 'Why shouldn\'t the complete test suite run after every change?', options: ['Because tests are pointless', 'Hooks may only start programs that finish within a second, and test suites are forbidden', 'It would hold up every small step. After each change, only something quick'], answer: 2, explain: 'The whole check belongs at the end.' },
    { q: 'What should the hook print when everything\'s fine?', options: ['Nothing', '"Everything\'s fine!"', 'The whole file'], answer: 0, explain: 'Each line costs space on the shelf.' }
  ],
  project:
  {
    id: 'tidy-after-each-edit-p',
    title: 'Your tidy-up hook',
    instructions: `<p>Set up a hook that tidies after each change.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which tool does the tidying? How long does it take for one file?', placeholder: '...', rows: 4 }, { label: '2. The matcher and the kinds of files', placeholder: '...', rows: 4 }, { label: '3. What does it print when all is well?', placeholder: '...', rows: 4 }, { label: '4. How did you test it?', placeholder: '...', rows: 4 }],
    checklist: ['It takes under a second', 'I\'ve seen it run once, with a deliberately untidy file'],
    model: `<p><b>Tool:</b> prettier, 0.4 s.</p>
<p><b>Matcher:</b> Edit|Write, only .js, .css and .json.</p>
<p><b>Prints:</b> nothing.</p>
<p><b>Tested:</b> asked the agent for a line with five spaces in front. Gone at once.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

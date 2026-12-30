window.LESSONS.push({
  id: 'claude-code',
  title: 'Claude Code',
  summary: 'Its parts, its modes, and what it\'s strong at.',
  sections: [
    {
      heading: 'What it is',
      html: `
<p><b>Claude Code</b> comes from Anthropic. It started in the terminal and now also lives in VS Code and JetBrains editors, in a desktop app and on the web. The examples in this course use it, mainly because nearly every idea in the course has a file or a command here that you can point at.</p>
`
    },
    {
      heading: 'The parts you\'ll meet',
      html: `
<div class="tbl"><table><tr><th>What</th><th>Where it lives</th><th>Chapter</th></tr><tr><td>Instructions for the project</td><td><code>CLAUDE.md</code>, or <code>AGENTS.md</code> if there's no <code>CLAUDE.md</code></td><td>7</td></tr><tr><td>Permissions, hooks, settings</td><td><code>.claude/settings.json</code></td><td>12, 16</td></tr><tr><td>Skills: instructions for one kind of job</td><td><code>.claude/skills/</code></td><td>15</td></tr><tr><td>Helpers with their own desk</td><td><code>.claude/agents/</code></td><td>17</td></tr><tr><td>Commands inside the session</td><td><code>/clear</code>, <code>/context</code>, <code>/rewind</code>, <code>/usage</code> and more</td><td>3, 6</td></tr></table></div>
`
    },
    {
      heading: 'Modes: how much it may do alone',
      html: `
<p>With <b>Shift+Tab</b> you change the mode while you work:</p>
<ul><li><b>Manual:</b> asks before it changes a file or runs something that isn't on your list</li><li><b>Accept edits:</b> files are changed without asking, commands still get asked for</li><li><b>Plan:</b> looks and thinks, changes nothing</li><li><b>Auto:</b> a second model looks at each action and stops risky ones, such as a forced push or a change to the live system</li></ul>
<p>There's also a mode that skips all questions. It's meant for throwaway machines only, and its command says so: <code>--dangerously-skip-permissions</code>.</p>
`,
      tip: 'For your first weeks: plan mode to look around, manual mode to work. When you notice that you\'ve said yes to the same harmless command ten times, that\'s the moment for Lesson 3.5.'
    }
  ],
  exercises: [
    {
      id: 'claude-code-1',
      title: 'You want to know whether a plan makes sense before anything changes',
      instructions: `<p>Which mode do you take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Accept edits, I can undo it later', why: 'You could. But then you\'d be reading code instead of five sentences.' },
      { text: 'Skip all questions, it\'s faster', why: 'That\'s for machines that you\'d throw away.' },
      { text: 'Auto: it notices bad ideas and stops before they do any harm', why: 'It stops <i>dangerous</i> actions. A plan that builds the wrong thing isn\'t dangerous, just wrong.' },
      { text: 'Plan: it reads and proposes, and no file is touched', why: 'Then you read the plan, correct it, and only then let it go.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'How do you change the mode in Claude Code while you work?', options: ['With Shift+Tab', 'By installing it again', 'In the browser\'s settings'], answer: 0, explain: 'The current mode is shown near the input.' },
    { q: 'What does auto mode do?', options: ['It says yes to everything that you\'ve allowed at some time', 'A second model looks at actions and stops the risky ones', 'It writes automatic tests'], answer: 1, explain: 'That lowers the risk. It doesn\'t replace limits (Chapter 12).' },
    { q: 'Where do the project\'s permissions and hooks live?', options: ['In README.md, below the heading "Agents"', 'In the model', 'In .claude/settings.json'], answer: 2, explain: 'A file in the project, so the whole team shares it.' }
  ],
  project:
  {
    id: 'claude-code-p',
    title: 'Try it for real: a first look',
    instructions: `<p>Optional, if you have an account. Otherwise, answer the questions from the screen in this lesson.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. I started it in a folder where nothing can break. Which one?', placeholder: '...', rows: 4 }, { label: '2. The mode it started in, and how I could see that', placeholder: '...', rows: 4 }, { label: '3. I asked "What is in this folder, and what is it for?" What was right, what was wrong?', placeholder: '...', rows: 4 }, { label: '4. What did it want to run? What did I allow?', placeholder: '...', rows: 4 }],
    checklist: ['The folder holds no secrets and is under version control', 'I can say where the current mode is shown'],
    model: `<p><b>Folder:</b> a copy of my old quiz page, with Git.</p>
<p><b>Mode:</b> Auto. It says so under the input line. I switched to Manual.</p>
<p><b>Answer:</b> "A quiz about birds in one HTML file." Right. "The answers are stored in a database." Wrong, they're in a list at the bottom. A good reminder to check.</p>
<p><b>It wanted to run:</b> <code>ls</code> and <code>git log</code>. Both only look. Allowed.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'agents-and-claude-md',
  title: 'AGENTS.md and CLAUDE.md',
  summary: 'Who reads which file, and which one wins.',
  sections: [
    {
      heading: 'A note on the door',
      html: `
<p>Somebody new comes into the workshop every morning. Clever, but with no idea of your house. So you hang a note on the door: "Test with <code>npm test</code>. Prices are in cents. Leave the old drawer alone." Every new session reads this note before it does anything else.</p>
<p>In the project, this note is a file. For a while, every tool had its own. By now, most have agreed on <b>AGENTS.md</b>.</p>
`
    },
    {
      heading: 'The rules, as of December 2026',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>Reads</th><th>Worth knowing</th></tr><tr><td>Claude Code</td><td><code>CLAUDE.md</code>, otherwise <code>AGENTS.md</code></td><td>If there's a <code>CLAUDE.md</code> or <code>CLAUDE.local.md</code> in the folder, <code>AGENTS.md</code> isn't read there by itself</td></tr><tr><td>Codex</td><td><code>AGENTS.md</code></td><td><code>AGENTS.override.md</code> goes first. Only the first 32 KiB count</td></tr><tr><td>Grok Build</td><td><code>AGENTS.md</code>, <code>CLAUDE.md</code> and <code>.grok/rules/</code></td><td>Rules can be tied to certain files</td></tr></table></div>
<p>For a team with several tools: <b>one file, not three.</b> Write everything into <code>AGENTS.md</code>. If you need a <code>CLAUDE.md</code> for Claude Code as well, one line in it is enough: <code>@AGENTS.md</code>. That pulls the other one in.</p>
`,
      examples: [
        { caption: 'CLAUDE.md, the whole file', noRun: true, lang: 'markdown', code: `@AGENTS.md

## Only for Claude Code
Before large changes, use plan mode.` }
      ],
      tip: 'Test what really arrives: start a session and ask "Which project instructions do you have in front of you? Name the files." In Claude Code, <code>/memory</code> shows the list.'
    }
  ],
  exercises: [
    {
      id: 'agents-and-claude-md-1',
      title: 'The first note on the door',
      instructions: `<p>Write a first <code>AGENTS.md</code> for Market Day. Short! Five things that nobody could guess.</p>`,
      kind: 'doc',
      title: 'AGENTS.md',
facts: '<b>What a newcomer has to know</b><ul><li>All checks: <code>npm run check</code>. One test: <code>npm test -- price</code></li><li>All prices in whole cents, never with a decimal point</li><li>Times are hours since Monday 0:00, so Friday 18:00 is 114</li><li><code>src/old-orders.js</code> is being replaced: don\'t copy from it, don\'t change it</li><li>New pages like <code>src/pages/cheese.js</code></li></ul>',
parts: [
  { id: 'run', label: 'Commands', rows: 2, need: [[['npm run check'], 'The command for all checks'], [['npm test --'], 'The command for a single test'], [{ max: 25 }, 'At most 25 words']] },
  { id: 'rules', label: 'Unusual rules', rows: 3, need: [[['cent'], 'Prices'], [['114', 'monday'], 'Times'], [{ max: 35 }, 'At most 35 words']] },
  { id: 'where', label: 'Examples and traps', rows: 3, need: [[['cheese.js'], 'The good example'], [['old-orders'], 'The trap'], [{ max: 35 }, 'At most 35 words']] }],
check: ['There\'s nothing in it that\'s true for every project'],
      solution: `run: All checks: npm run check. One test: npm test -- price
rules: Prices are whole cents, never decimals. Times are hours since Monday 0:00: Friday 18:00 is 114.
where: Build new pages like src/pages/cheese.js. src/old-orders.js is being replaced: don't copy from it, don't change it.`
    }
  ],
  quiz: [
    { q: 'Your team uses three tools. What\'s the simplest solution?', options: ['Three files with the same text', 'One AGENTS.md, and where needed, a CLAUDE.md with the line @AGENTS.md', 'No file, everybody explains it themselves'], answer: 1, explain: 'Three copies are three versions after a week.' },
    { q: 'In Claude Code, there\'s a CLAUDE.md and an AGENTS.md in the folder. What happens?', options: ['Only CLAUDE.md is read by itself, so it should pull in the other one', 'Both are read, and if they contradict each other, the longer one counts', 'Neither is read'], answer: 0, explain: 'That surprises many people. Ask the agent what it has in front of it.' },
    { q: 'When does an agent read the project instructions?', options: ['Only when you mention them', 'Once a week', 'At the start of every session'], answer: 2, explain: 'That\'s why every line in it costs something every time.' }
  ],
  project:
  {
    id: 'agents-and-claude-md-p',
    title: 'Your note on the door',
    instructions: `<p>Write the first version for a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Commands: check everything, run one test, start', placeholder: '...', rows: 4 }, { label: '2. Two or three rules that would surprise a newcomer', placeholder: '...', rows: 4 }, { label: '3. A good example and a trap', placeholder: '...', rows: 4 }, { label: '4. The name of the file, and who reads it', placeholder: '...', rows: 4 }, { label: '5. Test: what does the agent say it has in front of it?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on half a screen', 'The commands really work, I\'ve just tried them'],
    model: `<p><b>Commands:</b> <code>npm start</code>, <code>npm run check</code>, one test: <code>npm test -- list</code>.</p>
<p><b>Rules:</b> dates are always stored as 2026-12-29. Bird names come from birds.json, never typed in.</p>
<p><b>Example:</b> list.js. <b>Trap:</b> <code>import/</code> is a copy from another project.</p>
<p><b>File:</b> AGENTS.md. Both of my tools read it.</p>
<p><b>Test:</b> it named the file and all three rules.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'folder-rules',
  title: 'Rules for one folder',
  summary: 'Local, personal and shared rules.',
  sections: [
    {
      heading: 'Not everything concerns everybody',
      html: `
<p>The rule about the scales only matters in the folder for the scales. Your love of short answers only concerns you. And that you aren't allowed to push to <code>main</code> concerns everybody in the company. So there are several places:</p>
<div class="tbl"><table><tr><th>Place</th><th>Applies to</th><th>In Git?</th></tr><tr><td><code>AGENTS.md</code> at the top</td><td>the whole project</td><td>yes</td></tr><tr><td><code>src/scales/AGENTS.md</code></td><td>work in this folder</td><td>yes</td></tr><tr><td><code>.claude/rules/pages.md</code> with paths</td><td>files that match a pattern</td><td>yes</td></tr><tr><td><code>CLAUDE.local.md</code></td><td>you, in this project</td><td>no</td></tr><tr><td><code>~/.claude/CLAUDE.md</code> or <code>~/.codex/AGENTS.md</code></td><td>you, everywhere</td><td>no</td></tr></table></div>
<p>The advantage: what's in a folder only lands on the shelf when the agent is working there. So the top file stays short.</p>
`,
      examples: [
        { caption: '.claude/rules/pages.md', noRun: true, lang: 'markdown', code: `---
paths:
  - "src/pages/**"
---
Every page shows a sentence when its list is empty.
Escape everything that people have typed in.` }
      ]
    },
    {
      heading: 'Which one wins?',
      html: `
<p>All those that apply are read, from general to particular. If they contradict each other, usually the closest one wins. <b>Usually.</b> A model weighs up texts. It doesn't work through a table. So avoid contradictions, and don't rely on the order. What must hold in any case gets enforced (Chapter 12).</p>
`,
      tip: 'One trap: in Claude Code, a <code>CLAUDE.local.md</code> counts as project instructions. If it\'s there and there\'s no <code>CLAUDE.md</code>, then <code>AGENTS.md</code> isn\'t read any more. In that case, add a <code>CLAUDE.md</code> with <code>@AGENTS.md</code>.'
    }
  ],
  exercises: [
    {
      id: 'folder-rules-1',
      title: 'Put each rule in its place',
      instructions: `<p>Five rules, five places. Write for each rule the file it belongs in.</p>`,
      kind: 'doc',
      title: 'Where does it go?',
facts: '<b>The places</b><ul><li><code>AGENTS.md</code></li><li><code>src/scales/AGENTS.md</code></li><li><code>.claude/rules/tests.md</code> (paths: test/**)</li><li><code>CLAUDE.local.md</code></li><li><code>~/.claude/CLAUDE.md</code></li></ul>',
parts: [
  { id: 'a', label: 'Prices are whole cents', rows: 1, need: [[function (t) { return /(^|\s)`?AGENTS\.md/.test(t) && !/scales/.test(t); }, 'The place that everybody reads']] },
  { id: 'b', label: 'Keep the line ends of the export', rows: 1, need: [[['src/scales/AGENTS.md'], 'Only where it matters']] },
  { id: 'c', label: 'Tests: one sentence for each name', rows: 1, need: [[['.claude/rules/tests.md', 'rules/tests'], 'Only for files that match']] },
  { id: 'd', label: 'My test server runs on port 4001', rows: 1, need: [[['CLAUDE.local.md'], 'Only you, only here']] },
  { id: 'e', label: 'Answer me briefly, please', rows: 1, need: [[['~/.claude'], 'Only you, but everywhere']] }],
      solution: `a: AGENTS.md
b: src/scales/AGENTS.md
c: .claude/rules/tests.md
d: CLAUDE.local.md
e: ~/.claude/CLAUDE.md`
    }
  ],
  quiz: [
    { q: 'A rule only matters in src/scales. Where does it go?', options: ['At the top, to be on the safe side', 'In a file in that folder, or a rule with this path', 'In every brief'], answer: 1, explain: 'Then it only takes up space when it\'s needed.' },
    { q: '"Answer me briefly" is your personal taste. Where does it go?', options: ['In your personal file in the home folder', 'In AGENTS.md, for everybody', 'In package.json'], answer: 0, explain: 'Your colleague may like long explanations.' },
    { q: 'Two rules contradict each other. What do you do?', options: ['Rely on the closest one winning', 'Add a third one that decides', 'Get rid of the contradiction'], answer: 2, explain: 'A model weighs things up, it doesn\'t work through a table.' }
  ],
  project:
  {
    id: 'folder-rules-p',
    title: 'Spread your rules',
    instructions: `<p>Sort the rules of your project into places.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For everybody, everywhere in the project', placeholder: '...', rows: 4 }, { label: '2. Only for one folder or one kind of file', placeholder: '...', rows: 4 }, { label: '3. Only for me', placeholder: '...', rows: 4 }, { label: '4. How much shorter does the top file get?', placeholder: '...', rows: 4 }],
    checklist: ['Personal things aren\'t in Git', 'No rule is in two places'],
    model: `<p><b>Everybody:</b> check command, date format, example file.</p>
<p><b>Folder:</b> import/: "comes from outside, don't change". Tests: "use the three birds from test-data".</p>
<p><b>Me:</b> "Explain unknown words." In my home folder, for all projects.</p>
<p><b>Shorter:</b> from 44 lines to 26.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

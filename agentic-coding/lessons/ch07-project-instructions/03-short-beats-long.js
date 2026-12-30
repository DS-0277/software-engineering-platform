window.LESSONS.push({
  id: 'short-beats-long',
  title: 'Short beats long',
  summary: 'What studies found, and the price of too much text.',
  sections: [
    {
      heading: 'Two studies, two answers',
      html: `
<p>In 2026, two studies looked at whether instruction files help.</p>
<ul><li>One of them tested agents on real tasks, with and without such files. Files <b>written by a model</b> made the result slightly worse, those written by people helped only a little, and the costs rose by more than 20% each time. (arXiv 2602.11988)</li><li>The other one looked at 124 pull requests. With <code>AGENTS.md</code>, the median running time was <b>about 29% shorter</b>, with a similar rate of completion. (arXiv 2601.20404)</li></ul>
<p>How does that fit together? They measured different things, in different projects. What both have in common: a file isn't good <b>because it's there</b>. It's good if there's something in it that the agent can't find out by itself. The Thoughtworks Technology Radar of November 2026 lists "agent instruction bloat", the swelling of these files, under Caution.</p>
`
    },
    {
      heading: 'Why long files harm',
      html: `
<ol><li>They're loaded in <b>every</b> session, even for a typing error</li><li>The more rules there are, the less weight each one has</li><li>Nobody maintains them. After three months, half of it is wrong</li><li>They contradict each other, and the agent chooses</li></ol>
<p>The maker of Claude Code recommends <b>fewer than 200 lines</b>. For most projects, 30 to 60 are enough.</p>
`,
      tip: 'Never let <code>/init</code> or an agent write the file and leave it like that. Take what it writes as a draft, and cross out everything that it found out by looking. It\'ll find it again next time.'
    }
  ],
  exercises: [
    {
      id: 'short-beats-long-1',
      title: 'From 200 lines to 30',
      instructions: `<p>Somebody has collected rules for half a year. Here's the worst part. Write down only what has to stay.</p>`,
      kind: 'doc',
      title: 'AGENTS.md, cut down',
facts: '<b>Lines 41 to 58 of 212</b><ol><li>Always write clean, readable code.</li><li>We use Node and SQLite. The folder src contains the source code.</li><li>IMPORTANT!!! Never use floating point for prices, whole cents only.</li><li>Use const instead of var. Two spaces. Semicolons.</li><li>Run npm run check before you say that you\'re done.</li><li>Think step by step.</li><li>src/pages contains the pages. test contains the tests.</li><li>The export for the scales (src/scales.js) must keep its line ends exactly as they are, the device can\'t read anything else.</li><li>The start page is being rebuilt at the moment, please wait until 3 October.</li><li>Prices may have decimals in the export for the tax office.</li></ol>',
parts: [
  { id: 'keep', label: 'What stays', hint: 'Three or four lines', rows: 5, need: [[['cent'], 'The rule about prices'], [['tax'], 'And its one exception, in the same line'], [['npm run check'], 'The command before "done"'], [['scales'], 'The trap with the scales'], [['because', 'device', 'can\'t read', 'cannot read'], 'Its reason'], [{ max: 60 }, 'At most 60 words'], [{ not: ['clean', 'step by step', 'IMPORTANT', 'October'] }, 'Nothing that\'s true everywhere, nothing shouted, nothing out of date']] },
  { id: 'move', label: 'What goes elsewhere: const, spaces, semicolons', hint: 'Who can do this better than a rule?', rows: 2, need: [[['format', 'lint'], 'The tool that takes care of it']] }],
      solution: `keep: Prices are whole cents. Only the export for the tax office has decimals.
+ Run npm run check before you say that you're done.
+ src/scales.js must keep its line ends exactly as they are, because the device can't read anything else.
move: The formatter and the linter do that, no rule needed.`
    }
  ],
  quiz: [
    { q: 'What did the two studies show together?', options: ['Such files are useless', 'The longer the file, the better: every additional line saved the agents time and made results better', 'A file helps when it contains what the agent can\'t find out itself'], answer: 2, explain: 'The numbers differ because different things were measured.' },
    { q: 'What do you do with "two spaces, semicolons"?', options: ['Leave it to a formatter', 'Write it in capital letters', 'Repeat it in each brief'], answer: 0, explain: 'A tool does it every time, for nothing.' },
    { q: 'Why does the 150th rule harm the first one?', options: ['The computer gets slower', 'All of them share the agent\'s attention', 'It overwrites the first one'], answer: 1, explain: 'Whoever underlines everything has underlined nothing.' }
  ],
  project:
  {
    id: 'short-beats-long-p',
    title: 'A diet',
    instructions: `<p>Put a file with instructions on a diet. Your own, or a long one from an open source project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Lines before', placeholder: '...', rows: 4 }, { label: '2. Crossed out because the agent sees it anyway', placeholder: '...', rows: 4 }, { label: '3. Crossed out because a tool can do it better', placeholder: '...', rows: 4 }, { label: '4. Contradictions found', placeholder: '...', rows: 4 }, { label: '5. Lines afterwards', placeholder: '...', rows: 4 }],
    checklist: ['Afterwards, there are fewer than 60 lines', 'I\'ve tried one task with the short version'],
    model: `<p><b>Before:</b> 187.</p>
<p><b>Sees it anyway:</b> folders, frameworks, versions: 61 lines.</p>
<p><b>Tool:</b> spaces, quotation marks, order of the imports: 34 lines.</p>
<p><b>Contradiction:</b> "always write a comment" and "no comments".</p>
<p><b>After:</b> 44. The same task as last week took nine steps instead of fourteen. One attempt proves nothing, but it's a start.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

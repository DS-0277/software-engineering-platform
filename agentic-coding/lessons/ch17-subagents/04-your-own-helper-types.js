window.LESSONS.push({
  id: 'your-own-helper-types',
  title: 'Your own helper types',
  summary: 'A reviewer, a searcher, a tester with their own tools.',
  sections: [
    {
      heading: 'A job description',
      html: `
<p>If you keep sending off the same kind of helper, write it down. In Claude Code, that's a file in <code>.claude/agents/</code>, in Codex a <code>.toml</code> in <code>.codex/agents/</code>:</p>
`,
      examples: [
        { caption: '.claude/agents/access-checker.md', noRun: true, lang: 'markdown', code: `---
name: access-checker
description: Checks changes for holes in access rights. Use it
  after every change to pages for stallholders or the organiser.
tools: Read, Grep, Glob
model: opus
---

You check one single thing: can somebody see or change something
that isn't theirs?

For each page and each request: who may do this? Where is that
checked? What if I put a different number in the address?

Report at most five findings: file, line, how to do it, how bad.
Nothing about style. If you find nothing, say what you've looked at.` }
      ]
    },
    {
      heading: 'The three dials',
      html: `
<ol><li><b>The description</b> says when it's used (as with a skill, Lesson 15.3)</li><li><b>The tools</b> are its limits. A reviewer that can only read can't "quickly repair" anything. That isn't mistrust, it's a clear role</li><li><b>The model</b> fits the job. A searcher can be small and fast. For the reviewer, the best is just good enough</li></ol>
`
    },
    {
      heading: 'What makes a good type',
      html: `
<p><b>One job.</b> "Checks access rights" finds more than "checks everything". And a role alone doesn't help: "You are a world-famous expert with 30 years of experience" is decoration. The questions that it asks are what matters.</p>
`,
      tip: 'Two or three types are plenty: a reviewer for what hurts you the most, and perhaps a searcher for your project. The rest is done by the built-in ones.'
    }
  ],
  exercises: [
    {
      id: 'your-own-helper-types-1',
      title: 'Your reviewer',
      instructions: `<p>Market Day calculates with money. Write a helper type that checks changes to prices and totals.</p>`,
      kind: 'doc',
      title: '.claude/agents/money-checker.md',
facts: '<b>What has gone wrong before</b><ul><li>Prices with a decimal point instead of whole cents</li><li>Rounded too early: 350 g for $7.00 instead of $8.40</li><li>The page showed a different total from the email</li><li>Zero and negative quantities got through</li></ul><p>It should only check, not repair. It\'s used after each change to prices, totals or refunds.</p>',
parts: [
  { id: 'desc', label: 'description', rows: 2, need: [[['price', 'total', 'money'], 'What it checks'], [['use it', 'after every', 'after each', 'when'], 'When it\'s used']] },
  { id: 'tools', label: 'tools', hint: 'From: Read, Grep, Glob, Edit, Write, Bash', rows: 1, need: [[['read'], 'It has to be able to read'], [{ not: ['edit', 'write'] }, 'It can\'t change anything']] },
  { id: 'ask', label: 'What it looks at', rows: 4, need: [[['cent'], 'Whole cents'], [['round'], 'Rounding: when, how often?'], [['zero', 'negative', '0'], 'The edges'], [['same', 'email', 'everywhere'], 'The same total everywhere?']] },
  { id: 'back', label: 'The report', rows: 2, need: [[['line'], 'File and line'], [['example', 'number', 'input'], 'An example with numbers'], [['nothing', 'none', 'no findings'], 'What if all is well?']] }],
check: ['No praise for its 30 years of experience', 'It has exactly one job'],
      solution: `desc: Checks changes to prices, totals and refunds. Use it after every change that calculates with money.
tools: Read, Grep, Glob
ask: Are all amounts whole cents? Is there rounding only once, at the end?
+ What happens with zero, with negative quantities, with 50 g and with 1.95 kg?
+ Is it the same total on the page, in the email and in the stall's list?
back: At most five findings with file and line, each with an example: input, expected, actual. If there are no findings, say what you've checked.`
    }
  ],
  quiz: [
    { q: 'Why does a reviewer only get tools for reading?', options: ['So that its role is clear: it reports, and doesn\'t repair on the side', 'Because reading is cheaper, and a reviewer has to look at a great many files each day', 'Because writing is broken'], answer: 0, explain: 'Whoever repairs begins to defend.' },
    { q: 'What does "You are a world-famous expert" bring?', options: ['Twice as many findings, because the model then tries harder', 'Hardly anything. The questions it asks are what matters', 'Better manners'], answer: 1, explain: 'Concrete questions from real mistakes.' },
    { q: 'Which model for a helper that only searches for places?', options: ['The largest one, always', 'None', 'A small, fast one'], answer: 2, explain: 'For reviewing, on the other hand, the best is just good enough.' }
  ],
  project:
  {
    id: 'your-own-helper-types-p',
    title: 'A type for your project',
    instructions: `<p>Design the helper that you'd need the most.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The one job', placeholder: '...', rows: 4 }, { label: '2. Which mistakes of the past does it look for?', placeholder: '...', rows: 4 }, { label: '3. Tools and model, with a reason', placeholder: '...', rows: 4 }, { label: '4. The report', placeholder: '...', rows: 4 }, { label: '5. Try it on an old change with a known mistake. Did it find it?', placeholder: '...', rows: 4 }],
    checklist: ['It has only the tools that it needs', 'I\'ve tested it with a mistake that I knew'],
    model: `<p><b>Job:</b> checks dates and times.</p>
<p><b>Looks for:</b> the wrong hour in summer, beginning instead of admission, the American way of writing dates.</p>
<p><b>Tools:</b> Read, Grep. Medium model, because it's few files.</p>
<p><b>Report:</b> place, example date, what comes out, what should come out.</p>
<p><b>Test:</b> it found the summer time bug of May. And a new one!</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

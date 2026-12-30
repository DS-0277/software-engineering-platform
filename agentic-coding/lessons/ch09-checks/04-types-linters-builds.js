window.LESSONS.push({
  id: 'types-linters-builds',
  title: 'Types, linters and builds',
  summary: 'Fast, cheap signals.',
  sections: [
    {
      heading: 'A row of sieves',
      html: `
<p>Tests are the finest sieve, but not the first one. Before that come three coarse ones that find mistakes in seconds, without anybody having written an example:</p>
<ol><li><b>Formatter:</b> makes everything look the same. Finds no mistakes, but takes 200 meaningless lines out of the diff</li><li><b>Linter:</b> finds suspicious patterns. A variable that nobody uses, a promise that nobody waits for</li><li><b>Type check:</b> finds wrong names, missing fields, forgotten cases</li><li><b>Build:</b> does it fit together at all?</li><li><b>Tests:</b> does it do the right thing?</li></ol>
<p>For agents, this is worth gold. An <b>invented function</b> (Lesson 10.3) doesn't survive the type check for a second. And the message says straight away where.</p>
`
    },
    {
      heading: 'Quick first',
      html: `
<p>Order them by time: what takes 2 seconds comes before what takes 2 minutes. The agent stops at the first red one and repairs it. And it may run a <b>single</b> test while working, and all of them only at the end.</p>
`,
      examples: [
        { caption: 'package.json', noRun: true, lang: 'json', code: `{
  "scripts": {
    "format": "prettier --write .",
    "lint": "eslint .",
    "types": "tsc --noEmit",
    "test": "node --test",
    "check": "prettier --check . && npm run lint && npm run types && npm test"
  }
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'types-linters-builds-1',
      title: 'Which sieve catches it first?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Formatter', 'Linter', 'Type check', 'Test'],
      items: [
      { text: 'Four spaces here, two there', bucket: 'Formatter', why: 'Nothing for people to talk about' },
      { text: 'if (stall = \'cheese\') with one equals sign', bucket: 'Linter', why: 'Allowed, but almost always a mistake' },
      { text: 'order.quantiy instead of quantity', bucket: 'Type check', why: 'There\'s no such field' },
      { text: 'openTill() is called without the amount', bucket: 'Type check', why: 'Something\'s missing that has to be there' },
      { text: 'The discount begins at 4 instead of 3', bucket: 'Test', why: 'Everything\'s allowed, only wrong' },
      { text: '18:00 sharp is refused', bucket: 'Test', why: 'Only an example knows that' }
    ]
    }
  ],
  quiz: [
    { q: 'Which sieve finds an invented function name first?', options: ['The formatter', 'The type check', 'The review on Friday'], answer: 1, explain: 'In seconds, with file and line.' },
    { q: 'In what order do the checks run?', options: ['The quick ones first', 'Alphabetically', 'The most important ones last'], answer: 0, explain: 'Then the agent learns of a mistake after 2 seconds instead of 2 minutes.' },
    { q: 'Why can\'t a type check replace tests?', options: ['It\'s too slow, so it can only be run once a day and never after each single change', 'It can only do numbers', 'It knows whether something fits together, not whether it\'s what you wanted'], answer: 2, explain: '<code>&gt; 3</code> and <code>&gt;= 3</code> both fit.' }
  ],
  project:
  {
    id: 'types-linters-builds-p',
    title: 'Your sieves',
    instructions: `<p>See which sieves your project has, and which are missing.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Formatter, linter, types, build, tests: what\'s there, how long does each take?', placeholder: '...', rows: 4 }, { label: '2. Which one is missing and would help most?', placeholder: '...', rows: 4 }, { label: '3. In what order do they run?', placeholder: '...', rows: 4 }, { label: '4. The last mistake that slipped through: which sieve should have caught it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve measured the times', 'The quick ones come first'],
    model: `<p><b>There:</b> formatter 1 s, linter 3 s, tests 9 s. No types.</p>
<p><b>Missing:</b> types. I'll begin with comments in JSDoc and <code>checkJs</code>, without rebuilding anything.</p>
<p><b>Order:</b> formatter, linter, tests.</p>
<p><b>Last mistake:</b> <code>song.titel</code>. Types would have said so while I was typing.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

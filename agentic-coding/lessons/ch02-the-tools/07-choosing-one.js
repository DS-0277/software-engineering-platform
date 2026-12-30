window.LESSONS.push({
  id: 'choosing-one',
  title: 'Choosing one',
  summary: 'Needs first, then price, then taste, and a way out.',
  sections: [
    {
      heading: 'First what must not be',
      html: `
<p>Before you compare anything, cross out what can't work. Four questions decide most of it:</p>
<ol><li><b>May the code leave the house?</b> Look at your contract or ask. For each maker: is my code used for training, and for how long is it kept?</li><li><b>Where do I work?</b> If you live in a terminal, you won't be happy with an editor, and the other way round</li><li><b>What do the others in the team use?</b> Shared rules are worth more than the last five percent of a benchmark</li><li><b>What does it cost in an ordinary month?</b> Not in the free week</li></ol>
`
    },
    {
      heading: 'Then weigh what\'s left',
      html: `
<p>For the rest, there's no "best". There's only "best for these needs". Give each need a weight, look at the scores, and then test the first two for a week each, with your own work.</p>
`
    },
    {
      heading: 'And plan the way out',
      html: `
<p>Whatever you choose, keep three things outside the tool: your rules (<code>AGENTS.md</code>), your checks (<code>npm run check</code>), and your knowledge about the project (<code>docs/</code>). Then changing takes an afternoon and not a month.</p>
`,
      tip: 'Two tools side by side can make sense: one builds, the other one reviews. Five side by side mostly mean that you\'re trying out tools instead of building something.'
    }
  ],
  exercises: [
    {
      id: 'choosing-one-1',
      title: 'A tool for Sam\'s studio',
      instructions: `<p>Sam works alone for a small bank. The bank's rules: every permission must be set down in a file, and it must be possible to run the agent from scripts on a server. Sam's budget is ordinary. How do the tools compare?</p>`,
      kind: 'stack',
      from: 'tools', can: ['out', 'weight', 'pick', 'why'], only: ['claude', 'codex', 'grok', 'copilot', 'opencode'],
needs: [{ id: 'self', t: 'No help from the maker of the tool needed: Sam doesn\'t want to look after the setup alone', no: { opencode: 'You put it together and look after it yourself' } }],
weights: { term: 0, see: 0, hand: 0, safe: 0, price: 1, way: 1 }, why: 'The reason, in a sentence the bank would understand',
      goals: [
      { t: 'Cross out what doesn\'t fit', f: function (s, h) { return (h.needsDone); } },
      { t: 'Fine control and the terminal count most', f: function (s, h) { return (h.weight('safe') >= 4 && h.weight('term') >= 4); } },
      { t: 'Choose the one that comes out on top', f: function (s, h) { return (h.pick && h.pick === h.top); } },
      { t: 'Give a reason of at least eight words', f: function (s, h) { return (h.why >= 8); } }
    ],
      hint: 'First "out", then the weights for "Fine control" and "Works from the terminal".',
      solution: `out opencode self
weight safe 5
weight term 5
pick claude
why Permissions are set down in one file in the project, and it runs from scripts on the bank's server.`
    }
  ],
  quiz: [
    { q: 'What comes first when choosing?', options: ['The newest benchmark', 'Crossing out what can\'t work, for example because code mustn\'t leave the house', 'The price: whatever has the cheapest big plan is good enough to begin with, and the rest can wait'], answer: 1, explain: 'Scores only help among those that are possible.' },
    { q: 'How do you find out which of two tools suits you?', options: ['By trying both with your own tasks', 'By asking the tools', 'By counting stars'], answer: 0, explain: 'Your project isn\'t a benchmark.' },
    { q: 'What belongs outside the tool?', options: ['Nothing', 'The invoices, the licence and the list of your sessions', 'Rules, checks and knowledge about the project'], answer: 2, explain: 'Then you can leave at any time.' }
  ],
  project:
  {
    id: 'choosing-one-p',
    title: 'Your decision, on half a page',
    instructions: `<p>Decide, and write it down so that you can check it in three months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What had to be fulfilled in any case? What did I cross out because of it?', placeholder: '...', rows: 4 }, { label: '2. My two or three weightiest needs', placeholder: '...', rows: 4 }, { label: '3. My choice, and the runner-up', placeholder: '...', rows: 4 }, { label: '4. How will I test it for a week? With which three tasks?', placeholder: '...', rows: 4 }, { label: '5. My way out: what\'s kept outside the tool?', placeholder: '...', rows: 4 }, { label: '6. When will I look at this again?', placeholder: '...', rows: 4 }],
    checklist: ['I looked up what happens to my code', 'The test tasks are my own, not from an advert', 'There\'s a date for looking again'],
    model: `<p><b>In any case:</b> my customer's code mustn't be used for training. I looked it up for each maker, and wrote down the page and the date.</p>
<p><b>Weighty:</b> see everything in one window, moderate price.</p>
<p><b>Choice:</b> Grok Build. Runner-up: Claude Code in VS Code.</p>
<p><b>Test:</b> the phone number bug, a new page, and tests for an old function. A week each, times written down.</p>
<p><b>Way out:</b> AGENTS.md, tests, docs folder.</p>
<p><b>Look again:</b> 1 April.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

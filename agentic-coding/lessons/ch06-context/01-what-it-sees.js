window.LESSONS.push({
  id: 'what-it-sees',
  title: 'What the agent can see',
  summary: 'Instructions, files, history and tool results share one shelf.',
  sections: [
    {
      heading: 'One shelf, limited space',
      html: `
<p>An agent has no memory of yesterday and no feeling for your project. At every step, it sees only what's in its <b>context window</b>: a shelf with a fixed length. What's on it, it takes into account. What isn't, doesn't exist for it.</p>
<p>More things lie on this shelf than most people think:</p>
<ul><li>The tool's own instructions and the descriptions of its tools</li><li>Your project instructions (Chapter 7)</li><li>Every file it has read</li><li>Every output of every command</li><li>Every message, yours and its own, including the wrong attempts</li></ul>
<p>You only typed two sentences. But there may be 60,000 tokens on the shelf.</p>
`
    },
    {
      heading: 'Why you should care',
      html: `
<p>Three reasons. <b>It costs:</b> the entire shelf is read again at each step. <b>It distracts:</b> the fuller it is, the more easily an important line gets overlooked, long before it's full. And <b>it fills up</b>, and then something has to go (Lesson 6.3).</p>
<p>In Claude Code, <code>/context</code> shows what is taking up how much space. Look at it once in the middle of a normal task. Most people are surprised.</p>
`
    }
  ],
  exercises: [
    {
      id: 'what-it-sees-1',
      title: 'Pack for a small repair',
      instructions: `<p>Tomas can't enter half a kilo. Give the agent what it needs for this repair, and no more.</p>`,
      kind: 'shelf',
      room: 100,
task: '<p>The fault: <code>weightPrice</code> refuses 500 g, although 100 g are allowed. Put on the shelf what helps. The agent works well as long as nothing important is missing and the shelf is no more than half full.</p>',
items: [
  { id: 'tools', t: 'Tool instructions', n: 14, c: 'dark', note: 'From the maker. Always there.', fixed: true },
  { id: 'rules', t: 'AGENTS.md of the project', n: 2, c: 'plum', note: 'How to test, prices in cents.', on: true },
  { id: 'price', t: 'src/price.js', n: 1, c: 'teal', note: 'The function with the fault.' },
  { id: 'test', t: 'test/price.test.js', n: 2, c: 'moss', note: 'The existing tests for it.' },
  { id: 'report', t: 'Tomas\'s report', n: 1, c: 'rose', note: '500 g: "At least 100 g". 1 kg works.' },
  { id: 'all', t: 'All 60 files of src', n: 48, c: 'mustard', note: 'To be on the safe side.' },
  { id: 'log', t: 'The whole log of the week', n: 35, c: 'persimmon', note: '9,000 lines, one of them about cheese.' },
  { id: 'old', t: 'Conversation about the logo', n: 22, c: 'lake', note: 'From this morning. 14 designs.', on: true }],
result: function (h) { var need = ['price', 'test', 'report', 'rules'].filter(function (x) { return !h.on(x); }); if (h.over) return { t: 'It doesn\'t fit', p: 'The shelf is overflowing. Something will be summarised or thrown away, and you don\'t choose what.', tone: 'bad' }; if (!h.on('price') || !h.on('report')) return { t: 'It guesses', p: h.on('report') ? 'It knows what happens, but not where.' : 'It sees the code, but it doesn\'t know what\'s wrong with it.', tone: 'bad' }; if (need.length) return { t: 'Repaired, but', p: need.indexOf('test') >= 0 ? 'there\'s no test for it, because it didn\'t know the test file.' : 'it calculates in dollars, because nobody told it about cents.', tone: 'mid' }; if (h.share > 0.5) return { t: 'Slow and scattered', p: 'Everything it needs is there, under a pile of things it doesn\'t. It repairs the price and suggests a new logo.', tone: 'mid' }; return { t: 'Repaired in three steps', p: 'It says <code>grams < 1000</code>, and 100 was meant: one zero too many. It finds that at once, because hardly anything else is lying there.', tone: 'good' }; },
      goals: [
      { t: 'The four things that help are on the shelf', f: function (s, h) { return (h.on('price') && h.on('test') && h.on('report') && h.on('rules')); } },
      { t: 'The shelf is less than a quarter full', f: function (s, h) { return (h.share < 0.25); } },
      { t: 'The agent repairs it straight away', f: function (s, h) { return (h.tone === 'good'); } }
    ],
      hint: 'The logo from this morning is still there. That\'s what a new session is for.',
      solution: `+ price
+ test
+ report
- old`
    }
  ],
  quiz: [
    { q: 'What does an agent know about your project if it\'s not in its context?', options: ['Nothing', 'What it learned last week', 'Everything that\'s on the disk'], answer: 0, explain: 'It can go and get it. But until then, it doesn\'t exist for it.' },
    { q: 'Why is a very full context bad even before it\'s full?', options: ['The screen gets smaller', 'Important lines get overlooked more easily, and every step costs more', 'The agent gets tired, writes shorter answers and stops asking you questions'], answer: 1, explain: 'More isn\'t better. The right things are better.' },
    { q: 'What takes up space without your having typed it?', options: ['Only your own messages, together with the answers that the agent gave to them', 'Only files count', 'Tool instructions, files that were read and the output of commands'], answer: 2, explain: 'In Claude Code, /context shows it.' }
  ],
  project:
  {
    id: 'what-it-sees-p',
    title: 'Look at a real shelf',
    instructions: `<p>Look at what's on the shelf in a real session (<code>/context</code> in Claude Code), or estimate it for a task you've done.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five largest things and their size', placeholder: '...', rows: 4 }, { label: '2. Which of them did the task need?', placeholder: '...', rows: 4 }, { label: '3. What was there that you didn\'t know about?', placeholder: '...', rows: 4 }, { label: '4. What will you do differently next time?', placeholder: '...', rows: 4 }],
    checklist: ['I looked in the middle of a task, not at the beginning', 'I found at least one thing that was only in the way'],
    model: `<p><b>Largest:</b> output of the test run 31k, two files 9k each, tool instructions 14k, my old question about the menu 6k.</p>
<p><b>Needed:</b> both files. Of the test run, only the last ten lines.</p>
<p><b>Didn't know:</b> three connected services take up 8k, although I haven't used them for weeks.</p>
<p><b>Next time:</b> switch off two of them. Run only one test instead of all 400.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

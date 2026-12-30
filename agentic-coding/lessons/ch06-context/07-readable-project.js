window.LESSONS.push({
  id: 'readable-project',
  title: 'A project that is easy to read',
  summary: 'Names, structure, types and small files.',
  sections: [
    {
      heading: 'What helps people helps agents',
      html: `
<p>There's good news: you don't have to do anything special for agents. Everything that has always helped new colleagues helps them, too. But now it pays off every day instead of once a year.</p>
<ul><li><b>Names that say it.</b> <code>closeOrders</code> gets found, <code>handleStuff2</code> doesn't</li><li><b>One word for each thing.</b> Stall everywhere, not vendor here and seller there</li><li><b>Small files with one topic.</b> Then only what's needed lands on the shelf</li><li><b>Types.</b> They say what goes in and out without a file having to be read</li><li><b>Things that belong together lie together.</b> The test next to its code, or in the same place every time</li><li><b>No dead code.</b> An agent can't tell that nobody uses it any more. It'll copy it</li></ul>
`
    },
    {
      heading: 'Don\'t tidy everything at once',
      html: `
<p>You don't need a big clean-up. Tidy up <b>where you're working</b>: whenever the agent has searched for a long time or found the wrong thing, ask yourself what would have led it straight there. A better name? A file split in two? That's then a small commit of its own.</p>
`
    }
  ],
  exercises: [
    {
      id: 'readable-project-1',
      title: 'Names that can be found',
      instructions: `<p>This works, but nobody will ever find it. Give the function and its values names that say what they do. The behaviour must stay the same.</p>`,
      kind: 'code',
      files: {
      'src/closing.js': `// h: hours since Monday 0:00
function chk(h) {
  const x = 114;
  if (h > x) {
    return true;
  } else {
    return false;
  }
}`
    },
      goals: [
      { t: 'The function is called ordersClosed, and it does the same as before', js: `return ordersClosed(114) === false && ordersClosed(115) === true && ordersClosed(0) === false;` },
      { t: 'The number 114 has a name in capital letters', js: `return /const [A-Z][A-Z_]{4,} = 114/.test(src('src/closing.js'));` },
      { t: 'The old names are gone', js: `return !/\\bchk\\b/.test(src('src/closing.js')) && !/\\bx\\b/.test(src('src/closing.js'));` }
    ],
      hint: 'The number could be called <code>CLOSING_HOUR</code>. And <code>return hour &gt; CLOSING_HOUR;</code> is enough.',
      solution: `=== src/closing.js
// Orders close on Friday at 18:00 sharp. Hours are counted from Monday 0:00.
const CLOSING_HOUR = 114;

function ordersClosed(hour) {
  return hour > CLOSING_HOUR;
}`
    }
  ],
  quiz: [
    { q: 'What can you do so that agents find their way around more easily?', options: ['Write everything into one file', 'The same as for new colleagues: clear names, small files, one word for each thing', 'A comment above every line, so that the agent can read the file without looking at the code itself'], answer: 1, explain: 'It\'s just that it now pays off every day.' },
    { q: 'Why is dead code especially harmful with agents?', options: ['They take it for alive, and copy it', 'It slows the computer down', 'It\'s not allowed'], answer: 0, explain: 'Git remembers it for you. You can delete it.' },
    { q: 'When do you tidy up?', options: ['Everything at once, at the end of the year', 'Never, that\'s the agent\'s business', 'Where you\'re working, in small commits of their own'], answer: 2, explain: 'The agent\'s long search shows you where.' }
  ],
  project:
  {
    id: 'readable-project-p',
    title: 'Three small improvements',
    instructions: `<p>Look for three places in your project where an agent (or a colleague) would get lost.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A name that doesn\'t say what it is. New name?', placeholder: '...', rows: 4 }, { label: '2. A file with too many topics. How would you cut it?', placeholder: '...', rows: 4 }, { label: '3. Dead code that somebody could copy', placeholder: '...', rows: 4 }, { label: '4. Which of the three do you do today?', placeholder: '...', rows: 4 }],
    checklist: ['Each improvement is a small commit of its own', 'The behaviour stays the same, and a check shows it'],
    model: `<p><b>Name:</b> <code>data2</code> holds the concerts of the past. Now <code>pastConcerts</code>.</p>
<p><b>File:</b> utils.js: dates, mail, and a joke for 1 April. Three files.</p>
<p><b>Dead:</b> the old login. Nobody has called it since spring. Git remembers it.</p>
<p><b>Today:</b> the dead code. Ten minutes, and the search has 200 lines less to find.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

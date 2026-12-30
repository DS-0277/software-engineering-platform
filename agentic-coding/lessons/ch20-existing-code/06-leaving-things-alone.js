window.LESSONS.push({
  id: 'leaving-things-alone',
  title: 'Leaving things alone',
  summary: 'Dead code, odd code, and who to ask.',
  sections: [
    {
      heading: 'The fence in the field',
      html: `
<p>There's a fence in the middle of a field. "What nonsense, away with it!" The better question: <b>why did somebody put it there?</b> Only when you know that may you take it away.</p>
<p>Old code is full of fences: a pause of 300 milliseconds. A field that's always written to and never read. A copy of a function with one different line. Some of it is rubbish. Some of it keeps the building standing. And an agent sees no difference: both look untidy.</p>
`
    },
    {
      heading: 'Before something goes',
      html: `
<ol><li><b>Who uses it?</b> Searching in the code isn't enough. What about the outside: other programs, a list that somebody downloads every month, a link in an email from 2022?</li><li><b>What does the history say?</b> <code>git log -S "300"</code> and <code>git blame</code> find the change in which it came in, and often the reason. An agent does this in seconds</li><li><b>Who can be asked?</b> The name's in the commit</li><li><b>Test it quietly.</b> Write a line into the log each time it's used, and wait a month. Zero lines: away with it</li><li><b>In a change of its own,</b> so that it can be brought back</li></ol>
`
    },
    {
      heading: 'The other side',
      html: `
<p>Leaving everything is no solution, either. Dead code costs: each search finds it, each agent reads it and <b>takes it as a model.</b> What's proven dead should go. And whatever has to stay gets a sign: <code>// the pause is needed: the scale answers late (Tomas, 2024)</code>. Then the next one doesn't have to ask any more.</p>
`
    }
  ],
  exercises: [
    {
      id: 'leaving-things-alone-1',
      title: 'Ask the history',
      instructions: `<p>In <code>src/scale.js</code>, there's a pause of 300 milliseconds. "Useless", says the agent. Find out why it's there. Then decide: does it go, or does it get a sign?</p>`,
      kind: 'git',
      task: '<p>Use <code>git log --oneline</code>, <code>git log</code> and <code>git show</code> to find the change in which the pause came in. If there\'s a good reason, leave the pause in and write a comment above it that names the reason. Then commit.</p>',
files: { 'src/scale.js': 'export function readScale(port) {\n  wait(300);\n  return port.read();\n}', 'test/scale.test.js': 'test(\'the pause is 300 ms\', () => {\n  expect(String(readScale)).toContain(\'wait(300)\');\n});' },
git: { log: [['Read the scale', { 'src/scale.js': 'export function readScale(port) {\n  return port.read();\n}\n' }, 'Tomas'], ['Tests for the shop', { 'test/scale.test.js': 'test(\'the pause is 300 ms\', () => {\n  expect(String(readScale)).toContain(\'wait(300)\');\n});\n' }, 'Sam'], ['Wait 300 ms: the old scale at Hill Cheese sends zero before that', { 'src/scale.js': 'export function readScale(port) {\n  wait(300);\n  return port.read();\n}\n' }, 'Tomas'], ['New colours', { 'src/colours.js': 'export const green = \'#4d6b2b\';\n' }, 'Sam']] },
tips: ['git log --oneline', 'git log', 'git show HEAD~1', 'npm test', 'git add .', 'git commit -m "Say why the pause is needed"'],
      goals: [
      { t: 'You looked into the history', f: function (s, h) { return (h.ran(/git (log|show|blame)/)); } },
      { t: 'The pause is still there', f: function (s, h) { return (/wait\(300\)/.test(h.file('src/scale.js')) && h.ran(/git (log|show|blame)/)); } },
      { t: 'A comment names the reason, and it\'s committed', f: function (s, h) { return (/\/\/.*(scale|zero|cheese)/i.test(h.at('HEAD', 'src/scale.js')) && h.clean); } }
    ],
      done: 'Without the pause, cheese would have been free now and then on Saturday. And the next agent now reads the reason before it tidies up.',
      hint: 'In the message of the third commit is the reason: the old scale sends zero if it\'s read too early.',
      solution: `git log --oneline
git show HEAD~1
=== src/scale.js
export function readScale(port) {
  // the old scale at Hill Cheese sends zero if it is read earlier (Tomas)
  wait(300);
  return port.read();
}
===
npm test
git add .
git commit -m "Say why the pause is needed"`
    }
  ],
  quiz: [
    { q: 'An agent wants to remove a "useless" pause. What do you do first?', options: ['Let it', 'Forbid it for all time', 'Look into the history for why it\'s there'], answer: 2, explain: 'First understand the fence, then decide.' },
    { q: 'The search in the code finds no use. May it go?', options: ['Not yet: it could be used from the outside. Watch it quietly for a while', 'Yes, at once: what isn\'t found in the code isn\'t used, and the tests would show it', 'Never'], answer: 0, explain: 'A log line and a month of patience.' },
    { q: 'Something odd has to stay. What does it get?', options: ['Nothing', 'A comment with the reason, so that the next one doesn\'t have to ask', 'A new name with "old" in it, so that everybody leaves it alone from now on'], answer: 1, explain: 'The sign on the fence.' }
  ],
  project:
  {
    id: 'leaving-things-alone-p',
    title: 'Your fences',
    instructions: `<p>Look for three odd places in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Place 1: what\'s odd, and what does the history say?', placeholder: '...', rows: 4 }, { label: '2. Place 2', placeholder: '...', rows: 4 }, { label: '3. Place 3', placeholder: '...', rows: 4 }, { label: '4. Which one goes, which one gets a sign?', placeholder: '...', rows: 4 }, { label: '5. What do you write into the log for a month?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing was removed whose reason I don\'t know', 'Whatever stays has a comment'],
    model: `<p><b>1:</b> a photo is saved twice. History: "for the printer". The printer's been gone since 2023. Goes.</p>
<p><b>2:</b> <code>sleep(2)</code> after sending an email. "Provider allows 30 per minute." Gets a sign.</p>
<p><b>3:</b> page /old-program. History says nothing. Log: 14 visits in a month! There's a link to it on the town's website. Stays, with a redirect.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

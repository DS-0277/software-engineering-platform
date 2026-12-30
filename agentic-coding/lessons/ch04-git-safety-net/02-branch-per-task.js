window.LESSONS.push({
  id: 'branch-per-task',
  title: 'A branch for each task',
  summary: 'Keep experiments away from the main line.',
  sections: [
    {
      heading: 'The main line stays quiet',
      html: `
<p>On <code>main</code> is what works. If Mara needs something repaired right now, you start from there. So nothing half-finished belongs on it, and certainly nothing that an agent has just invented.</p>
<p>A <b>branch</b> is a line of its own for one task. If it turns out well, you merge it. If not, you delete it, and <code>main</code> never heard of it. With agents, this gets even more useful, because you'll throw away more: trying something costs minutes now instead of days.</p>
`
    },
    {
      heading: 'Rules that have proved themselves',
      html: `
<ul><li><b>One task, one branch, one session.</b> All three with the same name: <code>closing-time</code></li><li><b>Short lives.</b> A branch that's three weeks old has moved away from the rest. With agents, a day is long</li><li><b>Protect main.</b> On GitHub, you can set that changes only come in through a pull request. Then an agent can't push there by accident either</li><li><b>Two attempts, two branches.</b> Not sure which way is better? Have both tried, and throw one away</li></ul>
`,
      tip: 'Tell the agent the rule as well: "Work on a branch, never commit to main." But don\'t rely on it. The protection at the code host is what holds. That\'s the difference between a request and a guarantee (Lesson 12.4).'
    }
  ],
  exercises: [
    {
      id: 'branch-per-task-1',
      title: 'Two attempts, one winner',
      instructions: `<p>Tomas sells cheese by weight. Should the price be per 100 g or per kilo? Have both tried: Ana does it per 100 g, Bo per kilo. Then take the one whose tests are green, and get rid of the other.</p>`,
      kind: 'git',
      task: '<p>From <code>main</code>, make a branch <code>per-100g</code> and send Ana: <code>agent ana "price per 100 g"</code>. Back on <code>main</code>, make <code>per-kilo</code> and send Bo: <code>agent bo "price per kilo"</code>. Run <code>npm test</code> on both. Merge the good one and delete the other.</p>',
files: { 'src/cheese.js': '// price in cents for a weight in grams\nexport function cheesePrice(grams) {\n  return 0;\n}', 'test/cheese.test.js': 'test(\'nothing costs nothing\', () => {\n  expect(cheesePrice(0)).toBe(0);\n});\n\ntest(\'whole cents only\', () => {\n  expect(Number.isInteger(cheesePrice(333))).toBe(true);\n});' },
git: { log: [['Add the cheese stall', null]] },
agents: { ana: { files: { 'src/cheese.js': '// price in cents for a weight in grams\nconst PER_100 = 240;\n\nexport function cheesePrice(grams) {\n  return Math.round((grams * PER_100) / 100);\n}' }, msg: 'Price per 100 g' }, bo: { files: { 'src/cheese.js': '// price in cents for a weight in grams\nconst PER_KILO = 2400;\n\nexport function cheesePrice(grams) {\n  return (grams / 1000) * PER_KILO;\n}' }, msg: 'Price per kilo' } },
tips: ['git switch -c per-100g', 'agent ana "price per 100 g"', 'npm test', 'git switch main', 'git switch -c per-kilo', 'agent bo "price per kilo"', 'git merge per-100g', 'git branch -D per-kilo'],
      goals: [
      { t: 'Both attempts exist, each on its own branch', f: function (s, h) { return (h.sent.some(function (x) { return x.who === 'ana' && x.branch === 'per-100g'; }) && h.sent.some(function (x) { return x.who === 'bo' && x.branch === 'per-kilo'; })); } },
      { t: 'The tests ran after both', f: function (s, h) { return (h.w.tested.length >= 2); } },
      { t: 'The good one is on main, and main is green', f: function (s, h) { return (h.has('main', 'Price per 100 g') && !h.has('main', 'Price per kilo') && h.on === 'main' && h.test()); } },
      { t: 'The other branch is gone', f: function (s, h) { return (h.sent.length >= 2 && !h.branch('per-kilo')); } }
    ],
      hint: '333 grams per kilo price make 799.2 cents. That\'s what the second test is for.',
      solution: `git switch -c per-100g
agent ana "price per 100 g"
npm test
git switch main
git switch -c per-kilo
agent bo "price per kilo"
! npm test
git switch main
git merge per-100g
git branch -D per-kilo
npm test`
    }
  ],
  quiz: [
    { q: 'What belongs on main?', options: ['Everything as early as possible', 'What works', 'The agent\'s experiments'], answer: 1, explain: 'That way, you can start from there at any time.' },
    { q: 'You aren\'t sure which of two solutions is better. What do agents make easy?', options: ['Having both tried on branches of their own, and throwing one away', 'Discussing it for a week, because the agent finds new arguments for both each day', 'Mixing both'], answer: 0, explain: 'Trying has become cheap. Deciding is still your job.' },
    { q: 'What reliably keeps an agent from pushing to main?', options: ['A sentence in the brief', 'Trust', 'Branch protection at the code host'], answer: 2, explain: 'A sentence can be missed. A lock can\'t.' }
  ],
  project:
  {
    id: 'branch-per-task-p',
    title: 'Your rules for branches',
    instructions: `<p>Write down the rules for branches in your project, for people and agents.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is main, and who may change it?', placeholder: '...', rows: 4 }, { label: '2. What are branches called?', placeholder: '...', rows: 4 }, { label: '3. How old may a branch get? What happens then?', placeholder: '...', rows: 4 }, { label: '4. What do I delete, and when?', placeholder: '...', rows: 4 }, { label: '5. Which of these rules is enforced, and by what?', placeholder: '...', rows: 4 }],
    checklist: ['At least one rule is enforced and not only asked for', 'The rules are short enough for the project\'s instructions'],
    model: `<p><b>main:</b> always works. Only through a pull request, for me too.</p>
<p><b>Names:</b> what it's about, in two or three words: cheese-by-weight.</p>
<p><b>Age:</b> three days. After that, I merge a part of it or I start afresh.</p>
<p><b>Delete:</b> right after merging.</p>
<p><b>Enforced:</b> main is protected at GitHub. The rest is a request.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

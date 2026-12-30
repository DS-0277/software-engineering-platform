window.LESSONS.push({
  id: 'bad-change',
  title: 'Finding the bad change',
  summary: 'Searching through history step by step.',
  sections: [
    {
      heading: '"It worked last week"',
      html: `
<p>That's one of the most useful sentences there is. Because then the cause is in one of the changes since then. And you don't have to read them, you can <b>halve</b> them: is the one in the middle good? Then it's in the later half. Six steps are enough for 64 commits, ten for a thousand.</p>
<p>Git does this for you: <code>git bisect</code>. You name a bad and a good commit, and it always takes you to the one in the middle. You (or a test) say "good" or "bad".</p>
`,
      examples: [
        { caption: 'Halve it with Git', noRun: true, lang: 'console', code: `$ git bisect start
$ git bisect bad                 # now: broken
$ git bisect good v1.4           # last week: worked
Bisecting: 15 revisions left to test after this (roughly 4 steps)
$ git bisect run npm test        # let the computer do the rest
3f2a1c9 is the first bad commit
$ git bisect reset` }
      ]
    },
    {
      heading: 'With an agent',
      html: `
<p>"It worked in commit 4d2e, now it doesn't. Write a test that shows it. Then find the first bad commit with <code>git bisect run</code>, and explain what's wrong with it." That's an ideal job: clear goal, a check, a lot of patient repetition.</p>
<p>This works only if every commit runs. One more reason for small, green commits (Lesson 4.4). If the bad commit contains 1,400 lines, you know which one it is, and still not what.</p>
`
    }
  ],
  exercises: [
    {
      id: 'bad-change-1',
      title: 'Who broke the closing time?',
      instructions: `<p>Orders have been possible on Friday evening again for a few days. There are seven commits in question. Find the first bad one, and take it back.</p>`,
      kind: 'git',
      task: '<p>The first commit, <b>"Close on Friday 18:00"</b>, was good. The test is red now. Find the first bad commit with <code>git bisect</code>, go back with <code>git bisect reset</code>, and take it back with <code>git revert</code>.</p>',
files: { 'src/closing.js': 'export const CLOSES = 114;', 'test/closing.test.js': 'test(\'closes at 114\', () => {\n  expect(CLOSES).toBe(114);\n});' },
git: { log: [['Close on Friday 18:00', null], ['Texts for the start page', { 'src/start.js': 'export const hello = \'Welcome\';\n' }], ['Honey and jam', { 'src/honey.js': 'export const jam = 650;\n' }], ['Tidy up times', { 'src/closing.js': 'export const CLOSES = 1140;\n' }, 'agent'], ['Colours', { 'src/colours.js': 'export const teal = \'#17807a\';\n' }], ['Search by name', { 'src/search.js': 'export const search = true;\n' }], ['Icons', { 'src/icons.js': 'export const icons = 12;\n' }]] },
tips: ['git log --oneline', 'git bisect start HEAD HEAD~6', 'git bisect run npm test', 'git bisect reset', 'git show <commit>', 'git revert <commit>'],
      goals: [
      { t: 'You halved instead of reading everything', f: function (s, h) { return (h.ran(/git bisect/) && h.saw(/first bad commit/)); } },
      { t: 'The bad commit has been taken back, and the test is green', f: function (s, h) { return (h.on === 'main' && h.ran(/git revert/) && h.test()); } },
      { t: 'The history shows both, and all the good commits are still there', f: function (s, h) { return (h.msgs('main').length === 8 && h.has('main', 'Icons') && h.has('main', 'Search by name')); } }
    ],
      hint: '<code>git bisect start HEAD HEAD~6</code> names the bad and the good end. <code>git bisect run npm test</code> does the rest.',
      solution: `git log --oneline
git bisect start HEAD HEAD~6
git bisect run npm test
git bisect reset
git revert HEAD~3
npm test`
    }
  ],
  quiz: [
    { q: '64 commits, one of them bad. How many steps by halving?', options: ['32, half of them', 'About 6', '64'], answer: 1, explain: 'Each step throws away half of what\'s left.' },
    { q: 'When is <code>git bisect run</code> possible?', options: ['When there\'s a command that says "good" or "bad"', 'Always', 'When the project is on GitHub and has a server for tests'], answer: 0, explain: 'That\'s what the test for the bug is for.' },
    { q: 'Why does halving help less with huge commits?', options: ['Git can\'t open them', 'Halving costs more there, because each step has to load the whole commit', 'You find the commit, but there are still 1,400 lines in it'], answer: 2, explain: 'Small commits pay off exactly here.' }
  ],
  project:
  {
    id: 'bad-change-p',
    title: 'Since when?',
    instructions: `<p>Look for the origin of something in your project: a bug, or simply an odd line.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What are you looking for?', placeholder: '...', rows: 4 }, { label: '2. The last point at which it was still different', placeholder: '...', rows: 4 }, { label: '3. How many commits lie in between? How many steps by halving?', placeholder: '...', rows: 4 }, { label: '4. The check for good or bad', placeholder: '...', rows: 4 }, { label: '5. The commit found, and what it was really about', placeholder: '...', rows: 4 }],
    checklist: ['I halved instead of searching from one end', 'I know why it was changed back then'],
    model: `<p><b>Looking for:</b> since when does the list show only 20 birds?</p>
<p><b>Last different:</b> in May, there were 34.</p>
<p><b>In between:</b> 41 commits. Six steps.</p>
<p><b>Check:</b> count the rows on the page.</p>
<p><b>Found:</b> "Make the page faster". Somebody had put in a limit, without a button for "more". So it was on purpose, but only half thought through.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

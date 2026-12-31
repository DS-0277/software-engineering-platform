window.LESSONS.push({
  id: 'content-inventory',
  title: 'What is there now?',
  summary: 'List everything first, then keep, change or remove.',
  sections: [
    {
      heading: '64 pages and nobody knows them all',
      html: `
<p>Before you tidy up a cupboard, you take everything out. The website of Lantern Ferries has grown since 2009. Nobody planned it. For every new thing, someone made a new page.</p>
<p>Mai opens every single page and writes it into a table. That's called a <b>content inventory</b>. It's dull work, it takes a day, and it finds things that no workshop finds: three timetables, two of them from past years.</p>
`
    },
    {
      heading: 'The table',
      html: `
<p>One row per page:</p>
<div class="tbl"><table><tr><th>Column</th><th>What it's for</th></tr><tr><td>Name and address</td><td>So that everybody means the same page</td></tr><tr><td>Who's it for, which question does it answer?</td><td>If you can't say, that's a finding</td></tr><tr><td>Who looks after it?</td><td>"Nobody" is the most frequent and most dangerous answer</td></tr><tr><td>Last changed</td><td>Old isn't automatically wrong, but suspicious</td></tr><tr><td>Visits per month</td><td>From the figures</td></tr><tr><td>Decision</td><td>Keep, rewrite, merge, remove</td></tr></table></div>
`
    },
    {
      heading: 'What\'s missing?',
      html: `
<p>The list has a second benefit. Put the <b>questions from your research</b> beside it, and look for which there is no page:</p>
<ul><li>"Is it sailing today?" No page. That explains 40 calls a day.</li><li>"Where do I go with bicycles?" Half a sentence in a PDF.</li><li>"What if I miss the last ferry?" Nothing.</li></ul>
<p>The gaps are often more important than what's there.</p>
`,
      tip: 'Never count only the pages. Count the places at which the <b>same fact</b> is written. Every price that\'s written in five places will soon be wrong in two.'
    }
  ],
  exercises: [
    {
      id: 'content-inventory-1',
      title: 'Decide with the table',
      instructions: `<p>Eight pages. In column F, write <code>keep</code>, <code>rewrite</code>, <code>merge</code> or <code>remove</code>. The last column shows what's wrong with the page.</p>`,
      kind: 'sheet',
      sheet: `# Pages
Page | Visits a month | Last changed | Looked after by | What's wrong | Decision
Buy a ticket | 9400 | 2024 | Theo | forms are confusing |
Timetable | 8100 | 2026 | Bea | nothing |
Timetable 2023 PDF | 700 | 2023 | nobody | out of date |
Prices | 5200 | 2026 | Bea | nothing |
Prices for groups | 90 | 2022 | nobody | belongs on "Prices" |
Lost property | 310 | 2025 | Bea | nothing |
Christmas trip 2019 | 4 | 2019 | nobody | long past |
Taking bicycles | 1300 | 2021 | nobody | nobody understands it |`,
      goals: [
      { t: 'The good pages stay', f: function (s, h) { return (['F3', 'F5', 'F7'].every(function (c) { return /keep/i.test(h.v(c)); })); } },
      { t: 'What\'s out of date goes', f: function (s, h) { return (['F4', 'F8'].every(function (c) { return /remove/i.test(h.v(c)); })); } },
      { t: 'What\'s needed but hard to understand is rewritten', f: function (s, h) { return (['F2', 'F9'].every(function (c) { return /rewrite/i.test(h.v(c)); })); } },
      { t: 'What belongs together is merged', f: function (s, h) { return (/merge/i.test(h.v('F6'))); } }
    ],
      hint: 'Look at both: is it needed (visits), and what\'s wrong with it?',
      solution: `F2: rewrite
F3: keep
F4: remove
F5: keep
F6: merge
F7: keep
F8: remove
F9: rewrite`
    },
    {
      id: 'content-inventory-2',
      title: 'Who looks after it?',
      instructions: `<p>On 31 of 64 pages, nobody is responsible. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The new design solves that', why: 'It only makes the old mistakes look better.' },
      { text: 'Marketing looks after everything', why: 'Priya doesn\'t know the prices for freight.' },
      { text: 'Each page that stays gets a name and a date for checking', why: 'Without an owner, it\'s out of date in a year.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s a content inventory?', options: ['A plan of the new pages', 'A list of all existing pages', 'A summary of the most important texts of the company'], answer: 1, explain: 'With who it\'s for, who looks after it, and a decision.' },
    { q: 'An old page with a wrong timetable has many visits. What do you do?', options: ['Keep it, because it\'s popular', 'Delete it, so that nobody can find it any longer from tomorrow on', 'Send its visitors on to the right page'], answer: 2, explain: 'The address goes on living, the mistake doesn\'t.' },
    { q: 'What do you compare the list with?', options: ['The questions of the passengers', 'The website of the largest competitor', 'The wishes of each department'], answer: 0, explain: 'The gaps show what has to be written anew.' }
  ],
  project:
  {
    id: 'content-inventory-p',
    title: 'An inventory of something small',
    instructions: `<p>Take a small website (club, school, restaurant) and list ten pages.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which website? How many pages did you find?', placeholder: '...', rows: 4 }, { label: 'Three pages with question, age and decision', placeholder: '...', rows: 4 }, { label: 'Which fact is written in more than one place? Do they agree?', placeholder: '...', rows: 4 }, { label: 'Which question has no page?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve given a reason for each decision', 'I found at least one page that can go'],
    model: `<p><b>The site of our sports club</b>, 23 pages.</p>
<p>"Training times": who trains when? Changed in 2022. <b>Rewrite</b>, Wednesday is wrong. "Board": keep. "Summer party 2018": remove.</p>
<p><b>Twice:</b> the telephone number of the hall, two different ones.</p>
<p><b>Missing:</b> what does it cost to join? You learn it only on the phone.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

window.LESSONS.push({
  id: 'capstone-inherited-system',
  title: 'The inherited system',
  summary: 'Understanding, testing and moving something old that everybody depends on.',
  sections: [
    {
      heading: 'The call',
      html: `
<p>"Hello, my name's <b>Greta</b>, I've taken over my father's <b>ferry company</b>. Two ships, 200 passengers a day. The tickets are calculated by a program that Mr. Lund wrote in 2009. Mr. Lund's on a sailing trip round the world. On 1 April, the prices change. Could you ...?"</p>
<p>You find: one file in PHP, a database, no tests, no description, and a sticky note on the server: <b>"DON'T SWITCH OFF"</b>.</p>
<p>What you need for it is in Chapters 24 and 25: understand, hold still with tests, then change in small steps, then move piece by piece.</p>
`
    },
    {
      heading: 'The rules of the game',
      html: `
<ul><li><b>Nobody can explain it to you.</b> Only the code and the people who use it</li><li><b>What it does today counts as right,</b> until Greta says something different. Even if it looks strange</li><li><b>The ferry sails every day.</b> There's no weekend without passengers</li></ul>
`,
      tip: 'The strangest line in the code is usually the most interesting one. Behind it, there\'s an exception that somebody once fought for. Ask at the ticket office before you ask yourself.'
    }
  ],
  exercises: [
    {
      id: 'capstone-inherited-system-1',
      title: 'Hold it still, then change it',
      instructions: `<p>This is the heart of Mr. Lund's program, already translated line by line. <b>First</b> write tests that record what it does <i>today</i> (at least four, all green). <b>Then</b> add the new rule: from <b>1 April 2027</b>, a bicycle costs $6 instead of $4. Everything else has to stay exactly as it is, including what's strange. <code>price(age, bike, date)</code>: date as text such as <code>'2027-03-31'</code>, result in dollars.</p>`,
      kind: 'code',
      files: {
      'price.js': `function price(age, bike, date) {
  var p = 12;
  if (age < 12) p = 6;
  if (age < 4) p = 0;
  if (age > 66) p = 9;
  if (date.slice(5) == '07-15') p = 0;   // ???
  if (bike) p = p + 4;
  if (p > 15) p = 15;                    // ???
  return p;
}`,
      'price.test.js': `test('an adult pays 12', () => {
  expect(price(30, false, '2027-02-01')).toBe(12);
});`
    },
      goals: [
      { t: 'At least four tests, all green', js: `return T.length >= 4 && T.every(t => t.ok);` },
      { t: 'Your tests notice if somebody "tidies up" 15 July or the limit of $15', js: `const a = swap('price.js', "'07-15'", "'99-99'"), b = swap('price.js', 'p > 15', 'p > 999'); return a.some(t => !t.ok) && b.some(t => !t.ok);` },
      { t: 'From 1 April, a child with a bicycle pays $12. Up to 31 March, everything\'s as before, for 1,000 cases', js: `const old = (age, bike, date) => { let p = 12; if (age < 12) p = 6; if (age < 4) p = 0; if (age > 66) p = 9; if (date.slice(5) == '07-15') p = 0; if (bike) p += 4; return p > 15 ? 15 : p; }; for (let a = 0; a < 100; a++) for (const b of [true, false]) for (const d of ['2026-07-15', '2026-12-24', '2027-01-01', '2027-02-28', '2027-03-31']) if (price(a, b, d) !== old(a, b, d)) return false; return price(8, true, '2027-04-01') === 12;` },
      { t: 'A bicycle costs $6 on 15 July 2027, too, and nobody ever pays more than $15', js: `return price(30, true, '2027-07-15') === 6 && price(8, false, '2027-04-01') === 6 && price(70, true, '2028-01-05') === 15 && price(30, true, '2027-05-01') === 15;` }
    ],
      ask: [
      { q: 'What about the free ride on 15 July and the $15 limit?', options: [['Remove both, there\'s no explanation', 'On 15 July, there\'d be 400 people on the quay.'], ['Leave both, ask at the ticket office, and write the answer next to it', '"15 July? The day the ferry started, in 1952. Everybody rides free." And the $15: so that nobody has to give coins back on a twenty.'], ['Build a page of settings for it', 'Nobody\'s asked for that.']], answer: 1 }
    ],
      hint: 'Texts such as <code>\'2027-04-01\'</code> can be compared with <code>&gt;=</code>. For the tests: an ordinary child, 15 July, and an adult with a bicycle.',
      solution: `=== price.js
function price(age, bike, date) {
  var p = 12;
  if (age < 12) p = 6;
  if (age < 4) p = 0;
  if (age > 66) p = 9;
  if (date.slice(5) == '07-15') p = 0;   // the ferry's birthday: free for everybody
  if (bike) p = p + (date >= '2027-04-01' ? 6 : 4);
  if (p > 15) p = 15;                    // never more than 15: agreed with the ticket office
  return p;
}
=== price.test.js
test('an adult pays 12', () => {
  expect(price(30, false, '2027-02-01')).toBe(12);
});
test('a child pays 6', () => {
  expect(price(8, false, '2027-02-01')).toBe(6);
});
test('15 July is free, the bicycle is not', () => {
  expect(price(30, true, '2026-07-15')).toBe(4);
});
test('never more than 15', () => {
  expect(price(30, true, '2027-02-01')).toBe(15);
});
test('from 1 April, a bicycle costs 6', () => {
  expect(price(8, true, '2027-03-31')).toBe(10);
  expect(price(8, true, '2027-04-01')).toBe(12);
});`
    },
    {
      id: 'capstone-inherited-system-2',
      title: 'Move it piece by piece',
      instructions: `<p>After 1 April, Greta wants something that's looked after. No big switch, the ferry sails every day. Put the steps into the right order in <code>Plan</code>, and move whatever you <b>don't</b> need to <code>Not now</code>.</p>`,
      kind: 'board',
      cards: `F-1 | A door in front of it: everything goes through a new address, still to the old program | task | - | Ideas | | why=Then you can redirect one thing after the other
F-2 | Tests that record what it does today | task | - | Ideas | | why=Without them, you won't notice what you've broken
F-3 | Calculate the price in the new program, in the shadow, compare both for two weeks | task | - | Ideas | | why=Nobody sees it, differences are written down
F-4 | Let the new program answer for the price | task | - | Ideas | | why=The old one is still there in case of trouble
F-5 | Switch off the old program, keep a copy | task | - | Ideas | | why=Only when nobody's called on it for a month
F-6 | Rewrite everything over the summer holidays, then switch over in one night | story | - | Ideas | | why=It'd be so nice and clean
F-7 | An app for the captain | story | - | Ideas | | why=Greta's brother had the idea`,
      columns: 'Ideas | Plan | Not now', can: ['move', 'order', 'search'], extra: ['why'],
      goals: [
      { t: 'The dream of a rewrite and the app are in "Not now"', f: function (s, h) { return (h.in('Not now').slice().sort().join() === 'F-6,F-7'); } },
      { t: 'Five steps are in the plan, in an order that\'s safe every day', f: function (s, h) { return (h.in('Plan').join() === 'F-2,F-1,F-3,F-4,F-5'); } }
    ],
      hint: 'First hold still, then the door, then the shadow. The plug comes last. Click a card to send it to the top or the bottom.',
      solution: `move F-6 to Not now
move F-7 to Not now
move F-2 to Plan
move F-1 to Plan
move F-3 to Plan
move F-4 to Plan
move F-5 to Plan
bottom F-1
bottom F-3
bottom F-4
bottom F-5`
    }
  ],
  quiz: [
    { q: 'You\'re taking over a program without tests. What do you do first?', options: ['Rewrite it', 'Record what it does today, and make a copy of it', 'Update everything'], answer: 1, explain: 'Hold still, then change.' },
    { q: 'There\'s an odd rule in the code that nobody explains. What do you do?', options: ['Leave it, write a test for it, and ask the people who use it', 'Delete it', 'Move it into the settings'], answer: 0, explain: 'Behind it, there\'s usually a day like 15 July.' },
    { q: 'Why run the new part "in the shadow" at first?', options: ['So that it doesn\'t get too hot', 'To save money', 'So that you can compare without anybody being hurt by a mistake'], answer: 2, explain: 'Differences are found by a list, not by a passenger.' }
  ],
  project:
  {
    id: 'capstone-inherited-system-p',
    title: 'The letter to Greta',
    instructions: `<p>She doesn't know what PHP is. She wants to know: how bad is it, what does it cost, what do you advise?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did you find, in three sentences without technical words?', placeholder: '...', rows: 4 }, { label: '2. What\'s most dangerous? What have you already done about it?', placeholder: '...', rows: 4 }, { label: '3. Three ways with cost, time and risk (leave it, step by step, new)', placeholder: '...', rows: 4 }, { label: '4. What do you advise, and why?', placeholder: '...', rows: 4 }, { label: '5. What do you need from her?', placeholder: '...', rows: 4 }, { label: '6. What will she be able to see after four weeks?', placeholder: '...', rows: 4 }],
    checklist: ['No technical word without an explanation', 'Nothing bad about Mr. Lund', 'There\'s a proposal for leaving it as it is, too, with an honest price', 'Four weeks at most until the first visible result'],
    model: `<p><b>Found:</b> the program calculates correctly and has done so for 17 years. Nobody apart from Mr. Lund knows it, and the computer it's on doesn't get any security updates any more. Hats off to Mr. Lund, though: there's not one wrong ticket in there.</p>
<p><b>Most dangerous:</b> if the computer breaks, there won't be any tickets. Since Tuesday there's been a copy every night, and I've tried out whether it works.</p>
<p><b>Ways:</b> A: leave it, only the copy and the new price. $600, and every year the risk grows. B: step by step, $9,000 over four months, the ferry sails, at any time we can go back. C: all new, $16,000, seven months, with one night on which everything has to work.</p>
<p><b>Advice:</b> B. With C, you'd be paying for the risk as well.</p>
<p><b>Needed:</b> two hours a week with Hedda from the ticket office. She knows more than the program.</p>
<p><b>After four weeks:</b> a page on which you can see today's tickets. And the price for bicycles is right from 1 April.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

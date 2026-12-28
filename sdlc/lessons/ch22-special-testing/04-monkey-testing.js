window.LESSONS.push({
  id: 'monkey-testing',
  title: 'Monkey testing',
  summary: 'Tap around at random until something falls over. Funny, cheap, and sometimes very useful.',
  sections: [
    {
      heading: 'The most patient tester of all',
      html: `
<p>A <b>monkey test</b> taps, wipes and types at random. It doesn't know what the app is for, and it never gets bored. It finds one thing: <b>crashes</b>. "Turn the phone, press Back, tap twice" is something no person would write down as a test. Toddlers do it all the time.</p>
<p><b>What it can find:</b> crashes, frozen pages, memory that fills up, blank pages with no way back.</p>
<p><b>What it can't find:</b> wrong prices. A monkey would be satisfied with a bill for a million dollars.</p>
`
    },
    {
      heading: 'Put up a fence',
      html: `
<p>Before you let it loose:</p>
<ul><li><b>Write down the seed.</b> The random numbers come from a starting number. The same seed gives the same taps, and you can repeat the crash. Without a seed, you only have a story.</li><li><b>Test system only.</b> With invented customers. A monkey books, cancels, and sends emails to everybody.</li><li><b>A fence.</b> It mustn't leave the app, log out, or call somebody.</li><li><b>Record.</b> Every tap is written down, with a picture at the end.</li></ul>
<p>Android brings one along, called <i>Monkey</i>. For web pages there's <b>gremlins.js</b>. <b>Smart monkeys</b> know a little more: they prefer buttons to empty space, and go where they haven't been.</p>
`,
      tip: 'Let it run during lunch. If nothing has crashed after an hour, you\'ve lost nothing. If something has, you\'ve found it before the fair.'
    }
  ],
  exercises: [
    {
      id: 'monkey-testing-1',
      title: 'From 400 taps to two',
      instructions: `<p>The monkey crashed after many taps. Which of them mattered? Write <code>shorten</code>: leave out one tap after the other, as long as it still crashes.</p>`,
      kind: 'code',
      files: {
      'app.js': `// crashes if somebody taps "photo" and later "turn" without "ready" in between
function crashes(taps) {
  let loading = false;
  for (const t of taps) {
    if (t === 'photo') loading = true;
    if (t === 'ready') loading = false;
    if (t === 'turn' && loading) return true;
  }
  return false;
}`,
      'shorten.js': `function shorten(taps) {
  return taps;
}`,
      'shorten.test.js': `test('what comes out still crashes', () => {
  expect(crashes(shorten(['menu', 'photo', 'back', 'turn']))).toBe(true);
});`
    },
      lock: ['app.js'],
      goals: [
      { t: '<code>[\'menu\', \'photo\', \'back\', \'turn\']</code> becomes <code>[\'photo\', \'turn\']</code>', js: `return same(shorten(['menu', 'photo', 'back', 'turn']), ['photo', 'turn']);` },
      { t: 'Out of 400 taps, two are left', js: `const many = []; for (let i = 0; i < 398; i++) many.push(['menu', 'back', 'ready', 'list'][i % 4]); many.splice(200, 0, 'photo', 'turn'); return same(shorten(many), ['photo', 'turn']);` },
      { t: 'The original list isn\'t changed', js: `const list = ['menu', 'photo', 'turn']; const out = shorten(list); return out.length === 2 && list.length === 3;` }
    ],
      hint: 'Begin with a copy. Go through it from back to front. Make a list without tap <code>i</code>. If it still crashes, carry on with the shorter list.',
      solution: `=== shorten.js
function shorten(taps) {
  let best = taps.slice();
  for (let i = best.length - 1; i >= 0; i--) {
    const without = best.slice(0, i).concat(best.slice(i + 1));
    if (crashes(without)) best = without;
  }
  return best;
}`
    },
    {
      id: 'monkey-testing-2',
      title: 'The monkey has run for an hour, no crash',
      instructions: `<p>What do you write in the report?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The app has no faults"', why: 'It never checked a single price.' },
      { text: '"An hour, 36,000 taps, seed 4711, no crash. Results weren\'t checked"', why: 'Says what was done, and what wasn\'t.' },
      { text: 'Nothing, nothing happened', why: '"Nothing" is also a result, if you say how it came about.' },
      { text: '"Let it run for a week"', why: 'More of the same finds less and less.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a monkey test find best?', options: ['Crashes and frozen pages', 'Wrong prices', 'Difficult words'], answer: 0, explain: 'It doesn\'t know what\'s right. But it knows when nothing works any more.' },
    { q: 'What do you need the seed for?', options: ['For the garden', 'To repeat exactly the same taps', 'To make the monkey faster'], answer: 1, explain: 'Without it, you can\'t show anybody the crash.' },
    { q: 'Why does the monkey need a fence?', options: ['Because it\'s so slow', 'Because it might get tired', 'Because otherwise it leaves the app, signs out, or sends emails'], answer: 2, explain: 'Randomness has no manners.' }
  ],
  project:
  {
    id: 'monkey-testing-p',
    title: 'A monkey for your app',
    instructions: `<p>Plan one hour with a monkey. Or be the monkey yourself for ten minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where is it let loose? Which data are there?', placeholder: '...', rows: 4 }, { label: '2. The fence: what mustn\'t it do?', placeholder: '...', rows: 4 }, { label: '3. How do you repeat a crash?', placeholder: '...', rows: 4 }, { label: '4. What did it find? Or: what did you find in ten minutes of wild tapping?', placeholder: '...', rows: 4 }, { label: '5. What will it surely not find?', placeholder: '...', rows: 4 }],
    checklist: ['It isn\'t running on the real system', 'No email can go out', 'A crash can be repeated'],
    model: `<p><b>Where:</b> a copy on my laptop with 20 invented tools.</p>
<p><b>Fence:</b> not to the printer, no emails, no signing out.</p>
<p><b>Repeat:</b> a video of the screen, because I was the monkey.</p>
<p><b>Found:</b> press "Borrow" twice quickly, and the same saw is out twice.</p>
<p><b>Not found:</b> that the fee was calculated wrongly. Tom noticed that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

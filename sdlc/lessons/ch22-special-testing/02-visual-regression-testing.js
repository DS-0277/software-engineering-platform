window.LESSONS.push({
  id: 'visual-regression-testing',
  title: 'Visual regression testing',
  summary: 'Compare pictures of your pages, and learn which differences don\'t matter.',
  sections: [
    {
      heading: 'The test is green, and the button is underneath the footer',
      html: `
<p>A normal test asks: "Is there a button 'Book'?" Yes. Could you press it? Not really, half of it is underneath the footer. No test had been told to look.</p>
<p><b>Visual regression testing</b> looks: it takes a picture of the page and compares it with the picture that somebody approved, the <b>baseline</b>. If something differs, it's shown to a person. The person says either "that's a fault" or "that's how it should be from now on", and then the new picture becomes the baseline.</p>
`
    },
    {
      heading: 'The art of leaving out',
      html: `
<p>Compared strictly, every picture is different: the date, the photo of the day, a blinking cursor, letters that are drawn a hair differently on another computer. After ten false alarms, nobody looks any more. So:</p>
<ul><li><b>Freeze:</b> a fixed date, fixed test data, animations off</li><li><b>Cover:</b> a grey box over things that are allowed to change</li><li><b>Same machine:</b> always take pictures in the same container, never on Jonas's laptop</li><li><b>Tolerate a little:</b> some tools allow a small share of points to differ. A little, not a lot</li><li><b>Small pictures:</b> a button, a card, a form. If a picture of the entire page is red, you still have to search</li></ul>
<p>Playwright can compare pictures itself. Services such as <b>Chromatic</b>, <b>Percy</b> or <b>Argos</b> also give you a page on which the team can approve them.</p>
`,
      tip: 'If a picture is red, never press "update all". Look at each one. That button has let more faults through than any missing test.'
    }
  ],
  exercises: [
    {
      id: 'visual-regression-testing-1',
      title: 'Count the points that count',
      instructions: `<p>A picture is a list of rows here, each character is a point. Write <code>differs</code>: how many points are different? Points covered with <code>#</code> in the mask don't count.</p>`,
      kind: 'code',
      files: {
      'differs.js': `function differs(before, after, mask) {
  let n = 0;
  for (let y = 0; y < before.length; y++) {
    if (before[y] !== after[y]) n++;
  }
  return n;
}`,
      'differs.test.js': `test('the same picture: no difference', () => {
  expect(differs(['....', '.oo.'], ['....', '.oo.'], ['    ', '    '])).toBe(0);
});`
    },
      goals: [
      { t: 'Counts points, not rows', js: `return differs(['....', '.oo.'], ['....', 'oo..'], ['    ', '    ']) === 2;` },
      { t: 'What\'s covered doesn\'t count', js: `return differs(['12:01', 'Book.'], ['14:37', 'B....'], ['#####', '     ']) === 3;` },
      { t: 'If today\'s picture is longer or shorter, the missing points count too', js: `return differs(['ab'], ['ab', 'cd'], ['  ', '  ']) === 2 && differs(['ab', 'cd'], ['ab'], ['  ', '  ']) === 2;` }
    ],
      hint: 'Two loops: rows, and points in the row. Take the longer picture for the number of rows. A row that isn\'t there is an empty text: <code>after[y] || \'\'</code>.',
      solution: `=== differs.js
function differs(before, after, mask) {
  let n = 0;
  for (let y = 0; y < Math.max(before.length, after.length); y++) {
    const a = before[y] || '', b = after[y] || '', m = mask[y] || '';
    for (let x = 0; x < Math.max(a.length, b.length); x++) {
      if (m[x] !== '#' && a[x] !== b[x]) n++;
    }
  }
  return n;
}`
    },
    {
      id: 'visual-regression-testing-2',
      title: '41 pictures are red this morning',
      instructions: `<p>Yesterday, Theo changed the green a little. On purpose.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look through all of them in a row, that takes three minutes, and approve them one after the other', why: '40 are only greener. Number 23 has no price any more.' },
      { text: 'Allow a difference of 20% from now on', why: 'Then nobody will notice when a button is missing.' },
      { text: 'Switch the comparison off', why: 'Until the next page without a price.' },
      { text: 'Update all 41, it was on purpose, after all', why: 'And picture 23, in which the price has disappeared as well?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s a baseline?', options: ['The lowest line of the page', 'The approved picture that\'s used for comparing', 'The first version of the code'], answer: 1, explain: 'It changes only if a person says so.' },
    { q: 'Why do you cover the date?', options: ['It changes every day and would give a false alarm each time', 'It\'s secret', 'It takes up too much space'], answer: 0, explain: 'Freezing it is even better.' },
    { q: 'What do pictures find that normal screen tests miss?', options: ['Slow servers', 'Wrong refunds', 'Things on top of each other, cut-off texts, lost colours'], answer: 2, explain: 'Everything you\'d see at once if you looked.' }
  ],
  project:
  {
    id: 'visual-regression-testing-p',
    title: 'Your ten pictures',
    instructions: `<p>Choose which parts of your product are worth a picture.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Up to ten parts or pages. Why these?', placeholder: '...', rows: 4 }, { label: '2. Which widths, which languages?', placeholder: '...', rows: 4 }, { label: '3. What has to be frozen or covered?', placeholder: '...', rows: 4 }, { label: '4. Who approves changes?', placeholder: '...', rows: 4 }, { label: '5. What would you do with a red picture that you can\'t explain?', placeholder: '...', rows: 4 }],
    checklist: ['Not more than ten to begin with', 'Nothing in the pictures depends on today\'s date', 'A person looks before anything\'s approved'],
    model: `<p><b>Parts:</b> tool card, calendar, printed list, page "nothing found". The printed list, because Ana cuts it with scissors, and it has to fit.</p>
<p><b>Widths:</b> 360 and 1280. German and Turkish, long words.</p>
<p><b>Freeze:</b> the date is always 3 May. The photo of the tool is a grey box.</p>
<p><b>Approve:</b> Tom, because he sees when something looks crooked.</p>
<p><b>Can't explain:</b> then it's a fault until somebody has explained it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

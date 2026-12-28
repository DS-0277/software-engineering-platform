window.LESSONS.push({
  id: 'contract-testing',
  title: 'Contract testing',
  summary: 'Do two programs still understand each other, without starting both?',
  sections: [
    {
      heading: 'The page is green, the phone app is green, together they\'re broken',
      html: `
<p>Priya changes the API: <code>price</code> becomes <code>cents</code>, because that's more exact. All her tests are green. The phone app's tests are green too, because they use a stand-in that still answers with <code>price</code>. Only on a real phone does it say: "Your visit costs NaN dollars."</p>
<p>A <b>contract test</b> closes that gap. The two sides agree in a file on what goes across. Then each side checks itself against the file:</p>
<ul><li><b>The consumer</b> (phone app): "This is what I'll ask for, and these are the fields that I need."</li><li><b>The provider</b> (API): "Do I still give everybody what they need?"</li></ul>
<p>Neither has to start the other one. That's why it takes seconds instead of minutes.</p>
`
    },
    {
      heading: 'Whose wish counts?',
      html: `
<p>With <b>consumer-driven contracts</b>, each consumer writes down only what it really uses. The front desk needs the name and the time. The phone app also needs the price. If a field isn't in anybody's contract, Priya can take it out without asking.</p>
<p>A well-known tool for this is <b>Pact</b>. Plant Clinic manages with something simpler: the API is described in an <b>OpenAPI</b> file, the types for all three programs are generated from it, and the pipeline compares the new file with the old one. Whoever removes a field gets a red cross and the question: "Who still needs this?"</p>
<p><b>What a contract doesn't show:</b> whether the answer is <i>right</i>. A price of $2,500 for one visit fits every contract.</p>
`,
      tip: 'Phones are special: people don\'t update. The version from May will still be asking in November. So keep a contract until its last user has gone, not until the next version is out.'
    }
  ],
  exercises: [
    {
      id: 'contract-testing-1',
      title: 'What does the phone app need?',
      instructions: `<p>The phone app has written down its needs in <code>contract.js</code>. Write <code>fits</code>: it compares an answer with the contract and returns a list of the names that don't fit.</p>`,
      kind: 'code',
      files: {
      'contract.js': `const PHONE = {
  id: 'number',
  at: 'string',
  cents: 'number',
  status: ['free', 'held', 'booked'],
};`,
      'fits.js': `// returns the names of the fields that are missing or of the wrong kind
function fits(answer, contract) {
  return [];
}`,
      'fits.test.js': `test('a good answer fits', () => {
  expect(fits({ id: 81, at: '10:20', cents: 2500, status: 'free' }, PHONE)).toEqual([]);
});`
    },
      lock: ['contract.js'],
      goals: [
      { t: 'A field that\'s missing is reported: <code>[\'cents\']</code> if there\'s only <code>price</code>', js: `return same(fits({ id: 81, at: '10:20', price: 25, status: 'free' }, PHONE), ['cents']);` },
      { t: 'A wrong kind is reported: <code>cents: \'2500\'</code> is text, not a number', js: `return same(fits({ id: 81, at: '10:20', cents: '2500', status: 'free' }, PHONE), ['cents']);` },
      { t: 'An unknown word for <code>status</code> is reported', js: `return same(fits({ id: 81, at: '10:20', cents: 2500, status: 'maybe' }, PHONE), ['status']);` },
      { t: 'Additional fields don\'t bother anybody, but only once the faults are found', js: `return same(fits({ id: '81', at: '10:20', cents: 2500, status: 'free', plant: 'fern' }, PHONE), ['id']);` }
    ],
      hint: 'Go through <code>Object.keys(contract)</code>. If the rule is a list, the value has to be in it. Otherwise <code>typeof</code> has to be the same.',
      solution: `=== fits.js
// returns the names of the fields that are missing or of the wrong kind
function fits(answer, contract) {
  return Object.keys(contract).filter(name => {
    const rule = contract[name], value = answer[name];
    if (Array.isArray(rule)) return !rule.includes(value);
    return typeof value !== rule;
  });
}`
    },
    {
      id: 'contract-testing-2',
      title: 'Will the plug still fit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fits', 'Breaks'],
      items: [
      { text: 'The API sends an additional field "colour"', bucket: 'Fits', why: 'Whoever doesn\'t know it passes over it' },
      { text: 'The field "price" is now called "cents"', bucket: 'Breaks', why: 'The old phones still ask for price' },
      { text: '"status" can now also be "waiting"', bucket: 'Breaks', why: 'The old app doesn\'t know this word and shows nothing' },
      { text: 'The answer comes in half the time', bucket: 'Fits', why: 'Everybody\'s happy' },
      { text: 'The field "telephone" is now required when booking', bucket: 'Breaks', why: 'Old apps don\'t send it' },
      { text: 'A field that\'s in nobody\'s contract is removed', bucket: 'Fits', why: 'That\'s what the contracts are for' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a contract test check?', options: ['Whether the lawyers have signed', 'Whether both sides still agree on the fields and kinds that go across', 'Whether the price is right'], answer: 1, explain: 'Form, not truth. The truth is checked by other tests.' },
    { q: 'Why doesn\'t the phone app\'s own test notice that the API has changed?', options: ['Because it talks to a stand-in that still answers the old way', 'Because phones are slow', 'Because it\'s written badly'], answer: 0, explain: 'That\'s exactly the gap for a contract.' },
    { q: 'When may the old field go?', options: ['As soon as the new one is there', 'Never', 'When nobody who\'s still in use needs it any more'], answer: 2, explain: 'Look in the log, don\'t guess.' }
  ],
  project:
  {
    id: 'contract-testing-p',
    title: 'A contract for one of your seams',
    instructions: `<p>Choose a place where two of your programs talk to each other, or where you talk to someone else's.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who asks, who answers?', placeholder: '...', rows: 4 }, { label: '2. Which fields does the asking side really use? Only those', placeholder: '...', rows: 4 }, { label: '3. Which values are allowed?', placeholder: '...', rows: 4 }, { label: '4. Who checks it, and when?', placeholder: '...', rows: 4 }, { label: '5. How do you change a field without breaking anybody?', placeholder: '...', rows: 4 }],
    checklist: ['Every field is really used by somebody', 'The check runs before the merge, not after the release', 'There\'s a way for old versions'],
    model: `<p><b>Who:</b> the page at the door asks, the program with the list answers.</p>
<p><b>Fields:</b> tool, free (yes or no), back on (date or empty).</p>
<p><b>Check:</b> a test in the pipeline that reads the example answer from a file. Both sides use the same file.</p>
<p><b>Change:</b> first add the new field, keep the old one for three months, look in the log whether anybody still asks for it, then remove it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});

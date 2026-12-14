(function () {
  window.LESSONS.push({
    id: 'few-shot',
    title: 'Few-Shot Examples',
    summary: 'Showing the model what you want with worked examples: when examples beat instructions, how many to use, how to choose diverse and representative ones, the traps (copying surface details, label bias, order effects), formatting examples as tagged blocks or fake turns, and picking examples dynamically per request.',
    sections: [
      {
        heading: 'Show, don\'t only tell',
        html: `
          <p>Some things are hard to describe but easy to show: a tone of voice, a tricky output format, where the line falls between two categories. An <b>example</b> (also called a <b>shot</b>) is an input together with the exact output you want. A prompt with no examples is <b>zero-shot</b>; with one, <b>one-shot</b>; with a handful, <b>few-shot</b>.</p>
          <pre class="w-code">Classify the customer message as billing, delivery, returns or other.

&lt;example&gt;
&lt;message&gt;You charged me twice for order 5521&lt;/message&gt;
&lt;label&gt;billing&lt;/label&gt;
&lt;/example&gt;
&lt;example&gt;
&lt;message&gt;The courier left my parcel in the rain&lt;/message&gt;
&lt;label&gt;delivery&lt;/label&gt;
&lt;/example&gt;

&lt;message&gt;{{customer message}}&lt;/message&gt;</pre>
          <p>Examples are one of the most reliable ways to improve <b>format consistency</b> and accuracy on classification and extraction. Modern models are good enough that many tasks need none, so add them when instructions alone fall short, and check that they help.</p>`
      },
      {
        heading: 'Choosing good examples',
        html: `
          <ul>
            <li><b>Representative.</b> Use realistic inputs like the ones you actually get, with their typos and length, not tidy textbook ones.</li>
            <li><b>Diverse.</b> Cover the different categories and styles. If all your examples are short, the model may make every answer short.</li>
            <li><b>Include the hard cases.</b> The most valuable examples sit near a boundary: a message about a refund for a late delivery, which you have decided counts as <i>delivery</i>. Examples teach the line better than a definition.</li>
            <li><b>Correct.</b> One wrong example teaches the wrong thing very effectively.</li>
            <li><b>Few.</b> Three to five is usually enough. More costs tokens on every call, and the gains flatten quickly.</li>
          </ul>`
      },
      {
        heading: 'The traps',
        html: `
          <table class="tbl">
            <tr><th>Trap</th><th>What happens</th><th>Fix</th></tr>
            <tr><td><b>Copying surface details</b></td><td>The model reuses names, numbers or phrases from the examples in real answers</td><td>Vary the details; say the examples are illustrations</td></tr>
            <tr><td><b>Label imbalance</b></td><td>Four "billing" examples and one "other" makes "billing" more likely</td><td>Balance the labels, or match your real distribution on purpose</td></tr>
            <tr><td><b>Order effects</b></td><td>The last example has the most influence</td><td>Shuffle; do not always end with the same label</td></tr>
            <tr><td><b>Format drift</b></td><td>Examples in one format, instructions asking for another</td><td>Make the examples follow every rule exactly</td></tr>
            <tr><td><b>Leaking test data</b></td><td>Your evaluation cases appear as examples, so scores look too good</td><td>Keep examples and test sets separate</td></tr>
          </table>
          <p>The widget below lets you add and remove examples and watch a pretend classifier\'s accuracy and bias change.</p>`
      },
      {
        heading: 'Two ways to format examples',
        html: `
          <ul>
            <li><b>Tagged blocks</b> inside the system or user message (as above). Simple, clear, and works with every model.</li>
            <li><b>Fake turns</b>: pairs of <code>user</code> and <code>assistant</code> messages before the real question, so the model sees exactly how "it" answered before. Very effective for tone and format.</li>
          </ul>
          <p>For reasoning tasks you can include the <b>reasoning</b> in the example output ("Thinking: the order shipped on the 3rd… Answer: delivery"). This shows the model how to work, not just what to answer. With reasoning models, show the style of the final answer and let the model think in its own way.</p>`
      },
      {
        heading: 'Dynamic examples',
        html: `
          <p>Instead of a fixed set, you can <b>choose examples per request</b>: keep a library of a few hundred labelled examples, and for each new input pick the most similar ones using embeddings (Lesson 2.2 and Chapter 5). A question about a damaged sofa gets examples about damaged furniture.</p>
          <p>Dynamic few-shot often beats a fixed set when inputs are very varied. The costs: an embedding lookup per request, and a prompt that changes every time, which works against prompt caching (Lesson 4.6). Put the fixed instructions <b>first</b> and the dynamic examples later, so the fixed part can still be cached.</p>`,
        tip: 'Your example library grows naturally: every time you fix a wrong answer in review, the corrected pair can become an example.'
      }
    ],
    mistakes: [
      'Using tidy, unrealistic examples that do not look like real input.',
      'Unbalanced labels in the examples, biasing the model.',
      'Examples that break the format rules the instructions describe.',
      'Using evaluation cases as examples, so scores look better than reality.',
      'Adding twenty examples when three would do, paying for them on every call.'
    ],
    recap: [
      'Examples show what is hard to describe: format, tone and boundaries between categories.',
      'Choose realistic, diverse, correct examples, including hard boundary cases; three to five is usually enough.',
      'Watch for copied details, label imbalance, order effects and format drift.',
      'Format examples as tagged blocks or as fake user and assistant turns.',
      'Dynamic examples picked by similarity help varied inputs; keep fixed instructions first for caching.'
    ],
    exercises: [
      {
        id: 'fs-bias',
        kind: 'scenario',
        type: 'choice',
        title: 'Why so many "billing"?',
        instructions: '<p>A ticket classifier with five examples labels far too many tickets as <code>billing</code>. The examples are: billing, billing, delivery, billing, billing. What is the most likely cause and fix?</p>',
        options: [
          { text: 'The temperature is too high; set it to 2', why: 'Higher temperature adds randomness, not balance.' },
          { text: 'Label imbalance in the examples; balance them across the four labels and shuffle the order', why: 'Yes. Four of five examples (including the last) are billing, which pushes the model towards it.' },
          { text: 'The model is too small; use a frontier model', why: 'A bigger model may resist the bias more, but the cause is in the prompt.' },
          { text: 'Remove the instructions and keep only examples', why: 'That would make the bias worse.' }
        ],
        answer: 1,
        hint: 'Count the labels.'
      },
      {
        id: 'fs-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Good example or bad example?',
        instructions: '<p>You are writing examples for a model that extracts a delivery date from customer emails. Which candidates should you keep?</p>',
        buckets: ['Keep', 'Leave out'],
        items: [
          { text: 'A messy real email with a typo and the date written as "next tues"', bucket: 'Keep', why: 'Realistic and tests relative dates.' },
          { text: 'An email with no date at all, labelled "none"', bucket: 'Keep', why: 'Teaches the way out.' },
          { text: 'A fifth example almost identical to the first', bucket: 'Leave out', why: 'Adds cost, no new information.' },
          { text: 'A case from your evaluation test set', bucket: 'Leave out', why: 'Leaks test data into the prompt.' },
          { text: 'An email with two dates, labelled with the delivery one', bucket: 'Keep', why: 'A hard boundary case.' },
          { text: 'An example whose answer has a mistake', bucket: 'Leave out', why: 'Wrong examples teach wrong behaviour.' }
        ],
        hint: 'Realistic, diverse, correct, and separate from the test set.'
      },
      {
        id: 'fs-pick',
        title: 'Pick balanced examples',
        instructions: `<p>Write <code>pickExamples(library, perLabel)</code>. <code>library</code> is an array of <code>{ input, label }</code>. Return up to <code>perLabel</code> examples for each label, keeping the library order within a label, then <b>interleave</b> them round-robin by label so labels alternate: first example of each label (in the order labels first appear), then the second of each, and so on.</p>`,
        starter: `function pickExamples(library, perLabel) {
}

const lib = [
  { input: 'Charged twice', label: 'billing' }, { input: 'Card declined', label: 'billing' },
  { input: 'Refund to old card?', label: 'billing' }, { input: 'Parcel late', label: 'delivery' },
  { input: 'Wrong address', label: 'delivery' }, { input: 'Return a lamp', label: 'returns' }
];
console.log(pickExamples(lib, 2).map((e) => e.label));`,
        solution: `function pickExamples(library, perLabel) {
  const groups = new Map();
  for (const ex of library) {
    if (!groups.has(ex.label)) groups.set(ex.label, []);
    const g = groups.get(ex.label);
    if (g.length < perLabel) g.push(ex);
  }
  const out = [];
  for (let i = 0; i < perLabel; i++) {
    for (const g of groups.values()) if (g[i]) out.push(g[i]);
  }
  return out;
}

const lib = [
  { input: 'Charged twice', label: 'billing' }, { input: 'Card declined', label: 'billing' },
  { input: 'Refund to old card?', label: 'billing' }, { input: 'Parcel late', label: 'delivery' },
  { input: 'Wrong address', label: 'delivery' }, { input: 'Return a lamp', label: 'returns' }
];
console.log(pickExamples(lib, 2).map((e) => e.label));`,
        tests: `
          const lib = [{ input: 'Charged twice', label: 'billing' }, { input: 'Card declined', label: 'billing' }, { input: 'Refund to old card?', label: 'billing' }, { input: 'Parcel late', label: 'delivery' }, { input: 'Wrong address', label: 'delivery' }, { input: 'Return a lamp', label: 'returns' }];
          test('interleaves labels', () => assertEqual(pickExamples(lib, 2).map((e) => e.label), ['billing', 'delivery', 'returns', 'billing', 'delivery']));
          test('keeps library order within a label', () => assertEqual(pickExamples(lib, 2).map((e) => e.input), ['Charged twice', 'Parcel late', 'Return a lamp', 'Card declined', 'Wrong address']));
          test('one per label', () => assertEqual(pickExamples(lib, 1).length, 3));
          test('empty library', () => assertEqual(pickExamples([], 3), []));
        `,
        hint: 'Group by label with a Map (it keeps insertion order), then take index 0 of every group, index 1 of every group…'
      }
    ],
    quiz: [
      { q: 'A "few-shot" prompt contains…', options: ['A handful of input and output examples', 'A few words', 'Several models', 'A low temperature'], answer: 0, explain: 'Shots are examples.' },
      { q: 'Which examples teach the most?', options: ['Realistic cases near the boundary between categories', 'The easiest, most obvious cases', 'Identical examples repeated', 'Made-up perfect examples'], answer: 0, explain: 'Boundaries are where the model needs guidance.' },
      { q: 'All five examples have the same label. The likely effect?', options: ['The model favours that label', 'Nothing', 'Lower cost', 'Better calibration'], answer: 0, explain: 'Label imbalance biases outputs.' },
      { q: 'Why keep examples separate from your test set?', options: ['Otherwise scores look better than real performance', 'Tests run faster', 'It is required by APIs', 'To save tokens'], answer: 0, explain: 'That is test leakage.' },
      { q: 'What is "dynamic few-shot"?', options: ['Choosing the most similar examples for each request', 'Changing the model every call', 'Randomly deleting examples', 'Streaming examples'], answer: 0, explain: 'Usually by embedding similarity.' },
      { q: 'With dynamic examples, where should fixed instructions go to keep caching useful?', options: ['First, before the changing examples', 'Last', 'In a separate request', 'Nowhere'], answer: 0, explain: 'Caches work on a stable prefix.' }
    ],
    project: {
      id: 'fs-project',
      title: 'Similar examples, as chat turns',
      instructions: `<p>Build dynamic few-shot. Write <code>buildFewShot(library, query, k)</code>:</p>
        <ol>
          <li>Score each library example by <b>word overlap</b> with <code>query</code>: the number of distinct lowercase words (split on anything that is not a letter or digit) that appear in both <code>example.input</code> and the query.</li>
          <li>Take the <code>k</code> examples with the highest scores (ties keep library order), skipping examples with a score of 0.</li>
          <li>Return a messages array: for each chosen example a <code>user</code> message with its input and an <code>assistant</code> message with its label, then a final <code>user</code> message with the query.</li>
        </ol>`,
      starter: `function buildFewShot(library, query, k) {
}

const lib = [
  { input: 'My sofa arrived with a torn cushion', label: 'returns' },
  { input: 'You charged my card twice', label: 'billing' },
  { input: 'The parcel is three days late', label: 'delivery' },
  { input: 'The table arrived with a scratched top', label: 'returns' }
];
console.log(buildFewShot(lib, 'My chair arrived with a broken leg', 2));`,
      solution: `function buildFewShot(library, query, k) {
  const words = (s) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const q = words(query);
  const scored = library.map((ex, i) => {
    let score = 0;
    for (const w of words(ex.input)) if (q.has(w)) score++;
    return { ex, score, i };
  }).filter((s) => s.score > 0);
  scored.sort((a, b) => b.score - a.score || a.i - b.i);
  const messages = [];
  for (const s of scored.slice(0, k)) {
    messages.push({ role: 'user', content: s.ex.input }, { role: 'assistant', content: s.ex.label });
  }
  messages.push({ role: 'user', content: query });
  return messages;
}

const lib = [
  { input: 'My sofa arrived with a torn cushion', label: 'returns' },
  { input: 'You charged my card twice', label: 'billing' },
  { input: 'The parcel is three days late', label: 'delivery' },
  { input: 'The table arrived with a scratched top', label: 'returns' }
];
console.log(buildFewShot(lib, 'My chair arrived with a broken leg', 2));`,
      tests: `
        const lib = [{ input: 'My sofa arrived with a torn cushion', label: 'returns' }, { input: 'You charged my card twice', label: 'billing' }, { input: 'The parcel is three days late', label: 'delivery' }, { input: 'The table arrived with a scratched top', label: 'returns' }];
        test('picks the most similar examples', () => assertEqual(buildFewShot(lib, 'My chair arrived with a broken leg', 2).map((m) => m.content).slice(0, 4), ['My sofa arrived with a torn cushion', 'returns', 'The table arrived with a scratched top', 'returns']));
        test('ends with the query as a user message', () => { const m = buildFewShot(lib, 'Where is my parcel', 1); assertEqual(m[m.length - 1], { role: 'user', content: 'Where is my parcel' }); });
        test('alternates user and assistant', () => assertEqual(buildFewShot(lib, 'My chair arrived with a broken leg', 2).map((m) => m.role), ['user', 'assistant', 'user', 'assistant', 'user']));
        test('skips zero-overlap examples', () => assertEqual(buildFewShot(lib, 'hello', 3), [{ role: 'user', content: 'hello' }]));
        test('counts distinct words, case-insensitive', () => assertEqual(buildFewShot(lib, 'CARD card twice!', 1)[1].content, 'billing'));
      `,
      hint: 'A Set of words for the query; count overlaps; sort by score then index; build the turns.'
    }
  });
})();

(function () {
  window.LESSONS.push({
    id: 'golden-datasets',
    title: 'Building Golden Datasets',
    summary: 'Where good eval cases come from, how to label them consistently, how many you need for the differences you care about, covering the slices that matter, and keeping the set frozen, versioned and free of duplicates and leaks.',
    sections: [
      {
        heading: 'What makes a case golden',
        html: `
          <p>A <b>golden dataset</b> is the fixed set of cases you trust enough to make decisions with. A good case is:</p>
          <ul>
            <li><b>Realistic</b>: it looks like what users actually send, typos and all.</li>
            <li><b>Labelled</b>: it says what a right answer is, either an exact value ("category: damaged") or properties ("mentions OL-1042; offers a collection date; no promise of a refund").</li>
            <li><b>Purposeful</b>: you know why it is there (common case, known bug, edge case, attack).</li>
            <li><b>Stable</b>: its label does not depend on facts that change weekly, or it records the date it was true.</li>
          </ul>
          <p>A hundred cases like this are worth more than ten thousand scraped inputs with no labels.</p>`
      },
      {
        heading: 'Where cases come from',
        html: `
          <table class="tbl">
            <tr><th>Source</th><th>Good for</th><th>Watch out for</th></tr>
            <tr><td><b>Production logs</b></td><td>The real mix of requests</td><td>Personal data: remove or mask it first (Chapter 10)</td></tr>
            <tr><td><b>Bug reports and complaints</b></td><td>Known failures; every one becomes a case</td><td>Over-weighting rare, loud cases</td></tr>
            <tr><td><b>Hand-written edge cases</b></td><td>Empty input, very long input, other languages, ambiguous requests</td><td>Cases nobody would really send</td></tr>
            <tr><td><b>Adversarial cases</b></td><td>Prompt injection, abuse, policy probing</td><td>Keep them in their own slice</td></tr>
            <tr><td><b>Synthetic (model-written)</b></td><td>Filling gaps fast: "write 20 refund requests from elderly customers"</td><td>Sameness; always read and edit them, and label them yourself</td></tr>
          </table>
          <p>Before launch you have no logs, so start with hand-written and synthetic cases, then replace them with real ones as traffic arrives.</p>`
      },
      {
        heading: 'Labelling consistently',
        html: `
          <p>Two careful people will label the same case differently unless the rules are written down. Write <b>labelling guidelines</b>: each label\'s meaning, examples of each, and how to decide the hard cases ("a damaged item the customer wants refunded is <i>damaged</i>, not <i>refund</i>").</p>
          <p>Then check them: have two people label the same 50 cases and measure how often they agree. Low agreement means the guidelines (or the categories) are unclear, and no model can score well against labels people cannot agree on. Cases nobody can agree on are often better removed or relabelled as "ambiguous", with a scorer that accepts either answer.</p>`
      },
      {
        heading: 'How many cases?',
        html: `
          <p>A pass rate measured on <i>n</i> cases is uncertain. A quick 95% <b>margin of error</b> for a rate <i>p</i> is about:</p>
          <pre class="w-code">margin ≈ 1.96 × √( p × (1 − p) / n )</pre>
          <p>At 80% on 100 cases the margin is about ±8 points; on 400 cases, about ±4. So a change from 80% to 83% on 100 cases may be noise. The widget below lets you see the band shrink as the set grows.</p>
          <ul>
            <li>To spot <b>big</b> problems (a broken prompt): 50 to 100 cases are enough.</li>
            <li>To compare <b>close</b> versions (two good models): hundreds, and compare the same cases case by case (Lesson 9.1).</li>
            <li>Each <b>slice</b> you care about needs enough cases of its own (Lesson 9.5): 300 cases with only 9 in Irish tells you little about Irish.</li>
          </ul>`
      },
      {
        heading: 'Keep it clean and frozen',
        html: `
          <ul>
            <li><b>Version it</b>: store cases in the repository or a dataset store, with a version number in every report. Comparing runs on different versions compares nothing.</li>
            <li><b>Freeze the test set</b>: keep a <i>dev</i> set you look at and tune on freely, and a <i>test</i> set you only run before releases. Tuning prompts on the test set makes its score optimistic.</li>
            <li><b>Remove duplicates</b>: near-identical cases inflate one behaviour\'s weight.</li>
            <li><b>Avoid leakage</b>: never paste eval cases into prompts as few-shot examples, and never use them as fine-tuning data.</li>
            <li><b>Retire and refresh</b>: when a policy changes, update or retire the cases that depend on it.</li>
          </ul>`,
        tip: 'Give every case an id and a short "why" field. Six months later, "case 418: Irish-language damaged-item complaint, from bug #212" saves a lot of guessing.'
      }
    ],
    mistakes: [
      'Unlabelled cases, so nothing can be scored automatically.',
      'Copying production logs into the eval without removing personal data.',
      'Synthetic cases used unread, all sounding the same.',
      'No labelling guidelines, so labels disagree with each other.',
      'Reading a 3-point change on 100 cases as a real improvement.',
      'Tuning prompts on the same test set used to approve releases.'
    ],
    recap: [
      'Golden cases are realistic, labelled, purposeful and stable.',
      'Mix production samples, bug reports, edge cases, adversarial and reviewed synthetic cases.',
      'Write labelling guidelines and check that two people agree.',
      'Margin of error ≈ 1.96 × √(p(1−p)/n): small sets only detect big changes.',
      'Version the set, keep a frozen test split, remove duplicates and never leak cases into prompts or training.'
    ],
    exercises: [
      {
        id: 'gd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Keep, fix or drop?',
        instructions: '<p>Decide what to do with each candidate case for a support-ticket classifier eval.</p>',
        buckets: ['Keep', 'Fix first', 'Drop'],
        items: [
          { text: 'A real ticket about a cracked table leg, labelled damaged', bucket: 'Keep', why: 'Realistic and labelled.' },
          { text: 'A real ticket that includes the customer\'s phone number and address', bucket: 'Fix first', why: 'Mask the personal data before storing it.' },
          { text: 'A ticket identical to case 12 except for one comma', bucket: 'Drop', why: 'A duplicate over-weights one behaviour.' },
          { text: 'A synthetic ticket nobody has read yet', bucket: 'Fix first', why: 'Read and label it yourself before trusting it.' },
          { text: 'A prompt-injection attempt from last week\'s logs, labelled other', bucket: 'Keep', why: 'Adversarial cases belong in their own slice.' },
          { text: 'A ticket two labellers disagreed on, with no rule to decide it', bucket: 'Fix first', why: 'Settle the guideline or mark it ambiguous.' }
        ],
        hint: 'Realistic and labelled stays; duplicates go.'
      },
      {
        id: 'gd-margin',
        kind: 'estimate',
        title: 'How sure is 90%?',
        instructions: '<p>Your classifier scores 90% on 400 cases. Using margin ≈ 1.96 × √(p(1−p)/n), what is the 95% margin of error, in percentage points?</p>',
        answer: 2.9,
        range: [2.7, 3.1],
        unit: 'points',
        steps: ['p(1−p) = 0.9 × 0.1 = 0.09', '0.09 / 400 = 0.000225; √ = 0.015', '1.96 × 0.015 = 0.0294', 'About ±2.9 percentage points'],
        hint: 'Work in fractions, then convert to points.'
      },
      {
        id: 'gd-dedupe',
        title: 'Remove near-duplicates',
        instructions: `<p>Write <code>dedupe(cases)</code>. Two cases are duplicates when their <code>input</code> texts are equal after lower-casing, removing every character that is not a letter, digit or space, and collapsing runs of spaces into one (trim the ends too). Keep the <b>first</b> of each group. Return <code>{ kept, removed }</code>, where <code>kept</code> is the list of kept cases in order and <code>removed</code> lists <code>[removedId, keptId]</code> pairs in order.</p>`,
        starter: `function dedupe(cases) {
}

console.log(dedupe([
  { id: 1, input: 'Where is my order?' },
  { id: 2, input: 'where is my  order' },
  { id: 3, input: 'Cracked table leg' }
]));`,
        solution: `function dedupe(cases) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, ' ').trim();
  const first = new Map();
  const kept = [], removed = [];
  for (const c of cases) {
    const k = norm(c.input);
    if (first.has(k)) removed.push([c.id, first.get(k)]);
    else { first.set(k, c.id); kept.push(c); }
  }
  return { kept, removed };
}

console.log(dedupe([
  { id: 1, input: 'Where is my order?' },
  { id: 2, input: 'where is my  order' },
  { id: 3, input: 'Cracked table leg' }
]));`,
        tests: `
          const C = [{ id: 1, input: 'Where is my order?' }, { id: 2, input: 'where is my  order' }, { id: 3, input: 'Cracked table leg' }, { id: 4, input: '  WHERE is my order!! ' }, { id: 5, input: 'Cracked table legs' }];
          test('keeps the first of each group', () => assertEqual(dedupe(C).kept.map((c) => c.id), [1, 3, 5]));
          test('reports removed pairs', () => assertEqual(dedupe(C).removed, [[2, 1], [4, 1]]));
          test('digits matter', () => assertEqual(dedupe([{ id: 'a', input: 'OL-1042 late' }, { id: 'b', input: 'OL-1043 late' }]).removed, []));
          test('empty list', () => assertEqual(dedupe([]), { kept: [], removed: [] }));
        `,
        hint: 'Normalise each input into a key, and remember the first id per key.'
      }
    ],
    quiz: [
      { q: 'Which makes a case "golden"?', options: ['It was written by a model', 'It is realistic, labelled, purposeful and stable', 'It is very long', 'It always passes'], answer: 1, explain: 'Trustworthy enough to decide with.' },
      { q: 'Before launch, with no logs, where do cases come from?', options: ['Nowhere; wait for traffic', 'Hand-written and reviewed synthetic cases, replaced by real ones later', 'Public benchmarks only', 'The test set of another company'], answer: 1, explain: 'Start realistic, then swap in real data.' },
      { q: 'Two labellers agree on only 60% of cases. What does that suggest?', options: ['The model is bad', 'The guidelines or categories are unclear', 'They need faster computers', 'Nothing'], answer: 1, explain: 'Fix the labels before blaming the model.' },
      { q: 'At 80% on 100 cases, roughly what is the 95% margin of error?', options: ['±1 point', '±8 points', '±20 points', '±0.1 points'], answer: 1, explain: '1.96 × √(0.16/100) ≈ 0.078.' },
      { q: 'Why keep a frozen test set separate from the dev set?', options: ['To save disk space', 'Tuning on the test set makes its score optimistic', 'Models require it', 'It runs faster'], answer: 1, explain: 'Keep one honest measurement.' },
      { q: 'Which is leakage?', options: ['Versioning the dataset', 'Pasting eval cases into the prompt as few-shot examples', 'Removing duplicates', 'Masking personal data'], answer: 1, explain: 'The model has then seen the answers.' }
    ],
    project: {
      id: 'gd-project',
      title: 'A dataset coverage report',
      instructions: `<p>Write <code>coverage(cases, { slices, minPerSlice = 20 })</code>. Each case has a <code>tags</code> list (for example <code>['refund', 'irish']</code>). <code>slices</code> is the list of tags you care about. Return:</p>
        <ul>
          <li><code>counts</code>: an object mapping each slice to how many cases carry that tag (0 if none);</li>
          <li><code>short</code>: slices with fewer than <code>minPerSlice</code> cases, sorted by count ascending (ties keep the order in <code>slices</code>);</li>
          <li><code>untagged</code>: ids of cases that carry none of the slices;</li>
          <li><code>ok</code>: true when <code>short</code> and <code>untagged</code> are both empty.</li>
        </ul>`,
      starter: `function coverage(cases, { slices, minPerSlice = 20 }) {
}

console.log(coverage([{ id: 1, tags: ['refund'] }, { id: 2, tags: ['delivery', 'irish'] }, { id: 3, tags: ['spam'] }], { slices: ['refund', 'delivery', 'irish'], minPerSlice: 1 }));`,
      solution: `function coverage(cases, { slices, minPerSlice = 20 }) {
  const counts = {};
  slices.forEach((s) => { counts[s] = 0; });
  const untagged = [];
  for (const c of cases) {
    const hits = (c.tags || []).filter((t) => slices.includes(t));
    hits.forEach((t) => { counts[t]++; });
    if (!hits.length) untagged.push(c.id);
  }
  const short = slices.filter((s) => counts[s] < minPerSlice).sort((a, b) => counts[a] - counts[b]);
  return { counts, short, untagged, ok: !short.length && !untagged.length };
}

console.log(coverage([{ id: 1, tags: ['refund'] }, { id: 2, tags: ['delivery', 'irish'] }, { id: 3, tags: ['spam'] }], { slices: ['refund', 'delivery', 'irish'], minPerSlice: 1 }));`,
      tests: `
        const C = [{ id: 1, tags: ['refund'] }, { id: 2, tags: ['delivery', 'irish'] }, { id: 3, tags: ['spam'] }, { id: 4, tags: ['refund'] }, { id: 5, tags: [] }];
        test('counts', () => assertEqual(coverage(C, { slices: ['refund', 'delivery', 'irish', 'damaged'] }).counts, { refund: 2, delivery: 1, irish: 1, damaged: 0 }));
        test('short slices sorted, ties in order', () => assertEqual(coverage(C, { slices: ['refund', 'delivery', 'irish', 'damaged'], minPerSlice: 2 }).short, ['damaged', 'delivery', 'irish']));
        test('untagged', () => assertEqual(coverage(C, { slices: ['refund', 'delivery'] }).untagged, [3, 5]));
        test('ok when covered', () => assertEqual(coverage([{ id: 1, tags: ['a'] }, { id: 2, tags: ['b'] }], { slices: ['a', 'b'], minPerSlice: 1 }).ok, true));
        test('not ok when short', () => assertEqual(coverage(C, { slices: ['refund'] }).ok, false));
      `,
      hint: 'Start every slice at 0; a case with no matching tag is untagged.'
    }
  });
})();

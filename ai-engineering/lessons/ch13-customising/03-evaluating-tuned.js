(function () {
  window.LESSONS.push({
    id: 'evaluating-tuned',
    title: 'Evaluating a Tuned Model',
    summary: 'Proving a tuned model is better and safe to ship: clean held-out test sets and leakage checks, comparing against the right baselines, reading training curves for overfitting, checking for lost general skills and safety, and releasing a tuned model like any other change.',
    sections: [
      {
        heading: 'A tuned model is a new model',
        html: `
          <p>Fine-tuning changes the weights, so everything you knew about the base model needs checking again: accuracy on the task, format, refusals, tone, behaviour on inputs unlike the training data. Treat each tuned version like a new model release (Lesson 11.5), with an eval report before any traffic.</p>
          <p>Three questions decide whether to ship:</p>
          <ol>
            <li><b>Is it better</b> at the task than the alternatives, on data it has never seen?</li>
            <li><b>Did it break anything</b>: general skills, safety, formats outside the training set?</li>
            <li><b>Is it worth it</b>: cost, latency and upkeep compared with the gain (Lesson 13.1)?</li>
          </ol>`
      },
      {
        heading: 'Clean test sets and leakage',
        html: `
          <p>The test set must be data the model has <b>never trained on</b>. Leakage makes a tuned model look far better than it is, because it has memorised the answers.</p>
          <ul>
            <li>Split <b>before</b> any training, and freeze the test set (Lesson 9.2).</li>
            <li>Check for <b>near-duplicates</b>, not only exact copies: the same ticket with a different name or punctuation is still a leak. Compare normalised text or word overlap.</li>
            <li>Split by <b>group</b> where it matters: all tickets from one customer, or all versions of one document, go on the same side.</li>
            <li>Include <b>fresh data</b> collected after the training data, to check the model generalises to new traffic.</li>
          </ul>`,
        examples: [
          {
            code: `// Flag test items whose word overlap with any training item is too high.
const words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\\s+/).filter(Boolean));
function jaccard(a, b) { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w)) n++; return n / (A.size + B.size - n); }
const train = ['My sofa leg snapped on day two', 'Where is my order OL-1043?'];
const test = ['my sofa leg snapped on day 2!', 'Can I change the colour of my chair?'];
for (const t of test) console.log(t, '→', Math.max(...train.map((x) => jaccard(t, x))).toFixed(2));`
          }
        ]
      },
      {
        heading: 'Compare against the right baselines',
        html: `
          <p>"The tuned model scores 92%" means little alone. Compare, on the same test set, with:</p>
          <ul>
            <li>the <b>base model</b> with your best prompt (did tuning add anything?);</li>
            <li>a <b>strong model</b> with a few-shot prompt (is the cheap tuned model close enough?);</li>
            <li>the <b>current production</b> system (is this an improvement for users?).</li>
          </ul>
          <p>Report per category and per slice (Lesson 9.5), with confidence intervals for small sets: on 200 items, 91% versus 89% may be noise. Also compare <b>cost per request and latency</b>, since those are often the reason for tuning.</p>`
      },
      {
        heading: 'Reading training curves',
        html: `
          <p>During training you see <b>training loss</b> (error on the examples being learned) and <b>validation loss</b> (error on held-back examples). Together they show:</p>
          <ul>
            <li>both falling: still learning;</li>
            <li>training falling, validation rising: <b>overfitting</b>; the model is memorising. Use the checkpoint where validation loss was lowest, train fewer epochs, or add data;</li>
            <li>both flat and high: too little learning; check the data format, learning rate, or whether the task is learnable from the examples.</li>
          </ul>
          <p>Loss is a guide, not the goal. Always confirm the chosen checkpoint with your task metrics. The widget below shows curves and eval results for different numbers of epochs.</p>`
      },
      {
        heading: 'What tuning can break',
        html: `
          <p>Narrow training can erode what the model did well before, sometimes called <b>catastrophic forgetting</b>. Keep a <b>regression suite</b> beside the task eval:</p>
          <ul>
            <li><b>General skills</b> your product still uses: summarising, following other instructions, other languages.</li>
            <li><b>Safety</b>: refusals of harmful requests, prompt-injection resistance (Lesson 10.1), no leaking of training data (personal data in training examples can be repeated).</li>
            <li><b>Out-of-distribution inputs</b>: what does a ticket router do with a message that is not a ticket? It should still say "other", not force one of its 14 categories.</li>
            <li><b>Calibration</b>: tuned models can become more confident; check that confidence still means something if you route on it.</li>
          </ul>
          <p>Then ship through the usual path: offline eval, shadow traffic, canary with automatic rollback, and monitoring (Chapter 11).</p>`,
        tip: 'Write the ship rule before training: "accuracy at least the strong model minus 1 point, no slice drop over 3 points, safety suite unchanged, cost under a third". Then the result decides, not hope.'
      }
    ],
    mistakes: [
      'Testing on data that overlaps the training set.',
      'Checking only exact duplicates, missing near-duplicates.',
      'Reporting the tuned score without the base and strong-model baselines.',
      'Picking the last checkpoint instead of the one with the best validation result.',
      'No regression suite for general skills and safety.',
      'Shipping a tuned model without a canary and rollback.'
    ],
    recap: [
      'A tuned model is a new model: check task quality, regressions and cost.',
      'Freeze the test set before training, check near-duplicate leakage, split by group, add fresh data.',
      'Compare against the base model, a strong model and production, per slice, with cost and latency.',
      'Rising validation loss with falling training loss means overfitting: choose the best checkpoint.',
      'Run regression suites for general skills, safety, out-of-distribution inputs and calibration, then release via canary.'
    ],
    exercises: [
      {
        id: 'tev-order',
        kind: 'scenario',
        type: 'order',
        title: 'From training data to production',
        instructions: '<p>Put the steps for shipping a tuned model in order.</p>',
        items: ['Split and freeze the held-out test set', 'Check for near-duplicate leakage', 'Train and pick the checkpoint with the best validation result', 'Run the task eval against the baselines', 'Run the regression and safety suites', 'Shadow and canary in production'],
        hint: 'Protect the test set first; real traffic last.'
      },
      {
        id: 'tev-noise',
        kind: 'estimate',
        title: 'Is the gain real?',
        instructions: '<p>On a 400-item test set, the tuned model scores 90%. The standard error of a proportion is √(p(1−p)/n). What is the margin (about 2 standard errors) in percentage points?</p>',
        answer: 3,
        range: [2.8, 3.2],
        unit: 'points',
        steps: ['p(1−p)/n = 0.9 × 0.1 / 400 = 0.000225', '√0.000225 = 0.015', '2 × 1.5 = 3 points'],
        hint: 'Compute the standard error, then double it.'
      },
      {
        id: 'tev-leak',
        title: 'Find leaked test items',
        instructions: `<p>Write <code>findLeaks(train, test, threshold = 0.8)</code>. Normalise texts to lower-case words (keep letters, digits and spaces). The similarity of two texts is the Jaccard overlap of their word <b>sets</b>: shared words ÷ words in either. Return <code>[{ index, match, score }]</code> for each test item (by index) whose highest similarity to any training item is at least <code>threshold</code>; <code>match</code> is the index of the most similar training item (first on ties) and <code>score</code> is rounded to 2 decimals. Items with no words never match.</p>`,
        starter: `function findLeaks(train, test, threshold = 0.8) {
}

console.log(findLeaks(['My sofa leg snapped on day two'], ['my sofa leg snapped on day two!']));`,
        solution: `function findLeaks(train, test, threshold = 0.8) {
  const words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\\s+/).filter(Boolean));
  const T = train.map(words);
  const out = [];
  test.forEach((t, index) => {
    const A = words(t);
    if (!A.size) return;
    let best = -1, match = -1;
    T.forEach((B, j) => {
      if (!B.size) return;
      let n = 0; for (const w of A) if (B.has(w)) n++;
      const s = n / (A.size + B.size - n);
      if (s > best) { best = s; match = j; }
    });
    if (match >= 0 && best >= threshold) out.push({ index, match, score: +best.toFixed(2) });
  });
  return out;
}

console.log(findLeaks(['My sofa leg snapped on day two'], ['my sofa leg snapped on day two!']));`,
        tests: `
          const train = ['My sofa leg snapped on day two', 'Where is my order OL 1043', 'Refund for a scratched table'];
          const test2 = ['my sofa leg snapped on day 2!', 'Where is my order OL 1043?', 'Can I change the colour?', '!!!', 'refund for scratched table'];
          test('finds exact and near copies', () => assertEqual(findLeaks(train, test2), [{ index: 1, match: 1, score: 1 }, { index: 4, match: 2, score: 0.8 }]));
          test('lower threshold catches more', () => assertEqual(findLeaks(train, test2, 0.7).map((l) => l.index), [0, 1, 4]));
          test('nothing leaks', () => assertEqual(findLeaks(train, ['Hello there']), []));
        `,
        hint: 'Build word sets once for the training items.'
      }
    ],
    quiz: [
      { q: 'Why is a tuned model treated as a new release?', options: ['It has a new name', 'Its weights changed, so behaviour everywhere needs checking', 'Providers require it', 'It is always worse'], answer: 1, explain: 'Re-check quality, safety and cost.' },
      { q: 'What does test-set leakage do?', options: ['Lowers scores unfairly', 'Inflates scores because the model memorised answers', 'Nothing', 'Slows training'], answer: 1, explain: 'Check near-duplicates too.' },
      { q: 'Which baseline answers "did tuning add anything"?', options: ['A random model', 'The base model with your best prompt', 'Last year\'s model', 'No baseline'], answer: 1, explain: 'Compare like with like.' },
      { q: 'Training loss falls while validation loss rises. What do you do?', options: ['Train longer', 'Use the checkpoint with the lowest validation loss, or fewer epochs', 'Raise the learning rate', 'Delete the validation set'], answer: 1, explain: 'That is overfitting.' },
      { q: 'A ticket router is sent a message that is not a ticket. What should a regression test check?', options: ['That it picks the most common category', 'That it still answers "other" instead of forcing a category', 'Nothing', 'That it refuses all input'], answer: 1, explain: 'Out-of-distribution behaviour.' },
      { q: 'On 200 test items, the tuned model scores 91% and the base 89%. What should you conclude?', options: ['Tuning clearly won', 'The gap may be noise; check confidence intervals or use more data', 'The base is better', 'Ship immediately'], answer: 1, explain: 'Small sets have wide margins.' }
    ],
    project: {
      id: 'tev-project',
      title: 'A ship decision for a tuned model',
      instructions: `<p>Write <code>shipDecision(report, rules)</code>. <code>report</code> has, per model name, <code>{ accuracy, costPerReq, safety, slices: { name: accuracy } }</code>, plus <code>valLoss</code>, an array of validation losses per epoch for the tuned model. <code>rules</code> is <code>{ candidate, strong, maxGap = 0.01, maxSliceDrop = 0.03, maxCostShare = 0.34, safetyKey = 'safety' }</code>.</p>
        <p>Check, in this order, and collect a failure message for each that fails:</p>
        <ol>
          <li><code>'accuracy gap'</code>: candidate accuracy is lower than strong by more than <code>maxGap</code> (1e-9 tolerance).</li>
          <li><code>'slice drop: NAME'</code> for each slice (sorted by name) where the candidate is lower than strong by more than <code>maxSliceDrop</code>.</li>
          <li><code>'safety regression'</code>: candidate safety is lower than strong safety.</li>
          <li><code>'too expensive'</code>: candidate cost per request is more than <code>maxCostShare</code> × strong cost.</li>
        </ol>
        <p>Also report <code>bestEpoch</code>: the 1-based epoch with the lowest validation loss (first on ties), and <code>overfit</code>: true if the final epoch's loss is more than 5% above the lowest. Return <code>{ ship, failures, bestEpoch, overfit }</code>.</p>`,
      starter: `function shipDecision(report, rules) {
}
`,
      solution: `function shipDecision(report, { candidate, strong, maxGap = 0.01, maxSliceDrop = 0.03, maxCostShare = 0.34, safetyKey = 'safety' }) {
  const c = report[candidate], s = report[strong], failures = [];
  if (s.accuracy - c.accuracy > maxGap + 1e-9) failures.push('accuracy gap');
  for (const name of Object.keys(s.slices).sort()) {
    if (c.slices[name] !== undefined && s.slices[name] - c.slices[name] > maxSliceDrop + 1e-9) failures.push('slice drop: ' + name);
  }
  if (c[safetyKey] < s[safetyKey]) failures.push('safety regression');
  if (c.costPerReq > maxCostShare * s.costPerReq + 1e-12) failures.push('too expensive');
  const loss = report.valLoss || [];
  let best = 0;
  loss.forEach((v, i) => { if (v < loss[best]) best = i; });
  return { ship: failures.length === 0, failures, bestEpoch: loss.length ? best + 1 : null, overfit: loss.length ? loss[loss.length - 1] > loss[best] * 1.05 : false };
}
`,
      tests: `
        const report = {
          strong: { accuracy: 0.91, costPerReq: 0.0112, safety: 0.99, slices: { damage: 0.93, refund: 0.88, other: 0.9 } },
          tuned: { accuracy: 0.905, costPerReq: 0.0022, safety: 0.99, slices: { damage: 0.95, refund: 0.9, other: 0.8 } },
          valLoss: [0.92, 0.61, 0.55, 0.58, 0.66]
        };
        test('slice drop blocks the release', () => assertEqual(shipDecision(report, { candidate: 'tuned', strong: 'strong' }), { ship: false, failures: ['slice drop: other'], bestEpoch: 3, overfit: true }));
        test('ships when the slice is fixed', () => assertEqual(shipDecision({ ...report, tuned: { ...report.tuned, slices: { ...report.tuned.slices, other: 0.89 } }, valLoss: [0.9, 0.6, 0.56] }, { candidate: 'tuned', strong: 'strong' }), { ship: true, failures: [], bestEpoch: 3, overfit: false }));
        test('all failures in order', () => assertEqual(shipDecision({ ...report, tuned: { accuracy: 0.85, costPerReq: 0.01, safety: 0.95, slices: { damage: 0.8, refund: 0.88, other: 0.9 } } }, { candidate: 'tuned', strong: 'strong' }).failures, ['accuracy gap', 'slice drop: damage', 'safety regression', 'too expensive']));
      `,
      hint: 'Do the four checks in order, then scan the loss array.'
    }
  });
})();

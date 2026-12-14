(function () {
  window.LESSONS.push({
    id: 'evals-in-ci',
    title: 'Evals in CI',
    summary: 'Running evals automatically on every change: tiers from fast checks on each pull request to full suites nightly, gates built on baselines and thresholds, coping with non-determinism and noise, caching to keep cost down, and tracking quality over time.',
    sections: [
      {
        heading: 'Evals as tests',
        html: `
          <p>An eval nobody runs protects nothing. The fix is the same as for unit tests: run evals <b>automatically</b> in continuous integration (CI) whenever something that affects behaviour changes:</p>
          <ul>
            <li>a prompt or prompt template;</li>
            <li>the model name or version, temperature or other settings;</li>
            <li>tool definitions and descriptions (Chapter 7);</li>
            <li>retrieval: chunking, embeddings, index, reranker (Chapter 6);</li>
            <li>code that builds the context or parses the output.</li>
          </ul>
          <p>Store prompts and settings in the repository, next to the code, so every behaviour change arrives as a reviewable diff and triggers the evals. The scene below shows a harness running 50 cases and a regression turning the CI light red.</p>`
      },
      {
        heading: 'Tiers: fast, full and live',
        html: `
          <table class="tbl">
            <tr><th>Tier</th><th>When</th><th>What runs</th><th>Budget</th></tr>
            <tr><td><b>Smoke</b></td><td>Every pull request</td><td>30 to 100 key cases; code assertions; maybe one judge</td><td>Minutes, pennies</td></tr>
            <tr><td><b>Full</b></td><td>Nightly, and before release</td><td>The whole golden set, all slices, judges, repeated runs</td><td>An hour, a few pounds</td></tr>
            <tr><td><b>Live</b></td><td>Continuously in production</td><td>Sampled outputs graded by judges and reviewers; user signals (Lesson 9.5)</td><td>Ongoing</td></tr>
          </table>
          <p>Smoke tests catch obvious breakage before merging; full runs catch subtler regressions before release; live monitoring catches what no offline set predicted.</p>`
      },
      {
        heading: 'Gates: baselines and thresholds',
        html: `
          <p>A <b>gate</b> turns eval results into pass or fail for the build. Combine three kinds of rule:</p>
          <ul>
            <li><b>Hard floors</b>: format validity 100%; safety cases 100%; grounded-answer rate at least 95%.</li>
            <li><b>No regression against the baseline</b>: compare with the last run on the main branch; fail if a metric drops more than its allowed margin, overall or in any key slice.</li>
            <li><b>Must-pass cases</b>: specific cases (past incidents, legal requirements) that may never fail.</li>
          </ul>
          <p>When the gate fails, the report should say <i>why</i> in one line and link the failing cases: "grounded rate 91.2% (baseline 94.0%, max drop 2.0): 7 new failures". When a drop is intended (a deliberate trade-off), update the baseline in the same pull request so the decision is reviewed.</p>`
      },
      {
        heading: 'Noise and non-determinism',
        html: `
          <p>The same eval run twice can give different numbers: sampling varies, providers update models, judges wobble. If you ignore this, the gate fails randomly and people learn to ignore it.</p>
          <ul>
            <li><b>Pin versions</b>: dated model versions for both the system and the judge.</li>
            <li><b>Reduce randomness</b> where the product allows (lower temperature), but test at production settings (Lesson 9.1).</li>
            <li><b>Repeat</b> flaky-prone cases 3 or 5 times and use the majority or the pass rate per case.</li>
            <li><b>Set margins</b> from measured noise: run the unchanged system a few times, see how much the score moves, and make the allowed drop larger than that.</li>
            <li><b>Quarantine</b> cases that flip without any change, and fix or replace them; do not just delete failures.</li>
          </ul>`,
        examples: [
          {
            code: `// How noisy is our eval? Run the same system several times.
const rng = AI.rng(7);
const caseQuality = Array.from({ length: 100 }, () => 0.75 + rng() * 0.25); // each case passes with this chance
function runOnce() { return caseQuality.filter((p) => rng() < p).length; }
const scores = Array.from({ length: 5 }, runOnce);
console.log('five runs of an unchanged system:', scores.join(', '));
console.log('spread:', Math.max(...scores) - Math.min(...scores), 'points. Set the allowed drop above this.');`
          }
        ]
      },
      {
        heading: 'Cost, caching and tracking',
        html: `
          <ul>
            <li><b>Cache</b> model outputs keyed by everything that affects them (model, prompt version, settings, input). A pull request that only changes the judge re-grades cached outputs instead of regenerating them.</li>
            <li><b>Run only what changed</b> where you can: a change to the refund tool runs the refund slice in the smoke tier.</li>
            <li><b>Budget</b> the full run: cases × repeats × (system calls + judge calls) × price. Know it before you schedule it nightly.</li>
            <li><b>Track over time</b>: store every main-branch run, chart key metrics per slice, and annotate model and prompt changes. Slow drift (a provider\'s silent update, a growing share of new query types) shows up as a trend long before it trips a gate.</li>
          </ul>`,
        tip: 'Make the eval report a comment on the pull request: the headline metrics, the change from baseline, and the newly failing cases with their outputs. Reviewers then discuss behaviour, not just code.'
      }
    ],
    mistakes: [
      'Prompts and model settings living outside the repository, so changes skip the evals.',
      'Running the full, expensive suite on every pull request, so people disable it.',
      'Gates on the overall average only, letting a slice regress.',
      'Floating model versions, so scores move with no change of yours.',
      'Margins tighter than the measured noise, so the gate fails at random.',
      'Deleting failing cases to make the build green.'
    ],
    recap: [
      'Run evals automatically whenever prompts, models, tools, retrieval or context code change; keep them all in the repository.',
      'Use tiers: a smoke set on every pull request, the full set nightly and before release, live monitoring in production.',
      'Gates combine hard floors, no-regression against a baseline (per slice) and must-pass cases, with a one-line reason.',
      'Handle noise with pinned versions, repeats, measured margins and quarantine.',
      'Cache outputs, run what changed, budget the full run, and track metrics over time.'
    ],
    exercises: [
      {
        id: 'evci-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which tier?',
        instructions: '<p>Choose where each check should run.</p>',
        buckets: ['Every pull request', 'Nightly / before release', 'Live in production'],
        items: [
          { text: '50 key cases with format and must-include assertions', bucket: 'Every pull request', why: 'Fast and cheap enough for every change.' },
          { text: 'All 1,200 golden cases, every slice, judges, 3 repeats', bucket: 'Nightly / before release', why: 'Thorough but slow and costly.' },
          { text: 'A judge grading 1% of real answers each hour', bucket: 'Live in production', why: 'Catches what offline sets miss.' },
          { text: 'The cases from last year\'s three incidents', bucket: 'Every pull request', why: 'Must-pass cases are few and critical.' },
          { text: 'Thumbs-down rate by language over the last week', bucket: 'Live in production', why: 'A user signal from real traffic.' },
          { text: 'Pairwise comparison of the new model against the current one on 500 cases', bucket: 'Nightly / before release', why: 'A large comparison before switching.' }
        ],
        hint: 'Fast and critical on every PR; thorough before release; real traffic live.'
      },
      {
        id: 'evci-cost',
        kind: 'estimate',
        title: 'The nightly bill',
        instructions: '<p>The full suite has 1,000 cases, each run 3 times. Each run makes one system call costing £0.002 and two judge calls costing £0.001 each. What does one nightly run cost, in pounds?</p>',
        answer: 12,
        range: [11.5, 12.5],
        unit: 'pounds',
        steps: ['Per run of a case: £0.002 + 2 × £0.001 = £0.004', 'Runs: 1,000 × 3 = 3,000', '3,000 × £0.004 = £12'],
        hint: 'Cost per case-run times the number of case-runs.'
      },
      {
        id: 'evci-gate',
        title: 'An eval gate',
        instructions: `<p>Write <code>gate(current, baseline, rules)</code>. <code>current</code> and <code>baseline</code> map metric names to numbers (percentages). <code>rules</code> maps metric names to <code>{ min, maxDrop }</code> (either may be missing). For each rule, in the order of <code>rules</code>:</p>
          <ul>
            <li>if the metric is missing from <code>current</code>, add <code>'NAME missing'</code>;</li>
            <li>if <code>min</code> is set and the value is below it, add <code>'NAME V below min M'</code>;</li>
            <li>if <code>maxDrop</code> is set, the baseline has the metric, and baseline − value is greater than <code>maxDrop</code>, add <code>'NAME dropped D (max M)'</code> with D rounded to 1 decimal.</li>
          </ul>
          <p>Return <code>{ pass, reasons }</code>, where <code>pass</code> is true when there are no reasons.</p>`,
        starter: `function gate(current, baseline, rules) {
}

console.log(gate({ grounded: 91.2, format: 100 }, { grounded: 94, format: 100 }, { grounded: { maxDrop: 2 }, format: { min: 100 } }));`,
        solution: `function gate(current, baseline, rules) {
  const reasons = [];
  for (const name of Object.keys(rules)) {
    const rule = rules[name], v = current[name];
    if (v === undefined) { reasons.push(name + ' missing'); continue; }
    if (rule.min !== undefined && v < rule.min) reasons.push(name + ' ' + v + ' below min ' + rule.min);
    if (rule.maxDrop !== undefined && baseline[name] !== undefined) {
      const drop = Math.round((baseline[name] - v) * 10) / 10;
      if (baseline[name] - v > rule.maxDrop) reasons.push(name + ' dropped ' + drop + ' (max ' + rule.maxDrop + ')');
    }
  }
  return { pass: !reasons.length, reasons };
}

console.log(gate({ grounded: 91.2, format: 100 }, { grounded: 94, format: 100 }, { grounded: { maxDrop: 2 }, format: { min: 100 } }));`,
        tests: `
          test('a drop fails', () => assertEqual(gate({ grounded: 91.2, format: 100 }, { grounded: 94, format: 100 }, { grounded: { maxDrop: 2 }, format: { min: 100 } }), { pass: false, reasons: ['grounded dropped 2.8 (max 2)'] }));
          test('below min', () => assertEqual(gate({ format: 98 }, {}, { format: { min: 100 } }).reasons, ['format 98 below min 100']));
          test('both rules on one metric', () => assertEqual(gate({ acc: 80 }, { acc: 90 }, { acc: { min: 85, maxDrop: 3 } }).reasons, ['acc 80 below min 85', 'acc dropped 10 (max 3)']));
          test('missing metric', () => assertEqual(gate({}, {}, { recall: { min: 90 } }).reasons, ['recall missing']));
          test('no baseline means no drop check', () => assertEqual(gate({ acc: 50 }, {}, { acc: { maxDrop: 1 } }), { pass: true, reasons: [] }));
          test('small drop passes', () => assertEqual(gate({ acc: 89 }, { acc: 90 }, { acc: { maxDrop: 2 } }).pass, true));
        `,
        hint: 'Check missing first and skip the rest for that metric.'
      }
    ],
    quiz: [
      { q: 'Which change should trigger the evals?', options: ['Only code changes', 'Prompt, model, settings, tools, retrieval or context code changes', 'Only README edits', 'Nothing; run them yearly'], answer: 1, explain: 'Anything that changes behaviour.' },
      { q: 'Why not run the full 1,200-case suite with judges on every pull request?', options: ['It is illegal', 'It is slow and costly, so people disable it; use a smoke tier', 'Judges cannot run in CI', 'It always passes'], answer: 1, explain: 'Tier by speed and cost.' },
      { q: 'An unchanged system scores between 88% and 91% across runs. What maxDrop makes sense?', options: ['0.5 points', 'More than about 3 points, or add repeats', 'Exactly 0', '50 points'], answer: 1, explain: 'Margins above measured noise.' },
      { q: 'A deliberate trade-off lowers one metric. What should the pull request do?', options: ['Delete the failing cases', 'Update the baseline in the same PR so the decision is reviewed', 'Disable the gate', 'Nothing'], answer: 1, explain: 'Make the decision visible.' },
      { q: 'Why cache model outputs in eval runs?', options: ['To hide failures', 'So changes to scoring re-grade existing outputs without regenerating them', 'To make results random', 'Caching is never useful'], answer: 1, explain: 'Cheaper and faster.' },
      { q: 'Scores slowly fall over three months with no changes on your side. What is the likely cause?', options: ['Cosmic rays', 'Drift: a provider update or new kinds of queries', 'The gate', 'Too many tests'], answer: 1, explain: 'Track over time and pin versions.' }
    ],
    project: {
      id: 'evci-project',
      title: 'A noise-aware CI check',
      instructions: `<p>Write <code>async ciCheck({ cases, system, score, repeats = 3, baseline, maxDrop = 2, mustPass = [] })</code>.</p>
        <ul>
          <li>Run every case <code>repeats</code> times: <code>output = await system(c.input, r)</code> (r = 0, 1, …), <code>ok = score(output, c)</code>.</li>
          <li>A case <b>passes</b> if it passed in more than half of its repeats. It is <b>flaky</b> if it passed in some but not all.</li>
          <li><code>rate</code>: percentage of cases passing, rounded to 1 decimal.</li>
          <li>The check fails if <code>baseline - rate &gt; maxDrop</code> (reason <code>'rate R below baseline B'</code>) or any id in <code>mustPass</code> did not pass (reason <code>'must-pass failed: ID'</code>, one per id, in mustPass order).</li>
        </ul>
        <p>Return <code>{ pass, rate, flaky, reasons }</code>, with <code>flaky</code> the ids of flaky cases in case order.</p>`,
      starter: `async function ciCheck({ cases, system, score, repeats = 3, baseline, maxDrop = 2, mustPass = [] }) {
}
`,
      solution: `async function ciCheck({ cases, system, score, repeats = 3, baseline, maxDrop = 2, mustPass = [] }) {
  const passed = new Set(), flaky = [];
  for (const c of cases) {
    let wins = 0;
    for (let r = 0; r < repeats; r++) if (score(await system(c.input, r), c)) wins++;
    if (wins * 2 > repeats) passed.add(c.id);
    if (wins > 0 && wins < repeats) flaky.push(c.id);
  }
  const rate = Math.round(passed.size / cases.length * 1000) / 10;
  const reasons = [];
  if (baseline - rate > maxDrop) reasons.push('rate ' + rate + ' below baseline ' + baseline);
  for (const id of mustPass) if (!passed.has(id)) reasons.push('must-pass failed: ' + id);
  return { pass: !reasons.length, rate, flaky, reasons };
}
`,
      tests: `
        const cases = [{ id: 'a', input: 'a', want: 'A' }, { id: 'b', input: 'b', want: 'B' }, { id: 'c', input: 'c', want: 'C' }, { id: 'd', input: 'd', want: 'D' }];
        const score = (o, c) => o === c.want;
        const steady = async (x) => (x === 'd' ? 'x' : x.toUpperCase());
        const wobbly = async (x, r) => (x === 'b' && r === 1 ? 'x' : x === 'c' && r > 0 ? 'x' : x === 'd' ? 'x' : x.toUpperCase());
        test('steady system', async () => assertEqual(await ciCheck({ cases, system: steady, score, baseline: 75 }), { pass: true, rate: 75, flaky: [], reasons: [] }));
        test('majority vote and flaky cases', async () => assertEqual(await ciCheck({ cases, system: wobbly, score, baseline: 75 }), { pass: false, rate: 50, flaky: ['b', 'c'], reasons: ['rate 50 below baseline 75'] }));
        test('must-pass ids', async () => assertEqual((await ciCheck({ cases, system: steady, score, baseline: 70, mustPass: ['a', 'd'] })).reasons, ['must-pass failed: d']));
        test('repeats are passed to the system', async () => { const seen = []; await ciCheck({ cases: [cases[0]], system: async (x, r) => { seen.push(r); return 'A'; }, score, baseline: 0, repeats: 5 }); assertEqual(seen, [0, 1, 2, 3, 4]); });
        test('within the margin passes', async () => assertEqual((await ciCheck({ cases, system: steady, score, baseline: 76.5 })).pass, true));
      `,
      hint: 'Count wins per case; majority means wins × 2 > repeats.'
    }
  });
})();

(function () {
  window.LESSONS.push({
    id: 'why-evals',
    title: 'Why Evals',
    summary: 'Why AI features need evaluations the way ordinary code needs tests: the parts of an eval (cases, the system under test, scorers and a report), the kinds of eval from simple assertions to A/B tests, and the loop of looking at failures, fixing and re-running that drives quality up.',
    sections: [
      {
        heading: 'Vibes do not scale',
        html: `
          <figure class="ai-cover"><img src="images/oak-evaluation.jpg" alt="An oak balance scale holding a stack of green ceramic tiles on one side and terracotta tiles on the other, beside a small chart tile with a rising line, a dish of mixed tiles and a magnifier."><figcaption>An eval weighs two versions against the same cases, instead of trusting a feeling.</figcaption></figure>
          <p>Most AI features start with a few tries in a playground: the answers look good, so it ships. Then a customer finds a case that fails, someone tweaks the prompt to fix it, and three other cases quietly break. Without a fixed set of cases to re-run, nobody notices until the complaints arrive.</p>
          <p>This is the "whack-a-mole" problem, and it has three causes:</p>
          <ul>
            <li><b>Models are non-deterministic</b>: the same input can give different outputs, so one good try proves little.</li>
            <li><b>Changes have wide effects</b>: a sentence added to the prompt changes behaviour on inputs you were not thinking about.</li>
            <li><b>Failures are rare and specific</b>: 95% good still means one bad answer in twenty, concentrated in the cases you did not try.</li>
          </ul>
          <p>An <b>eval</b> fixes this the way tests fixed it for ordinary code: a repeatable measurement you run before every change ships. Try the widget below: fix one case by editing the prompt and watch what happens to the others.</p>`
      },
      {
        heading: 'The parts of an eval',
        html: `
          <p>Every eval, however fancy, has four parts:</p>
          <table class="tbl">
            <tr><th>Part</th><th>What it is</th><th>Example</th></tr>
            <tr><td><b>Cases</b></td><td>Inputs, and often the expected output or properties</td><td>200 real support tickets, each with its correct category</td></tr>
            <tr><td><b>System under test</b></td><td>The exact thing you would ship: prompt, model, settings, tools, retrieval</td><td><code>classify(ticket)</code> with prompt v7 on a small model</td></tr>
            <tr><td><b>Scorers</b></td><td>Functions that grade one output</td><td>Exact match on the category; "is valid JSON"; a model-graded rubric</td></tr>
            <tr><td><b>Report</b></td><td>Totals, breakdowns and the failing cases themselves</td><td>91% correct overall, 74% on Irish-language tickets; 18 failures listed</td></tr>
          </table>
          <p>Keep the system under test <b>identical</b> to production. An eval that runs a different prompt, temperature or retrieval setting measures something you are not shipping.</p>`,
        examples: [
          {
            code: `// A tiny eval: cases, a system under test, a scorer and a report.
const cases = [
  { input: 'My table arrived with a cracked leg', expected: 'damaged' },
  { input: 'Where is my parcel? It is a week late', expected: 'delivery' },
  { input: 'I want my money back for the lamp', expected: 'refund' },
  { input: 'The sofa cover is the wrong colour', expected: 'wrong_item' }
];
const classify = (text) =>
  /crack|broken|damage/i.test(text) ? 'damaged' :
  /late|parcel|where/i.test(text) ? 'delivery' :
  /money back|refund/i.test(text) ? 'refund' : 'other';

const results = cases.map((c) => ({ ...c, output: classify(c.input), pass: classify(c.input) === c.expected }));
const passed = results.filter((r) => r.pass).length;
console.log(passed + ' of ' + cases.length + ' passed');
for (const r of results.filter((r) => !r.pass)) console.log('FAIL', JSON.stringify(r.input), 'got', r.output, 'want', r.expected);`
          }
        ]
      },
      {
        heading: 'Kinds of eval',
        html: `
          <p>Evals range from cheap and strict to rich and slow. Use several:</p>
          <ul>
            <li><b>Assertions</b> in code: valid JSON, required fields, no banned phrases, under 120 words, cites a source id. Fast, free and exact. Start here.</li>
            <li><b>Reference checks</b>: compare with a known right answer (the category, the extracted date, the retrieved document).</li>
            <li><b>Model-graded</b> (LLM-as-judge, Lesson 9.4): a model scores open-ended qualities like helpfulness or tone against a rubric.</li>
            <li><b>Human review</b> (Lesson 9.5): people grade samples, label new cases and check the judges.</li>
            <li><b>Online signals</b>: thumbs up and down, edits to drafts, escalations, A/B tests on real traffic (Chapter 11).</li>
          </ul>
          <p>Offline evals tell you whether a change is <i>safe to ship</i>; online signals tell you whether it <i>helped real users</i>. You need both.</p>`
      },
      {
        heading: 'The eval-driven loop',
        html: `
          <p>Evals are not a one-off exam at the end. Good teams work in a loop:</p>
          <ol>
            <li><b>Look at data</b>: read real outputs and traces, especially failures.</li>
            <li><b>Name the failure modes</b>: "misses the order id", "invents a returns window", "wrong language".</li>
            <li><b>Add cases</b> that capture each failure mode, and scorers that detect it.</li>
            <li><b>Change one thing</b>: the prompt, the retrieval, the model, a tool description.</li>
            <li><b>Re-run everything</b> and compare with the previous run: what got fixed, what broke.</li>
          </ol>
          <p>The comparison in step 5 matters more than the headline number. Going from 88% to 90% while breaking six cases that used to pass is a different change from fixing two cases and breaking none.</p>`,
        tip: 'Spend the first hour of any eval effort reading 50 real outputs yourself. The failure modes you find by reading are the ones worth measuring.'
      },
      {
        heading: 'Start small, start now',
        html: `
          <p>The most common mistake is waiting for the perfect eval. Twenty well-chosen cases with simple assertions, run on every change, beat a 5,000-case benchmark nobody runs. Grow it as you learn:</p>
          <ul>
            <li>Week 1: 20 to 50 cases from real or realistic inputs, assertions and exact-match scorers, a script anyone can run.</li>
            <li>Month 1: 200+ cases covering the main slices, a judge for open-ended quality checked against your own labels, run in CI (Lesson 9.6).</li>
            <li>Ongoing: every bug report becomes a case; production samples are reviewed weekly.</li>
          </ul>
          <p>Public benchmarks (general knowledge, maths, coding) help choose a model to <i>try</i> (Lesson 1.4), but only your own cases tell you whether it works for <i>your</i> product.</p>`
      }
    ],
    mistakes: [
      'Shipping after a few good tries in a playground.',
      'Fixing one reported case without re-running the others.',
      'An eval that runs a different prompt or settings from production.',
      'Looking only at the overall score and never at the failing cases.',
      'Waiting for a perfect, large eval instead of starting with 20 cases.',
      'Trusting public benchmarks to predict quality on your own task.'
    ],
    recap: [
      'Non-determinism, wide effects of changes and rare failures make "it looked fine" unreliable.',
      'An eval has cases, the exact system under test, scorers and a report that lists failures.',
      'Use assertions first, then reference checks, model-graded scores, human review and online signals.',
      'Work in a loop: read failures, name them, add cases, change one thing, re-run and compare.',
      'Start with 20 to 50 cases now and grow; every bug becomes a case.'
    ],
    exercises: [
      {
        id: 'ev-order',
        kind: 'scenario',
        type: 'order',
        title: 'The eval-driven loop',
        instructions: '<p>Put one turn of the eval-driven loop in order.</p>',
        items: ['Read real outputs and traces, especially failures', 'Name the failure modes you see', 'Add cases and scorers for each failure mode', 'Change one thing in the system', 'Re-run every case', 'Compare with the previous run: fixed and broken cases'],
        hint: 'Look first, measure, change, then compare.'
      },
      {
        id: 'ev-kind',
        kind: 'scenario',
        type: 'sort',
        title: 'Which kind of eval?',
        instructions: '<p>Pick the cheapest kind of eval that can check each property reliably.</p>',
        buckets: ['Assertion in code', 'Reference check', 'Model-graded', 'Human review'],
        items: [
          { text: 'The reply is valid JSON with an order_id field', bucket: 'Assertion in code', why: 'Parse it and check the field.' },
          { text: 'The extracted delivery date matches the email', bucket: 'Reference check', why: 'Compare with the labelled date.' },
          { text: 'The apology sounds sincere and not robotic', bucket: 'Model-graded', why: 'An open-ended quality, judged against a rubric.' },
          { text: 'Whether our new judge agrees with experienced agents', bucket: 'Human review', why: 'People are the ground truth for the judge.' },
          { text: 'The answer is under 120 words', bucket: 'Assertion in code', why: 'Count the words.' },
          { text: 'The classifier picks the right ticket category', bucket: 'Reference check', why: 'Each case has a labelled category.' }
        ],
        hint: 'Prefer code when code can decide.'
      },
      {
        id: 'ev-run',
        title: 'A small eval runner',
        instructions: `<p>Write <code>async runEval(cases, system, scorers)</code>.</p>
          <ul>
            <li><code>cases</code> is a list of <code>{ id, input, expected }</code>.</li>
            <li><code>system(input)</code> returns the output (it may be async).</li>
            <li><code>scorers</code> is an object of named functions <code>(output, testCase) =&gt; boolean</code>.</li>
          </ul>
          <p>A case <b>passes</b> only if every scorer returns true. Return <code>{ total, passed, rate, failures }</code>, where <code>rate</code> is <code>passed / total</code> rounded to 3 decimals and <code>failures</code> lists <code>{ id, output, failed }</code> in case order, <code>failed</code> being the names of the scorers that returned false. If <code>system</code> throws, the case fails with <code>output: null</code> and <code>failed: ['error']</code>.</p>`,
        starter: `async function runEval(cases, system, scorers) {
}

const cases = [{ id: 1, input: 'cracked leg', expected: 'damaged' }, { id: 2, input: 'parcel late', expected: 'delivery' }];
const system = (t) => (/crack/.test(t) ? 'damaged' : 'other');
console.log(await runEval(cases, system, { exact: (o, c) => o === c.expected }));`,
        solution: `async function runEval(cases, system, scorers) {
  const failures = [];
  let passed = 0;
  for (const c of cases) {
    let output;
    try { output = await system(c.input); }
    catch (e) { failures.push({ id: c.id, output: null, failed: ['error'] }); continue; }
    const failed = Object.keys(scorers).filter((name) => !scorers[name](output, c));
    if (failed.length) failures.push({ id: c.id, output, failed });
    else passed++;
  }
  return { total: cases.length, passed, rate: Math.round(passed / cases.length * 1000) / 1000, failures };
}

const cases = [{ id: 1, input: 'cracked leg', expected: 'damaged' }, { id: 2, input: 'parcel late', expected: 'delivery' }];
const system = (t) => (/crack/.test(t) ? 'damaged' : 'other');
console.log(await runEval(cases, system, { exact: (o, c) => o === c.expected }));`,
        tests: `
          const cases = [{ id: 'a', input: 'cracked leg', expected: 'damaged' }, { id: 'b', input: 'parcel late', expected: 'delivery' }, { id: 'c', input: 'money back', expected: 'refund' }];
          const sys = (t) => (/crack/.test(t) ? 'damaged' : /money/.test(t) ? 'refund' : 'other');
          const exact = (o, c) => o === c.expected;
          test('counts and rate', async () => { const r = await runEval(cases, sys, { exact }); assertEqual([r.total, r.passed, r.rate], [3, 2, 0.667]); });
          test('lists failing scorers', async () => assertEqual((await runEval(cases, sys, { exact, short: (o) => o.length < 7 })).failures, [{ id: 'a', output: 'damaged', failed: ['short'] }, { id: 'b', output: 'other', failed: ['exact'] }]));
          test('async system', async () => assertEqual((await runEval(cases, async (t) => sys(t), { exact })).passed, 2));
          test('a throwing system fails that case only', async () => { const r = await runEval(cases, (t) => { if (/late/.test(t)) throw new Error('timeout'); return sys(t); }, { exact }); assertEqual(r.failures, [{ id: 'b', output: null, failed: ['error'] }]); assertEqual(r.passed, 2); });
        `,
        hint: 'Filter the scorer names whose function returns false.'
      }
    ],
    quiz: [
      { q: 'Why is "I tried it five times and it looked good" not enough?', options: ['Five is an unlucky number', 'Outputs vary, changes have wide effects, and failures are rare and specific', 'Playgrounds are slower', 'It is enough'], answer: 1, explain: 'A few tries miss most failure modes.' },
      { q: 'Which four parts does every eval have?', options: ['Model, GPU, prompt, cache', 'Cases, system under test, scorers, report', 'Train, test, validate, deploy', 'Logs, metrics, traces, alerts'], answer: 1, explain: 'Inputs, the thing tested, grading and results.' },
      { q: 'Your eval runs at temperature 0, production at 0.7. What is wrong?', options: ['Nothing', 'The eval measures a different system from the one you ship', 'Temperature never matters', 'The eval is too slow'], answer: 1, explain: 'Keep the system under test identical.' },
      { q: 'A change raises the score from 88% to 90% but breaks six cases that used to pass. What should you do?', options: ['Ship it, the number went up', 'Look at the six broken cases before deciding', 'Delete those cases', 'Lower the threshold'], answer: 1, explain: 'Compare case by case, not just totals.' },
      { q: 'What is the best first eval for a new feature?', options: ['A 10,000-case benchmark', '20 to 50 realistic cases with simple assertions, run on every change', 'Only A/B tests', 'Public leaderboards'], answer: 1, explain: 'Start small and run it often.' },
      { q: 'What do online signals tell you that offline evals cannot?', options: ['Nothing', 'Whether real users were actually helped', 'Token counts', 'Which model is newest'], answer: 1, explain: 'Offline says safe to ship; online says it helped.' }
    ],
    project: {
      id: 'ev-project',
      title: 'Compare two runs',
      instructions: `<p>Write <code>compareRuns(before, after)</code>. Each run is a list of <code>{ id, pass }</code> (the same ids, maybe in a different order). Return:</p>
        <ul>
          <li><code>fixed</code>: ids that failed before and pass after;</li>
          <li><code>broken</code>: ids that passed before and fail after;</li>
          <li><code>before</code> and <code>after</code>: pass rates as percentages rounded to 1 decimal;</li>
          <li><code>verdict</code>: <code>'better'</code> if something was fixed and nothing broke, <code>'worse'</code> if something broke and nothing was fixed, <code>'mixed'</code> if both, <code>'same'</code> if neither.</li>
        </ul>
        <p>List ids in the order they appear in <code>before</code>. Ids present in only one run are ignored.</p>`,
      starter: `function compareRuns(before, after) {
}

console.log(compareRuns(
  [{ id: 'a', pass: true }, { id: 'b', pass: false }, { id: 'c', pass: true }],
  [{ id: 'c', pass: false }, { id: 'a', pass: true }, { id: 'b', pass: true }]
));`,
      solution: `function compareRuns(before, after) {
  const now = new Map(after.map((r) => [r.id, r.pass]));
  const both = before.filter((r) => now.has(r.id));
  const fixed = both.filter((r) => !r.pass && now.get(r.id)).map((r) => r.id);
  const broken = both.filter((r) => r.pass && !now.get(r.id)).map((r) => r.id);
  const pct = (n) => Math.round(n / both.length * 1000) / 10;
  const verdict = fixed.length && broken.length ? 'mixed' : fixed.length ? 'better' : broken.length ? 'worse' : 'same';
  return {
    fixed, broken,
    before: pct(both.filter((r) => r.pass).length),
    after: pct(both.filter((r) => now.get(r.id)).length),
    verdict
  };
}

console.log(compareRuns(
  [{ id: 'a', pass: true }, { id: 'b', pass: false }, { id: 'c', pass: true }],
  [{ id: 'c', pass: false }, { id: 'a', pass: true }, { id: 'b', pass: true }]
));`,
      tests: `
        const P = (s) => s.split('').map((ch, i) => ({ id: 'k' + i, pass: ch === '1' }));
        test('mixed change', () => assertEqual(compareRuns(P('1101'), P('0111')), { fixed: ['k2'], broken: ['k0'], before: 75, after: 75, verdict: 'mixed' }));
        test('better', () => assertEqual(compareRuns(P('100'), P('110')).verdict, 'better'));
        test('worse with rates', () => { const r = compareRuns(P('111'), P('101')); assertEqual([r.verdict, r.before, r.after], ['worse', 100, 66.7]); });
        test('same', () => assertEqual(compareRuns(P('10'), P('10')).verdict, 'same'));
        test('order of after does not matter', () => assertEqual(compareRuns(P('01'), P('01').reverse()), { fixed: [], broken: [], before: 50, after: 50, verdict: 'same' }));
        test('ignores ids in one run only', () => assertEqual(compareRuns([{ id: 'x', pass: false }, { id: 'y', pass: true }], [{ id: 'x', pass: true }, { id: 'z', pass: false }]), { fixed: ['x'], broken: [], before: 0, after: 100, verdict: 'better' }));
      `,
      hint: 'Put the after run in a Map by id, then walk the before run.'
    }
  });
})();

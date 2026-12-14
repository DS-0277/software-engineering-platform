(function () {
  window.LESSONS.push({
    id: 'llm-judge',
    title: 'LLM-as-Judge',
    summary: 'Using a model to grade open-ended outputs: when a judge is the right tool, writing rubrics that give consistent scores, pointwise versus pairwise judging, the biases judges have and how to cancel them, and checking a judge against human labels before trusting it.',
    sections: [
      {
        heading: 'When a judge is the right tool',
        html: `
          <p>Some qualities cannot be checked with code: "is this apology sincere?", "does the answer actually address the question?", "is every claim supported by the passages?". People can grade them, but slowly and expensively. An <b>LLM judge</b> is a model call that grades an output against written criteria, cheaply and at scale.</p>
          <p>Use a judge when:</p>
          <ul>
            <li>the quality is open-ended but can be <b>described</b> in a rubric;</li>
            <li>code checks cannot capture it (they should still run first, Lesson 9.3);</li>
            <li>you will <b>check the judge</b> against human labels (below).</li>
          </ul>
          <p>Do not use a judge for things code can decide (length, JSON, a required id), or as the only check on high-stakes facts it cannot verify.</p>`
      },
      {
        heading: 'Rubrics that give consistent scores',
        html: `
          <p>"Rate this answer from 1 to 10" gives noisy, inflated scores. Good judge prompts:</p>
          <ul>
            <li><b>Judge one criterion at a time</b>: separate calls (or separate fields) for correctness, groundedness and tone, rather than one blended score.</li>
            <li><b>Prefer pass/fail or a short scale</b> with every level described: "Pass: the reply states the return window and how to start a return. Fail: either is missing or wrong."</li>
            <li><b>Give the evidence</b>: the question, the retrieved passages, the reference answer if there is one.</li>
            <li><b>Ask for reasons first, verdict last</b>, in structured output (Lesson 4.3): <code>{ "reasoning": "...", "verdict": "pass" }</code>. The reasons also make failures easy to read.</li>
            <li><b>Include a few graded examples</b>, especially borderline ones.</li>
          </ul>`,
        examples: [
          {
            code: `// A judge prompt for one criterion, returned as structured output.
const rubric = {
  criterion: 'grounded',
  pass: 'Every factual claim in the answer is supported by the passages.',
  fail: 'Any claim is missing from, or contradicts, the passages.'
};
function judgePrompt(question, passages, answer) {
  return [
    'You are grading a support answer for one criterion: ' + rubric.criterion + '.',
    'PASS if: ' + rubric.pass,
    'FAIL if: ' + rubric.fail,
    'Question: ' + question,
    'Passages:\\n' + passages.map((p, i) => '[' + (i + 1) + '] ' + p).join('\\n'),
    'Answer: ' + answer,
    'Reply as JSON: {"reasoning": "...", "verdict": "pass" | "fail"}. Write the reasoning first.'
  ].join('\\n\\n');
}
console.log(judgePrompt('Can I return a mattress?', ['Mattresses can be returned within 100 nights if the cover is intact.'], 'Yes, within 100 nights, as long as the cover is intact.'));`
          }
        ]
      },
      {
        heading: 'Pointwise or pairwise',
        html: `
          <table class="tbl">
            <tr><th>Style</th><th>How</th><th>Good for</th></tr>
            <tr><td><b>Pointwise</b></td><td>Grade one output against the rubric</td><td>Tracking a quality over time; pass rates in CI</td></tr>
            <tr><td><b>Pairwise</b></td><td>Show two outputs for the same input and ask which is better</td><td>Comparing two prompts or models; judges are more reliable at relative choices than absolute scores</td></tr>
            <tr><td><b>Reference-based</b></td><td>Compare the output with a known good answer</td><td>Correctness when you have references</td></tr>
          </table>
          <p>Pairwise results are reported as win rates: "prompt B wins 58%, ties 15%, loses 27% against prompt A on 200 cases".</p>`
      },
      {
        heading: 'Judges have biases',
        html: `
          <p>Studies of LLM judges have found consistent biases. Design around them:</p>
          <ul>
            <li><b>Position bias</b>: in pairwise judging, preferring whichever answer is shown first (or second). <i>Fix</i>: judge both orders and only count a win when both agree; otherwise call it a tie. The widget below shows this.</li>
            <li><b>Verbosity bias</b>: preferring longer answers. <i>Fix</i>: say length is not a virtue in the rubric; check length separately.</li>
            <li><b>Self-preference</b>: favouring outputs from the same model family. <i>Fix</i>: use a different model as judge when comparing models.</li>
            <li><b>Leniency</b>: passing almost everything. <i>Fix</i>: concrete fail conditions and borderline examples.</li>
          </ul>`
      },
      {
        heading: 'Judge the judge',
        html: `
          <p>A judge is itself a classifier, so evaluate it like one. Label 50 to 200 outputs yourself (or with domain experts), run the judge on the same outputs, and compare:</p>
          <ul>
            <li><b>Agreement</b>: the share of cases where judge and humans agree.</li>
            <li><b>Cohen\'s kappa</b>: agreement corrected for chance. If 90% of outputs pass, two raters agree often by luck; kappa tells you how much better than luck. Above about 0.6 is usually treated as substantial agreement.</li>
            <li><b>Precision and recall on "fail"</b>: does the judge catch the bad answers you care about (Lesson 9.3)?</li>
          </ul>
          <p>Fix the rubric where they disagree, then re-check. Re-check whenever you change the judge model or prompt, and pin the judge\'s version, or your scores will drift for reasons that have nothing to do with your product.</p>`,
        tip: 'Read the judge\'s reasoning on 20 cases where it disagrees with you. Most disagreements trace to a vague phrase in the rubric.'
      }
    ],
    mistakes: [
      'One blended 1-to-10 score for everything.',
      'Using a judge for checks that code could do exactly.',
      'Pairwise judging in one order only, so position bias decides.',
      'Letting a model judge comparisons involving its own outputs.',
      'Trusting a judge without measuring its agreement with people.',
      'Changing the judge model without re-checking it, so scores drift.'
    ],
    recap: [
      'A judge grades open-ended qualities from a written rubric, after code checks have run.',
      'Judge one criterion at a time, pass/fail or a described short scale, reasons first, structured output.',
      'Pointwise tracks a quality; pairwise compares versions and reports win rates.',
      'Cancel position bias by judging both orders; watch verbosity, self-preference and leniency.',
      'Measure the judge against human labels with agreement and kappa, and pin its version.'
    ],
    exercises: [
      {
        id: 'jg-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Judge or not?',
        instructions: '<p>Decide how to check each property.</p>',
        buckets: ['Code check', 'LLM judge', 'Human'],
        items: [
          { text: 'The reply is under 120 words', bucket: 'Code check', why: 'Count words.' },
          { text: 'The reply addresses what the customer actually asked', bucket: 'LLM judge', why: 'Open-ended but describable.' },
          { text: 'Whether a new medical-device warning is legally adequate', bucket: 'Human', why: 'High stakes and expert knowledge.' },
          { text: 'Every claim is supported by the retrieved passages', bucket: 'LLM judge', why: 'A groundedness rubric with the passages as evidence.' },
          { text: 'The JSON contains an order_id matching OL-\\d{4}', bucket: 'Code check', why: 'Parse and regex.' },
          { text: 'Labelling the 100 cases used to check the judge', bucket: 'Human', why: 'People are the ground truth for the judge.' }
        ],
        hint: 'Code if it can decide; a judge for describable qualities; people for ground truth and high stakes.'
      },
      {
        id: 'jg-kappa',
        kind: 'estimate',
        title: 'Better than luck?',
        instructions: '<p>A judge and a human agree on 85% of cases. If they labelled at random with their own pass rates, they would agree 50% of the time. Cohen\'s kappa is (observed − chance) ÷ (1 − chance). What is kappa?</p>',
        answer: 0.7,
        range: [0.68, 0.72],
        unit: '',
        steps: ['observed − chance = 0.85 − 0.5 = 0.35', '1 − chance = 0.5', '0.35 / 0.5 = 0.7'],
        hint: 'Plug into the formula.'
      },
      {
        id: 'jg-kappa-code',
        title: 'Cohen\'s kappa for pass/fail',
        instructions: `<p>Write <code>kappa(a, b)</code> for two equal-length lists of <code>'pass'</code>/<code>'fail'</code> labels.</p>
          <ul>
            <li>observed = share of positions where they agree;</li>
            <li>chance = pA × pB + (1 − pA) × (1 − pB), where pA and pB are each list\'s share of <code>'pass'</code>;</li>
            <li>kappa = (observed − chance) ÷ (1 − chance), rounded to 3 decimals. If chance is 1, return 1.</li>
          </ul>
          <p>Return <code>{ observed, chance, kappa }</code>, all rounded to 3 decimals.</p>`,
        starter: `function kappa(a, b) {
}

console.log(kappa(['pass', 'pass', 'fail', 'fail'], ['pass', 'fail', 'fail', 'fail']));`,
        solution: `function kappa(a, b) {
  const n = a.length, r3 = (x) => Math.round(x * 1000) / 1000;
  const observed = a.filter((x, i) => x === b[i]).length / n;
  const pA = a.filter((x) => x === 'pass').length / n;
  const pB = b.filter((x) => x === 'pass').length / n;
  const chance = pA * pB + (1 - pA) * (1 - pB);
  const k = chance === 1 ? 1 : (observed - chance) / (1 - chance);
  return { observed: r3(observed), chance: r3(chance), kappa: r3(k) };
}

console.log(kappa(['pass', 'pass', 'fail', 'fail'], ['pass', 'fail', 'fail', 'fail']));`,
        tests: `
          test('example', () => assertEqual(kappa(['pass', 'pass', 'fail', 'fail'], ['pass', 'fail', 'fail', 'fail']), { observed: 0.75, chance: 0.5, kappa: 0.5 }));
          test('high agreement by luck gives low kappa', () => { const a = Array(10).fill('pass'); a[9] = 'fail'; const b = Array(10).fill('pass'); b[0] = 'fail'; assertEqual(kappa(a, b), { observed: 0.8, chance: 0.82, kappa: -0.111 }); });
          test('perfect', () => assertEqual(kappa(['pass', 'fail'], ['pass', 'fail']).kappa, 1));
          test('all the same', () => assertEqual(kappa(['pass', 'pass'], ['pass', 'pass']).kappa, 1));
        `,
        hint: 'Compute the three shares first.'
      }
    ],
    quiz: [
      { q: 'Which is the best judge prompt style?', options: ['"Rate 1 to 10"', 'One criterion, described pass/fail conditions, reasons then verdict as JSON', 'Ask for a long essay', 'No rubric; trust the model'], answer: 1, explain: 'Specific and structured.' },
      { q: 'How do you cancel position bias in pairwise judging?', options: ['Always show the new version first', 'Judge both orders and count a win only when both agree', 'Use a longer prompt', 'Lower the temperature only'], answer: 1, explain: 'Disagreement between orders becomes a tie.' },
      { q: 'You are comparing model X against model Y. Which judge?', options: ['Model X', 'Model Y', 'A model from a different family, checked against human labels', 'Whichever is cheapest, unchecked'], answer: 2, explain: 'Avoid self-preference.' },
      { q: 'Judge and humans agree 92%, but 90% of outputs pass. What should you also compute?', options: ['BLEU', 'Cohen\'s kappa, or recall on fails', 'Token counts', 'Nothing'], answer: 1, explain: 'High agreement can be luck.' },
      { q: 'When must you re-check a judge against human labels?', options: ['Never', 'Whenever the judge model or prompt changes', 'Only once a year', 'Only if users complain'], answer: 1, explain: 'And pin its version.' },
      { q: 'Which should NOT be given to a judge?', options: ['A check that the reply is valid JSON', 'Whether the answer addresses the question', 'Groundedness against passages', 'Tone against a style guide'], answer: 0, explain: 'Code does it exactly and for free.' }
    ],
    project: {
      id: 'jg-project',
      title: 'A position-fair pairwise judge',
      instructions: `<p>Write <code>async pairwise(cases, outA, outB, judge)</code>. For each case, <code>outA(c)</code> and <code>outB(c)</code> give the two outputs. <code>judge(input, first, second)</code> returns a Promise of <code>'first'</code>, <code>'second'</code> or <code>'tie'</code>.</p>
        <ul>
          <li>Ask the judge twice: once with A first, once with B first.</li>
          <li>A <b>wins</b> only if it is preferred in both orders; likewise B. Anything else is a <b>tie</b>.</li>
          <li>Count <code>inconsistent</code>: cases where the two orders named different outputs as better (one says A, the other B).</li>
        </ul>
        <p>Return <code>{ aWins, bWins, ties, inconsistent, bWinRate }</code>, with <code>bWinRate</code> = bWins ÷ cases, rounded to 3 decimals. <code>c.input</code> is passed as the input.</p>`,
      starter: `async function pairwise(cases, outA, outB, judge) {
}

const firstBiased = async () => 'first';
console.log(await pairwise([{ input: 'q' }], () => 'short', () => 'longer answer', firstBiased));`,
      solution: `async function pairwise(cases, outA, outB, judge) {
  let aWins = 0, bWins = 0, ties = 0, inconsistent = 0;
  for (const c of cases) {
    const a = outA(c), b = outB(c);
    const v1 = await judge(c.input, a, b);
    const v2 = await judge(c.input, b, a);
    const pick1 = v1 === 'first' ? 'A' : v1 === 'second' ? 'B' : 'tie';
    const pick2 = v2 === 'first' ? 'B' : v2 === 'second' ? 'A' : 'tie';
    if (pick1 === 'A' && pick2 === 'A') aWins++;
    else if (pick1 === 'B' && pick2 === 'B') bWins++;
    else {
      ties++;
      if (pick1 !== 'tie' && pick2 !== 'tie') inconsistent++;
    }
  }
  return { aWins, bWins, ties, inconsistent, bWinRate: Math.round(bWins / cases.length * 1000) / 1000 };
}

const firstBiased = async () => 'first';
console.log(await pairwise([{ input: 'q' }], () => 'short', () => 'longer answer', firstBiased));`,
      tests: `
        const cases = [{ input: 1 }, { input: 2 }, { input: 3 }];
        test('a judge that always picks first gives only ties', async () => assertEqual(await pairwise(cases, () => 'a', () => 'b', async () => 'first'), { aWins: 0, bWins: 0, ties: 3, inconsistent: 3, bWinRate: 0 }));
        test('a fair judge preferring longer answers', async () => { const longer = async (q, x, y) => (x.length > y.length ? 'first' : y.length > x.length ? 'second' : 'tie'); assertEqual(await pairwise(cases, (c) => 'x'.repeat(c.input), () => 'yy', longer), { aWins: 1, bWins: 1, ties: 1, inconsistent: 0, bWinRate: 0.333 }); });
        test('judge sees both orders', async () => { const seen = []; await pairwise([{ input: 'q' }], () => 'A', () => 'B', async (q, x, y) => { seen.push(x + y); return 'tie'; }); assertEqual(seen, ['AB', 'BA']); });
        test('tie in one order is a tie, not inconsistent', async () => { let n = 0; assertEqual(await pairwise([{ input: 'q' }], () => 'A', () => 'B', async () => (n++ ? 'tie' : 'second')), { aWins: 0, bWins: 0, ties: 1, inconsistent: 0, bWinRate: 0 }); });
      `,
      hint: 'Translate each verdict into "A", "B" or "tie" before comparing the two orders.'
    }
  });
})();

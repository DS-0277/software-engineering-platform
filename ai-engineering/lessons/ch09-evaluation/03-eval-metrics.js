(function () {
  window.LESSONS.push({
    id: 'eval-metrics',
    title: 'Metrics for Classification, Retrieval and Generation',
    summary: 'Choosing the right number for each part of an AI system: accuracy, precision, recall and F1 for labels; recall at k and reciprocal rank for retrieval; and for generated text, assertions, reference checks and why word-overlap scores mislead.',
    sections: [
      {
        heading: 'One system, many metrics',
        html: `
          <p>An AI feature is usually several parts, and each needs its own measurement. The support assistant from Chapter 6 has three:</p>
          <table class="tbl">
            <tr><th>Part</th><th>Question</th><th>Metric family</th></tr>
            <tr><td>Router</td><td>Did it pick the right category?</td><td>Classification</td></tr>
            <tr><td>Retriever</td><td>Did the right article reach the prompt?</td><td>Retrieval</td></tr>
            <tr><td>Answer</td><td>Is the reply correct, grounded and well written?</td><td>Generation</td></tr>
          </table>
          <p>Measuring parts separately tells you <b>where</b> to fix things. If the final answer is wrong 20% of the time and retrieval misses the right article 15% of the time, start with retrieval (Lesson 6.6).</p>`
      },
      {
        heading: 'Classification: precision and recall',
        html: `
          <p><b>Accuracy</b> (share of labels right) hides a lot when classes are uneven: if 95% of tickets are not urgent, a classifier that always says "not urgent" is 95% accurate and useless. For each class that matters, count:</p>
          <ul>
            <li><b>True positives</b> (TP): said urgent, was urgent. <b>False positives</b> (FP): said urgent, was not. <b>False negatives</b> (FN): missed an urgent one.</li>
            <li><b>Precision</b> = TP / (TP + FP): when it says urgent, how often is it right?</li>
            <li><b>Recall</b> = TP / (TP + FN): of the urgent tickets, how many did it catch?</li>
            <li><b>F1</b> = 2 × precision × recall / (precision + recall): one number that is low if either is low.</li>
          </ul>
          <p>Which matters more depends on the cost of each mistake. Missing an urgent safety complaint (low recall) is worse than a person double-checking a false alarm (low precision). Move the threshold in the widget below and watch the trade-off.</p>`,
        examples: [
          {
            code: `const labels = ['urgent', 'normal', 'urgent', 'normal', 'urgent', 'normal', 'normal', 'urgent'];
const preds  = ['urgent', 'urgent', 'normal', 'normal', 'urgent', 'normal', 'normal', 'urgent'];
let tp = 0, fp = 0, fn = 0;
preds.forEach((p, i) => {
  if (p === 'urgent' && labels[i] === 'urgent') tp++;
  else if (p === 'urgent') fp++;
  else if (labels[i] === 'urgent') fn++;
});
const precision = tp / (tp + fp), recall = tp / (tp + fn);
console.log({ tp, fp, fn, precision, recall, f1: 2 * precision * recall / (precision + recall) });`
          }
        ]
      },
      {
        heading: 'Retrieval: did the right thing come back?',
        html: `
          <p>For each question, label which documents are relevant. Then for the top <i>k</i> results:</p>
          <ul>
            <li><b>Recall@k</b>: the share of relevant documents found in the top k. The most important retrieval number for RAG: if the right passage is not in the prompt, the model cannot use it.</li>
            <li><b>Precision@k</b>: the share of the top k that are relevant. Low precision fills the context with noise.</li>
            <li><b>Hit rate@k</b>: did <i>at least one</i> relevant document appear? Good when one is enough.</li>
            <li><b>MRR</b> (mean reciprocal rank): average of 1 / (rank of the first relevant result). 1.0 means it is always first; 0.5 means usually second.</li>
          </ul>
          <p>Pick <i>k</i> to match what you actually put in the prompt. Recall@20 is irrelevant if only the top 3 are used.</p>`
      },
      {
        heading: 'Generation: checking free text',
        html: `
          <p>Generated text rarely has one right answer, so break "good" into checkable properties:</p>
          <ul>
            <li><b>Format</b>: parses as JSON, matches the schema, under the length limit. Code checks.</li>
            <li><b>Must include / must not include</b>: the order id, a next step; no promise of a refund, no other customer\'s name. Code or regex checks.</li>
            <li><b>Correctness against a reference</b>: the extracted date equals the label; the answer states the 30-day window. Exact or normalised comparison.</li>
            <li><b>Groundedness</b>: every claim supported by the retrieved passages; citations point to real passages (Lesson 6.4).</li>
            <li><b>Open qualities</b>: helpful, clear, polite, on-brand. Model-graded with a rubric (Lesson 9.4) or human-rated.</li>
          </ul>
          <p>Older word-overlap scores such as BLEU and ROUGE count shared words with a reference answer. They reward copying phrasing and punish a correct answer worded differently, so they correlate poorly with quality for chat-style answers. Prefer property checks and judges.</p>`
      },
      {
        heading: 'Choosing what to report',
        html: `
          <ul>
            <li>Report the <b>few metrics tied to user harm and value</b>: urgent-ticket recall, retrieval recall@3, grounded-answer rate, format validity.</li>
            <li>Always show <b>counts</b> next to rates: "96% (48 of 50)" tells you the margin; "96%" does not.</li>
            <li>Track <b>cost and latency</b> beside quality. A 1-point gain that doubles cost may not be worth it (Lesson 1.5).</li>
            <li>Keep a <b>per-case table</b> behind every number, so anyone can click through to the failures.</li>
          </ul>`,
        tip: 'When a stakeholder asks "how accurate is it?", answer with the metric for the mistake they care about: "it catches 97% of urgent tickets, and 1 in 8 tickets it flags is a false alarm."'
      }
    ],
    mistakes: [
      'Reporting accuracy on uneven classes, where always guessing the common class looks good.',
      'One end-to-end score with no per-part metrics, so nobody knows what to fix.',
      'Measuring recall@20 when only the top 3 results reach the prompt.',
      'Using BLEU or ROUGE to judge chat answers.',
      'Rates without counts, hiding how few cases stand behind them.',
      'Optimising quality while ignoring cost and latency.'
    ],
    recap: [
      'Measure each part (router, retriever, answer) with its own metric.',
      'Precision asks "when it says yes, is it right?"; recall asks "did it catch them all?"; F1 balances both.',
      'Recall@k, precision@k, hit rate and MRR measure retrieval at the k you actually use.',
      'Check generated text as properties: format, must-include, reference values, groundedness, then judged qualities.',
      'Report the few metrics tied to harm and value, with counts, cost and latency, and links to failures.'
    ],
    exercises: [
      {
        id: 'mt-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which metric?',
        instructions: '<p>Choose the metric that best answers each question.</p>',
        buckets: ['Precision', 'Recall', 'Recall@k', 'MRR', 'Assertion'],
        items: [
          { text: 'Of all the safety complaints, how many did the router send to the safety team?', bucket: 'Recall', why: 'Caught out of all real ones.' },
          { text: 'When the spam filter flags a ticket, how often is it really spam?', bucket: 'Precision', why: 'Right when it says yes.' },
          { text: 'Does the right policy passage appear among the 3 passages we put in the prompt?', bucket: 'Recall@k', why: 'Found within the top k used.' },
          { text: 'How high does the first relevant article usually rank?', bucket: 'MRR', why: 'Reciprocal rank of the first hit.' },
          { text: 'Does every reply include the customer\'s order id?', bucket: 'Assertion', why: 'A must-include check in code.' }
        ],
        hint: 'Caught them all, right when it says yes, or found in the top k?'
      },
      {
        id: 'mt-f1',
        kind: 'estimate',
        title: 'Compute F1',
        instructions: '<p>A refund detector flags 50 tickets, of which 40 really are refund requests. The set contains 80 refund requests in total. What is its F1 score (0 to 1)?</p>',
        answer: 0.62,
        range: [0.6, 0.64],
        unit: '',
        steps: ['Precision = 40 / 50 = 0.8', 'Recall = 40 / 80 = 0.5', 'F1 = 2 × 0.8 × 0.5 / (0.8 + 0.5) = 0.8 / 1.3 ≈ 0.615'],
        hint: 'Find precision and recall first.'
      },
      {
        id: 'mt-prf',
        title: 'Precision, recall and F1 for one class',
        instructions: `<p>Write <code>prf(preds, labels, cls)</code> for two equal-length lists of labels. Return <code>{ tp, fp, fn, precision, recall, f1 }</code> for class <code>cls</code>, with the three rates rounded to 3 decimals. When a rate would divide by zero, it is <code>0</code>; F1 is <code>0</code> when precision + recall is 0.</p>`,
        starter: `function prf(preds, labels, cls) {
}

console.log(prf(['a', 'a', 'b', 'b'], ['a', 'b', 'a', 'b'], 'a'));`,
        solution: `function prf(preds, labels, cls) {
  let tp = 0, fp = 0, fn = 0;
  preds.forEach((p, i) => {
    if (p === cls && labels[i] === cls) tp++;
    else if (p === cls) fp++;
    else if (labels[i] === cls) fn++;
  });
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
  return { tp, fp, fn, precision: r3(precision), recall: r3(recall), f1: r3(f1) };
}

console.log(prf(['a', 'a', 'b', 'b'], ['a', 'b', 'a', 'b'], 'a'));`,
        tests: `
          test('basic', () => assertEqual(prf(['a', 'a', 'b', 'b'], ['a', 'b', 'a', 'b'], 'a'), { tp: 1, fp: 1, fn: 1, precision: 0.5, recall: 0.5, f1: 0.5 }));
          test('uneven', () => assertEqual(prf(['u', 'n', 'u', 'u', 'n'], ['u', 'u', 'u', 'n', 'n'], 'u'), { tp: 2, fp: 1, fn: 1, precision: 0.667, recall: 0.667, f1: 0.667 }));
          test('never predicted', () => assertEqual(prf(['n', 'n'], ['u', 'n'], 'u'), { tp: 0, fp: 0, fn: 1, precision: 0, recall: 0, f1: 0 }));
          test('perfect', () => assertEqual(prf(['x', 'y'], ['x', 'y'], 'x').f1, 1));
        `,
        hint: 'Count tp, fp and fn in one pass, then guard each division.'
      }
    ],
    quiz: [
      { q: '95% of tickets are not urgent. A classifier always says "not urgent". What is its accuracy and its urgent recall?', options: ['95% and 95%', '95% and 0%', '5% and 100%', '50% and 50%'], answer: 1, explain: 'Accuracy hides the useless behaviour.' },
      { q: 'Missing a safety complaint is very costly; false alarms only cost a quick human check. Which metric should be high?', options: ['Precision', 'Recall', 'BLEU', 'Latency'], answer: 1, explain: 'Catch them all.' },
      { q: 'Only the top 3 passages go into the prompt. Which retrieval metric matters?', options: ['Recall@20', 'Recall@3', 'BLEU', 'Accuracy'], answer: 1, explain: 'Measure at the k you use.' },
      { q: 'The first relevant result is ranked 1st, 2nd and 4th for three questions. What is the MRR?', options: ['0.58', '0.33', '1.0', '2.33'], answer: 0, explain: '(1 + 0.5 + 0.25) / 3 ≈ 0.58.' },
      { q: 'Why are BLEU and ROUGE poor judges of chat answers?', options: ['They are too slow', 'They reward word overlap, punishing correct answers worded differently', 'They need GPUs', 'They only work in French'], answer: 1, explain: 'Overlap is not quality.' },
      { q: 'Which report is most useful?', options: ['"96%"', '"96% (48 of 50), £0.004 per answer, 1.2 s p95, failures linked"', '"Good"', '"BLEU 0.41"'], answer: 1, explain: 'Counts, cost, latency and failures.' }
    ],
    project: {
      id: 'mt-project',
      title: 'Retrieval metrics',
      instructions: `<p>Write <code>retrievalReport(runs, k)</code>. Each run is <code>{ query, results, relevant }</code>, where <code>results</code> is a ranked list of document ids and <code>relevant</code> a list of relevant ids. For each run use the top <code>k</code> results. Return, averaged over runs and rounded to 3 decimals:</p>
        <ul>
          <li><code>recall</code>: relevant ids found in the top k ÷ number of relevant ids;</li>
          <li><code>precision</code>: relevant ids in the top k ÷ k;</li>
          <li><code>hitRate</code>: 1 if any relevant id is in the top k, else 0;</li>
          <li><code>mrr</code>: 1 ÷ rank of the first relevant id within the top k (rank starts at 1), or 0 if none.</li>
        </ul>
        <p>Also return <code>misses</code>: the queries whose top k contains no relevant id, in order.</p>`,
      starter: `function retrievalReport(runs, k) {
}

console.log(retrievalReport([
  { query: 'return a mattress', results: ['RET-03', 'RET-02', 'DEL-01'], relevant: ['RET-02'] },
  { query: 'delivery to islands', results: ['DEL-04', 'DEL-01', 'RET-01'], relevant: ['DEL-04', 'DEL-02'] }
], 2));`,
      solution: `function retrievalReport(runs, k) {
  const r3 = (x) => Math.round(x * 1000) / 1000;
  let recall = 0, precision = 0, hits = 0, mrr = 0;
  const misses = [];
  for (const run of runs) {
    const top = run.results.slice(0, k);
    const found = top.filter((id) => run.relevant.includes(id)).length;
    recall += run.relevant.length ? found / run.relevant.length : 0;
    precision += found / k;
    const first = top.findIndex((id) => run.relevant.includes(id));
    if (first >= 0) { hits++; mrr += 1 / (first + 1); } else misses.push(run.query);
  }
  const n = runs.length;
  return { recall: r3(recall / n), precision: r3(precision / n), hitRate: r3(hits / n), mrr: r3(mrr / n), misses };
}

console.log(retrievalReport([
  { query: 'return a mattress', results: ['RET-03', 'RET-02', 'DEL-01'], relevant: ['RET-02'] },
  { query: 'delivery to islands', results: ['DEL-04', 'DEL-01', 'RET-01'], relevant: ['DEL-04', 'DEL-02'] }
], 2));`,
      tests: `
        const runs = [
          { query: 'q1', results: ['a', 'b', 'c'], relevant: ['b'] },
          { query: 'q2', results: ['d', 'e', 'f'], relevant: ['d', 'x'] },
          { query: 'q3', results: ['g', 'h', 'i'], relevant: ['i'] }
        ];
        test('k = 2', () => assertEqual(retrievalReport(runs, 2), { recall: 0.5, precision: 0.333, hitRate: 0.667, mrr: 0.5, misses: ['q3'] }));
        test('k = 3', () => assertEqual(retrievalReport(runs, 3), { recall: 0.833, precision: 0.333, hitRate: 1, mrr: 0.611, misses: [] }));
        test('k = 1', () => assertEqual(retrievalReport(runs, 1).misses, ['q1', 'q3']));
      `,
      hint: 'Slice to k first, then count, find the first hit, and average at the end.'
    }
  });
})();

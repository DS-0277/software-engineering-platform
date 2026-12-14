(function () {
  window.LESSONS.push({
    id: 'multimodal-evals',
    title: 'Evaluating Multimodal Apps',
    summary: 'Measuring apps that see and listen: building golden sets of images, documents and audio, field-level extraction metrics, word error rate for speech, end-to-end task success for voice, slicing by input conditions, and testing robustness with degraded inputs.',
    sections: [
      {
        heading: 'Same discipline, new inputs',
        html: `
          <p>Everything from Chapter 9 still holds: a golden set, metrics tied to the product, slices, regression gates in CI. Multimodal apps add three challenges:</p>
          <ul>
            <li><b>Inputs are expensive to collect and label</b>: someone must photograph damaged furniture, mark the true fields on 300 invoices, or transcribe 2 hours of calls.</li>
            <li><b>Input quality varies wildly</b>: lighting, blur, rotation, scan quality, background noise, accents and phone lines. Quality is the main driver of errors.</li>
            <li><b>Errors compound across stages</b>: a misheard word in speech recognition becomes a wrong tool argument, then a wrong action.</li>
          </ul>`
      },
      {
        heading: 'Golden sets for images, documents and audio',
        html: `
          <ul>
            <li><b>Sample from real traffic</b> (with consent and redaction, Lesson 10.3), not only clean examples you made yourself.</li>
            <li><b>Record conditions as metadata</b> for each item: lighting, blur, rotation, scan or photo, page count, noise level, phone or app, accent group, language. These become your slices.</li>
            <li><b>Label at the level you measure</b>: per field for documents (with the page region), exact reference transcripts for audio, damage type and severity for photos.</li>
            <li><b>Keep the hard cases</b>: the crooked fax, the call from a moving car. Over-sample them so each slice has enough items to measure.</li>
            <li><b>Version the set</b> and never tune prompts on the test split (Lesson 9.2).</li>
          </ul>`
      },
      {
        heading: 'Metrics for extraction and vision',
        html: `
          <p>For document extraction, measure <b>per field</b>, not per document: a document with 9 of 10 fields right is not "wrong", and some fields matter more.</p>
          <ul>
            <li><b>Field accuracy</b>: exact match after normalising (dates, money, case).</li>
            <li><b>Precision and recall</b> of fields: did the model fill fields that are not there, or miss ones that are?</li>
            <li><b>Grounding rate</b>: share of extracted values with evidence on the page (Lesson 12.2).</li>
            <li><b>Straight-through rate</b> and <b>error rate of auto-accepted documents</b>: the two numbers the business cares about.</li>
          </ul>
          <p>For vision classification (damage type), use the classification metrics from Lesson 9.3, with a confusion matrix: mistaking a crack for a scratch matters more than a stain for a scratch.</p>`
      },
      {
        heading: 'Word error rate and task success for voice',
        html: `
          <p><b>Word error rate (WER)</b> compares a transcript to a reference: the minimum number of word <b>substitutions</b>, <b>deletions</b> and <b>insertions</b> needed to turn one into the other, divided by the number of reference words. Normalise first (case, punctuation, numbers written as digits or words), or the metric measures formatting.</p>
          <p>WER treats all words alike, but "order OL 1043" matters more than "um". Also measure <b>entity accuracy</b> (ids, names, amounts) and, for voice agents, end-to-end:</p>
          <ul>
            <li><b>task success</b>: did the caller get what they needed?</li>
            <li><b>turns to complete</b>, <b>repeats</b> ("sorry, could you say that again?") and <b>transfers to a person</b>;</li>
            <li><b>latency</b> (silence after the user stops) at p50 and p95, and <b>interruptions</b> of the user.</li>
          </ul>
          <p>Simulated callers (a model playing the customer, with TTS audio and added noise) let you run hundreds of conversations before real customers hear the change.</p>`,
        examples: [
          {
            code: `// Word error rate with edit distance over words.
function wer(ref, hyp) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\\s+/).filter(Boolean);
  const r = norm(ref), h = norm(hyp);
  const d = Array.from({ length: r.length + 1 }, (_, i) => [i, ...Array(h.length).fill(0)]);
  for (let j = 1; j <= h.length; j++) d[0][j] = j;
  for (let i = 1; i <= r.length; i++) for (let j = 1; j <= h.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1));
  return +(d[r.length][h.length] / r.length).toFixed(3);
}
console.log(wer('my order number is OL 1043', 'my order number is oh well 1043'));
console.log(wer('cancel the oak table', 'cancel the old table'));`
          }
        ]
      },
      {
        heading: 'Slices and robustness',
        html: `
          <p>An average hides the users who struggle. Report every metric <b>per slice</b> of the conditions you recorded: dark photos, rotated scans, noisy calls, each accent group and language. A WER of 6% overall can be 18% for one accent, which is a fairness problem as well as a quality one (Lesson 10.5).</p>
          <p><b>Robustness tests</b> make degraded copies of golden items (add blur, rotate 5°, lower resolution, add café noise, compress audio to phone quality) and check how far metrics fall. They show which conditions to guide users around ("hold the camera steady", "please move somewhere quieter") and which to fix.</p>`,
        tip: 'Gate releases on the worst slice, not only the average: "no slice may lose more than 3 points of accuracy" catches regressions that hit a minority of users.'
      }
    ],
    mistakes: [
      'Golden sets made only of clean, well-lit, studio-quality inputs.',
      'Scoring documents all-or-nothing instead of per field.',
      'Computing WER without normalising case, punctuation and numbers.',
      'Using WER alone, ignoring entities, task success and latency.',
      'Reporting averages only, hiding slices that fail.',
      'Never testing degraded inputs.'
    ],
    recap: [
      'Multimodal inputs are costly to label, vary in quality, and errors compound across stages.',
      'Golden sets come from real traffic, with conditions as metadata and hard cases over-sampled.',
      'Measure extraction per field: accuracy, precision, recall, grounding, straight-through and auto-accept error rates.',
      'Use normalised WER plus entity accuracy and end-to-end task success, turns, transfers and latency for voice.',
      'Report per slice and run robustness tests on degraded copies; gate on the worst slice.'
    ],
    exercises: [
      {
        id: 'mme-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which metric?',
        instructions: '<p>Match each question to the metric that answers it.</p>',
        buckets: ['Field accuracy', 'Word error rate', 'Task success', 'Slice comparison'],
        items: [
          { text: 'How often is the invoice total extracted correctly?', bucket: 'Field accuracy', why: 'One field, compared to labels.' },
          { text: 'How close are transcripts to what callers said?', bucket: 'Word error rate', why: 'Word-level edit distance.' },
          { text: 'Did callers manage to rebook their delivery?', bucket: 'Task success', why: 'End-to-end outcome.' },
          { text: 'Are callers with a Scottish accent misheard more often?', bucket: 'Slice comparison', why: 'Same metric, split by group.' },
          { text: 'Is the supplier VAT number right on scanned invoices?', bucket: 'Field accuracy', why: 'Per field.' },
          { text: 'Does accuracy drop on photos taken in dim light?', bucket: 'Slice comparison', why: 'A condition slice.' }
        ],
        hint: 'Unit of measurement: a field, words, a whole task, or a group.'
      },
      {
        id: 'mme-wer',
        kind: 'estimate',
        title: 'Compute a WER',
        instructions: '<p>Reference: "deliver the oak table on friday" (6 words). Transcript: "deliver the old table friday please". It has 1 substitution (oak → old), 1 deletion (on) and 1 insertion (please). What is the WER, in percent?</p>',
        answer: 50,
        range: [49, 51],
        unit: '%',
        steps: ['Errors: 1 + 1 + 1 = 3', '3 ÷ 6 reference words = 0.5', '50%'],
        hint: 'Divide by the number of reference words.'
      },
      {
        id: 'mme-fields',
        title: 'Score extraction per field',
        instructions: `<p>Write <code>scoreFields(cases, fields)</code>. Each case is <code>{ gold, pred }</code>, objects of field values. Compare values after normalising: trim, lower case, collapse spaces; values that look like money or numbers (digits with optional commas, a currency sign and decimals) are compared as numbers with 2 decimals.</p>
          <p>For each field in <code>fields</code> return <code>{ accuracy, missing, extra }</code>: accuracy is correct ÷ cases where gold has the field (rounded to 2 decimals, or <code>null</code> if none); <code>missing</code> counts cases where gold has it but pred does not; <code>extra</code> counts cases where pred has it but gold does not. A field is "present" if its value is not <code>undefined</code>, <code>null</code> or <code>''</code>.</p>`,
        starter: `function scoreFields(cases, fields) {
}

console.log(scoreFields([{ gold: { total: '£1,240.00' }, pred: { total: '1240' } }], ['total']));`,
        solution: `function scoreFields(cases, fields) {
  const present = (v) => v !== undefined && v !== null && v !== '';
  const norm = (v) => {
    const s = String(v).trim();
    if (/^[£$€]?\\s*[0-9][0-9,]*(\\.[0-9]+)?$/.test(s)) return parseFloat(s.replace(/[^0-9.]/g, '')).toFixed(2);
    return s.toLowerCase().replace(/\\s+/g, ' ');
  };
  const out = {};
  for (const f of fields) {
    let n = 0, ok = 0, missing = 0, extra = 0;
    for (const { gold, pred } of cases) {
      const g = present(gold[f]), p = present(pred[f]);
      if (g) { n++; if (!p) missing++; else if (norm(gold[f]) === norm(pred[f])) ok++; }
      else if (p) extra++;
    }
    out[f] = { accuracy: n ? +(ok / n).toFixed(2) : null, missing, extra };
  }
  return out;
}

console.log(scoreFields([{ gold: { total: '£1,240.00' }, pred: { total: '1240' } }], ['total']));`,
        tests: `
          const cases = [
            { gold: { supplier: 'Oak Living Ltd', total: '£1,240.00', po: 'PO-77' }, pred: { supplier: 'oak  living ltd', total: '1240', po: 'PO-77' } },
            { gold: { supplier: 'Pine & Co', total: '£99.50' }, pred: { supplier: 'Pine and Co', total: '99.5', po: 'PO-12' } },
            { gold: { supplier: 'Birch Ltd', total: '£10.00', po: 'PO-3' }, pred: { supplier: 'Birch Ltd', total: '' } }
          ];
          test('per field scores', () => assertEqual(scoreFields(cases, ['supplier', 'total', 'po']), { supplier: { accuracy: 0.67, missing: 0, extra: 0 }, total: { accuracy: 0.67, missing: 1, extra: 0 }, po: { accuracy: 0.5, missing: 1, extra: 1 } }));
          test('field never in gold', () => assertEqual(scoreFields(cases, ['vat']), { vat: { accuracy: null, missing: 0, extra: 0 } }));
        `,
        hint: 'Loop fields outside, cases inside; count the three outcomes.'
      }
    ],
    quiz: [
      { q: 'Why score document extraction per field?', options: ['It is faster', 'A document with 9 of 10 right fields is mostly right, and fields matter differently', 'Documents cannot be scored', 'It hides errors'], answer: 1, explain: 'Per field shows where it fails.' },
      { q: 'What does WER count?', options: ['Characters only', 'Word substitutions, deletions and insertions, divided by reference words', 'Seconds of silence', 'Wrong tool calls'], answer: 1, explain: 'Edit distance over words.' },
      { q: 'Why normalise before computing WER?', options: ['To lower the number', 'So case, punctuation and number formatting are not counted as errors', 'It is optional', 'To speed it up'], answer: 1, explain: 'Otherwise you measure formatting.' },
      { q: 'Overall WER is 6% but 18% for one accent. What is this?', options: ['Noise', 'A slice problem affecting quality and fairness', 'Fine on average', 'A TTS issue'], answer: 1, explain: 'Report and gate per slice.' },
      { q: 'What is a robustness test?', options: ['Load testing', 'Degrading golden inputs (blur, rotation, noise) and measuring the drop', 'Testing on new hardware', 'A security scan'], answer: 1, explain: 'Shows which conditions hurt.' },
      { q: 'Which is an end-to-end voice metric?', options: ['Image tokens', 'Task success and transfers to a person', 'Field precision', 'Chunk size'], answer: 1, explain: 'Did the caller get what they needed?' }
    ],
    project: {
      id: 'mme-project',
      title: 'A slice-aware release gate',
      instructions: `<p>Write <code>sliceGate(baseline, candidate, { maxDrop = 0.03, minItems = 20, sliceKeys = [] })</code>. Each argument is an array of results <code>{ id, ok, meta }</code> for the same golden items (<code>ok</code> is true or false, <code>meta</code> holds conditions like <code>{ light: 'dim', accent: 'scottish' }</code>).</p>
        <ul>
          <li>Compute accuracy (share of ok) overall and for each value of each key in <code>sliceKeys</code> (slices named <code>key=value</code>, sorted by name), for both runs. Round accuracies to 3 decimals.</li>
          <li>Slices with fewer than <code>minItems</code> items are reported with <code>status: 'too small'</code> and do not block.</li>
          <li>Otherwise a slice (and the overall) <b>fails</b> if candidate accuracy is lower than baseline by more than <code>maxDrop</code> (compare the rounded values, with a 1e-9 tolerance); else it passes.</li>
        </ul>
        <p>Return <code>{ pass, overall: { base, cand, status }, slices: [{ name, n, base, cand, status }] }</code>, where <code>pass</code> is false if the overall or any slice failed.</p>`,
      starter: `function sliceGate(baseline, candidate, { maxDrop = 0.03, minItems = 20, sliceKeys = [] } = {}) {
}
`,
      solution: `function sliceGate(baseline, candidate, { maxDrop = 0.03, minItems = 20, sliceKeys = [] } = {}) {
  const acc = (rows) => (rows.length ? +(rows.filter((r) => r.ok).length / rows.length).toFixed(3) : 0);
  const judge = (b, c) => (b - c > maxDrop + 1e-9 ? 'fail' : 'pass');
  const ob = acc(baseline), oc = acc(candidate);
  const overall = { base: ob, cand: oc, status: judge(ob, oc) };
  const names = new Set();
  for (const k of sliceKeys) for (const r of baseline) if (r.meta && r.meta[k] !== undefined) names.add(k + '=' + r.meta[k]);
  const slices = [...names].sort().map((name) => {
    const [k, v] = name.split('=');
    const inSlice = (r) => r.meta && String(r.meta[k]) === v;
    const b = baseline.filter(inSlice), c = candidate.filter(inSlice);
    const base = acc(b), cand = acc(c);
    return { name, n: b.length, base, cand, status: b.length < minItems ? 'too small' : judge(base, cand) };
  });
  return { pass: overall.status === 'pass' && slices.every((s) => s.status !== 'fail'), overall, slices };
}
`,
      tests: `
        const make = (n, meta, okCount, start) => Array.from({ length: n }, (_, i) => ({ id: start + i, ok: i < okCount, meta }));
        const base = [...make(60, { light: 'good' }, 54, 0), ...make(30, { light: 'dim' }, 24, 100), ...make(10, { light: 'night' }, 5, 200)];
        const cand = [...make(60, { light: 'good' }, 57, 0), ...make(30, { light: 'dim' }, 21, 100), ...make(10, { light: 'night' }, 2, 200)];
        test('average hides a slice drop', () => assertEqual(sliceGate(base, cand, { sliceKeys: ['light'] }), {
          pass: false,
          overall: { base: 0.83, cand: 0.8, status: 'pass' },
          slices: [
            { name: 'light=dim', n: 30, base: 0.8, cand: 0.7, status: 'fail' },
            { name: 'light=good', n: 60, base: 0.9, cand: 0.95, status: 'pass' },
            { name: 'light=night', n: 10, base: 0.5, cand: 0.2, status: 'too small' }
          ]
        }));
        test('passes without slices', () => assertEqual(sliceGate(base, cand).pass, true));
        test('overall drop fails', () => assertEqual(sliceGate(base, base.map((r) => ({ ...r, ok: r.ok && r.id % 5 !== 0 }))).overall.status, 'fail'));
      `,
      hint: 'Write an accuracy helper, then apply it to the whole run and to each slice.'
    }
  });
})();

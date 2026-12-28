(function () {
  window.LESSONS.push({
    id: 'rag-failures',
    title: 'Diagnosing RAG Failures',
    summary: 'A map of every place a RAG answer can go wrong, tracing one bad answer stage by stage, measuring retrieval and generation separately with a small golden set, fixing problems in the right order, and the signals to watch once the system is live.',
    sections: [
      {
        heading: 'The failure map',
        html: `
          <p>A wrong RAG answer is a symptom. The cause sits at one of these stages, and each needs a different fix:</p>
          <table class="tbl">
            <tr><th>Stage</th><th>What went wrong</th><th>Typical fix</th></tr>
            <tr><td><b>1. Content</b></td><td>The answer is not in the corpus, or the document is outdated</td><td>Write or update the content; remove old versions</td></tr>
            <tr><td><b>2. Ingestion</b></td><td>Parsed badly, chunk cut the answer in half, lost its heading</td><td>Better parsing, chunking, context headers (6.2)</td></tr>
            <tr><td><b>3. Retrieval</b></td><td>The right chunk exists but was not in the candidates</td><td>Hybrid search, query rewriting, filters, a better embedding model</td></tr>
            <tr><td><b>4. Ranking and selection</b></td><td>Retrieved, but ranked too low and cut, or crowded out by duplicates</td><td>Reranker, more candidates, deduplication, MMR (6.3)</td></tr>
            <tr><td><b>5. Generation</b></td><td>In the prompt, but the model ignored, misread or contradicted it</td><td>Prompt, ordering, passage size, a stronger model</td></tr>
            <tr><td><b>6. Citation</b></td><td>Right answer, wrong or invented source</td><td>Citation checks (6.4)</td></tr>
          </table>
          <p>The 3D scene sends one question through all six stages, then breaks each in turn. Watch where the question stops.</p>`
      },
      {
        heading: 'Trace one bad answer',
        html: `
          <p>Debugging needs a <b>trace</b> for every answer: the original and rewritten query, the candidates with scores, what was reranked and selected, the final prompt, the reply, and the citations. With it, walk the stages in order:</p>
          <ol>
            <li><b>Is the answer in the corpus at all?</b> Search the raw documents for it.</li>
            <li><b>Is it in a chunk that makes sense on its own?</b> Read the chunk.</li>
            <li><b>Was that chunk among the candidates?</b> If not, it is a retrieval problem.</li>
            <li><b>Did it reach the prompt?</b> If not, a ranking, budget or deduplication problem.</li>
            <li><b>Was it in the prompt and the answer still wrong?</b> Then it is generation. Test: give the model just the right passage. If it then answers correctly, the issue is noise or order in the context; if not, the prompt or model.</li>
          </ol>
          <p>The first failing stage is the one to fix. Fixing the model when the chunk never arrived only adds cost.</p>`,
        tip: 'Save traces of answers people marked as bad. Twenty of them, sorted into the six stages, tell you exactly where to spend the next week.'
      },
      {
        heading: 'Worked example: a trace that names the stage',
        html: `
          <p>If you know which article should have been used, code can walk the stages for you and name the first one that failed. Run it, then raise <code>keep</code> to 5 and see which verdicts change.</p>`,
        examples: [
          {
            code: `const keep = 2;

async function diagnose(question, expected) {
  const candidates = AI.vectorSearch(AI.docs, question, 8).map((h) => h.id);
  const inPrompt = candidates.slice(0, keep);
  const system = inPrompt.map((id) => '[' + id + '] ' + AI.docs.find((d) => d.id === id).text).join('\\n');
  const reply = await AI.chat({ system, messages: [{ role: 'user', content: question }] });
  const verdict = !AI.docs.some((d) => d.id === expected) ? 'CONTENT: no such article'
    : !candidates.includes(expected) ? 'RETRIEVAL: not among the candidates'
    : !inPrompt.includes(expected) ? 'RANKING: found in place ' + (candidates.indexOf(expected) + 1) + ', but cut'
    : !reply.text.includes('[' + expected + ']') ? 'GENERATION: in the prompt, not used'
    : 'fine';
  console.log(question + '\\n   wanted ' + expected + ', prompt had ' + inPrompt + '\\n   ' + verdict);
}

await diagnose('How do I wash a linen cover?', 'PRD-02');
await diagnose('I was charged twice', 'PAY-02');
await diagnose('Is gift wrapping available?', 'GFT-01');`
          }
        ]
      },
      {
        heading: 'A golden set: measure each half',
        html: `
          <p>Build a <b>golden set</b>: 50 to 200 real questions, each with the id of the passage that answers it and a short reference answer. Include questions the corpus cannot answer, follow-ups, and the awkward ones from your logs. Then measure each half separately:</p>
          <ul>
            <li><b>Retrieval</b>: <b>recall@k</b> (is the right passage in the top k?) and <b>MRR</b> (how high?) from Lesson 5.2, before and after reranking.</li>
            <li><b>Generation</b>: <b>faithfulness</b> (is every claim supported by the passages?) and <b>answer correctness</b> against the reference. These are usually judged by a model with a clear rubric, checked by people on a sample (Chapter 9).</li>
            <li><b>Declines</b>: unanswerable questions should be declined; answerable ones should not.</li>
          </ul>
          <p>Run the set on every change to chunking, models, prompts or retrieval settings, and compare with the previous run. That turns "it feels better" into a number.</p>`
      },
      {
        heading: 'Fix in the right order',
        html: `
          <ol>
            <li><b>Content and ingestion first.</b> No retrieval trick finds text that is missing or mangled.</li>
            <li><b>Then retrieval recall.</b> Get recall@20 or recall@50 high: hybrid search, rewriting, filters, chunk size.</li>
            <li><b>Then ranking.</b> A reranker and deduplication turn high recall@50 into high recall@5.</li>
            <li><b>Then generation.</b> Prompt, ordering, how many passages, model choice.</li>
          </ol>
          <p>Change one thing at a time and re-run the golden set, or you will not know which change helped.</p>`
      },
      {
        heading: 'Watching it in production',
        html: `
          <ul>
            <li><b>Decline rate</b> by topic: a rising rate on one topic usually means missing or outdated content.</li>
            <li><b>Low retrieval scores</b>: questions where even the best candidate scores low show what users ask that you do not cover.</li>
            <li><b>Feedback</b>: thumbs down, follow-ups like "that\'s wrong", hand-overs to people. Link each to its trace.</li>
            <li><b>Citation checks failing</b>: a sudden rise suggests a prompt or model change went wrong.</li>
            <li><b>Freshness</b>: the age of cited documents, and whether the sync job ran.</li>
          </ul>
          <p>Feed what you find back into the golden set, so every real failure becomes a test that keeps it fixed.</p>`
      }
    ],
    mistakes: [
      'Changing the model or prompt when the right passage never reached it.',
      'No traces, so nobody can tell which stage failed.',
      'Measuring only final answers, not retrieval and generation separately.',
      'A golden set with no unanswerable questions, so guessing is never caught.',
      'Changing several things at once and not knowing which one helped.'
    ],
    recap: [
      'Failures happen in content, ingestion, retrieval, ranking, generation or citation; each has its own fix.',
      'Trace every answer and walk the stages in order; fix the first one that fails.',
      'A golden set measures retrieval (recall@k, MRR) and generation (faithfulness, correctness) separately.',
      'Fix content, then recall, then ranking, then generation, one change at a time.',
      'In production watch declines, low scores, feedback, citation checks and freshness, and grow the golden set.'
    ],
    exercises: [
      {
        id: 'rf-stage',
        kind: 'scenario',
        type: 'sort',
        title: 'Where did it break?',
        instructions: '<p>Each trace shows one bad answer. Which stage failed first?</p>',
        buckets: ['Content', 'Retrieval', 'Ranking', 'Generation'],
        items: [
          { text: 'No document mentions gift wrapping; the bot invented a price', bucket: 'Content', why: 'The answer was never in the corpus (and the prompt also needs a way out).' },
          { text: 'The Ireland policy exists but was not among the 50 candidates for "Irish returns"', bucket: 'Retrieval', why: 'Never retrieved.' },
          { text: 'The right passage was candidate 14; only the top 5 reached the prompt', bucket: 'Ranking', why: 'Retrieved, but cut.' },
          { text: 'The right passage was first in the prompt; the answer said 14 days instead of 30', bucket: 'Generation', why: 'The model contradicted its source.' },
          { text: 'Five near-copies of the delivery paragraph filled the prompt; express delivery was candidate 7', bucket: 'Ranking', why: 'Duplicates crowded it out.' },
          { text: 'The policy was updated last month, but only the old page is in the index', bucket: 'Content', why: 'A stale corpus (a sync problem).' }
        ],
        hint: 'Was it in the corpus? Retrieved? In the prompt?'
      },
      {
        id: 'rf-recall',
        kind: 'estimate',
        title: 'Recall from a golden set',
        instructions: '<p>Your golden set has <b>40</b> answerable questions. The right passage is in the top 5 for <b>34</b> of them. What is recall@5, as a percentage?</p>',
        answer: 85,
        range: [85, 85],
        unit: '%',
        steps: '34 ÷ 40 = 0.85 = <b>85%</b>. For the other 6 questions, no prompt or model can give a grounded answer.',
        hint: 'Hits ÷ questions.'
      },
      {
        id: 'rf-metrics',
        title: 'Score a golden set',
        instructions: `<p>Write <code>scoreRetrieval(cases, k)</code>. Each case is <code>{ expected, retrieved }</code>: the right id (or <code>null</code> for an unanswerable question) and the ranked ids returned. Ignore cases with <code>expected === null</code>. Return <code>{ recall, mrr, n }</code>:</p>
          <ul>
            <li><code>recall</code>: share of cases whose expected id is in the first <code>k</code> retrieved,</li>
            <li><code>mrr</code>: average of <code>1 / rank</code> of the expected id within the first <code>k</code> (0 if absent),</li>
            <li><code>n</code>: the number of answerable cases.</li>
          </ul>
          <p>Round <code>recall</code> and <code>mrr</code> to 3 decimals. With no answerable cases, return zeros.</p>`,
        starter: `function scoreRetrieval(cases, k) {
}

const golden = [
  { q: 'Can I return a mattress?', expected: 'RET-02' },
  { q: 'How do I wash a linen cover?', expected: 'PRD-02' },
  { q: 'I was charged twice', expected: 'PAY-02' },
  { q: 'Who won the football?', expected: null }
];
const cases = golden.map((g) => ({ expected: g.expected, retrieved: AI.vectorSearch(AI.docs, g.q, 5).map((r) => r.id) }));
console.log(scoreRetrieval(cases, 3));`,
        solution: `function scoreRetrieval(cases, k) {
  const answerable = cases.filter((c) => c.expected !== null);
  const n = answerable.length;
  if (!n) return { recall: 0, mrr: 0, n: 0 };
  let hits = 0, rr = 0;
  for (const c of answerable) {
    const rank = c.retrieved.slice(0, k).indexOf(c.expected) + 1;
    if (rank > 0) { hits++; rr += 1 / rank; }
  }
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return { recall: r3(hits / n), mrr: r3(rr / n), n };
}

const golden = [
  { q: 'Can I return a mattress?', expected: 'RET-02' },
  { q: 'How do I wash a linen cover?', expected: 'PRD-02' },
  { q: 'I was charged twice', expected: 'PAY-02' },
  { q: 'Who won the football?', expected: null }
];
const cases = golden.map((g) => ({ expected: g.expected, retrieved: AI.vectorSearch(AI.docs, g.q, 5).map((r) => r.id) }));
console.log(scoreRetrieval(cases, 3));`,
        tests: `
          const cases = [
            { expected: 'A', retrieved: ['A', 'B', 'C'] },
            { expected: 'B', retrieved: ['A', 'B', 'C'] },
            { expected: 'C', retrieved: ['X', 'Y', 'Z', 'C'] },
            { expected: null, retrieved: ['A'] }
          ];
          test('recall@3', () => assertEqual(scoreRetrieval(cases, 3).recall, 0.667));
          test('mrr@3', () => assertEqual(scoreRetrieval(cases, 3).mrr, 0.5));
          test('unanswerable cases are ignored', () => assertEqual(scoreRetrieval(cases, 3).n, 3));
          test('larger k finds more', () => assertEqual(scoreRetrieval(cases, 4), { recall: 1, mrr: 0.583, n: 3 }));
          test('no answerable cases', () => assertEqual(scoreRetrieval([{ expected: null, retrieved: [] }], 5), { recall: 0, mrr: 0, n: 0 }));
        `,
        hint: 'indexOf within the first k, plus one, is the rank; 0 means absent.'
      }
    ],
    quiz: [
      { q: 'The right passage was never among the candidates. Which stage failed?', options: ['Retrieval', 'Generation', 'Citation', 'Content'], answer: 0, explain: 'It exists, but search missed it.' },
      { q: 'The right passage was first in the prompt, but the answer contradicts it. Which stage?', options: ['Generation', 'Retrieval', 'Ingestion', 'Content'], answer: 0, explain: 'The model had it and ignored or misread it.' },
      { q: 'How do you check whether a failure is generation or context noise?', options: ['Give the model only the right passage and see if it answers correctly', 'Raise the temperature', 'Add more passages', 'Change the embedding model'], answer: 0, explain: 'It isolates the generator.' },
      { q: 'What should come first when fixing a RAG system?', options: ['Content and ingestion', 'A bigger model', 'Prompt wording', 'A reranker'], answer: 0, explain: 'Nothing downstream can fix missing or mangled text.' },
      { q: 'Why include unanswerable questions in a golden set?', options: ['To check the system declines instead of guessing', 'To raise recall', 'To fill it up', 'They are not useful'], answer: 0, explain: 'Otherwise guessing is never caught.' },
      { q: 'A rising decline rate on one topic usually means…', options: ['Missing or outdated content on that topic', 'The model got better', 'Lower costs', 'Nothing'], answer: 0, explain: 'People ask what you do not cover.' }
    ],
    project: {
      id: 'rf-project',
      title: 'Automatic diagnosis',
      instructions: `<p>Write <code>diagnose(trace)</code> for a trace shaped like:</p>
        <pre class="w-code">{ expected: 'RET-05',            // the passage that answers it
  corpus: ['RET-01', 'RET-05', ...],   // ids in the index
  candidates: ['RET-01', ...],         // retrieved, before selection
  context: ['RET-01', ...],            // ids that reached the prompt
  cited: ['RET-01'] }                  // ids the answer cited</pre>
        <p>Return the <b>first</b> failing stage, checking in this order:</p>
        <ol>
          <li><code>'content'</code>: expected is not in the corpus,</li>
          <li><code>'retrieval'</code>: not in the candidates,</li>
          <li><code>'ranking'</code>: not in the context,</li>
          <li><code>'citation'</code>: any cited id is not in the context,</li>
          <li><code>'generation'</code>: expected is not cited,</li>
          <li>otherwise <code>'ok'</code>.</li>
        </ol>
        <p>Then write <code>summarise(traces)</code> returning an object counting each result, e.g. <code>{ ok: 3, retrieval: 2 }</code>, with keys only for results that occurred.</p>`,
      starter: `function diagnose(trace) {
}

function summarise(traces) {
}

console.log(diagnose({ expected: 'RET-05', corpus: ['RET-01', 'RET-05'], candidates: ['RET-01', 'RET-05'], context: ['RET-01'], cited: ['RET-01'] }));`,
      solution: `function diagnose(trace) {
  const { expected, corpus, candidates, context, cited } = trace;
  if (!corpus.includes(expected)) return 'content';
  if (!candidates.includes(expected)) return 'retrieval';
  if (!context.includes(expected)) return 'ranking';
  if (cited.some((id) => !context.includes(id))) return 'citation';
  if (!cited.includes(expected)) return 'generation';
  return 'ok';
}

function summarise(traces) {
  const out = {};
  for (const t of traces) { const d = diagnose(t); out[d] = (out[d] || 0) + 1; }
  return out;
}

console.log(diagnose({ expected: 'RET-05', corpus: ['RET-01', 'RET-05'], candidates: ['RET-01', 'RET-05'], context: ['RET-01'], cited: ['RET-01'] }));`,
      tests: `
        const base = { expected: 'B', corpus: ['A', 'B', 'C'], candidates: ['A', 'B'], context: ['A', 'B'], cited: ['B'] };
        test('ok', () => assertEqual(diagnose(base), 'ok'));
        test('content', () => assertEqual(diagnose({ ...base, corpus: ['A', 'C'] }), 'content'));
        test('retrieval', () => assertEqual(diagnose({ ...base, candidates: ['A', 'C'] }), 'retrieval'));
        test('ranking', () => assertEqual(diagnose({ ...base, context: ['A'], cited: ['A'] }), 'ranking'));
        test('citation beats generation', () => assertEqual(diagnose({ ...base, cited: ['Z'] }), 'citation'));
        test('generation', () => assertEqual(diagnose({ ...base, cited: ['A'] }), 'generation'));
        test('summarise counts', () => assertEqual(summarise([base, base, { ...base, candidates: [] }, { ...base, cited: [] }]), { ok: 2, retrieval: 1, generation: 1 }));
      `,
      hint: 'A chain of if statements in stage order; summarise counts the results.'
    }
  });
})();

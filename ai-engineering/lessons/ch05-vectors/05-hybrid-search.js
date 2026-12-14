(function () {
  window.LESSONS.push({
    id: 'hybrid-search',
    title: 'Hybrid Search and Rerankers',
    summary: 'Where vector search fails and keyword search shines, how BM25 scores a document, fusing two ranked lists with reciprocal rank fusion, rerankers that read the query and document together, and the two-stage pipeline most production search uses.',
    sections: [
      {
        heading: 'Where vector search fails',
        html: `
          <p>Embeddings are good at meaning and bad at exactness. They often stumble on:</p>
          <ul>
            <li><b>Identifiers and codes</b>: order numbers, product codes such as <i>B-420</i>, error codes, file names.</li>
            <li><b>Rare words and names</b> the embedding model barely saw in training: your product names, people, places.</li>
            <li><b>Exact phrases</b> where every word matters: <i>"VAT invoice"</i>, not just "invoice".</li>
            <li><b>Negation and numbers</b>: <i>"cannot be returned"</i> and <i>"can be returned"</i> embed almost the same; so do 30 days and 45 days.</li>
          </ul>
          <p>Old-fashioned <b>keyword search</b> handles exactly these cases, and misses paraphrases. Each is strong where the other is weak, which is why production systems usually run <b>both</b>.</p>`
      },
      {
        heading: 'BM25 in one paragraph',
        html: `
          <p><b>BM25</b> is the standard keyword ranking formula, used by most search engines for decades. For each query word found in a document, it adds a score that grows with:</p>
          <ul>
            <li><b>Term frequency</b>: the word appears more often in this document, with diminishing returns (the <code>k1</code> setting; the 10th mention adds little).</li>
            <li><b>Rarity</b> (inverse document frequency): words in few documents count a lot; words everywhere count almost nothing.</li>
            <li><b>Short documents</b>: a match in a short document counts more than the same match in a long one (the <code>b</code> setting).</li>
          </ul>
          <p>The toy kit has <code>AI.bm25(docs, query)</code>. It returns only documents that share at least one word with the query, which is BM25's strength and its weakness.</p>`,
        examples: [
          {
            code: `for (const q of ['I want my money back', 'VAT invoice', 'express delivery cost']) {
  const kw = AI.bm25(AI.docs, q).slice(0, 3).map((r) => r.id + ' ' + r.score);
  const vec = AI.vectorSearch(AI.docs, q, 3).map((r) => r.id + ' ' + r.score);
  console.log(q);
  console.log('  keyword:', kw.join(' | ') || '(nothing)');
  console.log('  vector :', vec.join(' | '));
}`
          }
        ]
      },
      {
        heading: 'Fusing two ranked lists',
        html: `
          <p>You now have two ranked lists. Their scores cannot be added directly: BM25 scores run from 0 to about 10 or more, cosine from −1 to 1, and both shift from query to query.</p>
          <p><b>Reciprocal rank fusion</b> (RRF) ignores the scores and uses only the <b>positions</b>:</p>
          <p class="w-formula">RRF score(d) = Σ over lists of 1 ÷ (k + rank of d in that list)</p>
          <p>with <code>k</code> usually 60 and rank starting at 1. A document ranked 1st in one list and 3rd in the other scores 1/61 + 1/63 ≈ 0.0323. A document found by only one list still counts, just less. RRF needs no tuning and is hard to break, which makes it the usual default.</p>
          <p>The alternative is <b>weighted score fusion</b>: normalise each list\'s scores to 0 to 1, then combine with a weight such as 0.7 × vector + 0.3 × keyword. It can be a little better when tuned on your own data, and is easier to get wrong.</p>`
      },
      {
        heading: 'Rerankers: read the query and the document together',
        html: `
          <p>An embedding model reads the query and each document <b>separately</b> (a <b>bi-encoder</b>), so all documents can be embedded in advance. That is fast, but the model never sees the query and document side by side.</p>
          <p>A <b>reranker</b> (a <b>cross-encoder</b>) takes the pair <i>(query, document)</i> as one input and outputs a relevance score. Because it sees both at once, it notices things the embedding missed: negation, which product the question was about, whether the passage actually answers it.</p>
          <ul>
            <li>It is far more accurate, and far slower: one model call per candidate, nothing can be computed ahead.</li>
            <li>So it only reorders a short list: the top 20 to 100 from the first stage.</li>
            <li>Options include hosted rerank APIs, open cross-encoder models, or an LLM asked to score relevance (accurate, slow, costly).</li>
          </ul>`,
        tip: 'If you add only one thing to basic vector search, add a reranker. It often gives the biggest single gain in retrieval quality.'
      },
      {
        heading: 'The two-stage pipeline',
        html: `
          <ol>
            <li><b>Retrieve candidates</b> cheaply and broadly: vector search and BM25, each returning say 50, fused with RRF. The goal here is <b>recall</b>: get the right document somewhere into the pool.</li>
            <li><b>Rerank</b> the pool with a cross-encoder. The goal here is <b>precision</b>: put the best few at the top.</li>
            <li><b>Keep the top 3 to 8</b> for the prompt (Chapter 6).</li>
          </ol>
          <p>Measure each stage on its own: recall@50 of stage 1 (did the right document get into the pool?) and recall@5 or MRR after reranking. If stage 1 misses it, no reranker can save it.</p>`
      }
    ],
    mistakes: [
      'Using only vector search for a product with codes, ids and names.',
      'Adding BM25 and cosine scores directly, though they live on different scales.',
      'Running a cross-encoder over the whole corpus instead of a short candidate list.',
      'Fetching only 5 candidates for the reranker, so it has nothing to fix.',
      'Measuring only the final ranking, so you cannot tell which stage is failing.'
    ],
    recap: [
      'Vector search misses identifiers, rare words, exact phrases and negation; keyword search misses paraphrases.',
      'BM25 rewards query words that are frequent in the document, rare in the corpus, in short documents.',
      'Reciprocal rank fusion combines lists by position: Σ 1 ÷ (60 + rank).',
      'A reranker reads query and document together: more accurate, so it reorders only a short list.',
      'Stage 1 is for recall, stage 2 is for precision; measure them separately.'
    ],
    exercises: [
      {
        id: 'hs-which',
        kind: 'scenario',
        type: 'sort',
        title: 'Which search finds it?',
        instructions: '<p>Which kind of search is more likely to find the right help article for each query?</p>',
        buckets: ['Keyword (BM25)', 'Vector'],
        items: [
          { text: '"error E-1043 at checkout"', bucket: 'Keyword (BM25)', why: 'An exact code the embedding may not distinguish.' },
          { text: '"I want my money back"', bucket: 'Vector', why: 'No shared words with "refund"; meaning matters.' },
          { text: '"VAT invoice"', bucket: 'Keyword (BM25)', why: 'An exact term that appears in one article.' },
          { text: '"the couch came all ripped up"', bucket: 'Vector', why: 'Paraphrase of "sofa arrived damaged".' },
          { text: '"Gull Cottage check-in time"', bucket: 'Keyword (BM25)', why: 'A proper name.' },
          { text: '"how do I look after my table so it stays nice"', bucket: 'Vector', why: 'Vague wording for "caring for oak furniture".' }
        ],
        hint: 'Exact strings versus meaning.'
      },
      {
        id: 'hs-rrf',
        kind: 'estimate',
        title: 'An RRF score',
        instructions: '<p>With k = 60, a document is ranked <b>2nd</b> by BM25 and <b>5th</b> by vector search. What is its RRF score? (Give 4 decimals.)</p>',
        answer: 0.0315,
        range: [0.0313, 0.0318],
        unit: '',
        steps: '1/(60+2) + 1/(60+5) = 0.01613 + 0.01538 = <b>0.0315</b>.',
        hint: 'Add 1 ÷ (60 + rank) for each list.'
      },
      {
        id: 'hs-fuse',
        title: 'Reciprocal rank fusion',
        instructions: `<p>Write <code>rrf(lists, k = 60)</code>. <code>lists</code> is an array of ranked arrays of ids (best first). Return <code>[{ id, score }]</code> for every id that appears in any list, where score is the sum of <code>1 / (k + rank)</code> over the lists it appears in (rank starts at 1), rounded to 5 decimals. Sort highest first; ties by id.</p>`,
        starter: `function rrf(lists, k = 60) {
}

const q = 'can I get a refund on express delivery';
const keyword = AI.bm25(AI.docs, q).map((r) => r.id);
const vector = AI.vectorSearch(AI.docs, q, 10).map((r) => r.id);
console.log(rrf([keyword, vector]).slice(0, 5));`,
        solution: `function rrf(lists, k = 60) {
  const total = {};
  for (const list of lists) list.forEach((id, i) => { total[id] = (total[id] || 0) + 1 / (k + i + 1); });
  return Object.keys(total)
    .map((id) => ({ id, score: Math.round(total[id] * 1e5) / 1e5 }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}

const q = 'can I get a refund on express delivery';
const keyword = AI.bm25(AI.docs, q).map((r) => r.id);
const vector = AI.vectorSearch(AI.docs, q, 10).map((r) => r.id);
console.log(rrf([keyword, vector]).slice(0, 5));`,
        tests: `
          test('one list keeps its order', () => assertEqual(rrf([['a', 'b']]), [{ id: 'a', score: 0.01639 }, { id: 'b', score: 0.01613 }]));
          test('found by both beats found by one', () => assertEqual(rrf([['a', 'b', 'c'], ['c', 'd']])[0].id, 'c'));
          test('sums both ranks', () => assertEqual(rrf([['x', 'y'], ['z', 'y']]).find((r) => r.id === 'y').score, 0.03226));
          test('custom k', () => assertEqual(rrf([['a']], 0)[0].score, 1));
          test('ties broken by id', () => assertEqual(rrf([['b'], ['a']]).map((r) => r.id), ['a', 'b']));
          test('includes every id', () => assertEqual(rrf([['a', 'b'], ['c']]).length, 3));
        `,
        hint: 'Rank is index + 1. Build a map of id → total, then sort.'
      }
    ],
    quiz: [
      { q: 'Which query is vector search most likely to get wrong?', options: ['"Order B-4471 not arrived"', '"I want my money back"', '"the couch is ripped"', '"how do I look after wood"'], answer: 0, explain: 'Exact codes are keyword territory.' },
      { q: 'In BM25, a word that appears in almost every document…', options: ['Adds almost nothing to the score', 'Adds the most', 'Is an error', 'Doubles the score'], answer: 0, explain: 'Inverse document frequency makes common words weak.' },
      { q: 'Why not just add BM25 and cosine scores?', options: ['They are on different, query-dependent scales', 'It is too slow', 'BM25 is always negative', 'They are the same thing'], answer: 0, explain: 'RRF sidesteps scales by using ranks.' },
      { q: 'RRF with k = 60: a document ranked 1st in one list only scores…', options: ['1/61', '1', '1/60', '60'], answer: 0, explain: 'Ranks start at 1.' },
      { q: 'A cross-encoder reranker is more accurate because it…', options: ['Reads the query and document together', 'Uses bigger vectors', 'Searches the whole corpus', 'Runs before retrieval'], answer: 0, explain: 'A bi-encoder never sees them side by side.' },
      { q: 'Stage 1 of a two-stage pipeline is mainly tuned for…', options: ['Recall: get the right document into the pool', 'Precision', 'Cost only', 'Formatting'], answer: 0, explain: 'The reranker then handles precision.' }
    ],
    project: {
      id: 'hs-project',
      title: 'Hybrid search with an optional reranker',
      instructions: `<p>Write <code>hybridSearch(docs, query, { k = 3, candidates = 10, rerank })</code>:</p>
        <ol>
          <li>Get up to <code>candidates</code> ids from <code>AI.bm25(docs, query)</code> and <code>candidates</code> ids from <code>AI.vectorSearch(docs, query, candidates)</code>.</li>
          <li>Fuse them with reciprocal rank fusion (k = 60), ties by id.</li>
          <li>If a <code>rerank(query, doc)</code> function is given, score the fused pool with it (pass the full doc object) and sort by that score, highest first, ties keeping the fused order.</li>
          <li>Return the top <code>k</code> as an array of ids.</li>
        </ol>`,
      starter: `function hybridSearch(docs, query, { k = 3, candidates = 10, rerank } = {}) {
}

console.log(hybridSearch(AI.docs, 'VAT invoice for my order'));
console.log(hybridSearch(AI.docs, 'I want my money back'));`,
      solution: `function hybridSearch(docs, query, { k = 3, candidates = 10, rerank } = {}) {
  const lists = [
    AI.bm25(docs, query).slice(0, candidates).map((r) => r.id),
    AI.vectorSearch(docs, query, candidates).map((r) => r.id)
  ];
  const total = {};
  lists.forEach((list) => list.forEach((id, i) => { total[id] = (total[id] || 0) + 1 / (60 + i + 1); }));
  let pool = Object.keys(total).sort((a, b) => total[b] - total[a] || (a < b ? -1 : 1));
  if (rerank) {
    const byId = Object.fromEntries(docs.map((d) => [d.id, d]));
    const scored = pool.map((id, i) => ({ id, i, s: rerank(query, byId[id]) }));
    pool = scored.sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.id);
  }
  return pool.slice(0, k);
}

console.log(hybridSearch(AI.docs, 'VAT invoice for my order'));
console.log(hybridSearch(AI.docs, 'I want my money back'));`,
      tests: `
        test('an exact term comes first', () => assertEqual(hybridSearch(AI.docs, 'VAT invoice for my order')[0], 'PAY-03'));
        test('a paraphrase still finds refunds', () => assert(hybridSearch(AI.docs, 'I want my money back').some((id) => id === 'RET-04' || id === 'RET-01'), 'missed refunds'));
        test('returns k ids', () => assertEqual(hybridSearch(AI.docs, 'sofa', { k: 5 }).length, 5));
        test('the reranker decides the order', () => { const r = hybridSearch(AI.docs, 'refund', { k: 2, rerank: (q, d) => (d.id === 'PAY-02' ? 10 : 0) }); assertEqual(r[0], 'PAY-02'); });
        test('the reranker receives whole documents', () => { let seen = null; hybridSearch(AI.docs, 'refund', { rerank: (q, d) => { seen = d; return 0; } }); assert(seen && seen.title && seen.text, 'expected a doc object'); });
        test('candidates limits the pool', () => { let n = 0; hybridSearch(AI.docs, 'refund delivery sofa', { candidates: 2, rerank: () => { n++; return 0; } }); assert(n <= 4, 'scored ' + n); });
      `,
      hint: 'Two lists of ids, an RRF total per id, sort; then optionally rerank the pool.'
    }
  });
})();

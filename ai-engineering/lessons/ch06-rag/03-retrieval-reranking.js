(function () {
  window.LESSONS.push({
    id: 'retrieval-reranking',
    title: 'Retrieval, Reranking and Context Assembly',
    summary: 'What happens between a question and the prompt: fetching a wide pool of candidates, reranking them, removing near-duplicates and adding variety, expanding a small match to its surrounding section, ordering passages so the model actually reads them, and fitting it all in a token budget.',
    sections: [
      {
        heading: 'From question to context',
        html: `
          <p>Retrieval in a real RAG system is a small pipeline of its own:</p>
          <ol>
            <li><b>Retrieve wide</b>: hybrid search with filters returns 20 to 100 candidates. Recall matters most here.</li>
            <li><b>Rerank</b>: a cross-encoder scores each candidate against the question.</li>
            <li><b>Clean the list</b>: drop near-duplicates, limit chunks per source, add variety.</li>
            <li><b>Expand</b>: swap a small matching chunk for its surrounding section when useful.</li>
            <li><b>Fit and order</b>: keep the best that fit the token budget and place them well.</li>
          </ol>
          <p>Each step is cheap compared with a wrong answer. Each step should also be <b>logged</b>: which candidates came back, their scores, and which reached the prompt. Lesson 6.6 shows why.</p>`
      },
      {
        heading: 'Reranking the candidates',
        html: `
          <p>First-stage scores are rough. A reranker reads the question and each candidate together and produces a much better order (Lesson 5.5). In the widget, twelve candidates arrive in first-stage order; press <b>Rerank</b> and watch them move.</p>
          <ul>
            <li><b>How many candidates?</b> Enough that the right one is almost always in the pool (check recall@50), few enough that reranking stays fast. 20 to 50 is common.</li>
            <li><b>How many to keep?</b> Usually 3 to 8. More passages mean more chances to include the answer, and more noise and cost.</li>
            <li><b>A score floor</b> on the reranker\'s output works better than one on cosine scores, because reranker scores are more consistent across questions. Below it, say "I could not find that".</li>
          </ul>`,
        tip: 'Rerankers have their own input limit. Long chunks get cut off before scoring, so keep chunks within it.'
      },
      {
        heading: 'Duplicates and variety',
        html: `
          <p>The top five results are often five versions of the same paragraph: the same policy copied on several pages, or overlapping chunks of one section. That wastes the context window and hides the second half of the answer.</p>
          <ul>
            <li><b>Deduplicate</b> exact and near-identical chunks (same hash, or cosine above about 0.95 to a chunk already chosen).</li>
            <li><b>Limit per source</b>: at most two or three chunks from one document unless the question is about that document.</li>
            <li><b>Maximal marginal relevance</b> (MMR) picks each next passage by balancing relevance against similarity to what is already chosen:</li>
          </ul>
          <p class="w-formula">MMR = λ × relevance − (1 − λ) × highest similarity to an already chosen passage</p>
          <p>λ = 1 is pure relevance; λ = 0.5 to 0.7 is a common balance. Variety matters most for broad questions ("what are my options for delivery?").</p>`
      },
      {
        heading: 'Small to big: expand the match',
        html: `
          <p>Small chunks match precisely; big chunks answer fully. You can have both:</p>
          <ul>
            <li><b>Neighbour expansion</b>: also include the chunks just before and after the match from the same document.</li>
            <li><b>Parent documents</b>: index small chunks, but store a link to their parent section; put the whole section in the prompt.</li>
            <li><b>Sentence windows</b>: index single sentences, return the sentence plus a few around it.</li>
          </ul>
          <p>Expand after reranking and deduplicating, and count the expanded size against your token budget.</p>`
      },
      {
        heading: 'Order and budget',
        html: `
          <p>Models pay most attention to the <b>beginning and end</b> of a long context and can miss things in the middle (Lesson 4.5). So:</p>
          <ul>
            <li>Put the <b>best passage first</b>. Some teams put the second-best <b>last</b>, next to the question.</li>
            <li>Keep the set <b>small</b>. Five good passages beat twenty mixed ones, for both accuracy and cost.</li>
            <li>For questions that compare sources, <b>group by source</b> and keep each source\'s date visible.</li>
          </ul>
          <p>Then fit the token budget from Lesson 4.5: count each passage, add in rank order, skip one that does not fit and try the next smaller one.</p>`
      },
      {
        heading: 'Worked example: twenty candidates down to three',
        html: `
          <p>This runs the whole path on one question. The first search ranks the right article only fifth, so keeping the top three would lose it. The small reranker counts how many of the question\'s words the passage really contains, and adds that to the first score. A real reranker is a trained model, but it sits in the same place and does the same job.</p>`,
        examples: [
          {
            code: `const question = 'Is the sofa frame guaranteed?';
const text = (id) => { const d = AI.docs.find((x) => x.id === id); return d.title + ' ' + d.text; };

// 1. Retrieve wide
const candidates = AI.vectorSearch(AI.docs, question, 20);
console.log('First search:', candidates.slice(0, 6).map((c) => c.id + ' ' + c.score.toFixed(2)));

// 2. Rerank: read the question and each passage together
const words = AI.terms(question);
const reranked = candidates.map((c) => {
  const inPassage = AI.terms(text(c.id));
  const share = words.filter((w) => inPassage.some((p) => p.slice(0, 5) === w.slice(0, 5))).length / words.length;
  return { id: c.id, score: 0.3 * c.score + 0.7 * share };
}).sort((a, b) => b.score - a.score);
console.log('Reranked:', reranked.slice(0, 6).map((c) => c.id + ' ' + c.score.toFixed(2)));

// 3. Keep the best that fit the budget
let budget = 200;
const kept = [];
for (const c of reranked) {
  const cost = AI.countTokens(text(c.id));
  if (kept.length < 3 && cost <= budget) { kept.push(c.id); budget -= cost; }
}
console.log('Into the prompt:', kept, 'with', budget, 'tokens to spare');`
          }
        ]
      }
    ],
    mistakes: [
      'Retrieving only 3 candidates, so a reranker has nothing to reorder.',
      'Filling the context with five near-copies of one paragraph.',
      'Putting the best passage in the middle of a long context.',
      'Expanding chunks without counting the extra tokens.',
      'Not logging which candidates reached the prompt.'
    ],
    recap: [
      'Retrieve wide (20 to 100), rerank, clean, expand, then fit and order.',
      'Rerankers give a much better order and a more reliable score floor.',
      'Remove near-duplicates, cap chunks per source, and use MMR for variety.',
      'Search small chunks, then expand to neighbours or parent sections.',
      'Best passage first, keep the set small, respect the token budget, log everything.'
    ],
    exercises: [
      {
        id: 'rr-latency',
        kind: 'estimate',
        title: 'Reranking time',
        instructions: '<p>A reranker scores candidates in batches of <b>16</b>; each batch takes <b>40 ms</b>, and batches run one after another. How many milliseconds does it take to rerank <b>64</b> candidates?</p>',
        answer: 160,
        range: [160, 160],
        unit: 'ms',
        steps: '64 ÷ 16 = 4 batches × 40 ms = <b>160 ms</b>. Doubling candidates to 128 doubles it, which is why the pool size is a latency decision.',
        hint: 'Batches × time per batch.'
      },
      {
        id: 'rr-fix',
        kind: 'scenario',
        type: 'choice',
        title: 'Five copies of one answer',
        instructions: '<p>A user asks "What are all the ways I can get my order?". The top 5 passages are all versions of the standard delivery paragraph, copied on several pages. Express delivery and collection are never mentioned. What helps most?</p>',
        options: [
          { text: 'Raise the temperature', why: 'The model can only use what it receives.' },
          { text: 'Deduplicate near-identical chunks and use MMR so the set covers different options', why: 'Yes. The context is full of copies; variety brings in express delivery and collection.' },
          { text: 'Use a bigger model', why: 'A bigger model still sees only the standard delivery paragraph.' },
          { text: 'Keep only the top 1 passage', why: 'That makes coverage worse.' }
        ],
        answer: 1,
        hint: 'What is wrong with the five passages as a set?'
      },
      {
        id: 'rr-mmr',
        title: 'Maximal marginal relevance',
        instructions: `<p>Write <code>mmr(candidates, k, lambda = 0.7)</code>. Each candidate is <code>{ id, score, vector }</code>, where <code>score</code> is its relevance. Pick <code>k</code> ids one at a time. The first pick is the highest score. Each next pick maximises <code>lambda × score − (1 − lambda) × max cosine(vector, chosen vectors)</code>. Break ties by the earlier position in <code>candidates</code>. Return the chosen ids in order.</p>`,
        starter: `function mmr(candidates, k, lambda = 0.7) {
}

const c = [
  { id: 'SHP-01a', score: 0.95, vector: [1, 0, 0] },
  { id: 'SHP-01b', score: 0.94, vector: [0.99, 0.1, 0] },
  { id: 'SHP-04', score: 0.80, vector: [0.3, 0.95, 0] },
  { id: 'RET-03', score: 0.70, vector: [0.2, 0.2, 0.96] }
];
console.log(mmr(c, 3), mmr(c, 3, 1));`,
        solution: `function mmr(candidates, k, lambda = 0.7) {
  const chosen = [];
  const left = candidates.map((c, i) => ({ ...c, i }));
  while (chosen.length < k && left.length) {
    let best = -1, bestVal = -Infinity;
    left.forEach((c, j) => {
      const sim = chosen.length ? Math.max(...chosen.map((s) => AI.cosine(c.vector, s.vector))) : 0;
      const val = chosen.length ? lambda * c.score - (1 - lambda) * sim : c.score;
      if (val > bestVal) { bestVal = val; best = j; }
    });
    chosen.push(left.splice(best, 1)[0]);
  }
  return chosen.map((c) => c.id);
}

const c = [
  { id: 'SHP-01a', score: 0.95, vector: [1, 0, 0] },
  { id: 'SHP-01b', score: 0.94, vector: [0.99, 0.1, 0] },
  { id: 'SHP-04', score: 0.80, vector: [0.3, 0.95, 0] },
  { id: 'RET-03', score: 0.70, vector: [0.2, 0.2, 0.96] }
];
console.log(mmr(c, 3), mmr(c, 3, 1));`,
        tests: `
          const c = [
            { id: 'SHP-01a', score: 0.95, vector: [1, 0, 0] },
            { id: 'SHP-01b', score: 0.94, vector: [0.99, 0.1, 0] },
            { id: 'SHP-04', score: 0.80, vector: [0.3, 0.95, 0] },
            { id: 'RET-03', score: 0.70, vector: [0.2, 0.2, 0.96] }
          ];
          test('lambda 1 is pure relevance', () => assertEqual(mmr(c, 3, 1), ['SHP-01a', 'SHP-01b', 'SHP-04']));
          test('the near-copy is pushed down', () => assertEqual(mmr(c, 3, 0.7), ['SHP-01a', 'SHP-04', 'RET-03']));
          test('first pick is the most relevant', () => assertEqual(mmr(c, 1, 0.1), ['SHP-01a']));
          test('k larger than the list', () => assertEqual(mmr(c, 10, 0.7).length, 4));
          test('ties keep the earlier candidate', () => assertEqual(mmr([{ id: 'a', score: 0.5, vector: [1, 0] }, { id: 'b', score: 0.5, vector: [1, 0] }], 1), ['a']));
        `,
        hint: 'Keep a list of what is left; each round, compute the MMR value for each and move the best into chosen.'
      }
    ],
    quiz: [
      { q: 'Why retrieve 20 to 100 candidates if only 5 reach the prompt?', options: ['To make sure the right passage is in the pool for the reranker', 'To fill the context', 'The API requires it', 'For caching'], answer: 0, explain: 'Stage 1 is for recall.' },
      { q: 'A score floor works better on…', options: ['Reranker scores', 'Raw BM25 scores', 'Token counts', 'Dates'], answer: 0, explain: 'Reranker scores are more consistent across questions.' },
      { q: 'With λ = 1, MMR is…', options: ['Plain ranking by relevance', 'Random', 'Pure variety', 'Sorting by date'], answer: 0, explain: 'The similarity penalty disappears.' },
      { q: 'What is parent-document retrieval?', options: ['Search small chunks, but give the model the larger section they belong to', 'Searching only titles', 'Retrieving from a parent company', 'A reranker'], answer: 0, explain: 'Precise matching, complete context.' },
      { q: 'Where should the best passage go in a long context?', options: ['First (and the next best possibly last)', 'In the middle', 'Anywhere', 'After the question'], answer: 0, explain: 'Models read the edges best.' },
      { q: 'Why log which candidates reached the prompt?', options: ['To diagnose whether a bad answer was a retrieval or a generation problem', 'For billing', 'It is required by law', 'To train the reranker live'], answer: 0, explain: 'Lesson 6.6 depends on these logs.' }
    ],
    project: {
      id: 'rr-project',
      title: 'Assemble the context',
      instructions: `<p>Write <code>assembleContext(ranked, { keep = 4, budget = 200, maxPerSource = 2 })</code>. <code>ranked</code> is an array of <code>{ id, source, text }</code>, already in reranked order. Walk it in order and choose a chunk only if:</p>
        <ul>
          <li>its text (trimmed, lower-cased) is not identical to a chunk already chosen,</li>
          <li>fewer than <code>maxPerSource</code> chunks from its <code>source</code> are already chosen,</li>
          <li><code>AI.countTokens(text)</code> fits in what is left of <code>budget</code> (skip it otherwise and keep going),</li>
          <li>and fewer than <code>keep</code> chunks are chosen.</li>
        </ul>
        <p>Return <code>{ ids, tokens, skipped }</code>: chosen ids in order, total tokens used, and an object mapping each skipped id to its reason: <code>'duplicate'</code>, <code>'source limit'</code>, <code>'budget'</code> or <code>'full'</code> (checked in that order).</p>`,
      starter: `function assembleContext(ranked, { keep = 4, budget = 200, maxPerSource = 2 } = {}) {
}

const ranked = [
  { id: 'a', source: 'delivery', text: 'Standard delivery takes 3 to 5 working days.' },
  { id: 'b', source: 'faq', text: 'Standard delivery takes 3 to 5 working days. ' },
  { id: 'c', source: 'delivery', text: 'Large furniture is delivered by a two-person team.' },
  { id: 'd', source: 'delivery', text: 'Express delivery costs 12 pounds.' },
  { id: 'e', source: 'returns', text: 'Collection is free in Ireland.' }
];
console.log(assembleContext(ranked));`,
      solution: `function assembleContext(ranked, { keep = 4, budget = 200, maxPerSource = 2 } = {}) {
  const ids = [], seen = new Set(), perSource = {}, skipped = {};
  let tokens = 0;
  for (const c of ranked) {
    const key = c.text.trim().toLowerCase();
    const n = AI.countTokens(c.text);
    if (seen.has(key)) skipped[c.id] = 'duplicate';
    else if ((perSource[c.source] || 0) >= maxPerSource) skipped[c.id] = 'source limit';
    else if (tokens + n > budget) skipped[c.id] = 'budget';
    else if (ids.length >= keep) skipped[c.id] = 'full';
    else {
      ids.push(c.id); seen.add(key); tokens += n;
      perSource[c.source] = (perSource[c.source] || 0) + 1;
    }
  }
  return { ids, tokens, skipped };
}

const ranked = [
  { id: 'a', source: 'delivery', text: 'Standard delivery takes 3 to 5 working days.' },
  { id: 'b', source: 'faq', text: 'Standard delivery takes 3 to 5 working days. ' },
  { id: 'c', source: 'delivery', text: 'Large furniture is delivered by a two-person team.' },
  { id: 'd', source: 'delivery', text: 'Express delivery costs 12 pounds.' },
  { id: 'e', source: 'returns', text: 'Collection is free in Ireland.' }
];
console.log(assembleContext(ranked));`,
      tests: `
        const ranked = [
          { id: 'a', source: 'delivery', text: 'Standard delivery takes 3 to 5 working days.' },
          { id: 'b', source: 'faq', text: 'Standard delivery takes 3 to 5 working days. ' },
          { id: 'c', source: 'delivery', text: 'Large furniture is delivered by a two-person team.' },
          { id: 'd', source: 'delivery', text: 'Express delivery costs 12 pounds.' },
          { id: 'e', source: 'returns', text: 'Collection is free in Ireland.' }
        ];
        test('picks in order, skipping duplicates and the source limit', () => assertEqual(assembleContext(ranked).ids, ['a', 'c', 'e']));
        test('reports skip reasons', () => assertEqual(assembleContext(ranked).skipped, { b: 'duplicate', d: 'source limit' }));
        test('counts tokens', () => assertEqual(assembleContext(ranked).tokens, ['a', 'c', 'e'].reduce((s, id) => s + AI.countTokens(ranked.find((r) => r.id === id).text), 0)));
        test('keep limits the set', () => { const r = assembleContext(ranked, { keep: 1 }); assertEqual(r.ids, ['a']); assertEqual(r.skipped.c, 'full'); });
        test('budget skips big chunks but keeps trying', () => { const big = { id: 'z', source: 's', text: 'word '.repeat(80) }; const r = assembleContext([big, ranked[4]], { budget: 20 }); assertEqual(r.ids, ['e']); assertEqual(r.skipped.z, 'budget'); });
      `,
      hint: 'One pass with a Set of seen texts, a count per source, and a running token total.'
    }
  });
})();

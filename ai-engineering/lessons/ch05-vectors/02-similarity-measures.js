(function () {
  window.LESSONS.push({
    id: 'similarity-measures',
    title: 'Similarity Measures and Top-k Search',
    summary: 'Cosine similarity, dot product and Euclidean distance, when they agree and when they do not, exact top-k search, why a similarity score is not a probability, and the two numbers that tell you whether search works: recall@k and MRR.',
    sections: [
      {
        heading: 'Three ways to measure closeness',
        html: `
          <p>Once every text is a vector, "find similar texts" becomes "find nearby vectors". There are three common ways to measure nearby:</p>
          <table class="tbl">
            <tr><th>Measure</th><th>Formula</th><th>Reads as</th></tr>
            <tr><td><b>Dot product</b></td><td>a₁b₁ + a₂b₂ + … + aₙbₙ</td><td>Higher is closer. Grows with the vectors' lengths <i>and</i> their angle.</td></tr>
            <tr><td><b>Cosine similarity</b></td><td>dot(a, b) ÷ (|a| × |b|)</td><td>From −1 to 1. Only the angle counts; length is ignored.</td></tr>
            <tr><td><b>Euclidean distance</b></td><td>√((a₁−b₁)² + … + (aₙ−bₙ)²)</td><td>Lower is closer. The straight-line distance between the two points.</td></tr>
          </table>
          <p>The widget draws two vectors on a flat plane so you can see all three at once. Change the angle and the lengths and watch which numbers move.</p>`,
        examples: [
          {
            code: `const euclid = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
const q = AI.embedText('my sofa arrived broken');
for (const id of ['WAR-02', 'WAR-01', 'SHP-01']) {
  const d = AI.docs.find((x) => x.id === id);
  const v = AI.embedText(d.title + ' ' + d.text);
  console.log(id, 'dot', AI.dot(q, v).toFixed(3), ' cosine', AI.cosine(q, v).toFixed(3), ' distance', euclid(q, v).toFixed(3));
}`
          }
        ]
      },
      {
        heading: 'When they agree',
        html: `
          <p>Most embedding models return vectors <b>normalised to length 1</b>. Then something useful happens:</p>
          <ul>
            <li>Cosine similarity <b>equals</b> the dot product, because both lengths are 1.</li>
            <li>Euclidean distance becomes √(2 − 2 × cosine), so it falls exactly as cosine rises.</li>
          </ul>
          <p>So for normalised vectors, <b>all three give the same ranking</b>. Systems then use the dot product, because it is the cheapest to compute.</p>
          <p>When vectors are <b>not</b> normalised, they disagree. The dot product favours long vectors, and in some models a long vector means a long or very "typical" document, which then wins every search. Use the measure the model was trained with, which its documentation names. If in doubt, normalise and use cosine.</p>`,
        tip: 'Check one vector\'s length when you first try a model. If it is 1, any of the three measures gives the same order.'
      },
      {
        heading: 'Exact top-k search',
        html: `
          <p>The simplest search is also exact: score the query against <b>every</b> vector, sort, keep the best <b>k</b>.</p>
          <pre class="w-code">results = docs
  .map(d =&gt; ({ id: d.id, score: cosine(query, d.vector) }))
  .sort((a, b) =&gt; b.score - a.score)
  .slice(0, k)</pre>
          <p>This is called <b>flat</b> or <b>brute-force</b> search. It is perfectly fine up to about a hundred thousand vectors: a modern CPU does billions of multiply-adds a second. Past that, the next lesson's indexes take over. Two details matter in practice:</p>
          <ul>
            <li><b>Break ties</b> in a fixed way (for example by id), so the same query always gives the same order. Tests and caches depend on it.</li>
            <li><b>Choose k</b> for the next step, not for the user. Fetch 20 to 50 candidates when a reranker follows (Lesson 5.5); 3 to 8 when the results go straight into a prompt.</li>
          </ul>`
      },
      {
        heading: 'A score is not a probability',
        html: `
          <p>A cosine of 0.82 does <b>not</b> mean "82% relevant". Scores depend on the model: one model's matches sit around 0.8 and its non-matches around 0.6; another spreads them from 0.3 to 0.9. Scores also shift with the length and style of the text.</p>
          <p>So a fixed cut-off such as "only use results above 0.75" must be <b>chosen from data</b>:</p>
          <ol>
            <li>Collect questions with known right answers, plus questions your documents cannot answer.</li>
            <li>Look at the scores of right answers and of the best wrong ones.</li>
            <li>Pick a threshold that keeps most right answers and drops most of the rest. Re-check it whenever the model changes.</li>
          </ol>
          <p>A threshold is how a RAG system says "I could not find that" instead of answering from the closest, wrong document.</p>`
      },
      {
        heading: 'Is search working? Recall@k and MRR',
        html: `
          <p>For a set of test questions, each with the id of its right document:</p>
          <ul>
            <li><b>Recall@k</b>: the share of questions whose right document appears anywhere in the top k. If recall@5 is 0.6, then 40% of answers <b>cannot</b> be right, however good the model is, because the evidence never arrives.</li>
            <li><b>MRR</b> (mean reciprocal rank): the average of 1 ÷ rank of the right document (1 for first place, 0.5 for second, 0.33 for third, 0 if not found). It rewards putting the right document near the top.</li>
          </ul>
          <p>These two numbers let you compare models, chunk sizes and search methods with evidence instead of impressions. Chapter 9 goes much deeper into evaluation.</p>`
      }
    ],
    mistakes: [
      'Using the dot product on vectors that are not normalised, so long documents win every search.',
      'Treating a similarity score as a probability or a percentage.',
      'Copying a threshold from a blog post instead of choosing it from your own data.',
      'Leaving ties to chance, so the same query gives different orders.',
      'Judging search by trying a few queries by hand instead of measuring recall@k.'
    ],
    recap: [
      'Dot product, cosine and Euclidean distance all measure closeness; for normalised vectors they rank the same.',
      'Use the measure the model was trained with; normalise and use cosine when unsure.',
      'Flat search scores every vector and keeps the best k; it is exact and fine up to roughly 100k vectors.',
      'Scores are not probabilities; choose thresholds from labelled data.',
      'Recall@k says whether the evidence arrives; MRR says how high it ranks.'
    ],
    exercises: [
      {
        id: 'sm-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'True or false?',
        instructions: '<p>Sort each statement about similarity measures.</p>',
        buckets: ['True', 'False'],
        items: [
          { text: 'For vectors of length 1, cosine similarity equals the dot product', bucket: 'True', why: 'The division by the lengths is a division by 1.' },
          { text: 'A cosine of 0.9 means a 90% chance the document is relevant', bucket: 'False', why: 'Scores are not calibrated probabilities.' },
          { text: 'For normalised vectors, ranking by Euclidean distance gives the same order as cosine', bucket: 'True', why: 'Distance = √(2 − 2 cos), which falls as cosine rises.' },
          { text: 'The dot product ignores how long the vectors are', bucket: 'False', why: 'That is cosine. The dot product grows with length.' },
          { text: 'A threshold that works for one embedding model works for any other', bucket: 'False', why: 'Each model spreads its scores differently.' },
          { text: 'Flat search always finds the true nearest neighbours', bucket: 'True', why: 'It compares against every vector, so it is exact.' }
        ],
        hint: 'Think about what each formula divides by.'
      },
      {
        id: 'sm-mrr',
        kind: 'estimate',
        title: 'Work out MRR',
        instructions: '<p>Four test questions. The right document came back at rank <b>1</b>, rank <b>2</b>, rank <b>4</b>, and <b>not at all</b> in the top 10. What is the MRR? (Give a decimal, such as 0.5.)</p>',
        answer: 0.4375,
        range: [0.43, 0.445],
        unit: '',
        steps: 'Reciprocal ranks: 1, 0.5, 0.25 and 0. Their sum is 1.75; divided by 4 questions, MRR = <b>0.4375</b>.',
        hint: 'Average of 1 ÷ rank, with 0 for a miss.'
      },
      {
        id: 'sm-topk',
        title: 'Exact top-k and recall',
        instructions: `<p>Write <code>topK(items, queryVector, k)</code>. <code>items</code> is an array of <code>{ id, vector }</code>. Return the best <code>k</code> as <code>{ id, score }</code>, where score is the cosine similarity rounded to 3 decimals, highest first, and ties broken by id (alphabetical).</p>
          <p>Then write <code>recallAtK(results, golden, k)</code>: <code>results</code> maps each question to its ranked list of ids, <code>golden</code> maps each question to its right id. Return the share of questions (0 to 1) whose right id is in the first <code>k</code>.</p>`,
        starter: `function topK(items, queryVector, k) {
}

function recallAtK(results, golden, k) {
}

const items = AI.docs.map((d) => ({ id: d.id, vector: AI.embedText(d.title + ' ' + d.text) }));
console.log(topK(items, AI.embedText('how do I clean my oak table'), 3));`,
        solution: `function topK(items, queryVector, k) {
  return items
    .map((it) => ({ id: it.id, score: Math.round(AI.cosine(queryVector, it.vector) * 1000) / 1000 }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, k);
}

function recallAtK(results, golden, k) {
  const qs = Object.keys(golden);
  if (!qs.length) return 0;
  const found = qs.filter((q) => (results[q] || []).slice(0, k).includes(golden[q])).length;
  return found / qs.length;
}

const items = AI.docs.map((d) => ({ id: d.id, vector: AI.embedText(d.title + ' ' + d.text) }));
console.log(topK(items, AI.embedText('how do I clean my oak table'), 3));`,
        tests: `
          const items = AI.docs.map((d) => ({ id: d.id, vector: AI.embedText(d.title + ' ' + d.text) }));
          test('finds the oak care article first', () => assertEqual(topK(items, AI.embedText('how do I clean my oak table'), 3)[0].id, 'PRD-03'));
          test('returns k results with rounded scores', () => { const r = topK(items, AI.embedText('refund'), 4); assertEqual(r.length, 4); assert(r.every((x) => Math.round(x.score * 1000) / 1000 === x.score), 'round to 3 decimals'); });
          test('highest first', () => { const r = topK(items, AI.embedText('parcel tracking'), 5); for (let i = 1; i < r.length; i++) assert(r[i - 1].score >= r[i].score, 'not sorted'); });
          test('ties broken by id', () => assertEqual(topK([{ id: 'b', vector: [1, 0] }, { id: 'a', vector: [2, 0] }, { id: 'c', vector: [0, 1] }], [1, 0], 2).map((x) => x.id), ['a', 'b']));
          test('recall@k', () => assertEqual(recallAtK({ q1: ['A', 'B'], q2: ['C', 'D'], q3: ['E', 'F'], q4: ['G'] }, { q1: 'A', q2: 'D', q3: 'X', q4: 'G' }, 2), 0.75));
          test('recall@1 is stricter', () => assertEqual(recallAtK({ q1: ['A', 'B'], q2: ['C', 'D'] }, { q1: 'A', q2: 'D' }, 1), 0.5));
        `,
        hint: 'Sort by score descending, then by id with a < b comparison.'
      }
    ],
    quiz: [
      { q: 'Cosine similarity ignores…', options: ['The vectors\' lengths', 'Their angle', 'Their number of dimensions', 'Nothing'], answer: 0, explain: 'It divides the lengths away.' },
      { q: 'For vectors normalised to length 1, which measures give the same ranking?', options: ['All three: dot, cosine and Euclidean', 'Only cosine and dot', 'None', 'Only Euclidean'], answer: 0, explain: 'Distance = √(2 − 2 cos).' },
      { q: 'Why might the dot product misbehave on unnormalised vectors?', options: ['Long vectors score higher regardless of meaning', 'It is too slow', 'It can only be negative', 'It needs a GPU'], answer: 0, explain: 'Length inflates the score.' },
      { q: 'Flat search is…', options: ['Exact, and fine up to around 100k vectors', 'Approximate', 'Only for images', 'Always too slow'], answer: 0, explain: 'It checks every vector.' },
      { q: 'How should a similarity threshold be chosen?', options: ['From the score spread of right and wrong answers on your own data', 'Always 0.75', 'Always 0.5', 'Randomly'], answer: 0, explain: 'Scores are model-specific, not probabilities.' },
      { q: 'Recall@5 is 0.6. What does that tell you?', options: ['40% of questions never get their right document into the top 5', 'Answers are 60% correct', 'The model is 60% confident', 'Search is 60% faster'], answer: 0, explain: 'Missing evidence caps answer quality.' }
    ],
    project: {
      id: 'sm-project',
      title: 'Search with a confidence floor',
      instructions: `<p>Write <code>semanticSearch(docs, query, { k, minScore })</code> over documents shaped like <code>AI.docs</code>. Embed each document as <code>AI.embedText(title + ' ' + text)</code> and the query with <code>AI.embedText(query)</code>. Score with cosine (rounded to 3 decimals), sort highest first (ties by id), keep the top <code>k</code>, then drop any below <code>minScore</code>.</p>
        <p>Return <code>{ results: [{ id, title, score }], status }</code>, where <code>status</code> is <code>'ok'</code> when at least one result is left, or <code>'no-match'</code> when none are. Default <code>k</code> to 3 and <code>minScore</code> to 0.5.</p>`,
      starter: `function semanticSearch(docs, query, { k = 3, minScore = 0.5 } = {}) {
}

console.log(semanticSearch(AI.docs, 'I forgot my password'));
console.log(semanticSearch(AI.docs, 'what is the capital of France'));`,
      solution: `function semanticSearch(docs, query, { k = 3, minScore = 0.5 } = {}) {
  const q = AI.embedText(query);
  const results = docs
    .map((d) => ({ id: d.id, title: d.title, score: Math.round(AI.cosine(q, AI.embedText(d.title + ' ' + d.text)) * 1000) / 1000 }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
    .slice(0, k)
    .filter((r) => r.score >= minScore);
  return { results, status: results.length ? 'ok' : 'no-match' };
}

console.log(semanticSearch(AI.docs, 'I forgot my password'));
console.log(semanticSearch(AI.docs, 'what is the capital of France'));`,
      tests: `
        test('finds the password article', () => { const r = semanticSearch(AI.docs, 'I forgot my password'); assertEqual(r.status, 'ok'); assertEqual(r.results[0].id, 'ACC-01'); assertEqual(r.results[0].title, 'Resetting your password'); });
        test('paraphrase without shared words still matches', () => assertEqual(semanticSearch(AI.docs, 'I want my money back', { k: 3 }).results.some((r) => r.id === 'RET-04' || r.id === 'RET-01'), true));
        test('an unrelated question is no-match', () => assertEqual(semanticSearch(AI.docs, 'what is the capital of France'), { results: [], status: 'no-match' }));
        test('respects k', () => assertEqual(semanticSearch(AI.docs, 'refund', { k: 2, minScore: 0 }).results.length, 2));
        test('drops results under minScore', () => { const r = semanticSearch(AI.docs, 'clean a stain on the table', { k: 5, minScore: 0.9 }); assert(r.results.every((x) => x.score >= 0.9), 'below floor'); assert(r.results.length >= 1 && r.results.length < 5, 'expected some cut'); });
      `,
      hint: 'Map, sort, slice, then filter by minScore.'
    }
  });
})();

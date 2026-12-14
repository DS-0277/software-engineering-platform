(function () {
  var cos = `function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}`;

  window.LESSONS.push({
    id: 'embeddings',
    title: 'Embeddings: Meaning as Geometry',
    summary: 'An embedding turns a token, sentence or document into a list of numbers, so that similar meanings land close together. Vectors, dimensions, cosine similarity, how a model uses embeddings inside, and how embedding models power semantic search.',
    sections: [
      {
        heading: 'From numbers to meaning',
        html: `
          <p>After tokenization, each token is just an id, say 4,213. The number itself means nothing: token 4,213 is not "close to" token 4,214. To work with meaning, a model needs a richer representation. It gives every token a <b>vector</b>: a list of numbers, like <code>[0.12, -0.83, 0.40, …]</code>. This vector is the token's <b>embedding</b>.</p>
          <p>The key idea is that embeddings are <b>positions in a space</b>. A vector with three numbers is a point in 3D space; real embeddings have hundreds or thousands of numbers (dimensions), so they are points in a space we cannot picture, but the maths is the same. Training arranges the space so that things with similar meaning end up near each other: "cat" near "kitten", "pizza" near "pasta", and both groups far from "truck".</p>
          <p>Explore the toy kit's 3D embedding space below. Real embedding spaces have the same shape of idea, with far more room.</p>`
      },
      {
        heading: 'Measuring closeness',
        html: `
          <p>To compare two embeddings we need a measure of closeness. The most common is <b>cosine similarity</b>: the cosine of the angle between the two vectors.</p>
          <ul>
            <li><b>1</b> means they point the same way (very similar meaning).</li>
            <li><b>0</b> means they are at right angles (unrelated).</li>
            <li><b>−1</b> means they point in opposite directions.</li>
          </ul>
          <p>It is computed from the <b>dot product</b> (multiply matching numbers and add them up), divided by the lengths of both vectors:</p>
          <pre class="code-block">cosine(a, b) = (a₁b₁ + a₂b₂ + … + aₙbₙ) ÷ (length(a) × length(b))</pre>
          <p>Dividing by the lengths means only the <i>direction</i> matters, not how long the vectors are. Many embedding models return vectors already scaled to length 1 (<b>normalised</b>); then cosine similarity is just the dot product, which is faster to compute.</p>`,
        examples: [
          {
            code: cos + `

const words = ['kitten', 'dog', 'pizza', 'truck', 'laptop'];
for (const w of words) {
  console.log('cat vs ' + w.padEnd(7), cosine(AI.vec('cat'), AI.vec(w)).toFixed(3));
}`
          }
        ]
      },
      {
        heading: 'Directions carry meaning',
        html: `
          <p>In a well-trained space, not only positions but also <b>directions</b> mean something. A famous example from early word embeddings: the step from "man" to "woman" points in roughly the same direction as the step from "king" to "queen". So <code>king − man + woman</code> lands near <code>queen</code>.</p>
          <p>This is not magic: it falls out of training on text where these words are used in parallel ways. But it explains why embeddings are so useful: they capture relationships, not just labels. It also explains how they can capture <b>bias</b>: if training text associates some jobs with one gender, the geometry does too. Search and recommendation built on embeddings can quietly repeat those associations, so they need testing like any other model output.</p>`,
        examples: [
          {
            code: cos + `

const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);

const target = add(sub(AI.vec('king'), AI.vec('man')), AI.vec('woman'));
const ranked = AI.words
  .filter((w) => !['king', 'man', 'woman'].includes(w))
  .map((w) => [w, cosine(target, AI.vec(w))])
  .sort((x, y) => y[1] - x[1]);
console.log('king - man + woman ≈', ranked.slice(0, 3));`
          }
        ]
      },
      {
        heading: 'Embeddings inside the model',
        html: `
          <p>Every language model starts with an <b>embedding table</b>: one row per token in the vocabulary, one column per dimension. With a 100,000-token vocabulary and 4,096 dimensions, that table alone has 400 million numbers. Reading a token's embedding is just looking up its row.</p>
          <p>These first embeddings describe tokens in isolation: the word "bank" gets one vector whether it is a river bank or a savings bank. The layers that follow (the next lesson) mix information between tokens, so by the end every token's vector reflects its context. These context-aware vectors are what the model uses to predict the next token.</p>`
      },
      {
        heading: 'Embedding models for search',
        html: `
          <p>Separately from chat models, providers offer <b>embedding models</b>: models that take a whole sentence or document and return a single vector describing its meaning. They are cheap (often a few cents per million tokens) and fast, and they power some of the most useful AI features:</p>
          <ul>
            <li><b>Semantic search:</b> find documents by meaning, not exact words. "How do I get my money back?" finds the article titled "Refund policy".</li>
            <li><b>Retrieval for RAG:</b> pick the documents to put in a model's prompt (Chapters 5 and 6).</li>
            <li><b>Clustering and deduplication:</b> group similar support tickets; spot near-duplicate questions.</li>
            <li><b>Classification and recommendation:</b> "items like this one".</li>
          </ul>
          <p>The recipe is always the same: embed your documents once and store the vectors; at query time, embed the query and find the stored vectors with the highest cosine similarity. Two rules matter: use the <b>same embedding model</b> for documents and queries (vectors from different models live in different spaces and cannot be compared), and <b>re-embed everything</b> if you switch models.</p>`,
        tip: 'The toy kit\'s AI.embed(text) averages word vectors. Real embedding models are far smarter (they understand word order and context), but the search recipe is identical.'
      }
    ],
    mistakes: [
      'Comparing vectors made by two different embedding models.',
      'Switching embedding models without re-embedding the stored documents.',
      'Assuming high similarity means "correct answer": similar is not the same as relevant or true.',
      'Using raw dot products on vectors that are not normalised, so longer vectors win unfairly.',
      'Forgetting that embeddings learn the biases in their training text.'
    ],
    recap: [
      'An embedding is a vector: a position in a space where similar meanings are close.',
      'Cosine similarity compares directions: 1 similar, 0 unrelated, −1 opposite.',
      'Directions can carry relationships (king − man + woman ≈ queen), and biases.',
      'Models start with a token embedding table, then make vectors context-aware layer by layer.',
      'Embedding models turn whole texts into vectors for semantic search, retrieval, clustering and recommendations.'
    ],
    exercises: [
      {
        id: 'emb-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Close or far?',
        instructions: '<p>In a good sentence-embedding space, would each pair be close together or far apart?</p>',
        buckets: ['Close', 'Far apart'],
        items: [
          { text: '"How do I get a refund?" and "I want my money back"', bucket: 'Close', why: 'Same meaning, different words: exactly what embeddings capture.' },
          { text: '"The bank of the river" and "a savings bank account"', bucket: 'Far apart', why: 'Same word, different meanings; context-aware embeddings separate them.' },
          { text: '"Reset my password" and "I forgot my login details"', bucket: 'Close', why: 'Both are about regaining account access.' },
          { text: '"Delivery was late" and "Recipe for banana bread"', bucket: 'Far apart', why: 'Unrelated topics.' },
          { text: '"Cancel my subscription" and "Stop charging me every month"', bucket: 'Close', why: 'Same intent.' },
          { text: '"Python the language" and "a python in the zoo"', bucket: 'Far apart', why: 'Context decides the meaning.' }
        ],
        hint: 'Embeddings capture meaning, not spelling.'
      },
      {
        id: 'emb-models',
        kind: 'scenario',
        type: 'choice',
        title: 'Search stopped working',
        instructions: '<p>A team upgraded to a newer embedding model for queries. Since then, search returns nonsense. The 2 million stored documents were embedded last year. What happened?</p>',
        options: [
          { text: 'The new model is worse', why: 'Probably not: it is a mismatch, not a quality problem.' },
          { text: 'Query vectors from the new model are being compared with document vectors from the old one, which live in a different space', why: 'Yes. Re-embed all documents with the new model (or keep using the old model for queries until you do).' },
          { text: 'Cosine similarity stopped working', why: 'The maths is fine; the vectors are not comparable.' },
          { text: 'There are too many documents', why: 'Size is not the cause.' }
        ],
        answer: 1,
        hint: 'Each model has its own space.'
      },
      {
        id: 'emb-nearest',
        title: 'Nearest neighbours',
        instructions: `<p>Write <code>cosine(a, b)</code> and <code>nearest(word, k)</code>. <code>nearest</code> uses the toy kit (<code>AI.words</code> lists every word, <code>AI.vec(w)</code> gives its vector) and returns the <code>k</code> most similar <b>other</b> words, most similar first, as an array of words.</p>`,
        starter: `function cosine(a, b) {
}

function nearest(word, k) {
}

console.log(nearest('pizza', 3));
console.log(nearest('laptop', 2));`,
        solution: cos + `

function nearest(word, k) {
  const v = AI.vec(word);
  return AI.words
    .filter((w) => w !== word)
    .map((w) => ({ w, s: cosine(v, AI.vec(w)) }))
    .sort((x, y) => y.s - x.s)
    .slice(0, k)
    .map((x) => x.w);
}

console.log(nearest('pizza', 3));
console.log(nearest('laptop', 2));`,
        tests: `
          test('identical vectors', () => assert(Math.abs(cosine([1, 2, 3], [1, 2, 3]) - 1) < 1e-9, 'should be 1'));
          test('right angles', () => assertEqual(cosine([1, 0], [0, 1]), 0));
          test('opposite', () => assert(Math.abs(cosine([1, 1], [-2, -2]) + 1) < 1e-9, 'should be -1'));
          test('length does not matter', () => assert(Math.abs(cosine([1, 2], [10, 20]) - 1) < 1e-9, 'scaled vectors point the same way'));
          test('pizza is near food', () => { const n = nearest('pizza', 3); assertEqual(n.length, 3); assert(n.every((w) => ['pasta', 'food', 'bread', 'eat', 'banana', 'apple'].includes(w)), 'got ' + n); });
          test('never returns the word itself', () => assert(!nearest('cat', 5).includes('cat'), 'cat is not its own neighbour'));
          test('cat\\'s nearest is kitten', () => assertEqual(nearest('cat', 1), ['kitten']));
        `,
        hint: 'Map every other word to { w, score }, sort by score descending, take k.'
      }
    ],
    quiz: [
      { q: 'What is an embedding?', options: ['A compressed file', 'A vector (list of numbers) that places something in a space where similar meanings are close', 'A token id', 'An encrypted password'], answer: 1, explain: 'Meaning as geometry.' },
      { q: 'Cosine similarity of 0 means…', options: ['Identical', 'Unrelated (at right angles)', 'Opposite', 'An error'], answer: 1, explain: '1 same direction, 0 unrelated, −1 opposite.' },
      { q: 'Why can you not compare vectors from two different embedding models?', options: ['They are too long', 'Each model has its own space, so positions mean different things', 'Cosine needs integers', 'You can'], answer: 1, explain: 'Re-embed with one model.' },
      { q: 'Semantic search finds "Refund policy" for the query "money back" because…', options: ['The words match exactly', 'Their embeddings are close in meaning', 'It searches alphabetically', 'It uses SQL LIKE'], answer: 1, explain: 'Meaning, not exact words.' },
      { q: 'The first embedding of "bank" in a model is the same for "river bank" and "savings bank". What makes them differ later?', options: ['Nothing', 'The model\'s layers mix in context from the other tokens', 'The tokenizer', 'The temperature'], answer: 1, explain: 'Attention layers make vectors context-aware.' },
      { q: 'If vectors are normalised to length 1, cosine similarity equals…', options: ['Their dot product', 'Zero', 'Their sum', 'Their difference'], answer: 0, explain: 'The lengths in the denominator are 1.' }
    ],
    project: {
      id: 'emb-project',
      title: 'Semantic search over help articles',
      instructions: `<p>Build a tiny semantic search engine with the toy kit's <code>AI.embed(text)</code> (it returns a normalised 3-number vector). <code>cosine</code> and <code>ARTICLES</code> are given. Write:</p>
        <ul>
          <li><code>buildIndex(articles)</code>: returns an array of <code>{ id, vector }</code>, embedding each article's <code>title + ' ' + text</code>.</li>
          <li><code>search(index, query, k, minScore)</code>: embeds the query and returns up to <code>k</code> ids with cosine similarity at least <code>minScore</code>, best first.</li>
        </ul>`,
      starter: cos + `

const ARTICLES = [
  { id: 'refunds', title: 'Refunds', text: 'Get your money back to your card after a return.' },
  { id: 'delivery', title: 'Delivery times', text: 'When will my order arrive? Delivery and travel by truck.' },
  { id: 'pets', title: 'Pet supplies', text: 'Food and toys for your cat or dog.' },
  { id: 'devices', title: 'Devices', text: 'Help with your laptop, phone and software.' }
];

function buildIndex(articles) {
}

function search(index, query, k, minScore) {
}

const index = buildIndex(ARTICLES);
console.log(search(index, 'my kitten needs food', 2, 0.8));
console.log(search(index, 'refund to my card', 1, 0.8));`,
      solution: cos + `

const ARTICLES = [
  { id: 'refunds', title: 'Refunds', text: 'Get your money back to your card after a return.' },
  { id: 'delivery', title: 'Delivery times', text: 'When will my order arrive? Delivery and travel by truck.' },
  { id: 'pets', title: 'Pet supplies', text: 'Food and toys for your cat or dog.' },
  { id: 'devices', title: 'Devices', text: 'Help with your laptop, phone and software.' }
];

function buildIndex(articles) {
  return articles.map((a) => ({ id: a.id, vector: AI.embed(a.title + ' ' + a.text) }));
}

function search(index, query, k, minScore) {
  const q = AI.embed(query);
  return index
    .map((d) => ({ id: d.id, score: cosine(q, d.vector) }))
    .filter((d) => d.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((d) => d.id);
}

const index = buildIndex(ARTICLES);
console.log(search(index, 'my kitten needs food', 2, 0.8));
console.log(search(index, 'refund to my card', 1, 0.8));`,
      tests: `
        const index = buildIndex(ARTICLES);
        test('the index has one vector per article', () => { assertEqual(index.length, 4); assertEqual(index[0].id, 'refunds'); assertEqual(index[0].vector.length, 3); });
        test('a kitten question finds pet supplies first', () => assertEqual(search(index, 'my kitten is hungry', 1, 0), ['pets']));
        test('a refund question finds refunds', () => assertEqual(search(index, 'refund to my card', 1, 0.5), ['refunds']));
        test('a phone question finds devices', () => assertEqual(search(index, 'my phone is broken', 1, 0.5), ['devices']));
        test('minScore filters weak matches', () => assertEqual(search(index, 'my kitten is hungry', 4, 0.95).length < 4, true));
        test('k limits the results', () => assertEqual(search(index, 'food', 2, -1).length, 2));
      `,
      hint: 'Embed once when building the index; at search time embed only the query.'
    }
  });
})();

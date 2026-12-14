(function () {
  window.LESSONS.push({
    id: 'embedding-models',
    title: 'Embedding Models',
    summary: 'How a sentence becomes a vector, how embedding models are trained to put matching texts close together, how to choose one, what dimensions cost in storage, and why changing the model means re-embedding everything.',
    sections: [
      {
        heading: 'What an embedding model does',
        html: `
          <figure class="ai-cover"><img src="images/oak-retrieval.jpg" alt="An oak card cabinet with open drawers full of cream ceramic cards, and one green card lifted out in front."><figcaption>Search is finding the right card in the drawers. Embeddings decide which drawer each card goes in.</figcaption></figure>
          <p>In Lesson 2.2 single words became vectors. Search needs more: a whole question, or a whole paragraph, turned into <b>one</b> vector, so that texts with the same meaning land close together even when they share no words.</p>
          <p>An <b>embedding model</b> does exactly that. It reads a text and returns a fixed-length list of numbers, usually 256 to 3,072 of them. It does not write anything; it only measures meaning.</p>
          <ul>
            <li><i>"I want my money back"</i> and <i>"How do I get a refund?"</i> share no important words, but land close together.</li>
            <li><i>"Refund times"</i> and <i>"Delivery times"</i> share the word <i>times</i>, but land far apart.</li>
          </ul>
          <p>The toy kit has a small one, <code>AI.embedText(text)</code>. It returns 12 numbers: 8 "meaning" dimensions (returns, refund, delivery, payment, account, furniture, care, damage) and 4 that only reflect the exact words. Real models learn thousands of dimensions that nobody named, but the idea is the same. It also has a small help centre to search, <code>AI.docs</code>: 20 articles for Oak &amp; Linen, a pretend furniture shop.</p>`,
        examples: [
          {
            code: `const a = AI.embedText('I want my money back');
const b = AI.embedText('How do I get a refund?');
const c = AI.embedText('When will my parcel arrive?');
console.log(AI.dims.join(' '));
console.log(a.map((x) => x.toFixed(2)).join(' '));
console.log('money back vs refund :', AI.cosine(a, b).toFixed(3));
console.log('money back vs parcel :', AI.cosine(a, c).toFixed(3));`
          }
        ]
      },
      {
        heading: 'How they learn what "similar" means',
        html: `
          <p>Embedding models usually start from a pretrained language model, then get a second round of training on <b>pairs</b> of texts that belong together:</p>
          <ul>
            <li>a search query and the page a person clicked,</li>
            <li>a question and its accepted answer,</li>
            <li>a title and its article, or two translations of one sentence.</li>
          </ul>
          <p>Training is <b>contrastive</b>: pull each pair's vectors together, and push them away from the other texts in the same batch (<b>negatives</b>). The best results come from <b>hard negatives</b>: texts that look similar but are wrong, such as <i>"refund status"</i> for a question about <i>"refund eligibility"</i>.</p>
          <p>Two consequences for you:</p>
          <ol>
            <li><b>"Similar" means what the training data said it means.</b> A model trained on web search finds topically related pages. It may not know that, in your shop, "collection" means a courier picking up a sofa.</li>
            <li><b>Queries and documents are different.</b> A question is short; an answer is long. Many models want a prefix or a separate mode for each (for example <code>query:</code> and <code>passage:</code>). Use them exactly as the model's documentation says, or quality drops quietly.</li>
          </ol>`,
        tip: 'A model that understands a word is not the same as a model that knows your meaning of it. Always test on your own questions.'
      },
      {
        heading: 'Choosing an embedding model',
        html: `
          <table class="tbl">
            <tr><th>Question</th><th>Why it matters</th></tr>
            <tr><td><b>Does it work on my data?</b></td><td>Public leaderboards (such as MTEB) are a starting list, not an answer. Build 30 to 100 real questions with their right documents and measure (Lesson 6.6).</td></tr>
            <tr><td><b>Languages and domain</b></td><td>Legal, medical, code and non-English text all have specialised models that can beat general ones.</td></tr>
            <tr><td><b>Maximum input length</b></td><td>Text beyond the limit is cut off silently. It sets the largest chunk you can embed.</td></tr>
            <tr><td><b>Dimensions</b></td><td>More dimensions can hold more detail, but cost more storage and slower search.</td></tr>
            <tr><td><b>Hosted or self-hosted</b></td><td>A hosted API is easy but sends your text out and charges per token. An open model on your own machine keeps data in and costs a server.</td></tr>
            <tr><td><b>Price and speed</b></td><td>Embedding is cheap per token, but you embed every document, every time it changes, plus every query.</td></tr>
          </table>`
      },
      {
        heading: 'Dimensions and storage',
        html: `
          <p>Vectors are usually stored as 32-bit floats: <b>4 bytes</b> per number.</p>
          <p class="w-formula">storage = vectors × dimensions × bytes per number</p>
          <p>One million chunks at 1,024 dimensions is 1,000,000 × 1,024 × 4 = about <b>4.1 GB</b>, before the index's own overhead (often 1.5 to 2 times more). Fast search wants it all in memory, so this decides the size of your servers. Three ways to shrink it:</p>
          <ul>
            <li><b>Smaller number types.</b> 16-bit floats halve it with almost no loss. 8-bit integers (<b>scalar quantization</b>) quarter it. <b>Binary quantization</b> keeps one bit per dimension (32 times smaller) and is used for a fast first pass, then the top results are re-scored with full vectors.</li>
            <li><b>Fewer dimensions.</b> Some models are trained so that the <b>first</b> numbers carry the most meaning (called <b>Matryoshka</b> embeddings, after the nesting dolls). You can keep the first 256 of 1,024 numbers, re-normalise, and lose only a little quality.</li>
            <li><b>Fewer vectors.</b> Do not embed boilerplate, duplicates or navigation text.</li>
          </ul>
          <p>Every one of these trades some accuracy for size. Measure the loss on your own questions before you ship it.</p>`
      },
      {
        heading: 'A model change means re-embedding everything',
        html: `
          <p>Vectors from two different models live in <b>different spaces</b>. Dimension 7 in one model means nothing in the other, even when the lengths match. Comparing them gives numbers that look valid and are meaningless.</p>
          <ul>
            <li><b>Store the model name and version</b> next to every vector.</li>
            <li><b>Embed queries with the same model</b> as the documents. Check it in code, not by convention.</li>
            <li><b>Upgrading</b> means re-embedding the whole corpus into a new index, evaluating it against the old one, then switching over, like a database migration.</li>
            <li><b>Cache embeddings</b> by model and text, so re-running ingestion only pays for text that changed.</li>
          </ul>`,
        tip: 'Budget the re-embed before you choose a model. For 50 million chunks it can take days and real money.'
      }
    ],
    mistakes: [
      'Choosing a model from a leaderboard without testing it on your own questions.',
      'Forgetting the query and document prefixes a model expects.',
      'Embedding text longer than the model\'s limit, so the end is silently ignored.',
      'Mixing vectors from two models, or two versions of one model, in one index.',
      'Ignoring storage: vectors × dimensions × 4 bytes, plus index overhead, all in memory.'
    ],
    recap: [
      'An embedding model turns a whole text into one vector; similar meanings land close together.',
      'They are trained contrastively on matching pairs, so "similar" means what their training data said.',
      'Choose by testing on your own data, plus languages, input length, dimensions, hosting and price.',
      'Storage is vectors × dimensions × bytes; quantization and Matryoshka truncation shrink it at some cost.',
      'Store the model version with each vector; changing models means re-embedding everything.'
    ],
    exercises: [
      {
        id: 'em-storage',
        kind: 'estimate',
        title: 'How much memory?',
        instructions: '<p>A company indexes <b>2 million</b> chunks with a <b>768-dimension</b> model, stored as 32-bit floats. How many gigabytes do the raw vectors take (1 GB = 1,000,000,000 bytes)?</p>',
        answer: 6.1,
        range: [6, 6.2],
        unit: 'GB',
        steps: '2,000,000 × 768 × 4 bytes = 6,144,000,000 bytes, about <b>6.1 GB</b>. With 8-bit quantization it would be about 1.5 GB; the index itself adds more on top.',
        hint: 'Vectors × dimensions × 4 bytes.'
      },
      {
        id: 'em-choose',
        kind: 'scenario',
        type: 'choice',
        title: 'Which model?',
        instructions: '<p>A law firm wants search over 400,000 contracts, mostly in German and French. Contracts must not leave the firm\'s servers. Model A is top of a public English leaderboard and is a hosted API. Model B is an open multilingual model that runs on their own GPU, a little lower on the leaderboard. What should they do?</p>',
        options: [
          { text: 'Use Model A because it scores highest', why: 'The leaderboard is English, and a hosted API sends the contracts outside the firm.' },
          { text: 'Shortlist Model B and similar open multilingual models, and test them on 50 real questions with known answers', why: 'Yes. Privacy rules out A, and only a test on their own contracts and languages shows which open model is best.' },
          { text: 'Train their own embedding model from scratch', why: 'Very expensive and rarely needed; start with existing models.' },
          { text: 'Skip embeddings and use keyword search only', why: 'Keyword search is useful (Lesson 5.5), but it misses paraphrases; test before ruling embeddings out.' }
        ],
        answer: 1,
        hint: 'Which constraints are hard rules, and what is a leaderboard actually measuring?'
      },
      {
        id: 'em-truncate',
        title: 'Shrink a vector',
        instructions: `<p>Write two helpers:</p>
          <ul>
            <li><code>truncate(vec, dims)</code> keeps the first <code>dims</code> numbers of a vector and scales the result back to length 1 (divide each number by the new length). Round each number to 4 decimals. If the kept part is all zeros, return it unchanged. Throw an <code>Error</code> if <code>dims</code> is larger than the vector.</li>
            <li><code>bytesFor(count, dims, type)</code> returns storage in bytes, where <code>type</code> is <code>'float32'</code> (4 bytes a number), <code>'float16'</code> (2), <code>'int8'</code> (1) or <code>'binary'</code> (1 bit a number, so <code>dims / 8</code> bytes, rounded up per vector).</li>
          </ul>`,
        starter: `function truncate(vec, dims) {
}

function bytesFor(count, dims, type) {
}

const v = AI.embedText('my sofa arrived broken');
console.log(v.length, truncate(v, 8));
console.log(bytesFor(1000000, 1024, 'float32'), bytesFor(1000000, 1024, 'binary'));`,
        solution: `function truncate(vec, dims) {
  if (dims > vec.length) throw new Error('only ' + vec.length + ' dimensions');
  const part = vec.slice(0, dims);
  const len = Math.sqrt(part.reduce((s, x) => s + x * x, 0));
  if (!len) return part;
  return part.map((x) => Math.round(x / len * 10000) / 10000);
}

function bytesFor(count, dims, type) {
  const per = { float32: dims * 4, float16: dims * 2, int8: dims, binary: Math.ceil(dims / 8) }[type];
  if (per == null) throw new Error('unknown type ' + type);
  return count * per;
}

const v = AI.embedText('my sofa arrived broken');
console.log(v.length, truncate(v, 8));
console.log(bytesFor(1000000, 1024, 'float32'), bytesFor(1000000, 1024, 'binary'));`,
        tests: `
          test('keeps the first dims numbers, normalised', () => assertEqual(truncate([3, 4, 12], 2), [0.6, 0.8]));
          test('result has length 1', () => { const t = truncate(AI.embedText('refund for a broken sofa'), 8); const n = Math.sqrt(t.reduce((s, x) => s + x * x, 0)); assert(Math.abs(n - 1) < 0.001, 'length was ' + n); });
          test('all zeros stay zeros', () => assertEqual(truncate([0, 0, 5], 2), [0, 0]));
          test('too many dims throws', () => assertThrows(() => truncate([1, 2], 3)));
          test('float32 is 4 bytes a number', () => assertEqual(bytesFor(1000, 768, 'float32'), 3072000));
          test('float16 and int8', () => { assertEqual(bytesFor(10, 100, 'float16'), 2000); assertEqual(bytesFor(10, 100, 'int8'), 1000); });
          test('binary rounds up per vector', () => assertEqual(bytesFor(10, 100, 'binary'), 130));
        `,
        hint: 'Length is the square root of the sum of squares. Binary is Math.ceil(dims / 8) bytes per vector.'
      }
    ],
    quiz: [
      { q: 'An embedding model returns…', options: ['A fixed-length list of numbers for a text', 'A written answer', 'A list of tokens', 'A probability for each word'], answer: 0, explain: 'One vector per text; it measures meaning, it does not write.' },
      { q: 'Contrastive training teaches a model to…', options: ['Pull matching pairs together and push other texts apart', 'Predict the next word only', 'Compress files', 'Count words'], answer: 0, explain: 'Pairs plus negatives, ideally hard negatives.' },
      { q: 'Why test an embedding model on your own questions?', options: ['"Similar" depends on its training data, which may not match your domain', 'Leaderboards are always wrong', 'It is required by law', 'To make it faster'], answer: 0, explain: 'Leaderboards are a shortlist, not a verdict.' },
      { q: '1 million vectors × 1,024 dimensions as 32-bit floats is about…', options: ['4 GB', '1 MB', '400 GB', '40 MB'], answer: 0, explain: '1M × 1,024 × 4 bytes ≈ 4.1 GB.' },
      { q: 'Matryoshka embeddings let you…', options: ['Keep only the first numbers of a vector and still search well', 'Embed images', 'Skip normalising', 'Mix models'], answer: 0, explain: 'The first dimensions carry the most meaning by design.' },
      { q: 'You upgrade your embedding model. What must happen to the existing index?', options: ['Re-embed every document with the new model', 'Nothing', 'Only new documents use the new model', 'Average old and new vectors'], answer: 0, explain: 'Vectors from different models live in different spaces.' }
    ],
    project: {
      id: 'em-project',
      title: 'An embedding cache',
      instructions: `<p>Embedding the same text twice wastes money. Write <code>createEmbedder({ model, embed })</code>, where <code>embed(text)</code> is the function that really computes a vector. Return an object with:</p>
        <ul>
          <li><code>embed(text)</code>: returns <code>{ model, vector }</code>. Texts are the same if they match after trimming spaces and lower-casing. Only call the real <code>embed</code> for text not yet seen <b>for the current model</b>.</li>
          <li><code>stats()</code>: returns <code>{ calls, hits }</code>: how many times the real function ran, and how many answers came from the cache.</li>
          <li><code>switchModel(model, embed)</code>: changes the model and its function. Vectors from the old model must never be returned for the new one.</li>
        </ul>`,
      starter: `function createEmbedder({ model, embed }) {
}

const e = createEmbedder({ model: 'toy-v1', embed: AI.embedText });
e.embed('Where is my parcel?');
e.embed('  where is my PARCEL? ');
console.log(e.stats());`,
      solution: `function createEmbedder({ model, embed }) {
  const cache = new Map();
  let calls = 0, hits = 0;
  return {
    embed(text) {
      const key = model + '|' + String(text).trim().toLowerCase();
      if (cache.has(key)) { hits++; return { model, vector: cache.get(key) }; }
      calls++;
      const vector = embed(text);
      cache.set(key, vector);
      return { model, vector };
    },
    stats() { return { calls, hits }; },
    switchModel(m, fn) { model = m; embed = fn; }
  };
}

const e = createEmbedder({ model: 'toy-v1', embed: AI.embedText });
e.embed('Where is my parcel?');
e.embed('  where is my PARCEL? ');
console.log(e.stats());`,
      tests: `
        test('returns the model and vector', () => { const e = createEmbedder({ model: 'toy-v1', embed: AI.embedText }); const r = e.embed('refund please'); assertEqual(r.model, 'toy-v1'); assertEqual(r.vector, AI.embedText('refund please')); });
        test('the same text is embedded once', () => { let n = 0; const e = createEmbedder({ model: 'm', embed: (t) => { n++; return [1, 0]; } }); e.embed('Hello'); e.embed(' hello '); e.embed('HELLO'); assertEqual(n, 1); assertEqual(e.stats(), { calls: 1, hits: 2 }); });
        test('different texts are both embedded', () => { const e = createEmbedder({ model: 'm', embed: () => [1] }); e.embed('a'); e.embed('b'); assertEqual(e.stats(), { calls: 2, hits: 0 }); });
        test('switching models never reuses old vectors', () => { const e = createEmbedder({ model: 'v1', embed: () => [1, 0] }); e.embed('sofa'); e.switchModel('v2', () => [0, 1]); const r = e.embed('sofa'); assertEqual(r, { model: 'v2', vector: [0, 1] }); assertEqual(e.stats().calls, 2); });
      `,
      hint: 'Use the model name plus the cleaned text as the cache key.'
    }
  });
})();
